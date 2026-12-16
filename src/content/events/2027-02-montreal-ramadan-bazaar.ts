import type { DesiEvent } from "../types";

const event: DesiEvent = {
  slug: "montreal-ramadan-bazaar-2027",
  type: "ramadan",
  title: {
    en: "Montreal Ramadan Bazaar (Pre-Ramadan Edition)",
    fr: "Bazar du Ramadan de Montréal (édition pré-Ramadan)",
  },
  summary: {
    en: "Get ready for Ramadan with a day of shopping, food and family time, with local desi vendors under one roof.",
    fr: "Préparez le Ramadan avec une journée de magasinage, de cuisine et de famille, avec des exposants desi d’ici sous un même toit.",
  },
  description: {
    en: [
      "Our pre-Ramadan bazaar brings together local businesses selling everything you need before the holy month: clothing, décor, gifts, dates, sweets and homemade food.",
      "Behind every small business there is a story. Come meet the people behind them, shop local and celebrate the season with the community.",
    ],
    fr: [
      "Notre bazar pré-Ramadan réunit des entreprises d’ici qui offrent tout ce qu’il faut avant le mois sacré : vêtements, décorations, cadeaux, dattes, sucreries et plats faits maison.",
      "Derrière chaque petite entreprise, il y a une histoire. Venez rencontrer les gens qui les font vivre, achetez local et célébrez la saison avec la communauté.",
    ],
  },
  date: "2027-02-06",
  // startTime: "11:00",  // add once confirmed
  // endTime: "19:00",
  venue: {
    name: "Hampton Inn & Suites Montréal-Dorval",
    address: "1900 Route Transcanadienne",
    city: "Dorval, QC H9P 2N4",
  },
  registrationOpen: true,
};

export default event;
