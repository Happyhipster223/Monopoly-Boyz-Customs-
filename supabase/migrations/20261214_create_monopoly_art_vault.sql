-- Monopoly Boyz Customs: secure customer artwork vault.
-- Artwork is only visible to its customer when the linked order is both Paid and Completed.
create table if not exists public.mbc_artworks (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.mbc_orders(id) on delete cascade,
  customer_id uuid not null references auth.users(id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 2 and 120),
  description text,
  object_path text not null unique,
  certificate_number text not null unique default ('MBC-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10))),
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists mbc_artworks_customer_created_idx on public.mbc_artworks(customer_id, created_at desc);
create index if not exists mbc_artworks_order_idx on public.mbc_artworks(order_id);
alter table public.mbc_artworks enable row level security;
grant select, insert, update, delete on public.mbc_artworks to authenticated;
drop policy if exists "MBC customers read their paid completed artwork" on public.mbc_artworks;
create policy "MBC customers read their paid completed artwork"
on public.mbc_artworks for select to authenticated
using (
  customer_id = (select auth.uid())
  and exists (
    select 1 from public.mbc_orders o
    where o.id = mbc_artworks.order_id
      and o.customer_id = (select auth.uid())
      and o.payment_status = 'Paid'
      and o.status = 'Completed'
  )
);
drop policy if exists "MBC admins manage vault artwork" on public.mbc_artworks;
create policy "MBC admins manage vault artwork"
on public.mbc_artworks for all to authenticated
using (
  exists (select 1 from public.mbc_profiles p where p.id = (select auth.uid()) and p.role = 'admin')
)
with check (
  exists (select 1 from public.mbc_profiles p where p.id = (select auth.uid()) and p.role = 'admin')
  and exists (
    select 1 from public.mbc_orders o
    where o.id = mbc_artworks.order_id
      and o.customer_id = mbc_artworks.customer_id
      and o.payment_status = 'Paid'
      and o.status = 'Completed'
  )
);
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mbc-private-vault', 'mbc-private-vault', false, 15728640, array['image/png','image/jpeg','image/webp']::text[])
on conflict (id) do update set public = false, file_size_limit = 15728640, allowed_mime_types = array['image/png','image/jpeg','image/webp']::text[];
drop policy if exists "MBC vault owners read their purchased artwork" on storage.objects;
create policy "MBC vault owners read their purchased artwork"
on storage.objects for select to authenticated
using (
  bucket_id = 'mbc-private-vault'
  and (
    exists (select 1 from public.mbc_profiles p where p.id = (select auth.uid()) and p.role = 'admin')
    or exists (
      select 1 from public.mbc_artworks a
      join public.mbc_orders o on o.id = a.order_id
      where a.object_path = storage.objects.name
        and a.customer_id = (select auth.uid())
        and o.customer_id = (select auth.uid())
        and o.payment_status = 'Paid'
        and o.status = 'Completed'
    )
  )
);
drop policy if exists "MBC admins upload vault artwork" on storage.objects;
create policy "MBC admins upload vault artwork"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'mbc-private-vault'
  and exists (select 1 from public.mbc_profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);
drop policy if exists "MBC admins update vault artwork files" on storage.objects;
create policy "MBC admins update vault artwork files"
on storage.objects for update to authenticated
using (
  bucket_id = 'mbc-private-vault'
  and exists (select 1 from public.mbc_profiles p where p.id = (select auth.uid()) and p.role = 'admin')
)
with check (
  bucket_id = 'mbc-private-vault'
  and exists (select 1 from public.mbc_profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);
drop policy if exists "MBC admins delete vault artwork files" on storage.objects;
create policy "MBC admins delete vault artwork files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'mbc-private-vault'
  and exists (select 1 from public.mbc_profiles p where p.id = (select auth.uid()) and p.role = 'admin')
);
