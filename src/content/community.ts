import type { Photo, Sponsor, Testimonial, Vendor } from "./types";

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
/** Vendor logos live in /public/vendors/<slug>.webp (480 x 480). */
const logo = (slug: string, name: string): Photo => ({
  src: `/vendors/${slug}.webp`,
  alt: { en: `${name} logo`, fr: `Logo de ${name}` },
  width: 480,
  height: 480,
});

export const vendors: Vendor[] = [
  // Logos from the "vendor logo" folder in Google Drive, A to Z.
  {
    slug: "amaken",
    name: "Amaken",
    category: { en: "Home décor and gifts", fr: "Décoration et cadeaux" },
    logo: logo("amaken", "Amaken"),
  },
  {
    slug: "arrahmah",
    name: "Arrahmah",
    category: { en: "Home décor and gifts", fr: "Décoration et cadeaux" },
    logo: logo("arrahmah", "Arrahmah"),
  },
  {
    slug: "ayras-pret",
    name: "Ayra’s Pret",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("ayras-pret", "Ayra’s Pret"),
  },
  {
    slug: "bee-modesty",
    name: "Bee Modesty",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    website: "https://www.beemodesty.com",
    logo: logo("bee-modesty", "Bee Modesty"),
  },
  {
    slug: "bshine-collection",
    name: "BShine Collection",
    category: { en: "Jewellery and accessories", fr: "Bijoux et accessoires" },
    logo: logo("bshine-collection", "BShine Collection"),
  },
  {
    slug: "cafe-maizon",
    name: "Cafe Maizón",
    category: { en: "Food and sweets", fr: "Cuisine et sucreries" },
    logo: logo("cafe-maizon", "Cafe Maizón"),
  },
  {
    slug: "chocofraise",
    name: "ChocoFraise",
    category: { en: "Food and sweets", fr: "Cuisine et sucreries" },
    logo: logo("chocofraise", "ChocoFraise"),
  },
  {
    slug: "classic-threads",
    name: "Classic Threads by A&G",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("classic-threads", "Classic Threads by A&G"),
  },
  {
    slug: "club-mousslimines",
    name: "Club Mousslimines",
    category: { en: "Kids and family", fr: "Enfants et famille" },
    logo: logo("club-mousslimines", "Club Mousslimines"),
  },
  {
    slug: "fa-elegance-fashion",
    name: "FA Élégance Fashion",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("fa-elegance-fashion", "FA Élégance Fashion"),
  },
  {
    slug: "fashion-by-arwa",
    name: "Fashion by Arwa",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("fashion-by-arwa", "Fashion by Arwa"),
  },
  {
    slug: "handi",
    name: "Handi",
    category: { en: "Food and sweets", fr: "Cuisine et sucreries" },
    logo: logo("handi", "Handi"),
  },
  {
    slug: "heritage-boutique",
    name: "Heritage Boutique",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("heritage-boutique", "Heritage Boutique"),
  },
  {
    slug: "iezaro",
    name: "Iezaro",
    category: { en: "Perfume and fragrance", fr: "Parfums" },
    logo: logo("iezaro", "Iezaro"),
  },
  {
    slug: "imagination-station",
    name: "Imagination Station",
    category: { en: "Kids and family", fr: "Enfants et famille" },
    logo: logo("imagination-station", "Imagination Station"),
  },
  {
    slug: "jewel-by-arwa",
    name: "Jewel by Arwa",
    category: { en: "Jewellery and accessories", fr: "Bijoux et accessoires" },
    logo: logo("jewel-by-arwa", "Jewel by Arwa"),
  },
  {
    slug: "jewellery-by-sam",
    name: "Jewellery by SAM",
    category: { en: "Jewellery and accessories", fr: "Bijoux et accessoires" },
    logo: logo("jewellery-by-sam", "Jewellery by SAM"),
  },
  {
    slug: "kk-food-and-sweets",
    name: "KK Food & Sweets",
    category: { en: "Food and sweets", fr: "Cuisine et sucreries" },
    logo: logo("kk-food-and-sweets", "KK Food & Sweets"),
  },
  {
    slug: "kreative-kids",
    name: "Kreative Kids Workshop",
    category: { en: "Kids and family", fr: "Enfants et famille" },
    logo: logo("kreative-kids", "Kreative Kids Workshop"),
  },
  {
    slug: "mirchi-mama",
    name: "Mirchi Mama",
    category: { en: "Food and sweets", fr: "Cuisine et sucreries" },
    instagram: "mirchimamamtl",
    logo: logo("mirchi-mama", "Mirchi Mama"),
  },
  {
    slug: "montreal-henna-tales",
    name: "Montreal Henna Tales",
    category: { en: "Henna and beauty", fr: "Henné et beauté" },
    logo: logo("montreal-henna-tales", "Montreal Henna Tales"),
  },
  {
    slug: "mtl-bamboo",
    name: "MTL Bamboo",
    category: { en: "Home décor and gifts", fr: "Décoration et cadeaux" },
    logo: logo("mtl-bamboo", "MTL Bamboo"),
  },
  {
    slug: "natura-touch",
    name: "Natura Touch",
    category: { en: "Henna and beauty", fr: "Henné et beauté" },
    logo: logo("natura-touch", "Natura Touch"),
  },
  {
    slug: "p-and-j-suits",
    name: "P&J Suits",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("p-and-j-suits", "P&J Suits"),
  },
  {
    slug: "punjab-attires",
    name: "Punjab Attires",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("punjab-attires", "Punjab Attires"),
  },
  {
    slug: "qamar-collection",
    name: "Qamar Collection",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("qamar-collection", "Qamar Collection"),
  },
  {
    slug: "rani-fashion-house",
    name: "Rani Fashion House",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("rani-fashion-house", "Rani Fashion House"),
  },
  {
    slug: "royal-tandoori-grill",
    name: "Royal Tandoori Grill",
    category: { en: "Food and sweets", fr: "Cuisine et sucreries" },
    logo: logo("royal-tandoori-grill", "Royal Tandoori Grill"),
  },
  {
    slug: "santokh-jewels",
    name: "Santhokh Jewels",
    category: { en: "Jewellery and accessories", fr: "Bijoux et accessoires" },
    logo: logo("santokh-jewels", "Santhokh Jewels"),
  },
  {
    slug: "sarah-khan-styles",
    name: "Sarah Khan Styles",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("sarah-khan-styles", "Sarah Khan Styles"),
  },
  {
    slug: "secret-garden-tv",
    name: "Secret Garden TV for Kids",
    category: { en: "Kids and family", fr: "Enfants et famille" },
    logo: logo("secret-garden-tv", "Secret Garden TV for Kids"),
  },
  {
    slug: "sherbon",
    name: "Sherbon",
    category: { en: "Food and sweets", fr: "Cuisine et sucreries" },
    logo: logo("sherbon", "Sherbon"),
  },
  {
    slug: "sj-boutique",
    name: "SJ Boutique",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("sj-boutique", "SJ Boutique"),
  },
  {
    slug: "so-yummy-gummy",
    name: "So Yummy Gummy",
    category: { en: "Food and sweets", fr: "Cuisine et sucreries" },
    logo: logo("so-yummy-gummy", "So Yummy Gummy"),
  },
  {
    slug: "somera",
    name: "Somerá",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("somera", "Somerá"),
  },
  {
    slug: "sotage",
    name: "Sotage",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("sotage", "Sotage"),
  },
  {
    slug: "spectra-perfumes",
    name: "Spectra Perfumes",
    category: { en: "Perfume and fragrance", fr: "Parfums" },
    website: "https://spectraperfumes.ca",
    logo: logo("spectra-perfumes", "Spectra Perfumes"),
  },
  {
    slug: "spinview",
    name: "Spinview",
    category: { en: "Photo and entertainment", fr: "Photo et divertissement" },
    logo: logo("spinview", "Spinview"),
  },
  {
    slug: "royal-virsa",
    name: "Studio Royal Virsa",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("royal-virsa", "Studio Royal Virsa"),
  },
  {
    slug: "taste-by-arwa",
    name: "Taste by Arwa",
    category: { en: "Food and sweets", fr: "Cuisine et sucreries" },
    logo: logo("taste-by-arwa", "Taste by Arwa"),
  },
  {
    slug: "versatile-clothing-boutique",
    name: "Versatile Clothing Boutique",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("versatile-clothing-boutique", "Versatile Clothing Boutique"),
  },
  {
    slug: "virsa-edit",
    name: "Virsa Edit",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("virsa-edit", "Virsa Edit"),
  },
  {
    slug: "zahrati-canada",
    name: "Zahrati Canada",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
    logo: logo("zahrati-canada", "Zahrati Canada"),
  },
  // Vendors seen in event photos, without a logo yet.
  {
    slug: "hk-jewels",
    name: "HK Jewels",
    category: { en: "Jewellery and accessories", fr: "Bijoux et accessoires" },
    description: { en: "Luxury jewellery.", fr: "Bijoux de luxe." },
  },
  {
    slug: "blissful-spa",
    name: "BlissFul Spa & Massage",
    category: { en: "Henna and beauty", fr: "Henné et beauté" },
    description: {
      en: "Facials, skin treatments and massages in Vaudreuil-Dorion.",
      fr: "Soins du visage, traitements de la peau et massages à Vaudreuil-Dorion.",
    },
  },
  {
    slug: "bebo-boutique",
    name: "Bebo Boutique",
    category: { en: "Clothing and fashion", fr: "Vêtements et mode" },
  },
];

/**
 * SPONSORS we have worked with. Put logo files (SVG or PNG on a transparent
 * background) in /public/sponsors/.
 *
 * Example:
 * { slug: "acme", name: "Acme Realty", logo: "/sponsors/acme.svg", website: "https://acme.ca" },
 */
export const sponsors: Sponsor[] = [
  { slug: "spinview", name: "SpinView: photo booth, 360 video booth and audio guestbook", logo: "/sponsors/spinview.jpg" },
  { slug: "canbec-accounting", name: "Canbec Accounting Services", logo: "/sponsors/canbec-accounting.jpg" },
  { slug: "handi", name: "Handi: Mehnat Kissan Di", logo: "/sponsors/handi.jpg" },
];

/** Every event shows these sponsors unless its file lists its own. */
export const sponsorSlugs = sponsors.map((s) => s.slug);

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
