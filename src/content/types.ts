import type { Localized } from "@/i18n/config";

export type EventType =
  | "ramadan"
  | "eidFitr"
  | "eidAdha"
  | "chandRaat"
  | "funfair"
  | "fundraising"
  | "celebration"
  | "collab";

export type Photo = {
  /** Path inside /public, e.g. "/events/ramadan-bazaar-2027/01.jpg" */
  src: string;
  alt: Localized;
  width: number;
  height: number;
};

/**
 * A decorative cover image for event cards. Can be a stock photo
 * (e.g. from Unsplash) until real photos from the event are available.
 * Unlike `photos`, covers are never shown in the gallery.
 */
export type Cover = {
  /** Path inside /public, or an https://images.unsplash.com/... URL */
  src: string;
  alt: Localized;
  /** Photographer credit, e.g. "James Lo on Unsplash" */
  credit?: string;
};

export type Venue = {
  name: string;
  address?: string;
  city: string;
};

export type DesiEvent = {
  /** Used in the URL: /en/events/<slug> */
  slug: string;
  type: EventType;
  title: Localized;
  summary: Localized;
  /** Longer description, one string per paragraph. */
  description?: Localized<string[]>;
  /** ISO date "YYYY-MM-DD". Leave out if you don't have it yet. */
  date?: string;
  endDate?: string;
  /** 24h "HH:MM" */
  startTime?: string;
  endTime?: string;
  venue?: Venue;
  /** Event poster, shown on the event page (portrait works best). */
  poster?: Photo;
  /** Image shown inside the arch on event cards. Falls back to the poster, then the first photo. */
  cover?: Cover;
  /** Shows "Free entry" on the event page. */
  freeEntry?: boolean;
  highlights?: Localized<string[]>;
  /** Slugs from src/content/vendors.ts */
  vendors?: string[];
  /** Slugs from src/content/sponsors.ts */
  sponsors?: string[];
  photos?: Photo[];
  /** Show this event in the vendor registration dropdown. Defaults to true for upcoming events. */
  registrationOpen?: boolean;
  /** Force an event into "past" (useful when the date is unknown). */
  status?: "upcoming" | "past";
};

export type Vendor = {
  slug: string;
  name: string;
  category: Localized;
  description?: Localized;
  logo?: Photo;
  website?: string;
  instagram?: string;
};

export type Sponsor = {
  slug: string;
  name: string;
  /** Path inside /public, e.g. "/sponsors/acme.svg" */
  logo?: string;
  website?: string;
};

export type Testimonial = {
  quote: Localized;
  name: string;
  role: "visitor" | "vendor" | "sponsor";
  /** Business name, or the event they attended. */
  detail?: string;
};
