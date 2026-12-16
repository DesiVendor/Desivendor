import type { Sponsor, Testimonial, Vendor } from "./types";

/**
 * VENDORS who have taken part in our events.
 * Add logos to /public/vendors/ and list each vendor's slug on the events they attended.
 *
 * Example:
 * {
 *   slug: "saba-sweets",
 *   name: "Saba Sweets",
 *   category: { en: "Sweets and baked goods", fr: "Sucreries et pâtisseries" },
 *   description: { en: "Homemade mithai and cakes.", fr: "Mithai et gâteaux faits maison." },
 *   instagram: "sabasweets",
 * },
 */
export const vendors: Vendor[] = [];

/**
 * SPONSORS we have worked with. Put logo files (SVG or PNG on a transparent
 * background) in /public/sponsors/.
 *
 * Example:
 * { slug: "acme", name: "Acme Realty", logo: "/sponsors/acme.svg", website: "https://acme.ca" },
 */
export const sponsors: Sponsor[] = [];

/**
 * TESTIMONIALS — real quotes only, with the person's permission.
 *
 * Example:
 * {
 *   quote: { en: "…", fr: "…" },
 *   name: "Ayesha K.",
 *   role: "vendor",
 *   detail: "Ayesha's Henna",
 * },
 */
export const testimonials: Testimonial[] = [];

export function getVendors(slugs?: string[]) {
  return slugs ? vendors.filter((v) => slugs.includes(v.slug)) : vendors;
}

export function getSponsors(slugs?: string[]) {
  return slugs ? sponsors.filter((s) => slugs.includes(s.slug)) : sponsors;
}
