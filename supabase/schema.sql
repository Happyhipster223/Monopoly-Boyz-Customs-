-- Monopoly Boyz Customs: customer accounts, orders, VIP and rewards
-- Run this file in Supabase Dashboard > SQL Editor.
-- Admin access is controlled by the trusted app_metadata.role JWT claim, never user_metadata.

create extension if not exists pgcrypto;

create or replace function public.is_shop_admin()
returns boolean
language sql stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.shop_orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  service text not null,
  design_details text not null,
  preferred_style text,
  contact_info text,
  payment_method text not null check (payment_method in ('Cash App','PayPal')),
  status text not null default 'requested'
    check (status in ('requested','quoted','awaiting_payment','paid','in_progress','preview_ready','completed','cancelled')),
  subtotal numeric(10,2) not null default 0 check (subtotal >= 0),
  discount_amount numeric(10,2) not null default 0 check (discount_amount >= 0),
  total numeric(10,2) not null default 0 check (total >= 0),
  vip_discount_applied boolean not null default false,
  bundle_discount_applied boolean not null default false,
  admin_notes text,
  payment_confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vip_memberships (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  active boolean not null default true,
  amount_paid numeric(10,2) not null default 2.99 check (amount_paid >= 0),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.reward_entries (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  order_id uuid references public.shop_orders(id) on delete set null,
  reward_type text not null check (reward_type in ('giveaway_entry','free_gift_earned','free_gift_redeemed','adjustment')),
  description text not null,
  quantity integer not null default 1,
  created_at timestamptz not null default now(),
  check (quantity > 0)
);

create index if not exists shop_orders_customer_created_idx
  on public.shop_orders(customer_id, created_at desc);
create index if not exists vip_memberships_customer_active_idx
  on public.vip_memberships(customer_id, active, ends_at desc);
create index if not exists reward_entries_customer_created_idx
  on public.reward_entries(customer_id, created_at desc);

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists shop_orders_set_updated_at on public.shop_orders;
create trigger shop_orders_set_updated_at
before update on public.shop_orders
for each row execute function public.set_updated_at();

alter table public.customer_profiles enable row level security;
alter table public.shop_orders enable row level security;
alter table public.vip_memberships enable row level security;
alter table public.reward_entries enable row level security;

-- Customers can see only their own account profile, orders, membership and rewards.
drop policy if exists "customer reads own profile" on public.customer_profiles;
create policy "customer reads own profile" on public.customer_profiles
for select to authenticated using (user_id = auth.uid() or public.is_shop_admin());

drop policy if exists "admin manages profiles" on public.customer_profiles;
create policy "admin manages profiles" on public.customer_profiles
for all to authenticated using (public.is_shop_admin()) with check (public.is_shop_admin());

drop policy if exists "customer creates own order" on public.shop_orders;
create policy "customer creates own order" on public.shop_orders
for insert to authenticated
with check (
  customer_id = auth.uid()
  and status = 'requested'
  and subtotal = 0 and discount_amount = 0 and total = 0
  and vip_discount_applied = false and bundle_discount_applied = false
  and admin_notes is null and payment_confirmed_at is null
);

drop policy if exists "customer reads own orders" on public.shop_orders;
create policy "customer reads own orders" on public.shop_orders
for select to authenticated using (customer_id = auth.uid() or public.is_shop_admin());

drop policy if exists "admin updates orders" on public.shop_orders;
create policy "admin updates orders" on public.shop_orders
for update to authenticated using (public.is_shop_admin()) with check (public.is_shop_admin());

drop policy if exists "customer reads own membership" on public.vip_memberships;
create policy "customer reads own membership" on public.vip_memberships
for select to authenticated using (customer_id = auth.uid() or public.is_shop_admin());

drop policy if exists "admin manages memberships" on public.vip_memberships;
create policy "admin manages memberships" on public.vip_memberships
for all to authenticated using (public.is_shop_admin()) with check (public.is_shop_admin());

drop policy if exists "customer reads own rewards" on public.reward_entries;
create policy "customer reads own rewards" on public.reward_entries
for select to authenticated using (customer_id = auth.uid() or public.is_shop_admin());

drop policy if exists "admin manages rewards" on public.reward_entries;
create policy "admin manages rewards" on public.reward_entries
for all to authenticated using (public.is_shop_admin()) with check (public.is_shop_admin());

-- Intentionally no customer update/delete policies for orders, memberships or reward entries.
-- Keep service_role keys out of browser code. Admin role must be set in auth app_metadata by a trusted server/admin process.
