-- ECE Properties — Supabase PostgreSQL Schema
-- Run this in the Supabase SQL Editor (https://supabase.com/dashboard -> SQL Editor).

-- Enable UUID generation
create extension if not exists "pgcrypto";

-- 1. Profiles (extends Supabase auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  email text not null unique,
  role text not null default 'customer' check (role in ('customer', 'admin', 'staff', 'sysadmin')),
  avatar text,
  phone text,
  address text,
  id_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Sales Agents
create table if not exists public.agents (
  id text primary key,
  name text not null,
  email text not null unique,
  phone text not null,
  sales integer not null default 0,
  active_leads integer not null default 0,
  revenue bigint not null default 0,
  status text not null default 'Active' check (status in ('Active', 'Inactive')),
  created_at timestamptz not null default now()
);

-- 3. Properties
create table if not exists public.properties (
  id text primary key,
  code text not null unique,
  name text not null,
  type text not null check (type in ('House and Lot', 'Lot Only', 'Commercial Building', 'Condominium')),
  project text not null,
  price bigint not null,
  price_per_sqm integer,
  area numeric not null default 0,
  lot_area numeric,
  bedrooms integer not null default 0,
  bathrooms integer not null default 0,
  status text not null default 'Available' check (status in ('Available', 'Reserved', 'Sold')),
  image text not null,
  birds_eye_image text,
  vicinity_map_image text,
  description text not null,
  features text[] not null default '{}',
  address text not null,
  block text not null,
  lot_number text not null,
  house_model text not null,
  floors integer not null default 1,
  parking_slots integer not null default 0,
  turnover_date text not null,
  title_type text not null check (title_type in ('TCT', 'CCT')),
  gallery text[] not null default '{}',
  blueprint jsonb not null default '{"storeys": 1, "groundFloorRooms": [], "secondFloorRooms": []}'::jsonb,
  location_city text not null,
  lot_id text,
  condo_building_id text,
  condo_floor integer,
  condo_unit text,
  commercial_units integer,
  latitude double precision,
  longitude double precision,
  agent_id text references public.agents (id) on delete set null,
  created_at timestamptz not null default now()
);

-- 4. Subdivisions & Lots
create table if not exists public.subdivisions (
  id text primary key,
  code text not null unique,
  name text not null,
  project text not null,
  city text not null,
  lat double precision,
  lng double precision,
  gate text not null default 'Main Gate',
  roads text[] not null default '{}',
  amenities text[] not null default '{}',
  agent_id text references public.agents (id) on delete set null,
  base_psm integer not null,
  seed integer not null default 0
);

create table if not exists public.lots (
  id text primary key,
  subdivision_id text not null references public.subdivisions (id) on delete cascade,
  block integer not null,
  lot integer not null,
  area numeric not null,
  price_per_sqm integer not null,
  price bigint not null,
  status text not null default 'Available' check (status in ('Available', 'Reserved', 'Sold')),
  model_id text not null check (model_id in ('A', 'B', 'C')),
  floor_area numeric not null,
  bedrooms integer not null,
  bathrooms integer not null,
  property_id text references public.properties (id) on delete set null,
  phase integer not null default 1,
  unique (subdivision_id, block, lot)
);

-- 5. Condominium Buildings & Units
create table if not exists public.condo_buildings (
  id text primary key,
  name text not null,
  tower text not null,
  total_floors integer not null,
  amenities_floor integer not null default 4,
  address text not null
);

create table if not exists public.condo_units (
  id text primary key,
  building_id text not null references public.condo_buildings (id) on delete cascade,
  label text not null,
  floor integer not null,
  unit_type text not null check (unit_type in ('Studio', 'One Bedroom', 'Two Bedroom')),
  area numeric not null,
  bedrooms integer not null default 0,
  bathrooms integer not null default 1,
  price bigint not null,
  status text not null default 'Available' check (status in ('Available', 'Reserved', 'Sold')),
  property_id text references public.properties (id) on delete set null,
  unique (building_id, label)
);

-- 6. Reservations
create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  reservation_id text not null unique,
  property_id text not null,
  property_code text not null,
  property_name text not null,
  property_image text not null,
  property_project text not null,
  customer_id uuid references public.profiles (id) on delete set null,
  customer_name text not null,
  status text not null default 'Pending' check (status in ('Pending', 'Confirmed', 'Downpayment', 'Amortization', 'Fully Paid', 'Cancelled')),
  payment_scheme text not null default 'inhouse' check (payment_scheme in ('spot', 'inhouse', 'pagibig', 'bank')),
  date_reserved date not null default current_date,
  total_price bigint not null,
  amount_paid bigint not null default 50000,
  balance bigint not null,
  cancel_reason text,
  agent text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.reserved_keys (
  key text primary key,
  reservation_id text references public.reservations (reservation_id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 7. Agent Chat Sessions & Messages
create table if not exists public.chat_sessions (
  session_id text primary key,
  customer_id text not null,
  customer_name text not null,
  agent_name text not null,
  subject_type text not null check (subject_type in ('house', 'lot', 'unit')),
  subject_id text not null,
  subject_label text not null,
  project_name text not null,
  property_id text,
  subject_price bigint,
  subject_url text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, subject_id)
);

create table if not exists public.chat_messages (
  message_id text primary key,
  session_id text not null references public.chat_sessions (session_id) on delete cascade,
  sender_role text not null check (sender_role in ('customer', 'agent')),
  sender_name text not null,
  body text not null,
  topic text,
  created_at timestamptz not null default now(),
  read_by_customer boolean not null default false,
  read_by_agent boolean not null default false
);

-- 8. Contact Form Inquiries
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  mobile text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_properties_project on public.properties (project);
create index if not exists idx_lots_subdivision on public.lots (subdivision_id);
create index if not exists idx_condo_units_building on public.condo_units (building_id);
create index if not exists idx_reservations_customer on public.reservations (customer_id);
create index if not exists idx_chat_messages_session on public.chat_messages (session_id, created_at);

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.agents enable row level security;
alter table public.properties enable row level security;
alter table public.subdivisions enable row level security;
alter table public.lots enable row level security;
alter table public.condo_buildings enable row level security;
alter table public.condo_units enable row level security;
alter table public.reservations enable row level security;
alter table public.reserved_keys enable row level security;
alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;
alter table public.inquiries enable row level security;

-- Public read access for catalog tables
create policy "Public read agents" on public.agents for select using (true);
create policy "Public read properties" on public.properties for select using (true);
create policy "Public read subdivisions" on public.subdivisions for select using (true);
create policy "Public read lots" on public.lots for select using (true);
create policy "Public read condo_buildings" on public.condo_buildings for select using (true);
create policy "Public read condo_units" on public.condo_units for select using (true);
create policy "Public read reserved_keys" on public.reserved_keys for select using (true);

-- Profiles: users read/update own profile; admins read all
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

-- Reservations: customers see their own; authenticated users can create
create policy "Customers read own reservations" on public.reservations for select using (auth.uid() = customer_id);
create policy "Customers create reservations" on public.reservations for insert with check (auth.uid() = customer_id);

-- Chat: authenticated users can read/write their sessions and messages
create policy "Users manage own chat sessions" on public.chat_sessions for all using (auth.uid()::text = customer_id);
create policy "Users manage own chat messages" on public.chat_messages for all using (
  exists (select 1 from public.chat_sessions s where s.session_id = chat_messages.session_id and s.customer_id = auth.uid()::text)
);

-- Inquiries: anyone can submit a contact inquiry
create policy "Anyone can submit inquiry" on public.inquiries for insert with check (true);
