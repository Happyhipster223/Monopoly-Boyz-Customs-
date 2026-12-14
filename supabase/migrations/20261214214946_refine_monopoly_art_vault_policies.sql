-- Refine Art Vault row policies: one combined SELECT policy, separate admin writes.
drop policy if exists "MBC admins manage vault artwork" on public.mbc_artworks;
drop policy if exists "MBC customers read their paid completed artwork" on public.mbc_artworks;
drop policy if exists "MBC vault artwork read by owner or admin" on public.mbc_artworks;
create policy "MBC vault artwork read by owner or admin"
on public.mbc_artworks for select to authenticated
using (
  exists (select 1 from public.mbc_profiles p where p.id = (select auth.uid()) and p.role = 'admin')
  or (
    customer_id = (select auth.uid())
    and exists (
      select 1 from public.mbc_orders o
      where o.id = mbc_artworks.order_id
        and o.customer_id = (select auth.uid())
        and o.payment_status = 'Paid'
        and o.status = 'Completed'
    )
  )
);
drop policy if exists "MBC admins insert vault artwork" on public.mbc_artworks;
create policy "MBC admins insert vault artwork"
on public.mbc_artworks for insert to authenticated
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
drop policy if exists "MBC admins update vault artwork" on public.mbc_artworks;
create policy "MBC admins update vault artwork"
on public.mbc_artworks for update to authenticated
using (exists (select 1 from public.mbc_profiles p where p.id = (select auth.uid()) and p.role = 'admin'))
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
drop policy if exists "MBC admins delete vault artwork" on public.mbc_artworks;
create policy "MBC admins delete vault artwork"
on public.mbc_artworks for delete to authenticated
using (exists (select 1 from public.mbc_profiles p where p.id = (select auth.uid()) and p.role = 'admin'));
