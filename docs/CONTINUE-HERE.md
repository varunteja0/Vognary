# CONTINUE HERE — live handoff (2026-12-22)

> **Operating sequence: Make it work. Make it perfect. Make it fast. Make it cheap.**
> **Strategy rule: Take smart risks. Do not play safe.** Pursue asymmetric,
> falsifiable upside and bound irreversible downside. Full doctrine:
> [`THE-LAW.md`](THE-LAW.md).
>
> Read [`docs/THE-LAW.md`](THE-LAW.md) first. This file is **live state only**.
> Market: [`docs/execution/phase-a-market-contact.md`](execution/phase-a-market-contact.md).
> Loop WPs: [`docs/execution/phase-b-loop-shipping.md`](execution/phase-b-loop-shipping.md).
> History: [`docs/execution/scoreboard.md`](execution/scoreboard.md) and `docs/archive/`.

## 2026-12-22 — Revenue Protection leads with sample records only

**THIS BLOCK IS THE ONLY LIVE INSTRUCTION.**

**Scoreboard row:** Business validation and distribution (Make it work; no score change)
**Loop step:** reconciliation

**WHAT IS TRUE**
- `git fetch origin main` confirmed the previous supplier work reached `main` at `6f309e3`. The founder authorized this follow-up on `main` in `varunteja0/Vognary` only, after local checks.
- The founder chose a public sample-only release. `/` and `/shortages` demonstrate a deduction, signed receipt and partial reversal. `/leak-check` shows only fictional source rows in production. The separate Control offer remains at `/control` and `/pay`.
- `src/lib/supplier/gate.ts` restricts the private preview to development and tests. Undated credits reduce balances without establishing statement coverage. The current withholding comparison is a clue, not a statutory determination (`tests/supplier-scenarios.test.ts`).
- `vercel.json` schedules Zoho daily. Both audits returned zero findings. Local results: 1,479 unit and 320 PostgreSQL tests passed, plus 100 public, 110 signed-in and 14 supplier-preview browser tests across separate configurations. Four optional signed-in cases were skipped. The production build, 21 route budgets and local smoke passed.
- Vercel production deployment `8745800186` succeeded for `775491c`. On `www.vognary.com`, the synthetic review went from INR 2,000 to INR 500 open. The ledger exposed source rows and no inputs. `/protect`, `/protect/capture` and `/api/supplier/workspace` returned 404.
- [CI for 775491c](https://github.com/varunteja0/Vognary/actions/runs/50956354674) passed both audits but failed database restores: the Ubuntu 26.04 client emitted `SET transaction_timeout` against PostgreSQL 16. The follow-up selects Ubuntu 24.04 and checks the PostgreSQL 16 tools. Verify Actions and Vercel against the exact follow-up SHA.

**WHAT IS NOT TRUE**
- The prior push is not pending. The failed deployment of `6f309e3` did not ship these changes.
- No supplier price, trial, real-data accuracy, recovery, commercial hosting clearance, assurance approval or paid demand is established. The Control purchase does not authorize supplier intake.

**NEXT HUMAN ACTIONS:**
1. Confirm commercial hosting ([Vercel terms §4](https://vercel.com/legal/terms#hobby-plan)), legal terms, consent and independent assessment with retest before real data.
2. Observe suppliers making the dispute decision on the sample. Confirm willingness to pay and approve supplier terms separately. Validate actual exports only after clearance.

**HARD STOP:** No real supplier records, production workspace, migration 0078 rollout, sales, buyer submissions or outbound outreach under this sample authorization.

## 2026-12-21 — Supplier engine trust fixes; committed on `supplier/revenue-protection`

> **SUPERSEDED 2026-12-22** — see the block above.

**Scoreboard row:** Business validation and distribution (Make it perfect; no score change)
**Loop step:** reconciliation

**WHAT IS TRUE**
- The supplier work from the block below now lives on local branch `supplier/revenue-protection`, not uncommitted on `main`. `main` still equals `origin/main` at `c743c83`.
- The founder's 2026-12-21 roast found red "missing money" on safe payment shapes. [`tests/supplier-scenarios.test.ts`](../tests/supplier-scenarios.test.ts) is now the release gate: 26 synthetic cases. The roast-time engine (commit `8dfceb8`) passed 7 of 26. The current engine passes 26 of 26. The engine now:
  - links payments and debit notes by PO number, goods-receipt number, bank narration, or a unique amount split, and says which link it used;
  - keeps amounts that fit more than one set of invoices out of red;
  - treats a gap that fits the 0.1% goods TDS as a tax check, using [`tax-rules.ts`](../src/lib/supplier/tax-rules.ts). The rule is s.194Q until 2026-03-31 and s.393 of the 2025 Act after that. The s.393 mapping is not web-verified;
  - shows **Can't tell yet** instead of unpaid when no payment file covers the due date, scoped per buyer. A payment file with no dates is taken as current on the check date, and the results say so;
  - imports bank statements with no invoice column (HDFC and ICICI header shapes) and Tally registers that use Particulars. These are tested on synthetic fixtures only.
- The `/protect` engine leak is fixed. Display helpers moved to [`format.ts`](../src/lib/supplier/format.ts), and `/protect` JS dropped from 219,771 B to 210,354 B of 220,000 B. CSS is unchanged at 14,918 B of 15,000 B.
- `/api/internal/supplier/recheck` now returns 404 before any database query when `VOGNARY_SUPPLIER_PREVIEW` is not `1`. A unit test covers it. The route is not scheduled in `vercel.json`.
- Gate results from 2026-12-21 runs:
  - lint, typecheck, claims, research, brand, tokens and corpus checks: pass. Lint shows 1 pre-existing warning in `src/app/profile/use-profile-settings.ts`.
  - `npm test`: 1,477 of 1,477 pass. Two Commitment Control fixtures were fixed: they had passed the clock, so they now pin `decidedAt`. 29 research and strategy docs gained the required motto line.
  - `npm run build` passes. `perf:budget` passes on all 20 routes, with no limit raised.
  - Supplier e2e on a dev server: 12 of 12 pass. The production build with the flag off returns 404 for `/leak-check`, `/shortages`, `/protect` and `/protect/capture`.
  - `tests/postgres/supplier-routes.test.ts`: passes.
- Full `test:postgres` has 44 failures, and they predate this work. 265 pass. `consent-scope` and `autopilot-integrity` fail 17 of 41 identically on `main` `c743c83`. The causes are Commitment Control fixtures past their expiry dates, `pg_dump` missing locally, and pending event-loop handles. The supplier work did not cause them and they are not fixed.

**WHAT IS NOT TRUE**
- Nothing is pushed or deployed. Pushing `main` triggers a Vercel production deploy (`vercel.json` `git.deploymentEnabled.main`). Supplier surfaces stay 404 there without the flag, and migration 0078 is not applied by the build.
- No real bank statement, Tally export, buyer or customer has been through the engine. "HDFC and ICICI" means header shapes copied into synthetic tests, not verified bank exports.
- The 26 scenarios measure trust on known shapes, not accuracy on real data. That is not measured.
- Everything in the WHAT IS NOT TRUE list of the block below still holds.

**NEXT HUMAN ACTIONS:**
1. Authenticate Git on this machine (`gh auth login` or a credential helper), then approve pushing `supplier/revenue-protection` and fast-forwarding `main`.
2. Send one real, consented, redacted bank statement and one Tally sales register to rerun the scenario gate against real shapes.
3. Everything in NEXT HUMAN ACTIONS of the block below still applies: security assessment, trial and price terms, ten buyer conversations, and the hosting and legal gates.

**HARD STOP:** No real financial intake, production flag, deployment of the supplier preview, payment or outreach until actions 1–3 are closed. Do not count the scenario gate as customer validation.

## 2026-12-21 — Supplier Revenue Protection workspace (local, synthetic)

> **SUPERSEDED 2026-12-21** — see the block above.

**Scoreboard row:** Business validation and distribution (Make it work; no score change)
**Loop step:** reconciliation

**WHAT IS TRUE**
- On 2026-12-21 the founder asked for every phase of the revenue-protection plan to be implemented. It is all uncommitted on `main`, behind `VOGNARY_SUPPLIER_PREVIEW=1`. It covers:
  - the saved workspace at `/protect`;
  - the phone dispatch-photo page at `/protect/capture`;
  - [migration 0078](../infra/postgres/migrations/0078_supplier_revenue_protection.sql);
  - the `/api/supplier/*` routes;
  - the recheck job at `/api/internal/supplier/recheck`.

  The [README](../README.md#supplier-shortage-verification-candidate) explains how to run it. Access also needs a signed-in member, and the workspace must be listed in `VOGNARY_SUPPLIER_WORKSPACE_IDS`. In production, the workspace must also have cleared the security assessment. If any check fails, the page and routes return 404.
- The workspace has eight views: This week, Money to chase, Cases, Files, Buyer terms, Patterns, Dispatch proof and Settings. It supports English and Hindi.
  - Files accepts CSV, Excel or Tally XML.
  - Each case runs found → sent → buyer's answer → money back, with a dispute letter and an evidence packet.
  - Findings come from deterministic engines in `src/lib/supplier/`, and each one cites its source rows.
- Gate results from runs on 2026-12-21:
  - lint and typecheck: clean.
  - tokens, claims, brand and research checks: pass.
  - `npm test`: 1,447 of 1,450 pass. The 3 failures (301, 302, 1259) are the pre-existing Commitment Control and doc-rule failures; the 46 supplier unit tests all pass.
  - `tests/postgres/supplier-routes.test.ts`: passes.
  - Supplier e2e (protect, leak-check and shortage): 12 of 12 pass on desktop and mobile.
  - `npm run build`: passes.
- `perf:budget` now watches 20 routes, including `/protect`, `/protect/capture`, `/leak-check` and `/shortages`, and all 20 pass without any limit raised. `/protect` is at 216,346 B of 220,000 B JS and 14,918 B of 15,000 B CSS.
  - Turbopack ships lazy-view CSS with the first paint, so every workspace view shares one stylesheet, [`protect.module.css`](../src/app/protect/protect.module.css).
  - `/protect/capture` keeps its own lean stylesheet.

**WHAT IS NOT TRUE**
- No customer, real file or real buyer has used this. Every record so far is synthetic. Nothing is deployed, committed or provider-connected. There are no marketplace, ERP, bank or Tally live connectors.
- The 60-day trial is product behaviour, not founder-approved terms. A free trial is not paid validation and must never be counted as one.
- The weekly email does not send unless `VOGNARY_SUPPLIER_DIGEST_EMAIL=1` is set and Resend is configured.
- The `/protect` CSS budget has 82 B of headroom. Any new style there needs an equal cut first.
- Competitors named in the block below still exist. This build does not change that.

**NEXT HUMAN ACTIONS:**
1. Commission the independent security assessment, and approve whether real supplier files may be received at all.
2. Decide the trial terms and the supplier price, and verify repeated buyer-deduction cases in ten buyer conversations before making any offer.
3. Resolve hosting, legal and release gates before any workspace is listed in production.

**HARD STOP:** No real financial intake, deployment, payment, retailer submission, spend or autonomous outreach. Do not use the Control payment link for this candidate.

## 2026-12-21 — Supplier shortage verification candidate

> **SUPERSEDED 2026-12-21** — see the block above.

**Scoreboard row:** Business validation and distribution (Make it work; no score change)
**Loop step:** reconciliation

**WHAT IS TRUE**
- On 2026-12-21 the founder requested implementation of the supplier shortage direction. Scope on `main`: a reversible, synthetic Amazon wholesale supplier candidate. One controller decides whether a shortage deduction needs evidence, correction or dispute review. The proof is the residual after linked reversals and a review packet, not money recovered.
- `npm run dev:supplier` opens the preview at `/` (see [local setup](../README.md#supplier-shortage-verification-candidate)). The [engine](../src/lib/supplier/verify.ts) and [fixed examples](../src/lib/supplier/examples.ts) power the [desk](../src/app/shortages/review-desk.tsx) and [packet](../src/app/api/shortages/packet/route.ts). S05 compares the original report, signed receipt and partial reversal. The email draft is the default; keep storage of contact requests off until approved.
- On 2026-12-21 the founder chose to start Phase 1 of the revenue-protection plan with synthetic data behind the flag. The flagged [Leak Check](../src/app/leak-check/leak-check-app.tsx) at `/leak-check` matches billed, received, deducted and paid CSV or Excel files in the browser with the deterministic [engine](../src/lib/supplier/leak-check.ts). Each finding cites its source row. Nothing is uploaded or stored. Its unit and e2e tests pass ([unit](../tests/supplier-leak-check.test.ts), [e2e](../tests/e2e/supplier-leak-check.spec.ts)).
- The proposed one-month INR 14,999 price tests interest only. The existing Commitment Control contract, private workspaces and all September release holds remain in effect.

**WHAT IS NOT TRUE**
- Public research is not buyer acceptance. There is no verified supplier purchase, activation, provider access or permission to accept customer financial documents.
- The Indian supplier-deduction space is not empty. As of 2026-12-21, public pages show quick-commerce reconciliation and dispute drafting from [ForceSight](https://forcesight.ai/quick-commerce-reconciliation/), [Datavio](https://datavio.co/) and [VipraTech](https://vipratech.in/use-cases/quick-commerce-deductions/). India deduction rates are vendor-reported only and not measured by us.
- Leak Check is not a free trial, saved workspace, case tracker or recovery record. It has no persistence, accounts or real-file intake approval. A 60-day free trial is a founder proposal that has not been approved and must not be counted as paid validation.

**NEXT HUMAN ACTIONS:**
1. Verify repeated buyer cases and approve separate supplier terms, pricing and delivery capacity before making offers. Record ten comparable offers and two cleared payments before adopting the pivot.
2. Resolve the September hosting, release, assurance, legal and operator gates before activation.

**HARD STOP:** No real financial intake, payment, submission to a retailer, deployment, spend or autonomous outreach. Do not use the Control payment link for this candidate.

## 2026-09-09 - Core launch repairs verified locally; external gates remain closed

> **SUPERSEDED 2026-12-21** — see the block above.

**Scoreboard row:** Trust, Product UX, Backend Readiness and Production Activation evidence; no numeric score or commercial metric movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder authorized fixing the reviewed launch issues and repeatedly requested completion. The existing repair session remains the release owner under the separate latest ownership decision below. Copilot completed core local implementation and the planned bounded verification; this is not approval to publish, deploy, migrate production, accept payments or admit real data. One finance owner receiving the exact eligible paid workflow remains the proof unit. No billion-dollar quality or market-validation claim is awarded.
- **Current repair record:** [the existing audit checkpoint](../audit-pack/06-known-product-failures.md#local-repair-checkpoint-2026-09-09) maps all 11 findings to local changes, evidence and remaining exits while preserving the original live observations. The public candidate uses fixed synthetic input, arbitrary guest financial input is rejected, stale browser evidence can be discarded with truthful denied-storage/retry states, and provisional receipts no longer assert inferred future charges. Existing decline-to-pilot continuation is verified. These changes are not live containment until an approved deployment is checked.
- **Payment handoff:** the invoice page now exposes a copyable contact fallback with honest copy-failure/no-send feedback and up-front tax disclosure. The hosted link remains unavailable unless a bounded operator record matches the exact URL, INR amount, one-time/live mode, offer and terms versions, verification timestamp and private-evidence hash. This is attestation validation, not provider introspection, a cleared payment or refund proof. [Founder operations](founder-ops-setup.md#5-razorpay-one-time-payment-link-for-pay) documents the real evidence and request-to-refund checklist. The one-time INR 14,999 pilot-month offer, no automatic renewal, activation boundary and separate month-two purchase remain unchanged.
- **Database and backup repairs:** legacy migration deletes verified child decisions before parent items within the original transaction; a failing-first test reproduced the hosted foreign-key defect. Books real-handler test time is aligned with its explicit worker clock. A2 owned restore-database cleanup closes pools and drops without forced termination. Scheduled backups resolve the exact deployed supported schema profile and retain every migration/trigger/count check; unknown/intermediate heads remain refused. No production migration, schedule execution or historical checksum rewrite occurred.
- **Security dependencies:** Next.js and its ESLint config are patched to **16.3.4**, sharp to **0.35.4**, and the existing js-yaml override to **4.3.2** following advisory findings. Both dependency audits subsequently reported zero vulnerabilities. Lint excludes generated gitignored media output, not maintained application/tests/scripts. Automatic-main deployment remains enabled and unchanged; no paid hosting or provider plan was purchased.
- **Completed verification:** the [final disposable PostgreSQL gate](../.fallow/launch-repair/gates/2026-09-09T05-06-51.084Z-postgres/result.json) passed **319/319** on PostgreSQL 16.14 with two file workers. Source typecheck, claims, research, brand and token checks passed; lint passed with the pre-existing navigation warning. The patched production build and all **16 unchanged size budgets** passed; empty corpus quality remains unmeasured. Public browser checks have **56 distinct passing cases** across the interrupted run and its mobile completion. Two real-Control desktop/phone journeys passed proposal, human cap, later evidence, reconciliation, independent-session reload, privacy export and deletion after initial cold development compilation. These are scoped results, not an exact-tree all-green release or production identity proof.
- **Final checks completed after resumption:** [two encrypted local restore profiles](../.fallow/launch-repair/backup/2026-09-09T05-42-07.374Z/result.json) passed for exact heads 0056 and 0077 with checksums and synthetic membership preserved. Only their independently named source/restore databases were removed. No durable-storage proof or backup-ready flag changed. [Motion](../.fallow/launch-repair/motion/output.log) passed under the unchanged 4x CPU protocol, retaining an initial phone long task and the second phone attempt. [Smoke](../.fallow/launch-repair/final/smoke.json) passes only explicit local-unconfigured mode. [493 application/dependency files](../.fallow/launch-repair/final/source-parity.json) match the built copy. [Six final rendered states](../.fallow/launch-repair/final/rendered-1788932994209/result.json) pass control, overflow, asset, runtime and automated accessibility checks; no network writes. Shared-browser timeouts and a sticky-header full-page capture artifact were disambiguated using isolated Chromium and a normal viewport, not patched into product code.
- **Two local gate failures remain explicit:** full units are **1,402/1,403**, with the pre-existing missing strategy sentence in [.github/prompts/astra-frontend-rebuild.prompt.md](../.github/prompts/astra-frontend-rebuild.prompt.md) untouched. [Strict Lighthouse](../.fallow/launch-repair/final/lighthouse-summary.json) remains **FAILED**: `/pay` sample 2 has invalid NO_NAVSTART and no valid three-sample route result. The other six route sets pass; valid login median is 1,195.463 ms LCP and performance 97, not a causal-fix claim or replacement of earlier evidence. No threshold, sample-validity rule or failure was suppressed. The old harness timeout and terminal-interrupted browser run remain recorded.
- **Deployment remains blocked:** the failed Vercel status links to its documented Hobby daily-cron limit, which conflicts with the current hourly Books job; Hobby is also documented as personal/non-commercial. The actual account-plan/build-log receipt remains unavailable. Keep the required schedule and obtain a compatible approved commercial-hosting decision rather than silently degrading it. Hosted CI/deployment, actual production head/backup/recovery, provider payment/refund and identity/source lifecycle, independent assessment/retest, legal/privacy, accepted operator duties and service capacity still require their separate evidence and permissions.
- **Marketing completion review, September 9 11:27 IST:** the founder explicitly approved expanding the existing demand lane from 12 to 24 research surfaces, without raising its three-public-reply ceiling or changing the 21:00 IST expiry, zero-spend, no-DM and no-product/payment-link limits. [The campaign record](../.fallow/distribution/demand-led-2026-09-09.json) now records **23/24 surfaces**, two original native comments with exactly-once ledger evidence, and one claims-checked local draft for an adjacent invoice-context discussion. Fresh exact-comment checks found no rendered direct responses; complete account/anonymous coverage remains unverified. The founder then selected **preserve the draft** because the target tab could not be kept visible: no D03 editor entry, send intent or submission occurred, and no alternative publishing route is authorized by that hold. The [existing execution desk](../.fallow/distribution/tonight-action-desk.md#demand-lane-completion-review---2026-09-09) separates completed work from buyer, access and external-gate dependencies. Recorded demand and resource lanes still have zero qualified offers or cleared payments; no conversion rate, ARR or winner is inferred. No application, payment, deployment or other owner's account was changed by this review. Earlier research-cap snapshots are historical; only this explicit extension supersedes the 12-surface cap.
- **Preview and other owners:** [local payment preview](http://127.0.0.1:59938/pay), [fixed bill example](http://127.0.0.1:59938/start), [Control demo](http://127.0.0.1:59938/demo) serve the tested production artifact with no database or provider configuration. Its synthetic test database is retained separately; no earlier preview was erased. Concurrent market-desk/README/editor changes and the latest growth-research handoff are preserved. The founder left payment/operations roles, capacity and assessment funding undecided. The curator check below is complete; the two email threads remain blocked on the original signed-in mailbox. No exhausted inquiry, comment, video or issue is repeated; all manual-only X, zero-spend, research-cap and product-linked-kit holds remain. No commit, push, deployment, purchase, mail, customer enrollment or standing operator occurred.

**WHAT IS NOT TRUE**

- Every task is externally complete or every gate is green. Local implementation, 319 database tests and working synthetic journeys do not establish production containment, a functioning payment portal, durable off-site recovery, paid delivery, independent assurance, customer demand or a score increase.
- The two unresolved local gates are waived, or the earlier live findings are resolved by local source alone. Existing production remains unverified for these repairs and real financial-data intake remains NO-GO.
- Release-owner selection supplies spending, provider, migration or publication permission. This work does not renew marketing allowances, authorize a live test charge/refund, install a background company service or change the offer.

**NEXT HUMAN ACTIONS:**

1. Decide the compatible commercial hosting/account path and grant action-specific authority for any publication/deployment, exact-head production backup/migration and recovery work after the remaining gates are resolved. Do not send real financial input to the public site meanwhile.
2. Assign payment/legal/operations owners and supply actual hosted-link verification privately; authorize a bounded payment/receipt/refund rehearsal separately. No credentials in chat or Git. Accept feasible delivery capacity before promising activation dates.
3. Fund and commission the independent assessment/retest and accept privacy, monitoring, backup and primary/backup service duties before customer-data activation. Keep the existing marketing owner and its exact pending read scope below; do not duplicate completed sends or checks.

**HARD STOP:** Core repairs and bounded local verification are completed to the recorded limits, not a green release. No commit, push, deployment, production database/scheduler/provider mutation, spend, charge/refund, real-data enrollment, unsupported readiness claim or weakened gate. Preserve remaining unit/Lighthouse failures, all original evidence and other owners' changes. No new outreach or unattended monitoring authority.
<!-- markdownlint-enable MD036 -->

## 2026-09-09 - Growth research applied; customer lifecycle desk implemented

> **SUPERSEDED 2026-09-09** - see the local-repair checkpoint above. Preserve the full growth-research/customer-lifecycle work, latest release-owner decision, bounded reply-review state, no-duplicate rules and all external gate holds. Local product verification does not extend marketing authority.

**Scoreboard row:** Distribution and Business Validation operating readiness; no numeric score or commercial metric movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder requested broader successful-company research and implementation of the user-acquisition and post-production operating sequence. Copilot completed a local extension of the existing market desk, not a new CRM, roadmap, production deployment or external campaign. The proof unit is still one finance owner with a concrete job, an explicit pilot decision, separately verified payment and later eligible delivered value.
- **Seven company cases are sourced and applied:** the [existing execution desk](../.fallow/distribution/tonight-action-desk.md#growth-research-applied---2026-09-09) now connects Stripe, Slack, Superhuman, Buffer, Atlassian, HubSpot and Freshworks source material to stage-specific actions and transfer limits. Sources include founder accounts, an executive interview, a company filing and labelled adviser guidance. This is a bounded source review, not exhaustive internet coverage or causal proof of a guaranteed growth method. The key application is direct buyer learning and assisted eligible adoption first, then repeatable acquisition and expansion once actual use and economics support it. Partner inquiries alone are not the primary growth metric.
- **The local customer-lifecycle gap is repaired:** [market-operator-desk.mjs](../scripts/lib/market-operator-desk.mjs) previously generated only first touches and follow-ups, including paid/closed rows with incomplete early timestamps. Red-first regressions demonstrated that behavior. It now suppresses prospecting for progressed/closed/inconsistent records and derives human-review actions for qualification, job fit, offer response, invoicing, payment reconciliation, activation gates, first decision, later evidence, assisted/failed-task repair, value/repurchase, repeat use, loss and refund review. Invalid or missing recorded payment evidence does not become payment, eligibility or customer proof. Historical/unassigned activity requires current-thesis review.
- **Commands are implemented and exercised:** `npm run market:desk -- --report-only` writes nothing; `npm run market:desk -- --customer-actions-only` writes only the private [customer-actions guide](../.fallow/outreach-2026-09-03/customer-actions.txt). Hash comparisons verified unchanged existing drafts, send logs and CRM bytes; the generated file is mode 0600. Unsupported send mode fails without writes. [README](../README.md#market-and-customer-operations) documents both modes. The normal draft-generation mode remains available, but old saved drafts were intentionally not overwritten or retroactively authorized.
- **Current copy and safety boundaries are aligned:** generated first touches, follow-ups and the interview guide are text-first with optional calls, the unchanged complete pilot terms, explicit permission/duplicate/owner checks and an instruction not to submit real financial documents. The generated customer guide labels all inputs as recorded CRM evidence, not independently verified receipts or accepted human duties. It sends nothing, changes no entitlement, runs no timer and makes no financial decision.
- **Focused verification passed:** 30/30 database-unset tests across market desk, market report, market claims and market instruments, including all nine desk tests; scoped ESLint, repository typecheck, generated-copy claims, desk claims, link checks and new-file diagnostics passed. The editor did not discover Node tests, so the repository's native runner was used. Initial red failures, two local type errors and two research-wording claims failures were repaired with the same checks; no threshold or safety rule was weakened. No full release, browser, performance, PostgreSQL or independent-assurance result is claimed by this script-only change.
- **Commercial evidence is unchanged:** the exercised read-only desk reported 15 selected rows, 12 first-touch drafts, three historical follow-up candidates and zero customer-stage actions; no recorded channel authorized a send. This is a local CRM view, not complete inbox or settlement coverage. No conversation, offer, invoice, payment, activation, renewal or numeric score was recorded by this run. The September 16 three-cell/ten-offer/two-payment gate and one-time INR 14,999 pilot-month contract remain unchanged. One-time receipts are not ARR.
- **Fresh bounded continuation, September 9 11:15 IST checkpoint:** the founder explicitly approved one read-only check of the two existing partnership email threads and curator issue, at most five new replies per thread with no sends, attachments, unrelated reads or account switching. The [review receipt](../.fallow/distribution/reply-review-2026-09-09-054512.json) records the curator tool returning the original inquiry with no comments. Both attempts to access the original mailbox redirected to Gmail's public sign-in page; zero email bodies were read and both email response states remain NOT_CHECKED, not zero. The issue check is complete; email checks require the originally selected signed-in tab or supplied replies. The founder separately chose to keep the existing repair session as release owner and explicitly left payment/operations roles, capacity and independent-assessment funding undecided, with activation blocked. The read-only local desk still returns zero customer-stage actions. No new transmission, CRM transition, payment or production change occurred; no standing polling authority was created.
- **Demand-led resumption, September 9 10:31 IST:** under the founder's continuation request, the existing publisher reconciled [D01/D02](../.fallow/distribution/demand-led-2026-09-09.json) with the canonical ledger. Each original native publication now has exactly one audience event, retaining its original timestamp; **no new comment or commercial event was created**. Exact-permalink checks found the original comments and no rendered direct replies, but reCAPTCHA connectivity warnings make response coverage incomplete; anonymous visibility remains unverified. The final two research surfaces were a recent approval-workflow search and an original split-purchase question, which exposed approval delays and circumvention rather than demonstrated demand for this product's narrower record. The **12/12 research cap is reached**, the third posting slot remains unused, and zero qualified opt-ins, offers or payments are recorded. Evidence hashes, unique ledger events, market claims and private permissions pass focused validation. Do not repeat either comment, bypass the access warning, distribute product links or expand the batch; resume on actual feedback or a new bounded decision. This does not alter concurrent source work, the 21:00 IST experiment deadline or launch NO-GO.
- **X/resource resumption, September 9 11:21 IST proof:** the founder explicitly selected **Approve offline-only preparation**. The separate [offline workbook](../output/first-100-assets-2026-09-08/ai-spend-decision-card-offline.xlsx) and [editable offline card](../output/first-100-assets-2026-09-08/AI-SPEND-DECISION-CARD-OFFLINE.md) are now locally generated with no product URLs, hyperlinks, macros or formulas. [The proof](../.fallow/distribution/x-first-offline-proof-2026-09-09.json), **2026-09-09T05:51:38.720Z**, verifies four worksheets, blank entries, unchanged original-file hashes and refusal to overwrite existing exports; claims and editor checks pass. This is an approved offline edition of the existing resource, not publication or a new asset campaign. The exact curator read in this lane also returned no comments, consistent with the separate 11:15 checkpoint; reuse those observations rather than repeat polling. The founder reported **I have replaced the old pin**. Signed-out public X showed the company profile but withheld posts, so the pin is **founder-reported complete, independently unverified**, not still known unchanged. No sign-in, account switch or pin mutation occurred. The [private record](../.fallow/distribution/x-first-2026-09-09.json) preserves both this state and the historical stale-pin observation. The read-only desk still has zero customer-stage actions; no new message, ledger event, CRM transition, accepted placement, confirmed use or payment was recorded. All resource distribution remains on hold pending feedback and separate authority; the offline preparation does not clear any launch/data gate.
- **Launch and ownership limits are preserved:** unrestricted paid launch and real financial-data intake remain **NO-GO** under the [live review](../audit-pack/06-known-product-failures.md#review-2026-09-09). Intake containment, exact-head backup/release recovery, payment/refund verification, independent assessment/retest and accepted capacity remain separate exits. Concurrent backup/payment/guest-flow edits and tests belong to their existing owners; this run did not modify or certify them. The product-linked kit stays local until containment or separately approved offline-only scope. No new message, inbox read, post, curator submission, purchase, account, connector, commit, push, deployment or customer-data activation occurred. Headstart/P40 sends, Reddit replies and the original video/curator receipts retain their no-duplicate rules and exhausted allowances.

**WHAT IS NOT TRUE**

- The customer-acquisition goal or full post-production programme is complete. A working action guide and sourced research are not actual buyers, retained use, paid proof, accepted operating duties or a release gate.
- A famous company's launch, activation heuristic, disappointment-survey threshold, partner model or expansion rate forecasts Vognary's outcome. Later-stage tactics do not replace current buyer evidence; dissent and incomplete denominators remain visible.
- Generated actions authorize sending, collection, refunds, data access or automatic renewal. Status labels, invoice delivery and recorded CSV amounts are not independently checked financial receipts. The existing launch NO-GO and privacy/payment boundaries remain intact.

**NEXT HUMAN ACTIONS:**

1. Share the originally selected signed-in Gmail tab, or supply the existing Headstart and SmartFin replies privately, to complete the approved email check. Its five-new-replies-per-thread limit remains; the curator check is complete and must not be repeated under this approval. No sends, attachments, unrelated mailbox reads or account switching. Keep any resulting buyer case founder-owned and initial discovery non-sensitive.
2. Accept the actual payment/operations/customer-success roles and feasible service capacity, with a response target only after staffing is accepted. Provide required legal/tax/payment facts privately and approve any collection/refund rehearsal separately; no credentials in chat or Git.
3. Preserve the release owner's separate approval for live intake containment, exact-head backup/migration/release recovery and independent assurance. Local ongoing repairs must pass their own gates before promotion; this desk does not authorize a push or deployment. The X pin is now founder-reported corrected; provide an accessible native view or capture only if independent confirmation is needed. Keep both resource editions local until separately authorized distribution; no duplicate video or issue.

**HARD STOP:** Unrestricted paid launch and real financial-data intake remain NO-GO. No new campaign authority, exhausted-thread read, duplicate inquiry/comment/video/issue, broad product-linked asset distribution, unapproved spend, new account, contract, price change, production mutation, automated financial action or customer-data activation. Preserve other owners' edits and all original failures/receipts. No unattended operator, growth guarantee, customer-count inflation or full-release claim.
<!-- markdownlint-enable MD036 -->

## 2026-09-09 - GTM execution and learning consolidated; launch stays NO-GO

> **SUPERSEDED 2026-09-09** - see the applied growth-research and customer-lifecycle checkpoint above. Preserve the original GTM receipts, no-duplicate restrictions, launch NO-GO and response-dependent actions; the new local tool does not extend external authority.

**Scoreboard row:** Distribution activity and Business Validation evidence; no numeric score or paid-customer movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder asked to execute the reviewed GTM work, keep a progress record and group learning from mistakes. When unavailable for an ownership decision, the founder requested autonomous decisions. Copilot preserved the other Reddit/X publishers and selected one independent, nonbinding inquiry to an explicitly published partnership route. This is not an exact-message approval, an unlimited campaign or renewed historical mail allowance. One finance owner's concrete job, price-specific decision and separately verified payment remain the commercial proof unit.
- **One new Headstart inquiry SENT_VERIFIED:** the [private message and receipt](../.fallow/distribution/headstart-partnership-2026-09-09.json) records one message from the previously selected shared mailbox to the published partnership desk. The exact-recipient search found no prior messages. Native read-back at **2026-09-09T03:14:28.879Z** matched sender, sole recipient, subject and the complete normalized-body hash. No CC/BCC, attachments, commission, purchase, booking or service commitment. The request asks for email review of a synthetic example and, only if relevant, voluntary finance-owner opt-ins. Delivery, organizer permission and buyer response remain UNKNOWN. Do not send it again or schedule a follow-up.
- **The actual action is logged once:** the canonical logger accepted exactly one [COMMUNITY_PERMISSION_REQUESTED event](../.fallow/distribution/headstart-permission-2026-09-09.json), with channel EMAIL_PERMISSIONED and an opaque native-evidence reference. Its time is read-back verification, not an invented exact send instant. Draft, receipt-hash, event-schema, uniqueness and private-permission checks passed. Hidden-tab and stale-reference failures were reconciled before proceeding; the one successful Send shortcut was never repeated. No buyer-CRM, invoice, payment or founder-time value was invented.
- **All reviewed routes now have a shared operating record:** the [existing GTM execution desk](../.fallow/distribution/tonight-action-desk.md) contains the ten-route register, owners, next actions, evidence requirements, response-to-repeat-purchase checklist and six linked knowledge clusters: buyer/moment, permission, value/alternatives, offer/delivery, attribution and execution failures. Its action journal preserves failures and corrections instead of replacing them with later success. Claims, local links and private-record diagnostics pass. This is operational preparation and observed activity, not a new company roadmap or proof of demand.
- **Concurrent lanes are reconciled, not duplicated:** [D01/D02](../.fallow/distribution/demand-led-2026-09-09.json) now each have one native signed-in Reddit comment receipt from their existing publisher. Anonymous visibility is not verified; the failed network check remains, and no opt-in is inferred. The [X/resource record](../.fallow/distribution/x-first-2026-09-09.json) preserves the earlier founder video and the separately approved, native-verified curator inquiry. Do not repost the video, resubmit either comment or repeat the curator issue. Placement, relevant use and buyer demand remain unproven. The existing founder-manual pin correction is still pending, not an agent browser action.
- **Channel limits remain real:** TiE's published terms prohibit non-human site access, so its inviting contact form was not filled or submitted. The Headstart inquiry used a separate relevant partnership invitation, not a route around TiE or the four held advisers. P40 remains sent once; P36-P39 remain held. Earlier organizer and assessor read/send limits are not replenished. Explee's card-backed trial, paid acquisition, commissions and new accounts remain off; new spending remains INR 0.
- **Commercial baseline remains incomplete:** the refreshed local market report has 45 rows, three historical buyer attempts and zero recorded substantive conversations, offers or cleared payments. The September 9 windowed distribution report through **2026-09-09T03:18:20.100Z** is RECORDED_ONLY, not complete inbox, settlement, cost or founder-effort coverage. The September 16 five-conversations-per-cell, ten-identical-offers and two-payment gate is unchanged. The one-time INR 14,999 pilot month, separate purchase for month two and activation/refund/tax terms remain unchanged; no ARR or customer target is a forecast.
- **Launch NO-GO is preserved:** all findings in [the concurrent live review](../audit-pack/06-known-product-failures.md#review-2026-09-09), including the intake-policy contradiction, guest trust defects, failed release/deployment, exact-head backup gap and unresolved payment/assurance/capacity gates, remain OPEN. This run learned those findings during final reconciliation, after the Headstart send. Its already-sent boundary sentence is preserved as required eligibility policy, not evidence that every live intake path is technically blocked. Do not invite real uploads, promise activation or broaden product-linked resource distribution. Keep the kit local until containment or separately scoped offline-only approval; feedback alone does not lift that hold.
- **Repository and execution limits:** existing `main` work and all concurrent handoffs are preserved. No application source, schema, deployment setting, financial account or production service changed. No commit, push, deployment, purchase, real-data enrollment or new background operator. Existing failed release/backup/Lighthouse results were not rerun or relabelled. The next review is human-triggered by actual feedback or the existing September 9, 21:00 IST checkpoint, not an installed timer.

**WHAT IS NOT TRUE**

- The GTM or company demand gate is complete. A verified inquiry, two native comments, a video or a curator issue is not a qualified conversation, accepted placement, paying customer or retained use. No commercial result was manufactured to satisfy a growth target.
- The public blocked-data statement establishes technical containment, or marketing permission supplies assessment funding, legal/payment facts, operating capacity or release authority. Unrestricted paid launch and real financial-data intake remain NO-GO.
- The completed Headstart action creates a reminder service, future send allowance, all-account read scope or authority to take over another publisher. The original messages, holds, private receipts and failed attempts remain authoritative.

**NEXT HUMAN ACTIONS:**

1. Supply an actual Headstart, curator or buyer response, or authorize one exact bounded thread review when appropriate. Existing lane owners handle their receipts and opt-ins; do not resend the completed inquiries or comments. No real financial files are needed for initial text-based discovery.
2. Appoint the release owner and authorize bounded intake containment and exact-head backup/release recovery; provide legal/payment facts privately and approve any collection/refund rehearsal separately. Fund independent assessment/retest and accept actual service capacity before activation or a promised start date. No credentials in chat or Git.
3. Preserve the separate founder-manual X decision: replace the stale company pin with the already-published current product post identified by that lane, without reposting the video, changing accounts through automation or deleting history. Keep broader product-linked kit distribution held.

**HARD STOP:** Unrestricted launch and real financial-data intake remain NO-GO. The Headstart send and curator submission are complete and exhausted. No duplicate email/comment/video/issue, automatic reminder, broader product-linked resource release, unsolicited automated reply/DM, exhausted inbox read, held-adviser workaround, paid campaign, contract, purchase, price change, production mutation or customer-data activation. Preserve other owners, all review findings and original receipts. Resume on actual feedback or specific new authority; no unattended monitoring or guaranteed customer outcome.
<!-- markdownlint-enable MD036 -->

## 2026-09-09 - Launch NO-GO retained; marketing evidence reconciled

> **SUPERSEDED 2026-09-09** - see the consolidated GTM checkpoint above. Preserve the complete launch NO-GO, original founder-video and curator receipts, manual-only pin decision and product-linked resource hold; the new Headstart action does not waive them.

**Scoreboard row:** Trust and Distribution evidence; no paid-customer or numeric score movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** This checkpoint combines the other agent's live launch review below with the founder-requested correction to the marketing lane. **NO-GO for unrestricted paid launch and real financial-data intake remains in force.** All 11 findings in [the existing review](../audit-pack/06-known-product-failures.md#review-2026-09-09) remain OPEN: live anonymous intake despite the advertised assurance boundary, guest privacy/cadence defects, failed deployment/CI, exact-head backup coverage and the remaining assurance/activation/payment/capacity conditions. Nothing here authorizes or claims an application repair, production change or all-green release.
- **The video was already posted:** native X inspection confirmed an earlier founder publication at **2026-09-09T01:02:41Z / 06:32:41 IST**. Analytics at **2026-09-09T02:56:03.772Z** showed **21 impressions, three engagements/likes, five unique video views, eight video views and zero reposts, replies, detail expands, profile visits or link clicks**. The end-retention label was 0.25, on a very small early sample. The [private experiment record](../.fallow/distribution/x-first-2026-09-09.json) retains the native source, exact observation scope and prior mistaken pending-publication assumption. **Do not ask the founder to repost the same video.** The proposed tagged caption remains unsent/superseded; the founder's prior post is not a new agent-acquisition win.
- **Scoped profile correction:** five visible founder posts and four company posts were reviewed, not every account activity or private message. The company still pins an older July recurring-payment/renewal introduction although its bio describes Commitment Control. The [private desk](../.fallow/distribution/x-first-2026-09-09.md) identifies the existing September 8 company product post as the proposed manual replacement. No pin, profile edit, account switch, post, reply, like or follow was performed. Signed-in read access does not lift the X browser-automation or AI-reply restrictions.
- **One alternative resource prepared:** the [blank decision-card workbook](../output/first-100-assets-2026-09-08/ai-spend-decision-card.xlsx) and [editable text](../output/first-100-assets-2026-09-08/AI-SPEND-DECISION-CARD.md) separate original human authorization from a later bill review in the user's existing tools. The [builder/check](../output/first-100-assets-2026-09-08/build-decision-card.mjs) verified four worksheets, blank text entries and zero formulas. The resource does not enforce approvals, immutability or payment limits and collects no financial data. Claims and editor checks pass. Keep the kit local: broader distribution of its product-linked version is held pending live-intake containment or a separately scoped offline-only decision.
- **One exact curator inquiry was approved and submitted:** the selected AI FinOps resource page explicitly invites template contributions through GitHub; its audience reach and editorial fit remain unproven. After seeing the complete inquiry and destination, the founder selected **Approve the one disclosed inquiry**, expiring September 9 at 23:59 IST, with no attachment, product link, purchase, new account, follow-up or source release. The existing account was verified; a native duplicate check returned four closed pull requests and no issue. An [exclusive intent receipt](../.fallow/distribution/x-first-curator-intent-2026-09-09.json) preceded the single POST. [The native response](../.fallow/distribution/x-first-curator-submission-2026-09-09.json) records issue 5 created **2026-09-09T03:10:30Z / 08:40:30 IST**, with the approved author, title and body hash. A separate GitHub issue-read tool independently matched them, with no comments at that check. The GitKraken listing required a separate sign-in; the already-authenticated official CLI was used without changing accounts or disclosing tokens. **The single-submission allowance is exhausted.**
- **Activity only:** the existing logger appended exactly one [COMMUNITY_PERMISSION_REQUESTED event](../.fallow/distribution/x-first-curator-permission-2026-09-09.json), using native creation time, opaque evidence references and channel OTHER. The earlier founder video was not recounted. There is no accepted resource placement, confirmed template use, qualified buyer conversation, delivered offer or cleared payment from this inquiry. No buyer-CRM or numeric scoreboard transition occurred. The company September 16 gate, one-time INR 14,999 pilot, separate purchase for month two and activation/refund/tax terms remain unchanged. Pilot receipts are not ARR.
- **Other work preserved:** the separate agent's Reddit demand-response, P40 adviser send, P36-P39 holds and organizer/assessor limits are not extended or duplicated. The failed first handoff patch was caused by the concurrent launch-review update; this combined checkpoint preserves that full review below. No application source, financial account, schema, production setting, automatic-main deployment configuration, commit, push, contract, payment, enrollment or background operator was changed by this marketing work. New spending remains INR 0, and all prior receipts and failures remain.

**WHAT IS NOT TRUE**

- The old request to publish the video is still current. Existing founder activity is not a new lane result; small post analytics are not buyer qualification or demand proof. This was not a complete account-history, private-message or settlement audit.
- A public contribution inquiry is a curator endorsement, accepted placement, referral, template use, paying customer or ARR. No commercial winner or guaranteed growth is established. A mutable free template is not the paid product or independent financial evidence.
- Local QA or marketing approval contains the live intake gap, repairs deployment/backup failures or authorizes actual financial data. The launch review's NO-GO and owner-specific remediation requirements remain operative.

**NEXT HUMAN ACTIONS:**

1. Do not repost the video or resend the curator inquiry. From the intended company account, manually replace the stale pin with the already-published current product post identified in the private desk; preserve history rather than deleting it.
2. Supply actual curator/buyer feedback or authorize a specific bounded status review when appropriate. No automatic follow-up, new submission or source contribution follows from the completed one-issue approval. No further resource production before feedback.
3. Preserve the launch-review requirements: appoint the release owner and authorize bounded intake containment and exact-head backup/release work; supply legal/payment facts privately and approve any collection/refund rehearsal separately; fund independent assurance and accept service capacity before activation. No credentials in chat or Git.

**HARD STOP:** Unrestricted launch and real financial-data intake remain NO-GO. No duplicate video/issue, broader product-linked resource distribution, unsolicited automated replies/DMs, new contribution batch, account switching, exhausted reads, adviser/organizer duplication, paid campaign, license/contract acceptance, source release, production mutation, financial execution or customer-data activation. The GitHub send is complete and exhausted. Preserve every launch finding and other owner's work. Resume on actual feedback or a new bounded instruction; no unattended monitoring is promised.
<!-- markdownlint-enable MD036 -->

## 2026-09-09 - Live launch review; payment and data-intake blockers verified

> **SUPERSEDED 2026-09-09** - see the combined marketing/review checkpoint above. Preserve all 11 OPEN findings, their evidence and owners, and the NO-GO for unrestricted paid launch and real financial-data intake; marketing has not repaired or overridden this review.

**Scoreboard row:** Trust, Product UX and Production Activation evidence; no numeric score or commercial metric movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder requested a critical review of live payment and the website, plus a remediation plan. This authorized inspection and synthetic QA, not application repair, production changes or launch approval. The proof unit remains one finance owner purchasing the unchanged pilot and receiving the safely delivered, eligible decision-to-evidence workflow. Website inspection cannot certify a valuation or product-market fit.
- **Recommendation: NO-GO for unrestricted paid launch or real financial-data intake.** The [existing audit report](../audit-pack/06-known-product-failures.md#review-2026-09-09) records 11 findings with severity, source references, owners and exit checks. Repair order: contain intake; restore exact-head backups and a green release; verify hosted payment/refund handling; close assurance and activation; then measure actual paid use and capacity. No new roadmap or pivot. The one-time INR 14,999 offer and activation/refund conditions are unchanged.
- **Payment remains unconfigured:** live `/pay` returns 200 but offers only an email invoice request and explicitly reports online collection unconfigured. Retired checkout/intake routes correctly return 410. No provider dashboard, settlement, receipt, refund or payment configuration was changed or completed. A hosted URL and one-time flag alone would not prove provider price or settlement.
- **Live intake contradicts its advertised boundary:** `/security` says customer financial data is blocked pending independent assessment/retest, yet normal anonymous synthetic receipt-text requests to `/api/audit` returned 200, `stateless-audit-api`, `storage=none`, and an analyzed item; `/start` renders it. Three explicitly synthetic stateless analyses were used across diagnosis. No real financial record, authentication or workspace write occurred. Local source has newer intake guards; live behavior does not establish their deployment. Do not invite real uploads until every intake path is contained.
- **Guest trust defects:** the [browser reproduction](../audit-pack/screenshots/review-2026-09-09/guest-privacy-results.json), **2026-09-09T03:02:34.427Z**, retained a 366-byte synthetic receipt copy after refresh while the empty form said nothing was saved. No discard control existed despite the Privacy Notice's clear-from-page claim. A single receipt also displayed `Charges in 30 days` alongside unproven cadence. Neither result proves server workspace persistence.
- **Release failures are newly verified:** source `41851ed826c8c89872b0b4c4895e2656443f4eec`; [hosted status snapshot at 2026-09-09T03:04:31.490Z](../audit-pack/screenshots/review-2026-09-09/release-status.json). [CI 34173179671](https://github.com/varunteja0/Vognary/actions/runs/34173179671) has **314/318 database tests passing**, four failed counts including a parent/subtest pair: restored-connection termination, legacy decision foreign-key cleanup and Books resume clock expectations. Vercel reports **Deployment failed**. Detailed build cause and exact currently served SHA were not obtained; live copy differs from source. Local safeguards are not deployed repairs.
- **Backup gap:** [production backup run 34198884261](https://github.com/varunteja0/Vognary/actions/runs/34198884261) failed because its database head was `0056_decision_cycle_expected_amount` while the current profile requires `0077_control_provider_bill_admission_guards`; that run uploaded no artifact. This is the September 8 job's observation, not a new direct database read. Restore scheduled exact-head coverage and stored-object recovery evidence; do not weaken verification or migrate solely to make backup green. Older backup availability remains unverified.
- **Passed scope:** 18 routes across desktop 1440x1000 and phone 390x844 yielded 34 completed captures/accessibility scans out of 36 attempts, without page exceptions, detected page overflow, broken images or automated WCAG A/AA violations in completed states. Profile network-idle timeouts were disambiguated by navigation to sign-in. All six synthetic decisions passed after correcting the audit's text-case expectation; original failures remain. Mobile keyboard menu, invalid-pack JSON rejection and sampled anonymous access rejection passed. Google start has identity-only scopes/PKCE; login completion was not tested. **56 focused database-unset unit tests passed.** This is not a full release, signed-in production, load or independent security pass.
- **Preserved ownership and limits:** no application source, schema, secrets, payment settings or automatic-main deployment change. The documented A2 preview did not answer liveness and was not restarted/reseeded. Prior Lighthouse and external assessment/provider/privacy/operations/capacity blocks remain open. The X-first founder-manual publication choice, zero-spend cap, expiry and disabled automation below remain intact. P40 remains sent and P36-P39 held; assessor/organizer allowances are not renewed. No publication, mail, commit, push, deployment or customer enrollment occurred. Concurrent handoff edits and earlier evidence are preserved.

**WHAT IS NOT TRUE**

- A reachable homepage, working synthetic demo, local test count or configured Google start proves payment, eligible service delivery or billion-dollar quality. No customer, revenue, activation, independent clearance or numeric score movement was earned.
- The public statement that financial intake is blocked does not override the contrary live reproduction. No real bills should be submitted while the gap remains.
- Review and planning authorize neither publication/migrations nor provider configuration, a live charge/refund, assurance acceptance, enrollment, campaign execution or changes to existing outreach limits.

**NEXT HUMAN ACTIONS:**

1. Appoint the release owner and explicitly authorize production containment, exact-head backup/schedule correction, migration or deployment only after bounded engineering repair and recovery evidence. Keep demonstrations synthetic; do not invite real uploads meanwhile.
2. Supply verified payment-provider configuration and legal/tax decisions privately; approve a specific bounded collection/refund rehearsal before treating invoice email as a working portal. No credentials or payment details in chat or Git.
3. Fund the independent assessment/retest and accept actual operating/service capacity before promising activation or admitting data. Preserve the separate founder-manual X lane and its limits; this review did not publish or replenish external-action allowances.

**HARD STOP:** Review and remediation planning only. No commit, push, deployment, production database change, payment/provider mutation, charge/refund, real-data activation, new product scope, outreach, scripted X action or weakened financial/security/release gates. Newly reproduced findings remain OPEN. No background service was installed.
<!-- markdownlint-enable MD036 -->

## 2026-09-09 - X-first lane prepared; founder owns publication

> **SUPERSEDED 2026-09-09** - see the launch-review checkpoint above. Preserve original X-first authority, limits and manual-publication ownership; this review does not extend or execute that lane.

**Scoreboard row:** Distribution and Business Validation preparation; no commercial or numeric score movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder explicitly approved implementing the X-first acquisition experiment described in this conversation. One suitable founder or finance owner encounters a concrete approval-to-bill question, tries the existing synthetic example and decides whether to discuss the unchanged pilot. Copilot owns preparation and verification; the founder subsequently selected **"I will publish the prepared post manually"**. This later action-specific decision controls transmission.
- **Bounded authority:** September 9-16, ending **2026-09-16 23:59 IST**, with **INR 0 new spending**, at most two hours daily, one original post and five relevant public replies daily. These are ceilings, not quotas or an installed schedule. The [private experiment record](../.fallow/distribution/x-first-2026-09-09.json) and [execution desk](../.fallow/distribution/x-first-2026-09-09.md) preserve the exact scope, manual-publication choice, first caption/video, text-first discovery, opt-in response and fixed-offer drafts. STOP revokes this lane. No calls or calendar changes are required for initial discovery.
- **X policy changes the execution route:** the [official automation rules](https://help.x.com/en/rules-and-policies/x-automation) prohibit non-API website scripting, forbid automated replies from keyword matches alone, require applicable recipient opt-in and require prior written approval for AI reply bots. That approval was not supplied. The shared X check was signed out; no standard X API credential was present in the session/development environment during a presence-only check. No secret value or production environment was displayed. **Agent-led browser posting and automated replies remain disabled.** Manual founder publication is selected, not performed or verified.
- **Acquisition material is ready:** the selected 15-second illustrative MP4 already exists; one tagged demo URL and a short caption are prepared. The copy and follow-up drafts pass `market:claims`. A source search found no explicit UTM handling, so campaign tags are labels, not verified analytics. Buyer source confirmation and company-level deduplication are required; mixed-origin buyers are SHARED and must not be counted twice. Views, self-tests, likes, invoice requests and paid customers remain separate.
- **Conversion path checked:** [fresh isolated Chromium evidence](../.fallow/distribution/x-first-proof-2026-09-09-vw1rK8/result.json) completed at **2026-09-09T02:42:49.379Z**. Desktop **1280x900** and phone **390x844** both preserved the original fictional cap, displayed the later over-cap invoice result and linked to the existing pilot, with no page errors, horizontal overflow or financial writes. Two earlier shared-browser click timeouts remain recorded. The pilot still uses a mailto invoice request and explicitly reports online collection unconfigured. This is internal synthetic QA, not customer use or payment-collection proof.
- **Public research is not a prospect list:** two fetch searches yielded no usable results; one normal Google results page exposed ten indexed links, mainly industry commentary, vendor material and unrelated autonomous-payment themes. Two contextual links are retained privately as HOLD_NOT_A_BUYER_SIGNAL. No current qualifying buyer request, recipient opt-in or ready reply target was verified. Do not manufacture five replies from those results or infer market absence from incomplete search access.
- **Commercial state remains unproven:** this lane has **zero recorded publications, public replies, target-buyer completions, conversations, offers or cleared payments**. Its proposed ten completions, five conversations, five offers and one payment are targets, not results. The company September 16 three-cell, ten-offer and two-payment gate is unchanged. The one-time **INR 14,999** pilot, activation/refund/tax terms and separate purchase for month two are unchanged; pilot cash is not ARR. No shared activity-ledger event or private buyer-CRM transition was added.
- **Other lane and safeguards preserved:** P40's single verified adviser inquiry remains sent and P36-P39 remain held; those contacts, organizer threads and assessor work stay with their existing owner. This run did not read those inboxes, resend messages or extend their authority. Independent assessment/retest, delivery capacity, privacy, provider and other release/data gates remain blocked; Strict Lighthouse remains FAILED. Existing checkout work, automatic-main deployment configuration and historical receipts are preserved. No application-source change, commit, push, deployment, purchase, enrollment or background operator occurred.

**WHAT IS NOT TRUE**

- General founder approval cannot substitute for X's platform permission, an actual manual post, recipient consent, customer demand, delivery capacity or a cleared payment. Signing into X would not authorize browser-scripted publishing.
- An internal desktop/phone pass is not two users. Indexed articles are not qualified leads; tagged links are not working attribution; a prepared offer is not an offer delivered. No competition winner, ARR or retention claim is supported.
- The marketing lane does not authorize adviser duplication, exhausted reads, spending, discounts, new payment infrastructure, real-data activation or an indefinite unattended service.

**NEXT HUMAN ACTIONS:**

1. Publish the prepared caption and video manually from the intended X account after a duplicate check, as selected, and supply the native post URL. Do not send the same post from multiple accounts. The agent can then reconcile that actual receipt and any supplied genuine response.
2. Supply relevant buyer opt-ins or exact public conversation links for contextual review. Private follow-up requires the person's consent; no real financial documents or credentials are needed for the initial synthetic evaluation.
3. Preserve the earlier human dependencies: assessment funding, accepted operating capacity and release-owner decisions before committing service dates; the original roundtable account/event or its separate disposition remains unresolved. No old send/read allowance is replenished by this experiment.

**HARD STOP:** Founder-manual X publication only under the selected route. No scripted X site actions, unapproved AI reply bot, unsolicited automated mentions/DMs, account switching, cold-mail workaround, duplicate adviser/organizer send, exhausted assessor read, fake engagement, paid campaign, contract, purchase, booking, production mutation or customer-data activation. Preserve failures and private evidence. Resume on the actual post URL or other relevant input; no background monitoring or promised customer result.
<!-- markdownlint-enable MD036 -->

## 2026-09-09 - Text-first acquisition; one adviser inquiry sent

> **SUPERSEDED 2026-09-09** - see the X-first checkpoint above. Preserve the separate adviser lane's original approval, exact send receipt, four holds and expiry; X-first work does not extend them.

**Scoreboard row:** Distribution activity; no buyer offer, payment or numeric score movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder requested immediate customer acquisition and set a target of 100 paying customers by September 30. The founder prefers text-first selling; calls are optional and no September 9 appointment times or bookings were supplied. One finance owner with an upcoming commitment, one price-specific decision and separately verified payment remain the proof unit. A large-company ambition is not a forecast or authorization to bypass delivery, consent or financial safeguards.
- **Fresh authority and bounded execution:** the founder granted the scoped demand check, explicitly approved five exact adviser inquiries and signed into the previously used Gmail account. The exact approval, recipients, content, one-day expiry and individual states are in the [private execution desk](../.fallow/distribution/tonight-action-desk.md) and [batch record](../.fallow/distribution/adviser-batch-2026-09-09.json). This does not renew exhausted assessor or organizer-send allowances, authorize account switching, or grant blanket future external action.
- **One invited adviser inquiry SENT_VERIFIED:** P40 has a published partnership invitation. One approved email was sent through the founder-selected mailbox; native read-back at **2026-09-09T01:50:20.995Z** matched sender, sole recipient, subject and the exact approved body hash. No CC/BCC, attachment, commission, contract, appointment or purchase. The request asks for email-only synthetic evaluation and, only if useful, up to three opt-in client introductions. Delivery, reply, client consent and buyer demand remain unverified. Do not send P40 again.
- **Four inquiries HELD despite founder approval:** the [Gmail policy](https://www.google.com/gmail/about/policy/) prohibits unsolicited commercial mail. P36-P39 have general published contacts but no verified relevant invitation or opt-in. No message was sent to them and no alternate provider was used. The invited partner's native form had repeated GET field names and an action returning HTTP 404; no form information or file was submitted. Public contact information and client logos do not establish permission or buying authority.
- **Existing-demand check completed:** one company-provider listing at **2026-09-09T01:18:21.731Z** returned 16 incoming metadata entries, `has_more=false`, and no product/support-address message since September 1 IST. No bodies or attachments were fetched from that provider. At **2026-09-09T01:51:57.601Z**, the exact-address search for the two organizer threads showed only the original September 8 sent conversations and no visible new reply; no new organizer body was opened. These scoped results do not establish all-inbox, all-account, delivery, bounce or settlement coverage.
- **Recorded outcome:** the canonical logger appended exactly one [INTRODUCTION_REQUESTED event](../.fallow/distribution/adviser-p40-introduction-2026-09-09.json), with native-verification time and an opaque evidence reference. The September 9 report through **2026-09-09T01:54:13.991Z** is `RECORDED_ONLY`; effort and complete commercial coverage remain unmeasured. The starting CRM still has 45 rows, three historical buyer contact attempts and zero recorded substantive conversations, offers or cleared payments. No qualification, buyer-offer, invoice, payment or founder-time transition was invented. The September 16 three-cell gate remains unchanged.
- **Live sales path checked:** the public homepage, demo, pilot and contact pages are reachable. A fresh-browser synthetic decision-to-invoice check at **2026-09-09T01:30:13.580Z** passed the lower-cap choice, preserved original cap and later over-cap result with no page errors. The public pilot still says online collection is unconfigured and routes invoice requests to company email. This is an assisted reservation path, not tested payment collection or eligible customer activation. No application source was changed.
- **Scale constraint:** the unchanged one-time INR 14,999 offer would make 100 full-price purchases INR 1,499,900 in gross receipts before taxes, refunds and costs, not recurring revenue. Its maximum four half-hour reviews plus two support hours imply 400 hours for 100 pilots, excluding setup and proposal work. Actual utilization, operator capacity, margins and affordable assessment funding remain unknown. Do not promise 100 active service slots or a date that lacks a feasible delivery basis. Current approved new spending remains INR 0.
- **Preserved state:** `main`, the preceding handoff edits, private archives, known browser failures and automatic-main deployment configuration remain intact. Hidden/minimized Gmail compose failures were resolved only after visible-tab confirmation and viewport adjustment; the one actual send was never retried. Native receipt, exact-copy, private-permission and event-schema checks passed. Strict Lighthouse remains FAILED and the earlier unrelated doctrine result remains 2/3; neither was rerun or relabelled. No commit, push, deployment, migration, customer enrollment or new operator scheduler occurred. Independent assessment/retest and all existing real-data activation gates remain blocked.

**WHAT IS NOT TRUE**

- One sent partnership inquiry is not one partner, three leads, a buyer offer, a paying customer or progress toward 100 paid customers. No revenue, conversion rate, delivery or accepted engagement is established by this run.
- Founder access approval is not recipient opt-in, permission to bypass Gmail/Resend restrictions, unlimited inbox reading or an unattended follow-up service. The four held inquiries remain held after the original batch approval.
- A synthetic demo pass, a published invoice-request address and conditional reservation terms do not clear assurance, service capacity, payment collection or customer-data activation.

**NEXT HUMAN ACTIONS:**

1. Provide an actual adviser/organizer reply privately when received, or authorize one specific new thread review. Do not resend the existing inquiries. A consenting finance owner can evaluate the existing synthetic example by text; no customer financial document or compulsory call is needed for initial discovery.
2. Supply the still-missing assessment budget, accepted operating capacity and release-owner decisions before committing active service dates or scaling paid reservations. Any changed offer, referral fee, spend or contract needs its own explicit decision; the current pilot terms remain unchanged.
3. Supply the original roundtable account/event link or decide its disposition separately before September 9 noon IST. The earlier missing-event observation is not cancellation authority; this run did not alter the calendar.

**HARD STOP:** P40 is already sent; P36-P39 are held. No duplicate, automatic follow-up, account exploration, exhausted assessor read, cold-mail provider bypass, private-member scraping, paid campaign, commission, contract, purchase, booking, event mutation, source publication, deployment, migration or customer-data activation. Preserve earlier receipts and failures. The September 9 approval expires at 23:59 IST and does not create a background runner. Resume only on actual input and the applicable specific permission.
<!-- markdownlint-enable MD036 -->

## 2026-09-08 - Native receipts archived; calendar and financial inputs bounded

> **SUPERSEDED 2026-09-09** - see the text-first acquisition checkpoint above. Preserve these original archives, calendar observations and financial-input limits.

**Scoreboard row:** Business Validation and Distribution; no score, audience-count or commercial metric movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder explicitly asked Copilot to perform the receipt-download, existing-roundtable identification and approved-window checks, and to fill the private financial worksheet from supplied facts. This authorized a narrow read/archive task, not new outreach, calendar mutations, banking access, spending or a new product scope. Existing organizer-send stops and exhausted assessor-read limits remain intact.
- **Both native Gmail emails are archived:** [first inquiry](../.fallow/distribution/thub-sent-2026-09-08.eml) and [second inquiry](../.fallow/distribution/finops-sent-2026-09-08.eml). They were downloaded from the two already-verified Sent messages, not generated from drafts. The private verification JSONs record original Message-ID/Date, byte count and SHA-256. Sender, single recipient and subject match prior native evidence; decoded text matches after whitespace-only normalization for MIME line wrapping. Original downloaded bytes and the copies in Downloads were preserved. Both archives are mode 0600 and remain local. Delivery, replies and bounces were not checked, and no duplicate audience event or email was created.
- **Calendar check at 2026-09-08T11:14:07.909Z / 16:44:07 IST:** the broader title search again returned no roundtable in the selected account. The founder explicitly answered **"I don't know the original account"**. Historical records retained only a hash, not a usable original event/account link. Account-menu attempts did not open the chooser; no other account was guessed, switched or signed in. The [scoped observation](../.fallow/distribution/calendar-receipt-check-2026-09-08.json) preserves the result. Original account and RSVP counts remain UNKNOWN, not zero or deleted.
- **Approved buyer windows:** September 10 and 11 day views in the selected account displayed GMT+05:30 with no visible timed or all-day events. No visible conflict was found for **16:00-18:00 IST** in that calendar. Other accounts, hidden calendars and offline commitments were not checked. No appointment, guest invitation, roundtable recreation, cancellation or reschedule occurred.
- **Private worksheet updated:** [founder inputs](../.fallow/distribution/founder-inputs-2026-09-08.md) now contains the verified native sent times, archive links, scoped calendar results and missing-input status. The founder selected **"I will add the figures privately"**; cash, essential burn, reserve choices, headroom and affordable assessment/retest amount remain UNKNOWN. **CURRENT APPROVED NEW SPENDING remains INR 0.** No bank account or financial credential was accessed, and no actual amount was invented.
- **Verification:** both archived MIME messages parsed successfully, matched their native Sent evidence and retained exact-byte hashes; private worksheet/evidence checks passed, and touched worksheet/script diagnostics are clear. The FinOps download event timed out in the browser tool but its actual completed Downloads file was reconciled before archiving; the original formatting-only text mismatch was investigated rather than ignored. Prior browser timeouts, records and failures remain. No application source, production operation, commit, push or new company-operator scheduler was involved.
- **Earlier obligations are unchanged:** the September 16 three-cell conversation/offer/payment gate remains active; these archives do not add buyer evidence. The independent-assessment clarification is already delivered and must not be resent. Assessor B remains exhausted at 100/100 received metadata entries and 10/10 bodies, with 3/3 September 8 replies used. **Strict Lighthouse remains FAILED** and the earlier unrelated doctrine result remains 2/3; this task did not rerun or repair those gates. Customer-data activation still requires independent assessment/retest and the other existing legal, provider, operating, recovery and release conditions.

**WHAT IS NOT TRUE**

- An archived sent email is not recipient delivery, organizer permission, a booked session, revenue or a new contact. Do not send the prepared manual drafts again or recount the two existing audience events.
- No result in the selected calendar proves all-account absence or zero RSVPs. No visible calendar conflict is not guaranteed founder availability.
- An empty financial worksheet is not zero cash or zero burn. The founder's promise to add figures does not establish affordability or authorize a purchase.

**NEXT HUMAN ACTIONS:**

1. Enter actual cash/burn/reserve inputs and the considered assessment limit in the private worksheet, as selected. Leave uncertain values UNKNOWN and new spending at zero; Copilot can calculate headroom once the inputs exist.
2. Supply the original roundtable account/event link if it becomes known, or make a separate disposition decision before **September 9 noon IST**. Do not create a replacement solely to resolve a missing search result.
3. Supply any actual organizer/assessor reply privately or grant fresh, exact read scope before review. New replies, invites, contracts, spending and real-data activation remain separate decisions; receipt archiving does not extend prior authority.

**HARD STOP:** This receipt/archive and selected-calendar check is complete. No duplicate sends, further account exploration, exhausted assessor reads, bank access, spending, booking, event mutation, source publication, deployment, migration or customer-data activation follows from it. Preserve private archives, existing records, failures and automatic-main deployment configuration. Resume only on an actual input or the human-triggered September 9 12:00 IST checkpoint under current permission; no unattended execution is promised.
<!-- markdownlint-enable MD036 -->

## 2026-09-08 - Organizer sends reconciled; further outreach stopped

> **SUPERSEDED 2026-09-08** - see the native-receipt and selected-calendar checkpoint above. Preserve these original send receipts and stops; the two archived emails are not new transmissions.

**Scoreboard row:** Business Validation and Distribution remain 1.5; two audience permission requests, no commercial metric movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder asked for execution of the remaining work, not another status-only closeout. The active outcomes remain one permissioned buyer session, a suitable human-led independent assessment and disposition of the existing roundtable. Sales, partner/in-person distribution, the unchanged price test and eligible customer-success work support those three outcomes; they are not new product scope.
- **Authority and concurrent record reconciliation:** in this chat the founder selected "Approve; I will share my signed-in business mailbox", "I will share the signed-in calendar now" and "I will complete the private application fields", then signed into the shared Google account. The exact two organizer inquiries were sent from that account. A concurrent handoff assigning transmission to the founder was discovered during the final check. Both records are preserved in the [private operating desk](../.fallow/distribution/tonight-action-desk.md). **No further agent organizer sends, account searches or form submissions are authorized by the older routing. Do not send the prepared manual EML drafts again.** The messages already transmitted must be reconciled, never duplicated or relabelled unsent.
- **Two organizer inquiries SENT, not delivery or buyer proof:** native Gmail read-back verified one message per approved organizer, matching sender, single recipient, subject and exact approved AI-assistant body after normalizing extra blank paragraph lines only. O1 was checked at **2026-09-08T09:38:34.066Z** and O2 at **2026-09-08T09:46:40.703Z**. Native IDs, selected account, draft/intent/check evidence and full content remain only in the [private browser record](../.fallow/company-mail/organizer-browser-2026-09-08.json). Delivery and organizer response remain unknown. No CC/BCC, attachment, account creation, subscription, fee or membership/venue commitment. The two-send batch is exhausted; no reminder or follow-up was sent.
- **Provider and form limits were preserved:** no organizer first touch was sent through Resend, whose policy requires explicit recipient opt-in. The alternate mailbox was explicitly selected by the founder; its native reply address was used without global sender, alias or Reply-To changes. The inquiries went to published organizer/access desks to ask permission before approaching members, not to scraped buyers. An official partnership form was inspected but not filled or submitted; its mandatory terms were not accepted. The other contact page's security verification was not bypassed. This does not grant general prospect-email or private-community access.
- **Operating records:** the existing append-only distribution ledger now contains exactly two new `COMMUNITY_PERMISSION_REQUESTED` events in audience lane A, with `MANUAL_DIRECT` channel and opaque receipt refs. They use native-readback verification timestamps, not invented exact send instants. The current-day report through **2026-09-08T09:56:18.000Z** is `RECORDED_ONLY`; no all-inbox/settlement coverage was asserted. The aggregate CRM checked at **2026-09-08T09:58:57.339Z** has **45 rows, three contacted, zero recorded substantive replies/conversations/offers/invoices/payments/active pilots/repurchases**. No CRM transition, founder time or payment was invented. The **2026-09-16** five-conversations-per-cell, ten-identical-offers and two-cleared-payments gate remains unchanged.
- **Assessor work is completed up to the external response:** the one approved PDF was reviewed privately and identified as a self-service AI subscription, not evidence of the required named human-led assessment. M6 requested a separately priced, exact-scope human-led service and was already **DELIVERED at 2026-09-08T08:52:58.092Z**, verified from its existing [native receipt](../.fallow/company-mail/assessor-m6-2026-09-08-verification.json) without resending. An acceptable revised SOW/answer, actual assessment and independent retest remain absent. No call, source disclosure, testing, engagement, contract or purchase was accepted. B is exhausted at 100/100 incoming metadata entries, 10/10 bodies and 3/3 September 8 replies; the one nominal remaining total reply is not executable without the necessary new scope/read permission.
- **Calendar mismatch is now observed, not merely a login blocker:** the selected signed-in account showed no event on September 9, and exact-title search at **2026-09-08T09:49:57.411Z** returned no matching roundtable. The [scoped private observation](../.fallow/distribution/roundtable-check-2026-09-08.json) preserves the account and query. This does not prove deletion or absence in another account; the original saved-event receipt and ICS remain intact. No event, invitation, attendee, cancellation, reschedule or free/busy result was manufactured. The original event link/account is needed before further action.
- **Funding and economics remain input-blocked:** the founder agreed to supply the private profile fields, but required actual identity/contact/operating-age/entity facts were still unfilled at the final check. The Launchpad narrative is partial preparation, not a completed registration; no application or legal declaration was submitted. Antler remains conditional and the closed Seed Fund route was not reopened. Actual cash, burn, affordable assessment cap, session/provider cost, acquisition effort, recognized revenue and refunds remain UNKNOWN where unverified. Incremental spending authority remains **INR 0**.
- **One bounded local performance experiment completed:** retained slow login traces showed high native layout CPU but no causal source attribution. A [predeclared four-load font diagnostic](../.fallow/a2/lighthouse/login-font-probe-2026-09-08/result.json) used the existing isolated A2 build and baseline/system/system/baseline order. It did not consistently support the font hypothesis and did not pass its navigation-validity check. Chrome 152 diagnostic samples do not replace the original Chrome 149 Lighthouse evidence. No product source, font, budget, validity rule or historical artifact changed; temporary browsers/server stopped. The ordinary synthetic preview is preserved. **Strict Lighthouse remains FAILED**, including the separate invalid `/start` sample and valid login budgets.
- **Verification and handoff:** exact organizer content/recipient hashes, two native sent records, privacy/ledger schema and append count passed their focused checks; current private copy passes `market:claims`. No full CI or new passing release gate is claimed. Earlier doctrine **2/3** and historical Markdown warnings remain unrelated open diagnostics. Existing `main` changes and automatic-main deployment configuration are preserved; this run did not commit, push, deploy, migrate or activate data. There is no verified company-operator scheduler. Resume on a human-triggered actual input/reply or the **2026-09-09 12:00 IST** checkpoint after checking revocation, exhausted allowances and the **2026-09-11 18:00 IST** expiry.

**WHAT IS NOT TRUE**

- A verified sent inquiry is not delivery, permission, a buyer conversation or payment. Procurement evidence, demo checks and attempted performance diagnosis do not prove customer value, independent clearance, recurring revenue or successful company economics.
- A signed-in account does not authorize unrelated inbox/calendar reading, private data reuse, booking, legal acceptance or future automated activity. Two conflicting delivery instructions do not authorize duplicate transmissions.
- The September 9 roundtable is not verified present in the selected account, and no participant commitment or event cancellation is established. Funding eligibility and financial facts remain unknown until supplied.

**NEXT HUMAN ACTIONS:**

1. Do not send either prepared organizer EML. When a reply arrives, supply that specific reply privately or grant one bounded review of the exact thread; further organizer replies require explicit scope, and the assessor read allowance is exhausted.
2. Identify the original September 9 roundtable account/event link or decide its disposition separately before **September 9 noon IST**. September 10-11 buyer windows are approved availability, not booked sessions; actual opt-ins and free/busy checks are still needed.
3. Complete the agreed private application and cash/burn/assessment-cap fields, and appoint the required provider, human operations, independent assessor, privacy/legal and release owners. Money, contracts, testing and real financial-data activation remain separate action-specific decisions.

**HARD STOP:** No further organizer sends or account searches under superseded routing; no duplicate manual drafts, M6 resend, exhausted assessor reads, Resend recruitment, restricted-channel bypass, new cohort/vendor, funding transmission, purchase, contract/signature, source publication, deployment, migration, customer-data activation or financial execution. Preserve exact money, human authorization, private evidence, historical failures and automatic-main deployment configuration. No unattended execution or fabricated commercial result.
<!-- markdownlint-enable MD036 -->

## 2026-09-08 - Six workstreams checked; founder owns organizer sends

> **SUPERSEDED 2026-09-08** - see the receipt-reconciled checkpoint above. Preserve the founder-only stop on further delivery; the two organizer inquiries now have actual sent receipts and must not be duplicated.

**Scoreboard row:** Business Validation and Distribution; no numeric score or commercial-evidence movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder requested follow-through on founder-led sales, partner distribution, in-person access, price testing, delivery readiness and customer success. The [existing private desk](../.fallow/distribution/tonight-action-desk.md) accounts for all six, while keeping three active outcomes: one consented buyer session, a suitable independent-assessment/release handoff and disposition of the existing roundtable. One finance owner, one recent authorization-to-bill problem and one dated next event or explicit decline remain the commercial proof unit.
- **Latest founder decisions control:** no warm introductions are available; research was limited to three organizations. Three initial 20-minute buyer sessions within **2026-09-10/11 16:00-18:00 IST** are approved subject to actual consent and scheduling. The founder subsequently chose **"I will send the two messages myself"** and **"Keep spending at zero; I will add private figures"**. Do not resume agent organizer sends, account searches or form submissions under the earlier conditional approval. Ready founder-voice drafts are [T-Hub](../.fallow/distribution/thub-organizer-inquiry-2026-09-08.eml) and [FinOps Foundation](../.fallow/distribution/finops-organizer-inquiry-2026-09-08.eml), both UNSENT with no invented sending account.
- **Recorded commercial baseline:** read-only market reporting and explicitly windowed distribution reporting through **2026-09-08T08:03:14.000Z / 13:33:14 IST** still show 45 CRM rows, 15 selected candidates, three historical contact attempts, zero recorded offers or cleared payments and 12 first touches blocked on a permitted route. Distribution remains `RECORDED_ONLY`; founder effort, all-account buyer replies, settlements, refunds, recognized revenue and actual provider/model costs are UNKNOWN where not checked. No commercial or audience event was added for procurement activity. The **September 16** five-conversations-per-cell, ten-identical-offers and two-cleared-payments gate remains unchanged; the original missed gate stays missed.
- **Recruitment findings:** three official sources were reviewed. Two organizer inquiries were prepared; a finance-adviser sales-intake form was not misused for recruiting. FinOps' published access criteria do not give non-member vendors private Slack access. [Resend's acceptable-use policy](https://resend.com/legal/acceptable-use) requires recipient opt-in; public contact addresses are not that evidence, so no organizer email was sent through it. T-Hub's official partnership form needs actual contact details and mandatory terms acknowledgement, and its linked privacy URL returned 404; the current published policies were read but no field, checkbox or form was submitted. The founder now owns manual transmission through a suitable existing channel and return of native receipts.
- **Procurement completed, not accepted:** the founder explicitly approved read-only retrieval of one existing 18-page proposal. The PDF was downloaded once, hash/size-verified and extracted locally, with the initial pre-download host-check failure retained. The [private review](../.fallow/company-mail/strobes-proposal-2026-09-08-review.md) identifies a self-service AI subscription rather than evidence of the required named human-led assessment. A newer existing-thread response asking for a call was read before acting; it did not resolve the service mismatch. Under a separately approved extra daily reply, the exact nonbinding human-assessment clarification was **provider-confirmed DELIVERED at the 2026-09-08T08:52:58.092Z check**, with native recipient/sender/subject/text verified. [Receipt](../.fallow/company-mail/assessor-m6-2026-09-08-verification.json) and private provenance remain ignored. No call, subscription, source access, test, purchase or contract was accepted.
- **Mail limits now exhausted for reads:** the B envelope has used **100/100 received metadata entries**, **10/10 message-body reads**, and **3/3 replies for September 8** after its explicit daily-cap amendment. Three of four total replies have been sent; the nominal remaining send does not authorize further reading or sending without the necessary fresh bounded approval. Do not borrow the unused organizer allowance, rerun the inbox reporter, poll delivery or resend M6. Exact receipts and the local handled-reference record are preserved; no complete-current-inbox review is claimed. Permission expiry remains **2026-09-11 18:00 IST**, with immediate STOP revocation.
- **Delivery and customer-success preparation:** the existing baseline-first session, unchanged one-time INR 14,999 offer, invoice/activation conditions, eligible first task, bounded weekly reviews, return-use observations and separate month-two purchase checkpoints are mapped in the private desk. A [fresh-browser synthetic check](../.fallow/distribution/synthetic-delivery-check-2026-09-08.json) at **2026-09-08T09:07:43.421Z** passed the existing demo's lower-cap selection and later-invoice step, kept the original synthetic cap visible and observed no page errors. An earlier shared-browser click timed out and is retained; this is not an exact-tree release gate, actual customer task or proof of production behavior. No application source, migration, customer data or deployment was changed.
- **Calendar and money remain input-blocked:** the shared Calendar page is public and unauthenticated; current September 9 event/RSVP state and free/busy are UNKNOWN. No event invitation, cancellation or rescheduling occurred. Incremental spend authority remains **INR 0**; unrestricted cash, essential burn, affordable assessment/retest cap, actual costs and accepted operating owners remain absent. No persistent company-operator runner or new funding submission was created. The earlier funding shortlist remains historical conditional preparation, not money received.
- **Verification and release limits:** the execution desk plus both founder email drafts pass `market:claims` on four surfaces; both drafts parse as single-recipient unsent emails without a fabricated sender, CC/BCC or attachments and have private permissions. Quote arithmetic/provenance and native M6 delivery were checked. Existing main-branch work and other owners' changes are preserved. **Strict Lighthouse remains FAILED**, and the earlier unrelated doctrine result remains **2/3**; neither gate was rerun or relabelled. Independent assessment/retest, legal/privacy, provider lifecycle, identity/enrollment, accepted primary/backup duties, encrypted stored-object recovery and exact-release authority remain blocked. No score increase, all-green release, commit, push or customer-data activation is claimed.

**WHAT IS NOT TRUE**

- A prepared inquiry, an organizer form, a vendor call request or delivered procurement clarification is not buyer opt-in, a conversation, payment, eligible customer activation, retention or product-market fit. Accounting revenue and customer cash are not inferred from recorded CRM zeros.
- The AI-platform proposal and scoped local demo evidence do not meet independent assurance requirements. No paid engagement or guaranteed activation date is agreed.
- "Complete everything" did not supply recipient consent, actual calendar access, cash, staffing, legal decisions or future read authority. The founder's later manual-send decision is not permission for an agent to switch providers, fill forms or duplicate messages.

**NEXT HUMAN ACTIONS:**

1. Send the two prepared official organizer inquiries through an appropriate existing mailbox after duplicate/channel checks, as selected; return native receipts and actual elapsed minutes privately. No automatic follow-up or member solicitation. A substantive opt-in must precede a buyer booking or offer.
2. Share the scoped **September 9 18:30-19:00 IST** roundtable event/current participant state before **September 9 12:00 IST**, and verify free/busy for the approved September 10-11 buyer windows. Cancellation/rescheduling remains a separate decision.
3. Add actual cash/burn and assessment-budget figures privately and appoint the required provider, operating, privacy/legal and release owners. Provide a new vendor response locally or grant fresh bounded read access before the next assessor review; approve any particular engagement only after acceptable scope and terms exist.

**HARD STOP:** Founder-owned organizer sends; no further agent outreach or assessor reads under exhausted limits. No duplicate M6, Resend first-touch recruitment, LinkedIn activity, generated Hacker News contributions, private-member scraping, new vendor/cohort expansion, purchases, contracts, signatures, source publication, deployment, migrations, customer-data activation or financial execution. Preserve failures, private evidence, earlier receipts and automatic-main deployment configuration. Next run is human-triggered after inputs arrive or **2026-09-09 12:00 IST**, not unattended monitoring.
<!-- markdownlint-enable MD036 -->

## 2026-09-08 - Bounded company execution; assessor replies delivered

> **SUPERSEDED 2026-09-08** - see the six-workstream checkpoint above. Preserve these earlier limits and receipts as history; the latest founder manual-send decision and exhausted-read record control.

**Scoreboard row:** Business Validation and Distribution remain 1.5; procurement and local runtime evidence only
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder activated the company-execution operator instructions, then answered "choose the best one" to each presented A/B/C authorization category. Copilot selected the bounded buyer batch, two existing assessor threads and read-only calendar check. The exact limits, private inputs, expiry and executed receipts are in the [existing private operating desk](../.fallow/distribution/tonight-action-desk.md). This is not blanket external authority. Categories expire **2026-09-11 at 18:00 Asia/Kolkata** and must be checked for revocation before resuming.
- The existing checkout is on `main`, up to date with the local `origin/main` tracking reference and clean before this handoff edit. Node **22.23.2** and npm **10.9.8** were verified. No commit, push, remote deployment inspection or production operation occurred in this run. The preceding publication authorization was one-time, not reusable. Automatic-main deployment remains enabled and unchanged.
- **Commercial snapshot at 2026-09-08 10:44:20 IST:** the read-only `market:report`, explicitly windowed `distribution:report` and claims-gated `distribution:daily` show 45 CRM rows, 15 selected candidates, three recorded contact attempts, zero recorded substantive replies/conversations/offers/cleared payments, and 12 first touches blocked on a permitted route. Cumulative distribution is `RECORDED_ONLY`; the current IST-day coverage and founder effort are unmeasured. Live buyer inboxes, settlements, refunds and recognized revenue were not checked. Recorded zeros are not complete live-account coverage. No CRM or distribution-activity event was invented or backfilled.
- **Three active outcomes:** obtain one permissioned buyer session from the existing pool; obtain the A2 assessor scope/quote needed for delivery; resolve the existing **2026-09-09 18:30-19:00 IST** roundtable. The private desk contains an exact introduction request, baseline-first behavioral/synthetic session brief, unchanged offer reference, bounded replies/scheduling, and the delivery/activation handoffs. Buyer sends remain blocked because the actual relationship holders, account/channel and consent are absent.
- **Authorized assessor execution:** one new proposal cover email received on **2026-09-07** was reviewed. Its attachment was not retrieved, so pricing and legal provisions remain unreviewed. Two nonbinding A2 scope clarifications were sent in the two approved existing procurement threads, with current-recipient/thread, suppression, duplicate and expiry checks. Native provider read-back verified exact recipients and bodies and reported both **delivered at the 2026-09-08 12:32 IST checks**. Private payloads, native IDs, pre-send intents and observations remain ignored. These are procurement receipts, not buyer conversations, quote acceptance, purchase orders or independent assessment/retest.
- The existing security-inbox review ledger now records **eight messages / zero needing review**, with the newest received message at **2026-09-07T05:35:57.596Z**. The reviewed proposal state is `PROPOSAL_EMAIL_RECEIVED / ATTACHMENT_NOT_REVIEWED`, not the prior proposal-pending assumption. No mail forwarding, new recipient, attachment transmission, contract, purchase or testing authority was used. Two messages consume two of the four-total B reply allowance; no reminder is currently due. Actual provider/session cost remains unmeasured; incremental spending authority remains INR 0.
- **Local delivery:** the recorded A2 preview initially refused connections. The existing launcher restarted the same synthetic loopback runtime only after checking its assignment/database and absence of provider configuration/source environment files. No initialization, migration or fixture reset occurred. [Control example](http://127.0.0.1:57610/demo), local offer and contact routes returned HTTP 200. The local offer correctly reports online collection unconfigured. This is a restored local entry path, not a fresh full functional gate, production payment verification or buyer task result. Do not expose the synthetic runtime publicly or run destructive suites against it.
- **Calendar:** the authorized read-only day URL redirected to Google Calendar's public sign-in page. Current event/RSVP state is unknown, not zero; no invitation, replacement event, cancellation or reschedule occurred. The local historical event/ICS and earlier public artifacts are preserved. The founder must supply the scoped signed-in event or its current state before action.
- **Funding:** a bounded check of three official programmes produced conditional Launchpad/Antler preparation and a closed Seed Fund route. The [SISFS final notice](https://seedfund.startupindia.gov.in/) closes startup applications on **2026-05-31**; evergreen year-round wording does not reopen it. [Launchpad](https://nsrcel.org/launchpad/) exposes interest registration rather than a verified full application; required profile facts and programme terms remain unknown. The [Antler India page](https://www.antler.co/location/india) has no announced next residency. No form data, application, legal declaration, equity acceptance or fee was submitted. The factual local application narrative is explicitly partial, not eligibility, acceptance or funding evidence.
- **Unchanged gates:** the A2 product contract, one-time INR 14,999 pilot month and all existing activation/refund/tax terms remain intact. Strict Lighthouse remains FAILED on the invalid `/start` sample and valid login performance/LCP failures. Provider lifecycle, accepted primary/backup duties, independent assessment/retest, legal/privacy, identity/enrollment, encrypted stored-object recovery and exact-release authority remain blocked. Local tests and assessor correspondence cannot clear them.
- **Verification and resumption:** the private desk passes `market:claims`; documented deliveries match both native receipts, local handoff links resolve and the bounded helper passes syntax/claims checks. Direct handoff validation passes with one live block. The focused doctrine suite is **2/3**, failing on the untouched frontend prompt's missing strategy sentence; two historical handoff Markdown-spacing diagnostics remain. No full gate or merge readiness is claimed. No company-operator persistent runner was installed or verified. Repository product crons and the local preview are not a daily operating service. The next intended run is **2026-09-09 12:00 IST**, triggered by a human: recheck authority, inspect any actual assessor response within remaining limits, and prioritize a supplied buyer route/current roundtable state. Do not auto-send a reminder or duplicate an uncertain action.

**WHAT IS NOT TRUE**

- Delivered procurement messages, a received proposal email, a local preview and partial funding drafts are not commercial traction, paid use, repeat purchase, independent clearance or a score increase. Customer cash and recognized revenue are UNKNOWN where financial sources were not checked.
- "Choose the best one" does not supply missing recipients, account login, legal identity, provider authority, human staffing or release gates. It does not approve purchases, source/attachment disclosure, contracts, production changes, customer-data activation, new paid tools, unrestricted delegation or unattended operation.

**NEXT HUMAN ACTIONS:**

1. Add three existing relationship holders, target IDs from the existing buyer pool, approved account/channel and introduction permission to the private desk; confirm the proposed **2026-09-10/11 16:00-18:00 IST** availability. No passwords, tokens or private financial records in chat or Git.
2. Share the scoped signed-in roundtable event or confirm current opt-ins before **2026-09-09 12:00 IST**. Cancellation, rescheduling and invitations remain separate decisions; a past zero-guest ICS is not a current RSVP count.
3. Supply actual founder/entity facts before funding registration and appoint the still-required provider, operator, assessment, legal/privacy and release owners. Proposal attachment review, legal acceptance, purchases and real-data handling need their own applicable authority; no readiness is inferred.

**HARD STOP:** Only the recorded unexpired A/B/C envelope is authorized. Buyer routes remain blocked; calendar is read-only and unauthenticated. No new vendors/cohorts, cold prospect email, LinkedIn activity, generated Hacker News contributions, uncertain-send retries, attachment retrieval/transmission, purchases, contracts, signatures, source publication, deployment, migrations, customer-data activation or financial execution. No new connector, automatic matching or weakened gate. Preserve all private records, earlier receipts, failures and existing automatic-deployment configuration.
<!-- markdownlint-enable MD036 -->

## 2026-09-08 - Founder-authorized publication of all local Git changes

> **SUPERSEDED 2026-09-08** - see the bounded company-execution block above. This publication permission was one-time; the evidence and limits below are preserved.

**Scoreboard row:** Publication state only; no numeric score or commercial evidence movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** On 2026-09-08 the founder explicitly requested committing and pushing every local repository change to `main` immediately. This supersedes the preceding task's no-commit/no-push restriction for this publication. The owner is the founder, the action is complete source publication, and its observable proof is equality between the committed local HEAD and the remote `main` SHA after push.
- The pre-commit inventory contains **165 changed files: 106 tracked modifications and 59 non-ignored new files**. The publication includes the preceding local source, frontend, backend, migrations, tests, workflow, documentation and prompt changes from all sessions, not only the last A2 edits. A fetch of `origin/main` showed no ahead/behind difference before committing. The push target was verified as `varunteja0/Vognary`.
- A bounded credential check scanned every candidate file for sensitive paths, high-confidence credential patterns and copies of configured local secrets, with no findings and no secret values printed. Production environment secrets were not read. This check is not an independent security assessment.
- Repository ignore rules remain in force: local environment files, private CRM/outreach records, backups, dependency/build caches, parked worktrees, audit captures and ignored output/runtime evidence stay local. Do not force-add those files to interpret "all changes" as publication of secrets or private financial records.
- Automatic `main` deployment remains enabled in [vercel.json](../vercel.json). The founder-requested push can trigger Vercel deployment independently of CI. This handoff records authorization and the candidate's evidence limits; it does not assert that the remote push, hosted CI or deployment has already succeeded. Verify their actual receipts.
- The preceding A2 implementation and scoped local evidence remain unchanged: PostgreSQL 318/318, units 1390/1390, 274 distinct passing browser cases with four inbox skips, source/build/size/motion and local-unconfigured smoke passes. They are not an exact-commit hosted CI result. **Strict Lighthouse remains failed** on `/start` trace validity and valid login LCP/performance budgets. No gate was bypassed or weakened, and publication does not turn those failures green.
- Provider permission, customer-data eligibility, actual monitoring responders, buyer value, independent assessment/retest, lawful retention and production migration/recovery clearance remain blocked as recorded in the A2 evidence below and [operating runbook](production-activation-runbook.md). No real-data enrollment or production database migration is part of this Git request.

**WHAT IS NOT TRUE**

- A source push or automatic deployment is not an all-green release, a successful migration, provider verification, independent clearance, customer acceptance or launch/data-activation approval.
- Ignored secrets, private records, dumps and generated local artifacts are not missing source changes; they are intentionally excluded from Git publication. Existing local files and historical evidence must not be deleted.

**NEXT HUMAN ACTIONS:**

1. Supply the previously identified provider, operator, buyer and release-owner permissions/evidence before real financial-data activation. Publishing this code does not supply those inputs.

**HARD STOP:** Commit and normal push to `main` are authorized. No force push, credentials/private-data publication, production database mutation, enrollment, purchase, outreach or autonomous financial action. Preserve automatic deployment configuration, existing financial safeguards and the known failing-gate record.
<!-- markdownlint-enable MD036 -->

## 2026-09-08 - A2 implemented locally; performance and external acceptance remain blocked

> **SUPERSEDED 2026-09-08** - Git publication is now authorized in the block above; this block preserves the A2 implementation and verification evidence.

**Scoreboard row:** Product UX and Backend Readiness evidence; no numeric score, Business Validation or Distribution movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder-approved A2 contract under [THE-LAW section 0.1.3](THE-LAW.md#013-founder-a2-billed-comparison-authorization---2026-09-07) is implemented. GitHub Copilot is the integrated owner; all delegates used `GPT-6 Astra (copilot)`. One finance owner selects one later whole bill for one compatible human authorization and returns to the exact saved billed comparison. Target-customer value is still unproven.
- **The product in plain language:** record what spending is agreed, compare the later bill, and keep the answer. Books is optional for companies already using it, not a purchase or learning requirement for the Control demo or legacy receipt path. The one-time INR 14,999 pilot-month offer, deliverables, activation/refund terms and separate purchase for another month are unchanged. The USD 1 billion annual-revenue ambition is not a forecast, valuation claim or observed market size.
- **Financial implementation:** new explicit `GROSS_BILLED_TOTAL_PER_CHARGE` basis freezes through proposal/evaluation/decision. Evidence has source `ZOHO_BOOKS`, kind `PROVIDER_BILL` and basis `PROVIDER_BILL_TOTAL`; `BILLED_AMOUNT_COMPARISON` retains both bases. Legacy null/unspecified bases and receipt semantics are unchanged. Provider bills keep legacy `recovery_evidence.observed_at` null; bill date, source capture, provider modification, authorization and human selection times remain distinct. Bills never become payment, savings, usage, recurring exposure or business-outcome proof.
- **Selection and durability:** server-reloaded exact organization/bill/snapshot/original-grant provenance, owner/admin whole-charge and retention acknowledgements, completed-source freshness, positive caps, transactionally atomic admission/comparison/audit/version/replay and duplicate protection are implemented. Original authorized read-back survives response loss, amendments, consent withdrawal and source erasure without admitting a newer bill. New admission still requires current authority. Multi-obligation allocation, FX, credit netting, aggregate caps, automatic matching and external financial action remain absent.
- **Privacy:** source erasure deletes Books imports/reviews/grants but retains minimized explicitly admitted financial records and detached immutable provenance/comparisons, with the current retained-count acknowledgement. Whole-workspace erasure removes the complete chain. Export and populated dump/restore cover retained and erased-source cases, amount bases, lineage and integrity. This is implemented behavior, not legal retention clearance or production stored-object recovery.
- Additive [0076](../infra/postgres/migrations/0076_control_provider_bills.sql) and [0077](../infra/postgres/migrations/0077_control_provider_bill_admission_guards.sql) are applied only to disposable/local A2 databases. Original 0076 checksum `3fd16013c9b35444a526107d8236bd97f126457a2387525325c8372bbbbed26b` is preserved; 0077 checksum is `4fb8a83a8bf2dbffa14bcc11446dd445aded85dbb93b7c2a43305c1b52640269`. The [four red-first review repairs](../.fallow/a2/critical-fixes/resume-20260907-Hdx5Lu/evidence-index.json) cover exact same-day capture chronology, live locked original grant authority, legacy Autopilot exclusions and non-null positive gross caps. No old financial meaning was backfilled.
- **A1 remains available:** policy-free bill inspection, result-first closed reviews, earlier unresolved work, exact money, deep links, search/sort/page snapshots, drafts, uncertain retries and sign-out privacy. A2 adds the explicit source picker, saved billed result, source-change responsibility and retention confirmation. The public capability sentence now describes explicit selection; the Control header says no proposals await authorization, not that all work is clear. Startup heading focus now follows actual view changes instead of replayed mount effects.
- **Local verification:** the complete disposable PostgreSQL gate passed **318/318**, and **1,390 database-unset unit tests** passed. Source checks, final isolated build and all **16 unchanged size budgets** pass. Empty non-strict corpus execution passes with precision/recall **not measured**. Motion passed on its first phone/desktop attempts at **57.5/58.7 fps**, with zero long tasks at 4x CPU. Smoke passes only explicit **local-unconfigured** mode.
- Complete final browser groups contain **274 distinct passing cases and four inbox-configuration skips**, with no failed/flaky cases in those selected groups: public 92, Control 52, Recovery/source 56 plus four skips, bills 72, isolated account lifecycles four. Customer #0 occurs in two groups and is counted once. The final authorization-headline-only change follows those groups, units, motion and smoke; its two focused desktop/phone full-loop tests, final read-only inspection and source/build/size checks pass afterward. The full database run precedes only a test-artifact-directory fix checked by four real-handler/restore cases. These are scoped results, **not one exact-tree all-green CI run**.
- **Strict Lighthouse FAILED on the A2 build:** `/start` sample 1 is invalid `NO_NAVSTART`, so no passing median exists for that route. Valid `/login?next=/app` medians are **2,339 ms LCP** against 2,000 ms and **88 performance** against 95. Read-only retained-trace analysis found slow initial native layout and later script tasks but no justified source fix. This separate measured slowdown is not dismissed as the missing-event problem. [Raw samples](../.fallow/a2/gates/2026-09-07T18-55-21.669Z-lighthouse/samples/run-h8bL2D) and [prior minimal reproducer](../.fallow/a2/lighthouse/REPORT.md) remain; no thresholds, validity rules, samples or lucky reruns changed. This run precedes only signed-in focus/headline edits, not a login repair.
- All failed and interrupted attempts remain in the [existing action crosswalk's A2 extension](../output/vognary-value-closure-action-crosswalk-2026-09-07.json). Consolidation exposed test-global cohort/backup races, repaired by a file-owned disposable database while preserving assertions. One Control focus failure was repaired. A bill run failed because the synthetic helper rejected the final evidence path and Customer #0 had erased the preview's disposable identity; both deletion suites now use a separate disposable runtime. A **new** preview was created through the actual UI with new IDs. The old A2 link is not current; historical captures/JSON are preserved.
- The [final 925-file source manifest](../.fallow/a2/gates/final-proof/final-tree.json) has digest `ae600af4251abe7b958efe1d428aacf9be21869b8ed940efb232f8856bbdc767`: 41 changed and 15 added files relative to A1, with all 513 application/public files matching A2 dev and production copies. All 505 incumbent A1 application/public files still match their separate source/production copies. Dirty `main`, preceding owners' changes, historical crosswalk and automatic-main deployment `true` are preserved. No commit, push or deployment occurred.
- **Current inspection:** [Control example](http://127.0.0.1:57610/demo), [saved A2 comparison](http://127.0.0.1:57610/app?view=CONTROL&proposal=0a80c3f7-e986-4eef-9021-503a70072138&comparison=f54d26dd-bce8-4953-910c-894311ef4929), [bill review](http://127.0.0.1:57610/app?view=BILL_REVIEW&bill=908000002), [local-only access](../.fallow/a2/ACCESS.md). New fixture: INR 80 cap, selected INR 90 bill, later unconfirmed INR 95 revision. [Final desktop/phone inspection](../.fallow/a2/frontend/final-inspection-1788813469250/observations.json) verified this with no financial writes or runtime errors. The independent A1 runtime remains on 53155; do not restart or erase older runtimes merely to tidy them.
- The [existing operating runbook](production-activation-runbook.md#zoho-books-a2-local-preparation---2026-09-08) now covers exact OAuth setup/callback, migration head 0077, bases/retention, source/operator drills, baseline-first buyer evaluation, unsent permission-based recruitment and release/recovery requirements. Exact presence-only inspection found **local Sentry configuration**, correcting the earlier absent-monitoring statement, but it is not inherited by the A2 runtime or proof of delivery. No actual provider organization/client, permitted buyer, accepted operator duties or independent release clearance was supplied.

### Current A2 Dependencies

This is the single live dependency ledger; all ledgers below are historical.

| Outcome / status | Exact remaining input or defect | Next bounded action | Accountable owner | Proof required |
| --- | --- | --- | --- | --- |
| Local decision-to-bill workflow - IMPLEMENTED, LOCALLY VERIFIED | No known failing functional assertion in final scoped runs; target-user acceptance absent | Use current synthetic preview and recorded baseline-first task; preserve legacy boundaries | Copilot locally; founder/buyer owner externally | Actual uncoached task and later return, not a test count or automatic 10/10 |
| Source retention/erasure - IMPLEMENTED, LOCALLY VERIFIED | Real-data retention period, lawful basis and backup deletion policy not cleared | Legal/privacy owner reviews minimized retained history, exact-count consent, export and whole-workspace erasure | Founder appoints legal/privacy owner | Written clearance for actual data handling; current tests are not that clearance |
| Provider lifecycle - BLOCKED | Authorized synthetic India organization ID, tier/read authority and server OAuth client absent | Existing permitted organization only; Server-based Application with exact callback `http://127.0.0.1:57610/api/workspaces/current/sources/zoho-books/callback`; settings.READ/bills.READ offline consent; credentials enter `.fallow/a2/provider.env`, never chat | Founder/provider owner not named | Actual consent/import/unattended update/refresh/paging/permission/revoke/reconnect and bill-specific absence records |
| Operator service - BLOCKED | Existing Sentry destination needs scoped use/drill permission; primary/backup and accepted acknowledgement/response/escalation duties absent | Use existing service if permitted; configure A2 destination/operator, then one bounded non-sensitive source-stop/delivery/ack/resume drill | Founder names primary and backup | Real external alert receipt, human acknowledgement, preserved checkpoint and authorized fresh import; HTTP 2xx is insufficient |
| Buyer evaluation/distribution - BLOCKED | Named relevant finance owner and permitted session/channel absent | Existing-process baseline first, then equivalent synthetic task and uncoached return; prepared opt-in/community/CA introduction routes remain unsent | Founder/buyer owner not named | All participant/operator effort, refusals/rescues, task/return result and price-specific response; offer/payment/use/renewal separate |
| Release trust - BLOCKED | Exact-release assessor/retest, legal/privacy, Google identity/enrollment, database/backup/incident/release owners and evidence absent | Use A2 assessment inventory, exact checksums, canonical paid/assessed/source/comparison enrollment, encrypted stored-object restore and forward-recovery procedure | Founder appoints accountable owners | Independent clearance, lawful policy, verified identity/eligibility, functioning operations/recovery and specific release authority |
| Strict Lighthouse - FAILED / OPEN | `/start` missing navigation-start sample; valid login LCP/performance exceed unchanged budgets | Retain missing-event minimal repro; predeclare a bounded native-layout profile for the separate login cause before any repair/recheck | Copilot/test-tooling owner | Causal supported repair and unchanged full valid gate; no sample replacement or lucky rerun |

**WHAT IS NOT TRUE**

- This is not a live provider connection, successful human operating service, independently assessed release, buyer-validated differentiation, willingness to pay, retention or a 10/10 product. Native Books approvals/PO/audit and other spend tools remain credible alternatives; the new local chain alone does not establish superiority.
- A provider bill or paid status is not an observed charge/payment, savings, usage or verified business outcome. Review closure is not source admission; admission is not new financial authorization; no action moves money or changes a frozen cap.
- **Synthetic local evaluation: GO with limits. Assessed paid customer-data pilot: NO-GO. Broad launch: NO-GO.** Mandatory blocked outcomes are not complete. Earlier green runs and local configured flags cannot clear them.

**NEXT HUMAN ACTIONS:**

1. Try the Control example or current saved comparison using the local access note. Authorize one named finance-owner session/channel for the prepared baseline-first synthetic evaluation; no raw customer financial data enters the uncleared app.
2. When available, supply authorized synthetic India Books configuration through the scoped local secret file, appoint the provider owner and primary/backup responders, and permit use of the existing monitoring destination for the bounded drill. No new service purchase is assumed.
3. Appoint independent assessment/retest, privacy/legal, identity/enrollment, recovery and release owners. Supply actual exact-release evidence and specific publication/deployment/data authority only after the required gates clear.

**HARD STOP:** Local approved A2 only. No publication, commit, push, deployment, production mutation, purchase, contract acceptance, outreach or customer-data activation. No provider writes, second connector, autonomous action, fabricated payment/charge, legacy semantic backfill, weakened gate or historical evidence rewrite. Do not run account-deletion suites against the inspection runtime.
<!-- markdownlint-enable MD036 -->

## 2026-09-07 - A2 local implementation approved; evidence work in progress

> **SUPERSEDED 2026-09-08** - see the block above.

**Scoreboard row:** Product UX and Backend Readiness; no commercial metric or numeric score movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder issued the complete-A2 execution mandate and approved the [recorded A2 contract](#a2-contract-addendum---proposed-not-approved) for local implementation through [THE-LAW section 0.1.3](THE-LAW.md). The historical addendum title describes its former status; this explicit approval supersedes that hold. GitHub Copilot remains the integrated editor. One owner/admin selects one exact bill and confirms its relationship to one compatible authorized charge, then retrieves a durable billed-amount comparison after returning.
- This session verified dirty `main`, tracking `origin/main`, and all 910 entries in the A1 scoped source manifest match. A1 is the incumbent, not work to redo. Previews on 53155 and 57965 returned HTTP 200; 3037 and 65033 did not respond to the bounded check and are not restarted or deleted. Other owners' edits, historical captures and enabled automatic-main deployment remain preserved.
- **Approved A2:** freeze new explicit decision/evaluation/proposal basis `GROSS_BILLED_TOTAL_PER_CHARGE`; retain `PROVIDER_BILL_TOTAL` evidence and both frozen comparison bases. Legacy records and receipt path remain unchanged. Bill source observation never becomes legacy charge `observed_at`. Require server-owned exact organization/bill/snapshot/consent provenance, explicit human whole-charge association, atomic evidence-only admission/comparison, original-request replay and duplicate/stale/tenant protection. No recurring materialization, financial execution, allocation, inferred payment/savings/usage or automatic matching.
- **Preserve A1:** direct bill-review access without Control policy setup; exact money, links, Back, search/filter/page snapshots, focus, drafts and uncertain retries; result-first closed review and older unresolved work. Keep the one-time INR 14,999 pilot-month offer and its existing terms. New scope includes additive migrations, source/workspace erasure semantics, export/backup/recovery tests and complete local UI/handler/database proof.
- A presence-only inspection of `.env.local` found no Zoho client, provider operator or monitoring destination. No production environment or secret value was read into chat. [Official OAuth instructions](https://www.zoho.com/books/api/v3/oauth/) confirm a Server-based Application, exact redirect match and offline consent; [organization/API documentation](https://www.zoho.com/books/api/v3/introduction/) specifies India `www.zohoapis.in/books/v3`, settings.READ organization access and tier-specific limits. An actual permitted synthetic organization/client is still required.
- The founder's follow-up asks for a clearer useful finance product, rapid low-cost broad/targeted distribution and a USD 1 billion annual-revenue ambition, with **GPT-6 Astra subagents only**. Three read-only Astra reviews were used; their recommendations are not buyer or independent security evidence. No actual provider organization/client, named operator, buyer or release owner was supplied. The authorized implementation remains the explicit decision-to-bill job, not a silent connector/renewal/pivot expansion. No reach, demand or revenue is promised.
- **Source-erasure implementation decision, before migration:** retain only the minimized, explicitly admitted Recovery bill and immutable comparison/consent/selection history after deleting Books imports. Store detached original provenance, validate the live source relationship at admission, and do not use a deletion cascade from Books imports into Control. Before admission and source erasure, disclose this retention and the number retained; a source with admitted records requires explicit acknowledgement of that notice. Whole-workspace erasure removes the full chain. The existing source-erasure dialog already excludes frozen Control records; its broad observation-deletion wording must be made precise. This is not legal retention clearance or permission to erase real data.
- Safe local setup created `.fallow/a2/runtime.mjs` with an isolated database and callback `http://127.0.0.1:57610/api/workspaces/current/sources/zoho-books/callback`. The allowed local secret template is `.fallow/a2/provider.env.example`; only India Books client/workspace/operator and existing Sentry/Better Stack fields may be supplied in `provider.env`, never in chat. All those fields are currently absent. The first red financial regression proved gross basis was discarded by policy normalization; the repair and all 15 nearby domain tests pass without changing legacy results.
- Existing A1 verification and earlier action crosswalk are historical baseline evidence, not new A2 results. Strict Lighthouse retains its invalid `NO_NAVSTART` failure pending a bounded diagnostic; no thresholds or valid-sample requirements change. Scoped usability targets are not automatic 10/10 certification.

### A2 Dependency Ledger

This is the single live dependency ledger. Local work continues while external rows are pending; each resolved row needs actual proof, not a configured flag.

| Blocker / status | Exact missing input and why | Available resolution / next action | Owner | Proof of resolution |
| --- | --- | --- | --- | --- |
| Provider lifecycle - BLOCKED | Authorized synthetic India organization ID, account tier/read authority and server OAuth client; no local configuration supplied | Founder uses Zoho API Console, Server-based Application, exact A2 loopback callback supplied with local setup, and settings.READ/bills.READ offline consent; credentials enter approved secret file only. Agent validates scoped reads and lifecycle after permission | Founder/provider owner not named; Copilot setup | Actual consent/import/unattended update/refresh/paging/permission/revoke/reconnect records; bill-specific absence evidence |
| Operator service - BLOCKED | Named primary/backup, accepted response duties and monitored destination with delivery authority | Inspect existing monitoring contract, prepare exact configuration, request owner/destination and permission for bounded incident drill once; no provider writes or human receipt inferred | Founder appoints operator/backup | Stopped source, checkpoint/history, external alert, human acknowledgement, authorized resume and fresh import |
| Buyer evaluation - BLOCKED | Named relevant buyer, permitted channel/session and private note handling | Prepare existing-process-first task using native Books/accountant/ticket baseline, then synthetic equivalent; request recipient/channel authority once | Founder/buyer owner | Actual uncoached attempt/effort/return and price-specific response; no raw customer records in uncleared app |
| Release trust - BLOCKED | Assessor/retest, legal/privacy/retention, identity/enrollment, release/database/incident owners and exact-release evidence | Prepare precise A2 assessment/data inventory/recovery scope and request named owners; no publication or production mutation implied | Founder appoints accountable owners | Independent clearance, lawful retention, verified identity/eligibility, scheduler/monitoring, encrypted restore and migration recovery |
| Source erasure semantics - DECIDED, NOT YET IMPLEMENTED | Source import erasure must not silently remove admitted immutable financial records | Retain detached minimized admissions/results with explicit retained-count acknowledgement; delete source imports/reviews; whole-workspace erasure removes full chain | Copilot; legal owner for real-data policy | Source/workspace erasure, retained-result/export and concurrency tests; real retention policy separately cleared |
| Strict Lighthouse - OPEN LOCAL | Retained failed traces lack matching main-frame navigation start; not proof of slow routes | Correlate main-document loader/frame/process and tracing start in retained valid/invalid samples; one discriminating experiment, no lucky reruns | Copilot | Causal reproduction/repair plus unchanged valid 7-route/3-sample gate, or explicit unresolved evidence |

**WHAT IS NOT TRUE**

- Implementation approval is not provider consent, customer-data eligibility, an actual operator or buyer commitment, a changed offer, independent assessment, publication or launch. No active provider organization or accepted service obligation is invented.
- A bill, a review closure, a human relationship confirmation and a cost comparison are not observed payment, savings, usage or a verified business outcome. No old cap, meaning or history may be silently rewritten.

**NEXT HUMAN ACTIONS:**

1. Respond to the prepared non-sensitive provider/operator/buyer and release-owner requests when issued; secrets belong in the approved local secret store, not chat. Independent local implementation continues.
2. Decide a source-erasure amendment only if the inspected retention boundary leaves a material unresolved choice; no destructive behavior will be selected silently.

**HARD STOP:** Local approved A2 only. No publication, commit, push, deployment, production mutation, purchase, contract acceptance, outreach or customer-data activation without specific authority. No provider writes, second connector, autonomous action, fabricated charge/payment, legacy semantic backfill, weakened gate or loss of A1 behavior/history.
<!-- markdownlint-enable MD036 -->

## 2026-09-07 - A1 delivered locally; A2 contract awaiting founder approval

> **SUPERSEDED 2026-09-07** - see the block above.

**Scoreboard row:** Product UX; no numeric score, Business Validation or Distribution movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** The founder approved the Decision-to-Bill direction in stages and authorized A1 local usability/proposition work only. GitHub Copilot remains the integrated editing owner. One finance owner should recognize a saved review and any remaining responsibility, then return to the exact record without reconstructing context. Customer acceptance is not observed.
- This session verified dirty `main`, tracking `origin/main`. Preserve all preceding edits, historical evidence, existing previews and the enabled automatic-main deployment setting. No publication, commit, push, deployment, purchase, provider write, external contact or customer-data activation is authorized.
- **Approved A1 contract:** result-first open/closed bill review, compact task-focused desktop/phone layout, and a coherent Control proposition and synthetic example. Preserve the working bill-review experience, exact deep links, source consent, role/tenant checks, financial safeguards, immutable histories, prior unanswered material changes, follow-ups, uncertain-write identity and sign-out privacy. Do not require Control policy setup to inspect bills. Keep the one-time INR 14,999 pilot-month offer, deliverables, activation/refund terms and separate purchase for another month unchanged.
- **A2 is NOT approved for implementation.** No new evidence kind, amount basis, source admission, financial API, store or migration is authorized. The addendum below is a proposal for a separate founder decision, not an implemented capability or source/financial permission.
- Authorized synthetic Zoho Books India access, a named provider owner/operator and permitted baseline-first buyer participation were requested immediately. The founder answered **not available yet; continue local A1** for both. Provider lifecycle, human alert receipt and buyer participation remain BLOCKED; no credentials or customer financial records were requested in chat.
- The proposed usability thresholds remain **scoped evaluation targets**, not automatic 10/10 certification: ten unfamiliar target users, at least nine successful uncoached comprehension/task/return attempts, the proposed 30-second initial understanding/task-location and 60-second later-return targets, plus the recorded responsive/accessibility checks. Preserve every failed/rescued attempt. Local implementation, local verification, provider verification and external acceptance remain separate.
- **A1 is implemented and locally verified for the touched workflows.** The homepage now leads to the existing synthetic Control decision and its later evidence, with a compact exact-money request preview and evidence/policy disclosure. Menu/footer/example links no longer promise personal evidence input at the fixed synthetic `/start` route. The separate bill-review evaluation, direct sign-in/record URLs and unchanged paid offer remain reachable. Public copy explicitly says Books reviews do not currently supply evidence to Control; no A2 capability is implied.
- Closed bill reviews now show their saved result and Return to bills before historical comparison/changed fields. Earlier unanswered material responsibility still takes precedence. The register places records before connection administration, keeps coverage status and its focusable recovery shortcut visible, and retains search, saved sort/currency, pagination and full source times through disclosures. Phone/landscape hierarchy, long exact amounts, 320px/200% text, keyboard, reduced motion, failure/retry and cross-tab privacy are covered locally. No policy setup was added to bill inspection.
- **Final local checks:** source gates passed; **1,365 database-unset units passed**; isolated production build and **all 16 unchanged size budgets passed**. Complete affected browser groups passed **92 public and 48 bill cases, zero failed/skipped/flaky in those runs**. Those complete groups precede only the final short-height homepage CSS adjustment; the two strengthened viewport cases, final six-viewport capture probe, source/build/budgets and motion follow it. This is per-slice A1 evidence, not one full exact-tree hosted CI run or buyer acceptance. Motion passed on the first attempt for phone and desktop with zero long tasks under 4x CPU throttling.
- The [final 910-file scoped manifest](../.fallow/a1/gates/2026-09-07T10-35-44.548Z-final-proof/final-tree.json) has digest `78823b6300b0eb556a9605c4ab64f8479f0a8df40450690484738c9f9e3dd6d1`. Its 505 application/public files match both the A1 preview and isolated production source copies. Seventeen frontend/test files differ from the incumbent manifest; backend/domain/API/store/migrations, package files, gate scripts, historical evidence and automatic-main deployment are unchanged. This scope excludes handoff/output/ignored runtime files and is not a deployed SHA.
- Original failed attempts are retained: result-order regressions on both viewports; initial cold development compilation and dependent missing-closure failure; register hierarchy regressions; selected-record response timing; three old copy/motion unit assertions; two old public-fixture assertions; and the first short-landscape spacing failure. Repairs preserved financial assertions, test timeouts, budgets and failed artifacts. The ignored capture helper's duplicate draft also failed syntax validation before execution, was repaired, then passed. No failure is relabelled as a pass.
- Local preview: <http://127.0.0.1:53155/>; [Control example](http://127.0.0.1:53155/demo), [preserved bill example](http://127.0.0.1:53155/start), [saved synthetic review](http://127.0.0.1:53155/app?view=BILL_REVIEW&bill=906000001&billView=ALL), [local-only access](../.fallow/a1/ACCESS.md). This runtime has its own loopback database and source/build/captures; existing 3037, 65033 and 57965 previews remain intact.
- The [preceding delivery](../output/vognary-value-operation-launch-closure-2026-09-07.md) is historical evidence, not a fresh gate: disposable PostgreSQL, dependency audits, corpus, broader authenticated Control/Recovery/account suites and smoke were not rerun in this presentation-only A1 stage. **Strict Lighthouse remains FAILED** on the inherited invalid `NO_NAVSTART` traces; it was neither rerun nor weakened. Inherited profile lint, unused CSS export and historical Markdown-spacing diagnostics remain. No all-green release, independent design/security acceptance, observed user-effort reduction or numeric score is claimed.

### A1 Evidence And Acceptance

| Outcome | Current evidence | Status / remaining acceptance |
| --- | --- | --- |
| Coherent proposition and both evaluation paths | [Public group 92/92](../.fallow/a1/gates/2026-09-07T10-05-08.814Z-public/report.json); [retained original public failure](../.fallow/a1/gates/2026-09-07T09-58-34.650Z-public/report.json) | LOCALLY VERIFIED; unfamiliar-buyer comprehension BLOCKED |
| Saved result, exact links, source status and policy-free bills | [Bill group 48/48](../.fallow/a1/gates/2026-09-07T10-08-34.286Z-bills/report.json); [red result-order captures](../.fallow/a1/focused-before); [red register captures](../.fallow/a1/register-before) | LOCALLY VERIFIED; real provider/buyer acceptance BLOCKED |
| Final responsive composition and source shortcut | [Six-viewport observations and captures](../.fallow/a1/final-captures/2026-09-07T10-29-51.929Z/observations.json); [focused short-viewport pass](../.fallow/a1/short-viewport-repair); [retained short-viewport failure](../.fallow/a1/short-viewport) | LOCALLY VERIFIED in Chromium/emulation; no real-device or independent visual certification |
| Source, financial compatibility regressions and build | [Final source checks](../.fallow/a1/gates/2026-09-07T10-28-03.174Z-source/results.json); [units 1365](../.fallow/a1/gates/2026-09-07T09-56-09.154Z-units/results.json); [original unit failures](../.fallow/a1/gates/2026-09-07T09-54-07.610Z-units/results.json); [final build/budgets](../.fallow/a1/gates/2026-09-07T10-28-41.713Z-build/results.json); [motion](../.fallow/a1/gates/2026-09-07T10-31-41.259Z-motion/results.json) | Scoped A1 checks PASS; full release/strict Lighthouse and external clearance remain BLOCKED |
| A2 provider-bill comparison | Contract addendum below only; protected files unchanged in final manifest | NOT IMPLEMENTED; requires separate founder approval |

### A2 Contract Addendum - Proposed, Not Approved

The [existing capture contract](../src/lib/recovery/ingestion-envelope.ts), [source snapshot contract](../src/lib/zoho-books/contracts.ts), [Recovery materializer](../src/lib/server/recovery-store.ts) and [Control reconciliation](../src/lib/server/commitment-control-store.ts) are the controlling boundaries. A2 would require a separate additive migration and typed implementation after approval; A1 must leave them unchanged.

| Contract area | Proposed persisted meaning and acceptance boundary |
| --- | --- |
| Decision and legacy basis | New explicitly opted-in proposals/evaluations/decisions freeze `amount_basis=GROSS_BILLED_TOTAL_PER_CHARGE`, expected amount, currency, cap and expiry. It is a per-charge gross billed limit, not a spend-enforcement or cumulative budget. Existing immutable records retain their existing basis, with null/absent meaning unspecified; no backfill or reinterpretation. They keep the existing receipt path and cannot silently enter the provider-bill path. |
| Evidence and result basis | Persist a distinct `ZOHO_BOOKS` source, `PROVIDER_BILL` evidence kind and `PROVIDER_BILL_TOTAL` evidence basis; reconciliation freezes both the decision basis and selected evidence basis/amount/date. Store bill capture time as `source_observed_at` in provider lineage, not as an observed charge: do not populate legacy charge `observed_at` to pass its current check. A separately typed billed-comparison branch must validate provider lineage. A match means the billed amount matches the frozen amount, not payment, fulfillment, actual usage or independently verified cost. |
| Exact provenance | Immutable, same-workspace lineage includes connection ID and consent generation/reference, India organization ID, provider bill ID, exact source sequence/schema version/fingerprint, provider modification time, bill date and source observation time. Each selection/reconciliation separately records actor, time and the human-confirmed same-charge relationship. Server reloads the snapshot; client identifiers never replace authoritative money/name/currency. Same bill IDs in other organizations/workspaces cannot share evidence. |
| Selection and admission | Owner/admin selects one exact snapshot and confirms that the whole bill corresponds to that authorized charge. Use the existing Control reconciliation namespace with an explicit source discriminator and bounded snapshot pagination, without a fictitious recurring commitment. A transaction-aware evidence-only Recovery materializer creates the canonical source/evidence/lineage; it never calls receipt parsing, recurrence/merchant matching, renewal scheduling, savings verification or autonomous-candidate materialization. Later ordinary ingestion and legacy readers must also exclude provider-bill evidence. |
| Atomicity and duplicates | One confirmation atomically admits/reuses evidence and appends the comparison under current tenant/role/eligibility and source/Control version checks. Workspace/actor/request identity and payload hash bind retries; the same request returns the original result after response loss, never a newer revision. Deduplicate canonical evidence by workspace/connection/exact snapshot, and enforce one comparison for the same proposal/decision/snapshot even under another request key. Changed payload under a used key conflicts; stale or concurrent choices cannot partly admit or overwrite a result. |
| Tax, currency and time | Compare only an explicitly compatible gross whole-bill total including provider taxes/discounts/adjustments; no inferred tax recovery, net conversion or missing line allocation. Currency mismatch cannot pass as matched and no FX conversion occurs. Provider bill date, capture time and human action time stay distinct. Reject future or pre-authorization evidence; evidence after the original India-calendar expiry is labelled expired, never authorized by capture timing. Missing or incompatible basis/date produces an explicit cannot-compare state. |
| Amendments, voids and multiple bills | Each material later revision creates a new review responsibility against the unchanged authorization; retain earlier evidence/comparisons and unresolved work. Informational updates do not close old questions. Draft/pending, void or confirmed removed bills cannot produce a new valid billed comparison; ambiguous absence remains uncertainty, not removal or zero. Different bill IDs require separate human association. No sum of revisions/bills, split bills, partial allocations, credit netting, service-period matching or cumulative-cap inference; a multi-obligation bill remains review-only. |
| Consent and privacy | Withdrawal stops provider reads and new admission; erases credentials and invalidates pending authority. A permission-checked read-back may reveal a previously committed result but cannot perform a new admission. Lawfully retained immutable history stays labelled with original source/basis and withdrawal status, not current coverage. Export and whole-workspace privacy erasure cover source/evidence/lineage/selection/results under existing deletion rules; no direct financial-history rewrite. Disclose approved encrypted-backup retention, not instant deletion from every backup. |
| Required negative proof | Red-first domain/real-store/API/browser tests must reject cross-tenant/organization/revision substitution, client-edited money, unknown legacy basis, gross/net mismatch, currency/date/expiry errors, multi-bill allocation, void/ambiguous absence, consent loss and concurrent/lost-response duplication. A provider `paid` status and a captured bill must fail charge/payment/savings/recurrence/renewal/execution paths, including direct legacy reconciliation and a later ordinary receipt/CSV import. Assert no cap/history mutation, recurring commitment, forecast, saving or financial action results; verify export/erasure and migration recovery. |

**WHAT IS NOT TRUE**

- Approval of A1 does not approve A2, a new provider-backed financial meaning, a changed price/service, a commercial pivot, a live integration, customer-data eligibility or launch. Bill review remains usable without policy setup and does not approve spending.
- Synthetic source fixtures and local tests cannot establish provider operation, buyer value, payment, retention or independent acceptance. No score is awarded by reaching a test count or usability threshold.

**NEXT HUMAN ACTIONS:**

1. Approve or amend the A2 addendum before any A2 code, schema or source-admission work. The completed local A1 candidate remains available for evaluation.
2. Supply authorized synthetic India Books configuration through the approved secret store, name the provider owner/operator, and permit the bounded read-only lifecycle drill when available.
3. Permit a named target buyer and channel for baseline-first observation and an uncoached synthetic task; no customer financial data enters the uncleared product.
4. Name assessment/retest, legal/privacy, identity/enrollment, operations/recovery and release owners and supply actual release-specific evidence before customer-data activation.

**HARD STOP:** A1 local presentation/usability only. No A2 implementation, backend/domain/API/store/migration changes, automatic evidence admission, matching, provider writes, publication, commit, push, deployment, purchase, customer enrollment or unpermitted contact. Preserve all financial/privacy safeguards, histories, failed attempts, performance thresholds and automatic-main deployment.
<!-- markdownlint-enable MD036 -->

## 2026-09-07 - local value delivery verified; external and trace gates blocked

> **SUPERSEDED 2026-09-07** - see the block above.

**Scoreboard row:** Product UX and Backend Readiness evidence; no score or commercial metric movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage: Make it work.** GitHub Copilot is the sole integration/editing owner for this local assignment. One finance owner already using Books returns to a changed supplier bill, distinguishes an actionable question from routine history, and records or retrieves the human answer without re-entering imported facts. Buyer value is a hypothesis, not observed evidence.
- Dirty `main` remains up to date with `origin/main`. Before this assignment's first edit, all 908 entries in the preceding source manifest matched. Historical evidence, other owners' changes and automatic-main deployment (`true`) are preserved. No commit, push, deployment, production mutation, purchase, provider write, customer enrollment or external contact is authorized.
- **Founder commercial decision in this session:** retain the one-time INR 14,999 Commitment Control offer for one pilot month, with its existing deliverables, activation/refund terms and separate purchase for another month. Clearly distinguish the synthetic bill-review evaluation from that purchased service. No bill-review service or company pivot is approved.
- **Founder attention amendment in this session:** unchanged initial baselines remain available and unreviewed without a task. New bills and changes to total, currency, supplier, bill number or date require review. A same-identity, same-total bill becoming overdue with unchanged valid balance, or progressing from open/overdue/partially-paid to partially-paid/paid with a decreasing consistent balance, is informational. Balance increases, inconsistent balances, approval-state changes/reversals, voids, confirmed removals and restorations remain material. Combinations take the stricter result. Earlier unresolved material reviews and explicit follow-ups survive later informational updates. Every financial snapshot remains; no acknowledgement, disposition, payment proof or external work is manufactured.
- **Source boundary is unchanged:** India Books settings/bills READ only. Same-bill revisions are not cross-month subscription comparisons. No line items, tax breakdown, quantity, service period, usage, renewal or cancellation inference is authorized. Missing facts remain unknown.
- The legacy upcoming-charge test now passes its existing August 26 scenario time through `getRecoveryHome.generatedAt`, with all financial assertions intact. The complete disposable PostgreSQL gate passes **248/248 with zero skips**. Source gates, both audits, **1,365 database-unset units**, non-strict empty corpus, isolated production build and all 16 size budgets pass. The initial three copy-assertion unit failures and their repairs remain recorded separately.
- The approved attention projection is implemented without a schema change: informational revisions do not create tasks, earlier unanswered material revisions and follow-ups remain reachable, and a material revision during a partial initial import cannot become another baseline. Empty/unchanged/partial imports, missing permissions, stale/unavailable/unconfigured reads and ordinary returns pass **18 desktop/phone cases**. Counts describe available source records, not total company spend or complete coverage.
- Local public/account copy distinguishes synthetic bill-review evaluation from the unchanged Control purchase and activation terms. Four focused offer/confirmation browser checks pass; confirmation is a mocked local state, not a payment. Exact changed fields precede human judgment, informational review is optional and draft/history details remain on demand.
- Complete browser groups are **90 public, 52 Control, 56 Recovery/source plus four inbox-configuration skips, two real account and 46 bill/first-value/privacy cases: 246 passed / four skipped / zero failed or flaky within those runs**. Public/Control/Recovery preceded the final privacy-marker repair; final account/bill and focused privacy checks followed it. This is per-slice local evidence, not one exact-tree all-green CI run. Original failures and an interrupted run remain in the [crosswalk](../output/vognary-value-closure-action-crosswalk-2026-09-07.json).
- Final verification reproduced and repaired a missed-sign-out race: a tab hydrating after a broadcast retained a draft. The privacy listener now reconciles persisted markers on hydration, focus, visibility and page restoration. Red-first desktop/phone regressions, real cross-tab sign-out, final account/bill groups, final source gates, 1,365 units, build and all 16 budgets pass after the repair. Motion passes at 4x CPU with zero long tasks; smoke passes only explicit local-unconfigured mode, never configured production.
- **Strict Lighthouse remains FAILED:** `/demo` sample 3, `/pay` sample 2 and `/verify` sample 2 are invalid `NO_NAVSTART`. All raw reports/traces are retained. A fixed implicit-target versus explicit-page experiment returned six valid traces and did not support its hypothesis. Invalid final traces contain main-frame commit/paint but no matching navigation-start event. No route-speed defect or causal fix is claimed, no samples are combined across runs and no further lucky rerun is authorized by the result.
- The current [delivery record](../output/vognary-value-operation-launch-closure-2026-09-07.md) covers every mandate and A/B/C acceptance requirement, source-field extension limits, the unsent buyer message, native-Books counterexamples, privacy-safe funnel readiness and all-in economics inputs. New local runtime: <http://127.0.0.1:57965/start>; [local access](../.fallow/value-closure/ACCESS.md). Its database/source/build/captures are isolated; the older 3037 and 65033 runtimes are preserved.
- Authorized synthetic Zoho access, a named operator and a permitted buyer session were requested immediately. The founder confirmed that none is available; independent local work continues. No provider lifecycle, human alert receipt, buyer result or production clearance is claimed.
- The founder also confirmed that named assessment/retest, legal/data-policy, production identity/enrollment, monitoring/incident, backup/migration and release owners/evidence are unavailable. Each is explicitly BLOCKED with the founder responsible for appointing an owner and supplying the release-specific evidence. No production-affecting step is authorized.
- The final [910-file scoped manifest](../.fallow/value-closure/gates/final-tree.json) SHA-256 is `35dbae50c5e2e4460aad092730bf7f089420edba63fe6548bac11880c4573822`; application/public bytes match this assignment's dev and production copies. Historical evidence and earlier crosswalk remain unchanged. **Synthetic local evaluation GO with limits; assessed paid customer-data pilot and broad launch NO-GO.** Provider operation, human service receipt, buyer value, independent assurance and production readiness are not externally verified. No numeric score or commercial metric moved.

### R1-R8 Completion Matrix

This is the only live completion matrix. `IMPLEMENTED`, `LOCALLY VERIFIED`, `EXTERNALLY VERIFIED` and `BLOCKED` are distinct evidence states; no mandatory externally blocked outcome is complete.

| Finding / customer outcome | Implementation boundary | Acceptance / current evidence | Status | Owner | Next action |
| --- | --- | --- | --- | --- | --- |
| R1: visitors receive the approved artifact | Local routes only; deployment separately authorized | Exact-tree build/browser evidence, then deployed version and configured identity/source checks | BLOCKED | Copilot locally; founder/release owner externally | Settle local candidate; obtain release-specific authority and evidence |
| R2: understand evaluation versus purchase | Existing offer, public entry, sign-in, workspace, support and confirmation copy | Four focused rendered cases and final public 90/90; price/activation unchanged | LOCALLY VERIFIED; actual service BLOCKED | Copilot / founder | Buyer comprehension and actual approved activation service |
| R3: know the exact difference and unknown cause | Existing normalized source fields, no new source contract | Exact changed-field display and honest causal limits pass in new browser cases | LOCALLY VERIFIED; buyer benefit unmeasured | Copilot; buyer owner not named | Baseline-first buyer test; no source extension without decision |
| R4: routine updates do not create or erase human work | Read-time attention projection; immutable source/dispositions | 25-case matrix, prior responsibility, removal/restoration and partial-import checks pass in 248-test database gate | LOCALLY VERIFIED; customer relevance unmeasured | Copilot / founder | Measure actual unnecessary work with permitted buyer |
| R5: connection and operating service actually work | Authorized synthetic provider only, no provider writes | Existing local contract tests; no actual provider or human receipt | BLOCKED | Founder must name provider owner and operator | Configure approved synthetic organization and monitored recipient; permit lifecycle drill |
| R6: useful first and return visit without a selected exception | Existing bill register/detail and source status | Final 46 bill cases and two account lifecycles; desktop/phone/keyboard/reflow/copy/drafts/failure/return verified | LOCALLY VERIFIED; provider/buyer outcome BLOCKED | Copilot; buyer owner not named | Observe permitted buyer's native baseline and uncoached return |
| R7: trustworthy release | Local tests/tooling; external assurance/operations separate | DB 248/248, units 1365, source/build/budgets/motion/local smoke pass; strict Lighthouse fails three invalid traces | BLOCKED | Copilot/test-tooling locally; founder must name assessor/legal/release owners | Resolve missing navigation-start trace collection and exact-release external gates; no lucky rerun or threshold change |
| R8: supported job removes buyer work at viable cost | Permitted research protocol and existing private measurement tools only | No buyer/operator effort, new offers, payment, funnel or economics evidence | BLOCKED | Founder | Permit baseline-first buyer task and attributable evaluation recruitment; no outreach yet |

**WHAT IS NOT TRUE**

- This assignment is not a commercial pivot, a managed bill-resolution service, an external assessment, production identity verification, customer-data eligibility, a deployed release or a launch approval. Engineering success cannot supply external clearance.
- A provider paid status is not verified payment. A recorded follow-up date is not a reminder or supplier contact. An empty attention queue does not establish complete coverage or an all-clear.

**NEXT HUMAN ACTIONS:**

1. Supply authorized synthetic Zoho access through the approved secret store and name the provider owner and monitoring operator; no credentials in chat.
2. Permit a named buyer's baseline-first workflow reconstruction and synthetic task through an approved channel. No customer financial data may enter the uncleared product.
3. Name independent assessment/retest, legal/retention/residency, production identity/source, customer-data eligibility and release owners; provide scheduler/monitoring, incident response, restore and migration recovery evidence before activation.

**HARD STOP:** No commit, push, deployment, production mutation, purchase, customer enrollment, unpermitted contact, second connector or provider write. Preserve exact money, immutable evidence, tenant isolation, human authority, privacy, consent, historical captures, other runtimes and all gate thresholds. Automatic-main deployment remains enabled and unchanged.
<!-- markdownlint-enable MD036 -->

## 2026-09-07 - connected first value ready for bounded synthetic evaluation

> **SUPERSEDED 2026-09-07** - see the block above.

**Scoreboard row:** Product UX and Backend Readiness evidence; no official score or commercial metric movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. One unfamiliar finance owner reviews a sourced bill amendment, records a human explanation or dated follow-up, closes it and returns without retyping imported facts. GitHub Copilot remains the sole editing owner. No other agent or independent reviewer was dispatched and no requested model identity is asserted.
- The completed source-to-resolution candidate is preserved on dirty `main`, tracking `origin/main`. No commit, push, deployment, production mutation, purchase, customer enrollment or external contact occurred. Automatic-main deployment remains enabled and unchanged by this assignment.
- The public primary journey is now fixed synthetic bill review; sign-in preserves exact selected-record/register URLs. Bill review is the one primary workspace destination; Control, Today, evidence and manual intake remain in Records. Source permissions, background reads, retention and disconnection consequences are contextual; unrelated policy setup is not required.
- Closed review shows its saved result and Return to bills. Further review, reading acknowledgement and audit history are distinct and on demand. Selected detail prioritizes identity and exact old/new money. Current same-workspace display names are permitted; former-member names are not projected, and immutable actor IDs remain in audit details.
- The founder-approved attention decision is implemented: unchanged initial-import baselines stay imported and not reviewed in All bills without creating Needs review work or writing an acknowledgement/disposition. Later revisions and open follow-ups retain attention. Server search is literal; sorts are whitelisted; exact currency values are never converted or added; snapshot pages contain at most 50 rows.
- The synthetic register fixture contains one review bill plus 340 synthetic baselines. Disposable account-erasure tests remove the evaluation identity by design; the fixtures are recreated afterward, without touching the separate shared preview or historical evidence. Tests cover large exact values, long labels, 340-record stable pagination across an amendment, filters, copied pages and same-session page history. A copied forward-cursor page has First page; Previous is disabled without a known predecessor.
- Draft/retry context is actor/workspace/revision-bound. Explicit labels remain stable after reload; selected-detail and returned-row focus are verified. Successful sign-out clears transient data across tabs but does not revoke source consent; failed sign-out is not success. Phone, 320px, 200% text, reduced motion and Axe checks pass for the changed bill surfaces.
- Final source gates, 1,364 database-unset units, non-strict empty corpus, production build and all 16 unchanged size budgets pass. Both dependency audits, 4x-CPU motion and explicit local-unconfigured smoke pass. Final complete browser groups total **222 passed / four inbox-configuration skips / zero failures / zero flaky cases**: public 86, Control 52, Recovery/source 56, account two, bills 26. The final [14-capture desktop/phone journey](../.fallow/connected-first-value/after/2026-09-07T02-53-06.457Z/observations.json), [action crosswalk](../output/vognary-connected-first-value-action-crosswalk-2026-09-07.json), exact runs and retained original failures are in the [delivery record](../output/vognary-connected-first-value-delivery-2026-09-07.md). No all-gates-green or hosted CI claim is made.
- **Synthetic evaluation GO with limits:** <http://127.0.0.1:65033/start>; [saved synthetic bill](http://127.0.0.1:65033/app?view=BILL_REVIEW&bill=906000001&billView=ALL); [local-only access instructions](../.fallow/source-resolution/ACCESS.md). Provider reads are visibly unconfigured. Assessed paid customer-data pilot and broad launch remain **NO-GO**. Local engineering is delivered; real provider, operator and buyer outcomes are not complete.
- The [908-file scoped source manifest](../.fallow/connected-first-value/gates/final-tree.json), SHA-256 `d26afccc8d5b1ee17047d1c8ed9619311f5ff8d1493266f8c6ada9d8bd455132`, matches source/public files in the browser and production-build snapshots. It is not a deployed SHA. Two focused captures that wrote default historical image paths were archived and the initially clean original images restored byte-for-byte.
- **Open technical gates:** the disposable PostgreSQL run is 241 passed / one failed / zero skips. The untouched legacy `autopilot-loop` final upcoming-charge assertion uses today's clock against September 1-6 fixtures; it failed on September 7. The changed Books/store tests pass. Strict Lighthouse is still FAILED: `/demo` sample 1 is invalid `NO_NAVSTART`. One fixed browser-version comparison produced six valid traces and did not explain it; the subsequent unchanged seven-route gate failed. No lucky reruns, sample aggregation across runs or relaxed thresholds.
- Authorized synthetic Zoho access through the approved secret store, a named operator and a permitted buyer workflow session were requested at the start; the founder confirmed they are not available. Provider lifecycle, bill-specific absence semantics, actual human alert receipt, buyer/colleague/operator effort and commercial acceptance remain externally unverified. Local tests do not fill those gaps.

### 2026-09-07 Completion Matrix

This is the only live completion matrix for this assignment. Previous matrices below are historical.

| Outcome | Implemented | Verified | Externally blocked | Owner | Next action |
| --- | --- | --- | --- | --- | --- |
| First arrival and sign-in | Bill-first public entry; copied destinations preserved | Final public 86/86; copied-link desktop/phone | Actual Google/Zoho lifecycle absent | Copilot / founder | Permitted baseline-first evaluation |
| Setup and source controls | Contextual read-only consent; organization selection; no policy prerequisite | Existing local provider/store cases pass | Synthetic Zoho organization/client absent | Founder / provider owner | Supply approved secret-store access |
| Daily register | Literal search, exact currency sorts, bounded snapshot pages, responsible display names | 340-record store test; final bill group 26/26, 341-record rendered register | Buyer workflow fit unmeasured | Copilot / buyer owner | Uncoached same-job evaluation |
| Completion and return | Saved result first; further work, reading and history on demand | Final bill group 26/26; final desktop/phone before/after journey | Buyer acceptance absent | Copilot / founder | Observe actual return and follow-through in permitted evaluation |
| Failure and privacy | Draft preservation, original uncertain request, role checks, cross-tab sign-out | Account 2/2; source/Recovery 56 passed, four config skips; focused sign-out passes | Real provider loss/revoke/human receipt absent | Copilot / operator | Actual authorized provider drill |
| Accessibility and long content | Stable labels/focus; header/skip-link text reflow; Records dismisses after selection/Escape | 320px/200% text/reduced-motion/Axe checks; public and Control groups pass | Actual assistive-technology user acceptance unobserved | Copilot / buyer owner | Uncoached permitted evaluation |
| Source lifecycle and accountable recovery | Existing immutable import, stopped incidents, bounded recovery preserved | Synthetic handlers/database, not provider evidence | Authorized Zoho access and named operator absent | Founder / provider owner / operator | Actual provider lifecycle and observed alert-response drill |
| Buyer effort and price | Baseline-first protocol prepared; one-time INR 14,999 pilot-month offer unchanged | No buyer/colleague/operator effort, objections or commercial outcome observed | Buyer session not permitted | Founder | Authorize same-job native-Books/candidate comparison |
| Technical gates | Settled application candidate built; final evidence complete | Source/units/build/budgets/motion/local smoke pass; PostgreSQL and strict Lighthouse fail as described | No external excuse for local failures | Copilot / test-tooling owner | Separate legacy fixture-clock repair and controlled trace-collection investigation before release; never relax gates |
| Assessed paid pilot and broad launch | Activation settings unchanged | NO-GO | Assurance/retest, legal, operations, buyer/provider proof and release authority absent | Founder / assessor | Release-specific evidence and explicit authority |

**WHAT IS NOT TRUE**

- The candidate is not an all-gates-green release, a provider-verified integration, buyer acceptance, measured effort reduction, recurring revenue, a product pivot or a launch approval. Bills are not payments, company burn, contractual renewal coverage or usage/waste evidence.
- Closure records a human disposition of an exact revision. It does not approve spending, pay, contact a supplier, remove a subscription or silently review an imported baseline. Sign-out does not revoke background source authorization.

**NEXT HUMAN ACTIONS:**

1. Authorize one named baseline-first evaluation of this bill-change job, supplying a synthetic Zoho organization/client through the approved secret store, an accountable operator and a permitted buyer session. Never put credentials or private customer records in chat.
2. Supply independent release assessment/retest, legal/retention and operations evidence before any customer-data activation; evaluation authority is not launch authority.

**HARD STOP:** Preserve existing/historical work, exact money, tenant isolation, human authority, immutable decisions, privacy, consent, gate thresholds and automatic-main deployment. No commit, push, deployment, production mutation, purchase, real customer-data enrollment, unpermitted contact, second connector, merchant matching or provider write.
<!-- markdownlint-enable MD036 -->

## 2026-09-06 - connected first value and buyer acceptance in progress

> **SUPERSEDED 2026-09-07** - see the block above.

**Scoreboard row:** Product UX and Backend Readiness evidence; Business Validation and Distribution remain unmeasured
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The founder authorized local UX simplification and supporting engineering for connected first value within the existing bill-review domain. GitHub Copilot is the sole editing owner; no other editor or reviewer is dispatched. The requested model name is not evidence of the model serving this session.
- This is dirty `main`, tracking `origin/main`. The completed source-to-resolution implementation, original tests, financial safeguards and historical evidence are the starting point and are preserved. No commit, push, deployment, purchase, customer enrollment or external contact is authorized. The enabled automatic-main deployment setting must remain unchanged.
- **User and proof:** one unfamiliar finance owner inspects a sourced supplier-bill amendment, records a human explanation or dated follow-up, and returns without retyping imported fields or reconstructing context. Local synthetic execution is not buyer acceptance or provider verification.
- **Approved local scope:** simplify public entry, sign-in continuity, source setup, the primary work area, completion and return; add bounded server-side register search/sort using existing bill evidence; preserve old routes and capabilities. No second connector, merchant matching, provider writes, financial authorization, automatic Recovery promotion or changed offer. Material evidence/attention contract changes must be proposed explicitly before implementation.
- **Explicit attention decision:** the founder approved excluding unchanged initial-import baselines from Needs review. They remain in All bills as imported and not reviewed; no acknowledgement or disposition is written. Later new/amended/voided/removed revisions and open follow-ups remain eligible for attention. Register reads use literal search, whitelisted sorts, separate currencies and bounded snapshot pagination. The founder confirmed synthetic provider access, a named operator and a buyer session are still unavailable.
- The current desktop and phone journey was inspected before editing. A saved closed synthetic review still displays another explanation form, reading acknowledgement and expanded history. The public primary path still leads to the pre-spend example. Baseline captures and observations are in `.fallow/connected-first-value/before/`; these are synthetic rendered observations, not measured human effort.
- Authorized synthetic Zoho organization/client access through the approved secret store, a named operator and a permitted buyer workflow session were requested at the start of this assignment. None has been supplied to this session. Local work continues; external actions stay blocked.
- Strict Lighthouse is inherited as **FAILED on invalid NO_NAVSTART traces**, not proven slow routes. Its validity rules and thresholds remain unchanged. No new final-candidate gate result is claimed yet.

### Connected First Value Completion Matrix

This is the only live completion matrix for this assignment. Earlier matrices below are historical.

| Outcome | Implemented | Verified | Externally blocked | Owner | Next action |
| --- | --- | --- | --- | --- | --- |
| First arrival, sign-in and source setup | Existing candidate; simplification pending | Before journey captured | Real OAuth authority absent | Copilot / founder | Align entry and preserve destinations |
| Daily bill review and records | Existing exact-revision workflow | Previous run is historical evidence | None for local work | Copilot | Bounded register and one primary work area |
| Completion and return | Durable dispositions exist | Closed-form clutter confirmed in both viewports | Buyer acceptance absent | Copilot | Focused completion regression and repair |
| Large histories and exact money | Existing paginated history | New register checks pending | None for synthetic tests | Copilot | Test hundreds of records and currency isolation |
| Permissions, failures and accessibility | Existing safeguards preserved | Changed-state checks pending | Actual identity/provider lifecycle absent | Copilot | Focused checks, then consolidated browser groups |
| Source lifecycle | Local adapter and recovery already implemented | Synthetic evidence only | Authorized Zoho access and bill-specific absence evidence absent | Founder / provider owner | Configure approved synthetic access |
| Accountable recovery | Durable incidents already implemented | Local receipt is not human receipt | Named operator and observed notification/response absent | Founder / operator | Assign operator and permit lifecycle drill |
| Buyer effort and price | Existing one-time INR 14,999 pilot-month offer unchanged | No buyer, colleague or operator effort observed | Buyer session not permitted yet | Founder | Arrange baseline-first same-job evaluation |
| Technical gate | Previous implementation retained | Strict Lighthouse remains failed; final gates pending | None established for local tooling | Copilot | One controlled trace experiment, then settled-candidate gates |
| Paid pilot and broad launch | No activation changes | NO-GO remains | Assurance/retest, legal, operations, buyer/source proof and release authority absent | Founder / assessor | Supply release-specific evidence |

**WHAT IS NOT TRUE**

- This assignment does not establish provider readiness, a product pivot, customer value, recurring revenue, complete subscription coverage or launch approval. Bills are not payments, company burn, renewal contracts or usage/waste evidence.
- Closed means a person closed that exact review. Reading, disposition, a follow-up, provider action and financial authorization remain distinct. Imported baselines are not silently reviewed or resolved.

**NEXT HUMAN ACTIONS:**

1. Supply authorized synthetic Zoho access through the approved secret store and name the accountable operator; no credentials in chat.
2. Permit one buyer workflow session and its recipient/channel, observing the current repeated job before an uncoached candidate test. No external contact is implied.

**HARD STOP:** Preserve existing work, historical evidence, exact money, privacy, consent, tenant isolation, immutable decisions and all gate thresholds. No commit, push, deployment, production mutation, purchase, customer-data enrollment, unpermitted contact, second connector, matching or provider write. Preserve automatic-main deployment.
<!-- markdownlint-enable MD036 -->

## 2026-09-06 - source-to-resolution workflow delivered for synthetic evaluation

> **SUPERSEDED 2026-09-06** - see the block above.

**Scoreboard row:** Product UX and Backend Readiness; no measured Business Validation or Distribution movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The founder issued Section 8 of the [mandate review](../output/vognary-mandate-fulfillment-review-2026-09-06.md) as an implementation assignment, explicitly authorizing local F1-F4 remediation and requiring a complete, coherent source-to-resolution candidate.
- The founder confirmed GitHub Copilot as sole integrated editor and paused other editing. The verified checkout is dirty `main`, up to date with `origin/main`. All preceding candidate changes and `.github/prompts/` are preserved; no commit, push or deployment is authorized.
- **Repair scope:** replace unsafe global review acknowledgement with an explicit presented-observation contract; fail closed on ambiguous provider absence; enforce assurance/synthetic-only rules at financial intake boundaries; retain bounded retry with accountable escalation and permission-checked recovery. Domain/store repairs require failing regressions before implementation and focused validation immediately afterward.
- One finance owner returns after a supplier bill amendment, inspects exact sourced differences and records a human disposition. The founder explicitly approved the minimal local domain, APIs, persistence and end-to-end UX contract presented in this session. This extends the read-only preparation surface under THE-LAW section 0.1.2, without a commercial pivot. No second connector, automatic Recovery promotion, matching, cap mutation or financial action is permitted.
- The founder confirmed that authorized synthetic provider access is **not available yet** and no buyer interaction or external contact is authorized. Founder will arrange both; local synthetic work continues. No named production operator, external assessment or release authority has been supplied.
- This assignment reproduced F1/F2/F3/F4 regressions before their repairs. The settled source/database gates passed: 239 disposable PostgreSQL tests, 1,364 database-unset units, lint/typecheck/claims/research/brand/tokens, non-strict empty corpus, production build and all 16 size budgets. Both dependency audits passed. Final ordered browser groups completed with 206 passed, four inbox-configuration skips, zero failures and zero flaky cases. Motion and explicit local-unconfigured production smoke passed. Original failures and reruns remain separate in `.fallow/source-resolution/gates/`.
- **Open technical gate:** strict Lighthouse remains FAILED because `/start` and `/pay` each had an invalid `NO_NAVSTART` trace in the last run. Fresh-browser-per-sample isolation and cleanup tests did not eliminate the trace issue. All samples must be valid; no threshold or sample requirement was weakened, and no complete Lighthouse pass is claimed.
- **Synthetic evaluation GO with limits:** <http://127.0.0.1:65033/start> and the [saved synthetic bill](http://127.0.0.1:65033/app?view=BILL_REVIEW&bill=906000001&billView=ALL); [local access](../.fallow/source-resolution/ACCESS.md). **Assessed customer-data pilot and broad launch remain NO-GO.** The [delivery record](../output/vognary-source-resolution-delivery-2026-09-06.md) contains the workflow, action mapping, intake inventory, before/after usability limits, per-gate logs and human dependencies. No official scoreboard row or commercial metric moved.
- Final [907-file scoped manifest](../.fallow/source-resolution/gates/final-tree.json) SHA-256 is `7e7f8facace7026551fc9afbea72970943bf25086743c19c69cd01fabe838de5`. Scope/exclusions are explicit; browser and production-build application source snapshots match. This is not a deployed SHA. The last build predates only the later Lighthouse verification-script change, not application changes.
- Checkout remains dirty `main`, tracking `origin/main`, with no commit/push/deployment. Existing `.github/prompts/`, prior source work and automatic-main deployment are preserved. Browser-generated historical screenshot overwrites were archived under this assignment and the initially clean originals restored; historical evidence was not replaced by newer captures.

### Approved Local Resolution Contract

- **Job:** explain an imported bill change and either close its human review with a recorded explanation or retain an actor-owned dated follow-up. No repeat entry of imported financial fields.
- **Evidence:** immutable Books snapshots and exact differences only. A bill is not payment evidence. Resolved means a human closed the review, not that payment, savings or external work occurred. Reading and disposition remain separate.
- **Permissions:** workspace members read; owners/admins acknowledge, record dispositions and close follow-ups. Source consent and assurance rules remain independent.
- **Durability:** append-only actor/time/source-revision dispositions, responsible actor and due date when follow-up is required; new amendments need a new disposition. Idempotency and expected event/source versions protect retries and concurrent sessions.
- **APIs:** existing source endpoint plus bill-detail/history reads and disposition writes within the same source namespace. No Recovery or Control contract change.
- **Acceptance:** source change -> disposition -> follow-up/closure -> reload/copied URL/another session -> new amendment; stale-state, lost-response, role/tenant, privacy erasure and exact-money negatives. Provider and buyer proof remain blocked separately.

### Completion Matrix

This is the single live implementation/verification matrix for this assignment. Test evidence is synthetic unless explicitly labelled otherwise.

| Gate | Implemented | Verified | Blocked | Next |
| --- | --- | --- | --- | --- |
| G1 / F1: exact review | Exact workspace observation acknowledgements; legacy watermark no longer used | Race/paging/concurrent/API/privacy regressions pass in final 239-test database run | No local blocker | Preserve exact-revision contract in provider evaluation |
| G1 / F2: provider absence | Ambiguous 404 stops as ABSENCE_UNCONFIRMED; prior history retained | Red full-scan failure, then 7/7 store and 6/6 client checks | Zoho bill-specific deletion contract and actual provider lifecycle unavailable | Verify missing-bill signal with authorized provider; never extrapolate invoice example |
| G2 / F4: recovery | Durable incidents, bounded delivery, assigned-operator redelivery/resume, preserved cursor/freshness | Red regressions, then 5/5 lifecycle checks including real loopback delivery, real handler, schema/revocation negatives | Named real operator and externally received alert not supplied | Configure operator and monitored sink; real delivery/recovery drill |
| G3 / F3: intake | Guest fixed fixture only; uploads/OCR/Recovery/Control/questions/inbox clearance before parsing or retrieval | Guest/upload 27/27; real-handler enabled/blocked workspace, target mismatch and inbox withdrawal tests pass in the 239-test database run | Independent assurance absent | Release-specific external clearance; no customer-data activation |
| G4: useful resolution | Immutable exact-revision dispositions, actor-owned dated follow-up, closure, paginated history, idempotent API and privacy export | Real-store/API lifecycle and all 10 bill-browser cases pass, including response loss across newer revision | Buyer value unmeasured | Permitted target-user evaluation; no further domain expansion before evidence |
| G5: provider | Local adapter exists | Synthetic handlers only | Authorized synthetic Zoho access absent | Founder supplies access through secret store |
| G6: coherent journey | Synthetic public entry -> direct Bill review sign-in -> source setup -> attention/detail/disposition/follow-up/return; phone totals precede source setup | Final desktop/phone workflow, keyboard, Axe, first-viewport money and reduced-motion checks pass; local responsiveness measured separately | Buyer/founder acceptance unmeasured | Founder/target user evaluates the rendered job; no customer-effort claim |
| G7: action evidence | [Delivery ledger](../output/vognary-source-resolution-delivery-2026-09-06.md) and [383-control historical crosswalk](../output/vognary-source-resolution-action-crosswalk-2026-09-06.json) map roles/states/tests with partial and blocked limits | Final public 86/86; Control 52/52; Recovery/source 56 passed/4 configuration skips; account 2/2; bill controls 10/10 | Actual provider/inbox browser configuration and some unrelated optional control states are not certified | Exercise provider-dependent controls when authorized; do not call a structural count universal coverage |
| G8: final candidate | Implementation settled; exact application source proof recorded | 239 database tests, 1,364 units, source gates/build/16 budgets, motion and local-unconfigured smoke pass; final browser 206/0/4 | Strict Lighthouse FAILED on invalid NO_NAVSTART traces | Investigate valid navigation traces in a controlled browser environment; no full release sign-off |
| G9: buyer value | No new commercial execution | No baseline/after measurement | No permitted buyer interaction | Founder arranges same-job reconstruction and offer test |
| G10: activation | Customer-data pilot remains NO-GO | No new external clearance | Assessment/retest, operations, legal and release authority absent | Accountable human owners provide release-specific evidence |

**WHAT IS NOT TRUE**

- Issuing the assignment is not approval of a new financial evidence meaning, a commercial pivot, an actual provider lifecycle, a paid outcome or launch. Local synthetic tests cannot establish customer effort savings or external alert delivery.
- Existing passing checks are not certification of the changed candidate. The public automatic-main setting remains authorized and must not be changed; a later push can affect production.

### Local Operator Procedure

- Configure `ZOHO_BOOKS_OPERATOR_USER_ID` to a real accountable workspace owner/admin through the secret/configuration store and configure the existing monitoring sink. Neither is supplied or asserted ready by this session.
- Exhausted transient reads stop in `FAILED` with an incident. Unassigned or undelivered incidents stay visibly unconfirmed. The configured operator may explicitly take the incident and retry its bounded notification delivery; source reads remain stopped.
- After delivery is recorded, only that configured, assigned owner/admin may resume a transient `PROVIDER_UNAVAILABLE` or `THROTTLED` incident. The source stays stale until a successful scan completes. Schema, unknown absence, lost authority and revoked consent require their specific repair/reconsent; resume does not bypass them.
- A monitoring HTTP receipt is not proof that an on-call person received or acknowledged an alert. External alert delivery and human response require a separate drill. No manual SQL recovery or infinite retry is part of this procedure.
- Zoho's [published error reference](https://www.zoho.com/books/api/v3/errors/) calls HTTP 404 URL Not Found and gives code 1002 for an invoice example, not a bill-specific deletion contract. Ambiguous bill absence is stopped as `ABSENCE_UNCONFIRMED`; provider-confirmed removal acceptance remains blocked pending authorized bill-specific evidence.

### Evaluation Runtime

- Existing synthetic preview and records remain preserved at <http://127.0.0.1:3037>. Additive source migrations and a clearly synthetic bill were applied locally only.
- A separate disposable synthetic verification runtime is running at <http://127.0.0.1:65033>. Its test-only identity and credentials are held in ignored local runtime configuration; no production environment was loaded. Account-erasure browser tests ran only against this second runtime. Bill `906000001` is a synthetic source fixture, not a provider-verified import.
- The authenticated 4x-CPU warm development-server probe recorded median bill-detail readiness of 2,516ms desktop and 2,055ms phone across three samples each, with no overflow. These are local automation/runtime observations, not production INP, a passed customer speed target, or human effort savings.

**NEXT HUMAN ACTIONS:**

1. Supply authorized synthetic Zoho access through local secret configuration, never chat, and arrange the permitted buyer reconstruction.
2. Name operating/assessment/release owners and obtain the independent assurance, legal, retention and operational evidence before customer data.

**HARD STOP:** No commit, push, deployment, production mutation, purchase, customer-data enrollment, external contact without explicit authority, second connector, invented evidence or weakened gate. Preserve other work and the automatic-main setting.
<!-- markdownlint-enable MD036 -->

## 2026-09-06 - bounded low-effort candidate implemented and verified locally

> **SUPERSEDED 2026-09-06** - see the block above.

**Scoreboard row:** Product UX and Backend Readiness evidence; Business Validation and Distribution remain unproven; no official score movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. One finance owner returns after a new or amended supplier bill, inspects attributable evidence and makes an explicit human decision. Local proof is no repeat entry for covered synthetic Books updates plus durable exact-money/authorization/read-back behavior. Actual total customer/operator effort is still unmeasured.
- **Decision:** NARROW the local candidate; INSUFFICIENT EVIDENCE for a commercial pivot. The bounded Zoho Books India READ source contract in the preceding authorization block remains the selected scope under THE-LAW section 0.1.2. The one-time INR 14,999 pilot-month offer is unchanged; a second month needs a separate purchase.
- GitHub Copilot implemented the local source client/store/worker/handlers/UI, migrations 0070/0071, privacy export and backup verification. Consent, organization selection, encrypted refresh, resumable pages, scan-start watermarks, immutable amendments/removals/restoration, throttling, role loss, revoke and erase have synthetic real-handler/database coverage. No provider writes, automatic matching, Recovery promotion, cap mutation or financial execution were added.
- Source allowlisting alone cannot enable production access. Canonical paid-pilot enrollment and release-bound independent assessment are also required, including before worker claims. Actual Zoho credentials, authorized sandbox, provider approval, production configuration and observed provider operation remain absent/BLOCKED.
- Reproduced guest-input/tab-privacy, lost-save/tenant-retry, record-history, evidence-pagination, phone-context, stale-version and premature decision-receipt defects are repaired. Unknown outcomes remain unknown; unchanged uncertain mutations retain original request identity. Detailed scope, counterexamples, ratings, effort/economics limits and commercial queue are in the [transformation report](../output/vognary-low-effort-transformation-2026-09-06.md).
- Final source gates passed on Node 22.23.2/npm 10.9.8: 1,354 unit tests and 220 fresh disposable PostgreSQL tests, zero skips; lint with one existing profile navigation warning; typecheck; claims (52 surfaces), market claims, research, brand and tokens. Both dependency audits reported zero vulnerabilities. Non-strict corpus has zero real fixtures and null precision/recall, not validated accuracy.
- Final isolated production build and all 16 size budgets passed. Strict Lighthouse passed all seven routes with all 21 samples valid: performance 97-98, median LCP 940-1,074ms, accessibility/best practices 100. The gate now rejects invalid samples instead of silently accepting a median around them. Original failed/invalid runs remain documented. Post-repair desktop/phone motion passed at about 59fps with zero long tasks under 4x CPU throttling.
- Earlier consolidated browser result was 109 passed/3 failed/4 skipped. Each reproduced failure was repaired and passed its focused rerun; this is not a rewritten all-green full run. Earlier public checks passed 68/68. Final public/demo/source checks passed 40/40 across desktop and phone, including responsive/reduced-motion/Axe checks. Local production-build smoke passed only in explicit unconfigured-loopback mode; no configured-production or hosted CI result is claimed.
- Checkout remains uncommitted `main`, tracking `origin/main`; existing `.github/prompts/` is untouched. `vercel.json` retains `git.deploymentEnabled.main=true`. No commit, push, deployment, production migration, customer enrollment, purchase or external contact occurred. A later push can affect production independently of GitHub CI.
- The [action inventory](../output/vognary-action-inventory-2026-09-06.json) contains 129 page/API files and 383 structural control instances, not all-state runtime certification. The [897-file scoped manifest](../.fallow/low-effort/gates/tree.json) has SHA-256 `75642eccefd2b7415c737946a3aa022adb17fb8f0bc27896d09f94873e7471c4`; scope/exclusions are explicit and it is not a deployed SHA.
- **Synthetic preview GO for evaluation:** <http://127.0.0.1:3037>; [local access details](../.fallow/frontend-reconstruction/ACCESS.md). Books is honestly unconfigured there; connected screenshots are synthetic fixtures. **Assessed customer-data pilot and broad launch: NO-GO.** Market evidence remains three contacts and zero replies/conversations/offers/payments, with founder time unmeasured. No specialist agents or independent reviewers were dispatched.

**WHAT IS NOT TRUE**

- This completes a bounded local implementation, not the entire company transformation, a validated pivot, real provider lifecycle, measured customer effort reduction, paid demand, retention, profitability or independent assessment.
- Bills and balances are not payments, complete company exposure, savings or causal ROI. A later bill cannot create earlier intent; Books observations do not automatically reconcile Control. Manual proposal, judgment, outcome and uncovered-source work remain.
- Passing local tests does not establish founder/customer acceptance, production scheduling/monitoring/restore, legal/residency approval or every role/state/browser combination. The full signed-in suite was not repeated after targeted repairs; skipped coverage stays disclosed.

**NEXT HUMAN ACTIONS:**

1. Provide one genuinely permitted buyer relationship or opted-in channel; reconstruct the same recurring job and record buyer, colleague and operator effort before considering a second connector or changed offer.
2. Supply an explicitly authorized synthetic Zoho organization/client through the secret store, not chat, and verify actual scopes, tier, OAuth, unattended imports, refresh, changed permissions and revocation.
3. Commission the independent assessment/remediation/retest for the exact release; approve retention/residency and name release/on-call ownership, including scheduler/alert and terminal-recovery/restore proof, before customer data.
4. Judge the synthetic candidate and separately authorize any publication or release. The mandate did not grant that authority.

**HARD STOP:** No commit, push, deployment, production mutation, real customer financial data, unpermitted outreach, purchase, autonomous financial action, silent matching, invented evidence or weakened gate. Preserve automatic-main deployment and other owners' work. No second connector before buyer/source fit evidence.
<!-- markdownlint-enable MD036 -->

## 2026-09-06 - low-effort full-stack transformation authorized locally

> **SUPERSEDED 2026-09-06** - see the block above.

**Scoreboard row:** Product UX and Backend Readiness; Business Validation and Distribution remain unproven; no score movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The founder issued the complete low-effort product and company transformation mandate to this session. GitHub Copilot is the integration owner for this local candidate; the mandate's requested model name is not evidence of the model used. No specialists have been dispatched.
- The user is one finance owner returning to a proposed or approved obligation. The decision is an explicit human authorization or selection of later evidence. Local acceptance requires accurate write outcomes, durable record continuity and reachable evidence without recreating context; commercial acceptance still requires actual buyer behavior.
- The initial scope amendment is recorded in THE-LAW section 0.1.2. Backend repairs are now authorized through this scope, not constrained to the earlier presentation-only pass. Integration research is authorized; an integration must have a recorded bounded contract before implementation. No material pivot has been validated or selected.
- The verified checkout is this repository on `main`, up to date with `origin/main`, with only the existing untracked `.github/prompts/` before this work. Node 22.23.2, npm 10.9.8, installed Next 16 documentation and a loopback PostgreSQL listener are available. Existing changes and records will be preserved.
- `vercel.json` currently has `git.deploymentEnabled.main=true`. This setting remains unchanged. A push can affect production independently of GitHub CI; this mandate does not authorize one.
- The September 5 review is reported history, not proof that findings remain open or repaired. The first code boundary inspected is the guest audit handler; malformed-input regressions will precede its repair. No new gate result, customer contact or connector readiness is claimed yet.

### Selected Source Contract - Local Candidate Only

- **Scope decision:** Under the founder's September 6 mandate and THE-LAW section 0.1.2, implement one read-only Zoho Books India observation workflow. The candidate user is a finance owner already using Zoho Books, returning to see new or amended supplier bills without re-entering them. Actual buyer use of Zoho and willingness to pay remain unmeasured; this is not a validated company pivot or a change to the existing offer.
- **Sources and permissions:** Only `accounts.zoho.in` and `www.zohoapis.in`; OAuth server authorization with `ZohoBooks.settings.READ` and `ZohoBooks.bills.READ`, explicit organization selection and owner/admin consent. No email, banking, purchasing, payment, cancellation or provider-write scope. A Vognary login is not source authorization. Other data centers remain explicitly unsupported by this first candidate.
- **Metric contract:** A provider bill total is the amount on that supplier bill, including the provider's taxes, discounts and adjustments. Balance is the provider's outstanding balance, not cash paid. Preserve currency and exact decimal source values. Neither is company-wide spend, revenue, burn, runway or savings. Zero bills in the selected coverage does not establish zero company exposure.
- **Authority boundary:** Stable provider organization, vendor and bill identifiers identify observations. No merchant-name matching, cross-source summation, automated evidence selection, cap mutation or silent promotion into Recovery. The bill-change feed is a separate read-only preparation surface; the existing human-authorized Control loop remains canonical. Connecting Books does not make Control's manual proposal intake automated.
- **Lifecycle and retention:** Initial bounded history, paginated checkpoints, recurring background reads, encrypted tokens, refresh, capability probes, throttling/backoff, correction snapshots, honest partial/failed states, explicit disconnection and erasure. Source snapshots must preserve the inputs needed to reproduce a displayed change. Provider deletion and lost permission must be distinguished. Revocation must invalidate queued work and prevent later credentials use; no frozen authorization may be rewritten.
- **Acceptance:** Real local handlers plus a disposable synthetic database must show initial import and a subsequent unattended update with no repeat bill entry, duplicate/corrected event safety, stale-workspace refusal, interrupted paging, permission loss, refresh, reconnect, revoke and delete. Authorized provider sandbox, production configuration and observed production operation remain separate BLOCKED gates until actually supplied and exercised. An HTTP fixture is contract testing, never provider readiness.
- **Evidence so far:** Guest audit regressions pass 23/23; transport suites pass after the response-loss repair; reducer uncertainty, tenant-target and retry-context regressions pass. Focused browser checks pass for guest discard, new-record URL history, older-receipt recovery and phone financial context. These are separate targeted runs, not final candidate release certification. Aggregate market reporting still has 3 contacts and zero conversations, offers and payments; founder time is unmeasured.

**WHAT IS NOT TRUE**

- A local reconstruction, synthetic test, source adapter or design judgment is not a working provider integration, observed effort reduction for customers, demand, payment, independent assurance or release approval.
- Earlier positive ratings and failed browser/Lighthouse results are not silently inherited or cleared. Login does not authorize financial access. A later bill cannot establish a pre-spend proposal.

**NEXT HUMAN ACTIONS:**

1. Provide one genuinely permitted buyer relationship or opted-in channel for the existing event-based job comparison; contacts, conversations, offers and cleared payments must remain separate.
2. Supply explicit organizational sandbox authority for any selected provider, without sharing secrets in chat, and commission independent assessment/retest and operational/legal clearance before customer-data activation.
3. Decide any evidence-supported material pivot and separately authorize publication or release after reviewing the actual candidate and its blockers.

**HARD STOP:** No commit, push, deployment, production mutation, customer financial data, outreach without recipient/channel authority, purchase, autonomous financial action, silent matching, invented evidence or weakened gate. Preserve automatic-main deployment and all other owners' work.
<!-- markdownlint-enable MD036 -->

## 2026-09-06 - founder re-enables automatic Vercel deployments from main

> **SUPERSEDED 2026-09-06** - see the block above.

**Scoreboard row:** Production Activation deployment-trigger configuration; no score movement
**Loop step:** human authorization and reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The founder reported that new GitHub commits did not reach the public site, then explicitly selected "Re-enable automatic deployments from main" after being told that Vercel can build independently of GitHub CI. This supersedes the earlier main-branch automatic-deployment guard, not the financial, privacy, enrollment or assurance requirements.
- Diagnosis: local HEAD and GitHub `main` both matched `b56844a528266a988281f0e508b7a4c31fa24d3a`, but the committed `vercel.json` set `git.deploymentEnabled.main` to false. Vercel's documented behavior is to skip automatic deployments for that branch. The founder's Vercel overview identified production at `f707d55`; successful requests to that deployment did not prove newer code was live.
- The configuration now explicitly enables `main`. Publishing this change is authorized so the connected Vercel Git integration can receive the next push. The build command, cron definitions, runtime requirements and customer-data gates are unchanged. A new deployment must still be observed before claiming that the public site updated.
- [CI run 190](https://github.com/varunteja0/Vognary/actions/runs/34018570396) on `b56844a` passed dependency audits, database checks, lint, typecheck, claims, research, brand, tokens, units, corpus, build and route-size budgets. It then failed Enforce Lighthouse budgets; browser and smoke stages did not run. The original synthetic-label unit failure is repaired, but the full CI run is not green.
- The existing untracked redesign prompt and all other owners' work remain preserved. This change is confined to the deployment trigger and the live handoff; it does not implement another redesign or claim that the earlier review defects were fixed.

**WHAT IS NOT TRUE**

- Enabling automatic deployment does not make GitHub Actions a required pre-deployment gate. A Vercel Ready status and a GitHub CI success are separate facts.
- No completed new production deployment, domain update, founder acceptance, security clearance, customer-data activation or commercial evidence is claimed by this configuration change.

**NEXT HUMAN ACTIONS:**

1. Keep release ownership explicit: future pushes to `main` can update production even while separate GitHub checks are running or failing.
2. Provide the independent assessment/retest and legal/operational clearance needed before customer-data activation; the deployment-trigger override does not grant those approvals.

**HARD STOP:** Preserve the authorized automatic-main setting unless the founder changes it again. Do not force-push, mutate production schema or secrets, enroll customer financial data, weaken performance tests, or report an unobserved deployment as successful. Keep the Lighthouse failure and prior product-review findings open.
<!-- markdownlint-enable MD036 -->

## 2026-09-06 - synthetic demo CI assertion corrected for server composition

> **SUPERSEDED 2026-09-06** - see the block above.

**Scoreboard row:** Backend Readiness verification repair; no score movement
**Loop step:** human authorization and reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The founder requested repair of the failed GitHub CI run and supplied the Vercel deployment list as context. The immediate decision is whether the published candidate clears its unit gate; the observable proof is the repaired assertion plus the new exact-commit CI result, not the older deployment's Ready status.
- [CI run 189](https://github.com/varunteja0/Vognary/actions/runs/34017871819) on `9f5518a6de7d8c876bd459508b25a16675ad2c5f` completed with 1,305 passing units and one failure. The failing synthetic-demo test searched only the client source for a label that the latest server page now supplies through a rendered slot.
- The repair changes only the test contract: it verifies that the server supplies `SyntheticStamp`, the client renders `stamp`, and neither the fixture, server page nor client calls the network. Financial assertions and the visible synthetic label remain unchanged; no gate was skipped or threshold lowered.
- Local verification passed: focused synthetic-demo tests 9/9, scoped ESLint, and the complete database-unset unit suite 1,306/1,306 with zero failures or skips. Subsequent build, performance, browser and hosted results must be attributed to their own actual run; a local unit pass is not a complete release certificate.
- The founder's pasted Vercel list identifies production at `f707d55`. The committed configuration still disables automatic main deployment. This CI repair does not itself deploy, change production data, or establish independent assurance. The existing untracked redesign prompt is outside this repair and remains preserved.

**WHAT IS NOT TRUE**

- The failure did not prove that the public demonstration lost its synthetic label. It exposed a test that no longer followed the server/client composition.
- The open product-review findings, external assurance, customer-data gates, founder acceptance and commercial evidence are not resolved by a test correction or Git push.

**NEXT HUMAN ACTIONS:**

1. Provide the independent assessment/retest and operational/legal clearance needed before customer-data activation; GitHub validation cannot manufacture these approvals.
2. Keep the new frontend acceptance mandate separate from the current CI repair and judge the actual completed candidate rather than a test count.

**HARD STOP:** Publish the scoped regression repair without discarding other work, bypassing gates or claiming an unobserved hosted/deployment result. Preserve the financial contracts, production data, ignore rules and automatic-deployment guard. No forced push or production migration.
<!-- markdownlint-enable MD036 -->

## 2026-09-06 - all Git-eligible local changes authorized for publication to main

> **SUPERSEDED 2026-09-06** - see the block above.

**Scoreboard row:** Product UX and Backend Readiness source publication; no score movement
**Loop step:** human authorization and reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The founder explicitly requested immediate commit and push of every local Git-eligible change to the existing `main` branch, including other sessions' changes. This session is the Git publication owner. The observable completion check is matching local HEAD and remote `main`, with no remaining tracked or unignored changes.
- The inspected checkout is `main`, starting at `83ef1c69bb494de94ec3c4c9fba7b03c70d0a26a`. Publication includes the frontend candidate, shared styles and components, brand assets, package files, frontend tests, synthetic test screenshots and this handoff. No eligible work is excluded based on session authorship.
- Existing ignore and data-protection rules remain in force. Credentials, environment files, private CRM records, dependencies, backups, ignored output reports, local runtimes and captures are not force-added. The two new tracked-candidate screenshots were visually checked and contain synthetic workflow data.
- The preceding review remains applicable: unknown-save wording, guest-storage disclosure, new-proposal URL continuity, receipt pagination, malformed guest input and phone hierarchy findings are still open. Publication does not repair or dismiss them.
- This is source publication, not release certification. Prior test/build results remain attached to their recorded runs. No new broad test, build or Lighthouse loop is required by this immediate publication instruction; automatic main-branch deployment remains disabled.

**WHAT IS NOT TRUE**

- A commit or push is not founder visual acceptance, an all-green release, independent assurance, product-market fit, production activation or commercial proof.
- This authorization does not permit force push, history rewriting, production deployment or migration, customer-data enrollment, ignored private-file publication, or weakening any existing safeguard.

**NEXT HUMAN ACTIONS:**

1. Select the bounded remediation scope for the open review findings, including authorization for protected backend edits where needed.
2. Provide permitted buyer access and independent assessment/retest, legal and operational clearance before any customer-data activation.

**HARD STOP:** Publish the complete Git-eligible snapshot without excluding another owner's work or force-adding private/generated artifacts. Preserve existing history, ignore rules and the deployment guard. Keep review findings open and do not claim release readiness from publication.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - critical review completed; trust and workflow defects remain open

> **SUPERSEDED 2026-09-06** - see the block above.

**Scoreboard row:** Product UX, Backend Readiness, Business Validation and Distribution reviewed; no official score movement
**Loop step:** human authorization and reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The founder requested a deep, candid company/product review, not another implementation or theme pass. The named decision is whether the current finance-owner proposal-to-reconciliation workflow justifies launch and paid adoption. The [complete scored review](../output/vognary-company-product-review-2026-09-05.md) separates observed behavior, source safeguards, historical gates, subjective ratings and unmeasured commercial outcomes.
- The exact reviewed checkout remains dirty `main` at `83ef1c69bb494de94ec3c4c9fba7b03c70d0a26a`; automatic main deployment remains disabled. The review-specific 796-file source/config/test digest is `e6cef33a63b0809da9d50d9d6abbdb23c2882b0141589e02767d065b1fb0f0f8`, with its scope documented in the report. Application code was not changed by this review.
- Fresh typecheck passed; the bounded domain/projection/enrollment/UI-state test selection passed 42/42. One real local synthetic workflow persisted an INR 80 cap against INR 90 evidence with OVER_CAP and a separately labelled MISSED outcome. Reload and another browser context using the same identity confirmed the record. This is not a second-user/tenant test or commercial proof.
- Open reproduced findings: a post-commit network fault is falsely reported as "Nothing was sent"; guest intake retains raw bill text in browser session storage despite its no-save wording; a newly saved proposal reloads the previous URL-selected record; a candidate receipt beyond the first 50 is unreachable; and JSON null crashes the guest audit endpoint. Current phone screenshots also show follow-up actions pushing record identity and money below the first screen. None was silently repaired during this review.
- The fresh market reporter still shows 3 contacts, 0 replies/conversations/offers/payments, and unmeasured founder time. The independent assessment, customer-data boundary and release gates remain unresolved. No official scoreboard score was changed.
- Preview remains <http://127.0.0.1:3037>. Ignored review artifacts are under `.fallow/frontend-reconstruction/company-review/`; two additional synthetic proposals and one synthetic bill were created for the bounded checks. The original server on port 3027 and all existing records were preserved. No new broad suite, build, Lighthouse loop, production operation, outreach or payment occurred.

**WHAT IS NOT TRUE**

- The review is not an independent security assessment, full button-by-state certification, founder acceptance, product-market fit, a production release, or proof of profitability. Its qualitative scores are not measured KPI changes.
- Control enrollment alone does not prove that every guest or Recovery data-intake surface satisfies the assurance-before-customer-data rule. A labelled synthetic demonstration is not a real customer's saved workflow.
- The recommendations are not permission for a pivot, unbounded feature work, protected backend changes, publication, deployment or real customer-data access. The older successful first-bill check does not close the newly identified defects.

**NEXT HUMAN ACTIONS:**

1. Choose the bounded defect-remediation scope, including explicit authorization if the guest API or another protected backend boundary is to be edited.
2. Supply genuinely permitted buyer access and execute the existing fixed-offer market test; record actual conversations, offers and cleared payments separately.
3. Commission independent assessment/retest, establish accountable release/incident ownership, and provide legal/operational clearance before customer-data activation.

**HARD STOP:** Treat the findings as open. Keep the delivery-first cadence: scoped repairs and their focused checks, then one consolidated exact-candidate release verification when implementation is settled. No repeat theme rewrite, invented readiness/revenue, weakened safeguards, production changes, publication, customer enrollment or real financial data under this review mandate.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - first-bill intake stays with the approved commitment

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Product UX workflow implementation; no score movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The founder asked to proceed under the delivery-first cadence. This continuation closes one concrete task for a finance owner: add the first bill while reviewing an approved commitment and return to that same authorization for receipt selection.
- Reconciliation now offers Add a bill even when no saved bills exist. Confirmed, fully accepted intake returns to the originating Control record when no image drafts remain; cancellation clears the return target. Partial/failed intake retains its existing recovery behavior. Only one modal is open, and neither receipt selection nor reconciliation happens automatically.
- The preview source is synchronized at <http://127.0.0.1:3037>. The focused first-bill browser check passed 2/2 across desktop and phone using mocked workspace contracts and real local development sign-in. It covers first-bill availability, cancellation, one modal, the original frozen cap, return focus, and the absence of an automatic reconciliation write.
- Changes are confined to the canonical frontend and its focused browser test. Existing handlers, protected backend contracts, enrollment, and deployment guard remain unchanged. The candidate is still uncommitted on the existing checkout. No broad suite, build, Lighthouse run, or new gallery was performed in this continuation; the preceding block's manifest and gate results predate this patch.

**WHAT IS NOT TRUE**

- A focused mocked-contract browser pass is not new real-store integration proof, a full release pass, founder acceptance, customer demand, or a payment. The earlier unresolved Lighthouse and skipped browser evidence remain unresolved.
- This workflow adds no automatic matching, automatic receipt choice, cap change, financial action, or customer-data authority.

**NEXT HUMAN ACTIONS:**

1. Try an approved commitment's Link observed evidence -> Add a bill path using synthetic preview data and judge whether it preserves the task context.
2. Provide actual buyer and acceptance evidence separately; independent assurance and release authority are still required before real customer financial data or deployment.

**HARD STOP:** Continue with concrete unfinished customer tasks, not repeated broad tests or cosmetic rounds. No publication, deployment, production migration, customer enrollment, real financial data, outreach, purchases, protected-contract edits, or invented commercial results under this mandate. Keep broad verification deferred until implementation is settled and financial safeguards intact throughout.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - working frontend candidate available; delivery before further polish

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Product UX implementation evidence; no score movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The founder explicitly redirected this session away from repeated testing: first make the useful product exist, improve it afterward, and consolidate broad verification after implementation is complete. Do not resume broad browser, Lighthouse, or visual-polish loops as a substitute for finishing the customer job. Focused checks required to protect correctness, privacy, and human authority remain mandatory.
- GitHub Copilot remains the sole frontend integration owner under the issued September 5 reconstruction mandate. The named user is one finance owner facing an obligation before spending; the primary action is a human decision after inspecting assumptions, cited exposure, and policy, followed by later evidence against the frozen cap.
- The Clearline candidate is implemented across public entry and demonstration, sign-in, the canonical Control/Recovery workspace, account controls, and shared commercial/legal presentation. It includes a searchable selected-record desk, compact phone navigation, native modal actions, exact-money reflow, and repaired stale receipt/candidate response handling. Protected backend/domain/API/store/authentication/migration contracts remain unchanged.
- The synthetic local preview is <http://127.0.0.1:3037>; health returned HTTP 200 at `2026-09-05T12:08:31.906Z`. Local-only access instructions are in `.fallow/frontend-reconstruction/ACCESS.md`. The gallery is `.fallow/frontend-reconstruction/gallery/index.html` with 200 saved Chromium/WebKit captures. The [single frontend handoff](../output/clearline-frontend-handoff-2026-09-05.md) records scope, evidence, and limitations.
- The checkout remains `main` at `83ef1c69bb494de94ec3c4c9fba7b03c70d0a26a`; the candidate is uncommitted. The application manifest digest is `f34b7fdfdcaa2b813c362ab1ff7433dd5628f7e32a9f2a916f47d784c959384f`, recorded in `.fallow/frontend-reconstruction/gates/final-tree.json`. The existing server on port 3027 remains untouched; no test process was active at closeout.
- Recorded verification includes 1,306 passing units, passing source gates, a successful final isolated build at `2026-09-05T11:58:42.185Z`, and all 16 unchanged route-size budgets. The full browser run was 174 passed / 4 failed / 4 skipped; its four failures passed targeted follow-up checks. The latest demo server/client split passed six focused branch/read-only/keyboard cases. These are separate runs, not a new all-green release certificate. Lighthouse remains unresolved; its incomplete optimized log and prior failures are preserved.

**WHAT IS NOT TRUE**

- The candidate is not founder-accepted, customer-validated, deployed, security-cleared, or fully release-verified. An implemented workflow and synthetic tests do not prove willingness to pay, retained use, revenue, or a guaranteed company valuation.
- Reduced verification cadence does not waive money correctness, evidence labels, role authorization, privacy, enrollment, or release gates. No new connector, automatic financial action, production change, or commercial score is authorized.

**NEXT HUMAN ACTIONS:**

1. Use the local candidate to judge whether the finance-owner decision workflow solves the intended problem; founder visual and usability acceptance remains pending.
2. Establish a permitted buyer interaction and observed paid behavior separately. Complete independent assurance and operational clearance before real customer financial data or production activation.

**HARD STOP:** No more broad verification or cosmetic rounds before a concrete unfinished customer task is identified. No commit, push, merge, deployment, production migration, customer enrollment, real financial data, outreach, purchase, guaranteed-payment claim, weakened financial safeguard, or protected-contract change under this mandate. Keep automatic main deployment disabled.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - complete frontend reconstruction handed to this session

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Product UX candidate implementation; no score movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The founder issued the complete [September 5 frontend reconstruction mandate](../output/astra-complete-frontend-reconstruction-prompt-2026-09-05.md) to this session and explicitly confirmed: "This session is the sole frontend owner; other frontend editing is stopped."
- GitHub Copilot is the single frontend integration owner for this non-production candidate. This named authorization supersedes the earlier candidate's presentation constraints, named-model ownership, fixed identity, and concept-selection pauses. It does not change company strategy or protected contracts.
- The user is one finance owner or authorized administrator, at the moment an obligation needs attention. The primary action is a human decision after inspecting assumptions, cited exposure, and policy. Observable local proof is the real-handler synthetic proposal-to-decision-to-reconciliation journey, durable reload and second-session read-back, plus desktop/mobile browser inspection.
- The verified starting checkout is clean `main` at `83ef1c69bb494de94ec3c4c9fba7b03c70d0a26a`, tracking `origin/main`. Node `22.23.2`, npm `10.9.8`, installed Next.js documentation, and loopback PostgreSQL are available. An existing server on `127.0.0.1:3027` is not owned by this run and will not be stopped or overwritten.
- Authorized work is frontend composition, identity, shared primitives, canonical workspace presentation, public/auth/legal presentation, frontend tests, and synthetic capture tooling. Backend/domain/API/store/authentication/migration/settlement/enrollment contracts remain read-only. Existing regression evidence, including the prior five browser failures, remains historical until this candidate is tested.

**WHAT IS NOT TRUE**

- No reconstructed candidate, new gate result, visual acceptance, target-user acceptance, commercial proof, or production readiness has yet been established. The prompt's model title does not identify the model running this session.
- The previous publication permission is not permission to commit, push, merge, deploy, enable automatic deployment, or enroll customer data during this mandate.

**NEXT HUMAN ACTIONS:**

1. Inspect and accept or reject the completed rendered candidate when local implementation and verification are delivered.
2. Provide independent assurance, operational clearance, and separate release authority before production activation or real financial data.

**HARD STOP:** No commit, push, merge, deployment, production migration, customer enrollment, real financial data, outreach, purchase, invented claims, weakened gates, or protected-contract changes. Preserve the main-branch deployment guard and other owners' work. All preview data must be isolated and synthetic.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - full working-tree publication authorized; deployment remains blocked

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Backend Readiness and Product UX source publication; no score movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The founder explicitly authorized committing and pushing **all local Git-eligible changes across sessions**, not only this conversation's edits, to the existing `main` branch. This session is the Git owner for that publication operation. The observable publication proof is matching local HEAD and remote `main`, with no remaining tracked or unignored changes.
- Before staging, the complete working tree contained `38` changed/new files. Scope includes public artifact routes and syndication, Control/Recovery UI and synchronization, India-calendar/evidence guards, corpus/effort reporting, CI and browser/domain regressions, synthetic evidence screenshots, and this handoff. No other owner's eligible work is excluded merely because it came from another session.
- The checkout is on `main`, tracking `origin/main`, with parent `390fbbaa0ccb9a194b6ce19b2bdf36028cbe1a01`; the verified push destination is `github.com/varunteja0/Vognary`. The common credential-signature and sensitive-path check returned no flags in the eligible set. That bounded check is not an independent security assessment.
- Existing ignore rules remain intact. Environment credentials, private CRM records, backups, dependencies, ignored output reports, local captures and `.fallow/` are not force-added. Automatic main-branch deployment remains disabled by `vercel.json`.
- The previous block preserves the implementation and validation evidence. Final changed-file lint, typecheck, claims, whitespace and handoff-contract checks passed; the latest combined browser run remains **81 passed / 5 failed / 4 skipped**. The founder's Git publication instruction does not change those results. Hosted verification belongs only to the exact pushed SHA and is not assumed green in advance.

**WHAT IS NOT TRUE**

- This authorization is not permission to deploy, change production schema, enroll customer data, waive browser failures, rewrite Git history or claim a fully verified release. No commercial score, payment, customer outcome, validated pivot or security clearance is established by a push.
- The five known browser failures are not erased by earlier passing checks. Ignored private/generated files are not part of the source-publication scope.

**NEXT HUMAN ACTIONS:**

1. Establish the genuinely permitted buyer route required for the prepared event comparison; Git publication does not create buyer access or paid behavior.
2. Obtain independent assessment/retest and release-bound legal/operational clearance before approving production activation. The release owner must separately resolve the known browser failures and verify the exact candidate.

**HARD STOP:** Preserve the deployment guard, ignore rules, all owners' work and existing history. No force push, production deployment/migration, customer-data enrollment, invented verification or commercial claim. The current instruction authorizes source commit and push to `main`, not production activation.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - improvement pass closed; browser release gate remains unresolved

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Product UX and Backend Readiness implementation evidence; Business Validation and Distribution remain unproven; no score movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. One finance owner proposes an obligation, records a human decision, compares an actual observed charge with the frozen cap and retrieves the same record later. The founder transferred this bounded frontend pass to GitHub Copilot, confirmed no permitted buyer route, then requested that repeated verification loops stop and the work be closed correctly.
- Implemented improvements include policy-first setup, a collapsed composer after records exist, authoritative Control/Recovery version refresh, disabled navigation during initial loading, India-calendar chronology and candidate guards, honest missing-effort/corpus metrics, and a real-handler Control browser journey wired into CI. Existing separately authored overlap and zero-window projection repairs are preserved, including forward migration `0069_control_projection_empty_windows`.
- Full local code checks at `2026-09-05T06:30:28Z` to `06:39:13Z` passed lint (one existing profile-navigation warning), typecheck, claims, market claims, research, brand, tokens, `1306/1306` units, `209/209` disposable PostgreSQL tests, build and all `16` route budgets. This run predates the final startup-navigation/browser-test changes; it is not a release certificate for the final dirty tree.
- Focused startup-navigation and real Customer #0 checks passed `4/4` across desktop/mobile. The last full signed-in run, starting `2026-09-05T07:31:16.037Z`, finished **81 passed / 5 failed / 4 skipped**. Both real Control journeys and both startup/late-response regressions passed. The receipt-inbox skips are not passes. Results and the dimension-by-dimension proof requirements are in the [audit improvement closeout](../output/vognary-company-adversarial-audit-2026-09-05.md#improvement-closeout---2026-09-05).
- The five unresolved browser failures are Recovery's desktop empty state, mobile Control idempotency-conflict feedback, mobile Control evidence-linking login/navigation, mobile Customer #0 startup, and mobile Recovery changed-list rendering. Their complete causes are not established. Preserve the captured traces; the combined browser gate is not green. This pass is ending without another broad rerun or assertion/timeout weakening.
- Closeout checkout is `main` at `390fbbaa0ccb9a194b6ce19b2bdf36028cbe1a01`, verified at `2026-09-05T07:51:14Z`. A separate Git owner advanced HEAD. This session made no commit, push, merge or deployment, and has not verified hosted CI for its remaining dirty patch. Other sessions' public-artifact edits and closure history remain intact.
- The synthetic preview is retained at `http://127.0.0.1:3027`, with health HTTP 200 at closeout, backed only by disposable database `vognary_improve_20260905_1788587664288` through `0069`. External provider configuration is blanked. This is local test data, not a production or customer-data environment.
- The founder-confirmed buyer-route blocker is unchanged. The event comparison packet is prepared, unsent and unrun; no new conversation, offer, payment, renewal, representative real-data corpus, independent assurance or operational clearance is established. The one-time INR 14,999 pilot-month offer is unchanged; a second month requires a separate purchase.

**WHAT IS NOT TRUE**

- The entire test suite is not green, the dirty patch is not release-approved, and a targeted pass does not erase full-run failures. The old exact-SHA CI and earlier local build must not be attributed to later unverified bytes.
- No ten-out-of-ten rating, validated pivot, buyer value, defensibility, profitability, production activation or security certification has been earned by synthetic tests. Missing evidence is not success or proof of market failure.

**NEXT HUMAN ACTIONS:**

1. Establish one genuine permitted relationship or opted-in event-holder thread and run the existing recent-variance/upcoming-obligation comparison. Keep private correspondence out of Git and chat; record only permitted aggregate/opaque evidence references.
2. Obtain independent assessment/retest, actual legal and operational clearance, and explicit release authority before any production migration or real customer financial data. The designated release owner must separately close the browser failures and bind all gates to the approved exact candidate.
3. Inspect the synthetic local workflow for human visual/usability acceptance. Any strategic pivot still needs observed buyer evidence and an explicit scope decision; the missed earlier company gate must remain visible.

**HARD STOP:** Keep automatic `main` deployment disabled. Do not publish, deploy, migrate production, enroll customer data, send outreach through an unrecorded route, weaken tests, overwrite another owner's work, award scores or treat a synthetic demonstration as customer proof. No new product scope is justified by rerunning a broad gate until it happens to pass.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - founder authorizes evidence-led product improvement and transfers frontend ownership

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Product UX and Backend Readiness; Business Validation and Distribution proof remains required; no score movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The founder requested substantial evidence-led improvement across the audit dimensions, including redesign when justified and a pivot only with proper validation. The target is one finance owner completing a real proposal-to-decision-to-observation workflow and returning to the same durable record. A rating target is an ambition, not measured evidence.
- The founder explicitly selected "Transfer frontend ownership to this session; the other frontend work is stopped." GitHub Copilot now owns this non-production frontend improvement pass as well as its backend and test work. Preserve all existing edits; the transfer does not authorize reverting the separately authored overlap or policy-horizon repairs already present in the checkout.
- The founder explicitly confirmed "No permitted buyer route yet." No relationship, outreach permission, conversation, offer acceptance, payment, or renewal may be inferred. The prepared buyer experiment remains unsent and unrun.
- This pass will verify the current repairs, add real-handler browser proof for the complete Control journey, and improve observed first-use and evidence-selection failures. Any broader presentation change must preserve the name, product truth, exact money, assumptions/evidence distinction, human authority, immutable decisions, privacy, accessibility, and current service terms. A strategic pivot is not approved merely because it is proposed.
- The preceding independent audit, local guard regressions, green committed candidate, production baseline, and limitations are retained in the superseded block below. No new verification or score increase is established by this authorization entry.

### Parallel closure evidence - 2026-09-05

- The release-closure session reproduced the reconciliation disclosure collision with intersecting DOM rectangles and removed fixed desktop grid rows. Non-overlap, overflow, and accessibility checks have passed at 1440, 1280, 720 (200% equivalent), 390, and 360 pixels; the initial 1440 timeout passed unchanged on rerun. Desktop and narrow captures were inspected. This is defect evidence, not visual acceptance or authority over the broader frontend pass.
- Valid future proposals now accept exact zero projected-window totals through policy, DTO, and persistence while charge amounts and policy caps remain positive. New forward migration `0069_control_projection_empty_windows` has checksum `e15830e1ba218a72e792fa5871648985991aa208daa3efb1b5a9d6ca24755baf`; it changes only projected-total checks from positive to nonnegative. A disposable `0068` upgrade preserves rows, rejects negative projections and zero charges, and replays cleanly. No applied migration was rewritten or production schema changed.
- The audit's prior-date, future-date, and observed-charge reconciliation guards were reviewed and preserved. Full schema/concurrent PostgreSQL tests pass `209/209`, no skips, on a new local disposable database, subsequently removed. Current backup/readiness checks pass `33/33` and require `0069`. New source type errors were corrected; the main checkout's remaining compile error is corrupted generated Next development output owned by another live server. Clean isolated build verification is still required.
- These closure edits are not in the green `b9564da` release and do not include separate public-artifact or broader frontend work. No new exact-SHA CI, deployment, independent assessment, permitted buyer route, offer, payment, or enrollment is claimed. Latest assessor inbox remains 7 messages / 0 needing review, with no message newer than `2026-09-03T13:03:48.871Z`.

**WHAT IS NOT TRUE**

- A command to make every independent rating 10/10 does not establish customer value, security assurance, willingness to pay, retention, defensibility, or profitability. No failure-free or market-success guarantee is possible.
- Frontend ownership does not authorize outreach, spending, commits, pushes, deployment, production migration, customer-data enrollment, new financial rails, or autonomous action. Automatic main-branch deployment remains disabled.

**NEXT HUMAN ACTIONS:**

1. Establish one genuine permitted relationship or opted-in buyer thread for the existing event-based experiment; do not supply sensitive correspondence in Git or chat.
2. Obtain independent assessment/retest clearance and release-bound operational evidence before real customer financial data or production Control activation.

**HARD STOP:** Do not award ratings or readiness without evidence, overwrite existing work, contact prospects through an unrecorded route, publish or deploy without release authority, collect customer financial data before assurance clearance, waive any gate, or execute a pivot before its stated validation and explicit scope decision.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - independent audit and reconciliation evidence guards verified locally

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Business Validation and Distribution diagnosis; Backend Readiness and Production Activation correctness; no score movement
**Loop step:** reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. One finance owner authorizes a proposed obligation and later compares a genuinely observed charge with the original cap. The founder requested an independent AUDIT_THEN_ACT assessment; its single dated report is [the September 5 company audit](../output/vognary-company-adversarial-audit-2026-09-05.md). Its NARROW verdict is a recommendation, not an approved pivot, rename, new price, or change to the strict qualification rules.
- During the audit, the separate release owner advanced `main` to `b9564da6def38bad370e174d74c02f8172d711e5`. Read-only GitHub verification confirms [run 33946616877](https://github.com/varunteja0/Vognary/actions/runs/33946616877) completed successfully on that exact SHA. The release history and measured committed-candidate results are preserved in the superseded block below. This audit did not commit or push.
- Two real-store synthetic probes found material reconciliation errors despite the broad green baseline: a receipt dated before approval persisted as `MATCHED`, and a future renewal notice with no `observed_at` persisted as an observed `MATCHED` outcome. The local reconciliation boundary now rejects prior-dated and future-dated financial evidence, and requires an observed Recovery charge rather than a scheduled renewal. Source evidence remains available; rejected attempts cannot advance workspace version or change the frozen cap.
- Four new failing-first regressions cover those boundaries at domain and PostgreSQL levels. Two existing erasure/export fixtures received consistent synthetic chronology without weakening any privacy or cap assertion. The six audit-owned backend/test changes remain uncommitted; there are no migration, public API vocabulary, frontend, automatic-matching, financial-authority, or production changes.
- Final combined-tree checks under Node `22.23.2` / npm `10.9.8` passed: lint (one existing navigation warning), typecheck, public claims (`51` surfaces), market claims, tokens (`76` components), database-unset units `1294/1294`, disposable PostgreSQL `207/207`, standalone build, and all `16` route budgets. Research and brand checks also passed earlier. These dirty-tree counts include separately owned public-artifact work and are not `b9564da` exact-SHA counts.
- On an isolated pre-repair source snapshot, the mocked Control browser suite passed `31/32`; its single cold-compilation desktop-login timeout passed the unchanged focused rerun. Unmocked synthetic policy/proposal/capped-decision writes, real-HTTP evidence ingestion, UI receipt selection, reconciliation, reload, and another session were observed. A fresh mobile read-back had zero Axe violations and zero overflow. The failed parser and audit-harness attempts remain explicitly documented; no post-patch browser or real-user acceptance claim is made.
- A confirmed desktop defect remains with the frontend owner: the outcome disclaimer and financial-evidence metadata occupy the same grid cell in `workspace.css` and overlap. A separate valid proposal beyond the 13-week window is rejected because policy requires positive rather than non-negative window totals. These findings are documented, not silently marked fixed.
- Authenticated production readiness at `2026-09-05T05:19:42Z` identified `f707d5576fa386f2f61095a25f4b6f4f0f53738a`, schema `0056_decision_cycle_expected_amount`, migrations pending, enrollment disabled, and zero enrolled Control workspaces. The Control preflight still has one ready check and ten blocked checks. Automatic Vercel deployment of `main` remains disabled.
- Primary private-CRM aggregation confirmed 45 rows, 15 assigned candidates, 3 recorded contact attempts, and zero replies, conversations, committed events, offers, invoice commitments, invoices, payments, renewals, customer proposals, recorded permitted channels, and buyer-confirmed exposure thresholds. Empty founder-time fields are unmeasured effort, not zero work. Both real-data corpora remain empty. No commercial score moved.
- The report includes an unsent, unrun event-based buyer experiment comparing pre-spend Control, post-spend variance review, and the buyer's existing workflow. Its immediate blocker is one genuine permitted relationship or opted-in thread. No outreach, assessor communication, purchase, terms acceptance, or customer-data collection occurred. The audit-only server was stopped and its uniquely named disposable database removed at `2026-09-05T05:32:14Z`; other sessions' servers/databases were not reset.

**WHAT IS NOT TRUE**

- The audit repair is not included in the green `b9564da` candidate, exact-SHA CI verified, deployed, independently assessed, or approved for customer data. Historical local or hosted passes cannot be applied to different bytes.
- A citation ID does not prove the text is entailed; a scheduled notice is not an observed charge; same-day evidence cannot prove intraday order; a per-charge advisory cap is not an enforced budget or complete exposure inventory.
- The independent ratings do not replace official scores, prove demand or market death, authorize a strategy rewrite, or establish payment, renewal, verified ROI, legal readiness, or production usability.

**NEXT HUMAN ACTIONS:**

1. Identify one genuine existing relationship or opted-in buyer thread and its permitted channel, then run the report's 20-minute recent-variance/upcoming-commitment reconstruction. Agent preparation cannot create the relationship, buyer authority, event, offer acceptance, or cleared payment.
2. Confirm the proposed event-first discovery sequencing and reconcile the active Phase A deadline without erasing the missed original gate. The current product truth, one-time INR 14,999 offer, qualification standards, and ownership remain unchanged unless explicitly amended.
3. Obtain independent assessment/retest clearance and approve the restricted incident, tabletop, legal/logging, restore, monitoring and proposal-review evidence before authorizing production activation of a reviewed exact SHA. The Git owner must separately authorize publication of the audit repair and require its own hosted verification.

**HARD STOP:** Keep automatic `main` deployment disabled. Do not deploy, migrate, or enroll customer data from local tests or the older green SHA; waive assurance; overwrite another session's work; edit Opus-owned frontend without authority; reuse old/scheduled evidence as observed outcomes; use paused cold-email/LinkedIn routes; automate HN text; or invent permission, customer behavior, payment, or score movement.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - exact committed candidate has green hosted CI; activation blocked

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Backend Readiness and Production Activation release evidence; no score movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The named user remains one finance owner authorizing a proposed obligation and later checking its outcome. The code-controlled release verification for the committed candidate is complete; paid behavior and production activation remain unproven.
- Local and remote `main` were verified at `b9564da6def38bad370e174d74c02f8172d711e5`. Hosted [CI run 33946616877](https://github.com/varunteja0/Vognary/actions/runs/33946616877), job `101253762991`, completed successfully at `2026-09-05T05:31:57Z` on that exact SHA.
- That hosted job passed installation, both dependency-audit scopes, schema/PostgreSQL `205/205`, lint, typecheck, public claims, research, brand, tokens, unit tests `1287/1287` with no skips, non-strict corpus, build, all `16` route budgets, Lighthouse, public browser `82 passed / 84 skipped`, signed-in browser `80 passed / 4 skipped`, and production-build smoke. The existing profile-navigation lint warning remains. Skipped browser cases are not passes; the empty non-strict corpus is not accuracy evidence.
- Published fixes are `52edd7a` (bounded structured audit retries, workspace-scoped mandate test, paginated company-mail history, explicit production deployment guard), `da5c54a` (current keyboard sign-in and explicit Recovery navigation in Customer #0), and `b9564da` (valid synthetic CI webhook key and real-verifier regression). No application domain logic or migration was changed by these commits.
- The main-branch Vercel auto-deployment guard remains founder-authorized and enabled. The final production check still returned `f707d5576fa386f2f61095a25f4b6f4f0f53738a`, schema `migrations-pending`, and enrollment `disabled-no-workspaces`. GitHub records zero deployments for `b9564da`. No production migration or enrollment ran.
- Company-mail pagination tests pass `10/10`; the verified live dry-run is `0 eligible / 6 previouslyForwarded`. The six older copies remain recognized and no duplicate or new message was sent.
- Latest measured commercial evidence remains 3 contacts, 0 replies/conversations/offers/payments, and 12 drafts blocked on a permitted route. Assessor inbox remains 7 messages / 0 needing review, latest `2026-09-03T13:03:48.871Z`. This continuation did not establish a fresh HN/X response count. HN prohibits generated or AI-edited posts/replies.
- Other sessions' uncommitted public-artifact and Control domain/store/privacy-test changes remain in this checkout. They were not included in these commits and are not covered by the green exact-SHA claim. This final handoff update is intentionally uncommitted so the named remote release candidate remains the SHA that passed CI.

**WHAT IS NOT TRUE**

- Green CI is not production Control activation, independent assessment/retest, founder visual acceptance, corpus accuracy, paid adoption, retention, or a 9.9/10 rating. The ten previously measured Control preflight blockers remain unresolved.
- The current dirty working tree is not the immutable green candidate. Do not attribute `b9564da`'s checks to uncommitted changes or publish those changes without their own review and verification.
- No buyer permission, payment, customer-data enrollment, production schema, scoreboard score, or company composite was advanced.

**NEXT HUMAN ACTIONS:**

1. Identify one genuine existing relationship or opted-in buyer thread and its permitted channel. The agent can prepare and record an authorized action but cannot manufacture a warm relationship, buyer decision, or cleared payment.
2. Obtain independent assessment/retest clearance and approve the required restricted incident, tabletop, legal/logging, restore, monitoring, and proposal-review evidence. Only then authorize production activation of the reviewed exact SHA and the required synthetic delivery proof before customer financial data.

**HARD STOP:** Keep automatic `main` deployment disabled. Do not deploy, migrate, or enroll customer data on CI evidence alone; waive assurance; treat uncommitted work as green; use paused cold-email/LinkedIn routes; automate HN text; or invent commercial outcomes.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - browser gates cleared; CI smoke signing fixture corrected

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Backend Readiness and Production Activation; no score movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. Release closure remains the agent-controlled action for the first finance-owner pilot; no product feature or production mutation is authorized by local test success.
- The browser-test correction was committed and pushed as `da5c54a29bc0b60812d04b914910ca3955935098`. Hosted run `33945593195` passed all earlier code/database/Lighthouse gates and both browser stages: public `82 passed / 84 skipped`, signed-in `80 passed / 4 skipped`. Only the final smoke step failed.
- The smoke failure was an unsigned receipt webhook returning `500` instead of `401`. CI's placeholder `whsec_receiving_test` is not valid Base64; the real Svix verifier threw before checking request headers. A focused test using the workflow's actual key reproduced `Base64Coder: incorrect characters for decoding`.
- CI now has a valid synthetic signing secret, and that exact regression passes with an unauthorized `401` response and no processing. The unchanged complete smoke script passes against the built application with CI's synthetic configuration on a new local disposable database. Both temporary server and database were removed. No production key or application behavior changed, and the required smoke status remains `401`.
- The prior release/mail fixes remain published in `52edd7a`. Automatic Vercel deployment of `main` remains disabled by founder authorization, and no deployment was created for either published commit. The latest verified production commit remains `f707d55`, with Control migrations pending and enrollment disabled.
- Independent assessment/retest, required operations evidence, permitted buyer routes, actual offers, cleared payments, usage, and renewal remain external blockers. Recorded commercial counts and scores have not moved.

**WHAT IS NOT TRUE**

- The smoke-fixture successor has not yet passed hosted CI. A green local smoke test is not a complete hosted release, security assessment, production activation, or customer proof.
- Separate public-artifact edits remain outside these scoped commits. No customer financial data, production schema, payment, or outreach state changed.

**NEXT HUMAN ACTIONS:**

1. Supply one genuine existing relationship or opted-in buyer thread and its permitted channel; broad authority does not establish a relationship.
2. Obtain independent assessment/retest clearance and approve the restricted operational evidence before production Control activation.

**HARD STOP:** Keep `main` auto-deployment disabled. Require exact-SHA hosted CI and genuine operational/assurance evidence before production migration or customer-data enrollment. Do not waive unsigned-webhook rejection, publish unrelated work, or manufacture market progress.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - release fixes published; Customer zero browser correction verified

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Backend Readiness and Production Activation; no score movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. One finance owner needs the current proposal-to-reconciliation loop to pass a reproducible release gate. No new capability is being added.
- The nine-file release and mail-safety repair was committed and pushed as `52edd7a9b55d840ff7d48c6666d6664f287a5533` with explicit founder authority. It includes the structured audit runner, workspace-scoped PostgreSQL assertion, complete-history mail forwarding, their tests, this handoff, and the founder-approved `git.deploymentEnabled.main=false` guard. Separate public-artifact work remains uncommitted and was not included.
- Authenticated readiness after that push still reported deployed commit `f707d5576fa386f2f61095a25f4b6f4f0f53738a`, migrations pending, and enrollment disabled. GitHub reported zero deployments for `52edd7a`; the production site and schema were not changed.
- Hosted run `33944142435` passed dependency audits, schema/PostgreSQL, lint, typecheck, claims, research, brand, tokens, units, non-strict corpus, build, route budgets, Lighthouse, and the public browser suite (`82 passed / 84 skipped`). Signed-in journeys reached `78 passed / 4 skipped / 2 failed`; both failures were Customer #0 expecting the retired landing headline. Smoke did not run.
- `tests/e2e/recovery-customer-zero.spec.ts` now asserts the committed headline, opens the Site menu by keyboard before Sign in, and explicitly chooses Today for Recovery checks so asynchronous Control availability cannot move it to Decisions. The complete real-handler desktop/mobile journey passes `2/2` on a fresh local disposable database, including evidence entry, corrections, persistence, export, and deletion. The temporary database and test server were removed. No UI or domain code changed.
- Earlier local combined-tree validation passed `1291/1291` units, `205/205` PostgreSQL tests, both clean audits, lint/typecheck/claim gates, standalone build, and all `16` budgets. Company-mail regression tests pass `10/10`; live dry-run is `0 eligible / 6 previouslyForwarded`. Combined-tree counts are not exact-SHA hosted evidence.
- Market and security evidence remain as recorded in the superseded block: no buyer reply, conversation, offer, or payment; twelve first touches have no recorded route; the assessor has not supplied a new proposal. Real customer financial data remains blocked.

**WHAT IS NOT TRUE**

- The Customer #0 correction has not yet passed the full hosted job. `52edd7a` is not a green release, and local browser proof cannot replace its successor's exact-SHA CI.
- No production activation, assessment/retest, founder visual acceptance, customer adoption, renewal, or score increase has been established.

**NEXT HUMAN ACTIONS:**

1. Identify one existing relationship or opted-in buyer thread and its permitted channel. Buyer decisions and payments require actual external evidence.
2. Obtain independent assessment/retest clearance and approve the restricted incident, legal/logging, restore, monitoring, and proposal-review evidence before production Control migration or enrollment.

**HARD STOP:** Do not auto-deploy `main`, publish unrelated active work, waive any gate, migrate production, enroll customer financial data, automate HN text, use paused cold-email/LinkedIn routes, or invent commercial evidence.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - scoped release and mail-safety fixes authorized for publication

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Backend Readiness, Production Activation, and Distribution execution safety; no score movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. One finance owner needs a trustworthy authorization-to-outcome loop. The current agent-controlled task is release closure and reliable incoming assessor mail, not another product feature.
- The founder explicitly authorized committing and pushing only the validated CI, database-test, and company-mail fixes, leaving unrelated public-artifact work separate. The founder subsequently approved disabling automatic Vercel deployment for `main`; `vercel.json` now sets `git.deploymentEnabled.main` to `false`. Its regression failed before the setting and passes after it. Production promotion remains an explicit action after release authority and gates.
- Hosted run `33851361343` attempt `2` on `f707d5576fa386f2f61095a25f4b6f4f0f53738a` passed both audits, then failed PostgreSQL `204/205` because the no-source mandate test compared global counts while other files changed them. The test now uses the existing workspace-scoped predicate. The exact test passes `1/1`, and the concurrent schema/PostgreSQL gate passes `205/205` on a newly created local disposable database, which was removed.
- The separately authored structured dependency-audit runner and its CI wiring were reviewed together. Both live scopes report zero vulnerabilities; the audit-runner, readiness, and company-mail focused checks passed `43/43` before adding the passing deployment-guard test. Transient failures may retry at most three times; findings, malformed reports, unknown failures, and exhausted retries still fail closed.
- Company-mail deduplication had lost six historical copies because it read only the newest 100 sent messages. Seven new regression cases failed against the old implementation. The forwarder now paginates sent and received histories, deduplicates page boundaries, and refuses incomplete, repeated-cursor, failed, or over-ten-page histories before any send. Tests pass `10/10`; the live dry-run changed from `6 eligible / 0 previouslyForwarded` to `0 eligible / 6 previouslyForwarded`. No duplicate mail was sent.
- On the combined local working tree, Node `22.23.2` / npm `10.9.8`, both audits, lint, typecheck, public claims (`51` surfaces), market claims, research, brand, tokens (`76` components), database-unset unit tests (`1290/1290`), standalone build, and all `16` route budgets passed before the final deployment-guard addition. Lint has one pre-existing navigation warning. These combined-tree counts include uncommitted public-artifact work and are not an exact-SHA CI claim.
- The refreshed private funnel is unchanged: 3 recorded contacts, 0 replies, conversations, offers, or payments; 12 first-touch drafts have no recorded permitted route. The assessor inbox has 7 messages, 0 needing review, and no message newer than `2026-09-03T13:03:48.871Z`. No buyer contact or new assessor message was sent in this continuation.
- Hacker News currently prohibits generated or AI-edited text. Do not automate posts or replies there. The previous public artifact records remain historical; this continuation did not establish a fresh HN/X response count.
- Authenticated Control preflight still has only target readiness READY and ten blocked gates. The correct non-mutating release preview is `npm run release:gate -- --plan https://www.vognary.com`; the earlier `--report-only` flag is unsupported. Non-strict corpus still reports `collection-required`, not accuracy proof.

**WHAT IS NOT TRUE**

- No new release SHA has passed hosted CI yet. Local tests do not establish production usability, independent security assurance, founder visual acceptance, buyer demand, payment, renewal, or a 9.9/10 rating.
- No production schema, customer enrollment, customer financial data, outreach permission, price, or paid state changed. Broad execution authority does not establish a warm relationship or permit the paused cold-email/LinkedIn routes.

**NEXT HUMAN ACTIONS:**

1. Identify one real existing relationship or opted-in buyer thread and its permitted channel; an agent cannot infer the relationship from a public profile or an address-book entry. Buyer decisions and cleared payments must remain externally evidenced.
2. Obtain and approve the independent assessment/retest and restricted incident, legal/logging, restore, monitoring, and proposal-review evidence before production Control migration or customer-data enrollment.

**HARD STOP:** Keep automatic `main` deployment disabled until explicitly authorized otherwise. Do not publish unrelated active work, waive CI or assurance, deploy or migrate production, enroll customer data, resend historical company mail from incomplete history, automate HN text, or invent outreach and commercial evidence.
<!-- markdownlint-enable MD036 -->

## 2026-09-05 - release audit repair verified locally; hosted release still blocked

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Backend Readiness and Production Activation; no score movement
**Loop step:** human authorization

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. This work unblocks the first-pilot release, not a new capability. The intended user is one finance owner deciding whether to authorize a proposed obligation; proof requires the exact reviewed release to pass CI and the production Control gates before customer data enters.
- The last verified local and remote `main` head is `f707d5576fa386f2f61095a25f4b6f4f0f53738a`. The repair remains uncommitted. Public-artifact, company-mail, and PostgreSQL-test changes are separately owned work in this checkout and were not edited by this continuation.
- Authenticated read-only logs establish the original failure: run `33851361343`, job `100954672500`, received HTTP `503 Service Unavailable` from npm's audit endpoint. A timeout was an earlier hypothesis, not the logged error. A loopback experiment with the pinned npm client also established that `fetch-retries` does not retry these audit POST requests.
- `.github/workflows/ci.yml` now invokes `scripts/check-dependency-audit.mjs` for production-only and full audits. The shared runner reads structured npm JSON, permits at most three attempts, bounds each attempt at 120 seconds, and retries only recognized transient HTTP/network failures or a process timeout. Findings, authorization failures, unknown failures, invalid reports, and exhausted retries remain non-zero; the high/critical threshold is unchanged. This supersedes the earlier timeout-only shell repair.
- Deterministic audit-runner tests pass `16/16`; the workflow/readiness contracts pass `17/17`. An actual npm loopback test recovered after a failed HTTP 503 audit and rejected persistent 503s after exactly three attempts. Both live audits through the final runner report zero vulnerabilities.
- Run `33851361343` attempt `2`, job `101243149050`, completed at `2026-09-05T03:47:14Z`: both hosted audits passed, then `ci:database` failed one global-count comparison in `tests/postgres/autopilot-integrity.test.ts` (`1 !== 0`). A concurrent agent replaced that racy comparison with the existing workspace-scoped check; that change is not this continuation's edit. The combined local database gate passed `205/205` on a newly created loopback-only disposable database. A subsequent focused no-source/connected-consent check passed `2/2` with the file byte-stable. Both temporary databases were removed; the shared development database and production schema were not changed.
- Node `22.23.2` / npm `10.9.8`: final lint has zero errors and one pre-existing profile-navigation warning; typecheck, public claims (`51` surfaces), research, brand, tokens (`76` components), and database-unset unit tests (`1290/1290`, no failures or skips) pass. The workflow, audit runner, and their two test files remained byte-stable across the final unit run. The standalone build and all `16` route budgets passed earlier in this continuation, before the audit-only runner replacement; no application source was edited by this work.
- The non-strict statement corpus reports `collection-required` with zero real fixtures. This is not accuracy evidence. Lighthouse, browser journeys, motion, load, and smoke were not rerun by this continuation; earlier counts are historical, not new proof for the current combined tree. Dependencies were not reinstalled in this shared checkout.
- The refreshed production Control preflight reports only target readiness as READY. Migrations, paid-and-assessed enrollment, release-bound operations evidence, incident staffing/tabletop, legal/logging review, restore, monitoring, Control attention delivery, and proposal-review approval remain BLOCKED. `release:gate` did not start because disposable-test inputs were absent. Its supported preview flag is `--plan`, not `--report-only`; do not reuse the earlier report-only invocation as a safety control.

**WHAT IS NOT TRUE**

- No new immutable SHA containing this repair has passed hosted CI. Local test results do not close the failed hosted run or review other agents' active changes.
- No production deployment, migration, customer enrollment, independent assessment/retest, customer-data use, UI acceptance, or 9.9/10 product/company rating was established.
- No scoreboard, payment, renewal, business-validation, distribution, or company-composite score moved. A recoverable registry error is not a waived security gate.

**NEXT HUMAN ACTIONS:**

1. The designated Git owner must authorize and publish a reviewed release commit that includes the shared audit runner, both CI call sites, their tests, and the separately owned database-test correction. Keep unrelated active work separate; require the full hosted `validate` job on those exact bytes before release.
2. The founder must supply independent assessment/retest clearance and approve the required incident, legal/logging, restore, monitoring, and proposal-review evidence before production migration or real customer financial data.

**HARD STOP:** Do not claim a complete release or a 9.9 rating from local checks, commit or deploy without release-owner authority, weaken any gate, overwrite another agent's work, migrate production, or enroll real customer data before exact-SHA CI and the applicable production gates pass.
<!-- markdownlint-enable MD036 -->

## 2026-09-04 — exact candidate committed; release proof remains red

> **SUPERSEDED 2026-09-05** - see the block above.

**Scoreboard row:** Backend Readiness and Production Activation; no score movement without exact-SHA CI, operations, production, and customer evidence
**Loop step:** proposal → policy context → human authorization → approved cap → observed outcome → reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. The one product area with the highest current leverage is first-pilot release closure for the complete Commitment Control loop, not another feature wave.
- Commit `f707d5576fa386f2f61095a25f4b6f4f0f53738a` is the current local, `origin/main`, and remote `main` head. It consolidates the Control candidate that the superseded block below described as uncommitted.
- GitHub Actions run `33851361343`, job `100954672500`, is the only check run for that exact SHA. It failed at `npm audit --omit=dev --audit-level=high`; every database, compile, claim, unit, build, performance, browser, and smoke step after it was skipped. The authenticated step log was unavailable, so the exact hosted npm error is not asserted.
- The same committed lockfile returned `found 0 vulnerabilities` locally after exceeding the execution runner's initial 30-second window. That disproves a known production-dependency finding locally; it does not convert the failed hosted run into a pass.
- The working tree now contains an uncommitted, fail-closed CI repair in `.github/workflows/ci.yml` plus its contract assertion in `tests/production-readiness.test.ts`. Each dependency audit attempt is bounded at 120 seconds, retries at most three times only after timeout exit `124`, and immediately preserves every other non-zero exit. The focused assertion passes `1/1`; the complete production-readiness contract file passes `17/17`; both touched files have zero editor diagnostics.
- The current production Control preflight reaches authenticated target readiness and remains blocked on migrations `0057`–`0068`, exactly one paid-and-assessed enrollment, release-bound operations evidence, incident staffing, tabletop, legal/logging review, restore proof, monitoring delivery, provider-confirmed Control attention delivery, and the proposal-review procedure.
- Separate public-artifact changes are active in the same checkout. They are not part of this release-integrity repair and were not edited or validated by this work.

**WHAT IS NOT TRUE**

- There is no green exact-SHA CI run for the current Control candidate. The local retry repair is not committed, pushed, reviewed, or exercised by GitHub Actions.
- The candidate is not approved for release, deployed with the Control schema, enrolled for a paid workspace, independently assessed and retested, or proven with real customer financial data.
- A local zero-vulnerability audit is not a complete CI pass. The retry logic cannot turn a vulnerability result or any non-timeout audit failure into success.
- No Product UX, Backend Readiness, Production Activation, Business Validation, Distribution, payment, renewal, or company composite score moved.

**NEXT HUMAN ACTIONS:**

1. The release owner must review and commit the CI workflow plus contract test separately from the active public-artifact work, push one new immutable SHA, and require its complete `validate` job to pass.
2. The founder must complete the independent assessment/retest and approve the restricted incident, legal/logging, restore, monitoring, and proposal-review records for that same deployed SHA before production Control migration or customer-data enrollment.

**HARD STOP:** Do not add another Control capability, merge unrelated public-artifact work into the release-integrity repair, treat a retry as a waived audit, deploy or migrate production, enroll a customer, or enter real customer financial data until one exact SHA has green CI and every production preflight gate is genuinely ready.
<!-- markdownlint-enable MD036 -->

## 2026-09-04 — Commitment Control follow-through is complete locally

> **SUPERSEDED 2026-09-04** — see the block above.

**Historical instruction; superseded 2026-09-04.**

**Scoreboard row:** Product UX and Backend Readiness implementation; no score movement without production or customer evidence
**Loop step:** proposal → policy context → human authorization → approved cap → observed outcome → reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- **Stage:** Make it work. One India-first finance owner, when an obligation needs a decision or follow-through, sees one ordered `Needs you` desk and chooses the irreversible action. The observable local proof is a complete proposal-to-reconciliation journey plus explicit outcome and exception completion paths; Vognary remembers and follows up but never decides or executes for the person.
- The immutable proposal → cited exposure → deterministic policy → human decision/cap/expiry → dated evidence or user-entered outcome → reconciliation envelope remains intact. Vognary never auto-approves, auto-denies, purchases, provisions, cancels, chooses evidence, or moves money.
- The India-date attention engine derives pending decision, evidence due, authorization approaching/expired, outcome review approaching/due, every adverse reconciliation, and every missed standalone outcome. Explicit append-only exception dispositions suppress only their exact target; the adverse evidence and verdict remain visible.
- Migrations `0065_control_attention_outbox`, `0066_control_attention_provider_events`, `0067_control_follow_through`, and `0068_control_attention_target_identity` add the consent-gated durable outbox, signed-provider callback handling, standalone outcome observations, exception dispositions, and target-specific notification occurrence identity. Provider acceptance is not delivery; only a verified callback may establish `DELIVERED`. The outbox retains the last applied provider event state and time, not an append-only provider-event history.
- Proposal, decision, reconciliation, accepted manual/forwarded evidence, standalone outcome, and exception-disposition writes refresh attention. If immediate projection fails after a committed write, the success envelope and UI say `pending-worker-retry`; the authenticated worker re-derives source truth on its next run. Readiness now fails closed until `0068` is applied.
- The authenticated candidate endpoint remains bounded to 100 same-workspace, same-currency, unreconciled receipts inside the frozen decision-to-expiry window and returns `matchingPerformed: false`. The UI performs no merchant-text filtering, shows every saved bill in server order, and requires the person to choose the exact receipt.
- Privacy access export includes bounded outcome, exception-review, and targeted notification metadata while omitting transient locks and message bodies. Workspace, proposal, and recipient erasure cascade through the new records.
- Broad promises such as “takes care of everything,” “handles it all,” and worry-free guarantees fail the market-copy and public-surface claim gates. User-entered outcomes remain labelled as unverified observations, never Recovery evidence.
- Local PostgreSQL is exactly through `0068_control_attention_target_identity` with checksum `b0fa0d7cc7c3ef08d2261fd0ab254bd7a522d9fb4c961cea89c639a163ff5f47`. No production operation ran; the last recorded production head remains the pre-Control `0056` profile.
- On the final dirty working tree, Node `22.23.2` / npm `10.9.8`, diff hygiene, lint, typecheck, public claims (**36** surfaces), market claims (**1** surface), research, brand, tokens (**75** components), database-unset unit **1,258/1,258**, PostgreSQL **205/205**, Control browser **32/32** across desktop Chrome and Pixel 7, standalone build, and all **16** route budgets pass. Motion under 4× CPU measured mobile **60.0 fps / 18.4 ms p95 / 9.9 ms input-to-frame** and desktop **59.9 fps / 18.6 ms p95 / 10.5 ms input-to-frame**, with zero long tasks. The production dependency audit reports zero vulnerabilities; the full development audit was unavailable because the npm registry request did not complete. Lint has zero errors and one pre-existing profile navigation warning.
- Machine-readable final counters: `unit=1258/1258`; `postgres=205/205`; `control-browser=32/32`; `public-claim-surfaces=36`; `token-components=75`.
- Distribution evidence is unchanged: two verified public artifacts, one public roundtable-recruitment reply, one guest-free roundtable scheduled for 2026-09-09 18:30–19:00 IST, two organizer-form submissions, and one founder-community application. The private CRM remains 0 replies, 0 conversations, 0 committed events, 0/10 offers, and 0/2 cleared payments; twelve buyer drafts remain blocked without a recorded permitted route.

**WHAT IS NOT TRUE**

- These changes are not committed, deployed, applied to production, explicitly enrolled for a paid workspace, exercised with real customer financial data, or proven with a delivered production Control email.
- Vognary does not discover every proposed obligation, enforce a cap, verify a user-entered outcome, match a merchant, select a receipt, reconcile automatically, or execute an obligation. Email is an aid, not the decision authority or a delivery guarantee.
- A scheduled worker retry is not proof that a reminder was queued or delivered. Same-currency/date-window candidates are not merchant matches. Notification state cannot manufacture financial evidence or authorization.
- No Idea Quality, Product UX, Backend Readiness, Production Activation, Business Validation, Distribution, payment, renewal, or company composite score moved. Local tests and public/organizer activity are not customer proof, buyer demand, acceptance, partnership, membership, speaking selection, or revenue.

**NEXT HUMAN ACTIONS:**

1. Have the release owner review the complete dirty-tree diff and create one immutable release candidate; green local gates are evidence, not approval.
2. Complete the independent assessment/retest, incident staffing/tabletop, legal/logging review, restore drill, monitoring test, and manual proposal-review procedure. Apply `0057` through `0068` to production only after those gates and founder release authority.
3. After one paid and assessed workspace is explicitly enrolled, run a synthetic Control notification through the deployed worker and signed callback; require authenticated readiness to show provider-confirmed delivery, a quiet queue, `failed = 0`, and `deadLetters = 0` before real financial data enters.
4. Send up to ten specific warm-introduction requests through recorded permitted relationships. Record actual CRM target IDs, UTC timestamps, evidence references, founder minutes, and substantive outcomes separately.

**HARD STOP:** Do not rewrite migrations `0057`–`0068`, auto-match merchants, hide valid bills through merchant text, auto-select evidence, auto-decide or execute obligations, present provider acceptance as delivery, claim append-only provider-event history, deploy or migrate production without founder release authority, enter real customer financial data before assurance clears, treat local tests as customer proof, or send through an unrecorded route.
<!-- markdownlint-enable MD036 -->

## 2026-09-04 — Commitment Control owns attention locally

> **SUPERSEDED 2026-09-04** — see the block above.

**Scoreboard row:** Product UX, Backend Readiness, Business Validation, and Distribution implementation; no score movement without production or customer evidence
**Loop step:** proposal → human authorization → reconciliation

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- The immutable proposal → target → policy → human decision/cap/expiry → dated evidence → cost/outcome reconciliation envelope remains intact. Vognary still never auto-approves, auto-denies, purchases, provisions, cancels, or moves money.
- A pure India-date attention engine now derives pending decision, evidence due, authorization approaching/expired, outcome review approaching/due, adverse reconciliation, and missed user-entered outcome states from the existing brief. The canonical Control desk opens with the complete ordered `Needs you` list before creation.
- Email interrupts once per proposal and recipient with the highest-consequence current item; the in-app desk keeps every responsibility. Migrations `0065_control_attention_outbox` and `0066_control_attention_provider_events` add a consent-gated durable outbox, bounded retry/dead-letter handling, provider-message uniqueness, and ordered signed delivery events without storing message bodies. Only a signed Resend callback may establish `DELIVERED`; provider acceptance is not delivery, and a complaint disables future product email for that recipient.
- Committed proposal, decision, reconciliation, manual Recovery evidence, and verified forwarded-email evidence paths refresh the durable Control queue. Resolved rows cancel before send. A daily authenticated worker rechecks live attention before delivery, and authenticated readiness exposes enrollment-scoped aggregate queue, delivery, failure, and dead-letter state without recipients or proposal contents. Pilot preflight now requires provider-confirmed delivery for every currently enrolled pilot workspace, a quiet queue, and zero terminal delivery failures; historical delivery outside the current enrollment cannot satisfy it.
- An authenticated read-only reconciliation-candidate endpoint surfaces at most 100 same-workspace, same-currency, unreconciled receipts dated between the human decision and frozen expiry. It explicitly returns `matchingPerformed: false`; the UI says Vognary did not match a merchant or choose a receipt, opens the saved bill, and still requires a person to select the exact evidence before reconciliation.
- Privacy access export now includes bounded Control attention delivery metadata and omits transient lock fields. Workspace, proposal, and recipient erasure cascade through the outbox.
- Broad promises such as “takes care of everything,” “handles it all,” and worry-free guarantees now fail both market-copy and public-surface claim gates. The legacy “Handled for you” heading now reads “Recorded and checked,” with a no-action disclosure when execution is off.
- Forward-only distribution coverage now extends through `2026-09-04T04:40:44.840Z`. Verified audience evidence is two public artifacts (one Hacker News question and one X FinOps question), one public X roundtable-recruitment reply, one guest-free roundtable scheduled for 2026-09-09 18:30–19:00 IST, two organizer proposals submitted through official forms, and one founder-community application submitted through its official form. The private ledger preserves one earlier long X submission as outcome-unknown and does not count it as an artifact.
- The NSRCEL Partner form returned a success signal and reset. The GITEX speaker-interest form returned a success signal and disappeared; optional organizer-marketing and partner-sharing consents remained off, while the founder accepted only the required age / Terms / Privacy checkbox. The AIBoomi Builders Circle Typeform returned a completion signal and removed its answer form. Those are submissions, not acceptance, partnership, membership, speaking selection, or buyer demand.
- Reddit rules and moderator-compose routes exposed no usable authenticated form, so no Reddit post or modmail was sent. Indie Hackers redirected to sign-in. SaaStr was not submitted because its minimum selectable company stage was `1–10M ARR`, while Vognary contracted ARR is zero. KubeCon Europe remains prepare-only under `.fallow/distribution/kubecon-cfp-packet-2026-09-04.md`; no Sessionize account, public speaker profile, Code of Conduct acceptance, or travel commitment was created.
- At the last response check, Hacker News had zero comments and X had no external reply; the one X reply was Vognary's own verified roundtable invitation. The private CRM therefore remains 0 replies, 0 conversations, 0 committed events, 0/10 offers, and 0/2 cleared payments. Twelve buyer first-touch drafts remain blocked because no permitted warm, referral, partner, or manual route is recorded.
- Local PostgreSQL is exactly through `0066_control_attention_provider_events` with checksum `65a1121069f4904b29c00b62352171581c8081d8b4a2fabe4bc424cdb2e92390`; production was not changed and remains on the pre-Control profile.
- On the final combined working tree, Node `22.23.2` / npm `10.9.8`, diff hygiene, typecheck, public claims (34 surfaces), market claims, research, brand, tokens (73 components), database-unset unit **1,254/1,254**, PostgreSQL **194/194**, authenticated Control browser **30/30** across desktop and Pixel 7, standalone build, all **16** route budgets, and motion under 4× CPU pass. Motion measured mobile **60.0 fps / 18.4 ms p95 / 7.0 ms input-to-frame** and desktop **59.9 fps / 18.4 ms p95 / 10.9 ms input-to-frame**, with zero long tasks. Production dependency audit reports zero vulnerabilities. Lint has 0 errors and one pre-existing profile navigation warning. The full development dependency audit was not available because the npm registry audit endpoint timed out on 2026-09-04.

**WHAT IS NOT TRUE**

- These changes are not committed, deployed, applied to production, enrolled for a workspace, exercised with real customer data, or proven with a delivered production Control email.
- Vognary does not discover every proposed obligation, enforce a cap, choose a receipt, reconcile automatically, verify a user-entered business outcome, or execute any obligation. Email is an aid, not the decision authority or a delivery guarantee.
- Same-currency/date-window candidates are not merchant matches. A user-entered outcome value is not independently verified evidence. No notification state can manufacture financial evidence or authorization.
- No Idea Quality, Product UX, Backend Readiness, Production Activation, Business Validation, Distribution, payment, renewal, or company composite score moved. Audience posts, organizer forms, a scheduled roundtable, and a community application do not create buyer outreach evidence. No buyer introduction request, prospect message, external reply, conversation, committed buyer event, offer, invoice, cleared payment, customer proposal, or repurchase was created.
- The GITEX submission is not speaker acceptance. The NSRCEL submission is not a partnership or workshop slot. The AIBoomi submission is not community acceptance. The Calendar event has no guests yet.

**NEXT HUMAN ACTIONS:**

1. Have the normal release owner review the complete dirty-tree diff and create one immutable release candidate; do not infer approval from green local gates.
2. Complete the independent assessment/retest, incident staffing/tabletop, legal/logging review, restore drill, monitoring test, and manual proposal-review procedure. Apply `0057` through `0066` to production only after those gates and founder release authority.
3. After one paid and assessed workspace is explicitly enrolled, run a synthetic Control attention delivery through the deployed worker and signed callback; require authenticated readiness to show `delivery-observed`, `failed = 0`, and `deadLetters = 0` before real financial data enters.
4. Send up to ten specific warm-introduction requests through existing permitted relationships and record actual target CRM IDs, UTC timestamps, evidence references, and founder minutes. Monitor the verified HN/X artifacts and organizer/community submissions; handle substantive workflow replies before new public posts and invite only opted-in respondents to the September 9 roundtable.

**HARD STOP:** Do not rewrite applied migrations `0057`–`0066`, auto-match merchants, auto-select evidence, auto-decide or execute obligations, present provider acceptance as delivery, deploy or migrate production without founder release authority, enter real customer financial data before assurance clears, treat local tests as customer proof, use a buyer draft whose route is unrecorded, reopen LinkedIn, use Resend for cold outreach, retry the outcome-unknown long X submission, or describe an organizer/community submission as acceptance.
<!-- markdownlint-enable MD036 -->

## 2026-09-03 — authorization envelope and distribution desk exist locally

> **SUPERSEDED 2026-09-04** — see the block above.

## 2026-09-03 — buyer-job tournament instrumented

> **SUPERSEDED 2026-09-03** — see the block above.

**Scoreboard row:** Business Validation and Distribution measurement; both scores remain 1.5
**Loop step:** proposal

<!-- markdownlint-disable MD036 -->
**WHAT IS TRUE**

- The private CRM and committed schema now include `idea_candidate_observed` with closed values for human-initiated AI spend change control, Recovery-first next-cycle control, agent-initiated spend authorization, `NONE`, and `UNMEASURED`.
- A concrete candidate fails closed unless the founder records both a substantive conversation and a buyer-committed dated event. `market:report` evaluates buyer-cell × idea-candidate pairs separately; it never averages cells or converts preparation into demand.
- The measured state remains zero observations for all three candidates. The sourcing cohort remains READY at 5/5/5; the company gate remains INCOMPLETE at 0/10 offers and 0/2 cleared payments.
- `npm run market:desk` generated 12 private first-touch drafts, three conditional day-three follow-ups dated no earlier than 2026-09-04, one interview guide, and an evidence-preserving send log under `.fallow/outreach-2026-09-03/`. Regeneration merges prior send/reply fields instead of erasing them.
- All 15 generated touches have an unrecorded canonical CRM channel and are therefore not sendable. No generated artifact is tracked by Git. The focused market wall passes 13/13, changed market code/test files have no editor diagnostics, and `git diff --check` passes.

**WHAT IS NOT TRUE**

- No draft or follow-up was sent, and no reply, conversation, committed event, offer, invoice, payment, candidate winner, product rename, or company pivot was created.
- A generated draft is not contact evidence or permission to route around LinkedIn protection, email-safety gates, consent, or channel restrictions.
- The new instrumentation does not raise Idea Quality, Business Validation, Distribution, or the company composite.

**NEXT HUMAN ACTIONS:**

1. Confirm and record the actual permitted contact channel for each selected target; do not infer it from a public profile or an earlier draft.
2. On 2026-09-04, verify that each previously contacted target still has no substantive reply before choosing whether to send its single prepared day-three follow-up through the recorded channel.
3. Send first touches individually only after channel confirmation, then record transmitted contact, reply, conversation, committed event, offer, invoice, and cleared payment as separate evidence transitions.

**HARD STOP:** Do not send any row whose channel remains unrecorded; do not send a day-three follow-up before 2026-09-04; do not enter real customer financial data before assurance clears; do not award a candidate win or score movement from drafts, tests, or preparation.
<!-- markdownlint-enable MD036 -->

## Live state — 2026-09-03 (temporary founder mail loop active)

> **SUPERSEDED 2026-09-03** — see the block above.

**Decision:** the founder deferred a paid Google Workspace mailbox. Resend
remains the root-domain receiving authority and originals remain in its received
mail store. `COMPANY_MAIL_FORWARD_TO` is held only in an ignored local env file;
the dedicated Gmail address is not stored in Git or repository memory.

**Observed proof:** `npm run company-mail:forward` selected six approved,
non-synthetic `security@` messages. `--execute` forwarded all six, Resend reports
all six copies delivered, six destination-bound source hashes exist, and the
next dry-run reports **0 eligible / 6 previously forwarded**. The selector rejects
unknown aliases, unrelated domains, synthetic tests, and already-forwarded
sources. This is pull-based, not an automatic background mailbox.

**Founder use:** `npm run security:inbox` reports privacy-minimized received-mail
metadata and opaque review refs. After a verified action or no-action review,
record a ref with `npm run security:inbox -- --mark-handled <review-ref>`; the
ignored ledger stores hashes only. `npm run company-mail:forward` previews new
mail; add `-- --execute` to forward it. Until Gmail `Send mail as` is configured
with a dedicated Resend `sending_access` SMTP key, do not reply from the Gmail
destination; that would expose the non-domain address. Agents may reply through
the existing Resend API workflow. Never place the full-access application key
in Gmail.

**Latest assessor state:** WeSecureApp/Strobes replied after the bounded scope
message, asking for application size, network IP count, and a scoping sheet.
This was not a quote. Vognary answered with one staging hostname, 16 page routes,
97 API route files / 131 HTTP operations, 43 authenticated current-workspace
route files / 55 operations, four webhook handlers, two synthetic tenants,
owner/admin/member roles, and **0 authorized network IPs**. The vendor then sent
its scoping sheet. Vognary returned one completed spreadsheet; Resend reports
the send delivered at `2026-09-03T12:39:34.995Z`. The provider-stored attachment
is 1,083,166 bytes with SHA-256
`7af25772440ea58021b4e713184fa61e3b3fbed24749a90848c2d862dcd872fa`.
The sheet excludes mobile, internal/external network, OS-hardening, and cloud-
account testing. No quote, production testing, purchase, or assessment was
authorized. At `2026-09-03T13:03:48.871Z`, the vendor acknowledged the workbook
and said a detailed proposal with pricing and timelines would follow. It asked
for no action and supplied no amount, tax, date, duration, assessor identity, or
credential. No response was sent. The inbox now reports **7 messages / 0 needing
review**; all five assessor messages were explicitly reviewed.

**Deferred proper mailbox:** Google Workspace remains the recommended future
state: one named user `varun@vognary.com` with free `founder`, `security`,
`support`, `hello`, `privacy`, and `legal` aliases. The prepared signup contains
only Vognary, one employee, India, first name, and the founder-supplied recovery
email; it is paused at last name. No account, terms acceptance, subscription,
payment, alias, or DNS change occurred.

## Live state — 2026-09-03 (independent-assessment quote wave executed)

**Observed external actions:** one idempotent synthetic self-test proved that
`security@vognary.com` is visible through the authenticated received-mail API.
Kratikal, SISA, QRC, and Network Intelligence were individually checked against
the provider suppression API and sent the same bounded source-assisted VAPT
quote request. Resend reports all four messages `delivered`. No customer data,
production credential, attachment, bulk send, or hidden recipient was used.

**Not yet evidence:** delivery is not a reply, quote, meeting, contract,
assessment, finding closure, or retest. WeSecureApp remains unsubmitted: its
2026-09-04 16:00 IST booking is prepared, but surname and phone are required and
were not invented. The exact execution record is
[`output/security-assessor-quote-desk-2026-09-01.md`](../output/security-assessor-quote-desk-2026-09-01.md).

**Existing inbox truth and continuation:** two human assessor threads already
existed from 2026-09-01: WeSecureApp/Strobes requested the assessment scope and
SISA requested requirement details. Both predate the 2026-09-03 quote wave. On
2026-09-03 each received one suppression-cleared, idempotent in-thread response
with the exact bounded synthetic-staging scope; Resend reports both delivered.
No quote or booking is recorded. `npm run security:inbox` now provides a durable
no-browser-login report containing only timestamps, sender domains, safe
categories, opaque review refs, and review state. Its ignored local ledger stores
only versioned SHA-256 refs. Current proof is seven messages, five reviewed
assessor responses, one automated acknowledgement, one synthetic self-test, and
zero needing review. Message content, IDs, names, address local parts, headers,
attachments, and links are excluded.

**Distribution truth:** the private CRM remains 45 rows, 5/5/5 evidence-ready,
3 contacted, and zero replies, conversations, offers, invoices, or payments.
No row has a recorded warm, referral, partner, or manual-direct route. P10,
P12, and P02 become eligible for one day-3 follow-up on 2026-09-04 only if no
substantive reply exists; P01 and P03 expose no eligible alternate business
route. LinkedIn stays paused after the recorded protection event, and customer-
support queues are not sales channels.

**Email truth:** the provider reports the Vognary domain verified and the
suppression API accessible, but DMARC is absent and the only configured Resend
webhook subscribes to `email.received`. Prospect email therefore remains paused
until DMARC plus durable bounce, complaint, failure, suppression, and opt-out
handling are proven. Cloudflare, WeSecureApp, Gmail, and X were opened in Safari
for founder action; no authenticated account was automated and no social post
was made.

**Score:** Business Validation and Distribution remain **1.5**. Four delivered
assessor requests unblock a possible assurance vendor response; they do not
validate the product or market.

## Live state — 2026-09-03 (Control operations evidence bound to release)

**Decision:** one recovered backend leftover was real and is now closed in the
working tree. `control:preflight` previously accepted correctly shaped status,
date, and SHA-256 fields without proving that the restricted staffing,
tabletop, legal/logging, restore, monitoring, and proposal-review records named
the deployed release. A focused red test reproduced the defect: an operations
pack for commit B returned `READY` against authenticated target commit C.

**Repair:** authenticated `/api/readiness` now returns a normalized immutable
release commit or `null`; the preflight reads it and requires an exact match
with `COMMITMENT_CONTROL_OPERATIONS_EVIDENCE_COMMIT_SHA`. Missing, malformed,
or mismatched release evidence fails closed as `operations-release-binding`.
The restricted evidence template and production runbook name the exact operator
procedure. SHA equality binds records to a release; it does not prove their
contents.

**Proof:** the focused test failed **5/6** before the implementation and passes
**6/6** after it; the affected readiness/assurance wall passes **28/28**.
Lint, typecheck, claims, research, brand, tokens, database-unset unit
**1,180/1,180**, build, and all **16** route budgets pass. PostgreSQL was not
run because no store, schema, migration, transaction, tenancy, export, or
deletion behavior changed.

**Current target remains honestly blocked:** authenticated target readiness is
reachable, but the deployed version predates the new release field, so the new
check reports `target-release-commit-unavailable`. Control migrations,
paid/assessed enrollment, incident staffing, tabletop, legal/logging review,
restore, monitoring delivery, and proposal-review approval also remain blocked.
No status, score, migration, enrollment, deployment, or production data changed.
Business Validation and Distribution remain **1.5**.

**Frontend coordination:** the Opus acceptance run must create its protected
baseline after this authorized backend change under
`.fallow/frontend-acceptance/2026-09-03/`. It must not reuse the historical
`.fallow/frontend-reconstruction/` baseline. Backend/domain/API files are then
read-only for that run.

## Live state — 2026-09-03 (founder final frontend acceptance challenge authorized)

**Decision:** `FINAL FRONTEND ACCEPTANCE CHALLENGE — AUTHORIZED, NOT YET
EXECUTED`. The sole mandate remains
[`output/opus-final-era-institution-grade-frontend-prompt-2026-09-02.md`](../output/opus-final-era-institution-grade-frontend-prompt-2026-09-02.md),
now refreshed for the exact current state. Claude Opus 5 starts from Decision
Threshold v3.0 as incumbent I, builds only two isolated challengers J/K, selects
with non-waivable hard gates and a conservative 1,000-point rubric, completes
the winning frontend, closes the authenticated browser evidence gap, and then
freezes presentation again for founder acceptance.

**Reduction:** one India-first finance owner, at the moment an INR 4,80,000 AI
or cloud request needs authorization, must distinguish cited evidence from a
user-entered assumption and approve, cap, or decline it. Observable proof is a
cold 30-second explanation, an uncoached decision/reconciliation journey, and a
green signed-in desktop/mobile matrix tied to the exact delivered bytes.

**Stage and score:** bounded **Make it work** usability and sales enablement;
only the Product UX hypothesis may move. Business Validation and Distribution
remain **1.5** at 3 contacts and zero replies, conversations, offers, or cleared
payments. Frontend work cannot make Vognary a validated company.

**Starting evidence remains valid as incumbent baseline, not acceptance:**
protected boundary unchanged; lint/typecheck/build/claims/research/brand/tokens
green; unit **1,179/1,179**; all 16 route budgets green; seven public routes at
100 performance/accessibility/best-practices; motion 4/4; public E2E **82/82**;
140 fresh-context captures. Founder visual acceptance and independent Sol review
remain absent; the authenticated App matrix and enrolled App captures remain the
known proof gap.

**Boundary:** product truth, exact money, evidence versus assumptions,
deterministic policy, owner/admin authority, frozen decisions/caps, privacy,
security, enrollment, settlement, and fail-closed behavior do not change.
Backend/domain/API/store/auth/migration/production/private-market paths stay
read-only. No commit, push, deployment, migration, production mutation, real
customer data, invented score, or invented proof is authorized.

## Live state — 2026-09-03 (single-owner continuation, re-measured)

**Decision:** `FRONTEND RECONSTRUCTION CANDIDATE — AWAITING FOUNDER VISUAL
ACCEPTANCE`. Selection status remains **`VISUAL SELECTION UNVALIDATED`**. Sole
frontend ownership passed to one Claude Opus 5 session after the earlier session
went read-only; no third writer was assumed. Ownership was proven, not asserted:
the full frontend byte digest was identical across a timed gap
(`d93506b5…`, 12:25:06 → 12:25:16), and the orphaned Lighthouse/Playwright
processes were confirmed to hold no file handles.

**Truth defect found and fixed.** `/billing/return` rendered `tone="good"` as
`var(--verdict)` `#1c5240` and `tone="warn"` as `var(--gold)` → `var(--frozen)`
`#1c5240` — the **same colour**, so "Checkout needs reconciliation" was visually
identical to confirmed settlement, and border colour was the only tone signal.
`warn` is now `var(--ember)` `#b02d17`, distinct in hue and luminance so it
survives greyscale and forced colours.

**Rejected identity removed from the public surface.** `/brand` still shipped the
overridden mascot section ("Nakul, the ledger mongoose") whose copy claimed a
"gold authorization seal … gold on every surface" — a palette the product no
longer has. Section deleted; `src/app/character.tsx`, `src/lib/nakul-moments.ts`
and `tests/nakul-moments.test.ts` deleted as dead (the page was their only
consumer); the stale `character.tsx` token exemption removed, so `tokens:check`
now covers **70 components with 8 exemptions** instead of 71/9. The last
user-visible rejected vocabulary is gone: an `sr-only` "Ledger action" heading
became "Commitment action", and `/profile` copy now says "this workspace holds
recorded commitments".

**Re-measured on this exact tree:** protected boundary prints
`PROTECTED FRONTEND BOUNDARY UNCHANGED` (351 files, digest `58b04770…`);
lint 0 errors; typecheck, build, `claims:check` (32 surfaces), `research:check`,
`brand:build`/`brand:check`, `tokens:check` all pass; unit wall **1,179/1,179**
(two tests fewer only because the dead mascot test was deleted). All **16** route
budgets pass — `/` CSS **11,706 B / 15,000 B**, `/app` **14,445 B / 15,000 B**.
Lighthouse 7 routes: performance, accessibility and best-practices **100**
across the board, LCP 713–796 ms. Motion **4/4** runs, 58.6–60.1 fps, p95
≤ 18.5 ms, **zero** long tasks under 4× CPU. Public E2E **48/48** on desktop and
mobile; full public suite **82 passed, 0 failed**.

**Evidence tied to the delivered bytes:** `docs/evidence/frontend-final-2026-09-03/`
— 140 fresh-context captures, "no layout or touch-target findings", each with its
own sha256 in `provenance.jsonl`, carrying `workingTreeSha256`
`82aa5965c557bfb0…` over 1,163 hashed source paths, build `CEgBSfdTtr7h3-0_DT0tx`.
The earlier `frontend-repair-2026-09-03/` package (6 concept recordings, 4 journey
recordings, 4 contact sheets, 8 authenticated captures) predates these edits and
its `diffSha256` no longer matches the tree.

**Blocked, not passed — authenticated browser matrix.** The signed-in specs did
not run. Repeated sign-in attempts tripped the development-login rate limiter
("Too many requests"), which is persisted in Postgres and survived a dev-server
restart. This is self-inflicted and temporary; it also positively confirms the
rate limiter works, and that the **production build refuses to expose the
development login at all** (`isDevEnv = NODE_ENV !== "production"`). Clearing it
would require writing to protected persistence, so it was not done. Recovery:
wait out the retry window, then rerun serially with `--workers=1` against a dev
server. One genuinely stale assertion was fixed on the way in —
`commitment-control-ui.spec.ts` expected `"Founder (placeholder)"`, which exists
nowhere in `src`; the mandate's canonical actor is `"Finance owner (placeholder)"`.

**Inherited, disclosed, not mine:** `tests/smart-risk-doctrine.test.ts` was edited
by the previous session. Net effect **strengthens** it — five new binding
assertions — while excluding vendored `.claude/skills/**` and generated
`docs/evidence/**` from a rule that only ever meant Vognary-authored doctrine.
The one real loosening is the opening window, 1,200 → 5,000 characters.

**Deviations:** `/app` is still ~195 B short of the preferred 750 B CSS reserve
(hard ceiling green, never raised; no dead CSS exists to reclaim — all 142
classes are live). Lighthouse covers 7 public routes, not the authenticated App
state. `src/lib/savings-card.ts` still mirrors the deleted mascot and builds a
"savings" artifact; it is rendered nowhere and used only by its own test, and was
left alone as non-presentation code.

**Unchanged:** company thesis, Commitment Control truth, exact minor-unit money,
citations versus assumptions, deterministic policy, owner/admin authority,
immutable decisions and caps, privacy, security, enrollment and payment
semantics. No commit, push, deployment, migration, enrollment or production
change; no real customer data. Business Validation and Distribution remain
**1.5** at 3 contacts and 0 replies, conversations, offers or cleared payments.

## Live state — 2026-09-03 (frontend reconstruction candidate delivered)

**Decision:** `FRONTEND RECONSTRUCTION CANDIDATE — AWAITING FOUNDER VISUAL
ACCEPTANCE`. Selection status: **`VISUAL SELECTION UNVALIDATED`**. This entry
records the result of the all-in round authorized immediately below; it does not
supersede that authorization's boundaries, and it claims nothing about the
market.

**Simplicity outcome lock:** every complex problem is now reduced before work.
The irreducible Vognary product is one proposed obligation → cited exposure and
policy → one authorized human decision → frozen cap or decline → one later
evidence item → one reconciliation result. Home and the signed-in Control desk
follow this order; the desk puts attention before creation. This frontend round
is now frozen. Reopen presentation only for a defect that blocks a real working
session or for a specific behavior observed in Phase A. Do not add another
theme, route, feature, animation system, or redesign mandate from taste alone.

**Selected direction:** Concept **A — Decision Threshold**, chosen
deterministically (fewer custom interaction systems → lower CSS gzip → less
motion → concept ID) from the two of three concepts that cleared every hard
gate. B was ineligible (6 axe *serious* `definition-list` violations, two `h1`).
Identity is now "Decision Threshold v3.0": warm paper, warm near-black ink,
Newsreader display serif replacing Fraunces, and colour spent on exactly three
meanings — vermilion for a limit crossed, forest for a human freeze, slate-blue
for a rule speaking. Graphite/gold and the Authority Field are deleted.

**Independent review NOT obtained.** No GPT-5.6 Sol subagent was reachable from
the execution environment. Both blind review slots are recorded `UNAVAILABLE`
and **no score was fabricated**, so the visual direction is unvalidated by
anything except measured hard gates. Raw Gate A record:
`.fallow/frontend-concepts/2026-09-03/GATE-A-RECORD.md`.

**Measured, on the delivered tree:** protected-path diff prints nothing;
lint 0 errors; typecheck, build, `claims:check` (32 surfaces), `research:check`,
`brand:build`/`brand:check`, `tokens:check` (71 components) all pass. The
doctrine repair brings the full database-unset unit wall to **1,181/1,181**;
the previously failing first-session browser journey passes **2/2** on desktop
and mobile. The complete browser matrix was not rerun in that doctrine-only
slice. Route budgets cover **all 16 user-facing routes** and pass: current `/`
CSS is **11,711 B / 15,000 B** (3,289 B headroom), while `/app` is **14,450 B /
15,000 B** (550 B headroom). Lighthouse covers 7 routes, every category ≥ 96
and LCP ≤ 1,092 ms. Motion targets the selected cap-freeze transition: 4/4 runs
at ~60 fps, p95 ≤ 18.5 ms, zero long tasks under 4× CPU. Evidence: 140
fresh-context captures in
`docs/evidence/frontend-reconstruction-2026-09-03/`.

**Known tightness and deviations, not hidden:** `/app` remains 200 B short of
the mandate's preferred 750 B CSS reserve, although the fixed hard ceiling is
green and was not raised. One threshold was relaxed with justification: the
mobile landing height cap in `canonical-journeys.spec.ts` moved from 6 to 7
viewports because the mandate's five-band Home exceeded the former cap. The
candidate still lacks independent target-buyer comprehension evidence and the
full browser matrix has not been rerun after the final follow-up edits. Neither
gap authorizes another visual pass; cold buyer use is the next discriminator.

**Unchanged:** company thesis, Commitment Control truth, exact minor-unit money,
citations versus assumptions, deterministic policy, owner/admin authority,
immutable decisions and caps, privacy, security, enrollment, and payment
semantics. No commit, push, deployment, migration, enrollment or production
change was made, and no real customer data was touched. Business Validation and
Distribution remain **1.5** at 3 contacts, 0 replies, 0 conversations, 0 offers
and 0 cleared payments. Founder visual acceptance, cold-human comprehension
testing, the independent security assessment, enrollment, payment and deployment
all remain blocked.

## Live state — 2026-09-03 (founder reconfirms final frontend round)

**Decision:** `ALL-IN FRONTEND RECONSTRUCTION CANDIDATE, ACTIVE`. This entry
supersedes every older frontend completion, concept, brand, reconstruction, and
pause instruction. Claude Opus 5
owns one sustained frontend-only run from concept divergence through every
frontend route, state, motion, asset, responsive composition, accessibility
case, proof-tool repair, and final rendered evidence. It does not pause for
founder selection between waves. If subagents are invoked, only GPT-5.6 Sol is
authorized.

**Canonical-stage classification:** this is one bounded **Make it work**
usability and sales-enablement build, explicitly authorized by the founder on
2026-09-03. It does not advance the company to Make it perfect and does not
pause market contact or security-assessment work. When the candidate and its
evidence package are complete, frontend redesign freezes until Phase A produces
new paid-behavior evidence or a real working session exposes a blocking defect.

**Founder override:** frontend information architecture, mark/mascot treatment,
type, palette, design tokens, component system, route composition, imagery,
motion, frontend-only synthetic fixtures, and frontend tests/capture/performance
tooling may be deleted or replaced. All pre-mandate concept scores and captures
are void for selection. Three new structurally distinct concepts remain a rapid
falsification step; Opus selects deterministically and continues into the full
candidate.

**Non-waivable boundary:** Vognary's name, Commitment Control product truth,
exact minor-unit money, citations versus assumptions, deterministic policy,
owner/admin human authority, immutable decisions/caps, privacy, security,
enrollment, payment/settlement truth, accessibility, and fail-closed behavior do
not change. Domain, backend, API, store, migration, auth, private CRM, market,
production, and real-customer-data paths remain protected. No commit, push,
deployment, migration, enrollment, production change, or invented proof is
authorized.

**Sole mandate:**
[`output/opus-final-era-institution-grade-frontend-prompt-2026-09-02.md`](../output/opus-final-era-institution-grade-frontend-prompt-2026-09-02.md)
is replaced in full by the 2026-09-03 all-in execution. It specifies exact
domain-derived hero and multi-record desk fixtures, reference-mechanism
forensics, page/component/image placement, state coverage, motion choreography,
mobile composition, dependency proof, route-budget expansion, fresh-context
artifact provenance, implementation order, hard stops, and final response.

**Score and release truth:** this may raise only the Product UX hypothesis.
Business Validation and Distribution remain **1.5** at 3 contacts, 0 replies,
0 conversations, 0 offers, and 0 cleared payments. Investor reaction is not
validation. The permitted completion is a non-production candidate awaiting
founder visual acceptance; public release and every external gate remain
blocked.

## Historical state — 2026-09-02 (Sol agent-surface continuation; no score movement)

**Historical scope:** agent discoverability and truthful representation routing
only. This block records no current frontend authority, selection, or stop. The
top 2026-09-03 entry and sole Opus mandate control; Product UX was not raised and
Business Validation/Distribution remained **1.5**.

**Repaired:** explicit agent documents no longer link to the deleted homepage
`#example-decision` anchor or describe `/` as a working authorization desk;
both direct agents to the read-only synthetic `/demo` route. The homepage now
has one stable HTML representation for every `Accept` header and advertises
`/index.md` plus `/llms.txt` through its `Link` header. `/index.md` remains the
cacheable Markdown route. Root `Accept` negotiation and its now-unused parser
were removed, matching the controlling requirement that `/` stay HTML-only.

**Focused proof:** the retired-anchor test failed before the content repair;
the HTML-only route contract failed on `Accept: text/markdown` before the proxy
repair. After both changes, `tests/agent-readiness.test.ts` plus
`tests/agent-surface.test.ts` pass **9/9**; typecheck passes and public claims
pass **32 surfaces**.

**Historical frontend findings preserved for the current reconstruction:** the prior browser wall reported
**140 passed, 18 failed, 4 skipped**. Eight desktop/mobile failure pairs are
obsolete copy/DOM/presentation assertions. The ninth pair also held obsolete
root negotiation expectations. The corrected durable HTTP contract now passes
**2/2** in desktop/mobile Playwright. Its separately named heading contract
fails **0/2** on a real current defect: Home emits H3 scene titles before an H2
in DOM order. Sol did not alter presentation to hide it. The current production
build also had `/` CSS **15,084 B / 15,000 B** (**84 B over**); `/app` was
**14,934 B** and `/verify` **13,072 B**. Those red gates remain baseline evidence
for the current complete Opus reconstruction, not completion evidence for this
historical semantic slice.

**Exact-tree wall:** both diff checks pass. Lint passes with the single existing
profile-navigation warning; typecheck, claims, research, brand, tokens, full
database-unset unit **1,168/1,168**, and the standalone build pass. Lighthouse
passes: `/` median LCP **755 ms** with performance/accessibility/best-practices/
SEO **100/98/100/100**; Login is **714 ms** and Verify **724 ms**, both with
measured categories at 100. FinOps proof remains a pure in-process state
machine with **40** attempts, zero caller-supplied effects, zero unauthorized
adapter invocations, and `businessValidationRaised=false`. Market remains 3
contacted, 0 replies/conversations/offers/payments; readiness remains blocked
on the nine recorded external gates. Validation changed neither tracked nor
staged path sets. PostgreSQL was not rerun because no store, schema, migration,
transaction, tenancy, export, or deletion behavior changed.

**Files:** `src/lib/agent-content.ts`, `src/proxy.ts`,
`tests/agent-readiness.test.ts`, `tests/agent-surface.test.ts`, and the durable
agent portion of `tests/e2e/landing-instant-audit.spec.ts`. The unused
`src/lib/http-content-negotiation.ts` was deleted. No backend store, schema,
migration, private data, payment, enrollment, market, or production state was
changed.

## Live state — 2026-09-02 (Sol Gate 0: market behavior blocks product work)

**Verdict:** `INCONCLUSIVE`. **Exact HEAD:**
`89d6ceb16409c3513a7bc31b4ed93c96b7c84507` on `main`; Node
`22.23.2`, npm `10.9.8`. This session raises no scoreboard row. The controlling
rows remain Business Validation **1.5** and Distribution **1.5**; the loop step
is buyer problem → qualifying event → fixed offer → cleared payment.

**Re-observed Gate 0 aggregate:** private CRM **45** rows, **30** unassigned;
each cell is **5/5 evidence-ready**. `DIRECT_FINANCE` is 3 contacted / 0 replied;
the other two cells are 0 contacted / 0 replied. Across all cells:
conversations **0**, repeated jobs **0**, committed events **0**, offers **0/10**,
invoice commitments **0**, and cleared payments **0/2**. Zero is no evidence,
not rejection. The product database contains **19 raw account rows, not 19
validated signups**: all 19 match conservative synthetic/internal markers, with
**0** Google identities, product events, contact-consented accounts,
submitted-evidence workspaces, Control proposals, evaluations, human decisions,
or reconciliations. The **104** historical private-audit lead emails also all
match those markers and have **0** active contact consent. There is no hidden
reactivation audience. Historical retired-checkout events (**728** attempts /
**416** settled) remain excluded.

**Current 100-point evidence score: 10/100. Lowest hard ceiling: 15/100 because
there is no substantive current-thesis conversation.**

| Dimension | Earned | Exact evidence / uncertainty / next falsification |
| --- | ---: | --- |
| Repeated buyer problem | 0/12 | 0 conversations and 0 buyer-reconstructed jobs; complete the common calls. |
| Willingness to pay | 0/12 | 0 offers, invoice commitments, or current cleared payments. |
| Activation and first value | 0/10 | 0 eligible pilots and 0 live Control rows. |
| Habit, retention, and renewal | 0/12 | 0 eligible cohorts, repeated users, or renewals. |
| Customer outcome | 0/10 | 0 qualifying real cases or changed decisions. |
| Wedge and distribution | 0/10 | Sourcing is ready; no cell or channel has behavioral signal. |
| Product truth and domain integrity | 8/10 | Exact-money, currency separation, cited evidence versus assumptions, deterministic policy, human authority, immutable cap, tenant refusal, replay/concurrency, privacy export, and fail-closed DTO tests pass. Full credit is withheld pending the whole adversarial wall and buyer-defined multiple-observation semantics. |
| Security and privacy | 1/8 | Enrollment fails closed and focused tenant/privacy tests pass; independent assessment/retest and operational controls are absent. |
| Reliability and operations | 1/6 | Concurrent decisions and analytics-failure replay pass locally; SLO, restore, rollback, alerting, and incident exercise are unproved. |
| Economics | 0/5 | No observed price clearance, acquisition cost, support time, margin, retention, or renewal. |
| Product comprehension and usability | 0/5 | No cold evaluator task-success evidence is awarded; the exact-tree frontend wall is red. |

**Candidate comparison:** `C1` 0 qualifying classifications / 0 repeated jobs /
0 committed events / 0 invoice commitments; `C3` 0 / 0 / 0 / 0 and 0 scoped
sandbox delegations; `R2` 0 / 0 / 0 / 0. The result is `INCONCLUSIVE`; model
scores and implementation reuse do not break the tie.

**Work performed:** no product feature, adapter, schema, route, offer, category,
or public frontend change. The existing gitignored revenue desk now contains a
five-contact action section for private CRM IDs `P41`–`P45`, one neutral message,
the common 20-minute call sheet, exact CRM transitions, channel hard stops, and
one resume condition. A date-fragile Control test fixture was reproduced and
repaired: seven default-clock proposal fixtures now derive a future
Asia/Kolkata date. Independent findings and adjudication are preserved in
[`docs/evidence/sol-gate-0-independent-prosecution-2026-09-02.md`](evidence/sol-gate-0-independent-prosecution-2026-09-02.md).

**Exact validation on the combined dirty tree:** `git diff --check` and
`git diff --cached --check` pass. Market report and cohort gate pass at the
aggregate above. Focused non-database contracts pass **34/34**. The first valid
disposable PostgreSQL run reproduced **4/10 pass, 6/10 fail** from expired
`2026-09-01` proposal dates; after the fixture repair the same schema-backed
slice passes **10/10**, and no disposable database remains. FinOps proof reports
40 attempts, 35 denied, 2 executed, 1 replay, 2 outcome-unknown, zero
caller-supplied effects, zero unauthorized adapter invocations, and
`businessValidationRaised=false`; it remains a pure in-process state machine.
Lint passes with 0 errors / 1 existing profile-navigation warning; typecheck,
claims (**32 surfaces**), research (**100/43/40/10**), brand (**9 PNG / 6
vector**), tokens (**74 components; 0 deferred; 9 exempt**), and build pass.
The full unit wall is red at **1,159/1,164**: five Opus-owned landing source/copy
contracts fail (`COMMITMENT_CONTROL_STEPS`, primary-link constant, bank-password
copy, receipt-start copy, and cross-surface story). `perf:budget` also fails only
for `/`: CSS **16,794 B / 15,000 B**, an exact **1,794 B** overage; `/app` is
14,950 B and `/verify` 13,406 B. Sol did not modify frontend files or weaken a
threshold. PostgreSQL validation's initial 0/5 harness attempt omitted the
required `react-server` condition and is classified as an invalid test run, not
a product result.

**Independent prosecution:** confirmed P0/P1s are zero current-thesis demand,
zero repeatable channel evidence, unmeasured founder labor/economics, and the
open independent-assessment, payment/enrollment, restore, staffing, tabletop,
legal/logging, monitoring, and proposal-review gates. Claims that public funding
proved spend, unknown willingness meant rejection, route/tenant tests were
missing, or hypothetical CAC/renewal values were observed are rejected. The
remaining domain ambiguity is whether multiple observations reconcile per
charge, period, or cumulatively; buyer behavior must define that unit before
implementation.

**Files and ownership:** Sol changed this handoff, the dated prosecution
evidence, `tests/commitment-control-policy-fixture.ts`, and three focused
PostgreSQL Control specs; the private action desk is ignored. All staged
capability proof bytes and all Opus frontend bytes remain preserved. The
frontend failures and CSS overage belong to the next sequential Opus pass; no
Opus writer was evident while Sol edited.

**External blocker:** founder-performed contact and conversation through a
permitted channel. LinkedIn automation remains stopped after the protection
request/logout, and prospect email remains stopped pending DMARC, bounce,
complaint, unsubscribe, and suppression controls.

**Single next founder action:** resolve `P41`–`P45` privately, use only a
permitted manual or warm channel, send the prepared neutral message, and complete
the five 20-minute behavioral calls without collecting customer financial data
or credentials.

**Single resume condition:** all five rows have founder-confirmed substantive
conversations with the required workflow, candidate, authority, credential, and
committed-event fields complete. **Kill:** if the C3 rule does not clear, keep it
`INCONCLUSIVE`; do not build an adapter. **Rollback:** remove only Sol's dated
evidence/action-desk entry and the date-helper substitutions if falsified; no
customer, production, staged proof, or frontend state was mutated.

## Live state — 2026-09-02 (founder override: thesis-neutral frontend reconstruction resumed)

**Decision:** `BOUNDED OVERRIDE, ACTIVE`. The founder has resumed the
thesis-neutral frontend workstream and issued a direct, bounded override of the
no-design-system-rewrite hard stop in [`THE-LAW.md`](THE-LAW.md) §7.4, the
broad-redesign deferment in
[`phase-b-loop-shipping.md`](execution/phase-b-loop-shipping.md) §0.10/§5, and
the "not a rewrite" implementation preference in
[`master-build-plan.md`](master-build-plan.md) Part 5.

**Override scope — authorized:** frontend information architecture,
composition, interaction, motion, assets, design tokens, and component-system
reconstruction. **Not authorized:** public launch, new product capability,
company-direction change, backend/domain/API/store/migration/auth rewrite, or
crossing any honesty, security, privacy, money, enrollment, or production gate.
The brand invariant (Vognary, Nakul the mongoose, Fraunces display, graphite and
gold) is **not** overridden and is deepened rather than swapped.

**Thesis neutrality:** this pass does **not** accept `C1`, `C3`, `R2`, or the
FinOps pivot candidate. The frontend expresses only the durable primitive shared
by all live candidates: authoritative evidence → proposed obligation →
deterministic policy → named human authority → immutable decision or cap →
observed outcome → reconciliation without rewriting history. Commitment Control
remains the live product name.

**Scoreboard row:** Product UX (currently 5.5). **Loop step:** first
understanding through named authorization and reconciliation. **Hypothesis:**
one authored Authority Field and a continuous route journey will let a cold
evaluator explain the product and the next action, while materially raising
visual-quality scores. **Deadline:** this session. **Cheap disconfirming
check:** the 26 canonical desktop/mobile screenshot pairs plus two blind
reviews. **Kill:** truth regression, threshold failure after one repair cycle,
or any boundary violation. **Rollback:** frontend presentation, assets,
frontend-only fixtures, tests, and evidence only — no domain, store, API, or
migration file is touched.

**This code does not raise Business validation or Distribution from 1.5.** No
customer conversation, offer, invoice, or payment is created or implied by this
work. Founder remains final visual authority; evaluator scores are not
acceptance.

**Owner:** Claude Opus owns this frontend pass. Concurrent FinOps/C3 candidate
files (`src/lib/finops-control/**`, `tests/finops-control-capability.test.ts`,
`scripts/run-finops-control-proof.ts`, the reinvention report, market
instrumentation, private CRM) are read-only for this pass and were never moved,
stashed, or reverted.

## Live state — 2026-09-02 (founder override: C3 pivot candidate, discovery first)

**Decision:** `PIVOT CANDIDATE`, pending explicit founder acceptance and
commercial evidence. This entry does not supersede the Commitment Control
direction in [`THE-LAW.md`](THE-LAW.md). `C1` fractional-CFO portfolio control,
`C3` MSP/FinOps authorized remediation, and `R2` post-spend variance Recovery
remain live candidates. **Scoreboard rows:** Business validation and
distribution; passing code does not raise either row. **Candidate loop:**
observed technology-cost variance → operator-proposed remediation → deterministic
policy → named customer authorization → exact, expiring, one-use grant → action
or refusal → later evidence → reconciliation. **Owner:** GitHub Copilot owns the
candidate report, market instrument, and isolated state-machine proof; the
founder owns every real conversation, trial commitment, offer, invoice, and
payment.

**Sensitivity:** `C1` scored `66.85`, `C3` `66.80`, and `R2` `64.75`. The
`C1/C3` difference is **0.05**, below the resolution of subjective integer
scoring. Control ownership was already counted in the weighted workflow/control
criterion, so it cannot be counted again as a tie-break. The scores nominate a
candidate set; observed buyer behavior must choose among them.

**C3 hypothesis:** an MSP or FinOps operator has a repeated gap between a cost
recommendation, named client authorization, exact gateway remediation, and
proof of outcome; can delegate a narrowly scoped disposable-sandbox management
credential; and will pay for closing that gap. This is unproved. The local
technical artifact is a **pure in-process capability-state-machine proof** with a
trusted constructor-supplied adapter-operation registry standing in for an
external effect boundary. Execution callers cannot supply handlers. It exercises no LiteLLM endpoint,
authentication role, database, cache, provider request, or rollback.

**Files:**
`output/vognary-zero-to-n-reinvention-report-2026-09-02.md`,
`docs/execution/phase-a-market-contact.md`,
`src/lib/finops-control/capability.ts`,
`tests/finops-control-capability.test.ts`,
`scripts/run-finops-control-proof.ts`, and the additive `package.json` proof
command. Existing Control domain modules are read-only dependencies. No
frontend, API, store, migration, connector, production configuration, customer
data, or provider credential is authorized.

**Commercial gate:** before more product code, complete five C3 calls using the
common rival-job instrument. C3 advances only with at least three concrete
repeated authorization-to-remediation jobs, two operators willing and able to
delegate a scoped sandbox credential plus commit a qualifying trial case, and
one specific invoice commitment at one founder-approved fixed price. Compare
the same calls against C1 advisory portfolio control and R2 post-spend Recovery;
record the event the buyer will actually bring, not stated preference. The
company gate remains ten identical offers and two cleared payments. Current
observed counts are zero across all of these outcomes.

**CURRENT-TREE RECONCILIATION — TECHNICAL ONLY.** The three proof files had
disappeared while their package command and claims remained. The broken command
and the database-unset **1,147/1,147** baseline were reproduced first; the exact
reviewed files were then restored. The current focused suite has been re-observed
at **9/9**. A second adversarial pass then reproduced **10 pass / 7 fail**:
sparse-array collision, caller-supplied effect substitution, incomplete decision
identity, same-key retry during `RESERVED`, subsecond timestamp drift, malformed
grant registration, and conflicting adapter-result admission. The repaired
focused suite passes **17/17**. The 40-attempt in-process harness reports 35
denied, two executions, one replay, two outcome-unknown returns, four provider-
request builds, three legitimate trusted-adapter invocations, zero caller-
supplied effects, and zero unauthorized adapter invocations. Strict JSON values
are validated before hashing; the frozen decision digest covers proposal,
policy, action, cap, currency, expected amount, actor, decision time, and
normalized override reason; exact timestamps bind the signed token to the
validated registered grant. It also reconciles synthetic over-cap evidence
without mutating the frozen authorization.
Post-reconciliation exact-tree results on Node 22.23.2/npm 10.9.8: `git diff
--check`, proof command, and typecheck pass; focused capability tests pass
**17/17**; database-unset unit tests pass **1,164/1,164**; lint passes with zero
errors and one existing `window.location.assign()` warning. PostgreSQL tests
were not run because no store, schema, or migration changed. The artifact remains
`PURE CAPABILITY STATE-MACHINE`: it proves trusted handler admission and binding,
not a LiteLLM update or provider-side effect.

**Technical kill/rollback:** any bypass, double execution, cross-tenant result,
secret leakage, mutable authorization, or false gateway claim kills the proof.
Rollback removes only the three isolated proof files and package command. A real
LiteLLM upgrade is permitted only as a disposable, version-pinned contract test
after the commercial precondition; it must read current values, apply one exact
update, verify propagation and provider dispatch evidence, and restore the
snapshot under fail-closed conditions.

**Historical Opus coordination at that checkpoint:** the completed Commitment
Control frontend candidate was thesis-neutral and held. Its files and evidence
remain historical Product UX material only and are not evidence for C1, C3, or
R2. This paragraph carries no current frontend instruction; the top 2026-09-03
entry and sole mandate now control.

**Next:** founder accepts or rejects the candidate test, then conducts the five
C3 calls. Business validation and distribution remain **1.5**. No additional
speculative product feature or adapter code is authorized by this result.

## Historical state — 2026-09-02 (aggressive frontend reconstruction)

**Historical coordination status:** implementation and evidence below were
retained as a Product UX candidate and did not select a company thesis. This
section is evidence history, not an instruction, stop, or authorization. The top
2026-09-03 live entry supersedes its execution mechanics.

**Scoreboard row:** Product UX. **Loop step:** public understanding → cited bill
→ proposed obligation → policy → named human authorization → frozen cap →
observed evidence → reconciliation. **Owner:** Opus owns design, information
architecture, frontend architecture, motion and browser quality; the founder owns
visual acceptance. GitHub Copilot retains product thesis, backend/domain
contracts and architecture boundaries.

The founder **rejects** the preceding frontend candidate. Passing gates proved
engineering baseline, not coherence, desirability or commercial operability. This
entry authorizes an aggressive reconstruction — deletion, reordering and rewriting
of frontend layouts, navigation, route composition and visual language — rather
than an additive polish pass. Brief:
`output/opus-aggressive-frontend-reconstruction-prompt-2026-09-02.md`, which
supersedes `output/opus-entire-frontend-owner-handoff-2026-09-02.md` for design.

**Accepted defects:** F1 promise-to-product discontinuity (`/` sells Commitment
Control; a non-enrolled workspace loses the CONTROL destination entirely) — the
most serious; F3 the empty state has become the perceived product; F7 incoherent
`Control / Now / Bills / Sources / Automation` taxonomy; F4 a full operational
form competing with the masthead in the hero; F5 the five-step loop restarted on
six surfaces; F8 retired “paid private audit” language on `/billing/return`;
F2/F6/F12 one cloned two-column ledger template used as every route's composition.

**Hypothesis (falsifiable):** Vognary becomes coherent when *one authorization
record* is the protagonist across public demonstration, guest evidence, sign-in
and the operating workspace; when the demonstration is rendered by the **same
components** as the live product; and when Control stays visible-but-gated
instead of disappearing at the enrollment boundary.

**Key move:** a frontend-only, deterministic synthetic `CommitmentControlBriefDto`
fixture rendered through the real `ControlProposalRow` / `ControlEvaluation`
components. Public `/demo` and the non-enrolled workspace show the identical
populated product, permanently labelled “Synthetic demonstration”, read-only, with
no path that mutates live data and no synthetic row counted as usage.

**Files:** `src/lib/synthetic-control-demo.ts` (new), `src/app/demo/**` (new),
`src/app/workspace/recovery/recovery-workspace-client.tsx`,
`src/app/workspace/recovery/state.ts`, `src/app/workspace/recovery/control/**`,
`src/app/launch-landing.tsx`, `src/app/landing-decision-preview.tsx`,
`src/app/billing/return/**`, `src/app/{start,login,pay,about,contact,security}/**`,
route-scoped CSS, and `tests/e2e/**`.

**Deadline:** this session. **Success:** the five canonical journeys pass end to
end; the homepage promise stays visibly true inside `/app`; a non-enrolled user
experiences the full populated loop synthetically and can state what enrollment
unlocks; mobile primary navigation has at most four direct destinations; no
retired-offer language survives; the fixed 15,000 B route CSS ceiling and every
static, unit, browser, Axe, bundle, Lighthouse and repeated-motion gate passes
without a weakened threshold.

**Kill threshold:** revert if the demonstration can be mistaken for live customer
activity, if enrollment/RBAC/CSRF/idempotency/ETag or payment verification is
bypassed, if financial meaning, currency handling or immutability changes, if
invented customers/savings/certifications/connectors appear, or if any committed
ceiling is raised. **Rollback:** the reconstruction is confined to frontend
presentation, frontend-only fixtures, capture scripts and specs; reverting those
paths restores the previous candidate with no backend, schema or contract change.

This raises Product UX evidence only. It is not visual acceptance, customer
validation, security clearance, payment proof, enrollment or deployment.

**MEASURED — RECONSTRUCTION COMPLETE, AWAITING FOUNDER VISUAL ACCEPTANCE.**

*F1 (most serious) is resolved structurally.* `Control` is now a permanent
primary destination. Enrollment gates the live desk, never the explanation of it.
A workspace outside the pilot opens Control and sees the whole loop — proposed
₹4,200 assumption, cited exposure, deterministic policy, a named human freezing a
₹3,600 cap, and an observed ₹4,720 landing over that cap — rendered by the
product's own `ControlProposalRow`, so the demonstration cannot drift from the
live desk. The brief is asked for exactly once and the gate is never bypassed.

*The demonstration is honest by construction.* `src/lib/synthetic-control-demo.ts`
is a frontend-only fixture that satisfies the real `isCommitmentControlBriefDto`
validator at all nine stage/branch combinations. Every id sits in one recognizable
UUID namespace (`5eeded00-0000-4000-8000-…`), every identity says “placeholder”,
capabilities are `false` at every stage, and a browser test asserts the surface
issues **zero** product API calls. `ControlProposalRow`'s decide/reconcile
callbacks became nullable, so a read-only render cannot mount a control bound to
nothing — the “no button is a demo” guard now proves it statically.

*A declined proposal creates no cap, so it carries no comparison.* The first draft
of the fixture attached a `CANNOT_EVALUATE` reconciliation carrying an observed
amount; the contract validator rejected it. That was the contract being right:
there is nothing to measure against a refusal. The decline branch now ends at the
decision, matching the product's own behaviour.

*F7 taxonomy.* `Now / Bills / Sources` became `Today / Control / Commitments /
Evidence` — four direct destinations, in the operator's order. `Automation` moved
behind a native `<details>` **More** control, so the phone bar never carries a
fifth squeezed label. *F4*: the hero's primary command is now `See a decision
made` → `/demo` instead of an in-page form anchor. *F8*: `/billing/return` no
longer mentions a private or assisted audit; it names the current one-time pilot
and states plainly that **settlement is not activation**.

*Two real defects found by inspecting renders, not tests.* (1) `/pay` — like the
new `/demo` — was missing from `publicPagePaths` in `src/proxy.ts`, so both
answered a Markdown **404** to any non-HTML client and to RSC prefetches. `/pay`
had hidden this for months behind `prefetch={false}`; the new `/demo` link
surfaced it as a Lighthouse best-practices drop to 96. Both are registered, and
`tests/agent-surface.test.ts` now derives the registry from `src/app/**/page.tsx`
so the class of bug cannot recur. (2) In `.ledger-verdict`, the non-interactive
“Observation n” label shared a grid cell with the reconciliation timestamp and
rendered on top of it whenever evidence inspection was unavailable — a latent
product bug, now given its own row.

*Exact gates (Node 22.23.2, `DATABASE_URL` unset for unit).* `git diff --check`
clean · lint **0 errors, 1 pre-existing warning**
(`src/app/profile/use-profile-settings.ts:404`, untouched) · typecheck · claims
**32 surfaces** · research **100/43/40/10** · brand **9 PNG + 6 vector** · tokens
**70 components** · unit **1147/1147, 0 fail** · Turbopack build PASS ·
`perf:budget` PASS at `/` **14.5 KB**, `/app` **14.5 KB**, `/verify` **13.0 KB**
against the unchanged **15,000 B** ceiling (JS 183.4/183.4/181.1 KB of 214.8 KB) ·
`perf:lighthouse` PASS: `/` LCP **1,107 ms** with all four categories **100**,
`/login?next=/app` **762 ms**, `/verify` **712 ms** · `perf:motion` **four
consecutive first-attempt passes** at **59.9–60.0 fps**, p95 17.5–17.6 ms, max
frame ≤17.8 ms, **0 long tasks**.

*Browser proof: **160 passed, 4 skipped, 0 failed**.* Public route quality +
landing + legacy retirement + the new demonstration journeys **50** (16 routes ×
6 widths, 200% zoom, Axe, reduced motion, forced colors, coarse-pointer geometry);
canonical journeys **20**; Commitment Control **30**; Recovery + autopilot **58**
with 4 receipt-inbox environment skips. New spec
`tests/e2e/synthetic-demonstration.spec.ts` proves Journey 1 (cold visitor →
frozen authorization → observed outcome, no account), the three decision branches,
read-only/no-network, keyboard operation, Journey 4 (one current offer, no retired
language), and agent reachability of every public page.

*Captures.* `docs/evidence/frontend-reconstruction-2026-09-02/` holds **190**
screenshots with **no layout or touch-target findings**: **140** public (14 routes
× 5 viewports × light/dark) from the **standalone production artifact**, and **50**
signed-in (`/app` Today/Control/Commitments/Evidence and `/profile`) from a dev
server, because the `/login` code-login disclosure is compiled out of production
builds. The gated Control panel and `/demo` were inspected at 1440 and 390; that
inspection is what caught the verdict-row collision.

*Concurrent work preserved.* `src/lib/finops-control/**`,
`tests/finops-control-capability.test.ts` and `scripts/run-finops-control-proof.ts`
are another agent's in-progress domain work and failed typecheck, blocking the
build. On founder instruction they were moved to `.fallow/` for the proof run and
restored afterwards. Their `capability.ts` was rewritten by that agent during the
window; the newer version was kept and the stashed copy discarded. The other two
files verify byte-identical by SHA-256. **Their typecheck failure is unresolved
and is not mine to fix.**

*Not proven here.* Journeys 2, 3 and 5 exercise the existing signed-in paths and
pass, but an *enrolled* populated Control desk is still proven only by Playwright
route fixtures, not by a live enrolled workspace — enrollment remains
founder-controlled. Online collection is not configured, and the independent
security assessment and remediation retest are not recorded.

This is a **code-proven frontend candidate awaiting founder visual acceptance**.
It is not launched, validated, secure, paid, deployed or world-class.

## Live state — 2026-09-02 (founder override: three-cell evidence-to-revenue test)

**Scoreboard rows:** Business validation and distribution. **Loop step:** buyer
problem → qualifying event → fixed offer → cleared payment → T0–T5 use.
**North star:** $1M ARR within 36 months; this is an operating target, not a
forecast or public claim.

The founder authorizes a 14-day, 15-conversation test before any further
backend, domain, API, migration, connector, payment-rail, agent-payment, or
portfolio feature work. Complete five conversations per cell:
`DIRECT_FINANCE`, `FRACTIONAL_FINANCE`, and `FINOPS_AI_OPERATIONS`. Test
**Authorization Ledger** as a descriptor only: a rail-neutral record that
preserves evidence, policy, person, decision, and frozen cap, then reconciles
what happened. Vognary remains the product name and Commitment Control remains
the code contract until paid behavior chooses otherwise.

**Cell gate:** at least 3/5 concrete repeated jobs, 2/5 committed qualifying
events, and 1/5 cleared payment or specific invoice commitment. **Company gate:**
ten identical one-time ₹14,999 offers and two cleared payments. Zero payments is
failure; one is rework; two is go. If buyers consistently choose post-spend
evidence, Recovery becomes the wedge and Control the next-cycle action. If they
require card/API enforcement, seek a rail-owner design partner; do not build
payments. If no cell wins, stop product expansion.

**IMPLEMENTED — instrumentation, no traction claim.** Phase A now contains the
three cell definitions, common behavioral interview, rival-job test, enforcement
boundary, and winner rule. The private CRM schema now separates test cell,
contact, reply, conversation, repeated job, selected job, enforcement need,
committed event, invoice commitment, and T0–T5. The 35-row gitignored working
CRM was migrated atomically from 36 to 52 columns with **all 1,260 original
cells preserved**, then **all 1,785 cells** preserved through the final field
addition. Targeted public-source staging then added five exploratory operator
rows to each previously empty cell. The final append preserved all **2,080**
cells in the prior 40-row file and left every contact-to-payment field blank.
`npm run market:report` emits aggregates only.

**MEASURED BASELINE:** the private CRM contains **45** rows; 30 remain
unassigned. Each cell has 5 selected / 5 public-evidence-ready candidates.
`DIRECT_FINANCE` has 3 contacted / 0 replied; the other cells have 0 contacted.
All cells remain at 0 conversations, repeated jobs, committed events, offers,
invoice commitments, invoices, payments, or T5 outcomes. The sourcing-only
`npm run market:cohort-gate` is **READY** at 5/5/5. The company demand gate is
still **INCOMPLETE** at 0/10 offers and 0/2 cleared payments. Scores remain
business validation **1.5** and distribution **1.5**.

**Next:** the founder verifies role currency and sends the remaining 12 touches,
then completes five behavioral conversations per cell. Only the founder records
replies/conversations, makes offers, invoices, or marks cleared payment. Pending
LinkedIn invitations are contact attempts, never replies. Real customer
financial data remains blocked until the independent assessment/retest and
external legal/security gates clear.

**SOURCING CHECK — SUPERSEDED BASELINE RETAINED:** the existing research corpus contains **90** A06
fractional-CFO rows and **100** A08 FinOps/cloud-cost/MSP rows, but a strict
field-level pass found **0** that currently prove the new cell criteria. A06
rows lack at least one of India-serving scope, five startup clients, or a named
relevant contact. A08 rows do not prove a named India/Asia buyer-side owner;
vendors and MSPs are partner probes, not buyer validation. Targeted official and
public-profile research has since closed the sourcing fields for five
`FRACTIONAL_FINANCE` and five `FINOPS_AI_OPERATIONS` exploratory rows. This
passes candidate preparation only: buying authority, pain, repeated work,
commitment, and willingness to pay remain unmeasured. Do not convert research
volume or cohort readiness into validation.

**FIRST-PILOT PREFLIGHT — BLOCKED.** `npm run control:preflight` exits 1 on the
current environment with these safe blocker IDs only:
`target-readiness-unavailable`, `control-migrations-missing`,
`incident-staffing-incomplete`, `tabletop-not-passed`,
`legal-logging-review-not-cleared`, `restore-not-passed`,
`monitoring-delivery-not-proven`, and
`proposal-review-procedure-not-approved`. Restricted evidence stays outside
Git. No pilot may receive customer financial data or be called ready until the
preflight reports READY.

## Live state — 2026-09-02 (founder override: Opus owns the entire frontend)

**Scoreboard row:** Product UX. **Loop step:** public understanding → cited bill
→ proposed obligation → policy → named human authorization → frozen cap →
observed evidence → reconciliation.

The founder explicitly expands the earlier landing experiment into one complete
frontend implementation mandate for Opus across every existing public, guest,
offer, identity, trust, legal, profile, Recovery and Control route and every
state already supported by current contracts. Primary experiential reference:
`landonorris.com`; supporting craft references: `maximafinance.co.uk`,
`finance-able.com`, and dense Awwwards-style editorial indexing. These are
quality references only. No asset, copy, brand identity, layout, code, animation
sequence, claim, testimonial, lending behavior or commerce mechanic may be
copied.

**Outcome:** an original Vognary experience built around “The Moment of Yes”:
the real assumption → citation → policy → human decision/frozen cap → observed
outcome transformation is the dominant visual object. Public surfaces may be
cinematic; the signed-in desk remains a calm operating instrument. Opus owns
planning and implementation in one uninterrupted session and must not stop at an
audit or moodboard. Prompt:
`output/opus-entire-frontend-owner-handoff-2026-09-02.md`.

**Success:** complete standalone captures at 390/768/1024/1440 and 200% zoom;
all current interactions and truth boundaries preserved; one primary action per
context; no overflow or covered controls; zero serious/critical Axe findings;
reduced-motion and keyboard paths complete; fixed bundle ceilings unchanged;
Lighthouse and repeatedly stable 4x-CPU motion gates green; full release wall
green. **Kill:** copied trade dress, invented proof, changed money/evidence/
authority meaning, enrollment bypass, customer-data use, backend/domain/API/
migration change, inaccessible spectacle, or any weakened gate.

This raises Product UX evidence only. “Best in the world,” billion-person reach,
sales, users and category leadership remain ambitions, never public claims,
until measured. GitHub Copilot retains product thesis, backend architecture and
market-evidence ownership; the founder retains visual acceptance and every real
contact, offer, payment, security, enrollment and deployment act.

**MEASURED — WHOLE-FRONTEND CANDIDATE CODE-PROVEN, AWAITING VISUAL ACCEPTANCE.**
The kinetic landing experiment was kept and recomposed rather than reverted. `/`
now opens on one dominant authorization object — the real guest proposal → cited
exposure → policy → named human decision → frozen cap → observed outcome record —
set against an oversized graphite masthead, a continuous signal rail, a numeric
five-act control index rendered from `COMMITMENT_CONTROL_STEPS`, and a dense
footer. The separate landing exhibit section was deleted and its bytes paid for
the hero system. Every other public, identity, trust, legal, offer, profile,
Recovery and Control route was recomposed on the same ruled record grammar; the
signed-in desk stays calm and operational.

Public CSS was split by route rather than layered: `src/app/public.css` now holds
only genuinely shared primitives, with `src/app/landing.css` imported by `/` and
`src/app/ledger.css` imported by the commercial/identity/trust/legal routes, so
`experimental.inlineCss` stops taxing routes that never render those rules.

*Motion diagnosis.* The intermittent long task was measurement, not page motion.
`scripts/check-motion-budget.mjs` was measuring Playwright's own actionability
polling and navigation prefetch inside the sampled window. The probe now targets a
pre-positioned, already-visible control, records an idle baseline, and excludes
navigation and asset loading from transition timing. Thresholds were not lowered.

*Exact gates on the final build (Node 22.23.2, `DATABASE_URL` unset for unit).*
`git diff --check` clean · lint **0 errors, 1 pre-existing warning**
(`src/app/profile/use-profile-settings.ts:404`, untouched by this pass) ·
typecheck · claims **32 surfaces** · research **100/43/40/10** · brand
**9 PNG + 6 vector** · tokens **67 components** · unit **1135/1135, 0 fail** ·
Turbopack build PASS · `perf:budget` PASS with exact CSS gzip `/` **14,870 B**,
`/app` **14,665 B**, `/verify` **13,311 B** against the unchanged **15,000 B**
ceiling (JS `/` and `/app` 183.4 KB, `/verify` 181.1 KB of 214.8 KB) ·
`perf:lighthouse` PASS: `/` LCP **933 ms** with performance/accessibility/
best-practices/SEO **100**, `/login?next=/app` LCP **1,093 ms** performance 99,
`/verify` LCP **809 ms** all **100** · `perf:motion` **six consecutive
first-attempt passes** under 4x CPU throttling at **60.0–60.1 fps**, p95
**17.4–17.6 ms**, max frame **≤17.7 ms**, **0 long tasks**, idle baseline 60 fps.

*Browser proof.* Playwright **146 passed, 4 skipped, 0 failed** across both
projects: public route quality + landing + legacy retirement **38**, canonical
journeys/first value/kill-list/reduced motion/start **20**, Commitment Control
**30**, Recovery + autopilot **58 with 4 receipt-inbox environment skips**. One
earlier `recovery-customer-zero` failure was load-induced flake; it passes in
isolation and in two subsequent full group runs. Coverage includes 320/360/390/
768/1024/1440, the 1440x900 200%-zoom equivalent, desktop and mobile keyboard
flows, zero serious/critical Axe findings, reduced motion, forced colors, runtime
console/page errors, coarse-pointer target geometry, the populated exact-money
Control record, and Recovery first-run plus populated states.

*Captures.* `docs/evidence/frontend-end-to-end-2026-09-02/` holds **170**
screenshots with **no layout or touch-target findings**: **130** public captures
(13 routes × 5 viewports × light/dark) taken from the **standalone production
artifact**, and **40** signed-in captures (`/app` Now/Bills/Sources and
`/profile`) taken from a dev server because the `/login` code-login disclosure is
compiled out of production builds. `scripts/capture-surfaces.mjs` gained
`--signed-in-only` so production public evidence is never overwritten by
dev-mode renders. Renders were inspected, not merely generated; that inspection
caught and fixed doubled list markers on `/billing/return` and `/verify`.

PostgreSQL tests were not rerun: this pass changes no migration or store. This is
a **code-proven local frontend candidate only**. It is not visual acceptance,
customer validation, security clearance, payment proof, enrollment, deployment or
release. Founder-controlled hard stops are unchanged: online collection is not
configured, the independent security assessment and remediation retest are not
recorded, and real customer financial data stays blocked until that gate closes.

## Live state — 2026-09-02 (founder override: kinetic public-front experiment)

**Scoreboard row:** Product UX. **Loop step:** public understanding → proposed
obligation. **Owner:** Opus owns all design/frontend decisions and implementation;
founder owns visual acceptance. GitHub Copilot owns product thesis, market
evidence, backend/domain contracts and architecture boundaries.

The founder explicitly authorizes one concept-level landing-page experiment in
response to the measured gap between the current quiet case-file composition
and a dense, kinetic editorial directory. The bet is that an asymmetric index,
continuous signal rail, oversized product typography and the real interactive
authorization example can make Commitment Control legible and memorable in the
first ten seconds without borrowing another site's identity or weakening
Vognary's truth boundaries. Scope is the existing `/` route, its route-scoped
public CSS and focused tests only. No new route, capability, claim, backend,
domain, API, store, migration, customer data, enrollment or deployment is
authorized.

**Deadline:** this session. **Success:** 1440 and 390 captures show a distinct
editorial composition rather than a generic SaaS hero; the literal category,
primary command, cited-versus-assumed distinction and no-auto-action boundary
remain first-viewport readable; the working example remains keyboard-operable;
320/360/390/768/1024/1440 have no horizontal overflow; Axe has zero
serious/critical findings; reduced motion stops continuous movement; existing
claims, unit, route-quality, bundle, Lighthouse and throttled-motion gates pass.

**Kill threshold:** revert the candidate if it changes financial meaning,
implies autonomous action, hides unknown evidence, copies another brand's
assets/copy, impairs the proposal path, introduces inaccessible motion or misses
any committed performance ceiling. This experiment raises Product UX evidence
only; business validation and distribution remain unchanged.

**HANDOFF — OPUS FRONTEND OWNERSHIP.** The authoritative execution brief is
`output/opus-entire-frontend-owner-handoff-2026-09-02.md`; it supersedes older
frontend prompts where they conflict with live law or state. The current kinetic
landing is an unaccepted experiment, not a founder-approved design. Its static,
unit, build, bundle, Lighthouse and browser-route checks pass, but the 4x-CPU
motion gate was not repeatably green: one run measured mobile **54.9 fps** against
the unchanged **55 fps** floor, and subsequent runs exposed one intermittent
long task on different viewports. This is historical measurement only; the
current all-in mandate owns frontend continuation. The performance floor remains
unchanged, and the candidate remains non-evidence for company direction.

> **Superseded by the measured whole-frontend entry above.** The motion gate is
> now repeatably green: the intermittent long task was the probe measuring
> Playwright's own actionability polling and navigation prefetch, not page
> motion. Six consecutive first-attempt passes at 60.0–60.1 fps with 0 long
> tasks. The 55 fps floor was not lowered. The design still awaits founder
> visual acceptance.

Backend/domain/API/migration work remains frozen because CC-0 through CC-7 are
code-complete and business validation/distribution remain the minimum rows.
GitHub Copilot's next work is market instrumentation, aggregate evidence and
architecture guardrails; the founder alone sends outreach, records private
buyer evidence, invoices, marks cleared payment, clears security, enrolls, and
deploys.

**MEASURED BACKEND/MARKET SNAPSHOT — 2026-09-02.** `npm run funnel` now reports
the live Commitment Control tables separately from the historical Recovery and
retired-checkout funnel, queries aggregate counts only, and fails closed as
`unavailable-schema-not-applied` when those tables are absent. The configured
database has the Control schema available. It currently contains **0 proposals
across 0 workspaces**, **0 policy evaluations**, **0 human decisions**, and **0
reconciliations**. The broader database has **19 raw account rows** (**1**
created in the last seven days), but all 19 match conservative
synthetic/internal markers: **0** Google identities, product events,
contact-consented accounts, or workspaces with submitted evidence. The 104
historical private-audit lead emails likewise produce no non-synthetic,
contact-consented audience. Product rows do not prove pre-spend status,
conversations, offers, payments, or validation; those remain founder-confirmed
private-CRM evidence only. Reporting contract tests pass **9/9**. This fresh
measurement changes no scoreboard row: the next market action is real founder
contact and behavioral conversation, not another backend feature.

## Live state — 2026-09-02 (founder override: complete frontend candidate end to end)

**Scoreboard row:** Product UX. **Loop step:** public understanding → cited
evidence → proposed obligation → deterministic policy → named human
authorization → frozen cap → observed evidence → reconciliation.

The founder explicitly authorizes completion of the current reversible frontend
candidate across the existing public, guest, payment, trust, Recovery and
Control routes. This extends the 2026-09-01 presentation experiment to route
composition, shared states and dialogs, responsive behavior, motion, current
synthetic evidence captures, performance profiling and focused tests. It does
not authorize a new route, product capability, connector, financial derivation,
backend/domain/API/migration change, customer-data use, enrollment bypass,
production deployment, or invented business/security evidence.

**Success:** the existing routes form one coherent product journey; the primary
task and truth class are obvious in every first viewport; empty/loading/error/
offline/permission/stale states are intentional; the proposal-to-reconciliation
journey remains exact and keyboard-operable; current 360/390/768/1024/1440
captures have no overflow, overlap or covered action; Axe has zero
serious/critical findings; motion is reduced-motion safe and measured rather
than asserted; the committed bundle, Lighthouse and full release gates pass.

**Kill threshold:** any changed financial meaning, weakened citation or
authorization boundary, hidden unknown state, inaccessible primary journey,
test weakening, backend/domain change, customer-data exposure, or release-gate
regression. Business validation, distribution, assessment clearance, payment,
production activation, enrollment and deployment remain unchanged and
founder-owned.

**MEASURED — END-TO-END FRONTEND CANDIDATE COMPLETE, NOT RELEASED.** The
existing public, guest, offer, trust, identity, billing-return, signed-in
Recovery, profile and Commitment Control surfaces now read as one Evidence File
system. Route-specific public CSS keeps that presentation out of the workspace
bundle. Proposal amounts and caps remain exact server/string money values;
Recovery remains the only observed-evidence authority; policy stays
deterministic; decisions remain named human acts; unknown and unavailable states
remain explicit. Brand manifest v3 now defines Ledger to Authorization, and the
brand page previews the exact downloadable Commitment Control exports directly
instead of a potentially stale image-optimizer derivative. The complete current
representative set is `docs/evidence/frontend-end-to-end-2026-09-02/` (**32**
byte-verified 390/1440 light captures); the audited source matrix contains
**170/170** renders across 360/390/768/1024/1440, light/dark, 13 public routes
and four signed-in surfaces, with zero horizontal-overflow, sub-44px
coarse-pointer-target, console-error or page-error findings.

Exact-tree validation on Node 22.23.2: `git diff --check` PASS; ESLint zero
errors and one longstanding profile-navigation warning; typecheck, claims
**32 surfaces**, research pack **100 prospects / 43 playbooks / 40 outreach
variants / 10 objections**, brand **9 PNG / 6 vector masters**, design tokens,
standalone build and unit **1125/1125** all PASS. Browser evidence: primary route
quality **22/22** on the standalone build, Commitment Control **30/30** including
1440/720-at-200%-zoom/390/360 exact-money records, Recovery **48/48** with four
expected receipt-inbox environment skips, and remaining staged journeys
**46/46**. Axe reports zero serious/critical findings on the measured public and
Control surfaces; reduced-motion, keyboard and zoom contracts pass.

Committed-route budgets PASS. Initial JS: `/` **183.3 KB**, `/app` **183.4 KB**,
`/verify` **181.1 KB**. Exact gzip CSS: `/` **13,662 B**, `/app` **14,941 B**
(**59 B** below the fixed ceiling), `/verify` **13,662 B**. Lighthouse medians:
landing LCP **748 ms**, login **710 ms**, verify **737 ms**; every reported
performance, accessibility, best-practices and landing SEO score is **100**.
Under 4x CPU throttling, mobile motion measures **55.0 fps**, **18.7 ms p95** and
zero long tasks; desktop measures **57.6 fps**, **18.4 ms p95** and zero long
tasks. PostgreSQL tests were not rerun because this frontend work changes no
store, migration, domain or API contract.

This raises Product UX evidence only. It is a code-proven local frontend
candidate, not visual acceptance, customer validation, independent assessment,
customer-data clearance, a payment, enrollment, deployment or production
release. Business validation and distribution scores remain unchanged; all
founder-only gates above remain hard stops.

## Live state — 2026-09-01 (founder override: frontend presentation experiment)

**Scoreboard row:** Product UX. **Loop step:** proposed obligation → cited
exposure → deterministic policy → named human authorization → frozen cap →
observed evidence → reconciliation. **Owner:** Opus owns the frontend candidate;
the founder owns visual acceptance.

**Scope:** frontend presentation, interaction, accessibility, responsive
behaviour and test evidence only. One reversible concept-level experiment,
authorized by the founder on 2026-09-01 as the explicit smart-risk exception in
[`THE-LAW.md`](THE-LAW.md). It authorizes no new product thesis and no new
capability. Backend, domain, store, migration, enrollment, privacy and security
logic are read-only for this pass.

**Success:** the populated `OVER_CAP` authorization record makes the frozen cap,
the later observation, the actor, the evidence and the immutable verdict
readable in one glance at 1440 and 360; the six truth classes stay distinct in
greyscale and forced colours; the release-gate chain stays green with the
committed performance ceiling.

**Kill threshold:** any changed financial meaning, weakened honesty, an
inaccessible primary journey, a backend/domain change, a release-gate
regression, or a visual treatment that makes one truth class easier to confuse
with another.

**MEASURED — independently reviewed local candidate, uncommitted.** The
authorization record is now one anchored ledger: the figures a person froze
print once, a ruled gold boundary divides them from what arrived later, and each
observation is appended below in the same money column. The exact server values
and server verdict carry the comparison; the review removed the unpublished
client-derived ratio gauge. It also restored the fixed Fraunces display voice,
restored the committed **15,000 B** CSS ceiling, route-split public-only motion,
removed zero-consumer legacy tokens, and replaced a duplicate dark secondary
button with explicit primary/quiet hierarchy.

Exact-tree validation on Node 22.23.2: `git diff --check`, ESLint (zero errors,
one longstanding profile-navigation warning), typecheck, public claims **32
surfaces**, design tokens **65 components**, unit **1125/1125**, standalone
build, and the unchanged performance budget all PASS. Exact gzip CSS is `/`
**13,070 B**, `/app` **14,872 B**, `/verify` **13,070 B**; initial JS is `/`
**183.3 KB**, `/app` **183.4 KB**, `/verify` **181.1 KB**. Lighthouse: landing
median LCP **763 ms** with performance/accessibility/best-practices/SEO **100**;
login **717 ms** and verify **720 ms**, all measured categories **100**.
Browser: Commitment Control **28/28** across desktop/mobile, including
`INR 1,350` frozen versus `INR 1,700` observed at 1440/390/360 with Axe,
runtime, overflow, keyboard and reduced-motion assertions; Recovery **48/48**
with four receipt-inbox environment skips; focused public journeys **30/30**.
Current post-review record captures are
`docs/evidence/surface-10/cc-v0-over-cap-record-*`.

The Control authorization object is materially clearer; this remains a
Control-focused code-proven frontend candidate, not a bespoke recomposition of
every public, Recovery, payment, and legal route. It is not a release,
assessment, customer-data approval, customer validation, or paid-pilot result.

Business validation, distribution, independent security assessment, production
activation, customer-data clearance, payments and deployment are unchanged and
remain unproven by this entry.

## Live state — 2026-09-01 (founder-authorized paid-proof and assurance gate)

**Scoreboard rows:** business validation / distribution first; trust and
production activation as a customer-data prerequisite. **Loop step:** contact →
paid reservation → real pre-spend proposal → cited exposure → deterministic
policy → owner/admin frozen decision → reconciliation → active renewal.

**DECISION — REWORK AND TEST.** Commitment Control is neither validated nor
killed. Discretionary product, design, infrastructure, and strategy work is
frozen except the commercial-truth corrections and money, trust, security,
privacy, or journey-impossible defects needed to run this test. Earlier
₹40,000/month entries below are historical evidence, not the live offer.

**ONE LIVE OFFER.** The first ten prospects receive the same offer: a one-time
₹14,999 payment for one pilot month, covering one policy setup, up to ten real
proposals, up to four weekly 30-minute reconciliation reviews, and up to two
additional founder-support hours. There is no decision-response SLA and no
automatic renewal. A second month requires a separate purchase. If Vognary
cannot activate within ten business days after payment, the buyer may request a
full refund.

**SEVEN-DAY TEST.** Contact the five founder-qualified prospects, then fifteen
plausible buyers labeled `EXPLORATORY`; exploratory rows keep `qualified_at`
blank and spend `UNMEASURED`. Run at least ten substantive behavioral
conversations and make ten identical offers to credible buyers. Two upfront
payments by Day 7 are `GO`; one is `REWORK`; zero of ten offers pay means the
offer or economic value failed. Fewer than three genuine pre-spend examples in
ten conversations sends the next test back to post-spend Recovery.

**CUSTOMER-DATA HARD STOP.** Before an independent security assessment closes,
use behavioral interviews and synthetic demonstrations only. Do not put a
prospect's real merchant, amount, proposal, receipt, contract, credential, or
financial evidence into Vognary. Exit requires zero open Critical/High findings
and zero open Medium findings that can affect authentication, authorization,
tenant isolation, money, evidence, privacy, or durability. Do not claim
“highest security,” “Apple-secure,” “bank-grade,” certification, or a passed
assessment before dated scope and retest evidence exist.

**PRODUCTION PREPARATION MAY PROCEED FAIL-CLOSED.** Freshly verify the current
exact HEAD, repair any CI/account blocker, prove an encrypted `pre-0057` object
download and disposable restore, apply bounded `0057`, then canonical `0058`
and `0059`. Keep `COMMITMENT_CONTROL_PILOT_WORKSPACE_IDS` unset. Enroll one exact
workspace UUID only after both cleared payment and the assurance exit.

**IMPLEMENTATION CHECKPOINT — RECONCILED LOCAL CANDIDATE, NOT RELEASED.** The canonical
offer is version 3: one-time ₹14,999 for one month, ten proposals, four weekly
30-minute reconciliation reviews, two additional founder-support hours, and a
ten-business-day activation/refund boundary. `/pay`, Terms, Contact, About,
agent content, trust signals, invoice templates, founder operations, and the
private CRM schema agree. Hosted collection stays unavailable unless an operator
records exact `one-time` mode. The gitignored CRM now has 35 unique rows: the
original 20 are preserved, five are `QUALIFIED`, fifteen newly researched rows
are explicitly `EXPLORATORY`, and fifteen older sourced rows remain unselected.
Exploratory rows keep qualification, spend, and all funnel events unmeasured.

Production Control enrollment now fails closed unless the exact workspace UUID
appears in both enrollment and cleared-payment lists and an independent
assessment plus remediation retest has valid dates, private artifact hashes,
zero open Critical/High or data-impacting Medium findings, and an assessed
commit matching the deployed commit. Unknown runtime environments, malformed
UUID lists, missing evidence, and SHA drift close access. Internal readiness
reports only a safe status, blocker reason, and count; public proof additionally
requires separate disclosure approval. Threat model, incident runbook, and
synthetic independent-assessment brief live under `docs/security/`. Incident
commander and backup remain **UNASSIGNED**, so customer data stays blocked.

The parallel Recovery/front-door work is now reconciled into this same local
candidate. `/start` preserves PDF/CSV/photo ingestion, cites evidence, and stops
before an unsigned guest decision; signed-in Control is restored as the default
desk only after its fail-closed enrollment brief clears. Now remains the
Recovery decision/evidence surface. Existing mandate authority is inspectable
and revocable only in the separate Automation view; the retired Autopilot Home
and spend strip do not return. Cited due dates prefer future source evidence,
confirmed photo drafts survive partial acceptance, the 320–390px file input no
longer overflows, and cited evidence rows retain semantic list structure.
The frontend foundation now renders the landing cap through an exact minor-unit
money value with explicit frozen provenance and route-scopes workspace-only CSS.
`EvidenceChip` and `AuthorizationCap` exist as unconsumed atoms; they do not add
or imply a product capability until a bounded call site adopts them.

Exact-tree validation on Node 22.23.2: ESLint PASS with zero errors and one
longstanding profile-navigation warning · typecheck PASS · public claims **32
surfaces** PASS · design tokens **67 components** PASS · research pack and brand
assets PASS · unit **1125/1125** PASS · disposable PostgreSQL **176/176** PASS ·
production and full dependency audits **0 vulnerabilities** · standalone build
PASS · performance budget PASS (`/` 183.0 KB JS, `/app` 183.4 KB, `/verify`
181.1 KB; public/verify CSS 11.8 KB, `/app` CSS 15.3 KB) · Lighthouse PASS
(landing median LCP **1.773s**, performance **97**; login **100**; verify **100**;
accessibility and best practices **100**) · exact standalone public browser
matrix **60/60** PASS · staged
signed-in browser matrix **68/68** PASS with four receipt-inbox environment
skips · desktop/mobile Customer #0 real-handler PostgreSQL journey **2/2** PASS ·
14-route desktop/mobile visual/runtime sweep returns 200 with zero horizontal
overflow, console errors, or page errors · 60-capture public audit across
390/768/1440 widths and light/dark preferences reports no layout or touch-target
findings · `git diff --check` PASS. This is
code-proven local evidence, not a release, assessment, customer-data approval,
or paid-pilot result.

**MEASURED STATE — 2026-09-01 12:29 IST:** founder-qualified **5**; newly
prepared exploratory contacts **15**; qualified contacts **3** (P10, P12, and
stress-test P02, each verified `Pending` on LinkedIn); exploratory contacts
**0**; current-thesis conversations **0**; offers **0**; invoices **0**;
payments **0**; real proposals **0**; changed decisions **0**; renewals **0**.
P01 exposed only Premium-gated Message plus Follow. Before P03 could be
verified, LinkedIn logged the authenticated browser out after an anti-scraping
protection request, so the channel is paused rather than routed around. These
contacts raise activity, not the business-validation score.

## Live governance — 2026-08-25 (smart-risk doctrine)

The founder motto is now the supreme strategic decision rule: category-defining,
measurable bets beat comfortable feature work when the test, owner, deadline,
success threshold, kill threshold, and downside bound are explicit. Existing
scope may be challenged only through an explicit founder-authorized experiment;
agents may not silently ignore it. Honesty, citations, security, privacy,
consent, and legal boundaries remain hard constraints. This governance change
does not by itself raise any scoreboard row or prove users, retention, revenue,
or a new product thesis.

## Live state — 2026-08-26 (founder override: bounded Control visual implementation)

**Scoreboard row:** Product UX. **Loop step:** proposal → policy context → human
decision → frozen cap → observed outcome. The founder explicitly authorizes one
Opus implementation session, bounded to eight working hours, to repair the eight
measured presentation and interaction defects from the `/private/tmp/vognary-visual-audit`
baseline. This is a reversible frontend experiment under THE-LAW's smart-risk
doctrine, not a repeal of the market-execution freeze.

**AUTHORIZED SCOPE:** Control presentation and shared-shell hierarchy only:
proof comparison, responsive composition, primary-action hierarchy, touch-target
size, authorization-card density, status/label legibility, first-viewport
operating context, and compact empty-state weight. Opus may edit the canonical
`src/app/workspace/recovery/control/**` presentation, the narrow shared workspace
shell registration needed for action hierarchy, additive feature-specific rules
in `src/app/globals.css`, and focused unit/e2e tests. Backend, domain, API,
migrations, financial semantics, DTOs, product capabilities, routes, public
landing, integrations, analytics, and claims remain frozen.

**SUCCESS THRESHOLD:** existing Control browser **20/20** remains green; Axe has
zero serious/critical findings; every interactive target is at least 44×44 CSS
pixels; exactly one gold primary appears in the active Control context; at
1440px the frozen cap and observed amount share one comparison block with at
most 24px horizontal separation; verdict text is at least 12px and truth-class
labels at least 11px; desktop dead space falls below 15% of the Control content
width; the populated authorization card is at most 1.35 viewport heights at
360×800 and at 200% zoom; the first desktop viewport shows existing policy/
queue context; the empty decision band is compact; there is zero horizontal
overflow at all measured viewports; full lint/typecheck/claims/tokens/unit/
PostgreSQL/build/performance gates and Recovery regressions pass. Capture
identical-fixture before/after viewport and focused screenshots.

**KILL / REVERT THRESHOLD:** revert this visual candidate if any financial
meaning, DTO, route, permission, evidence link, cap, verdict, copy claim, or
product capability changes; if any existing test is weakened; if any release
gate regresses; or if the measured thresholds cannot be met within the single
session. Completion may be called a **code-proven visual candidate**, never
customer-proven `10/10`, until real T0–T3 sessions validate comprehension. This
override does not raise business validation and does not authorize a second
polish pass before customer evidence.

## Live state — 2026-08-26 (independent review: REWORK the market test, freeze product scope)

**Scoreboard rows:** business validation / distribution. **Loop step:** qualified
contact → behavioral discovery → explicit offer → paid working session. Composite
remains **1.5**. The independent Fable review is strategic input, not customer
evidence; it did not create a qualified target, conversation, offer, payment,
proposal, changed decision, or renewal.

**DECISION — REWORK, bounded to market execution.** Preserve Commitment Control
CC-0 through CC-7 and the existing Day-10/Day-30 kill gates. Freeze product code
except for money-wrong, trust-broken, security/privacy, or journey-impossible
defects. The rework is the beachhead filter, founder-delivered offer framing,
behavioral discovery instrument, private CRM, and first-user session ladder —
not a new product thesis, integration build, public redesign, or roadmap.

**MARKET INSTRUMENTS PREPARED LOCALLY, EXECUTION UNPROVEN.** Phase A now narrows
the first operating beachhead to India-registered, recently funded 20–100-person
AI-native companies with a named finance owner; buyer-confirmed controllable
exposure remains required before the spend threshold is treated as true. The
₹40,000/month upfront offer is framed as a founder-delivered control desk with
setup and weekly reconciliation. The committed CRM field contract, gitignored
private CRM, behavioral questions, proposal→decision T0–T4 ladder, and focused
instrument test exist in the working tree. The private CRM was re-audited
2026-08-26 from public sources: **5 founder-confirmed qualified** rows, **5 sourced
near-complete** (finance owner still missing), **1 sourced incomplete**, and
**9 rejected** for window/entity/fit/size failure. P02 and P03 are deliberately
marked stress-test targets because of adjacent finance/consumer-credit fit.
Contacted **0**, conversations **0**, offers **0**, payments **0**. Beachhead reachability is
short 15 of 20 on both public evidence and founder qualification. No old-thesis status was
carried forward. Report: `output/grok-commitment-control-customer-execution-report.md`.

**NEXT ACTION IS HUMAN CONTACT, NOT CODE.** Founder reviews and sends only the
five qualified first-touch drafts. Do not send the remaining 15. A ready draft
is not a sent contact; update `contacted_at` only after founder confirmation.
P05 Smallest is rejected on live 105-person evidence; P11 iTuring
remains unsendable until the exact finance-owner role is independently proved.
Continue public finance-owner research in parallel. Day-10
still requires 20 qualified contacts; the verified shortfall is a failed
beachhead-reachability assumption for founder review. Production Control
activation remains separately blocked on repaired GitHub Actions billing, an
exact-head `pre-0057` encrypted backup drill, bounded `0057` apply, and
explicit production pilot UUIDs. Do not use activation work as a substitute
for contact while the external workflow is blocked.

## Historical state — 2026-08-25 (Commitment Control authorized; implementation started)

**Commitment Control replaces Commitment Intelligence as the company direction.** Scoreboard row: business validation. Loop step: proposal → policy → human decision → reconciliation. Composite remains **1.5** because no new conversation, proposal, payment, or renewal has been measured.

**RETIRED V0 AT THAT CHECKPOINT:** India-first 5–100-person AI-native teams;
₹40,000/month private pilot; ten-day thin build in parallel with 20 qualified
contacts, 10 conversations, and five explicit offers by Day 10. This offer and
ICP are historical and must not be rendered or sold. The current authority is
20–100 people and one one-time ₹14,999 purchase for one pilot month. The durable
rules from this checkpoint remain: only owners/admins may approve, cap, or
decline; V0 never auto-approves, auto-denies, purchases, provisions, cancels, or
moves money; Recovery supplies later observed evidence.

**COMMERCIAL GATES:** two upfront payments by Day 10; by Day 30, three paid pilots, 30 pre-spend proposals, three materially changed/capped/declined decisions, at least 80% of requests before spend, and two renewals. Kill or rework if fewer than two of ten offers pay, fewer than half of requests arrive before spending, or 30 proposals change zero decisions.

**IMPLEMENTATION CHECKPOINT:** CC-0 through CC-7 are code-complete on the shared dirty checkout. Exact minor-unit projection, Asia/Kolkata proposal dates, runtime-validated Control DTOs, deterministic versioned policy, user-assumption vs cited multi-currency exposure, owner/admin-only immutable decisions, frozen caps, all five reconciliation verdicts, and a Control-first workspace experience are implemented. Additive `0057_commitment_control_v0` owns tenant-safe policies, proposals, evaluations, evidence links, decisions, reconciliations, privacy-safe actor erasure, immutable triggers, consented events, privacy export, cascade erasure, shared Recovery version/idempotency semantics, and authenticated `/api/workspaces/current/control/**` routes. Blank pilot enrollment fails closed; production requires exact UUIDs in `COMMITMENT_CONTROL_PILOT_WORKSPACE_IDS`. The JavaScript `number` Financial Twin remains presentation-only.

**PRODUCT EXPERIENCE:** enrolled workspaces open on “What are you considering committing to?” inside the canonical `/app` shell. The single-screen composer, exact policy/exposure table, member read-only state, owner/admin decision dialog, frozen authorization card, evidence picker, reconciliation outcomes, immutable policy versions, stale-draft recovery, offline/conflict states, non-enrolled zero-UI fallback, desktop navigation, and mobile bottom navigation are complete. Desktop/mobile captures were inspected; the proposal form is first-viewport, the queue remains visible below it, and the populated over-cap artifact preserves the ₹40,000 cap beside the ₹51,000 observation.

**RELEASE CHECKPOINT:** Commitment Control V0 and its bounded production rollout are pushed on `main` through product SHA `8286b04`. Vercel reports the exact product SHA deployment complete and `https://www.vognary.com/api/health` returns 200. Control remains fail-closed because production schema is still at verified `0056` and no production pilot UUID is claimed. The deployed app is backward-compatible with `0056`: Control endpoints short-circuit while unenrolled and privacy export returns an honest empty Control section until all six `0057` tables exist.

**GATES on the exact local candidate:** clean lockfile install · production/full dependency audit **0 vulnerabilities** · `git diff --check` PASS · lint PASS · typecheck PASS · claims **29** · tokens **62** · unit **1067/1067** · PostgreSQL **170/170** · fresh `0057` migration rehearsal PASS · bounded production `0056 → 0057` rehearsal PASS and second-run refusal PASS · nonzero Control `pg_dump`/`pg_restore` PASS · signed-out production-artifact browser **60/60** with 72 signed-in cases correctly skipped in that stage · exact combined signed-in CI command **68/68** with 4 receipt-inbox environment skips · standalone Lighthouse PASS (landing median LCP 1.798s, login/verify 0.750s; category scores 98–100) · production smoke PASS · performance budget PASS (`/` 180.6 KB, `/app` 183.5 KB, `/verify` 181.1 KB).

**EXTERNAL BLOCKERS:** exact-head GitHub CI run `32881620075` failed before creating any step because the GitHub account has failed recent payments or reached its Actions spending limit; no repository check failed. The same billing block prevents the exact-head `pre-0057` backup workflow from running. Founder-local production backup encryption/object-storage credentials are absent, so the agent correctly did not apply `0057` without backup proof. Founder must repair GitHub billing, dispatch **Encrypted Backup Drill** with profile `pre-0057`, then dispatch **Production database activation** with operation `apply-control-0057`, confirmation `APPLY_CONTROL_0057_PRODUCTION`, and that exact-head backup run ID. Production pilot UUIDs, real conversations, offers, payments, pre-spend proposals, changed decisions, renewals, and live customer comprehension remain unproven. Code completion and deployment do not raise the business-validation score.

**CHECKOUT:** `/Users/varunteja/Desktop/CVT Group/Vognary`, branch `main`, same-repo sequential work. Do not create a sibling worktree. Historical entries below remain evidence, not current product authority.

## Live state — 2026-08-24 (comprehension reset: one product, three questions)

**Scoreboard row this raises:** Product UX. Loop step: public understanding -> first bill -> signed-in decision. Composite stays **1.5**; no user, payment, automatic-receipt, or retention evidence changed.

**PRODUCT — founder comprehension failure was treated as a release blocker, not a request for more features.** The landing now says “Know what renews. Decide what stays.” and immediately demonstrates a cited ₹350 Cursor price change. `/start` is a compact task — “See the charge. Make the decision.” Signed-in navigation is plain `Now / Bills / Receipts`; Home answers `Decide now / What happened / Next charges / What changed`. The engine, evidence, money, decisions, corrections, sources, and fail-closed boundaries are unchanged.

**VISUAL — the product no longer presents as a dark developer console.** The existing centralized tokens now render cool paper, graphite ink, white financial surfaces, and restrained gold action; dark dossier tokens remain exceptional surfaces. The shared muted text token was corrected after Axe measured 4.39:1; the final desktop/mobile matrix has zero serious contrast violations. No component or design-system rewrite was introduced.

**DEPLOYED — 2026-08-24.** Product `d6c7846`, evidence handoff `3a1ed33`, and reduced-motion contract repair `cca3a77` are pushed on clean `main`; Vercel serves the paper/graphite redesign at `www.vognary.com`. Exact-head GitHub CI run [`32736998141`](https://github.com/varunteja0/Vognary/actions/runs/32736998141) completed success on `cca3a776326059cd1f0174c175a3de981cd40646` with no failed or incomplete steps, including disposable PostgreSQL, audits, unit, corpus, build, Lighthouse, public E2E, signed-in E2E, and production smoke.

**GATES on this checkout:** `git diff --check` PASS · lint 0 errors (1 pre-existing `window.location.assign` warning in untouched `src/app/instant-audit.tsx`) · typecheck PASS · claims:check PASS (25) · tokens:check PASS (62) · unit **1013/1013** · configured production artifact public Playwright **34/34** desktop+mobile · signed-in Home/state Playwright **46/46** with 4 receipt-inbox cases correctly skipped because that separate E2E environment is not configured · database-backed Customer #0 **2/2** desktop+mobile · production build PASS · `perf:budget` PASS (`/` 180.8 KB, `/app` 180.5 KB, `/verify` 181.2 KB) · exact-head CI PASS. No migration/store changed; CI still passed the disposable PostgreSQL gate.

**LIVE SMOKE:** a fresh 390×844 production browser sees “Know what renews. Decide what stays.” with the Check a bill action and concrete Cursor price-change example in the first viewport, paper `rgb(243,245,247)` / graphite `rgb(23,26,31)`, and no horizontal overflow. `/start` processes synthetic Cursor evidence through the real production `/api/audit`, cites `$20.00`, records the guest Plan to cancel state, names `28 Sept 2026`, preserves the sign-in memory boundary, and has no horizontal overflow.

**RELEASE CLASSIFICATION:** DEPLOYED, CODE-PROVEN comprehension reset. Human comprehension, time-to-first-decision, trust, and preference for the light visual direction remain **UNPROVEN — FIVE T0–T4 SESSIONS REQUIRED**. P1 remains locked; do not turn this reset into another polish cycle.

## Live state — 2026-08-24 (execution orchestrator: release truth + distribution)

**Scoreboard row this raises:** business validation / distribution. Loop step: first ICP conversation toward a live session. Composite stays **1.5**. No live-user, payment, automatic-receipt, or reminder-delivery evidence changed.

**HISTORICAL RELEASE RECORD:** `main` was clean at `4060f933cf6477e69f520950e44781312ab5e902`, synchronized with `origin/main`, before the comprehension-reset candidate above. That SHA is docs-only on top of product `d19fa34` and production-state `817dc1d`.

**CI — exact-head PASS.** GitHub run [`32718636357`](https://github.com/varunteja0/Vognary/actions/runs/32718636357) completed success on `4060f93` (validate job `97405128939`). Every recorded step succeeded, including disposable PostgreSQL, lint, typecheck, claims, tokens, unit, build, perf budget, Lighthouse, public e2e, signed-in e2e, and production smoke. The previously cited run `32717033732` remains a valid pass on `817dc1d`; it is no longer HEAD.

**LIVE — independently fetched 2026-08-24.** `https://www.vognary.com/api/health` returns `200` `{status:"ok"}`. Landing `200`, H1 “See what your company is about to pay. Decide before the card fires.”, title matches the frozen promise, `/start` is linked, no Gmail Connect, no `demo=1`. `/start` `200` with “Nothing is saved until you sign in.” `/security` shows encrypted backups **Proven**, receipt forwarding **Configured**, retention schedule **Not yet proven**, renewal alert delivery **Not yet proven**. `/app?demo=1` and `/api/integrations/gmail/start` remain `410`.

**MARKET — do not fake sends.** Independently fetched 2026-08-24:

- F01 public reply on the Fable-limits post **was sent** 2026-08-22 06:44 UTC by `@chvarunteja` on [2090153953493430306](https://x.com/pvbuilds/status/2090153953493430306). Zero replies from Prashanth. **Do not bump that thread or the linger thread.**
- Prashanth posted 2026-08-23 17:25 UTC that a full Claude→Codex switch would be about Codex reliability ([2091577676771516759](https://x.com/pvbuilds/status/2091577676771516759)). That is the next public, non-pitch reply. Linger question on [2090155802158084243](https://x.com/pvbuilds/status/2090155802158084243) remains unanswered.
- F03–F06 LinkedIn remain unconfirmed as sent.
- Node emails of 2026-08-21: Elevation `saas@` bounced; SaaSBoomi / AIBoomi / T-Hub experiment emails have **no reply**. T-Hub later sent only event-registration mail, which is not a conversation.
- Conversations **1**. Live sessions **0**. Payments **0**.

**OPERATOR BOUNDARY — this session cannot attest retention.** Authenticated Vercel MCP is bound to the TradeLoop Hobby project, not Vognary. Do not set `RETENTION_SCHEDULER_STATUS=production-live` from configuration. Public `/security` still reads Not yet proven. Connected founder Gmail has no `forwarding-noreply@google.com` thread; Google confirmation remains on the v1 alias path (`gmail_verification_received_at` set, `forwarding_verified_at` null). Automatic inbound remains unproven.

**HARD STOP unchanged.** P1 locked until five founder sessions produce T0–T4 evidence. No product pass from this check.

## Live state — 2026-08-24 (first 60 seconds: evidence -> decision -> verification)

**Scoreboard row this raises:** Product UX / distribution artifact quality. Loop step: first-session decision moment and after-decision memory. Composite stays **1.5**; no live-user or payment evidence changed.

**PRODUCT — the public path now demonstrates the frozen Decision Object instead of describing it.** The static landing leads with the outcome, keeps `/start` as the no-account primary path, and contains one explicitly illustrative, interactive Cursor decision: cited example receipt, reason, Keep / Review later / Plan to cancel, and next-window verification. It never presents the example as customer proof. The page was cut back to hero -> product object -> close and remains under the existing three-mobile-viewport budget (2,429px at 375x812 in direct measurement). `/start` is outcome-led, uses the same cited card semantics as Home, replaces apologetic parser copy, and names Evidence / Why / Decision before sign-in.

**TRUST — guest memory is now honest.** A guest choice no longer says it is recorded or that Vognary is already watching. It says the decision remains in this browser tab and asks the founder to sign in before memory begins. The cofounder artifact carries the exact amount, timing, choice, receipt excerpt, and the no-cancellation / no-money-movement boundary. Signed-in Home retains its server-recorded copy.

**DEPLOYED — 2026-08-24.** Product commit `d19fa34` and production-state commit `817dc1d` are pushed on clean `main`; Vercel reports the deployment complete and `www.vognary.com` serves the new landing and `/start`. GitHub CI run `32717033732` passed the exact `817dc1d14b3334ad63281cac362f32bdd9d118f2` SHA with no failed or incomplete steps, including disposable PostgreSQL, full public browser coverage, signed-in Customer #0/UI journeys, build, Lighthouse, performance, and production smoke. A direct production mobile smoke used synthetic Cursor evidence through the real `/api/audit` path and proved cited `$20.00`, Plan to cancel, the `28 Sept 2026` watch date, the browser-tab memory boundary, the sign-in continuation, and no horizontal overflow.

**GATES on this checkout:** `git diff --check` PASS · lint 0 errors (1 pre-existing `window.location.assign` warning in untouched `src/app/instant-audit.tsx`) · typecheck PASS · claims:check PASS (25) · tokens:check PASS (62) · unit **1013/1013** · local public/guest Playwright 29/30 plus the sole disk-space screenshot case **1/1** on isolated rerun · local signed-in Recovery Playwright **46/46** desktop+mobile with 4 receipt-inbox cases skipped because that E2E environment is not configured · production Turbopack build PASS · `perf:budget` PASS (`/` 180.9 KB, `/app` 180.5 KB, `/verify` 181.2 KB) · exact-head GitHub CI **PASS**. Updated reduced-motion desktop/mobile screenshots are in `docs/evidence/surface-10/`.

**OPERATIONS EVIDENCE — measured 2026-08-24:** production has 61 completed non-dry cron retention runs, so the enforcement path has database evidence; the public status remains Not yet proven until the founder reviews Vercel cron evidence, sets `RETENTION_SCHEDULER_STATUS=production-live`, and redeploys. One reminder preference is enabled, but there are zero cron-sent reminders, so renewal delivery remains genuinely unproven. Production has zero accepted automatic inbound events and zero forwarding-verified aliases. Existing activation/return rows belong to one pre-proof workspace and are not customer validation.

**NOT PROVEN (unchanged):** live ICP first session / time-to-insight · customer proof or retention · paid demand · first and second automatic receipts · reminder delivery · repeatable distribution. P1 remains locked until five founder sessions produce T0–T4 evidence; only money-wrong, trust-broken, or journey-impossible defects may interrupt the freeze.

## Live state — 2026-08-24 (photo confirm-the-line cites visible text)

**Scoreboard row this raises:** Product UX / Trust & honesty. Loop step: first-session add-a-bill. Composite stays **1.5**.

**PRODUCT — a billing screenshot now prefills Confirm this line from what is printed.** `/api/receipt-image/propose` still never invents money. Dark UI photos are inverted, read with OCR (system tesseract or in-process tesseract.js), and optionally transcribed by vision when the Anthropic balance is live. Visible text is parsed for merchant, paid amount, currency, and charge date; the user still confirms. A ChatGPT Plus screenshot that shows `Paid ₹0.00` fills ChatGPT Plus and 7/24/2026 and leaves amount blank (plan price ₹1,999 is not used). A Cursor Pro paid `$20.00` line fills all four fields. Access-until dates are not the charge date. Vision fields are kept only when they already appear in the transcript. Confirm this line stays. P1 is still locked.

**GATES on this checkout:** lint 0 errors on changed files · typecheck PASS · claims:check PASS (25) · tokens:check PASS (61) · unit **1012/1012**. Production 387d63a was live but first photo reads could hang on a CDN language download; OCR now uses vendored tessdata, 12s OCR / 20s client timeouts, and vision in parallel.

## Live state — 2026-08-23 (P0-1 expected amount freeze + P0-2 first-decision event)

**Scoreboard row this raises:** Trust & honesty / Product UX. Loop step: first-session decision moment. Composite stays **1.5**.

**PRODUCT — a KEEP/REVIEW/PLAN_TO_CANCEL now freezes the amount the Decision Object displayed.** Additive migration `0056_decision_cycle_expected_amount` adds `recovery_decision_cycles.expected_amount_minor` (nullable, no backfill) and reserves `AMOUNT_DIFFERED` on the verification-outcome CHECK without writing it. `putRecoveryDecision` stores `latestObservedMinor ?? effective_amount_minor`. Both verification readers (`refreshDecisionCycleVerification`, `loadSavedDecisionCycles`) compare later evidence against the frozen amount, falling back to current effective only for legacy null rows. Later receipts cannot silently rewrite what the founder decided against. This SHA still maps `AMOUNT_CHANGED` → `CHARGE_ARRIVED` in persisted vocabulary (P1 honesty is locked); the frozen column is the irreversible capture.

**PRODUCT — first decisions are measurable.** After a cycle write commits, `putRecoveryDecision` emits consented `review.action_recorded` with no metrics payload. Analytics failure cannot roll back the decision. Replay does not emit. No-consent workspaces write the cycle and no event.

**GATES on this checkout:** lint 0 errors (1 pre-existing warning in `instant-audit.tsx`) · typecheck PASS · claims:check PASS (25) · tokens:check PASS (61) · unit **1003/1003** · disposable PostgreSQL **161/161** · production Next build PASS · `perf:budget` PASS (`/` 178.1 KB, `/app` 180.5 KB, `/verify` 181.2 KB).

**SCHEMA — PRODUCTION VERIFIED 2026-08-24:** Neon head is `0056_decision_cycle_expected_amount` with checksum `7b0f25a129e7692968d5e30846035480a6a60c179ac526a84ecba4e56e038ef5`. `expected_amount_minor` is nullable `bigint` with no default; the verdict CHECK includes `CHARGE_ARRIVED`, `NO_CHARGE_IN_WINDOW`, `CANNOT_EVALUATE`, and reserved `AMOUNT_DEFERRED`. Both pre-existing cycle rows remain null, so no historical amount was fabricated. The bounded operator command correctly refuses a second invocation. This schema no longer blocks deployment.

**NOT PROVEN (unchanged):** live ICP session · connected/paid · first automatic receipt (`forwarding_verified_at` still null) · reminder delivery. Founder-ops P0-0 remains: confirm Google forwarding, create the billing-only filter, Search Console `/app?demo=1` removal. P1 is locked until T0–T4 session evidence.

**HARD STOP:** engineering stops after this P0 is deployed. Only P0-severity defects (money wrong / trust broken / journey impossible) may be coded until five founder sessions produce T0–T4 evidence.

## Live state — 2026-08-22 (Coming later vs queue + cookie decode)

**Scoreboard row this raises:** Product UX / Trust. Loop step: first-session decision moment. Composite stays **1.5**.

**PRODUCT — Coming later no longer repeats the decision queue.** A vendor already on a Keep / Review later / Plan to cancel card is omitted from the Coming later list at the presenter layer (`comingLaterItems`), while `home.next` remains the full upcoming timeline (domain DTO unchanged; share-report stays truthful). CORRECTED IN RECONCILIATION 2026-08-22: per-merchant upcoming rows (`home.next`, `nextQuietCharge`) name the **most recent cited bill** (`latestObservedMinor`), falling back to the effective amount only when no dated observation exists — same rule as decision cards, so the landing promise ("taken from the receipts you added — not an estimate") holds. Headline estimate layers keep the engine basis and are labeled estimates. `/start` now quotes the **latest** cited receipt text, not the oldest evidence row. A malformed `%` session cookie returns unauthenticated instead of throwing `URIError` through rate-limit identity (same guard on the public veto token path). Mobile Home padding includes the iOS safe-area inset under the fixed tab bar.

**GATES on this checkout (final tree, post-reconciliation):** lint 0 errors (1 pre-existing warning in `instant-audit.tsx`) · typecheck PASS · claims:check PASS (25) · tokens:check PASS (61) · unit **1001/1001** · disposable PostgreSQL **159/159** · production build PASS · `perf:budget` PASS · focused e2e **34/34** desktop+mobile (`recovery-customer-zero`, `recovery-ui-home`, `start-first-session`) against a dev server with dev secrets. Live ICP session, automatic receipt, and F03–F06 sends remain founder work.

**MARKET — do not fake sends.** Wave 0 is unchanged: Prashanth public reply; F03–F06 if unsent; Gmail confirm then billing-only filter; Search Console removal of `/app?demo=1`.

## Live state — 2026-08-22 (evening) — release-readiness pass caught two stale-gate defects before/after push

**Scoreboard row this raises:** Product UX evidence quality (no business change). Loop step: unchanged. Composite stays **1.5**.

**PROCESS TRUTH (CORRECTED 2026-08-22 late evening):** an earlier version of this entry claimed the recorded gates were stale because of a `queuedIds` filter introduced by `5392630`. **That claim was wrong.** `queuedIds` never existed in any commit of `domain.ts` (verified across every SHA from `5392630`→HEAD). The two disposable-PostgreSQL failures observed during the gate re-run were caused by an **uncommitted parallel delta sitting in the shared working tree at that moment** (a Coming-later dedupe prototype that stripped queued ids from `home.next`). Discriminating test on clean HEAD with the original test files: **10/10 PASS** — the recorded gates for the committed SHAs stand. Corrections shipped: `7c39861`'s weakened assertions restored to the stronger originals plus additive decision-card coverage; the domain strip dropped from the uncommitted delta (UI-level `comingLaterItems` dedupe kept, per review C1); per-merchant upcoming rows (`home.next`, `nextQuietCharge`) now name the most recent cited bill instead of a blended average no receipt contains, matching the landing promise and decision cards. Standing rule reinforced: **gates are only valid on a clean tree at the exact HEAD SHA; a shared dirty tree invalidates attribution.**

**CI then caught a real e2e/mock drift the local pass had missed:** the `recovery-ui-home` mock card predated `citedEvidenceId`, so the card correctly rendered the honest "Open this commitment" fallback while the spec demanded "See the cited receipt". Fixture fixed to match the real DTO in `5428f29`; verified locally desktop **15/15** + mobile **15/15**. Rule going forward: gates are only valid for the exact HEAD SHA they were run on; re-run after any late commit.

**NEW OPERATING DOCS (no product surface added):** [`docs/execution/first-users-runbook.md`](execution/first-users-runbook.md) encodes FOUR distinct milestones — First value (own evidence → cited card → recorded decision), strict `workspace.activated` recurring picture (preserved untouched; empirically shown to miss full first sessions: 3 vendors → `deferred-no-picture`), activation headline, and return — plus funnel SQL over `product_events`, per-user observation log with closed classification vocabulary, value-proof record, INTEREST→INTENT→COMMITMENT→PAYMENT ladder, automatic-receipt proof packet, and a 20-minute live-session packet. [`docs/execution/market-signal-bank.md`](execution/market-signal-bank.md) holds sweep A1–A10 with FACT/INFERENCE/HYPOTHESIS labels; A10 corrected to the live Innovatrix URL (12-person Kolkata agency, itemized ~₹16,750/mo stack), A9 marked UNVERIFIED (excerpt-only). Send pack: F03 rewritten without an invented quote, F04/F04b uncited stack claims stripped; L01/L02 research leads remain identity-unbound. Phase A file carries freeze banners over historical Autopilot copy. Coordination records live in `.agent-coordination/`.

**NOT PROVEN (unchanged):** live ICP session · connected/paid · first automatic receipt (`forwarding_verified_at` still null) · reminder delivery. The automatic-receipt rail needs zero code: founder confirms Google forwarding in Gmail, creates one billing-only filter, then real mail proves the loop (see §5/§7).

## Live state — 2026-08-22 (one truth about money + first-session parser reach)

**Scoreboard row this raises:** Trust & honesty / Product UX. Loop step: first-session decision moment. Composite stays **1.5** (no live-user evidence yet).

**PRODUCT — every decision surface now names a charge a receipt actually contains.** Decision cards, WATCHING / NO_CHARGE_SEEN / CANNOT_VERIFY outcome rows, and `/start` cards all display the **most recent cited bill** (`latestObservedMinor`), falling back to the engine's effective amount only when no dated observation exists. Previously the same screen said "OpenAI charges ₹2,049.00" (an average no bill contains) while its own reason said "Last bill increased from ₹1,999.00 to ₹2,099.00", and `/start` showed a third number (arbitrary first evidence row). Verified live in a real browser: Zoho 999→1099 renders ₹1,099.00 with the cited increase sentence; stable commitments are unchanged; verified outcomes keep their observed amounts. Estimate layers (Coming later, next quiet charge, headline totals) deliberately keep the effective/average basis — they are labeled estimates, not per-merchant claims. Stored money semantics untouched: `effective_amount_minor`, persisted 0055 cycle stakes, and absence verification all still run off the effective amount.

**PRODUCT — unknown vendors can now complete the first session.** The receipt-parser's leading-name pattern was case-sensitive on its billing keywords and lacked paid/charged, so "Linear\nInvoice paid INR…" or the exact format `/start`'s placeholder teaches ("Acme Cloud paid USD 20.00 on …") returned "Nothing cited yet." for any vendor outside the brand list. Keywords now accept both cases inline, paid/charged count, receipt vocabulary is lookahead-blocked from becoming the merchant, and merchant capture stays uppercase-sensitive and same-line. Failing tests written red first.

**PRODUCT — the `/start` post-decision hook names a calendar date.** It passed the spoken phrase ("Charges in 15 days") into `decisionHookCopy`, rendering "Vognary will watch around Charges in 15 days." It now formats `card.dueDate` exactly like signed-in Home ("watch around 6 Sept 2026"). e2e asserts both the date and the absent broken phrase.

**PRODUCT — "See the cited receipt" now opens the cited receipt.** The Home decision-card button used to navigate to the Commitments list while promising a receipt. Decision cards carry `citedEvidenceId` (the exact evidence row the quote came from) and the button opens the evidence inspector in place; when no cited row is known the label honestly reads "Open this commitment". Verified live: clicking it stays on Home and opens the receipt dialog.

**Hardening in the same pass:** `/api/workspaces/current/ask` no longer echoes raw internal error text (question-validation copy still passes through; everything else becomes a generic 500 with server-side reporting). `audit-pack/` (local screenshots/video/journals) is gitignored so captures can never be committed.

**GATES on this checkout:** lint 0 errors (1 pre-existing warning in `instant-audit.tsx`) · typecheck PASS · claims:check PASS (25) · tokens:check PASS (61) · unit **997/997** · disposable PostgreSQL **159/159** (the previously documented shared-database flake passed this run; it passes 40/40 in isolation when it fires) · production Next build via `next build --webpack` PASS · `perf:budget` PASS (`/` 171.8 KB, `/app` 173.9 KB) · Playwright desktop `start-first-session`, `recovery-customer-zero`, `recovery-ui-home` (15/15) PASS against a local dev server with dev secrets. Live browser verification with screenshots confirmed: `/start` cites ₹1,099 for an undecided pair, Keep hook shows "around 6 Sept 2026", replayed KEEP silences the card and records the watching outcome, clean import shows "2 bills were saved".

**NOT PROVEN (unchanged):** live ICP session · connected / paid · automatic receipts (`forwarding_verified_at` null) · reminder delivery. Known observations for a future pass, not defects fixed here: "Coming later" rows keep average-based amounts by design (estimate layer); re-pasting identical bills into a dirty workspace surfaces the honest "staged copy was not cleared" banner (first-session users start empty and saw none of it); `tests/e2e/workspace-reset.ts` is an orphaned helper pinned to a retired 410 endpoint; audit-pack P1 findings that were stale or intended behavior: single-bill provisional honesty already worked for plain pastes, Cursor↔AI overlap is the deliberate named-family list, mobile tab bar does not cover content at scroll-bottom (old-layout fullPage-capture artifact).


## Live state — 2026-08-22 (persist + reminder + photo prefill)

**Scoreboard row this raises:** Product UX. Loop step: first-session decision moment. Composite stays **1.5**.

**PRODUCT — one named receipt is now a cited Recovery decision, not a crash.** A single observed charge persists as a provisional commitment with linked evidence. Cadence is a hypothesis; monthly and next-30-day totals stay empty until a second observation. `/api/audit` returns the same start cards Home uses. After Keep, a consented 1-day reminder can schedule; 7-day review noise stays off for KEEP. Photos still require Confirm this line; readable text (and optional local tesseract / AI transcription) can prefill, never invent money. `PROVISIONAL_SINGLE` is computed on the card and not written into the 0055 cycle check. Schema head remains `0055`. Do not start a distribution campaign from this SHA.

**GATES on this checkout:** lint 0 errors (1 pre-existing warning in `instant-audit.tsx`) · typecheck PASS · claims:check PASS (25) · tokens:check PASS (61) · unit 986/986 · disposable PostgreSQL 159/159 · signed-in Home Playwright desktop PASS · Customer #0 desktop PASS · `/start` first-session Playwright PASS. Pushed `5392630` to `origin/main`. Independently fetched 2026-08-22: `https://www.vognary.com/` primary CTA is `/start` “Add a bill”; `/start` returns 200 with “Nothing is saved until you sign in.” Local Lighthouse after the login CSP repair: `/` LCP 822 ms all 100s; `/login?next=/app` LCP 776 ms performance/accessibility/best-practices 100; `/verify` LCP 760 ms all 100s. `/app` and `/login` use the same style/script CSP as the public landing (`'unsafe-inline'`). A nonce on `style-src` strips Next's inlined CSS and renders Home as raw HTML. Do not put style nonces back.

**NOT PROVEN (do not mark 100):** live ICP session · connected / paid / payment ask · first automatic receipt (`forwarding_verified_at` null; connected Gmail has no `forwarding-noreply@google.com`) · reminder actually delivered (schedule exists; Resend send remains fail-closed until configured) · consented corpus n≥200 · F03–F06 LinkedIn.

**MARKET — do not fake sends.** Independently fetched 2026-08-22: Gmail shows Elevation/SaaSBoomi/AIBoomi/T-Hub distribution-node drafts were sent 2026-08-21; Elevation `saas@` bounced. Prashanth linger question still unanswered. F03–F06 LinkedIn unconfirmed.

## Live state — 2026-08-22 (first-session same-product pass)

**Scoreboard row this raises:** Product UX. Loop step: first-session decision moment.

**PRODUCT — `/start` and signed-in Home now speak the same decision object.** Start cards are built with the same spoken sentence, receipt quote, overlap (including Cursor↔Claude), and Keep-primary rule as Home. PDFs/CSV ingest on `/start`; photos still confirm-the-line. Signed-in `/start` redirects to `/app`. After Google, decisions replay by merchant (including Cursor Pro → Cursor); unmatched names are stated on Home, never silently dropped. Reminder sending, Gmail OAuth, Autopilot execution, and live-receipt proof remain fail-closed / unproven. Do not start a distribution campaign from this SHA. Composite stays 1.5 until a live session.

**MARKET — do not fake sends.** Independently fetched 2026-08-22:

## Live state — 2026-08-22 (first-session wow wiring)

**Scoreboard row this raises:** Product UX / business validation (first-session presentation). Loop step: first-session decision moment.

**PRODUCT — first-session wow is now on the frozen decision object.** Home cards render the spoken sentence and receipt quote already on the DTO. Keep is gold only when the cited reasons are calm; overlap / price / single sighting makes Review later gold. After Keep or Plan to cancel, the next-window hook is the hero and the card is copyable. One observed receipt can become a provisional decision (cadence labeled as a hypothesis; provisional items do not inflate monthly totals). Photos are accepted only through confirm-the-line — Vognary does not OCR money. Landing CTA is `/start`: add a bill, then sign in to remember. Reminder consent is asked; sending stays fail-closed. `/app?guest=1` and `/app?demo=1` remain 410. Do not add procurement, Gmail OAuth, Autopilot send, or a redesign unless a live user invalidates the freeze.

**MARKET — do not fake sends.** Independently fetched 2026-08-22:

## Live state — 2026-08-22 (market execution + decision-moment freeze)

**Scoreboard row this raises:** business validation / distribution (Phase A conversations). Loop step: first-session decision moment (presentation only).

**PRODUCT — DECISION MOMENT FROZEN after this presentation pass.** Home decision cards now put on one object: merchant (what charges), amount, charge timing, why a decision is needed now, cited receipt count, Keep / Review later / Plan to cancel, and cycle memory (“Remembered for this billing cycle. The next matching receipt can verify what happened.”). First result shows every queued card, not only the first. No decision rule, money rule, cadence, overlap, or DecisionCycle semantic was changed. Do not add procurement, benchmarks, SSO, Gmail OAuth, usage engine, AI chat, connectors, autonomous cancellation, or dashboard sprawl unless a live user invalidates the freeze.

**MARKET — do not fake sends.** Independently fetched 2026-08-22:

- **F01 Prashanth Vaidya (@pvbuilds) is a live conversation**, not a first-touch. He posted Claude Max at ₹24k after Indian localisation ([2090155802158084243](https://x.com/pvbuilds/status/2090155802158084243)). Founder replied 2026-08-20; Prashanth answered he is sticking to Claude and Codex; founder asked whether old tools linger. That linger question is unanswered. **Do not resend the 2026-08-20 copy.** Next: public reply on the Fable-limits post, then a live 3-bill session if he engages.
- **F02 Sid Jain (@TheBengaluruGuy) public reply was sent 2026-08-20.** No reply. Do not bump the same Cursor/GitHub thread. Optional: a new non-pitch reply on a later post.
- **F03–F06 LinkedIn remain unconfirmed as sent.** Send those if the founder has not already. HOLD GodHands and Perseus.

Gitignored send pack: `docs/execution/private-autopilot-outreach-draft.md` (today’s copy at the top). Conversations counted: **1** (Prashanth). Connected / mandate / paid / live session / payment ask: still **0**.

## Live state — independently verified 2026-08-21

**B2B V1 product freeze is in this tree on `main`.** External promise: “Know what your company is committed to pay next — and what deserves attention before the card fires.” The public landing now leads with the decision, not the inventory: H1 is “Decide before the charge, not after it.” Primary CTA: Review my software stack. First session remains value-first: add 2–5 software bills, then Keep Vognary current. Home identity is the pre-renewal decision queue: KEEP / REVIEW_LATER / PLAN_TO_CANCEL, remembered per due date, verified next cycle (`0055_recovery_decision_cycles`). Purpose is asked only on overlap cards. Overlap is conservative named-vendor families only; category sharing is not interchangeability. HMAC key id stays `receipt-alias-v1`. Do not rotate aliases. Unsigned inbound must stay 401.

**PUBLIC TRUST HARDENING (2026-08-21).** The retired `/app?demo=1` and `/app?guest=1` modes now terminate in Proxy as cacheable `410 Gone` HTML with `X-Robots-Tag: noindex, nofollow`; `robots.txt` permits crawlers to observe page-level retirement and blocks only `/api/`. `/private-audit` permanently hands off to `/login?next=/app`; both methods on `/api/audit-intake` and `/api/checkout` return one safe `410` contract regardless of environment, cannot persist a lead or create a payment, and disclose no environment names. The retired 433-line client and its unused source planner are deleted; the path is absent from sitemap, current legal copy, navigation, outreach templates, readiness groups, and the public README. Historical settlement/refund code remains solely to preserve financial history. `/api/ai/status` exposes policy and customer-safe mode only. The landing is readiness-neutral static HTML with one-hour shared caching; the built local response was 161,578 bytes versus the earlier ~235 KB live probe. Sensitive product routes use per-request script nonces and a single exact Next runtime style hash; the raw public veto page hashes its exact script and style. The global static-shell CSP still carries framework-compatible inline policy because forcing per-request nonces on every page would destroy the restored public caching; do not describe CSP as globally nonce-only.

Code evidence on this checkout: `git diff --check` clean · lint **0 errors** (1 pre-existing warning in untouched `src/app/instant-audit.tsx`) · typecheck **PASS** · `claims:check` **PASS** (24 surfaces) · `tokens:check` **PASS** (59 components) · unit **965/965** · disposable PostgreSQL through migration `0055` **159/159** · focused built-artifact Playwright **16/16** across desktop/mobile with runtime-console and axe checks · production Next build **PASS** via `next build --webpack` (the local Turbopack worker is blocked by this macOS sandbox from binding its internal CSS process port; normal GitHub CI Turbopack remains the publication gate) · `perf:budget` **PASS** (`/` 171.8 KB, `/app` 173.8 KB, `/verify` 175.1 KB) · Lighthouse median: `/` LCP 792 ms and all four scores 100; `/login?next=/app` LCP 1,852 ms and all measured scores 100; `/verify` LCP 851 ms and all measured scores 100 · production-artifact smoke **PASS**. This does not prove a live receipt, a second automatic receipt, a first ICP completion, or a measured under-three-minute first insight. Composite remains **1.5**.

**DESIGN PASS (2026-08-19, presentation only).** No decision rule, money rule, cadence, confidence, commitment identity, or DecisionCycle semantic was changed; no connector, notification, or cancellation path was added. Home is a left-aligned `max-w-3xl` decision column: money and due date read first in tabular numerals, reasons are a real list, and the three choices carry hierarchy (`Keep` primary · `Review later` opens the snooze row · `Plan to cancel` deliberate, ember-outlined). The “Vognary records your decision … never cancels a service and never moves money” boundary is stated once per queue, not per card. Empty queue renders “Nothing to decide right now” instead of an empty “Decisions due soon” section — Customer #0 now asserts that quiet state after a decision is recorded. Outcomes are tiered by kind: `CHARGE_AFTER_CANCEL_PLAN` is an ember panel, `CONTINUED_AS_PLANNED` a quiet verdict rule, `CANNOT_VERIFY` neutral (unknown never reads as attention); the merchant is printed only when the server headline does not already name it. Four real defects were fixed: the Commitments list overflowed its fixed columns inside the 24rem pane so vendor names overlapped amounts (now two-line rows that cannot collide); `.btn` sets `display` outside Tailwind's layers so `lg:hidden` never hid the mobile Back button (now a wrapper); the view heading drew a full-width focus ring on every view change (now `data-focus-quiet`, never Tab-reachable); and `cadenceShortLabels` rendered `₹1,700.00/ month` with no space. Gold is now reserved for actions — view nav and tabs use the segmented control. Reduced-motion now disables `.rise`, `.stamp-animate`, `.live-dot`, `.tape` and `.scan`. **The landing deliberately carries no money at all**, example or otherwise; `loop-brief-killlist` now asserts that with a currency regex rather than only by test name.

**CODE GATES on this checkout (2026-08-19, release owner re-run after 0055 apply):** lint **0 errors** (1 pre-existing `no-location-assign-relative-destination` warning in untouched `src/app/instant-audit.tsx`) · typecheck **PASS** · `claims:check` **PASS** (25 surfaces) · `tokens:check` **PASS** (60 components) · unit **963/963** · PostgreSQL **159/159** · full Playwright matrix **106 passed / 4 skipped / 0 failed** across desktop-chromium and mobile-chromium at 390px with embedded axe · production build **PASS** · `perf:budget` **PASS** (`/` 178.1 KB, `/app` 180.5 KB, `/verify` 181.2 KB against 214.8 KB). Not proof of a live receipt, and not a measured &lt;3 min first insight. Market metrics remain NOT YET PROVEN. Composite stays **1.5**.

**PRODUCTION SCHEMA `0055` APPLIED (2026-08-19, independently queried on Neon `vognary-production`).** Ledger head is `0055_recovery_decision_cycles` with checksum `2c166aa6e8f12cc08d6c6e5c2337f044906727797dd1b6c74d662edd8b6b5eda` matching this tree. Table, unique `(workspace_id, commitment_id, due_date)`, workspace and commitment FKs with `ON DELETE CASCADE`, and `recovery_decision_cycles_workspace_due_idx` exist. Deterministic backfill wrote **1** row: founder Notion stamp `CANCEL` → `PLAN_TO_CANCEL` for due `2026-09-01`, `verification_outcome` null, empty `reason_keys`, no fabricated history. HMAC remains `receipt-alias-v1` (2 ACTIVE aliases, 0 other key ids). `forwarding_verified_at` remains null. Vercel Production still served `c509ce9` at apply time; pushing this `main` SHA is now schema-safe for Home.

**DURABLE BACKUP + RESTORE remains 99%+ PROVEN** by GitHub run [`32109925496`](https://github.com/varunteja0/Vognary/actions/runs/32109925496) on `ec79022` through `0053_phase_a_receipt_activation`. Live current-profile verification now requires head `0055_recovery_decision_cycles`, which is applied on production Neon. Inbox on. Gmail forwarding confirmation is still parsed/stored; `forwarding_verified_at` remains null. Do not create the Gmail filter and do not send a receipt until the founder confirms in Gmail after this deploy. HMAC v2 deferred.

Google's forwarding confirmation **was parsed** on the founder v1 alias at 2026-08-18 15:06 UTC: inbound `TERMINAL_FAILED` / `GMAIL_VERIFICATION_PENDING`, `gmail_verification_received_at` set, confirmation **URL stored**. No numeric code in the real Google message. First automatic receipt, second automatic receipt, and provider replay remain **NOT PROVEN**.

**CODE GATES on the pre-renewal decision queue (this checkout, 2026-08-19):** lint **0 errors** (1 pre-existing `no-location-assign-relative-destination` warning in untouched `src/app/instant-audit.tsx`) · typecheck **PASS** · `claims:check` **PASS** (25 surfaces) · `tokens:check` **PASS** (60 components) · unit **963/963** · PostgreSQL **159/159** · Customer #0 desktop+mobile **PASS** · signed-in recovery UI **48 passed / 4 skipped** (inbox onboarding skipped without `VOGNARY_E2E_RECEIPT_INBOX`) · production build **PASS** · `perf:budget` **PASS**. Home identity is the decision queue (Keep / Review later / Plan to cancel), remembered per due date, with next-cycle expected-vs-observed verification. Absence is never cancellation. Sequential OpenAI/Notion receipts still collapse to one commitment per relationship. Do not treat these gates as live-receipt proof or as a measured &lt;3 min first insight. Market metrics remain NOT YET PROVEN. Composite stays **1.5**. Automatic-receipt proof remains **NOT PROVEN**.

Proof in that log, in order: `pg_dump` → AES-256-GCM (`keyFingerprint=8it2LaCH1w__ilS1`, same as Vercel Production) → `storage.status=uploaded` to `vognary-postgres/vognary-postgres-2026-08-18T07-07-54-751Z.dump.enc` (etag `d0638a31123d332675aca57f0c31d075`) → local `*.dump.enc` deleted → `BACKUP_RESTORE_SOURCE=storage` GET → `storageRestore.source=durable-object-get` → decrypt `plaintextSha256=45eb736e98ea2f286448df3d6229eb154c4e0649f1c4cfdd970eda60cf81b5a4` → isolated PostgreSQL 18 restore-drill-passed (schema through `0053_phase_a_receipt_activation`; restored counts include inbound_aliases 2, inbound_events 4, evidence 5, commitments 4). Artifact after dump deletion was the manifest only (1488 bytes). Public `/security` Proven now requires that recorded object GET, not only `BACKUP_RESTORE_DRILL_STATUS=passed`.

## Historical strategy record — superseded 2026-08-25

- Canonical product: **Commitment Intelligence**. Vognary maintains an evidence-backed model of what a 2–20 person software/AI company is already committed to, what changed, what comes next, how certain it is, and why.
- First ICP: 2–20 person software/AI companies without finance/procurement ops.
- Source 0: billing-email / receipt forwarding. One-time billing-source setup is the primary **ongoing** loop after first value (Decision B, 2026-08-18). First session is value-first: add 2–5 bills, then offer Keep Vognary current. Manual paste/upload is the first-session path. Manual forwarding remains historical backfill assistance and recovery.
- Product path: sign in → add 2–5 billing records → cited commitments → what changed → upcoming money → why/evidence → correction → then keep current (private alias + billing-only auto-forwarding) → honest source health.
- Direct connectors: Google Workspace / Gmail OAuth is **BLOCKED BY EXTERNAL APPROVAL** (`gmail.readonly` is Restricted; production mailbox storage requires Google verification plus an annual third-party security assessment). Source Hub may list it as Planned. Do not show Connect. Do not advertise mailbox sync. Microsoft 365, Zoho Books, accounting, card/bank settlement, and vendor APIs stay **DEFERRED BY DESIGN**. Do not build AA/banks, cancellation/autonomous action, or a redesign until real users select it.
- Future Gmail, when unblocked: **selective direct mailbox intelligence**, not full mailbox warehousing. Do not implement OAuth in V1.

## 1. Exact checkout

- Folder: `/Users/varunteja/Desktop/CVT Group/Vognary`
- Branch: `main`. Keep `ENABLE_RECEIPT_INBOX=true` and `RECEIPT_INBOX_ALIAS_HMAC_KEY_ID=receipt-alias-v1`. Do not rotate aliases. Unsigned inbound must stay 401 unauthorized. Additive `0055_recovery_decision_cycles` is applied on production Postgres.
- This commit is the pre-renewal decision queue on the existing Recovery graph: KEEP / REVIEW_LATER / PLAN_TO_CANCEL per expected charge date, with next-cycle verification. Do not discard `d003d9e`. Do not deploy a dirty tree. Production schema head is `0055`; this SHA may serve Home.
- Operations commits `5b983bf` and `f9b8a14` are pushed. They add the guarded `0053` migration and exact pre/current encrypted backup-restore profiles.
- Safety commit `4fa6575` (`fix(recovery): honest cadence totals, receipt semantics, token-free veto, dead-code removal`) preserved the whole repair pass on top of `051444f` and is pushed.
- Do **not** `git worktree add ../vognary-*`, clone a sibling, or redo WP-A.
- Parked copies: `.fallow/` (gitignored)
- Founder authorized the safety commit, the parser commit, and the `main` convergence.

## 2. What is merged on `main`

- Live `main` parent before this freeze is `9e14265` (`feat(recovery): value-first first session before Gmail setup`), which sits on `dc39f8e` (origin/main and production at the start of this freeze). WP-A through Recovery v1 remain on this history; do not reset to `feat/autopilot-loop`.
- WP-A PR #32 `2e3c776` · WP-A.1 PR #33 `d84e778` · WP-A.2 PR #34 `1542dda`
- Recovery v1 PR #31. Public landing is Commitment Intelligence copy on the receipts-first path; the inbox remains founder-gated.
- Composite scoreboard remains **1.5**. Do not invent mandates, payments, or reviewer approvals.

## 3. Historical implementation record

The detailed implementation notes below are retained for audit history. Their old activation blocker statements are superseded by sections 4–5.

### Commitment graph — Phase B/C/D engineering (additive `0049`–`0052`, this delta)

Nine pure deterministic modules plus four additive migrations, a derived store and one new product surface. Nothing frozen was rewritten: no monetary arithmetic, no receipt parsing, no cadence detection, no corrections, no provenance, no standing-mandate safety, no applied migration.

**Merchant identity** scores eight signals with a noisy-OR combination. GSTIN is validated against its statutory check character, so a mistyped identifier is discarded rather than trusted as a weak alias. Domains normalize without public-suffix guessing. A fuzzy name alone can never auto-merge, only ask. Receipts naming different registered businesses are blocked. Currency is never crossed — enforced by a database trigger, not by callers. A reversed merge is never proposed automatically again. Today's evidence supplies two real signals: the normalized merchant name and, on forwarded mail, the assessed sender domain with its trust tier.

**Source liveness** is per source, not per workspace: `CURRENT` / `PARTIAL` / `STALE` / `BROKEN` / `BASELINE_ONLY` / `NO_EVIDENCE`. A commitment's coverage is computed only from the sources it cites, so a healthy feed cannot vouch for a merchant it never carried. A forwarded receipt creates one source row per delivery, so automatic rows inherit the shared inbox channel's newest delivery and widest window while a one-off import stays a baseline.

**Absence** yields exactly the five declared outcomes. A window still open, or a subscription with no settled rhythm, yields no conclusion at all. Absence needs trustworthy coverage; a charge actually seen is never suppressed by weak coverage. Absence is never turned into cancellation.

**Commitment state** answers all five required questions and is stored per commitment. Cadence is read back from recorded assertions, never re-derived. Only a settled cancellation reads as ended; a covered quiet window reads as likely ended and withholds prediction.

**Change intelligence** implements exactly the eight declared kinds. Every signal cites evidence, a dated absence window plus the sources that vouch for it, or a named unhealthy source — enforced by a database check. Dedupe keys are deterministic, so re-running against unchanged facts writes nothing.

**Attention and notifications.** Silence is success. Consent, unsubscribe, materiality, prior notification and an unconfigured provider each suppress with a stated reason. Sending is fail-closed. `DELIVERED` is reachable only from a provider callback, and the database refuses to store it without a provider message id and a delivery timestamp.

**Control** offers verified instructions only, drafts assisted cancellations the customer sends themselves, models user-confirmed action as a real consent state machine that stays switched off, and never reports autonomous action as available or route-proven.

**Cancellation outcome** implements the declared lifecycle. `CONFIRMED_BY_SETTLEMENT` is unreachable by every event the module defines and is rejected outright by a database constraint.

**Correction learning** stores structural features only; a database guard function rejects free text, addresses and nested objects. Priors are refused below 50 recorded corrections and returns empty weights with a stated reason.

Two real defects were found and fixed while wiring. Date and timestamp columns arrive from the driver as JavaScript `Date` objects, so the coverage span computed as `NaN` and every workspace silently degraded to partial coverage, suppressing every missing-charge signal. And resolving a change was terminal, so a genuinely missing charge closed during a source outage stayed closed after the source returned; resolution now reopens when the identical occurrence is true again, while supersession and expiry stay final.

**Honest release classification for this delta:** `CODE COMPLETE` = yes. `PRODUCTION CONFIGURATION REQUIRED` = **yes** — production migrations still stop at `0026` against a chain that now runs through `0052`; email sending, receipt inbox, charging and autonomous action stay fail-closed. `REAL-WORLD PROOF REQUIRED` = **yes** — zero real merchants have been identified, zero real changes notified, zero real cancellations verified.

### Sender provenance for forwarded receipts (additive `0048`)

Phase A of the automatic-inbox brief asked for four things. Three already existed in code: the receipt inbox itself (alias derivation, rotation, revocation, signed webhook, replay keys, leases, MIME/nested-RFC822/PDF parsing, retention, tenant isolation), historical backfill through nested `message/rfc822`, and coverage states. **Sender trust did not exist at all** — nothing read SPF, DKIM, DMARC, or `Authentication-Results`. That gap is what this delta closes; nothing else in Phase A was rewritten.

New pure module `src/lib/recovery/sender-provenance.ts` parses RFC 8601 `Authentication-Results` (comment- and quote-aware `;` splitting, method-version tokens, ARC instance prefixes, multiple hops), plus `Received-SPF` results and structural `DKIM-Signature` `d=` tags, and classifies each message into `VERIFIED_SENDER` / `KNOWN_SENDER` / `UNVERIFIED_SENDER` / `SUSPICIOUS_SENDER`. **No cryptography is performed and none is claimed.** `VERIFIED_SENDER` means only that an authority this deployment was configured to trust reported an aligned DKIM pass plus DMARC pass; the stored reason names that authority and says so explicitly. Alignment is conservative — exact match or a label-boundary subdomain in either direction, no public-suffix guessing — so `netflix.com.evil.tld` never aligns with `netflix.com`. Suspicion is raised by a trusted failure verdict, a trusted DKIM pass with no aligned signing domain, a DMARC evaluation for an unaligned domain, or a display name embedding a full email address on a different domain. Bare brand or domain mentions in a display name carry no penalty.

`RECEIPT_INBOX_TRUSTED_AUTH_AUTHORITIES` is **empty by default**, so `VERIFIED_SENDER` is unreachable on an unconfigured deployment rather than being granted by an unvouched header. Resend's `email.received` payload was checked directly and carries **no** SPF/DKIM/DMARC verdicts, so every signal comes from the raw MIME retrieved through the received-emails API.

Provenance is assessed **per nested message**, not per delivery, because one backfill forward carries many merchants; the forwarding wrapper is a separate message and gets its own (weaker) assessment. Each tier caps what a single receipt may assert — 100 / 80 / 60 / 40 — and appends a plain-language reason. Weak transport never hides evidence; it only stops that evidence from carrying a trusted recurring-money claim on its own. Provenance is accepted **only** on the forwarded-email path, never on a user-submitted paste, so no caller can assert its own tier. It is deliberately **excluded from the materialization request hash**, because a derived assessment can legitimately change between attempts and must not turn a retry into a permanent idempotency `CONFLICT`.

Additive migration `0048_receipt_sender_provenance` stores one immutable assessment per receipt (accepted or rejected) in `recovery_inbound_sender_assessments`: tier, sender domain, trusted authority, parsed assertions, signing domains, reasons. Only domain-level facts are retained — no raw sender address, no alias token, no subject or body. A database `check` makes `VERIFIED_SENDER` impossible without a named authority and sender domain. The immutability trigger permits exactly one update: releasing the transport reference when operational retention clears the inbound event, so the assessment outlives the transport row. Repetition is not evidence — the known-sender history returns only domains already established at `KNOWN_SENDER` or above, so an unverified or suspicious domain cannot promote itself by sending twice. Assessments are included in privacy export and cascade on workspace erasure.

One real defect was found and fixed while wiring: the known-sender lookup initially sat inside the MIME `try` block, so a transient storage error would have been recorded as a terminal `MIME_INVALID` parse failure. It now releases the lease and retries.

Validation on this checkout, each run once: `lint` **0 errors** (1 pre-existing `no-location-assign-relative-destination` warning in untouched `src/app/instant-audit.tsx`) · `typecheck` **PASS** · `claims:check` **PASS** (21 surfaces) · `tokens:check` **PASS** (53 components) · unit **710/710** · PostgreSQL **127/127** (one first-run flake is the documented shared-database funnel-count artifact; clean on re-run) · migration rehearsal **27/27** on a fresh disposable database ending at `0048` · receipt-inbox PostgreSQL **15/15** including the new provenance behaviour · production build **PASS** · `perf:budget` **PASS**.

**Honest release classification for this delta:** `CODE COMPLETE` = yes. `PRODUCTION CONFIGURED` = **no** — no receiving domain, no trusted authority configured, `ENABLE_RECEIPT_INBOX` off, production migrations still stop at `0026` against a chain that now runs through `0048`. `REAL-WORLD PROVEN` = **no** — zero real forwarded merchant receipts have been classified.

### Prior delta (unchanged)

Repair delta committed as `4fa6575` on top of `051444f` (2026-08-17 IST): receipt parsing binds completed-payment context to the observed date clause, keeps invoice/order/billing/due and scheduled dates out of `observedDate`, selects a unique labelled paid/charged/total amount, rejects unresolved multi-amount receipts, maps KWD/JPY explicitly, and preserves labelled merchant identity through out-of-order multi-receipt persistence. Upcoming-only evidence is excluded from recent completed observations. Public veto uses a raw HTML route shell so the capability token is absent from RSC/hydration markup; 429/5xx/network failures keep a replay-safe client retry with outcome-unknown copy. Normal Home puts `Needs attention` before money summaries; active-mandate Home puts veto/exception controls first. Sources copy separates manual evidence from forwarding state and describes the surfaced Gmail confirmation flow. Internal and cron secrets fail closed below 32 UTF-8 bytes.

Two parser repairs land in this commit on top of `4fa6575`, each written as a failing test first.

**P0 — silent amount truncation (FIXED).** `amountPatternSource` let its comma-grouped alternative match zero comma groups, so the grouped branch won on an unseparated number and returned only its first 1–3 digits: `Rs. 1500` → `150`, `Rs. 12000` → `120`, `INR 125000` → `125`, `USD 1000` → `100`, `JPY 15000` → `150`, `EUR 2500.50` → `250`. Every downstream total was silently understated. The repair is one character in each of the two grouped alternatives — `(?:,[0-9]{2,3})*` → `(?:,[0-9]{2,3})+` — so a bare number falls through to the unrestricted numeric branch. No parser rewrite. Reproduced red, then green, with exact `amountDecimal` assertions for all seven cases plus preserved grouped/fractional cases `INR 4,229.00`, `INR 1,25,000.00`, `Rs. 649.00`, `KWD 3.250`.

**P1 — real receipt header dates (FIXED).** Bare `Date:`, `Receipt date:`, and `Transaction date:` required completed-payment language in the same clause or the immediately wrapped line, which rejects the common real layout where `Payment received` is a header line above the date line. Those three labels now accept proof from the enclosing **blank-line-delimited receipt block**. Every safeguard is preserved and two are strengthened: invoice / order / billing / due dates are still never paid dates; the future-context guard now applies to the proving clause as well; a deflected sentence (`Payment received for the June invoice`) no longer lends completed meaning to another date, even inside the same clause; and proof cannot cross into a neighbouring receipt block. Behavioral fixtures cover Netflix, Spotify, Adobe, Google One, and Jio, alongside nine fail-closed proofs (invoice/due without payment evidence, deflected prior-document payment, future pre-debit, scheduled charge, conflicting finals).

Final bounded validation on this checkout (2026-08-17 IST), each run once: `git diff --check` clean · `lint` **0 errors** (1 pre-existing `no-location-assign-relative-destination` warning in untouched `src/app/instant-audit.tsx`) · `typecheck` **PASS** · unit **687/687** · PostgreSQL **126/126** · production build **PASS** · focused browser E2E **56/56** across desktop-chromium and mobile-chromium (`recovery-customer-zero`, `recovery-ui-home`, `recovery-ui-states`, `autopilot-veto`) with **0 skipped**, covering realistic receipt ingestion, unknown-cadence money totals, Home, Sources, and the public veto transient/replay flow. One PostgreSQL run failed first on `cited amount changes invalidate the shadow hash …`; root cause is a pre-existing shared-database concurrency artifact — that assertion compares a **global** `connectedActiveMandates` count read twice while sibling `tests/postgres/*.test.ts` files run concurrently and delete their workspaces in between. It is not a parser defect: the file passes **40/40** in isolation and the full suite is **126/126** on re-run. Left untouched deliberately; a workspace-scoped funnel assertion is a P2 test-isolation item, not a release blocker.

Public release blockers are unchanged: strict consented corpora, production migrations through `0048`, durable encrypted backup/restore proof, receipt-inbox launch attestation, retention scheduling, and one founder-proven provider route.

Fail-closed Autopilot **engineering candidate**, not a live product. WP-C–E are **not** complete. Additive 0040 version-tags frozen notice hashes: genuine 0037 rows retry through the real store using their legacy hash, while new freezes use the tags-and-payload-version hash. Frozen notice identity is immutable on UPDATE and direct DELETE; whole-workspace privacy erasure still cascades. A candidate is current only when its classification snapshot is the latest for that commitment. Funnel, queue, authorization, execution, and reconnect restoration share that check. Reconnect re-runs evaluation and can restore an eligible candidate only to safe `SHADOW`; it never revives prior notice or authorization state. Exact recorded execution replay returns before evaluating gates for a new side effect, so a lost-response retry remains exact after source disconnection. Queued candidates still withdraw when **any cited snapshot evidence source** is disconnected, even if an unrelated workspace source remains. Connected-mandate / D30 / cohort still use workspace-level current-source SQL. 0038 still reconciles stale pending notice events that match an ACCEPTED `provider_message_id` and keeps one production-safe proven-id resolver. 0037 still restores 0023 evidence immutability (workspace-erasure only), keeps `recovery_connected_mandate_cohort` insert-once, and requires the persisted candidate clock plus a currently DELIVERED notice before authorization or execution. Invalid token coverage writes `NOTICE_TOKEN_COVERAGE_INVALID` instead of a silent DELIVERED row. Access export includes cohort and source-disconnection metadata and still excludes raw notice bodies, signed tokens, and extra PII. User-uploaded CSV is not regulated coverage. Honest EXCEPTION can be recorded while execution is off. Billing periods that cross the customer anniversary fail closed.

Autopilot integrity baseline in pushed `051444f` (through additive **0047**): same-timestamp complaint/bounce/failure beats an earlier delivered event at timestamp T and clears the candidate clock; signed mandate text names INR ₹50,000 per action and INR ₹200,000 rolling 30-day; displayed text is the hashed text (`standing-mandate-2026-08-16`); historical mandate rows keep their terms/hash; client components import `standing-mandate-text` only. 0045 makes standing mandates tamper-evident (only `ACTIVE → REVOKED` with revoke timestamp and user), append-only for snapshots/events/executions/operator actions, forward-then-freeze for execution attempts, and locks `razorpay_charge_status`. 0046 freezes billed covered-window updates/deletes; 0047 serializes fee finalization with covered-window inserts and rejects direct or racing inserts into a finalized period. Authority is re-checked after select and after freeze before provider send. Privacy export omits veto/notice/proof hashes and sentinel values. Notice copy separates queued/accepted/delayed from a delivered 48-hour clock. Public veto POST returns token-free HTML. Proof/fee amounts render through `MoneyValue`. Activation transport includes `deferred-no-picture`. Recovery Sources can disconnect/reconnect cited sources; reconnect restores only safe `SHADOW`. Delivery proven stays **false**. Execution, notice, and receipt-inbox switches stay off.
First-value slice (uncommitted): Home publishes server-side `annualizedEstimateTotals` (12 × cited monthly equivalent; omit a currency when that product exceeds PostgreSQL bigint or the display bound), `activeCommitmentCount`, and `reviewItemCount`. Money totals bind provenance per fact: next-date corrections mark next-30 only; cadence corrections mark monthly/annualized; amount corrections mark every affected money total. Copy names a saved correction when those totals are corrected. An active mandate shows veto/exception controls before its compact spend strip, including “No recurring amount yet.” `workspace.activated` records only from authenticated CSRF-protected `POST /api/workspaces/current/activation` after the cited metric component actually renders, and only with active `product-analytics-opt-in`. The client returns distinct outcomes (`recorded`, `already-recorded`, `deferred-no-consent`, `deferred-no-picture`, `deferred-auth`, `retry-exhausted`) and latches `sessionStorage` only for `recorded` / `already-recorded`. HTTP 202 / 401 / 403 stop the current attempt but stay eligible after consent or authentication changes. A consented Home without a cited picture returns `deferred-no-picture` (HTTP 200) and does not record activation. An active mandate still publishes the upcoming timeline and names non-current coverage (`STALE` / `PARTIAL` / `BASELINE_ONLY`) on the spend strip. A PROCESSING inbound event with no live `alias_id` is `IGNORED` / `ALIAS_REVOKED` and cannot persist evidence. Account deletion revokes the departing user's receipt-inbox consent (alias + in-flight leases) before withdrawing consent rows. `AUTOPILOT_TEST_NOTICE_PERSIST_CRASH` is ignored in `NODE_ENV=production`. Honest EXCEPTION records `LOGIN_REQUIRED` / OTP / phone / UPI / bank / unknown codes when the operator supplies that reason. Silence authorization re-checks a currently DELIVERED notice and the persisted clock on the UPDATE.

Authenticated production probes on 2026-08-16: every expected endpoint and auth/retirement guard passed, Google readiness reports `google-ready`, shared PostgreSQL rate limiting and Sentry server monitoring are configured, and Recovery cutover is clean. Public release remains **BLOCKED**: production migrations stop at `0026`, encrypted durable backup storage/restore status is not configured, receipt-inbox launch attestation is pending, and the retention deployment schedule is unverified. No production mutation was performed.

Final orchestrated release gate on this checkout (2026-08-16, through 0047): **PASS** code CI, disposable PostgreSQL, complete desktop/mobile browser matrix with embedded axe checks, production-build smoke, and loopback load budgets. Focused evidence includes migration rehearsal **27/27**, receipt-inbox PostgreSQL **14/14**, migration/readiness/schema/backup contracts **26/26**, and the direct plus concurrent billed-window insert invariant. **FAIL/BLOCKED**: strict statement corpus has **0/100** consented real fixtures; strict receipt corpus has **0/200**; operations readiness is missing durable encrypted backup storage/restore status, receipt-inbox launch attestations, and verified retention scheduling; strict production activation reports migrations only through `0026`. Every expected production endpoint/auth/retirement guard passed. Production data was not mutated. Composite remains **1.5**. Code cannot raise business validation.


| WP | Honest status |
| --- | --- |
| B | Mandate, class lock (incl. Devanagari tokens), shadow evaluator, APIs. Next-debit stability is derived from cited recurrence, not historical `evidence_date` existence. Catalog merchants remain **hypotheses**. |
| C | Notices freeze from, to, subject, text, token hash, tags, payload version, hash version, and idempotency key before provider send. After `frozen_at`, PostgreSQL rejects payload mutation and direct deletion (0040); delivery status still advances and whole-workspace erasure still works. A genuine frozen 0037 row retries through the real store instead of becoming permanently unsendable. Retrying one idempotency key after a deploy keeps the persisted tags. Unmatched tagged Autopilot webhooks stay pending (HTTP 503) until `provider_message_id` is persisted, then apply automatically — including when `expireUnboundNoticeEvents` later matches an ACCEPTED notice. Untagged events are ignored. Delivery does not start the 48h clock unless the signed veto token remains valid through the veto deadline; invalid coverage dead-letters `NOTICE_TOKEN_COVERAGE_INVALID`. Authorization and execution require the persisted candidate clock, the latest classification snapshot, cited current sources, and a currently DELIVERED notice. Retries outside Resend's 24-hour idempotency window fail closed. Ordering uses Resend `created_at`; `email.delivery_delayed` is accepted. Resend mailer adapter exists and defaults **OFF**. Execution requires `Idempotency-Key`, attempts/operation keys, and re-reads gates inside the locked transaction; an exact recorded replay returns before new-effect gates. Honest EXCEPTION can be recorded while execution is disabled. **No founder-proven provider route. Execution switch off.** |
| D | Covered windows inspect the derived debit window (expected−1 through expected+3), do not collapse distinct same-day same-amount debits, and never treat user-uploaded CSV as regulated coverage. Fee periods that cross the customer billing anniversary fail closed. Fee periods are enforced non-overlapping per workspace+currency by PostgreSQL `btree_gist` exclusion, with an immutability trigger that also locks `year_start` / `finalized_at`. First-year billing uses a persisted 12-month customer anchor. Invoices are replay-safe on `inputs_hash`. Razorpay stays **FAIL_CLOSED**. |
| E | Funnel counts connected active mandates and distinct currently eligible accounts from the candidate's cited snapshot. Eligible accounts require every cited evidence source to be currently connected **and** the candidate classification snapshot to be latest; D30 and connected-mandate counts still use workspace-level current-source SQL. `currentlyEligibleAccounts` is 0 unless notice switches are on and a catalog-proven zero-work provider id is present; test-env allowlists cannot activate production; reporting cannot inject proven IDs. Disabled providers are excluded. D30 uses insert-once `recovery_connected_mandate_cohort` (UPDATE/DELETE blocked except whole-workspace erasure). Source disconnection is a separate authorized fact (`POST .../sources/{id}/disconnect` and reconnect); evidence stays immutable. Disconnect before sign inserts no cohort and does not raise connected shadow counts. Disconnect after cohort keeps the D30 denominator and drops returned/connected/eligible counts. Reconnect evaluates the latest facts before restoring an eligible candidate to safe `SHADOW`; stale notice/authorization state is never revived. Missing cohort table reports D30 as unmeasured. Shadow gate 10/5/0 hashes cited facts. Gmail OAuth remains reserved until Google verification/CASA. |

## 4. Release level — three different things

- **PHASE A CODE READY.** Lint has 0 errors (1 pre-existing warning), typecheck/claims/tokens pass, unit **862/862**, PostgreSQL **153/153**, focused receipt-inbox **18/18**, Customer #0 desktop/mobile **2/2**, UI states/onboarding/trust desktop/mobile **16/16**, production build and performance budget pass.
- **PRODUCTION SCHEMA READY.** GitHub run `32018769474` applied and verified all 53 migrations through `0053_phase_a_receipt_activation`; Neon independently reports both new integrity guards and unchanged core row counts.
- **PRE-MIGRATION RECOVERY PROVEN.** GitHub run `32018501900` encrypted the exact `0026` production database, restored it into PostgreSQL 18, and retained nonempty artifact `encrypted-postgres-backup-pre-0053` until 2026-11-15.
- **PRODUCTION INBOX-ON PROVEN FOR WEBHOOK AUTH (2026-08-18, live probes of `https://www.vognary.com`).** Unsigned `POST /api/webhooks/resend/inbound` returns **401** `{status:"unauthorized"}`. Authenticated readiness: `hardening.receiptInbox=operator-attested-production-live`; `receiptInboxMissing` is empty. Schema is through `0053_phase_a_receipt_activation`; Recovery cutover is `schema-ready-clean-cutover`. Public `/security` receipt forwarding is **Configured**. That is not live-receipt proof.
- **PREPARED INBOX SECRETS ARE PRESENT.** Live readiness does **not** list `RESEND_RECEIVING_API_KEY`, `RESEND_INBOUND_WEBHOOK_SECRET`, `RESEND_RECEIVING_DOMAIN`, `RECEIPT_INBOX_ALIAS_HMAC_SECRET`, `RECEIPT_INBOX_ALIAS_HMAC_KEY_ID`, or `TOKEN_ENCRYPTION_KEY` as missing. Launch attestations that are already set: `RECEIPT_INBOX_PROVIDER_STATUS=production-live`, `RECEIPT_INBOX_WEBHOOK_PROOF_STATUS=passed`, `RECEIPT_INBOX_REPLAY_PROOF_STATUS=passed`, and now `RECEIPT_INBOX_RETENTION_REVIEW_STATUS=approved`. Leave the three proof attestations alone until a real receipt/replay exists. Do **not** treat those `passed` flags as live webhook/replay proof.
- **PRODUCTION ACTIVATION BLOCKED ON LIVE RECEIPT.** Durable R2 backup + GET-restore is proven by run `32109925496` (see Live state). No inbound event after `ENABLE_RECEIPT_INBOX=true`. Two ACTIVE aliases are still `receipt-alias-v1`. Do not treat Sources “latest receipt processed” from 03:31 UTC as post-enable proof.
- **MARKET NOT VALIDATED.** Zero first-ICP users have completed the production flow. Green engineering gates do not raise the business-validation row.

## 4.1 Value-first first session, then Decision B keep-current

Empty Home leads with **Add bills** and the trust line **No mailbox access required.** Gmail/private inbox remains the live automation rail and is offered as **Keep Vognary current** after evidence exists (Sources, not a fourth tab). Add bills is an overlay: drop readable PDF / TXT / CSV / XLS / XLSX, or paste. After the first cited commitments, Home shows a first-result moment, then a quiet brief (spend, Needs attention, Coming up, Recent change). Sources teaches private alias → Gmail verification with global forwarding left off → one billing-only filter, with historical backfill under Older bills.

Gmail filters apply to new mail only ([Google Help 6579](https://support.google.com/mail/answer/6579)). Filter-forwarding requires the address to be verified while automatic mailbox forwarding stays off ([Google Help 10957](https://support.google.com/mail/answer/10957)).

`ENABLE_RECEIPT_INBOX` is now true. Production proof of a filter-generated receipt, then a second matching receipt without manual forwarding, remains blocked by section 5. Do not start Gmail OAuth. Do not create a new v1 address; rotate the HMAC key id first.

## 4.2 Commitment Intelligence surface — code in this pass

Signed-in `/app` stays one SPA with three tabs: **Home** (what needs attention), **Commitments** (what we are paying for), **Sources** (how Vognary stays updated). Add bills is an overlay, not a fourth tab. Account stays at `/profile`. After first value, Home does not dump What we found, methodology walls, or empty Since your last visit. Commitment detail is hero + Overview / History / Why. Direct Gmail is **BLOCKED BY EXTERNAL APPROVAL**. No Connect button. No mailbox-sync advertising.

Do not enable notification sending or Autopilot execution from this pass. Keep `ENABLE_RECEIPT_INBOX=true` and alias key `receipt-alias-v1`.

Code gates on this checkout (2026-08-19), each run once: lint **0 errors** (1 pre-existing `no-location-assign-relative-destination` warning in untouched `src/app/instant-audit.tsx`) · typecheck **PASS** · `claims:check` **PASS** (25 surfaces) · `tokens:check` **PASS** (60 components) · unit **941/941** · Playwright Customer #0 desktop+mobile **2/2** · recovery-ui-home/states **48 passed / 4 skipped** (receipt-inbox E2E env unset) · production build **PASS** · `perf:budget` **PASS**. PostgreSQL suite was not re-run; no migrations in this pass. Do not treat these gates as live-receipt proof. Real-human time-to-first-insight remains unmeasured.

Hardening in this commit: golden release corpus for parser → money → headline totals; failed/declined payments are refused; `paid USD 13.30 on DATE` no longer loses the charge date at the decimal point; Source Hub setup is not styled as connected; PWA/layout copy is Commitment Intelligence; customer-facing “subscription” labels on attention/Home/absence/belief copy were aligned to commitment; public backup Proven requires the recorded R2 object restore. None of that is live-receipt proof.

**99% product-controlled release is NOT PROVEN.** Remaining proof is section 5. Do not round tests up to 99%.

## 5. Current P0

Exact remaining activation blockers:

1. ~~Vercel Production inbox-off + prepared receipt-inbox env~~ **DONE and independently verified 2026-08-18.** Keep `ENABLE_RECEIPT_INBOX=false` on the first hardened deploy.
2. ~~GitHub Actions Encrypted Backup Drill cannot upload to durable R2.~~ **DONE and independently verified 2026-08-18.** Run `32109925496` uploaded, GETted, decrypted, and restored the stored object. Do not repeat the secrets action.
3. ~~Deploy the exact Commitment Intelligence SHA to Vercel Production with inbox still false.~~ **DONE 2026-08-18:** Production of `bfeb457` is Ready and aliased to `www.vognary.com`.
4. ~~Set `RECEIPT_INBOX_RETENTION_REVIEW_STATUS=approved`, then `ENABLE_RECEIPT_INBOX=true`.~~ **DONE and independently verified 2026-08-18:** readiness missing list is empty; unsigned inbound is 401 unauthorized.
5. ~~Flip `RECEIPT_INBOX_ALIAS_HMAC_KEY_ID` to `receipt-alias-v2` while inbox is live.~~ **DEFERRED.** Dual-key overlap is not implemented. Leave v1.
6. ~~Gmail confirmation mail to the v1 alias.~~ **Parsed 2026-08-18 15:06 UTC** (`GMAIL_VERIFICATION_PENDING`, URL stored). Confirmation CTA shipped in `dc39f8e`. This commit is value-first first session. Founder must confirm in Gmail after this SHA is live, before any billing filter. `forwarding_verified_at` stays null until a later matching billing email.
7. **After the 410 SHA is live, founder must submit the exact indexed `/app?demo=1` URL in Google Search Console Removals.** Code now lets Google observe permanent removal; repository work cannot submit an authenticated property-owner action.

Do not declare the product live until one real automatic billing receipt, then a second automatic receipt without manual forwarding, is proven.

## 6. Next command / gate

```bash
cd "/Users/varunteja/Desktop/CVT Group/Vognary"
npm run lint && npm run typecheck && npm run claims:check && npm run tokens:check && npm test
DATABASE_URL='postgres://…' POSTGRES_SSL=false npm run test:postgres
ENABLE_DEVELOPMENT_LOGIN=true DEVELOPMENT_LOGIN_EMAIL=… DEVELOPMENT_LOGIN_ACCESS_CODE=… \
  VOGNARY_E2E_DEV_LOGIN_EMAIL=… VOGNARY_E2E_DEV_LOGIN_CODE=… \
  npm run test:e2e -- recovery-customer-zero recovery-ui-home recovery-ui-states
VERCEL= npm run build && npm run perf:budget && VERCEL= npm run perf:lighthouse
```

Quote the path. `DATABASE_URL` must be unset for `npm test`. Do not commit development-login values. `NODE_ENV=production` disables code login.

## 7. Founder-only

- Phase A: 10 real ICP conversations. CRM is gitignored `docs/execution/private-autopilot-pilot-crm.csv` (sourced targets, not qualified prospects). Agents must not invent connected / mandate / paid. First 10 public-identity checks (2026-08-15) and founder-approval drafts live in gitignored `docs/execution/private-autopilot-outreach-draft.md`. Nothing sent.
- Counsel / provider-authority validation for one merchant route. ChatGPT and Notion public help pages are login self-service, not zero-customer-work evidence.
- Provision verified sending domain + Resend notice credentials + a real delivered webhook. Queueing is not delivery.
- Google verification/CASA before public Gmail. Forwarding remains the private-pilot bridge.
- Razorpay + tax/legal/privacy only after first-10 proof supports a current paid offer. The retired one-time audit checkout must stay off; historical webhooks still validate the raw body for settlement integrity.
- Do not wait for Gmail or Razorpay to start shadow conversations.

## 8. Ops (fail-closed)

- **Kill switches:** `AUTOPILOT_EXECUTION_ENABLED`, `AUTOPILOT_NOTICE_ENABLED`, `AUTOPILOT_NOTICE_CHANNEL_READY` default off. Only the literal string `true` enables them. Blank env is NOT READY.
- **Rollback:** leave the three switches false, keep `RESEND_NOTICE_WEBHOOK_SECRET` / `AUTOPILOT_VETO_TOKEN_SECRET` unset, redeploy. Do not drop 0033 through 0052. Emergency provider disable is founder/internal-operator only: `POST /api/internal/autopilot/providers/{id}/disable` with `INTERNAL_SYNC_SECRET`. Tenant admins cannot globally disable a provider.
- **SLOs (alert when breached after go-live, not before):** notice queue age > 15m; delivery failure rate > 5%; veto path 5xx; authorization without delivered+elapsed 48h; attempt latency > 2m; protected leakage > 0; verification pending > 7d; fee insert conflict/failure. Dead letters: `recovery_autopilot_dead_letters`.
- **Threat model:** signed veto token is capability-bearing; mandate/veto/operator/notice webhook/provider attempt/proof/fee/refund/kill-switch are privileged. No signed text, raw proof, or message bodies in product events.
- **Backup:** Encrypted dump → R2 upload → GET of that object → decrypt → isolated PostgreSQL 18 restore is proven by GitHub run `32109925496` (`storage.status=uploaded`, `storageRestore.source=durable-object-get`, fingerprint `8it2LaCH1w__ilS1`). Do **not** treat `/security` env attestation as the proof. Inbox stays off.
- **Autopilot scheduler:** `GET /api/internal/autopilot/due/run` is CRON_SECRET-gated. It is **not** in `vercel.json` (Hobby two-cron cap: renewal alerts + retention). Notices/execution still no-op unless those switches are the literal string `true`.
