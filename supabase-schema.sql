-- ==============================================================================
-- QRIXO STUDIO - IDEMPOTENT DATABASE SETUP SCRIPT
-- Safe to run multiple times with zero errors.
-- Run in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/zklgspoqmuzgyaucbyin/sql/new
-- ==============================================================================

-- 1. Enable UUID Extension
create extension if not exists "uuid-ossp";

-- 2. Confirm yoganandam008@gmail.com immediately (fixes 'Email not confirmed')
update auth.users
set email_confirmed_at = now()
where email = 'yoganandam008@gmail.com';

-- 3. User Profiles Table (Stores Plan, Total Logins, and Account Details)
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  full_name text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'business')),
  total_logins integer not null default 1,
  last_sign_in_at timestamptz default now(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Ensure columns exist if table was already created earlier
alter table public.profiles add column if not exists total_logins integer default 1;
alter table public.profiles add column if not exists plan text default 'free';
alter table public.profiles add column if not exists last_sign_in_at timestamptz default now();

-- 4. Payments Table (Records UPI Transactions & Plans)
create table if not exists public.payments (
  id text primary key,
  user_id uuid references auth.users on delete cascade,
  user_email text not null,
  plan text not null check (plan in ('free', 'pro', 'business')),
  amount numeric not null,
  currency text default 'INR',
  payment_method text default 'upi',
  transaction_ref text not null,
  status text default 'completed',
  created_at timestamptz default now()
);

-- 5. Folders Table
create table if not exists public.qr_folders (
  id text primary key,
  user_id uuid references auth.users on delete cascade,
  name text not null,
  color text default '#1A73E8',
  created_at timestamptz default now()
);

-- 6. QR Codes Library Table
create table if not exists public.qr_codes (
  id text primary key,
  user_id uuid references auth.users on delete cascade,
  folder_id text references public.qr_folders(id) on delete set null,
  title text not null,
  type text not null,
  data jsonb not null,
  style jsonb not null,
  print_labels jsonb,
  tags text[] default '{}',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 7. Dynamic Redirect Links & Scan Events Table (For Pro/Business Analytics)
create table if not exists public.dynamic_links (
  id text primary key,
  user_id uuid references auth.users on delete cascade,
  short_code text unique not null,
  title text not null,
  target_url text not null,
  is_active boolean default true,
  scan_count integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.scan_events (
  id uuid primary key default uuid_generate_v4(),
  link_id text references public.dynamic_links(id) on delete cascade,
  timestamp timestamptz default now(),
  device text,
  os text,
  browser text,
  country text,
  city text
);

-- 8. Trigger to Automatically Create Profile on User Sign Up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, plan, total_logins, last_sign_in_at, created_at, updated_at)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'plan', 'free'),
    1,
    now(),
    now(),
    now()
  )
  on conflict (id) do update set
    email = excluded.email,
    updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

-- Recreate trigger on auth.users
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 9. Backfill existing users into public.profiles
insert into public.profiles (id, email, full_name, plan, total_logins, last_sign_in_at, created_at, updated_at)
select
  id,
  email,
  coalesce(raw_user_meta_data->>'full_name', split_part(email, '@', 1)),
  coalesce(raw_user_meta_data->>'plan', 'free'),
  1,
  now(),
  now(),
  now()
from auth.users
on conflict (id) do nothing;

-- 10. Enable Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.payments enable row level security;
alter table public.qr_folders enable row level security;
alter table public.qr_codes enable row level security;
alter table public.dynamic_links enable row level security;
alter table public.scan_events enable row level security;

-- 11. Row Level Security Policies
drop policy if exists "Allow user access to own profile" on public.profiles;
create policy "Allow user access to own profile" on public.profiles
  for all using (auth.uid() = id);

drop policy if exists "Allow user access to own payments" on public.payments;
create policy "Allow user access to own payments" on public.payments
  for all using (auth.uid() = user_id or user_id is null);

drop policy if exists "Allow user full access to folders" on public.qr_folders;
create policy "Allow user full access to folders" on public.qr_folders
  for all using (auth.uid() = user_id or user_id is null);

drop policy if exists "Allow user full access to qr_codes" on public.qr_codes;
create policy "Allow user full access to qr_codes" on public.qr_codes
  for all using (auth.uid() = user_id or user_id is null);

drop policy if exists "Allow user full access to dynamic_links" on public.dynamic_links;
create policy "Allow user full access to dynamic_links" on public.dynamic_links
  for all using (auth.uid() = user_id or user_id is null);

drop policy if exists "Allow insert on scan_events" on public.scan_events;
create policy "Allow insert on scan_events" on public.scan_events
  for insert with check (true);

drop policy if exists "Allow read on scan_events for link owner" on public.scan_events;
create policy "Allow read on scan_events for link owner" on public.scan_events
  for select using (
    exists (
      select 1 from public.dynamic_links
      where public.dynamic_links.id = public.scan_events.link_id
      and (public.dynamic_links.user_id = auth.uid() or public.dynamic_links.user_id is null)
    )
  );
