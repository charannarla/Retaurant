-- Global Flavors Real-Time Database Schema for Supabase
-- Safe to re-run (idempotent)

-- 1. Restaurant tables with live availability
create table if not exists public.restaurant_tables (
  id text primary key,
  name text not null,
  seats integer not null check (seats > 0),
  zone text not null check (zone in ('Main Hall', 'Window View', 'Private Lounge', 'Patio')),
  status text not null default 'available' check (status in ('available', 'reserved', 'occupied')),
  updated_at timestamptz not null default now()
);

-- 2. Reservations
create table if not exists public.reservations (
  id text primary key,
  table_id text references public.restaurant_tables(id) on delete set null,
  table_name text not null,
  guest_name text not null,
  phone text not null,
  party_size integer not null check (party_size > 0),
  reservation_date text not null,
  time_slot text not null,
  notes text not null default '',
  status text not null default 'confirmed' check (status in ('confirmed', 'seated', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 3. Live orders (both dine-in "table" and delivery "home")
create table if not exists public.orders (
  id text primary key,
  customer_name text not null,
  order_type text not null check (order_type in ('table', 'home')),
  table_id text references public.restaurant_tables(id) on delete set null,
  table_name text,
  address text not null default '',
  items jsonb not null default '[]'::jsonb,
  total numeric(10, 2) not null check (total >= 0),
  status text not null default 'placed' check (status in ('placed', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Indexes for common lookups and ordering
create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_table_id on public.orders (table_id);
create index if not exists idx_reservations_created_at on public.reservations (created_at desc);
create index if not exists idx_reservations_table_id on public.reservations (table_id);

-- 5. Seed restaurant tables
insert into public.restaurant_tables (id, name, seats, zone, status) values
  ('T1', 'Table 01', 2, 'Window View', 'available'),
  ('T2', 'Table 02', 2, 'Window View', 'occupied'),
  ('T3', 'Table 03', 4, 'Main Hall', 'available'),
  ('T4', 'Table 04', 4, 'Main Hall', 'reserved'),
  ('T5', 'Table 05', 4, 'Main Hall', 'available'),
  ('T6', 'Table 06', 6, 'Main Hall', 'available'),
  ('T7', 'Table 07', 6, 'Patio', 'available'),
  ('T8', 'Table 08', 4, 'Patio', 'reserved'),
  ('T9', 'Table 09', 8, 'Private Lounge', 'available'),
  ('T10', 'Table 10', 2, 'Patio', 'available')
on conflict (id) do nothing;

-- 6. Seed starter reservations and orders so the live dashboard is ready out of the box
insert into public.reservations (id, table_id, table_name, guest_name, phone, party_size, reservation_date, time_slot, notes, status) values
  ('RES-2041', 'T4', 'Table 04', 'Aarav Patel', '+91 98450 11223', 4, to_char(now(), 'YYYY-MM-DD'), '19:30', 'Window corner if possible', 'confirmed'),
  ('RES-2042', 'T8', 'Table 08', 'Maya Lin', '+91 98111 44556', 3, to_char(now(), 'YYYY-MM-DD'), '20:00', 'Birthday dessert surprise', 'confirmed')
on conflict (id) do nothing;

insert into public.orders (id, customer_name, order_type, table_id, table_name, address, items, total, status, notes) values
  ('GF-1081', 'Table 02 Guest', 'table', 'T2', 'Table 02', '', '[{"id":"ind-1","name":"Butter Chicken Royale","price":16.5,"qty":1},{"id":"ita-1","name":"Truffle Margherita Pizza","price":17.0,"qty":1}]'::jsonb, 33.50, 'preparing', 'Mild spice on the curry please'),
  ('GF-1082', 'Elena Rossi', 'home', null, null, '42 Parkview Residency, Apt 5B', '[{"id":"jpn-1","name":"Chef Signature Ramen Bowl","price":18.0,"qty":2},{"id":"chi-2","name":"Crispy Honey Chili Dumplings","price":11.5,"qty":1}]'::jsonb, 47.50, 'ready', 'Extra chili oil on the side'),
  ('GF-1083', 'Rohan Sharma', 'table', 'T5', 'Table 05', '', '[{"id":"mex-1","name":"Street-Style Birria Tacos","price":14.5,"qty":2}]'::jsonb, 29.00, 'placed', '')
on conflict (id) do nothing;

-- 7. Explicit Data API grants (anon & authenticated) + RLS
grant select, insert, update, delete on public.restaurant_tables to anon, authenticated;
grant select, insert, update, delete on public.reservations to anon, authenticated;
grant select, insert, update, delete on public.orders to anon, authenticated;

alter table public.restaurant_tables enable row level security;
alter table public.reservations enable row level security;
alter table public.orders enable row level security;

-- Note: Open demo policies allow guests & kitchen staff to interact without login.
-- Add Supabase Auth & tighten policies before handling sensitive production data.
drop policy if exists "Public read restaurant_tables" on public.restaurant_tables;
drop policy if exists "Public update restaurant_tables" on public.restaurant_tables;
create policy "Public read restaurant_tables" on public.restaurant_tables for select to anon, authenticated using (true);
create policy "Public update restaurant_tables" on public.restaurant_tables for update to anon, authenticated using (true) with check (true);

drop policy if exists "Public read reservations" on public.reservations;
drop policy if exists "Public insert reservations" on public.reservations;
drop policy if exists "Public update reservations" on public.reservations;
create policy "Public read reservations" on public.reservations for select to anon, authenticated using (true);
create policy "Public insert reservations" on public.reservations for insert to anon, authenticated with check (true);
create policy "Public update reservations" on public.reservations for update to anon, authenticated using (true) with check (true);

drop policy if exists "Public read orders" on public.orders;
drop policy if exists "Public insert orders" on public.orders;
drop policy if exists "Public update orders" on public.orders;
create policy "Public read orders" on public.orders for select to anon, authenticated using (true);
create policy "Public insert orders" on public.orders for insert to anon, authenticated with check (true);
create policy "Public update orders" on public.orders for update to anon, authenticated using (true) with check (true);

-- 8. Enable Realtime publication safely (idempotent)
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'restaurant_tables'
  ) then
    alter publication supabase_realtime add table public.restaurant_tables;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'reservations'
  ) then
    alter publication supabase_realtime add table public.reservations;
  end if;
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;
