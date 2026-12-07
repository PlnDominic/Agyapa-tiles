-- Audit log of every authenticated Hubtel callback (payload + outcome), for troubleshooting payments.
-- Only the server's service-role key can read or write it (RLS on, no policies).
create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  reference text,
  amount numeric,
  success boolean,
  result text,
  payload jsonb
);
alter table public.payment_events enable row level security;
create index if not exists payment_events_created_idx on public.payment_events (created_at desc);
