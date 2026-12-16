import type { DesiEvent } from "../types";

/**
 * PLACEHOLDERS — one entry per event type shown in the Desi Vendors Instagram highlights.
 * Replace each one with a real event file (copy 2027-02-montreal-ramadan-bazaar.ts),
 * adding the real name, date, venue, photos, vendors and sponsors, then delete it from here.
 */
const pastPlaceholders: DesiEvent[] = [
  {
    slug: "ramadan-bazaar",
    type: "ramadan",
    status: "past",
    title: { en: "Ramadan Bazaar", fr: "Bazar du Ramadan" },
    summary: {
      en: "A community market for the holy month, with clothing, décor, gifts and iftar treats from local vendors.",
      fr: "Un marché communautaire pour le mois sacré, avec vêtements, décorations, cadeaux et douceurs pour l’iftar.",
    },
  },
  {
    slug: "chand-raat-mela",
    type: "chandRaat",
    status: "past",
    title: { en: "Chand Raat Night", fr: "Soirée Chand Raat" },
    summary: {
      en: "The night before Eid with bangles, henna, sweets and last-minute outfits.",
      fr: "La veille de l’Aïd avec bracelets, henné, sucreries et tenues de dernière minute.",
    },
  },
  {
    slug: "eid-ul-fitr-celebration",
    type: "eidFitr",
    status: "past",
    title: { en: "Eid ul-Fitr Celebration", fr: "Fête de l’Aïd al-Fitr" },
    summary: {
      en: "Food, shopping and family activities to celebrate the end of Ramadan together.",
      fr: "Cuisine, magasinage et activités familiales pour célébrer ensemble la fin du Ramadan.",
    },
  },
  {
    slug: "eid-ul-adha-event",
    type: "eidAdha",
    status: "past",
    title: { en: "Eid ul-Adha Event", fr: "Événement de l’Aïd al-Adha" },
    summary: {
      en: "A festive community gathering and market for Eid ul-Adha.",
      fr: "Un rassemblement communautaire et un marché festifs pour l’Aïd al-Adha.",
    },
  },
  {
    slug: "family-funfair",
    type: "funfair",
    status: "past",
    title: { en: "Family Funfair", fr: "Fête foraine familiale" },
    summary: {
      en: "Games, rides and food stalls for children and families.",
      fr: "Jeux, manèges et kiosques de nourriture pour les enfants et les familles.",
    },
  },
  {
    slug: "community-fundraiser",
    type: "fundraising",
    status: "past",
    title: { en: "Community Fundraiser", fr: "Collecte de fonds communautaire" },
    summary: {
      en: "An event where vendors and visitors came together to support a community cause.",
      fr: "Un événement où exposants et visiteurs se sont réunis pour soutenir une cause communautaire.",
    },
  },
];

export default pastPlaceholders;
