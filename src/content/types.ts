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
 * The image shown inside the arch on event cards, usually one of the
 * event's own photos. Covers are not shown in the gallery by themselves.
 */
export type Cover = {
  /** Path inside /public, e.g. "/events/eid-mela-2024/bazaar-floor.jpg" */
  src: string;
  alt: Localized;
  /** Optional photographer credit */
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
  /** A YouTube video from the event, shown on the event page. Use the id from the link. */
  video?: { youtubeId: string; title: string };
  /** Show this event in the vendor registration dropdown. Defaults to true for upcoming events. */
  registrationOpen?: boolean;
  /** Show the 3D booth planner for this venue on the event page. */
  floorPlan?: "hampton-dorval" | "hampton-dorval-feb20";
  /** The separate food stall room, if the venue has one. Shown in the planner next to the main hall. */
  foodPlan?: "hampton-food";
  /**
   * Tables already booked, in the main hall and the food stall room, by table number, with the vendor's name shown on the plan,
   * e.g. { "13": "TF Styles", "15": "Royal Virsa Edit", "16": "Royal Virsa Edit" }.
   * Any table not listed shows as available.
   */
  bookings?: Record<string, string>;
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
