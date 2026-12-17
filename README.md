# Desi Vendors website

Bilingual (English / French) website for Desi Vendors, built with Next.js 16, TypeScript and Tailwind CSS, hosted on Vercel, with form submissions stored in Supabase.

## Pages

| English | French | What it is |
|---|---|---|
| `/en` | `/fr` | Home: next event, community numbers, who we serve, past events |
| `/en/about` | `/fr/about` | Story, mission, vision, how an event comes together |
| `/en/events` | `/fr/events` | Upcoming and past events |
| `/en/events/<slug>` | `/fr/events/<slug>` | One event: date, venue, map link, photos, vendors, sponsors |
| `/en/vendors` | `/fr/vendors` | Vendors who took part, and why to join |
| `/en/vendors/register` | `/fr/vendors/register` | Vendor registration form |
| `/en/sponsors` | `/fr/sponsors` | Sponsor logos and benefits |
| `/en/sponsors/become` | `/fr/sponsors/become` | Sponsorship enquiry form |
| `/en/gallery` | `/fr/gallery` | Photos grouped by event |
| `/en/testimonials` | `/fr/testimonials` | Quotes from visitors, vendors, sponsors |
| `/en/contact` | `/fr/contact` | Phone, email, Instagram, Facebook, contact form |
| `/en/privacy` | `/fr/privacy` | Privacy policy |

Visitors who open `/` are sent to English or French based on their browser language.

## Updating content (no coding experience needed)

Everything you will update lives in `src/content/`.

**Add an event**
1. Copy `src/content/events/2027-02-montreal-ramadan-bazaar.ts` to a new file in the same folder.
2. Change the slug, title, summary, date (`YYYY-MM-DD`), venue and text, in English and French.
3. Open `src/content/events/index.ts`, import the new file and add it to `allEvents`.

Events move from "Upcoming" to "Past" on their own the day after they happen. Upcoming events appear in the vendor and sponsor forms automatically.

**Add photos to an event**
1. Put the photos in `public/events/<event-slug>/` (JPG, ideally under 2,000 px wide).
2. In the event file, add a `photos` list with `src`, `alt` (a short description in both languages), `width` and `height`. The first photo becomes the event's cover; the gallery page picks them up automatically.
3. For a poster, add `poster` the same way.

**Event photos from Google Drive**
Drive photos are resized to about 1125×2000 and saved to `public/events/<event-slug>/` before being listed in the event file. Use `cover` to choose the photo shown in the arch. Photos that don't belong to one event go in `public/moments/` and `src/content/moments.ts`. Drive files over 10 MB (the camera originals in the Feb 2025 Ramadan bazaar and Chand Raat 2025 folders) can't be pulled automatically; export smaller copies (under 10 MB) to Drive and they can be added the same way.

**Vendor logos**
Logos from the Drive "vendor logo" folder are squared to 480×480 WebP in `public/vendors/<slug>.webp` and listed in `src/content/community.ts`. Every vendor with a logo appears in the home page ribbon and on the Vendors page. List vendor slugs on an event (`vendors: [...]`) to show them under "Vendors at this event".

**Video**
The highlight video's YouTube id is in `src/content/site.ts` (`highlightVideo`) and shows on the home and Vendors pages. An event can have its own with `video: { youtubeId, title }`. Videos load only when someone presses play, from youtube-nocookie.com.

**Vendors, sponsors, testimonials**
Edit `src/content/community.ts`. Each list has a commented example. Logos go in `public/vendors/` and `public/sponsors/`.

**Logo**
Save the official logo as `public/brand/logo.png` (square, 512×512 or larger) and set `OFFICIAL_LOGO` to `"/brand/logo.png"` in `src/components/layout/logo.tsx`.

**Organization details** (phone, email, social links, follower counts): `src/content/site.ts`.

**Wording** on every page: `src/i18n/dictionaries/en.ts` and `fr.ts`.

## Form submissions

Vendor registrations, sponsorship enquiries and contact messages are saved in Supabase, in the tables `vendor_registrations`, `sponsor_inquiries` and `contact_messages`. Read them in the Supabase dashboard under **Table Editor**. Each row has a `status` column (new, contacted, confirmed…) you can update as you follow up.

The website's key can only add rows, never read them (Row Level Security). The schema is in `supabase/migrations/`.

**Email alerts (optional):** create a free account at resend.com, then add `RESEND_API_KEY` in Vercel → Project → Settings → Environment Variables. Every submission will then also be emailed to desivendor@gmail.com.

## Running locally

```bash
npm install
cp .env.example .env.local   # fill in the Supabase values
npm run dev                  # http://localhost:3000
```

## Deploying

Push this folder to the GitHub repository connected to the Vercel project; Vercel builds and deploys automatically. The Supabase environment variables are already set on the Vercel project. When the domain is ready, add it in Vercel and update `NEXT_PUBLIC_SITE_URL`.

## Technical notes

- Next.js App Router with Cache Components: every page is prerendered as static HTML. The "today" date used to split upcoming and past events is cached for an hour.
- Routing by language uses a `[lang]` segment and `src/proxy.ts`; translations are plain TypeScript dictionaries (no extra library).
- Fonts (Rozha One, Figtree) are self-hosted from `src/fonts/`.
- SEO: per-page titles and descriptions, hreflang alternates, `sitemap.xml`, `robots.txt`, Organization and Event structured data.
- Accessibility: skip link, landmarks, visible focus, labelled form fields with inline errors, keyboard-friendly menu and photo viewer, reduced-motion support.

## Booth planner (event pages)

Upcoming events with `floorPlan: "hampton-dorval"` show a 3D hall and table picker above the vendor registration form, plus a bar at the top of the page to switch between the bookable events. Vendors pick a booth (one table $250, two tables $500, corner $300), see their quote, and **Reserve these tables** fills in the form and scrolls down to it. The tables and the quoted price are saved in Supabase (`booth_tables`, `quoted_price_cad`); the price is worked out on the server.

- Record a booking: add it to `bookings` in the event file, table number to vendor name, e.g. `bookings: { "23": "Henna by Sana", "24": "Henna by Sana" }`. Booked tables show the vendor's name; everything else shows as open.
- The table layout traced from the organizers' plan: `src/content/floor-plans/hampton-dorval.ts`. Corner pairs are in `corners`.
- Prices and booth types: `src/content/floor-plans/booth-types.ts`.
- Each event picks its hall layout with `floorPlan` (`hampton-dorval` for 6 Feb, `hampton-dorval-feb20` for 20 Feb) and the food stall room with `foodPlan: "hampton-food"`. Food tables (36 to 43) are $300 each and are booked in the same `bookings` list.
- To trace a new layout from a plan image, copy `hampton-dorval-feb20.ts`: positions are the image's pixels, measured with the helpers in `trace.ts`.
- Things in a room that aren't vendor tables go in `fixtures`: a counter, or `kind: "prayer"` for the prayer area (drawn as a green rug with its name).
- The poster in the event's arch is `cover`; crop it to 4:5 (portrait) so the title stays in view.
- The 3D view (three.js) only loads on event pages that have a planner. Browsers without WebGL get the 2D floor plan.
