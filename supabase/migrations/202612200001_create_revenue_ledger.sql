-- CreatorFlow Studio revenue ledger. Manual entries are explicitly self-reported;
-- only trusted server-side payment webhooks should set provider_verified.
create table if not exists public.revenue_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_name text not null default 'CreatorFlow Studio',
  transaction_type text not null default 'sale' check (transaction_type in ('sale','refund')),
  amount_minor bigint not null check (amount_minor > 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','refunded','failed')),
  verification_status text not null default 'self_reported' check (verification_status in ('self_reported','provider_verified')),
  payment_provider text not null default 'manual',
  external_reference text,
  customer_email text,
  notes text,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint revenue_reference_unique_per_user unique (user_id, payment_provider, external_reference)
);
create index if not exists revenue_transactions_user_occurred_idx
  on public.revenue_transactions (user_id, occurred_at desc);
alter table public.revenue_transactions enable row level security;
revoke all on public.revenue_transactions from anon;
grant select, insert, update, delete on public.revenue_transactions to authenticated;
drop policy if exists "Users read own revenue transactions" on public.revenue_transactions;
create policy "Users read own revenue transactions"
  on public.revenue_transactions for select to authenticated
  using ((select auth.uid()) = user_id);
drop policy if exists "Users add own self reported revenue" on public.revenue_transactions;
create policy "Users add own self reported revenue"
  on public.revenue_transactions for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and verification_status = 'self_reported'
    and payment_provider = 'manual'
  );
drop policy if exists "Users update own self reported revenue" on public.revenue_transactions;
create policy "Users update own self reported revenue"
  on public.revenue_transactions for update to authenticated
  using ((select auth.uid()) = user_id and verification_status = 'self_reported')
  with check ((select auth.uid()) = user_id and verification_status = 'self_reported');
drop policy if exists "Users delete own self reported revenue" on public.revenue_transactions;
create policy "Users delete own self reported revenue"
  on public.revenue_transactions for delete to authenticated
  using ((select auth.uid()) = user_id and verification_status = 'self_reported');
comment on table public.revenue_transactions is
  'Revenue ledger. Browser-created rows are self-reported, not proof of payment. Provider-verified rows must be written by a trusted webhook using a server-side secret.';
