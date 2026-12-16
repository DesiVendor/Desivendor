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
  registrationOpen: true,
  floorPlan: "hampton-dorval",
  // Same hall and table layout as 6 February. Add booked tables here as they come in.
  bookings: {},
};

export default event;
