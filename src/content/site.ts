/**
 * Organization details used across the site (header, footer, contact page, SEO).
 * Update these in one place.
 */
export const site = {
  name: "Desi Vendors",
  /** Set NEXT_PUBLIC_SITE_URL in Vercel once the domain is connected. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://desivendors.vercel.app",
  email: "desivendor@gmail.com",
  phone: "450-455-6466",
  phoneHref: "tel:+14504556466",
  /** WhatsApp chat link for the same number */
  whatsapp: "https://wa.me/14504556466",
  city: "Vaudreuil-Dorion",
  region: "QC",
  country: "CA",
  foundedYear: 2022,
  operator: "CanWay Traders",
  social: {
    instagram: "https://www.instagram.com/desivendors",
    instagramHandle: "@desivendors",
    facebookGroup: "https://www.facebook.com/groups/desivendors/",
  },
  /** The highlight video on the home and vendors pages (YouTube id from the link). */
  highlightVideo: {
    youtubeId: "rcw0LBLzH6w",
    title: "Montreal Ramadan Bazaar 2025 Vendor highlights",
  },
  /** Community numbers shown on the home page. Update them now and then. */
  stats: {
    instagramFollowers: 1900,
    facebookMembers: 1300,
  },
};
