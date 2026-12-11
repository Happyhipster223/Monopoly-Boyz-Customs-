-- MONOPOLY BOYZ CUSTOMS: run this in Supabase Dashboard > SQL Editor.
-- Creates customer profiles and grants admin only to the exact email below.
-- This does NOT expose the Supabase service-role/secret key in the website.

create table if not exists public.mbc_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  role text not null default 'customer' check (role in ('customer','admin')),
  created_at timestamptz not null default now()
);

alter table public.mbc_profiles enable row level security;

-- Users may read only their own role record. No browser-side role changes allowed.
drop policy if exists "Users can read own MBC profile" on public.mbc_profiles;
create policy "Users can read own MBC profile"
  on public.mbc_profiles for select to authenticated
  using (auth.uid() = id);

-- Create a customer profile automatically for new signups.
create or replace function public.mbc_create_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.mbc_profiles (id, email, role)
  values (new.id, new.email, 'customer')
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

drop trigger if exists mbc_on_auth_user_created on auth.users;
create trigger mbc_on_auth_user_created
after insert on auth.users
for each row execute procedure public.mbc_create_profile();

-- Backfill profiles for accounts that already exist.
insert into public.mbc_profiles (id, email, role)
select id, email, 'customer' from auth.users
on conflict (id) do update set email = excluded.email;

-- Promote ONLY the intended shop-owner account. No password is needed here.
update public.mbc_profiles p
set role = 'admin'
from auth.users u
where p.id = u.id
  and lower(u.email) = 'monopolykash0@gmail.com';

-- Confirm the account exists and was promoted. Expect exactly one row with role=admin.
select email, role from public.mbc_profiles
where lower(email) = 'monopolykash0@gmail.com';
