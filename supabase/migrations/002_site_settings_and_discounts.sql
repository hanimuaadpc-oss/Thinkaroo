-- Migration 002: Per-product offer % and editable storefront messages (site_settings)

alter table public.products
  add column if not exists discount_percent int not null default 0
  check (discount_percent >= 0 and discount_percent <= 90);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

create policy "Public can read site settings"
  on public.site_settings for select
  using (true);

create policy "Owners can manage site settings"
  on public.site_settings for all
  using (public.is_owner())
  with check (public.is_owner());
