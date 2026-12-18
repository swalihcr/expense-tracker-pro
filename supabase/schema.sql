-- ============================================================================
-- Expense Tracker Pro (വരവ്-ചെലവ് കണക്ക്) - Supabase Database Schema
-- Run this SQL in your Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Create the transactions table (വരവ്-ചെലവ്)
create table if not exists public.transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  type text not null check (type in ('expense', 'income')),
  title text not null check (char_length(trim(title)) > 0),
  amount numeric(12, 2) not null check (amount > 0),
  category text not null,
  date date not null,
  note text default '',
  created_at timestamptz default now() not null
);

-- 2. Create index for fast user-specific queries
create index if not exists transactions_user_date_idx
  on public.transactions (user_id, date desc, created_at desc);

-- 3. Grant table permissions to Supabase roles
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on table public.transactions to authenticated;
grant all on table public.transactions to service_role;

-- 4. Enable Row Level Security (RLS)
alter table public.transactions enable row level security;

-- 5. Recreate RLS policies safely so each user can only access their own records
drop policy if exists "Users can view their own transactions" on public.transactions;
create policy "Users can view their own transactions"
  on public.transactions
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own transactions" on public.transactions;
create policy "Users can insert their own transactions"
  on public.transactions
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own transactions" on public.transactions;
create policy "Users can update their own transactions"
  on public.transactions
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own transactions" on public.transactions;
create policy "Users can delete their own transactions"
  on public.transactions
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- 6. Create the debts table (കടം - കൊടുക്കാനുള്ളതും കിട്ടാനുള്ളതും)
-- Completely separate from main income/expense transactions
-- ============================================================================
create table if not exists public.debts (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  debt_type text not null check (debt_type in ('receivable', 'payable')),
  person_name text not null check (char_length(trim(person_name)) > 0),
  amount numeric(12, 2) not null check (amount > 0),
  date date not null,
  due_date date,
  note text default '',
  status text not null default 'pending' check (status in ('pending', 'settled')),
  settled_at timestamptz,
  created_at timestamptz default now() not null
);

create index if not exists debts_user_date_idx
  on public.debts (user_id, status, date desc, created_at desc);

grant select, insert, update, delete on table public.debts to authenticated;
grant all on table public.debts to service_role;

alter table public.debts enable row level security;

drop policy if exists "Users can view their own debts" on public.debts;
create policy "Users can view their own debts"
  on public.debts
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own debts" on public.debts;
create policy "Users can insert their own debts"
  on public.debts
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own debts" on public.debts;
create policy "Users can update their own debts"
  on public.debts
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own debts" on public.debts;
create policy "Users can delete their own debts"
  on public.debts
  for delete
  to authenticated
  using (auth.uid() = user_id);

-- ============================================================================
-- 7. Create the savings table (Savings - കൈവശമുള്ള സേവിംഗ്സ്)
-- Completely separate from main income/expense and debt
-- ============================================================================
create table if not exists public.savings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  title text not null check (char_length(trim(title)) > 0),
  amount numeric(12, 2) not null check (amount > 0),
  received_month text not null, -- Format: YYYY-MM (e.g. 2026-12)
  note text default '',
  created_at timestamptz default now() not null
);

create index if not exists savings_user_month_idx
  on public.savings (user_id, received_month desc, created_at desc);

grant select, insert, update, delete on table public.savings to authenticated;
grant all on table public.savings to service_role;

alter table public.savings enable row level security;

drop policy if exists "Users can view their own savings" on public.savings;
create policy "Users can view their own savings"
  on public.savings
  for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own savings" on public.savings;
create policy "Users can insert their own savings"
  on public.savings
  for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own savings" on public.savings;
create policy "Users can update their own savings"
  on public.savings
  for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own savings" on public.savings;
create policy "Users can delete their own savings"
  on public.savings
  for delete
  to authenticated
  using (auth.uid() = user_id);
