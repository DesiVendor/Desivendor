-- Booth planner: remember the spot and size a vendor picked on the event page.
alter table public.vendor_registrations
  add column if not exists preferred_spot text check (preferred_spot ~ '^[A-Z][0-9]{1,2}$'),
  add column if not exists booth_width_ft numeric(4,1) check (booth_width_ft between 3 and 30),
  add column if not exists booth_depth_ft numeric(4,1) check (booth_depth_ft between 3 and 30);

alter table public.vendor_registrations drop constraint if exists vendor_registrations_booth_size_check;
alter table public.vendor_registrations
  add constraint vendor_registrations_booth_size_check
  check (booth_size in ('half','single','double','corner','custom'));
