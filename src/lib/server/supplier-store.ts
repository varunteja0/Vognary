import { createHash, randomUUID } from "node:crypto";
import type { PoolClient } from "pg";

import { getDatabasePool } from "@/lib/server/database";
import { buildDigest, CLOSED_STATUSES, type CaseStatus, type Digest } from "@/lib/supplier/digest";
import { draftDispute } from "@/lib/supplier/dispute";
import { LANGS, type Lang } from "@/lib/supplier/i18n";
import {
  allowanceCategories,
  buyerKey,
  formatDay,
  formatRupees,
  runLeakCheck,
  type Allowance,
  type AllowanceCategory,
  type BuyerTerms,
  type Finding,
  type LeakReport,
  type LeakSettings,
} from "@/lib/supplier/leak-check";
import { invoiceKey, type LeakRecord, type RecordKind, type SourceRef } from "@/lib/supplier/leak-import";
import { findPatterns } from "@/lib/supplier/patterns";
import { measureRecovery } from "@/lib/supplier/recovery";
import { unionSources } from "@/lib/supplier/sources";
import { contentFingerprint, type Upload } from "@/lib/supplier/upload";
import { decodeWire, encodeWire } from "@/lib/supplier/wire";
import {
  indiaToday,
  PHOTO_ROLES,
  trialDayOf,
  type CaseAction,
  type CaseEvent,
  type CaseView,
  type CheckView,
  type DispatchView,
  type MappingMemory,
  type PhotoRole,
  type RuleView,
  type SourceView,
  type SupplierSettings,
  type SupplierWorkspace,
} from "@/lib/supplier/workspace-types";

const ZERO = BigInt(0);
const ROW_CHUNK = 4000;
const CHECK_HISTORY = 26;
export const PHOTO_MAX_BYTES = 600 * 1024;

export type SupplierErrorCode = "invalid" | "not-found" | "conflict" | "too-large" | "unsupported";
const STATUS: Record<SupplierErrorCode, number> = { invalid: 400, "not-found": 404, conflict: 409, "too-large": 413, unsupported: 415 };

export class SupplierError extends Error {
  constructor(public readonly code: SupplierErrorCode, message: string) {
    super(message);
    this.name = "SupplierError";
  }
  get status() {
    return STATUS[this.code];
  }
}

type Role = SupplierWorkspace["role"];
type CheckReason = CheckView["reason"];

type SourceRow = {
  id: string;
  kind: RecordKind;
  origin: SourceView["origin"];
  file_name: string;
  record_count: number;
  skipped_count: number;
  created_at: Date;
  removed_at: Date | null;
};

type State = {
  settings: SupplierSettings;
  rules: RuleView[];
  sources: SourceRow[];
  active: SourceRow[];
  rowsBySource: Map<string, LeakRecord[]>;
  records: LeakRecord[];
  overlapping: number;
};

const iso = (value: Date | null) => (value ? value.toISOString() : null);
const toPaise = (value: string | number | null) => (value === null ? null : BigInt(value));

async function transaction<T>(workspaceId: string, work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getDatabasePool().connect();
  try {
    await client.query("begin");
    await client.query("select pg_advisory_xact_lock(hashtext($1))", [`supplier:${workspaceId}`]);
    await client.query(
      "insert into supplier_settings (workspace_id, updated_at) values ($1, now()) on conflict (workspace_id) do nothing",
      [workspaceId],
    );
    const result = await work(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

async function readOnly<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await getDatabasePool().connect();
  try {
    await client.query("begin isolation level repeatable read read only");
    const result = await work(client);
    await client.query("commit");
    return result;
  } catch (error) {
    await client.query("rollback").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

async function readSettings(client: PoolClient, workspaceId: string): Promise<SupplierSettings> {
  const result = await client.query<{
    business_name: string; payment_terms_days: number; dispute_window_days: number | null;
    language: Lang; weekly_email: boolean; trial_started_at: Date | null;
  }>(
    `select business_name, payment_terms_days, dispute_window_days, language, weekly_email, trial_started_at
     from supplier_settings where workspace_id = $1`,
    [workspaceId],
  );
  const row = result.rows[0];
  return {
    businessName: row?.business_name ?? "",
    paymentTermsDays: row?.payment_terms_days ?? 30,
    disputeWindowDays: row?.dispute_window_days ?? null,
    language: row?.language ?? "en",
    weeklyEmail: row?.weekly_email ?? false,
    trialStartedAt: iso(row?.trial_started_at ?? null),
  };
}

async function readRules(client: PoolClient, workspaceId: string): Promise<RuleView[]> {
  const result = await client.query<{
    buyer_key: string; buyer_name: string; payment_terms_days: number | null; dispute_window_days: number | null;
    allowances: Partial<Record<AllowanceCategory, Allowance>>; updated_at: Date;
  }>(
    `select buyer_key, buyer_name, payment_terms_days, dispute_window_days, allowances, updated_at
     from supplier_buyer_rules where workspace_id = $1 order by buyer_name`,
    [workspaceId],
  );
  return result.rows.map(row => ({
    buyerKey: row.buyer_key,
    buyerName: row.buyer_name,
    paymentTermsDays: row.payment_terms_days,
    disputeWindowDays: row.dispute_window_days,
    allowances: row.allowances,
    updatedAt: row.updated_at.toISOString(),
  }));
}

async function readRows(client: PoolClient, workspaceId: string, sources: readonly SourceRow[]): Promise<Map<string, LeakRecord[]>> {
  const map = new Map<string, LeakRecord[]>();
  if (!sources.length) return map;
  const byId = new Map(sources.map(source => [source.id, source]));
  const result = await client.query<{
    source_id: string; line: number; invoice_no: string; amount_paise: string; record_date: string | null;
    buyer: string | null; place: string | null; reason: string | null; reference: string | null;
  }>(
    `select source_id, line, invoice_no, amount_paise, record_date::text as record_date, buyer, place, reason, reference
     from supplier_rows where workspace_id = $1 and source_id = any($2::uuid[]) order by source_id, row_no`,
    [workspaceId, [...byId.keys()]],
  );
  for (const row of result.rows) {
    const source = byId.get(row.source_id)!;
    const record: LeakRecord = {
      kind: source.kind,
      invoiceNo: row.invoice_no,
      amount: BigInt(row.amount_paise),
      date: row.record_date,
      buyer: row.buyer,
      reason: row.reason,
      ref: row.reference,
      place: row.place,
      source: { kind: source.kind, file: source.file_name, line: row.line },
    };
    const list = map.get(row.source_id);
    if (list) list.push(record);
    else map.set(row.source_id, [record]);
  }
  return map;
}

async function readState(client: PoolClient, workspaceId: string, extraSourceIds: readonly string[] = []): Promise<State> {
  const settings = await readSettings(client, workspaceId);
  const rules = await readRules(client, workspaceId);
  const sourceResult = await client.query<SourceRow>(
    `select id, kind, origin, file_name, record_count, skipped_count, created_at, removed_at
     from supplier_sources where workspace_id = $1 order by created_at, id`,
    [workspaceId],
  );
  const sources = sourceResult.rows;
  const active = sources.filter(source => source.removed_at === null);
  const wanted = new Set([...active.map(source => source.id), ...extraSourceIds]);
  const rowsBySource = await readRows(client, workspaceId, sources.filter(source => wanted.has(source.id)));
  const { records, overlapping } = unionSources(active.map(source => ({ sourceId: source.id, records: rowsBySource.get(source.id) ?? [] })));
  return { settings, rules, sources, active, rowsBySource, records, overlapping };
}

function leakSettings(state: State, asOf: string): LeakSettings {
  const buyerTerms: Record<string, BuyerTerms> = {};
  for (const rule of state.rules) {
    const terms: BuyerTerms = { allowances: rule.allowances };
    if (rule.paymentTermsDays !== null) terms.paymentTermsDays = rule.paymentTermsDays;
    if (rule.disputeWindowDays !== null) terms.disputeWindowDays = rule.disputeWindowDays;
    buyerTerms[rule.buyerKey] = terms;
  }
  return {
    asOf,
    paymentTermsDays: state.settings.paymentTermsDays,
    disputeWindowDays: state.settings.disputeWindowDays,
    buyerTerms,
  };
}

type CaseRow = {
  id: string; finding_id: string; invoice_key: string; finding: string; status: CaseStatus; version: number;
  amount_paise: string; baseline_source_ids: string[]; assignee: string | null; follow_up_on: string | null;
  sent_at: Date | null; closed_at: Date | null; agreed_paise: string | null; recovered_paise: string;
  recovered_rows: SourceRef[]; recovered_at: Date | null; opened_at: Date;
};

const CASE_COLUMNS = `id, finding_id, invoice_key, finding::text as finding, status, version, amount_paise, baseline_source_ids,
  assignee, follow_up_on::text as follow_up_on, sent_at, closed_at, agreed_paise, recovered_paise, recovered_rows, recovered_at, opened_at`;

function toCaseView(row: CaseRow, events: CaseEvent[]): CaseView {
  return {
    id: row.id,
    findingId: row.finding_id,
    invoiceKey: row.invoice_key,
    finding: decodeWire<Finding>(row.finding),
    status: row.status,
    version: row.version,
    assignee: row.assignee,
    followUpOn: row.follow_up_on,
    sentAt: iso(row.sent_at),
    closedAt: iso(row.closed_at),
    agreed: toPaise(row.agreed_paise),
    recovered: BigInt(row.recovered_paise),
    recoveredRows: row.recovered_rows,
    recoveredAt: iso(row.recovered_at),
    openedAt: row.opened_at.toISOString(),
    events,
  };
}

async function readCaseRows(client: PoolClient, workspaceId: string): Promise<CaseRow[]> {
  const result = await client.query<CaseRow>(
    `select ${CASE_COLUMNS} from supplier_cases where workspace_id = $1 order by opened_at desc, id`,
    [workspaceId],
  );
  return result.rows;
}

async function insertEvent(client: PoolClient, workspaceId: string, caseId: string, kind: CaseEvent["kind"], detail: Record<string, unknown>, actor: string | null) {
  await client.query(
    `insert into supplier_case_events (id, case_id, workspace_id, kind, detail, actor_user_id, created_at)
     values ($1, $2, $3, $4, $5::jsonb, $6, clock_timestamp())`,
    [randomUUID(), caseId, workspaceId, kind, encodeWire(detail), actor],
  );
}

/** Recomputes findings from every active file, records the check, and measures money recovered on each case. */
async function runCheck(client: PoolClient, workspaceId: string, actor: string | null, reason: CheckReason, asOf: string) {
  const cases = await readCaseRows(client, workspaceId);
  const baselineIds = [...new Set(cases.flatMap(row => row.baseline_source_ids))];
  const state = await readState(client, workspaceId, baselineIds);
  const settings = leakSettings(state, asOf);
  const report = runLeakCheck(state.records, settings);
  const checkId = randomUUID();
  await client.query(
    `insert into supplier_checks (id, workspace_id, as_of, reason, terms, source_ids, record_count, invoice_count,
       billed_paise, red_paise, yellow_paise, finding_ids, created_by, created_at)
     values ($1, $2, $3::date, $4, $5::jsonb, $6::uuid[], $7, $8, $9, $10, $11, $12::text[], $13, clock_timestamp())`,
    [
      checkId, workspaceId, asOf, reason,
      encodeWire({ paymentTermsDays: settings.paymentTermsDays, disputeWindowDays: settings.disputeWindowDays, buyerTerms: settings.buyerTerms }),
      state.active.map(source => source.id), state.records.length, report.invoices.length,
      report.totals.billed.toString(), report.totals.red.toString(), report.totals.yellow.toString(),
      report.findings.map(finding => finding.id), actor,
    ],
  );
  // Every case is measured on every check: money can arrive after a refusal, and removing a file can take proof away.
  for (const row of cases) {
    const before = unionSources(row.baseline_source_ids.map(id => ({ sourceId: id, records: state.rowsBySource.get(id) ?? [] }))).records;
    const result = measureRecovery({ invoiceKey: row.invoice_key, amount: BigInt(row.amount_paise), before, now: state.records });
    const previous = BigInt(row.recovered_paise);
    if (result.recovered === previous) continue;
    await client.query(
      `update supplier_cases set recovered_paise = $3, recovered_rows = $4::jsonb,
         recovered_at = case when $3::bigint > recovered_paise then clock_timestamp() else recovered_at end,
         version = version + 1, updated_at = clock_timestamp()
       where workspace_id = $1 and id = $2`,
      [workspaceId, row.id, result.recovered.toString(), JSON.stringify(result.rows)],
    );
    await insertEvent(client, workspaceId, row.id, "recovered", { amount: result.recovered, previous, status: result.status, rows: result.rows }, actor);
  }
  return { checkId, report, state };
}

function sourceView(row: SourceRow): SourceView {
  return {
    id: row.id,
    kind: row.kind,
    origin: row.origin,
    fileName: row.file_name,
    recordCount: row.record_count,
    skippedCount: row.skipped_count,
    createdAt: row.created_at.toISOString(),
    removedAt: iso(row.removed_at),
  };
}

/** Everything the workspace screen shows, recomputed for today from saved rows. Reading never changes anything. */
export async function loadSupplierWorkspace(workspaceId: string, role: Role, asOf: string = indiaToday()): Promise<SupplierWorkspace> {
  return readOnly(async client => {
    const state = await readState(client, workspaceId);
    const report = runLeakCheck(state.records, leakSettings(state, asOf));
    const caseRows = await readCaseRows(client, workspaceId);
    const eventRows = await client.query<{ case_id: string; kind: CaseEvent["kind"]; detail: string; created_at: Date }>(
      `select case_id, kind, detail::text as detail, created_at from supplier_case_events
       where workspace_id = $1 order by created_at, id`,
      [workspaceId],
    );
    const checkRows = await client.query<{
      id: string; as_of: string; reason: CheckReason; created_at: Date; record_count: number; invoice_count: number;
      billed_paise: string; red_paise: string; yellow_paise: string; finding_ids: string[];
      }>(
      `select id, as_of::text as as_of, reason, created_at, record_count, invoice_count, billed_paise, red_paise, yellow_paise, finding_ids
       from supplier_checks where workspace_id = $1 order by created_at desc, id desc limit ${CHECK_HISTORY}`,
      [workspaceId],
    );
    const dispatchRows = await client.query<{
      id: string; client_id: string; invoice_no: string; invoice_key: string; cartons: number | null; vehicle_no: string | null;
      transporter: string | null; place: string | null; seal_no: string | null; dispatched_at: Date; roles: PhotoRole[] | null;
      }>(
      `select d.id, d.client_id, d.invoice_no, d.invoice_key, d.cartons, d.vehicle_no, d.transporter, d.place, d.seal_no, d.dispatched_at,
         (select array_agg(p.role order by p.role) from supplier_dispatch_photos p where p.dispatch_id = d.id) as roles
       from supplier_dispatches d where d.workspace_id = $1 order by d.dispatched_at desc, d.id limit 500`,
      [workspaceId],
    );
    const mappingRows = await client.query<MappingMemory>(
      `select distinct on (kind, headers) kind, headers, mapping from supplier_sources
       where workspace_id = $1 order by kind, headers, created_at desc limit 40`,
      [workspaceId],
    );
    const eventsByCase = new Map<string, CaseEvent[]>();
    for (const event of eventRows.rows) {
      const list = eventsByCase.get(event.case_id) ?? [];
      list.push({ kind: event.kind, detail: decodeWire<Record<string, unknown>>(event.detail), at: event.created_at.toISOString() });
      eventsByCase.set(event.case_id, list);
    }
    const cases = caseRows.map(row => toCaseView(row, eventsByCase.get(row.id) ?? []));
    const dispatches: DispatchView[] = dispatchRows.rows.map(row => ({
      id: row.id,
      clientId: row.client_id,
      invoiceNo: row.invoice_no,
      invoiceKey: row.invoice_key,
      cartons: row.cartons,
      vehicleNo: row.vehicle_no,
      transporter: row.transporter,
      place: row.place,
      sealNo: row.seal_no,
      dispatchedAt: row.dispatched_at.toISOString(),
      photos: row.roles ?? [],
    }));
    const checks: CheckView[] = checkRows.rows.map(row => ({
      id: row.id,
      asOf: row.as_of,
      reason: row.reason,
      createdAt: row.created_at.toISOString(),
      recordCount: row.record_count,
      invoiceCount: row.invoice_count,
      billed: BigInt(row.billed_paise),
      red: BigInt(row.red_paise),
      yellow: BigInt(row.yellow_paise),
      findingCount: row.finding_ids.length,
    }));
    const digest = buildDigest({
      asOf,
      records: state.records,
      report,
      previousFindingIds: checkRows.rows[1]?.finding_ids ?? null,
      cases: cases.map(item => ({
        findingId: item.findingId,
        status: item.status,
        recovered: item.recovered,
        recoveredOn: item.recoveredAt ? indiaToday(Date.parse(item.recoveredAt)) : null,
      })),
    });
    const patterns = findPatterns({
      report,
      dispatches: dispatches.map(item => ({ invoiceKey: item.invoiceKey, place: item.place, transporter: item.transporter, photos: item.photos.length })),
      cases: cases.map(item => ({ invoiceKey: item.invoiceKey, status: item.status })),
    });
    const { invoices: _invoices, ...reportView } = report;
    void _invoices;
    return {
      asOf,
      role,
      settings: state.settings,
      trialDay: trialDayOf(state.settings.trialStartedAt, asOf),
      sources: [...state.sources].reverse().map(sourceView),
      rules: state.rules,
      recordCount: state.records.length,
      overlapping: state.overlapping,
      report: reportView,
      digest,
      patterns,
      cases,
      checks,
      dispatches,
      mappings: mappingRows.rows,
    };
  });
}

export type SaveSourceResult = { status: "saved" | "restored" | "exists"; sourceId: string };

/** Saves a prepared file. The same rows saved twice are one file; a removed file comes back instead of duplicating. */
export async function saveSupplierSource(workspaceId: string, actor: string, upload: Upload, asOf: string = indiaToday()): Promise<SaveSourceResult> {
  const sha = contentFingerprint(upload);
  return transaction(workspaceId, async client => {
    const existing = await client.query<{ id: string; removed_at: Date | null }>(
      "select id, removed_at from supplier_sources where workspace_id = $1 and kind = $2 and content_sha256 = $3",
      [workspaceId, upload.kind, sha],
    );
    const found = existing.rows[0];
    if (found && found.removed_at === null) return { status: "exists", sourceId: found.id };
    let status: SaveSourceResult["status"];
    let sourceId: string;
    if (found) {
      await client.query("update supplier_sources set removed_at = null where workspace_id = $1 and id = $2", [workspaceId, found.id]);
      status = "restored";
      sourceId = found.id;
    } else {
      sourceId = randomUUID();
      status = "saved";
      await client.query(
        `insert into supplier_sources (id, workspace_id, kind, origin, file_name, content_sha256, headers, mapping, record_count, skipped_count, created_by, created_at)
         values ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb, $9, $10, $11, clock_timestamp())`,
        [sourceId, workspaceId, upload.kind, upload.origin, upload.fileName, sha, JSON.stringify(upload.headers),
          JSON.stringify(upload.mapping), upload.records.length, upload.skipped, actor],
      );
      for (let start = 0; start < upload.records.length; start += ROW_CHUNK) {
        const chunk = upload.records.slice(start, start + ROW_CHUNK);
        await client.query(
          `insert into supplier_rows (source_id, workspace_id, row_no, line, invoice_no, amount_paise, record_date, buyer, place, reason, reference)
           select $1, $2, t.row_no, t.line, t.invoice_no, t.amount, t.record_date, t.buyer, t.place, t.reason, t.reference
           from unnest($3::int[], $4::int[], $5::text[], $6::bigint[], $7::date[], $8::text[], $9::text[], $10::text[], $11::text[])
             as t(row_no, line, invoice_no, amount, record_date, buyer, place, reason, reference)`,
          [
            sourceId, workspaceId,
            chunk.map((_, index) => start + index),
            chunk.map(record => record.source.line),
            chunk.map(record => record.invoiceNo),
            chunk.map(record => record.amount.toString()),
            chunk.map(record => record.date),
            chunk.map(record => record.buyer),
            chunk.map(record => record.place ?? null),
            chunk.map(record => record.reason),
            chunk.map(record => record.ref),
          ],
        );
      }
    }
    await client.query(
      "update supplier_settings set trial_started_at = coalesce(trial_started_at, clock_timestamp()) where workspace_id = $1",
      [workspaceId],
    );
    await runCheck(client, workspaceId, actor, "upload", asOf);
    return { status, sourceId };
  });
}

/** Takes a file out of the check. Its rows stay so open cases can still prove what they were opened on. */
export async function removeSupplierSource(workspaceId: string, actor: string, sourceId: string, asOf: string = indiaToday()) {
  return transaction(workspaceId, async client => {
    const result = await client.query(
      "update supplier_sources set removed_at = clock_timestamp() where workspace_id = $1 and id = $2 and removed_at is null",
      [workspaceId, sourceId],
    );
    if (!result.rowCount) throw new SupplierError("not-found", "That file is not in your workspace.");
    await runCheck(client, workspaceId, actor, "remove", asOf);
  });
}

export async function checkSupplierWorkspace(workspaceId: string, actor: string | null, reason: "manual" | "schedule", asOf: string = indiaToday()) {
  return transaction(workspaceId, async client => {
    const { checkId, report, state } = await runCheck(client, workspaceId, actor, reason, asOf);
    return { checkId, report, state };
  });
}

export type RuleInput = {
  buyerName: string;
  paymentTermsDays: number | null;
  disputeWindowDays: number | null;
  allowances: Partial<Record<AllowanceCategory, Allowance>>;
};

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const intIn = (value: unknown, min: number, max: number) => Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

export function parseRuleInput(value: unknown): RuleInput {
  if (!isObject(value)) throw new SupplierError("invalid", "Send the buyer terms as a JSON object.");
  const buyerName = typeof value.buyerName === "string" ? value.buyerName.trim() : "";
  if (!buyerName || buyerName.length > 200 || !buyerKey(buyerName)) throw new SupplierError("invalid", "Enter the buyer's name.");
  const paymentTermsDays = value.paymentTermsDays ?? null;
  if (paymentTermsDays !== null && !intIn(paymentTermsDays, 0, 365)) throw new SupplierError("invalid", "Payment terms must be 0 to 365 days.");
  const disputeWindowDays = value.disputeWindowDays ?? null;
  if (disputeWindowDays !== null && !intIn(disputeWindowDays, 1, 365)) throw new SupplierError("invalid", "The dispute window must be 1 to 365 days.");
  const raw = value.allowances ?? {};
  if (!isObject(raw)) throw new SupplierError("invalid", "Allowed cuts must be a list by reason.");
  const allowances: Partial<Record<AllowanceCategory, Allowance>> = {};
  for (const [category, allowance] of Object.entries(raw)) {
    if (!allowanceCategories.includes(category as AllowanceCategory) || !isObject(allowance)) {
      throw new SupplierError("invalid", "Allowed cuts can only be set for penalty, promotion, price, damage, return or other.");
    }
    if (allowance.kind === "none") allowances[category as AllowanceCategory] = { kind: "none" };
    else if (allowance.kind === "percent" && intIn(allowance.basisPoints, 0, 10_000)) {
      allowances[category as AllowanceCategory] = { kind: "percent", basisPoints: allowance.basisPoints as number };
    } else throw new SupplierError("invalid", "An allowed cut must be a percent from 0 to 100, or not allowed.");
  }
  return { buyerName, paymentTermsDays: paymentTermsDays as number | null, disputeWindowDays: disputeWindowDays as number | null, allowances };
}

export async function saveSupplierRule(workspaceId: string, actor: string, input: RuleInput, asOf: string = indiaToday()) {
  const key = buyerKey(input.buyerName);
  return transaction(workspaceId, async client => {
    await client.query(
      `insert into supplier_buyer_rules (workspace_id, buyer_key, buyer_name, payment_terms_days, dispute_window_days, allowances, updated_by, updated_at)
       values ($1, $2, $3, $4, $5, $6::jsonb, $7, clock_timestamp())
       on conflict (workspace_id, buyer_key) do update set buyer_name = excluded.buyer_name,
         payment_terms_days = excluded.payment_terms_days, dispute_window_days = excluded.dispute_window_days,
         allowances = excluded.allowances, updated_by = excluded.updated_by, updated_at = excluded.updated_at`,
      [workspaceId, key, input.buyerName, input.paymentTermsDays, input.disputeWindowDays, JSON.stringify(input.allowances), actor],
    );
    await runCheck(client, workspaceId, actor, "rules", asOf);
    return { buyerKey: key };
  });
}

export async function deleteSupplierRule(workspaceId: string, actor: string, key: string, asOf: string = indiaToday()) {
  return transaction(workspaceId, async client => {
    const result = await client.query("delete from supplier_buyer_rules where workspace_id = $1 and buyer_key = $2", [workspaceId, key]);
    if (!result.rowCount) throw new SupplierError("not-found", "There are no saved terms for that buyer.");
    await runCheck(client, workspaceId, actor, "rules", asOf);
  });
}

export type SettingsInput = Omit<SupplierSettings, "trialStartedAt">;

export function parseSettingsInput(value: unknown): SettingsInput {
  if (!isObject(value)) throw new SupplierError("invalid", "Send the settings as a JSON object.");
  const businessName = typeof value.businessName === "string" ? value.businessName.trim() : "";
  if (businessName.length > 120) throw new SupplierError("invalid", "Keep the business name under 120 characters.");
  if (!intIn(value.paymentTermsDays, 0, 365)) throw new SupplierError("invalid", "Payment terms must be 0 to 365 days.");
  const disputeWindowDays = value.disputeWindowDays ?? null;
  if (disputeWindowDays !== null && !intIn(disputeWindowDays, 1, 365)) throw new SupplierError("invalid", "The dispute window must be 1 to 365 days.");
  if (!LANGS.includes(value.language as Lang)) throw new SupplierError("invalid", "Choose English or Hindi.");
  if (typeof value.weeklyEmail !== "boolean") throw new SupplierError("invalid", "Choose whether to get the weekly email.");
  return {
    businessName,
    paymentTermsDays: value.paymentTermsDays as number,
    disputeWindowDays: disputeWindowDays as number | null,
    language: value.language as Lang,
    weeklyEmail: value.weeklyEmail,
  };
}

export async function saveSupplierSettings(workspaceId: string, actor: string, input: SettingsInput, asOf: string = indiaToday()) {
  return transaction(workspaceId, async client => {
    const before = await readSettings(client, workspaceId);
    await client.query(
      `update supplier_settings set business_name = $2, payment_terms_days = $3, dispute_window_days = $4,
         language = $5, weekly_email = $6, updated_at = clock_timestamp() where workspace_id = $1`,
      [workspaceId, input.businessName, input.paymentTermsDays, input.disputeWindowDays, input.language, input.weeklyEmail],
    );
    const termsChanged = before.paymentTermsDays !== input.paymentTermsDays || before.disputeWindowDays !== input.disputeWindowDays;
    const hasSources = await client.query("select 1 from supplier_sources where workspace_id = $1 and removed_at is null limit 1", [workspaceId]);
    if (termsChanged && hasSources.rowCount) await runCheck(client, workspaceId, actor, "settings", asOf);
  });
}

async function readCase(client: PoolClient, workspaceId: string, caseId: string): Promise<CaseRow> {
  const result = await client.query<CaseRow>(`select ${CASE_COLUMNS} from supplier_cases where workspace_id = $1 and id = $2`, [workspaceId, caseId]);
  if (!result.rows[0]) throw new SupplierError("not-found", "That case is not in your workspace.");
  return result.rows[0];
}

async function caseWithEvents(client: PoolClient, workspaceId: string, caseId: string): Promise<CaseView> {
  const row = await readCase(client, workspaceId, caseId);
  const events = await client.query<{ kind: CaseEvent["kind"]; detail: string; created_at: Date }>(
    "select kind, detail::text as detail, created_at from supplier_case_events where workspace_id = $1 and case_id = $2 order by created_at, id",
    [workspaceId, caseId],
  );
  return toCaseView(row, events.rows.map(event => ({ kind: event.kind, detail: decodeWire(event.detail), at: event.created_at.toISOString() })));
}

/** Opens a case on today's finding and freezes the files it was found in, so later money can be measured against them. */
export async function openSupplierCase(workspaceId: string, actor: string, findingId: string, asOf: string = indiaToday()): Promise<{ created: boolean; item: CaseView }> {
  if (typeof findingId !== "string" || !findingId || findingId.length > 400) throw new SupplierError("invalid", "Choose a finding to chase.");
  return transaction(workspaceId, async client => {
    const existing = await client.query<{ id: string }>("select id from supplier_cases where workspace_id = $1 and finding_id = $2", [workspaceId, findingId]);
    if (existing.rows[0]) return { created: false, item: await caseWithEvents(client, workspaceId, existing.rows[0].id) };
    const state = await readState(client, workspaceId);
    const finding = runLeakCheck(state.records, leakSettings(state, asOf)).findings.find(item => item.id === findingId);
    if (!finding) throw new SupplierError("not-found", "This finding is no longer in your records. Check again and pick it from the list.");
    if (finding.amount <= ZERO) throw new SupplierError("invalid", "This finding has no amount to recover.");
    const id = randomUUID();
    await client.query(
      `insert into supplier_cases (id, workspace_id, finding_id, invoice_key, invoice_no, buyer, place, finding_type, category, amount_paise,
         finding, baseline_source_ids, opened_by, opened_at, updated_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11::jsonb, $12::uuid[], $13, clock_timestamp(), clock_timestamp())`,
      [id, workspaceId, finding.id, invoiceKey(finding.invoiceNo), finding.invoiceNo, finding.buyer, finding.place, finding.type,
        finding.category ?? null, finding.amount.toString(), encodeWire(finding), state.active.map(source => source.id), actor],
    );
    await insertEvent(client, workspaceId, id, "opened", { amount: finding.amount, type: finding.type }, actor);
    return { created: true, item: await caseWithEvents(client, workspaceId, id) };
  });
}

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const isDay = (value: unknown): value is string => typeof value === "string" && DAY_PATTERN.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`)) && new Date(`${value}T00:00:00Z`).toISOString().startsWith(value);

export function parseCaseAction(value: unknown): { version: number; action: CaseAction } {
  if (!isObject(value) || !intIn(value.version, 1, 1_000_000) || !isObject(value.action)) {
    throw new SupplierError("invalid", "Send the case version and one action.");
  }
  const action = value.action;
  const version = value.version as number;
  switch (action.type) {
    case "sent": return { version, action: { type: "sent" } };
    case "outcome": {
      if (action.status !== "accepted" && action.status !== "partial" && action.status !== "rejected") {
        throw new SupplierError("invalid", "Choose agreed, part agreed or refused.");
      }
      if (action.status === "partial" && typeof action.agreed !== "bigint") throw new SupplierError("invalid", "Enter how much the buyer agreed to pay back.");
      return { version, action: { type: "outcome", status: action.status, agreed: action.status === "partial" ? action.agreed as bigint : undefined } };
    }
    case "assign": {
      const assignee = action.assignee === null || action.assignee === undefined ? null : typeof action.assignee === "string" ? action.assignee.trim() || null : undefined;
      if (assignee === undefined || (assignee && assignee.length > 80)) throw new SupplierError("invalid", "Keep the name under 80 characters.");
      const followUpOn = action.followUpOn ?? null;
      if (followUpOn !== null && !isDay(followUpOn)) throw new SupplierError("invalid", "Choose a real follow-up day.");
      return { version, action: { type: "assign", assignee, followUpOn: followUpOn as string | null } };
    }
    case "note": {
      const text = typeof action.text === "string" ? action.text.trim() : "";
      if (!text || text.length > 1000) throw new SupplierError("invalid", "Write a note of up to 1,000 characters.");
      return { version, action: { type: "note", text } };
    }
    default: throw new SupplierError("invalid", "That action is not available on a case.");
  }
}

/** One step on a case. The version stops two people from overwriting each other's update. */
export async function updateSupplierCase(workspaceId: string, actor: string, caseId: string, version: number, action: CaseAction): Promise<CaseView> {
  return transaction(workspaceId, async client => {
    const row = await readCase(client, workspaceId, caseId);
    if (row.version !== version) throw new SupplierError("conflict", "Someone else updated this case. Reload to see the latest.");
    const closed = CLOSED_STATUSES.includes(row.status);
    const amount = BigInt(row.amount_paise);
    const bump = "version = version + 1, updated_at = clock_timestamp()";
    if (action.type === "sent") {
      if (row.status !== "open") throw new SupplierError("conflict", closed ? "This case is closed." : "This case is already marked sent.");
      await client.query(`update supplier_cases set status = 'sent', sent_at = clock_timestamp(), ${bump} where workspace_id = $1 and id = $2`, [workspaceId, caseId]);
      await insertEvent(client, workspaceId, caseId, "sent", {}, actor);
    } else if (action.type === "outcome") {
      if (closed) throw new SupplierError("conflict", "This case already has an outcome.");
      const agreed = action.status === "accepted" ? amount : action.status === "rejected" ? ZERO : action.agreed!;
      if (action.status === "partial" && (agreed <= ZERO || agreed >= amount)) {
        throw new SupplierError("invalid", `A part agreement must be more than ₹0 and less than ${formatRupees(amount)}.`);
      }
      await client.query(
        `update supplier_cases set status = $3, agreed_paise = $4, closed_at = clock_timestamp(), ${bump} where workspace_id = $1 and id = $2`,
        [workspaceId, caseId, action.status, agreed.toString()],
      );
      await insertEvent(client, workspaceId, caseId, "outcome", { status: action.status, agreed }, actor);
    } else if (action.type === "assign") {
      await client.query(
        `update supplier_cases set assignee = $3, follow_up_on = $4::date, ${bump} where workspace_id = $1 and id = $2`,
        [workspaceId, caseId, action.assignee, action.followUpOn],
      );
      await insertEvent(client, workspaceId, caseId, "assigned", { assignee: action.assignee, followUpOn: action.followUpOn }, actor);
    } else {
      await client.query(`update supplier_cases set ${bump} where workspace_id = $1 and id = $2`, [workspaceId, caseId]);
      await insertEvent(client, workspaceId, caseId, "note", { text: action.text }, actor);
    }
    return caseWithEvents(client, workspaceId, caseId);
  });
}

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

const PACKET_STYLE = `body{font:15px/1.55 Georgia,"Times New Roman",serif;color:#1d1b16;max-width:46rem;margin:2.5rem auto;padding:0 1.5rem}
h1{font-size:1.5rem;margin:0 0 .25rem}h2{font:600 .8rem/1.2 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;margin:2.25rem 0 .75rem;color:#5d5748}
.meta{font:.85rem/1.4 system-ui,sans-serif;color:#5d5748}pre{white-space:pre-wrap;font:inherit;border-left:3px solid #1d1b16;padding-left:1rem}
table{border-collapse:collapse;width:100%;font:.85rem/1.35 ui-monospace,Menlo,monospace}th,td{text-align:left;padding:.4rem .5rem;border-bottom:1px solid #d8d2c4;vertical-align:top}
td.num{text-align:right;white-space:nowrap}figure{display:inline-block;margin:0 1rem 1rem 0}img{max-width:14rem;border:1px solid #d8d2c4}
figcaption{font:.75rem system-ui,sans-serif;color:#5d5748}footer{margin-top:3rem;font:.75rem/1.4 system-ui,sans-serif;color:#5d5748}
@media print{body{margin:0}}`;

const PHOTO_LABEL: Record<PhotoRole, string> = { seal: "Seal on the vehicle", load: "Loaded goods", pod: "Signed delivery receipt" };

/** A printable evidence packet: the letter, every cited row exactly as saved, and dispatch proof for the invoice. */
export async function buildSupplierPacket(workspaceId: string, caseId: string, asOf: string = indiaToday()): Promise<{ fileName: string; html: string }> {
  return readOnly(async client => {
    const row = await readCase(client, workspaceId, caseId);
    const finding = decodeWire<Finding>(row.finding);
    const settings = await readSettings(client, workspaceId);
    const draft = draftDispute(finding, { businessName: settings.businessName || null, asOf });
    const cited = await client.query<{
      file_name: string; kind: RecordKind; line: number; invoice_no: string; amount_paise: string; record_date: string | null;
      buyer: string | null; reason: string | null; reference: string | null;
    }>(
      `select s.file_name, s.kind, r.line, r.invoice_no, r.amount_paise, r.record_date::text as record_date, r.buyer, r.reason, r.reference
       from supplier_rows r join supplier_sources s on s.id = r.source_id
       where r.workspace_id = $1 and r.source_id = any($2::uuid[])
         and (s.file_name, s.kind, r.line) in (select * from unnest($3::text[], $4::text[], $5::int[]))
       order by s.file_name, r.line`,
      [workspaceId, row.baseline_source_ids, finding.sources.map(s => s.file), finding.sources.map(s => s.kind), finding.sources.map(s => s.line)],
    );
    const dispatches = await client.query<{
      id: string; invoice_no: string; cartons: number | null; vehicle_no: string | null; transporter: string | null;
      place: string | null; seal_no: string | null; dispatched_at: Date;
    }>(
      `select id, invoice_no, cartons, vehicle_no, transporter, place, seal_no, dispatched_at from supplier_dispatches
       where workspace_id = $1 and invoice_key = $2 order by dispatched_at`,
      [workspaceId, row.invoice_key],
    );
    const photos = dispatches.rows.length
      ? await client.query<{ dispatch_id: string; role: PhotoRole; content_type: string; bytes: Buffer }>(
        `select dispatch_id, role, content_type, bytes from supplier_dispatch_photos
         where workspace_id = $1 and dispatch_id = any($2::uuid[]) order by dispatch_id, role`,
        [workspaceId, dispatches.rows.map(item => item.id)],
      )
      : { rows: [] };
    const rowsHtml = cited.rows.map(item => `<tr><td>${escapeHtml(item.file_name)}<br>row ${item.line}</td><td>${escapeHtml(item.kind)}</td>
<td>${escapeHtml(item.invoice_no)}</td><td>${item.record_date ? escapeHtml(formatDay(item.record_date)) : "—"}</td>
<td>${escapeHtml([item.buyer, item.reason, item.reference].filter(Boolean).join(" · ") || "—")}</td>
<td class="num">${escapeHtml(formatRupees(BigInt(item.amount_paise)))}</td></tr>`).join("\n");
    const dispatchHtml = dispatches.rows.map(item => {
      const facts = [
        `Dispatched ${escapeHtml(new Date(item.dispatched_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }))}`,
        item.cartons !== null ? `${item.cartons} cartons` : null,
        item.vehicle_no ? `Vehicle ${escapeHtml(item.vehicle_no)}` : null,
        item.transporter ? `Transporter ${escapeHtml(item.transporter)}` : null,
        item.seal_no ? `Seal ${escapeHtml(item.seal_no)}` : null,
        item.place ? `To ${escapeHtml(item.place)}` : null,
      ].filter(Boolean).join(" · ");
      const figures = photos.rows.filter(photo => photo.dispatch_id === item.id).map(photo =>
        `<figure><img alt="${escapeHtml(PHOTO_LABEL[photo.role])}" src="data:${photo.content_type};base64,${photo.bytes.toString("base64")}"><figcaption>${escapeHtml(PHOTO_LABEL[photo.role])} · sha256 ${createHash("sha256").update(photo.bytes).digest("hex").slice(0, 12)}…</figcaption></figure>`).join("");
      return `<p>${facts}</p>${figures}`;
    }).join("\n");
    const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(draft.subject)}</title><style>${PACKET_STYLE}</style></head><body>
<h1>${escapeHtml(draft.subject)}</h1><p class="meta">Evidence packet · prepared ${escapeHtml(formatDay(asOf))}</p>
<h2>Letter</h2><pre>${escapeHtml(draft.body)}</pre>
<h2>Cited rows</h2>${cited.rows.length ? `<table><thead><tr><th>File</th><th>Kind</th><th>Invoice</th><th>Date</th><th>Details</th><th>Amount</th></tr></thead><tbody>${rowsHtml}</tbody></table>` : "<p>No saved rows match this finding's citations.</p>"}
<h2>Dispatch proof</h2>${dispatchHtml || "<p>No dispatch was recorded for this invoice.</p>"}
<footer>Every amount above comes from a cited row in the supplier's own files. Nothing in this packet was written by a model.</footer>
</body></html>`;
    const safe = finding.invoiceNo.replace(/[^A-Za-z0-9_-]+/g, "-").slice(0, 60) || "case";
    return { fileName: `vognary-case-${safe}.html`, html };
  });
}

export type DispatchInput = {
  clientId: string;
  invoiceNo: string;
  cartons: number | null;
  vehicleNo: string | null;
  transporter: string | null;
  place: string | null;
  sealNo: string | null;
  dispatchedAt: string;
};
export type PhotoInput = { role: PhotoRole; contentType: "image/jpeg" | "image/webp"; bytes: Uint8Array };

function optionalField(value: FormDataEntryValue | null, max: number, label: string): string | null {
  if (value === null) return null;
  if (typeof value !== "string") throw new SupplierError("invalid", `${label} must be text.`);
  const trimmed = value.trim();
  if (trimmed.length > max) throw new SupplierError("invalid", `Keep ${label.toLowerCase()} under ${max} characters.`);
  return trimmed || null;
}

export function sniffPhoto(bytes: Uint8Array): PhotoInput["contentType"] | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  return null;
}

/** Reads the phone form: dispatch facts as text fields, photos as files named seal, load and pod. */
export async function parseDispatchForm(form: FormData, now: number = Date.now()): Promise<{ input: DispatchInput; photos: PhotoInput[] }> {
  const clientId = form.get("clientId");
  if (typeof clientId !== "string" || !/^[A-Za-z0-9_-]{8,64}$/.test(clientId)) throw new SupplierError("invalid", "This dispatch has no device id. Reload the page and try again.");
  const invoiceNo = optionalField(form.get("invoiceNo"), 120, "Invoice number");
  if (!invoiceNo || !invoiceKey(invoiceNo)) throw new SupplierError("invalid", "Enter the invoice number.");
  const cartonsText = optionalField(form.get("cartons"), 8, "Cartons");
  const cartons = cartonsText === null ? null : /^\d+$/.test(cartonsText) && Number(cartonsText) <= 1_000_000 ? Number(cartonsText) : NaN;
  if (Number.isNaN(cartons)) throw new SupplierError("invalid", "Cartons must be a whole number.");
  const dispatchedAt = form.get("dispatchedAt");
  const when = typeof dispatchedAt === "string" ? Date.parse(dispatchedAt) : NaN;
  if (Number.isNaN(when) || when > now + 86_400_000 || when < now - 400 * 86_400_000) throw new SupplierError("invalid", "The dispatch time is not a real recent time.");
  const photos: PhotoInput[] = [];
  for (const role of PHOTO_ROLES) {
    const file = form.get(role);
    if (file === null || typeof file === "string") continue;
    if (file.size > PHOTO_MAX_BYTES) throw new SupplierError("too-large", "Each photo must be under 600 KB. Retake it and try again.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const contentType = sniffPhoto(bytes);
    if (!contentType || !bytes.length) throw new SupplierError("unsupported", "Photos must be JPEG or WebP.");
    photos.push({ role, contentType, bytes });
  }
  return {
    input: {
      clientId,
      invoiceNo,
      cartons,
      vehicleNo: optionalField(form.get("vehicleNo"), 40, "Vehicle number"),
      transporter: optionalField(form.get("transporter"), 120, "Transporter"),
      place: optionalField(form.get("place"), 200, "Delivery place"),
      sealNo: optionalField(form.get("sealNo"), 60, "Seal number"),
      dispatchedAt: new Date(when).toISOString(),
    },
    photos,
  };
}

/** Saves dispatch proof from the warehouse phone. Retrying the same device id never duplicates it. */
export async function saveSupplierDispatch(workspaceId: string, actor: string, input: DispatchInput, photos: readonly PhotoInput[]): Promise<{ status: "saved" | "exists"; id: string }> {
  return transaction(workspaceId, async client => {
    const existing = await client.query<{ id: string }>("select id from supplier_dispatches where workspace_id = $1 and client_id = $2", [workspaceId, input.clientId]);
    if (existing.rows[0]) return { status: "exists", id: existing.rows[0].id };
    const id = randomUUID();
    await client.query(
      `insert into supplier_dispatches (id, workspace_id, client_id, invoice_no, invoice_key, cartons, vehicle_no, transporter, place, seal_no, dispatched_at, created_by, created_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, clock_timestamp())`,
      [id, workspaceId, input.clientId, input.invoiceNo, invoiceKey(input.invoiceNo), input.cartons, input.vehicleNo, input.transporter,
        input.place, input.sealNo, input.dispatchedAt, actor],
    );
    for (const photo of photos) {
      await client.query(
        `insert into supplier_dispatch_photos (id, dispatch_id, workspace_id, role, content_type, bytes, sha256, created_at)
         values ($1, $2, $3, $4, $5, $6, $7, clock_timestamp())`,
        [randomUUID(), id, workspaceId, photo.role, photo.contentType, Buffer.from(photo.bytes), createHash("sha256").update(photo.bytes).digest("hex")],
      );
    }
    return { status: "saved", id };
  });
}

export async function readSupplierPhoto(workspaceId: string, dispatchId: string, role: PhotoRole) {
  const result = await getDatabasePool().query<{ content_type: string; bytes: Buffer; sha256: string }>(
    "select content_type, bytes, sha256 from supplier_dispatch_photos where workspace_id = $1 and dispatch_id = $2 and role = $3",
    [workspaceId, dispatchId, role],
  );
  if (!result.rows[0]) throw new SupplierError("not-found", "That photo is not in your workspace.");
  return result.rows[0];
}

/** Deletes every supplier file, row, check, case and photo in the workspace. The workspace itself stays. */
export async function deleteSupplierData(workspaceId: string) {
  return transaction(workspaceId, async client => {
    for (const table of ["supplier_case_events", "supplier_cases", "supplier_dispatch_photos", "supplier_dispatches", "supplier_checks", "supplier_rows", "supplier_sources", "supplier_buyer_rules", "supplier_settings"]) {
      await client.query(`delete from ${table} where workspace_id = $1`, [workspaceId]);
    }
  });
}

export async function listSupplierWorkspaceIds(): Promise<string[]> {
  const result = await getDatabasePool().query<{ workspace_id: string }>(
    "select distinct workspace_id from supplier_sources where removed_at is null order by workspace_id",
  );
  return result.rows.map(row => row.workspace_id);
}

/** Just the settings, for screens that do not need the full check (the phone capture page). */
export async function loadSupplierSettings(workspaceId: string): Promise<SupplierSettings> {
  const client = await getDatabasePool().connect();
  try {
    return await readSettings(client, workspaceId);
  } finally {
    client.release();
  }
}

export async function readDigestRecipients(workspaceId: string): Promise<{ weeklyEmail: boolean; emails: string[]; settings: SupplierSettings }> {
  const pool = getDatabasePool();
  const client = await pool.connect();
  try {
    const settings = await readSettings(client, workspaceId);
    const result = await client.query<{ email: string }>(
      `select u.email from workspace_members m join users u on u.id = m.user_id
       where m.workspace_id = $1 and m.role in ('owner','admin') and u.email is not null order by u.email`,
      [workspaceId],
    );
    return { weeklyEmail: settings.weeklyEmail, emails: result.rows.map(row => row.email), settings };
  } finally {
    client.release();
  }
}

/** The weekly email body, built from the same digest the screen shows. */
export function digestEmail(digest: Digest, businessName: string): { subject: string; text: string; html: string } {
  const lines = [
    `Week ${formatDay(digest.from)} to ${formatDay(digest.asOf)}`,
    `Due from buyers: ${formatRupees(digest.expected)}`,
    `Received: ${formatRupees(digest.received)}`,
    `Missing: ${formatRupees(digest.missing)}`,
    `To check: ${formatRupees(digest.toCheck)}`,
    ...(digest.unverified > BigInt(0) ? [`Cannot check until later payments are added: ${formatRupees(digest.unverified)}`] : []),
    `Recovered this week: ${formatRupees(digest.recovered)}`,
    `Waiting for a decision: ${digest.actions}`,
  ];
  if (digest.dueSoon.length) {
    lines.push("", "Dispute windows closing this week:");
    for (const finding of digest.dueSoon.slice(0, 5)) lines.push(`- Invoice ${finding.invoiceNo}: ${formatRupees(finding.amount)}, closes ${finding.deadline ? formatDay(finding.deadline) : "soon"}`);
  }
  const subject = `${businessName || "Your business"}: ${formatRupees(digest.missing)} missing this week`;
  const text = lines.join("\n");
  return { subject, text, html: `<pre style="font:15px/1.5 Georgia,serif">${escapeHtml(text)}</pre>` };
}

export type { LeakReport };
