-- Fleurs d'Adélaïde — schéma de base
-- Toutes les lectures/écritures passent par le serveur Next.js (clé service_role).
-- RLS est activé sans politique publique : la clé anon ne peut rien lire ni écrire.

create extension if not exists pgcrypto;

-- ---------- Boutique ----------
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category text not null check (category in ('bouquets','sechees','mariage','deco')),
  description text not null default '',
  sizes jsonb not null default '[]'::jsonb,          -- [{label, price_cents}]
  palette text[] not null default '{}',              -- couleurs de l'illustration de remplacement
  image_url text,
  images text[] not null default '{}',
  is_active boolean not null default true,
  is_featured boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Configurateur ----------
create table if not exists catalog_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('fleur','feuillage','objet')),
  name text not null,
  nature text not null default 'les_deux' check (nature in ('fraiche','sechee','les_deux')),
  colors text[] not null default '{}',
  is_premium boolean not null default false,
  extra_cents int not null default 0,
  is_available boolean not null default true,
  image_url text,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists composition_types (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text not null default '',
  nature text not null default 'les_deux' check (nature in ('fraiche','sechee','les_deux')),
  sizes jsonb not null default '[]'::jsonb,          -- [{key, label, min_cents, max_cents}]
  is_active boolean not null default true,
  sort int not null default 0
);

-- ---------- Réglages (une seule ligne, id = 1) ----------
create table if not exists settings (
  id int primary key default 1 check (id = 1),
  pickup_address text not null default '',
  pickup_info text not null default '',
  phone text not null default '',
  contact_email text not null default '',
  opening jsonb not null default '{}'::jsonb,        -- {"0":[], "1":["10:00",...], ...} (0 = dimanche)
  closures date[] not null default '{}',
  lead_days_shop int not null default 1,
  lead_days_custom int not null default 3,
  premium_flower_cents int not null default 800,
  about_text text not null default '',
  updated_at timestamptz not null default now()
);

-- ---------- Commandes boutique ----------
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1001) unique,
  token text not null unique,
  created_at timestamptz not null default now(),
  status text not null check (status in ('en_attente_paiement','payee','a_payer_sur_place','prete','retiree','annulee')),
  payment_method text not null check (payment_method in ('carte','especes')),
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null default '',
  pickup_date date not null,
  pickup_slot text not null,
  card_message text not null default '',
  note text not null default '',
  total_cents int not null,
  stripe_session_id text,
  paid_at timestamptz
);

create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  name text not null,
  size_label text not null default '',
  unit_cents int not null,
  quantity int not null check (quantity > 0)
);

-- ---------- Compositions personnalisées ----------
create table if not exists custom_requests (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 501) unique,
  token text not null unique,
  created_at timestamptz not null default now(),
  status text not null default 'envoyee' check (status in ('envoyee','en_etude','prix_confirme','a_payer_sur_place','payee','prete','retiree','annulee')),
  occasion text not null default '',
  recipient text not null default '',
  composition_type text not null,
  composition_size text not null,
  nature text not null default 'fraiche',
  colors text[] not null default '{}',
  flowers text[] not null default '{}',
  foliage text[] not null default '{}',
  objects text[] not null default '{}',
  wishes text not null default '',
  min_cents int not null,
  max_cents int not null,
  final_cents int,
  florist_note text not null default '',
  card_wanted boolean not null default false,
  card_message text not null default '',
  visual_url text,
  pickup_date date not null,
  pickup_slot text not null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null default '',
  payment_method text check (payment_method in ('carte','especes')),
  stripe_session_id text,
  paid_at timestamptz,
  confirmed_at timestamptz
);

-- ---------- Devis événements & messages ----------
create table if not exists inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('devis','contact')),
  status text not null default 'nouveau' check (status in ('nouveau','en_cours','traite','archive')),
  name text not null,
  email text not null,
  phone text not null default '',
  event_type text not null default '',
  event_date date,
  location text not null default '',
  guests int,
  services text[] not null default '{}',
  budget text not null default '',
  message text not null default ''
);

-- ---------- Galerie ----------
create table if not exists gallery_items (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text not null default '',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Limitation des visuels générés ----------
create table if not exists visual_generations (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists visual_generations_ip_idx on visual_generations (ip_hash, created_at);
create index if not exists orders_pickup_idx on orders (pickup_date);
create index if not exists requests_pickup_idx on custom_requests (pickup_date);
create index if not exists order_items_order_idx on order_items (order_id);
create index if not exists order_items_product_idx on order_items (product_id);

-- ---------- Sécurité ----------
alter table products enable row level security;
alter table catalog_items enable row level security;
alter table composition_types enable row level security;
alter table settings enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table custom_requests enable row level security;
alter table inquiries enable row level security;
alter table gallery_items enable row level security;
alter table visual_generations enable row level security;
