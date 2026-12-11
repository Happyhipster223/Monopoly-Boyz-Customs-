-- MONEY CUSTOM WHEEL — run in Supabase SQL Editor after ADMIN_SETUP.sql.
-- All eligibility checks, cooldowns, and prize selection happen in PostgreSQL.
create table if not exists public.mbc_wheel_accounts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  welcome_spins_remaining integer not null default 3 check (welcome_spins_remaining between 0 and 3),
  bonus_spins integer not null default 0 check (bonus_spins >= 0),
  last_spin_at timestamptz,
  total_spins integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.mbc_wheel_accounts enable row level security;
-- No direct client read/write policies: clients must use the guarded RPC only.
revoke all on public.mbc_wheel_accounts from anon, authenticated;

create or replace function public.mbc_spin_money_custom_wheel()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_state public.mbc_wheel_accounts%rowtype;
  v_now timestamptz := clock_timestamp();
  v_prize text;
  v_roll numeric;
  v_remaining_seconds integer;
  v_source text;
begin
  if v_user is null then
    raise exception 'Please sign in to spin the Money Custom Wheel.' using errcode = '28000';
  end if;

  insert into public.mbc_wheel_accounts(user_id)
  values (v_user)
  on conflict (user_id) do nothing;

  select * into v_state
  from public.mbc_wheel_accounts
  where user_id = v_user
  for update;

  if v_state.welcome_spins_remaining > 0 then
    update public.mbc_wheel_accounts
      set welcome_spins_remaining = welcome_spins_remaining - 1,
          total_spins = total_spins + 1,
          last_spin_at = v_now,
          updated_at = v_now
      where user_id = v_user
      returning * into v_state;
    v_source := 'welcome';
  elsif v_state.bonus_spins > 0 then
    update public.mbc_wheel_accounts
      set bonus_spins = bonus_spins - 1,
          total_spins = total_spins + 1,
          last_spin_at = v_now,
          updated_at = v_now
      where user_id = v_user
      returning * into v_state;
    v_source := 'bonus';
  elsif v_state.last_spin_at is null or v_state.last_spin_at <= v_now - interval '24 hours' then
    update public.mbc_wheel_accounts
      set total_spins = total_spins + 1,
          last_spin_at = v_now,
          updated_at = v_now
      where user_id = v_user
      returning * into v_state;
    v_source := 'daily';
  else
    v_remaining_seconds := greatest(1, ceil(extract(epoch from (v_state.last_spin_at + interval '24 hours' - v_now)))::integer);
    return jsonb_build_object(
      'ok', false,
      'message', 'Your next free spin is not ready yet.',
      'remaining_seconds', v_remaining_seconds,
      'welcome_spins_remaining', v_state.welcome_spins_remaining,
      'bonus_spins', v_state.bonus_spins,
      'total_spins', v_state.total_spins
    );
  end if;

  -- Server-side weighted draw: six visible slices, one exact database result.
  -- Updated odds: 65% total prize outcomes, 35% Win Nothing; Mega Win is 0.1%.
  v_roll := random() * 100;
  if v_roll < 15 then
    v_prize := 'Free Banner';
  elsif v_roll < 30 then
    v_prize := '15% OFF Next Purchase';
  elsif v_roll < 45 then
    v_prize := '$5 OFF Next Purchase';
  elsif v_roll < 64.9 then
    v_prize := '1 Free Spin';
    update public.mbc_wheel_accounts
      set bonus_spins = bonus_spins + 1, updated_at = v_now
      where user_id = v_user
      returning * into v_state;
  elsif v_roll < 65 then
    v_prize := 'MEGA WIN — 2 Custom Designs';
  else
    v_prize := 'WIN NOTHING';
  end if;

  return jsonb_build_object(
    'ok', true,
    'prize', v_prize,
    'spin_source', v_source,
    'welcome_spins_remaining', v_state.welcome_spins_remaining,
    'bonus_spins', v_state.bonus_spins,
    'total_spins', v_state.total_spins,
    'next_spin_at', case when v_state.welcome_spins_remaining > 0 or v_state.bonus_spins > 0 then null else (v_state.last_spin_at + interval '24 hours') end
  );
end;
$$;

revoke all on function public.mbc_spin_money_custom_wheel() from public, anon;
grant execute on function public.mbc_spin_money_custom_wheel() to authenticated;

create or replace function public.mbc_get_money_custom_wheel_status()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_state public.mbc_wheel_accounts%rowtype;
  v_seconds integer := 0;
begin
  if v_user is null then
    raise exception 'Please sign in to view your wheel spins.' using errcode = '28000';
  end if;
  insert into public.mbc_wheel_accounts(user_id) values (v_user) on conflict (user_id) do nothing;
  select * into v_state from public.mbc_wheel_accounts where user_id = v_user;
  if v_state.welcome_spins_remaining = 0 and v_state.bonus_spins = 0 and v_state.last_spin_at is not null and v_state.last_spin_at > clock_timestamp() - interval '24 hours' then
    v_seconds := greatest(1, ceil(extract(epoch from (v_state.last_spin_at + interval '24 hours' - clock_timestamp())))::integer);
  end if;
  return jsonb_build_object(
    'welcome_spins_remaining', v_state.welcome_spins_remaining,
    'bonus_spins', v_state.bonus_spins,
    'total_spins', v_state.total_spins,
    'remaining_seconds', v_seconds,
    'can_spin', (v_state.welcome_spins_remaining > 0 or v_state.bonus_spins > 0 or v_seconds = 0)
  );
end;
$$;
revoke all on function public.mbc_get_money_custom_wheel_status() from public, anon;
grant execute on function public.mbc_get_money_custom_wheel_status() to authenticated;
