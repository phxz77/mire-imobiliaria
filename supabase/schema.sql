-- MIRE Imobiliária
-- Execute no SQL Editor do Supabase. A service role fica só no servidor.

create extension if not exists pgcrypto;

create table if not exists property_types (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  active boolean not null default true,
  sort_order int not null default 0
);

create table if not exists properties (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  slug text unique not null,
  title text not null,
  description text not null default '',
  purpose text not null check (purpose in ('sale', 'rent')),
  status text not null check (status in ('available', 'reserved', 'sold', 'rented')),
  type_slug text not null references property_types (slug),
  price numeric not null check (price >= 0),
  condo_fee numeric,
  iptu numeric,
  city text not null,
  neighborhood text not null default '',
  state text not null default 'SP',
  address text,
  show_address boolean not null default false,
  lat double precision,
  lng double precision,
  area numeric not null default 0,
  bedrooms int not null default 0,
  suites int not null default 0,
  bathrooms int not null default 0,
  parking int not null default 0,
  featured boolean not null default false,
  special boolean not null default false,
  published boolean not null default false,
  demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists property_images (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties (id) on delete cascade,
  url text not null,
  alt text not null default '',
  is_cover boolean not null default false,
  sort_order int not null default 0
);

create table if not exists property_features (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties (id) on delete cascade,
  label text not null,
  sort_order int not null default 0
);

create table if not exists locations (
  id uuid primary key default gen_random_uuid(),
  city text not null,
  state text not null default 'SP',
  note text not null default '',
  active boolean not null default true,
  sort_order int not null default 0
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null,
  message text not null default '',
  property_id uuid references properties (id) on delete set null,
  property_label text not null default '',
  property_slug text,
  status text not null default 'new' check (status in ('new', 'in_progress', 'negotiating', 'done')),
  consent boolean not null,
  created_at timestamptz not null default now()
);

create table if not exists listing_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text not null,
  property_type text not null,
  city text not null,
  neighborhood text not null default '',
  purpose text not null check (purpose in ('sale', 'rent')),
  expected_price numeric,
  description text not null default '',
  status text not null default 'new' check (status in ('new', 'in_progress', 'negotiating', 'done')),
  consent boolean not null,
  created_at timestamptz not null default now()
);

create table if not exists listing_request_images (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references listing_requests (id) on delete cascade,
  url text not null,
  sort_order int not null default 0
);

create table if not exists favorites (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  property_id uuid not null references properties (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (visitor_id, property_id)
);

create table if not exists site_settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null
);

create index if not exists properties_public_idx on properties (published, status, purpose);
create index if not exists properties_city_idx on properties (city);

alter table property_types enable row level security;
alter table properties enable row level security;
alter table property_images enable row level security;
alter table property_features enable row level security;
alter table locations enable row level security;
alter table leads enable row level security;
alter table listing_requests enable row level security;
alter table listing_request_images enable row level security;
alter table favorites enable row level security;
alter table site_settings enable row level security;

drop policy if exists "public read types" on property_types;
create policy "public read types" on property_types for select to anon, authenticated using (active = true);

drop policy if exists "public read properties" on properties;
create policy "public read properties" on properties for select to anon, authenticated using (published = true and status = 'available');

drop policy if exists "public read images" on property_images;
create policy "public read images" on property_images for select to anon, authenticated using (
  exists (select 1 from properties p where p.id = property_id and p.published = true and p.status = 'available')
);

drop policy if exists "public read features" on property_features;
create policy "public read features" on property_features for select to anon, authenticated using (
  exists (select 1 from properties p where p.id = property_id and p.published = true and p.status = 'available')
);

drop policy if exists "public read locations" on locations;
create policy "public read locations" on locations for select to anon, authenticated using (active = true);

drop policy if exists "public read settings" on site_settings;
create policy "public read settings" on site_settings for select to anon, authenticated using (true);

-- Escrita pública de leads e anúncios passa pelo servidor, com a service role.
-- Não há policy de insert para anon: a chave anônima não grava contatos nem lê leads.

insert into property_types (slug, name, sort_order)
values
  ('casa', 'Casas', 1),
  ('apartamento', 'Apartamentos', 2),
  ('terreno', 'Terrenos', 3),
  ('comercial', 'Imóveis comerciais', 4),
  ('sitio', 'Sítios e chácaras', 5),
  ('outro', 'Outros', 6)
on conflict (slug) do nothing;

insert into locations (city, state, note, sort_order)
select 'Engenheiro Coelho', 'SP', 'Sede da MIRE e principal referência de atendimento.', 1
where not exists (select 1 from locations where city = 'Engenheiro Coelho');

insert into storage.buckets (id, name, public)
values ('properties', 'properties', true)
on conflict (id) do nothing;

drop policy if exists "public read property files" on storage.objects;
create policy "public read property files" on storage.objects for select to public using (bucket_id = 'properties');
