-- MBC dashboard add-ons. Run once in Supabase SQL Editor.
create table if not exists public.mbc_discounts (
 id uuid primary key default gen_random_uuid(),
 code text not null unique,
 discount_type text not null check(discount_type in ('percent','amount')),
 discount_value numeric(10,2) not null check(discount_value>0),
 expires_at date,
 active boolean not null default true,
 created_at timestamptz not null default now()
);
alter table public.mbc_discounts enable row level security;
drop policy if exists "MBC admin manages discounts" on public.mbc_discounts;
create policy "MBC admin manages discounts" on public.mbc_discounts for all to authenticated
using(exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'))
with check(exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('mbc-artwork','mbc-artwork',true,10485760,array['image/png','image/jpeg','image/webp'])
on conflict(id) do update set public=true,file_size_limit=10485760,allowed_mime_types=array['image/png','image/jpeg','image/webp'];
drop policy if exists "MBC artwork public read" on storage.objects;
create policy "MBC artwork public read" on storage.objects for select using(bucket_id='mbc-artwork');
drop policy if exists "MBC artwork admin upload" on storage.objects;
create policy "MBC artwork admin upload" on storage.objects for insert to authenticated
with check(bucket_id='mbc-artwork' and exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "MBC artwork admin update" on storage.objects;
create policy "MBC artwork admin update" on storage.objects for update to authenticated
using(bucket_id='mbc-artwork' and exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'))
with check(bucket_id='mbc-artwork' and exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "MBC artwork admin delete" on storage.objects;
create policy "MBC artwork admin delete" on storage.objects for delete to authenticated
using(bucket_id='mbc-artwork' and exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('mbc-avatars','mbc-avatars',true,5242880,array['image/png','image/jpeg','image/webp'])
on conflict(id) do update set public=true,file_size_limit=5242880,allowed_mime_types=array['image/png','image/jpeg','image/webp'];
drop policy if exists "MBC avatars public read" on storage.objects;
create policy "MBC avatars public read" on storage.objects for select using(bucket_id='mbc-avatars');
drop policy if exists "MBC avatar owner upload" on storage.objects;
create policy "MBC avatar owner upload" on storage.objects for insert to authenticated
with check(bucket_id='mbc-avatars' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "MBC avatar owner update" on storage.objects;
create policy "MBC avatar owner update" on storage.objects for update to authenticated
using(bucket_id='mbc-avatars' and (storage.foldername(name))[1]=auth.uid()::text)
with check(bucket_id='mbc-avatars' and (storage.foldername(name))[1]=auth.uid()::text);

-- Store the prize result returned by the trusted wheel RPC for customer and admin history.
create table if not exists public.mbc_wheel_history (
 id uuid primary key default gen_random_uuid(),
 customer_id uuid not null references auth.users(id) on delete cascade,
 customer_email text,
 prize text not null,
 spin_source text,
 created_at timestamptz not null default now()
);
alter table public.mbc_wheel_history enable row level security;
drop policy if exists "Customers read own wheel history" on public.mbc_wheel_history;
create policy "Customers read own wheel history" on public.mbc_wheel_history for select to authenticated using(customer_id=auth.uid());
drop policy if exists "Customers record own wheel results" on public.mbc_wheel_history;
create policy "Customers record own wheel results" on public.mbc_wheel_history for insert to authenticated with check(customer_id=auth.uid());
drop policy if exists "Admins read all wheel history" on public.mbc_wheel_history;
create policy "Admins read all wheel history" on public.mbc_wheel_history for select to authenticated
using(exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));
