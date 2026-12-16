import type { DesiEvent } from "../types";

const event: DesiEvent = {
  slug: "montreal-ramadan-bazaar-2027",
  type: "ramadan",
  title: {
    en: "Montreal Ramadan Bazaar (Pre-Ramadan Edition)",
    fr: "Bazar du Ramadan de Montréal (édition pré-Ramadan)",
  },
  summary: {
    en: "Get ready for Ramadan with a day of shopping, food, family fun and giveaways, with local desi vendors under one roof.",
    fr: "Préparez le Ramadan avec une journée de magasinage, de cuisine, d’activités familiales et de cadeaux, avec des exposants desi d’ici sous un même toit.",
  },
  description: {
    en: [
      "Our pre-Ramadan bazaar brings together local businesses selling everything you need before the holy month: clothing, décor, gifts, dates, sweets and homemade food.",
      "Celebrate women entrepreneurs, support home-based businesses and shop local. Every purchase supports a dream and strengthens our community.",
    ],
    fr: [
      "Notre bazar pré-Ramadan réunit des entreprises d’ici qui offrent tout ce qu’il faut avant le mois sacré : vêtements, décorations, cadeaux, dattes, sucreries et plats faits maison.",
      "Célébrez les entrepreneures, encouragez les entreprises à domicile et achetez local. Chaque achat soutient un rêve et renforce notre communauté.",
    ],
  },
  highlights: {
    en: [
      "Free entry, everyone is welcome",
      "Shopping, delicious food, family fun and giveaways",
      "New for 2027: vendors who confirm their stall by December 31, 2026 are featured in the Official Vendor Directory handed to visitors",
    ],
    fr: [
      "Entrée gratuite, tout le monde est le bienvenu",
      "Magasinage, bonne cuisine, activités familiales et cadeaux",
      "Nouveau en 2027 : les exposants qui confirment leur kiosque d’ici le 31 décembre 2026 figurent dans le répertoire officiel des exposants remis aux visiteurs",
    ],
  },
  date: "2027-02-06",
  startTime: "11:00",
  endTime: "19:00",
  freeEntry: true,
  venue: {
    name: "Hampton Inn & Suites Montréal-Dorval",
    address: "1900 Route Transcanadienne",
    city: "Dorval, QC H9P 2N4",
  },
  cover: {
    src: "/events/montreal-ramadan-bazaar-2027/poster-arch.jpg",
    alt: {
      en: "Poster: Pre-Ramadan Edition, Montreal Ramadan Bazaar, Saturday 6 February 2027 at Hampton Inn Dorval, free entry",
      fr: "Affiche : édition pré-Ramadan du Bazar du Ramadan de Montréal, samedi 6 février 2027 au Hampton Inn Dorval, entrée gratuite",
    },
  },
  registrationOpen: true,
  floorPlan: "hampton-dorval",
  foodPlan: "hampton-food",
  // Booked tables for 6 February, from the organizers' floor plan.
  // Booked vendors who also have a logo on the site, shown under "Vendors at this event"
  vendors: ["amaken", "handi", "kreative-kids", "santokh-jewels", "sj-boutique", "spectra-perfumes"],
  bookings: {
    // Food stall room
    "37": "Naaz KK Foods",
    "38": "Naaz KK Foods",
    "42": "Dil Se Baked",
    // Main hall and front room
    "1": "SG TV",
    "2": "Kreative Kids",
    "6": "Handi Madala",
    "6b": "Handi Madala",
    "7": "Henna stall",
    "9": "Perfume Spectra",
    "9b": "Perfume Spectra",
    A: "Alrehma",
    "10": "Raeesa",
    "10b": "Raeesa",
    "11": "Ayra Boutique",
    "12": "Najma",
    "13": "TF Styles",
    "14": "Soma Collection",
    "15": "Royal Virsa Edit",
    "16": "Royal Virsa Edit",
    "17": "Saba Noor Collection",
    "18": "Urwa Collection",
    "19": "Urwa Collection",
    "20": "Sarakhan",
    "21": "Santokh Jewels",
    "21b": "Santokh Jewels",
    "26": "SJ Boutique",
    "26b": "SJ Boutique",
    "31": "Versatile Jewelry",
    "32": "Versatile Jewelry",
    "34": "Amaken Islamic Decor",
    "35": "Amaken Islamic Decor",
  },
};

export default event;
