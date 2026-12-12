-- MONOPOLY BOYZ CUSTOMS: orders, tracking, artwork, notifications and service catalog
-- Run once in Supabase Dashboard > SQL Editor.

create table if not exists public.mbc_orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  customer_email text not null,
  customer_name text not null default 'Customer',
  contact text,
  service text not null,
  estimated_price text,
  payment_method text,
  style text,
  details text,
  status text not null default 'New',
  payment_status text not null default 'Unpaid',
  reference_files text[] not null default '{}',
  preview_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.mbc_orders add column if not exists payment_status text not null default 'Unpaid';
alter table public.mbc_orders add column if not exists reference_files text[] not null default '{}';
alter table public.mbc_orders add column if not exists preview_url text;
alter table public.mbc_orders drop constraint if exists mbc_orders_status_check;
alter table public.mbc_orders add constraint mbc_orders_status_check check (status in ('New','Accepted','In progress','Preview Ready','Waiting for customer','Completed','Declined','Cancelled'));
alter table public.mbc_orders drop constraint if exists mbc_orders_payment_status_check;
alter table public.mbc_orders add constraint mbc_orders_payment_status_check check (payment_status in ('Unpaid','Pending','Paid','Refunded'));
create index if not exists mbc_orders_customer_created_idx on public.mbc_orders (customer_id, created_at desc);
create index if not exists mbc_orders_created_idx on public.mbc_orders (created_at desc);
alter table public.mbc_orders enable row level security;
drop policy if exists "Customers read own MBC orders" on public.mbc_orders;
create policy "Customers read own MBC orders" on public.mbc_orders for select to authenticated using (auth.uid() = customer_id);
drop policy if exists "Customers create own MBC orders" on public.mbc_orders;
create policy "Customers create own MBC orders" on public.mbc_orders for insert to authenticated with check (auth.uid() = customer_id and status = 'New');
drop policy if exists "MBC admins read all orders" on public.mbc_orders;
create policy "MBC admins read all orders" on public.mbc_orders for select to authenticated using (exists (select 1 from public.mbc_profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists "MBC admins update orders" on public.mbc_orders;
create policy "MBC admins update orders" on public.mbc_orders for update to authenticated using (exists (select 1 from public.mbc_profiles p where p.id = auth.uid() and p.role = 'admin')) with check (exists (select 1 from public.mbc_profiles p where p.id = auth.uid() and p.role = 'admin'));

-- Keep mbc-artwork public for the portfolio. Customer uploads and previews use a separate private bucket.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('mbc-artwork','mbc-artwork',true,10485760,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true, file_size_limit=10485760, allowed_mime_types=array['image/jpeg','image/png','image/webp'];

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('mbc-customer-uploads','mbc-customer-uploads',false,10485760,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public=false, file_size_limit=10485760, allowed_mime_types=array['image/jpeg','image/png','image/webp','image/gif'];

drop policy if exists "MBC customer upload own artwork" on storage.objects;
drop policy if exists "MBC customers upload own private references" on storage.objects;
create policy "MBC customers upload own private references" on storage.objects for insert to authenticated
with check (bucket_id='mbc-customer-uploads' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "MBC customers read own private references" on storage.objects;
create policy "MBC customers read own private references" on storage.objects for select to authenticated
using (bucket_id='mbc-customer-uploads' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "MBC admins read private customer uploads" on storage.objects;
create policy "MBC admins read private customer uploads" on storage.objects for select to authenticated
using (bucket_id='mbc-customer-uploads' and exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "MBC admins upload private customer previews" on storage.objects;
create policy "MBC admins upload private customer previews" on storage.objects for insert to authenticated
with check (bucket_id='mbc-customer-uploads' and exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "MBC admins update private customer previews" on storage.objects;
create policy "MBC admins update private customer previews" on storage.objects for update to authenticated
using (bucket_id='mbc-customer-uploads' and exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'))
with check (bucket_id='mbc-customer-uploads' and exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "MBC admins delete private customer uploads" on storage.objects;
create policy "MBC admins delete private customer uploads" on storage.objects for delete to authenticated
using (bucket_id='mbc-customer-uploads' and exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));

-- In-site notifications generated automatically when orders are received or their status changes.
create table if not exists public.mbc_notifications (
 id uuid primary key default gen_random_uuid(), customer_id uuid not null references auth.users(id) on delete cascade,
 order_id uuid references public.mbc_orders(id) on delete cascade, title text not null, body text not null,
 created_at timestamptz not null default now(), read_at timestamptz
);
alter table public.mbc_notifications enable row level security;
drop policy if exists "Customers read own MBC notifications" on public.mbc_notifications;
create policy "Customers read own MBC notifications" on public.mbc_notifications for select to authenticated using (auth.uid()=customer_id);
drop policy if exists "MBC admins read notifications" on public.mbc_notifications;
create policy "MBC admins read notifications" on public.mbc_notifications for select to authenticated using (exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));
create or replace function public.mbc_order_notification() returns trigger language plpgsql security definer set search_path=public as $$
begin
 if tg_op='INSERT' then
  insert into public.mbc_notifications(customer_id,order_id,title,body) values(new.customer_id,new.id,'Order received','Your order for '||new.service||' has been received. We will update its status here.');
 elsif new.status is distinct from old.status then
  insert into public.mbc_notifications(customer_id,order_id,title,body) values(new.customer_id,new.id,case when new.status='Preview Ready' then 'Your preview is ready' else 'Order update: '||new.status end,'Your order for '||new.service||' is now: '||new.status||'. Sign in to view the latest details.');
 end if;
 return new;
end $$;
drop trigger if exists mbc_order_notify on public.mbc_orders;
create trigger mbc_order_notify after insert or update of status on public.mbc_orders for each row execute function public.mbc_order_notification();

-- Admin-managed service and price catalog.
create table if not exists public.mbc_services(id uuid primary key default gen_random_uuid(),service_name text not null unique,price_label text not null,active boolean not null default true,updated_at timestamptz not null default now());
alter table public.mbc_services enable row level security;
drop policy if exists "Anyone can view active MBC services" on public.mbc_services;
create policy "Anyone can view active MBC services" on public.mbc_services for select using (active=true or exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));
drop policy if exists "MBC admins manage services" on public.mbc_services;
create policy "MBC admins manage services" on public.mbc_services for all to authenticated using (exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin')) with check (exists(select 1 from public.mbc_profiles p where p.id=auth.uid() and p.role='admin'));
insert into public.mbc_services(service_name,price_label,active) values
 ('Custom logo','$15 starting price',true),('Album / cover art','$20 starting price',true),('Gaming decal','$7.25',true),('Gaming banner','Custom quote',true),('Other custom artwork','Custom quote',true),('$5 preview request','$5',true)
on conflict(service_name) do nothing;
