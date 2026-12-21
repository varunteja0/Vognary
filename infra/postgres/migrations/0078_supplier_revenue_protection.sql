-- Supplier revenue protection (preview, synthetic data only until the security gate clears).
-- Every table is workspace-scoped and cascades with the workspace. Amounts are exact paise.
-- Evidence rows, checks, case events and dispatch proof are immutable once written.

create function reject_supplier_update() returns trigger language plpgsql as $$
begin
  raise exception 'supplier evidence is immutable: %', tg_table_name using errcode = '55000';
end $$;

create table supplier_settings (
  workspace_id uuid primary key references workspaces(id) on delete cascade,
  business_name text not null default '' check (length(business_name) <= 120),
  payment_terms_days integer not null default 30 check (payment_terms_days between 0 and 365),
  dispute_window_days integer check (dispute_window_days between 1 and 365),
  language text not null default 'en' check (language in ('en','hi')),
  weekly_email boolean not null default false,
  trial_started_at timestamptz,
  updated_at timestamptz not null
);

create table supplier_sources (
  id uuid primary key,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  kind text not null check (kind in ('invoice','receipt','deduction','payment')),
  origin text not null check (origin in ('sheet','tally-xml')),
  file_name text not null check (length(trim(file_name)) between 1 and 200),
  content_sha256 text not null check (content_sha256 ~ '^[0-9a-f]{64}$'),
  headers jsonb not null check (jsonb_typeof(headers) = 'array'),
  mapping jsonb not null check (jsonb_typeof(mapping) = 'object'),
  record_count integer not null check (record_count between 1 and 20000),
  skipped_count integer not null default 0 check (skipped_count >= 0),
  created_by uuid not null references users(id),
  created_at timestamptz not null,
  removed_at timestamptz,
  unique (workspace_id, kind, content_sha256)
);
create index supplier_sources_active on supplier_sources(workspace_id, created_at) where removed_at is null;

create function guard_supplier_source_update() returns trigger language plpgsql as $$
begin
  if (to_jsonb(new) - 'removed_at') is distinct from (to_jsonb(old) - 'removed_at') then
    raise exception 'supplier sources can only be removed or restored' using errcode = '55000';
  end if;
  return new;
end $$;
create trigger supplier_sources_guard before update on supplier_sources
for each row execute function guard_supplier_source_update();

-- Rows survive a source's removal so case baselines and recovery stay provable.
create table supplier_rows (
  source_id uuid not null references supplier_sources(id) on delete cascade,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  row_no integer not null check (row_no >= 0),
  line integer not null check (line >= 0),
  invoice_no text not null check (length(trim(invoice_no)) between 1 and 120),
  amount_paise bigint not null,
  record_date date,
  buyer text check (length(buyer) <= 200),
  place text check (length(place) <= 200),
  reason text check (length(reason) <= 500),
  reference text check (length(reference) <= 120),
  primary key (source_id, row_no)
);
create index supplier_rows_workspace on supplier_rows(workspace_id, source_id);
create trigger supplier_rows_immutable before update on supplier_rows
for each row execute function reject_supplier_update();

create table supplier_buyer_rules (
  workspace_id uuid not null references workspaces(id) on delete cascade,
  buyer_key text not null check (buyer_key ~ '^[a-z0-9]{1,120}$'),
  buyer_name text not null check (length(trim(buyer_name)) between 1 and 200),
  payment_terms_days integer check (payment_terms_days between 0 and 365),
  dispute_window_days integer check (dispute_window_days between 1 and 365),
  allowances jsonb not null default '{}'::jsonb check (jsonb_typeof(allowances) = 'object'),
  updated_by uuid not null references users(id),
  updated_at timestamptz not null,
  primary key (workspace_id, buyer_key)
);

-- One row per check. Stores what was found, not the rows: any check can be recomputed from rows and terms.
create table supplier_checks (
  id uuid primary key,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  as_of date not null,
  reason text not null check (reason in ('upload','remove','rules','settings','manual','schedule')),
  terms jsonb not null,
  source_ids uuid[] not null,
  record_count integer not null check (record_count >= 0),
  invoice_count integer not null check (invoice_count >= 0),
  billed_paise bigint not null,
  red_paise bigint not null check (red_paise >= 0),
  yellow_paise bigint not null check (yellow_paise >= 0),
  finding_ids text[] not null,
  created_by uuid references users(id),
  created_at timestamptz not null
);
create index supplier_checks_latest on supplier_checks(workspace_id, created_at desc);
create trigger supplier_checks_immutable before update on supplier_checks
for each row execute function reject_supplier_update();

create table supplier_cases (
  id uuid primary key,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  finding_id text not null check (length(finding_id) between 1 and 400),
  invoice_key text not null,
  invoice_no text not null,
  buyer text,
  place text,
  finding_type text not null,
  category text,
  amount_paise bigint not null check (amount_paise > 0),
  finding jsonb not null check (jsonb_typeof(finding) = 'object'),
  baseline_source_ids uuid[] not null,
  status text not null default 'open' check (status in ('open','sent','accepted','partial','rejected')),
  version integer not null default 1 check (version > 0),
  assignee text check (length(assignee) <= 80),
  follow_up_on date,
  sent_at timestamptz,
  closed_at timestamptz,
  agreed_paise bigint check (agreed_paise >= 0),
  recovered_paise bigint not null default 0 check (recovered_paise >= 0),
  recovered_rows jsonb not null default '[]'::jsonb check (jsonb_typeof(recovered_rows) = 'array'),
  recovered_at timestamptz,
  opened_by uuid not null references users(id),
  opened_at timestamptz not null,
  updated_at timestamptz not null,
  unique (workspace_id, finding_id),
  check (recovered_paise <= amount_paise),
  check ((status in ('accepted','partial','rejected')) = (closed_at is not null)),
  check (status <> 'partial' or agreed_paise is not null)
);
create index supplier_cases_workspace on supplier_cases(workspace_id, opened_at desc);

create function guard_supplier_case_update() returns trigger language plpgsql as $$
begin
  if new.id <> old.id or new.workspace_id <> old.workspace_id or new.finding_id <> old.finding_id
     or new.invoice_key <> old.invoice_key or new.amount_paise <> old.amount_paise
     or new.finding <> old.finding or new.baseline_source_ids <> old.baseline_source_ids
     or new.opened_by <> old.opened_by or new.opened_at <> old.opened_at then
    raise exception 'a case keeps the finding it was opened for' using errcode = '55000';
  end if;
  if new.version <> old.version + 1 then
    raise exception 'case version must advance by one' using errcode = '40001';
  end if;
  if old.status in ('accepted','partial','rejected') and new.status <> old.status then
    raise exception 'a closed case keeps its outcome' using errcode = '55000';
  end if;
  if old.status = 'sent' and new.status = 'open' then
    raise exception 'a sent case cannot return to open' using errcode = '55000';
  end if;
  return new;
end $$;
create trigger supplier_cases_guard before update on supplier_cases
for each row execute function guard_supplier_case_update();

create table supplier_case_events (
  id uuid primary key,
  case_id uuid not null references supplier_cases(id) on delete cascade,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  kind text not null check (kind in ('opened','sent','outcome','assigned','note','recovered')),
  detail jsonb not null default '{}'::jsonb check (jsonb_typeof(detail) = 'object'),
  actor_user_id uuid references users(id),
  created_at timestamptz not null
);
create index supplier_case_events_case on supplier_case_events(case_id, created_at);
create trigger supplier_case_events_immutable before update on supplier_case_events
for each row execute function reject_supplier_update();

create table supplier_dispatches (
  id uuid primary key,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  client_id text not null check (client_id ~ '^[A-Za-z0-9_-]{8,64}$'),
  invoice_no text not null check (length(trim(invoice_no)) between 1 and 120),
  invoice_key text not null check (invoice_key ~ '^[A-Z0-9]{1,120}$'),
  cartons integer check (cartons between 0 and 1000000),
  vehicle_no text check (length(vehicle_no) <= 40),
  transporter text check (length(transporter) <= 120),
  place text check (length(place) <= 200),
  seal_no text check (length(seal_no) <= 60),
  dispatched_at timestamptz not null,
  created_by uuid not null references users(id),
  created_at timestamptz not null,
  unique (workspace_id, client_id)
);
create index supplier_dispatches_invoice on supplier_dispatches(workspace_id, invoice_key);
create trigger supplier_dispatches_immutable before update on supplier_dispatches
for each row execute function reject_supplier_update();

create table supplier_dispatch_photos (
  id uuid primary key,
  dispatch_id uuid not null references supplier_dispatches(id) on delete cascade,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  role text not null check (role in ('seal','load','pod')),
  content_type text not null check (content_type in ('image/jpeg','image/webp')),
  bytes bytea not null check (octet_length(bytes) between 1 and 614400),
  sha256 text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  created_at timestamptz not null,
  unique (dispatch_id, role)
);
create trigger supplier_dispatch_photos_immutable before update on supplier_dispatch_photos
for each row execute function reject_supplier_update();
