-- Desi Vendors website: form submissions.
-- The website uses the publishable (anon) key, which may only INSERT.
-- Nobody can read submissions through the public API; view them in the
-- Supabase dashboard (Table Editor) or with the service role.

create table if not exists public.vendor_registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  business_name text not null check (char_length(business_name) between 1 and 150),
  contact_name text not null check (char_length(contact_name) between 1 and 120),
  email text not null check (char_length(email) <= 200),
  phone text check (char_length(phone) <= 40),
  category text not null check (category in ('food','sweets','clothing','jewellery','henna','home','kids','services','other')),
  booth_size text not null check (booth_size in ('half','single','double','custom')),
  website text check (char_length(website) <= 300),
  instagram text check (char_length(instagram) <= 60),
  event_slugs text[] not null default '{}' check (cardinality(event_slugs) <= 20),
  message text check (char_length(message) <= 2000),
  locale text not null default 'en' check (locale in ('en','fr')),
  status text not null default 'new' check (status in ('new','contacted','confirmed','declined'))
);

create table if not exists public.sponsor_inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  company text not null check (char_length(company) between 1 and 150),
  contact_name text not null check (char_length(contact_name) between 1 and 120),
  email text not null check (char_length(email) <= 200),
  phone text check (char_length(phone) <= 40),
  website text check (char_length(website) <= 300),
  interest text not null check (interest in ('title','stage','booth','inKind','unsure')),
  event_slugs text[] not null default '{}' check (cardinality(event_slugs) <= 20),
  message text check (char_length(message) <= 2000),
  locale text not null default 'en' check (locale in ('en','fr')),
  status text not null default 'new' check (status in ('new','contacted','confirmed','declined'))
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null check (char_length(email) <= 200),
  subject text check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 1 and 4000),
  locale text not null default 'en' check (locale in ('en','fr')),
  status text not null default 'new' check (status in ('new','replied','closed'))
);

create index if not exists vendor_registrations_created_at_idx on public.vendor_registrations (created_at desc);
create index if not exists sponsor_inquiries_created_at_idx on public.sponsor_inquiries (created_at desc);
create index if not exists contact_messages_created_at_idx on public.contact_messages (created_at desc);

alter table public.vendor_registrations enable row level security;
alter table public.sponsor_inquiries enable row level security;
alter table public.contact_messages enable row level security;

-- Insert-only access for the website. Status always starts as 'new'.
create policy "Website can submit vendor registrations"
  on public.vendor_registrations for insert to anon
  with check (status = 'new');

create policy "Website can submit sponsor inquiries"
  on public.sponsor_inquiries for insert to anon
  with check (status = 'new');

create policy "Website can submit contact messages"
  on public.contact_messages for insert to anon
  with check (status = 'new');

-- Only INSERT is granted; no select, update or delete for the public key.
revoke all on public.vendor_registrations, public.sponsor_inquiries, public.contact_messages from anon, authenticated;
grant insert on public.vendor_registrations, public.sponsor_inquiries, public.contact_messages to anon;
