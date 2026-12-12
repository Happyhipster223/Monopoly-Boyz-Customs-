-- PayPal purchases for the Money Custom Wheel.
-- The matching Supabase migration is already applied to the production project.
-- Safe to run again if setting up a fresh project after MONEY_CUSTOM_WHEEL_SETUP.sql.

create table if not exists public.mbc_wheel_spin_purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  spins integer not null default 3 check (spins = 3),
  amount numeric(10,2) not null default 1.99 check (amount = 1.99),
  currency text not null default 'USD' check (currency = 'USD'),
  status text not null default 'pending' check (status in ('pending','captured','failed')),
  paypal_order_id text unique,
  paypal_capture_id text unique,
  created_at timestamptz not null default now(),
  captured_at timestamptz
);
alter table public.mbc_wheel_spin_purchases enable row level security;
revoke all on public.mbc_wheel_spin_purchases from public, anon, authenticated;

create or replace function public.mbc_credit_purchased_wheel_spins(
  p_purchase_id uuid, p_user_id uuid, p_capture_id text
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare v_purchase public.mbc_wheel_spin_purchases%rowtype;
begin
  if p_purchase_id is null or p_user_id is null or coalesce(length(trim(p_capture_id)),0) < 5 then
    raise exception 'Invalid wheel purchase confirmation.' using errcode = '22023';
  end if;
  select * into v_purchase from public.mbc_wheel_spin_purchases
    where id = p_purchase_id and user_id = p_user_id for update;
  if not found then raise exception 'Wheel purchase not found.' using errcode = 'P0002'; end if;
  if v_purchase.status = 'captured' then
    if v_purchase.paypal_capture_id = p_capture_id then
      return jsonb_build_object('success',true,'already_credited',true,'spins',v_purchase.spins);
    end if;
    raise exception 'This wheel purchase was already credited.' using errcode = '23505';
  end if;
  if v_purchase.status <> 'pending' or v_purchase.amount <> 1.99 or v_purchase.spins <> 3 then
    raise exception 'Wheel purchase is not eligible for credit.' using errcode = '22023';
  end if;
  update public.mbc_wheel_spin_purchases set status='captured',
    paypal_capture_id=p_capture_id, captured_at=clock_timestamp() where id=p_purchase_id;
  insert into public.mbc_wheel_accounts(user_id) values (p_user_id) on conflict (user_id) do nothing;
  update public.mbc_wheel_accounts set bonus_spins=bonus_spins+3, updated_at=clock_timestamp()
    where user_id=p_user_id;
  return jsonb_build_object('success',true,'already_credited',false,'spins',3);
end;
$$;
revoke all on function public.mbc_credit_purchased_wheel_spins(uuid,uuid,text) from public, anon, authenticated;
grant execute on function public.mbc_credit_purchased_wheel_spins(uuid,uuid,text) to service_role;
