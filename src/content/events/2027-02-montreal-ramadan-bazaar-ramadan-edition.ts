import type { DesiEvent } from "../types";

const event: DesiEvent = {
  slug: "montreal-ramadan-bazaar-2027-ramadan-edition",
  type: "ramadan",
  title: {
    en: "Montreal Ramadan Bazaar (Ramadan Edition)",
    fr: "Bazar du Ramadan de Montréal (édition Ramadan)",
  },
  summary: {
    en: "Our second Ramadan bazaar of 2027: local businesses, delicious food and family entertainment during the holy month.",
    fr: "Notre deuxième bazar du Ramadan de 2027 : entreprises d’ici, bonne cuisine et divertissement familial pendant le mois sacré.",
  },
  description: {
    en: [
      "More than a bazaar, a community experience. Shop unique products from local entrepreneurs, enjoy delicious food and bring the whole family.",
    ],
    fr: [
      "Plus qu’un bazar, une expérience communautaire. Découvrez des produits uniques d’entrepreneurs d’ici, savourez de bons plats et venez en famille.",
    ],
  },
  date: "2027-02-20",
  // startTime / endTime: add once announced
  freeEntry: true,
  venue: {
    name: "Hampton Inn & Suites Montréal-Dorval",
    address: "1900 Route Transcanadienne",
    city: "Dorval, QC H9P 2N4",
  },
  cover: {
    src: "/events/montreal-ramadan-bazaar-2027-ramadan-edition/poster-arch.jpg",
    alt: {
      en: "Poster: Ramadan Edition, Montreal Ramadan Bazaar, Saturday 20 February 2027, calling all vendors",
      fr: "Affiche : édition Ramadan du Bazar du Ramadan de Montréal, samedi 20 février 2027, appel aux exposants",
    },
  },
  registrationOpen: true,
  // Same rooms as 6 February, with the table layout from the organizers' 20 February plan.
  floorPlan: "hampton-dorval-feb20",
  foodPlan: "hampton-food",
  // Booked vendors who also have a logo on the site, shown under "Vendors at this event"
  vendors: ["qamar-collection", "santokh-jewels", "somera", "versatile-clothing-boutique", "virsa-edit"],
  bookings: {
    // Main hall
    "13": "Sarakhan",
    "12": "Virsa Edit",
    "11": "Versatile Boutique",
    "10": "Versatile Boutique",
    "14": "Z & R Riwaj",
    "15": "Ayra Boutique",
    "16": "Our Dream",
    "17": "Apna Culture",
    "18": "Najma",
    "19": "Najma",
    "26": "Santokh Jewels",
    "26b": "Santokh Jewels",
    "20": "Somera Collection",
    "31": "Raeesa",
    "32": "Raeesa",
    "33": "Qamar Collection",
    "34": "SJ Jewels",
    "35": "SJ Jewels",
    // Front room
    A: "Alrehma",
    "1": "SG TV",
    "4": "Chateau Sugar Floss",
    "7": "Henna stall",
    // Food stall room (tables 36 to 43): no food vendors signed up yet. Add them here as they come in.
  },
};

export default event;
