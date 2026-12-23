-- =============================================================================
-- BUCHO XEI! — Schema Inicial PostgreSQL (Supabase)
-- Arquitetura multi-estabelecimento personalizável.
-- Padrão inicial no seed: Catolé do Rocha - Paraíba - Brasil
-- =============================================================================

create extension if not exists "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. Estabelecimentos (localização, taxas, horários, Pix e identidade)
-- -----------------------------------------------------------------------------
create table if not exists public.establishments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null default 'Delivery, Cardápio Digital e Gestão',
  description text default '',
  city text not null default 'Catolé do Rocha',
  state text not null default 'PB',
  state_full text not null default 'Paraíba',
  country text not null default 'Brasil',
  neighborhood text not null default 'Centro',
  address_line text not null default 'Rua Principal, 100',
  postal_code text not null default '58884-000',
  phone text default '(83) 99999-0000',
  whatsapp text default '5583999990000',
  email text default 'contato@buchoxei.com.br',
  currency text not null default 'BRL',
  delivery_fee numeric(10,2) not null default 6.00 check (delivery_fee >= 0),
  free_delivery_threshold numeric(10,2) not null default 80.00 check (free_delivery_threshold >= 0),
  min_order_amount numeric(10,2) not null default 15.00 check (min_order_amount >= 0),
  estimated_delivery_min integer not null default 25 check (estimated_delivery_min > 0),
  estimated_delivery_max integer not null default 45 check (estimated_delivery_max >= estimated_delivery_min),
  service_area_radius_km numeric(6,2) not null default 12.00 check (service_area_radius_km > 0),
  service_neighborhoods jsonb not null default '[]'::jsonb,
  opening_hours jsonb not null default '{"seg_sex":"11:00 - 23:00","sab_dom":"11:00 - 23:30"}'::jsonb,
  is_open boolean not null default true,
  accepts_pix boolean not null default true,
  accepts_card boolean not null default true,
  accepts_cash boolean not null default true,
  pix_key text default '',
  pix_key_type text default 'email' check (pix_key_type in ('cpf','cnpj','email','phone','random')),
  pix_merchant_name text default 'BUCHO XEI',
  pix_merchant_city text default 'CATOLE DO ROCHA',
  primary_color text not null default '#EA580C',
  logo_url text default '',
  banner_url text default '',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 2. Perfis de usuários (sincronizados com auth.users)
-- -----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text default '',
  phone text default '',
  default_city text default 'Catolé do Rocha',
  default_state text default 'PB',
  default_address text default '',
  default_neighborhood text default '',
  default_postal_code text default '',
  is_platform_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 3. Membros / papéis por estabelecimento (RBAC)
-- -----------------------------------------------------------------------------
create table if not exists public.establishment_members (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'staff' check (role in ('owner','admin','manager','staff','courier')),
  created_at timestamptz not null default now(),
  unique (establishment_id, user_id)
);

-- -----------------------------------------------------------------------------
-- 4. Zonas / bairros de entrega com taxa própria opcional
-- -----------------------------------------------------------------------------
create table if not exists public.delivery_zones (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  neighborhood text not null,
  city text not null default 'Catolé do Rocha',
  state text not null default 'PB',
  delivery_fee numeric(10,2) not null default 6.00 check (delivery_fee >= 0),
  estimated_minutes integer not null default 35 check (estimated_minutes > 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (establishment_id, neighborhood, city)
);

-- -----------------------------------------------------------------------------
-- 5. Categorias e Itens do Cardápio
-- -----------------------------------------------------------------------------
create table if not exists public.food_categories (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  slug text not null,
  name text not null,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  unique (establishment_id, slug)
);

create table if not exists public.food_items (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  name text not null,
  description text default '',
  category text not null,
  price numeric(10,2) not null check (price >= 0),
  promo_price numeric(10,2) check (promo_price is null or promo_price >= 0),
  image_url text default '',
  is_veg boolean not null default false,
  is_vegan boolean not null default false,
  is_featured boolean not null default false,
  is_available boolean not null default true,
  prep_time_minutes integer not null default 20 check (prep_time_minutes > 0),
  rating numeric(2,1) not null default 4.8 check (rating >= 0 and rating <= 5),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 6. Cupons promocionais
-- -----------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid not null references public.establishments(id) on delete cascade,
  code text not null,
  description text default '',
  discount_type text not null check (discount_type in ('percent','fixed','free_delivery')),
  discount_value numeric(10,2) not null default 0 check (discount_value >= 0),
  min_order_amount numeric(10,2) not null default 0 check (min_order_amount >= 0),
  max_discount_amount numeric(10,2),
  usage_limit integer,
  used_count integer not null default 0,
  starts_at timestamptz not null default now(),
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (establishment_id, code)
);

-- -----------------------------------------------------------------------------
-- 7. Pedidos e Itens do Pedido
-- -----------------------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code text unique default ('BX-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6))),
  establishment_id uuid not null references public.establishments(id) on delete restrict,
  user_id uuid not null references auth.users(id) on delete restrict,
  customer_name text not null,
  email text not null,
  phone text not null,
  delivery_address text not null,
  neighborhood text default '',
  city text not null default 'Catolé do Rocha',
  state text not null default 'PB',
  postal_code text default '',
  reference_point text default '',
  notes text default '',
  items jsonb not null default '[]'::jsonb,
  subtotal numeric(10,2) not null default 0 check (subtotal >= 0),
  discount_amount numeric(10,2) not null default 0 check (discount_amount >= 0),
  delivery_fee numeric(10,2) not null default 0 check (delivery_fee >= 0),
  amount numeric(10,2) not null check (amount >= 0),
  coupon_code text default '',
  payment_method text not null default 'pix' check (payment_method in ('pix','card','cash','mercadopago','stripe')),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','refunded')),
  payment_reference text default '',
  change_for numeric(10,2),
  status text not null default 'Pedido Recebido' check (
    status in (
      'Pedido Recebido',
      'Confirmado',
      'Em Preparo',
      'Saiu para Entrega',
      'Entregue',
      'Cancelado'
    )
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  food_item_id uuid references public.food_items(id) on delete set null,
  name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(10,2) not null check (unit_price >= 0),
  total_price numeric(10,2) not null check (total_price >= 0),
  notes text default ''
);

-- -----------------------------------------------------------------------------
-- 8. Mensagens de Suporte / Chamados
-- -----------------------------------------------------------------------------
create table if not exists public.support_messages (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid references public.establishments(id) on delete set null,
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  email text not null,
  phone text default '',
  subject text default 'Atendimento',
  message text not null,
  reply text,
  status text not null default 'Aberto' check (status in ('Aberto','Em Análise','Respondido','Resolvido')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 9. Eventos de Pagamento (idempotência de webhooks) & Auditoria
-- -----------------------------------------------------------------------------
create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  external_event_id text not null unique,
  order_id uuid references public.orders(id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  processed_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  establishment_id uuid references public.establishments(id) on delete set null,
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- 10. Índices
-- -----------------------------------------------------------------------------
create index if not exists idx_food_items_est_cat on public.food_items (establishment_id, category, is_available);
create index if not exists idx_orders_est_status on public.orders (establishment_id, status, created_at desc);
create index if not exists idx_orders_user on public.orders (user_id, created_at desc);
create index if not exists idx_support_est_status on public.support_messages (establishment_id, status, created_at desc);
create index if not exists idx_coupons_est_code on public.coupons (establishment_id, upper(code));
create index if not exists idx_delivery_zones_est on public.delivery_zones (establishment_id, is_active);

-- -----------------------------------------------------------------------------
-- 11. Triggers de updated_at e criação automática de perfil
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_establishments_updated on public.establishments;
create trigger trg_establishments_updated before update on public.establishments
  for each row execute function public.set_updated_at();

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_food_items_updated on public.food_items;
create trigger trg_food_items_updated before update on public.food_items
  for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated on public.orders;
create trigger trg_orders_updated before update on public.orders
  for each row execute function public.set_updated_at();

drop trigger if exists trg_support_updated on public.support_messages;
create trigger trg_support_updated before update on public.support_messages
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', new.raw_user_meta_data ->> 'full_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 12. Realtime & Storage
-- -----------------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders') then
    alter publication supabase_realtime add table public.orders;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'support_messages') then
    alter publication supabase_realtime add table public.support_messages;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'food_items') then
    alter publication supabase_realtime add table public.food_items;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'establishments') then
    alter publication supabase_realtime add table public.establishments;
  end if;
exception when undefined_object then
  null;
end $$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('food-images', 'food-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true;
