-- Booth planner v2: vendors pick numbered tables from the real floor plan,
-- and the website records the price quoted for the booth type.
alter table public.vendor_registrations
  add column if not exists booth_tables text[] not null default '{}'
    check (cardinality(booth_tables) <= 2),
  add column if not exists quoted_price_cad integer
    check (quoted_price_cad between 0 and 5000);
