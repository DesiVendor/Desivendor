-- Food stall tables ($300 each) in the separate food room.
alter table public.vendor_registrations drop constraint if exists vendor_registrations_booth_size_check;
alter table public.vendor_registrations
  add constraint vendor_registrations_booth_size_check
  check (booth_size in ('half','single','double','corner','custom','food','food-double'));
