-- Add a seven-slice Money Custom Wheel with an immediate 100 MONOPOLY DICE wallet award.
-- The production migration was applied through Supabase MCP; this file records the same schema change in Git.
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
  v_spin_id uuid;
  v_dice_balance integer;
  v_lifetime_dice integer;
begin
  if v_user is null then
    raise exception 'Please sign in to spin the Money Custom Wheel.' using errcode = '28000';
  end if;
  insert into public.mbc_wheel_accounts(user_id) values (v_user) on conflict (user_id) do nothing;
  select * into v_state from public.mbc_wheel_accounts where user_id = v_user for update;
  if v_state.welcome_spins_remaining > 0 then
    update public.mbc_wheel_accounts set welcome_spins_remaining = welcome_spins_remaining - 1, total_spins = total_spins + 1, last_spin_at = v_now, updated_at = v_now where user_id = v_user returning * into v_state;
    v_source := 'welcome';
  elsif v_state.bonus_spins > 0 then
    update public.mbc_wheel_accounts set bonus_spins = bonus_spins - 1, total_spins = total_spins + 1, last_spin_at = v_now, updated_at = v_now where user_id = v_user returning * into v_state;
    v_source := 'bonus';
  elsif v_state.last_spin_at is null or v_state.last_spin_at <= v_now - interval '24 hours' then
    update public.mbc_wheel_accounts set total_spins = total_spins + 1, last_spin_at = v_now, updated_at = v_now where user_id = v_user returning * into v_state;
    v_source := 'daily';
  else
    v_remaining_seconds := greatest(1, ceil(extract(epoch from (v_state.last_spin_at + interval '24 hours' - v_now)))::integer);
    return jsonb_build_object('ok', false, 'message', 'Your next free spin is not ready yet.', 'remaining_seconds', v_remaining_seconds, 'welcome_spins_remaining', v_state.welcome_spins_remaining, 'bonus_spins', v_state.bonus_spins, 'total_spins', v_state.total_spins);
  end if;
  v_roll := random() * 100;
  if v_roll < 15 then v_prize := 'Free Banner';
  elsif v_roll < 30 then v_prize := '15% OFF Next Purchase';
  elsif v_roll < 45 then v_prize := '$5 OFF Next Purchase';
  elsif v_roll < 64.9 then
    v_prize := '1 Free Spin';
    update public.mbc_wheel_accounts set bonus_spins = bonus_spins + 1, updated_at = v_now where user_id = v_user returning * into v_state;
  elsif v_roll < 65 then v_prize := 'MEGA WIN — 2 Custom Designs';
  elsif v_roll < 75 then v_prize := '100 MONOPOLY DICE';
  else v_prize := 'WIN NOTHING';
  end if;
  insert into public.mbc_wheel_history(customer_id,customer_email,prize,spin_source)
  select v_user,u.email,v_prize,v_source from auth.users u where u.id=v_user returning id into v_spin_id;
  if v_prize = '100 MONOPOLY DICE' then
    insert into public.collector_club_accounts(user_id,collector_code) values(v_user,'COL-'||upper(substr(replace(v_user::text,'-',''),1,8))) on conflict(user_id) do nothing;
    insert into public.collector_club_ledger(user_id,points_delta,reason,source_type,source_id,claimed_at)
    values(v_user,100,'Won 100 MONOPOLY DICE on the Money Custom Wheel','wheel_spin',v_spin_id::text,v_now);
    update public.collector_club_accounts set dice_balance=dice_balance+100,lifetime_dice=lifetime_dice+100,points_balance=points_balance+100,lifetime_points=lifetime_points+100,updated_at=v_now where user_id=v_user returning dice_balance,lifetime_dice into v_dice_balance,v_lifetime_dice;
  end if;
  return jsonb_build_object('ok', true, 'prize', v_prize, 'dice_awarded', case when v_prize = '100 MONOPOLY DICE' then 100 else 0 end, 'dice_balance', v_dice_balance, 'lifetime_dice', v_lifetime_dice, 'spin_source', v_source, 'welcome_spins_remaining', v_state.welcome_spins_remaining, 'bonus_spins', v_state.bonus_spins, 'total_spins', v_state.total_spins, 'next_spin_at', case when v_state.welcome_spins_remaining > 0 or v_state.bonus_spins > 0 then null else (v_state.last_spin_at + interval '24 hours') end);
end;
$$;
revoke all on function public.mbc_spin_money_custom_wheel() from public, anon;
grant execute on function public.mbc_spin_money_custom_wheel() to authenticated;
