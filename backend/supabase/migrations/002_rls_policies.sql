-- =============================================================================
-- BUCHO XEI! — Políticas Row-Level Security (RLS)
-- =============================================================================

create or replace function public.is_platform_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and is_platform_admin = true
  );
$$;

create or replace function public.is_establishment_staff(target_establishment_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_platform_admin()
    or exists (
      select 1 from public.establishment_members
      where establishment_id = target_establishment_id
        and user_id = auth.uid()
        and role in ('owner','admin','manager','staff')
    );
$$;

create or replace function public.is_establishment_manager(target_establishment_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.is_platform_admin()
    or exists (
      select 1 from public.establishment_members
      where establishment_id = target_establishment_id
        and user_id = auth.uid()
        and role in ('owner','admin','manager')
    );
$$;

alter table public.establishments enable row level security;
alter table public.profiles enable row level security;
alter table public.establishment_members enable row level security;
alter table public.delivery_zones enable row level security;
alter table public.food_categories enable row level security;
alter table public.food_items enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.support_messages enable row level security;
alter table public.payment_events enable row level security;
alter table public.audit_logs enable row level security;

-- Establishments: leitura pública dos ativos; edição restrita a gestores
drop policy if exists "establishments_public_read" on public.establishments;
create policy "establishments_public_read" on public.establishments
  for select using (is_active = true or public.is_establishment_staff(id));

drop policy if exists "establishments_manager_update" on public.establishments;
create policy "establishments_manager_update" on public.establishments
  for update using (public.is_establishment_manager(id))
  with check (public.is_establishment_manager(id));

drop policy if exists "establishments_admin_insert" on public.establishments;
create policy "establishments_admin_insert" on public.establishments
  for insert with check (public.is_platform_admin());

-- Profiles: próprio usuário lê/atualiza; admin lê todos
drop policy if exists "profiles_self_select" on public.profiles;
create policy "profiles_self_select" on public.profiles
  for select using (id = auth.uid() or public.is_platform_admin());

drop policy if exists "profiles_self_update" on public.profiles;
create policy "profiles_self_update" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid() and is_platform_admin = (select p.is_platform_admin from public.profiles p where p.id = auth.uid()));

-- Establishment Members
drop policy if exists "members_select" on public.establishment_members;
create policy "members_select" on public.establishment_members
  for select using (user_id = auth.uid() or public.is_establishment_manager(establishment_id));

drop policy if exists "members_manage" on public.establishment_members;
create policy "members_manage" on public.establishment_members
  for all using (public.is_establishment_manager(establishment_id))
  with check (public.is_establishment_manager(establishment_id));

-- Delivery Zones, Food Categories, Food Items: leitura pública; escrita por equipe
drop policy if exists "zones_public_read" on public.delivery_zones;
create policy "zones_public_read" on public.delivery_zones for select using (true);
drop policy if exists "zones_staff_write" on public.delivery_zones;
create policy "zones_staff_write" on public.delivery_zones
  for all using (public.is_establishment_manager(establishment_id))
  with check (public.is_establishment_manager(establishment_id));

drop policy if exists "categories_public_read" on public.food_categories;
create policy "categories_public_read" on public.food_categories for select using (true);
drop policy if exists "categories_staff_write" on public.food_categories;
create policy "categories_staff_write" on public.food_categories
  for all using (public.is_establishment_staff(establishment_id))
  with check (public.is_establishment_staff(establishment_id));

drop policy if exists "food_public_read" on public.food_items;
create policy "food_public_read" on public.food_items for select using (true);
drop policy if exists "food_staff_write" on public.food_items;
create policy "food_staff_write" on public.food_items
  for all using (public.is_establishment_staff(establishment_id))
  with check (public.is_establishment_staff(establishment_id));

-- Coupons: leitura pública apenas ativos; gestão por gerentes
drop policy if exists "coupons_public_read" on public.coupons;
create policy "coupons_public_read" on public.coupons
  for select using (is_active = true or public.is_establishment_staff(establishment_id));
drop policy if exists "coupons_manager_write" on public.coupons;
create policy "coupons_manager_write" on public.coupons
  for all using (public.is_establishment_manager(establishment_id))
  with check (public.is_establishment_manager(establishment_id));

-- Orders: cliente lê/cria os próprios; equipe gerencia do estabelecimento
drop policy if exists "orders_select" on public.orders;
create policy "orders_select" on public.orders
  for select using (user_id = auth.uid() or public.is_establishment_staff(establishment_id));

drop policy if exists "orders_insert_self" on public.orders;
create policy "orders_insert_self" on public.orders
  for insert with check (user_id = auth.uid());

drop policy if exists "orders_staff_update" on public.orders;
create policy "orders_staff_update" on public.orders
  for update using (public.is_establishment_staff(establishment_id))
  with check (public.is_establishment_staff(establishment_id));

-- Order Items
drop policy if exists "order_items_select" on public.order_items;
create policy "order_items_select" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_establishment_staff(o.establishment_id))
    )
  );

drop policy if exists "order_items_insert" on public.order_items;
create policy "order_items_insert" on public.order_items
  for insert with check (
    exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

-- Support Messages
drop policy if exists "support_insert_public" on public.support_messages;
create policy "support_insert_public" on public.support_messages
  for insert with check (true);

drop policy if exists "support_select_own_or_staff" on public.support_messages;
create policy "support_select_own_or_staff" on public.support_messages
  for select using (
    user_id = auth.uid()
    or (establishment_id is not null and public.is_establishment_staff(establishment_id))
    or public.is_platform_admin()
  );

drop policy if exists "support_staff_update" on public.support_messages;
create policy "support_staff_update" on public.support_messages
  for update using (
    (establishment_id is not null and public.is_establishment_staff(establishment_id))
    or public.is_platform_admin()
  );

-- Payment Events & Audit Logs: somente service_role (Edge Functions) / admins
drop policy if exists "payment_events_admin_read" on public.payment_events;
create policy "payment_events_admin_read" on public.payment_events
  for select using (public.is_platform_admin());

drop policy if exists "audit_logs_read" on public.audit_logs;
create policy "audit_logs_read" on public.audit_logs
  for select using (
    public.is_platform_admin()
    or (establishment_id is not null and public.is_establishment_manager(establishment_id))
  );

-- Storage bucket: food-images
drop policy if exists "storage_food_public_read" on storage.objects;
create policy "storage_food_public_read" on storage.objects
  for select using (bucket_id = 'food-images');

drop policy if exists "storage_food_auth_insert" on storage.objects;
create policy "storage_food_auth_insert" on storage.objects
  for insert with check (bucket_id = 'food-images' and auth.role() = 'authenticated');

drop policy if exists "storage_food_auth_delete" on storage.objects;
create policy "storage_food_auth_delete" on storage.objects
  for delete using (bucket_id = 'food-images' and auth.role() = 'authenticated');
