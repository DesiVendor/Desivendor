import type { DesiEvent } from "../types";

/**
 * PLACEHOLDERS — one entry per event type shown in the Desi Vendors Instagram highlights.
 * Their cover images are free stock photos from Unsplash, not photos of our events.
 * Replace each one with a real event file (copy 2027-02-montreal-ramadan-bazaar.ts),
 * adding the real name, date, venue, photos, vendors and sponsors, then delete it from here.
 */
const pastPlaceholders: DesiEvent[] = [
  {
    slug: "ramadan-bazaar",
    cover: {
      src: "https://images.unsplash.com/photo-1760537463598-fab17d33b5fd",
      alt: { en: "Crowded night market lit with lanterns", fr: "Marché de nuit animé éclairé de lanternes" },
      credit: "James Lo on Unsplash",
    },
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
    cover: {
      src: "https://images.unsplash.com/photo-1760786933035-32da5ebb881c",
      alt: { en: "Colourful bangles and jewellery at a market stall", fr: "Bracelets et bijoux colorés à un kiosque" },
      credit: "Zoshua Colah on Unsplash",
    },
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
    cover: {
      src: "https://images.unsplash.com/photo-1648288725055-5ba4063355b9",
      alt: { en: "A wooden bowl of dates on a table", fr: "Un bol de dattes en bois sur une table" },
      credit: "Masjid Pogung Dalangan on Unsplash",
    },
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
    cover: {
      src: "https://images.unsplash.com/photo-1742779620061-6ae5be66d61a",
      alt: { en: "Mosque silhouette against an orange sky", fr: "Silhouette d’une mosquée sur un ciel orangé" },
      credit: "Nader Ayman on Unsplash",
    },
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
    cover: {
      src: "https://images.unsplash.com/photo-1761780572107-3d0dee021b69",
      alt: { en: "Amusement park rides lit up at night", fr: "Manèges illuminés la nuit" },
      credit: "Vitalii Onyshchuk on Unsplash",
    },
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
    cover: {
      src: "https://images.unsplash.com/photo-1771580824771-631850c7b609",
      alt: { en: "Boxes of homemade cookies on a wooden table", fr: "Boîtes de biscuits maison sur une table en bois" },
      credit: "Bayu Syaits on Unsplash",
    },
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
