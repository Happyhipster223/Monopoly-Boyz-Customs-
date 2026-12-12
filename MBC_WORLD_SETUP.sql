-- MBC WORLD: loyalty points, tiers, referrals, rewards and flash sales.
-- Run once in Supabase SQL Editor AFTER ORDER_HISTORY_SETUP.sql and MBC_DASHBOARD_SETUP.sql.

create extension if not exists pgcrypto;

create table if not exists public.mbc_world_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  referral_code text not null unique,
  points_balance integer not null default 0 check (points_balance >= 0),
  lifetime_points integer not null default 0 check (lifetime_points >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mbc_world_referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_id uuid not null references auth.users(id) on delete cascade,
  referred_id uuid not null unique references auth.users(id) on delete cascade,
  referral_code text not null,
  status text not null default 'pending' check (status in ('pending','rewarded')),
  qualified_order_id uuid references public.mbc_orders(id) on delete set null,
  created_at timestamptz not null default now(),
  rewarded_at timestamptz,
  constraint mbc_world_no_self_referral check (referrer_id <> referred_id)
);

create table if not exists public.mbc_world_points_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  points_delta integer not null,
  reason text not null,
  source_type text not null,
  source_id uuid not null,
  created_at timestamptz not null default now(),
  unique(user_id, source_type, source_id)
);

create table if not exists public.mbc_world_redemptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  reward_key text not null check (reward_key in ('discount_5','discount_10','free_decal')),
  reward_name text not null,
  points_cost integer not null check (points_cost > 0),
  status text not null default 'Pending' check (status in ('Pending','Approved','Used','Declined')),
  redemption_code text unique,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.mbc_world_flash_sales (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  discount_label text not null,
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);


-- Shared flash-sale source: MBC WORLD offers also power the public Gold countdown.
create table if not exists public.mbc_flash_sales (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  discount_percent numeric(5,2) not null check (discount_percent > 0 and discount_percent <= 100),
  starts_at timestamptz not null default now(),
  ends_at timestamptz not null,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
alter table public.mbc_flash_sales enable row level security;
drop policy if exists "MBC flash sales public read" on public.mbc_flash_sales;
create policy "MBC flash sales public read" on public.mbc_flash_sales
for select to anon, authenticated using (
  (active = true and starts_at <= now() and ends_at > now())
  or exists(select 1 from public.mbc_profiles p where p.id = auth.uid() and p.role = 'admin')
);
drop policy if exists "MBC admins manage flash sales" on public.mbc_flash_sales;
create policy "MBC admins manage flash sales" on public.mbc_flash_sales
for all to authenticated
using (exists(select 1 from public.mbc_profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists(select 1 from public.mbc_profiles p where p.id = auth.uid() and p.role = 'admin'));
create index if not exists mbc_flash_sales_active_idx on public.mbc_flash_sales(active, starts_at, ends_at);

-- Ensure the existing MBC discount table exists so approved $5/$10 rewards
-- can create codes that the shop's existing discount workflow can see.
create table if not exists public.mbc_discounts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check(discount_type in ('percent','amount')),
  discount_value numeric(10,2) not null check(discount_value>0),
  expires_at date,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.mbc_orders add column if not exists reward_code text;

create index if not exists mbc_world_referrals_referrer_idx on public.mbc_world_referrals(referrer_id, created_at desc);
create index if not exists mbc_world_redemptions_user_idx on public.mbc_world_redemptions(user_id, created_at desc);
create index if not exists mbc_world_flash_sales_active_idx on public.mbc_world_flash_sales(active, starts_at, ends_at);

alter table public.mbc_world_accounts enable row level security;
alter table public.mbc_world_referrals enable row level security;
alter table public.mbc_world_points_ledger enable row level security;
alter table public.mbc_world_redemptions enable row level security;
alter table public.mbc_world_flash_sales enable row level security;

drop policy if exists "MBC World account owner reads own" on public.mbc_world_accounts;
create policy "MBC World account owner reads own" on public.mbc_world_accounts
for select to authenticated using (user_id = auth.uid() or exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));

drop policy if exists "MBC World referrals participants read" on public.mbc_world_referrals;
create policy "MBC World referrals participants read" on public.mbc_world_referrals
for select to authenticated using (referrer_id=auth.uid() or referred_id=auth.uid() or exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));

drop policy if exists "MBC World ledger owner reads own" on public.mbc_world_points_ledger;
create policy "MBC World ledger owner reads own" on public.mbc_world_points_ledger
for select to authenticated using (user_id=auth.uid() or exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));

drop policy if exists "MBC World redemptions owner reads own" on public.mbc_world_redemptions;
create policy "MBC World redemptions owner reads own" on public.mbc_world_redemptions
for select to authenticated using (user_id=auth.uid() or exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));

drop policy if exists "MBC World admins manage redemptions" on public.mbc_world_redemptions;
create policy "MBC World admins manage redemptions" on public.mbc_world_redemptions
for update to authenticated using (exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'))
with check (exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));

drop policy if exists "MBC World active flash sales public read" on public.mbc_world_flash_sales;
create policy "MBC World active flash sales public read" on public.mbc_world_flash_sales
for select to authenticated using (active=true or exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));

drop policy if exists "MBC World admins manage flash sales" on public.mbc_world_flash_sales;
create policy "MBC World admins manage flash sales" on public.mbc_world_flash_sales
for all to authenticated using (exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'))
with check (exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));

-- Create a referral code for every new customer, and backfill existing accounts lazily.
create or replace function public.mbc_world_create_account()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.mbc_world_accounts(user_id, referral_code)
  values(new.id, 'MBC-' || upper(substr(replace(new.id::text,'-',''),1,8)))
  on conflict(user_id) do nothing;
  return new;
end;
$$;

drop trigger if exists mbc_world_new_user on auth.users;
create trigger mbc_world_new_user after insert on auth.users
for each row execute function public.mbc_world_create_account();

create or replace function public.mbc_world_ensure_account()
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_user uuid := auth.uid(); v_account public.mbc_world_accounts%rowtype;
begin
  if v_user is null then raise exception 'Please sign in to open MBC WORLD.' using errcode='28000'; end if;
  insert into public.mbc_world_accounts(user_id, referral_code)
  values(v_user, 'MBC-' || upper(substr(replace(v_user::text,'-',''),1,8)))
  on conflict(user_id) do nothing;
  select * into v_account from public.mbc_world_accounts where user_id=v_user;
  return jsonb_build_object('referral_code',v_account.referral_code,'points_balance',v_account.points_balance,'lifetime_points',v_account.lifetime_points);
end;
$$;

create or replace function public.mbc_world_apply_referral(p_referral_code text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare v_user uuid := auth.uid(); v_referrer uuid; v_code text;
begin
  if v_user is null then raise exception 'Please sign in first.' using errcode='28000'; end if;
  v_code := upper(trim(coalesce(p_referral_code,'')));
  if v_code = '' then raise exception 'Enter a referral code.'; end if;
  select user_id into v_referrer from public.mbc_world_accounts where referral_code=v_code;
  if v_referrer is null then raise exception 'That referral code was not found.'; end if;
  if v_referrer = v_user then raise exception 'You cannot use your own referral code.'; end if;
  if exists(select 1 from public.mbc_world_referrals where referred_id=v_user) then
    raise exception 'A referral code has already been applied to this account.';
  end if;
  if exists(select 1 from public.mbc_orders where customer_id=v_user and status='Completed') then
    raise exception 'Referral codes must be applied before your first completed order.';
  end if;
  insert into public.mbc_world_referrals(referrer_id,referred_id,referral_code)
  values(v_referrer,v_user,v_code);
  return jsonb_build_object('ok',true,'message','Referral code applied. You and your friend each earn 250 points after your first completed order.');
end;
$$;

create or replace function public.mbc_world_request_redemption(p_reward_key text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_cost integer;
  v_name text;
  v_balance integer;
  v_id uuid;
begin
  if v_user is null then raise exception 'Please sign in first.' using errcode='28000'; end if;
  case p_reward_key
    when 'discount_5' then v_cost:=500; v_name:='$5 off your next order';
    when 'discount_10' then v_cost:=950; v_name:='$10 off your next order';
    when 'free_decal' then v_cost:=700; v_name:='Free gaming decal';
    else raise exception 'That reward is not available.';
  end case;
  insert into public.mbc_world_accounts(user_id,referral_code)
  values(v_user,'MBC-'||upper(substr(replace(v_user::text,'-',''),1,8)))
  on conflict(user_id) do nothing;
  select points_balance into v_balance from public.mbc_world_accounts where user_id=v_user for update;
  if v_balance < v_cost then raise exception 'You need % points for this reward. Your balance is %.',v_cost,v_balance; end if;
  insert into public.mbc_world_redemptions(user_id,reward_key,reward_name,points_cost)
  values(v_user,p_reward_key,v_name,v_cost) returning id into v_id;
  update public.mbc_world_accounts set points_balance=points_balance-v_cost,updated_at=now() where user_id=v_user;
  insert into public.mbc_world_points_ledger(user_id,points_delta,reason,source_type,source_id)
  values(v_user,-v_cost,'Reward redemption: '||v_name,'redemption',v_id)
  on conflict(user_id,source_type,source_id) do nothing;
  return jsonb_build_object('ok',true,'redemption_id',v_id,'message','Your reward request was sent to the shop for approval.');
end;
$$;

create or replace function public.mbc_world_add_points(p_user uuid,p_points integer,p_reason text,p_source_type text,p_source_id uuid)
returns void language plpgsql security definer set search_path = ''
as $$
declare v_inserted uuid;
begin
  if p_points=0 then return; end if;
  insert into public.mbc_world_points_ledger(user_id,points_delta,reason,source_type,source_id)
  values(p_user,p_points,p_reason,p_source_type,p_source_id)
  on conflict(user_id,source_type,source_id) do nothing
  returning id into v_inserted;
  if v_inserted is not null then
    insert into public.mbc_world_accounts(user_id,referral_code)
    values(p_user,'MBC-'||upper(substr(replace(p_user::text,'-',''),1,8)))
    on conflict(user_id) do nothing;
    update public.mbc_world_accounts
      set points_balance=greatest(0,points_balance+p_points),
          lifetime_points=case when p_points>0 and p_source_type in ('order','referral') then lifetime_points+p_points else lifetime_points end,
          updated_at=now()
      where user_id=p_user;
  end if;
end;
$$;

-- 1 point per whole dollar on a completed order; referral bonuses pay once after
-- the referred customer's first completed order. The ledger prevents duplicates.
create or replace function public.mbc_world_order_completed()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  v_match text[];
  v_points integer := 0;
  v_referral public.mbc_world_referrals%rowtype;
begin
  v_match := regexp_match(coalesce(new.estimated_price,''),'([0-9]+(?:\.[0-9]+)?)');
  if v_match is not null then v_points := greatest(0,floor(v_match[1]::numeric)::integer); end if;
  if v_points > 0 then
    perform public.mbc_world_add_points(new.customer_id,v_points,'Completed order points','order',new.id);
  end if;

  select * into v_referral from public.mbc_world_referrals
  where referred_id=new.customer_id and status='pending'
  for update;
  if found then
    update public.mbc_world_referrals
      set status='rewarded',qualified_order_id=new.id,rewarded_at=now()
      where id=v_referral.id and status='pending';
    if found then
      perform public.mbc_world_add_points(v_referral.referrer_id,250,'Successful friend referral','referral',v_referral.id);
      perform public.mbc_world_add_points(v_referral.referred_id,250,'Welcome referral bonus','referral',v_referral.id);
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists mbc_world_completed_order on public.mbc_orders;
create trigger mbc_world_completed_order
after update of status on public.mbc_orders
for each row when (new.status='Completed' and old.status is distinct from new.status)
execute function public.mbc_world_order_completed();

-- Approved $5/$10 redemptions create a discount code in the existing MBC discount list.
create or replace function public.mbc_world_redemption_status_change()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_code text;
begin
  if old.status='Pending' and new.status='Approved' and new.reward_key in ('discount_5','discount_10') and new.redemption_code is null then
    v_code := 'MBCWORLD-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
    new.redemption_code := v_code;
    insert into public.mbc_discounts(code,discount_type,discount_value,active)
    values(v_code,'amount',case when new.reward_key='discount_5' then 5 else 10 end,true)
    on conflict(code) do nothing;
  end if;
  if old.status='Pending' and new.status='Declined' then
    perform public.mbc_world_add_points(new.user_id,new.points_cost,'Refund for declined reward request','redemption_refund',new.id);
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists mbc_world_redemption_update on public.mbc_world_redemptions;
create trigger mbc_world_redemption_update before update of status on public.mbc_world_redemptions
for each row execute function public.mbc_world_redemption_status_change();

revoke all on function public.mbc_world_create_account() from public, anon, authenticated;
revoke all on function public.mbc_world_ensure_account() from public, anon;
revoke all on function public.mbc_world_apply_referral(text) from public, anon;
revoke all on function public.mbc_world_request_redemption(text) from public, anon;
revoke all on function public.mbc_world_add_points(uuid,integer,text,text,uuid) from public, anon, authenticated;
grant execute on function public.mbc_world_ensure_account() to authenticated;
grant execute on function public.mbc_world_apply_referral(text) to authenticated;
grant execute on function public.mbc_world_request_redemption(text) to authenticated;

-- Backfill referral codes for customers who registered before MBC WORLD was installed.
insert into public.mbc_world_accounts(user_id,referral_code)
select u.id,'MBC-'||upper(substr(replace(u.id::text,'-',''),1,8))
from auth.users u
on conflict(user_id) do nothing;
