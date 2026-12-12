-- ============================================================================
-- Expense Tracker Pro (വരവ്-ചെലവ് കണക്ക്) - Supabase Database Schema
-- Run this SQL in your Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Create the transactions table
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

-- 3. Grant table permissions to Supabase roles (fixes "permission denied for table transactions")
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
