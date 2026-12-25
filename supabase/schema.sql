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

-- 2. Reservations (email supported, phone optional)
create table if not exists public.reservations (
  id text primary key,
  table_id text references public.restaurant_tables(id) on delete set null,
  table_name text not null,
  guest_name text not null,
  guest_email text not null default '',
  phone text default '',
  party_size integer not null check (party_size > 0),
  reservation_date text not null,
  time_slot text not null,
  notes text not null default '',
  status text not null default 'confirmed' check (status in ('confirmed', 'seated', 'completed', 'cancelled')),
  created_at timestamptz not null default now()
);

-- 3. Live orders (both dine-in "table" and delivery "home", with payment tracking)
create table if not exists public.orders (
  id text primary key,
  customer_name text not null,
  customer_email text not null default '',
  order_type text not null check (order_type in ('table', 'home')),
  table_id text references public.restaurant_tables(id) on delete set null,
  table_name text,
  address text not null default '',
  items jsonb not null default '[]'::jsonb,
  total numeric(10, 2) not null check (total >= 0),
  payment_method text not null default 'pay_later',
  payment_status text not null default 'pending',
  status text not null default 'placed' check (status in ('placed', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Support tickets (queries, feedback, complaints, and URGENT/EMERGENCY escalations)
create table if not exists public.support_tickets (
  id text primary key,
  type text not null check (type in ('query', 'feedback', 'complaint', 'emergency')),
  priority text not null default 'normal' check (priority in ('normal', 'high', 'urgent')),
  source text not null default 'contact' check (source in ('contact', 'chatbot', 'feedback_box')),
  customer_name text not null,
  customer_email text not null default '',
  customer_phone text not null default '',
  order_ref text not null default '',
  subject text not null default '',
  message text not null,
  already_contacted boolean not null default false,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  email_alert_status text not null default 'queued',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Payment requests (UPI / online / card confirmation requests)
create table if not exists public.payment_requests (
  id text primary key,
  order_id text references public.orders(id) on delete set null,
  customer_name text not null,
  customer_email text not null default '',
  amount numeric(10, 2) not null check (amount >= 0),
  currency text not null default 'USD',
  method text not null check (method in ('pay_later', 'upi_request', 'card_request')),
  reference_note text not null default '',
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Indexes
create index if not exists idx_orders_created_at on public.orders (created_at desc);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_table_id on public.orders (table_id);
create index if not exists idx_reservations_created_at on public.reservations (created_at desc);
create index if not exists idx_reservations_table_id on public.reservations (table_id);
create index if not exists idx_support_tickets_created_at on public.support_tickets (created_at desc);
create index if not exists idx_support_tickets_priority_status on public.support_tickets (priority, status);
create index if not exists idx_payment_requests_created_at on public.payment_requests (created_at desc);
create index if not exists idx_payment_requests_order_id on public.payment_requests (order_id);

-- 7. Seed restaurant tables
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

-- 8. Explicit Data API grants (anon & authenticated) + RLS
grant select, insert, update, delete on public.restaurant_tables to anon, authenticated;
grant select, insert, update, delete on public.reservations to anon, authenticated;
grant select, insert, update, delete on public.orders to anon, authenticated;
grant select, insert, update, delete on public.support_tickets to anon, authenticated;
grant select, insert, update, delete on public.payment_requests to anon, authenticated;

alter table public.restaurant_tables enable row level security;
alter table public.reservations enable row level security;
alter table public.orders enable row level security;
alter table public.support_tickets enable row level security;
alter table public.payment_requests enable row level security;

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

drop policy if exists "Public read support_tickets" on public.support_tickets;
drop policy if exists "Public insert support_tickets" on public.support_tickets;
drop policy if exists "Public update support_tickets" on public.support_tickets;
create policy "Public read support_tickets" on public.support_tickets for select to anon, authenticated using (true);
create policy "Public insert support_tickets" on public.support_tickets for insert to anon, authenticated with check (true);
create policy "Public update support_tickets" on public.support_tickets for update to anon, authenticated using (true) with check (true);

drop policy if exists "Public read payment_requests" on public.payment_requests;
drop policy if exists "Public insert payment_requests" on public.payment_requests;
drop policy if exists "Public update payment_requests" on public.payment_requests;
create policy "Public read payment_requests" on public.payment_requests for select to anon, authenticated using (true);
create policy "Public insert payment_requests" on public.payment_requests for insert to anon, authenticated with check (true);
create policy "Public update payment_requests" on public.payment_requests for update to anon, authenticated using (true) with check (true);

-- 9. Enable Realtime publication safely (idempotent)
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'restaurant_tables') then
    alter publication supabase_realtime add table public.restaurant_tables;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'reservations') then
    alter publication supabase_realtime add table public.reservations;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'orders') then
    alter publication supabase_realtime add table public.orders;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'support_tickets') then
    alter publication supabase_realtime add table public.support_tickets;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'payment_requests') then
    alter publication supabase_realtime add table public.payment_requests;
  end if;
end $$;
