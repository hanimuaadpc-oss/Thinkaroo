-- Thinkaroo Initial Schema + Row-Level Security (RLS)
-- Enable UUID extension
create extension if not exists "pgcrypto";

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'staff', 'owner')),
  invited_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Helper functions for RLS (security definer to avoid recursion)
create or replace function public.get_my_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role in ('owner', 'staff') from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role = 'owner' from public.profiles where id = auth.uid()), false);
$$;

-- Auto-create customer profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_owner());

create policy "Users can update own non-role profile fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select role from public.profiles where id = auth.uid()));

-- 2. CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.categories enable row level security;

create policy "Public can view active categories"
  on public.categories for select
  using (is_active = true or public.is_admin());

create policy "Owners can manage categories"
  on public.categories for all
  using (public.is_owner())
  with check (public.is_owner());

-- 3. PRODUCTS
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text not null default '',
  base_price_paise int not null check (base_price_paise >= 0),
  is_new_arrival boolean not null default false,
  is_bestseller boolean not null default false,
  is_gift_set boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products enable row level security;

create policy "Public can view active products"
  on public.products for select
  using (is_active = true or public.is_admin());

create policy "Admins can manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

-- 4. PRODUCT VARIANTS
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name text not null,
  sku text not null unique,
  price_paise int not null check (price_paise >= 0),
  stock_qty int not null default 0 check (stock_qty >= 0),
  is_active boolean not null default true
);

alter table public.product_variants enable row level security;

create policy "Public can view active variants"
  on public.product_variants for select
  using (is_active = true or public.is_admin());

create policy "Admins can manage variants"
  on public.product_variants for all
  using (public.is_admin())
  with check (public.is_admin());

-- 5. PRODUCT IMAGES
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null default '',
  url text not null,
  alt_text text not null default '',
  sort_order int not null default 0
);

alter table public.product_images enable row level security;

create policy "Public can view product images"
  on public.product_images for select
  using (true);

create policy "Admins can manage product images"
  on public.product_images for all
  using (public.is_admin())
  with check (public.is_admin());

-- 6. WISHLISTS
create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

alter table public.wishlists enable row level security;

create policy "Users manage own wishlist"
  on public.wishlists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- 7. COUPONS
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percent', 'fixed_paise')),
  discount_value int not null check (discount_value > 0),
  min_order_paise int not null default 0 check (min_order_paise >= 0),
  max_uses int,
  used_count int not null default 0,
  expires_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.coupons enable row level security;

create policy "Owners can manage coupons"
  on public.coupons for all
  using (public.is_owner())
  with check (public.is_owner());

-- 8. ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid references auth.users(id) on delete set null,
  guest_email text,
  shipping_address jsonb not null,
  subtotal_paise int not null check (subtotal_paise >= 0),
  discount_paise int not null default 0 check (discount_paise >= 0),
  shipping_paise int not null default 0 check (shipping_paise >= 0),
  total_paise int not null check (total_paise >= 0),
  coupon_code text,
  status text not null default 'pending' check (status in ('pending', 'paid', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded')),
  razorpay_order_id text,
  razorpay_payment_id text,
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;

create policy "Customers view own orders"
  on public.orders for select
  using (auth.uid() = user_id or public.is_admin());

create policy "Admins update orders"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

-- 9. ORDER ITEMS
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  variant_id uuid references public.product_variants(id) on delete set null,
  product_name text not null,
  variant_name text not null,
  unit_price_paise int not null check (unit_price_paise >= 0),
  quantity int not null check (quantity > 0)
);

alter table public.order_items enable row level security;

create policy "Users view own order items"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

-- 10. REFUNDS
create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  razorpay_refund_id text,
  amount_paise int not null check (amount_paise > 0),
  reason text not null default '',
  status text not null default 'processed',
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

alter table public.refunds enable row level security;

create policy "Owners manage refunds"
  on public.refunds for all
  using (public.is_owner())
  with check (public.is_owner());

-- 11. HOME BANNERS
create table if not exists public.home_banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  cta_text text not null default 'Shop now',
  cta_link text not null default '/shop',
  image_url text not null default '',
  sort_order int not null default 0,
  is_active boolean not null default true
);

alter table public.home_banners enable row level security;

create policy "Public view active banners"
  on public.home_banners for select
  using (is_active = true or public.is_owner());

create policy "Owners manage banners"
  on public.home_banners for all
  using (public.is_owner())
  with check (public.is_owner());

-- 12. AUDIT LOGS (insert-only for admins, read-only for owners)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id),
  actor_role text not null,
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;

create policy "Owners view audit logs"
  on public.audit_logs for select
  using (public.is_owner());

create policy "Admins insert audit logs"
  on public.audit_logs for insert
  with check (public.is_admin());
