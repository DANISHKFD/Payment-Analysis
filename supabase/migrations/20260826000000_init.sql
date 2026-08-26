-- NPCI payment entity-wise analytics: core schema.
-- One long-format metrics table covers all six payment systems (UPI, IMPS,
-- NETC, NFS, AePS, CTS) despite their differing sheet shapes, keyed by
-- (payment_system, category, sub_category) rather than per-system columns.

create table if not exists monthly_uploads (
  id uuid primary key default gen_random_uuid(),
  month_label text unique not null,
  uploaded_at timestamptz not null default now()
);

create table if not exists entity_metrics (
  id bigint generated always as identity primary key,
  upload_id uuid not null references monthly_uploads (id) on delete cascade,
  payment_system text not null check (
    payment_system in ('UPI', 'IMPS', 'NETC', 'NFS', 'AePS', 'CTS')
  ),
  entity_name_raw text not null,
  entity_name text not null,
  category text not null check (
    category in ('remitter', 'beneficiary', 'issuer', 'acquirer', 'presenting', 'drawee')
  ),
  sub_category text check (sub_category in ('payment', 'cash_withdrawal')),
  volume numeric not null,
  value numeric not null
);

create index if not exists entity_metrics_upload_id_idx on entity_metrics (upload_id);
create index if not exists entity_metrics_system_entity_idx
  on entity_metrics (payment_system, entity_name);

alter table monthly_uploads enable row level security;
alter table entity_metrics enable row level security;

-- Public read access: the dashboard is viewable by anyone.
create policy "monthly_uploads_public_read" on monthly_uploads
  for select to anon, authenticated using (true);

create policy "entity_metrics_public_read" on entity_metrics
  for select to anon, authenticated using (true);

-- No insert/update/delete policies for anon/authenticated: writes only
-- happen via the upload-month Edge Function using the service role key,
-- which bypasses RLS entirely.

-- Aggregated views keep the Overview and Trends pages from having to
-- download every entity-level row (CTS/NFS alone are 1000+ rows/month)
-- just to show a per-system or per-entity total.

-- security_invoker: views run as the querying role (anon/authenticated) so
-- the RLS policies above apply, rather than defaulting to the view owner's
-- (postgres) privileges, which would silently bypass RLS.

create view payment_system_totals
  with (security_invoker = true) as
select
  m.id as upload_id,
  m.month_label,
  m.uploaded_at,
  e.payment_system,
  sum(e.volume) as total_volume,
  sum(e.value) as total_value
from entity_metrics e
join monthly_uploads m on m.id = e.upload_id
group by m.id, m.month_label, m.uploaded_at, e.payment_system;

create view entity_totals
  with (security_invoker = true) as
select
  m.id as upload_id,
  m.month_label,
  e.payment_system,
  e.entity_name,
  sum(e.volume) as total_volume,
  sum(e.value) as total_value
from entity_metrics e
join monthly_uploads m on m.id = e.upload_id
group by m.id, m.month_label, e.payment_system, e.entity_name;

grant select on payment_system_totals to anon, authenticated;
grant select on entity_totals to anon, authenticated;
