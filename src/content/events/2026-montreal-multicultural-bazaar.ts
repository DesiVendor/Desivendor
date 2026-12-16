import type { DesiEvent } from "../types";

const event: DesiEvent = {
  slug: "montreal-multicultural-bazaar-2026",
  type: "celebration",
  status: "past",
  // date: "2026-10-??",  // add the exact date
  title: {
    en: "Montreal Multicultural Bazaar 2026",
    fr: "Bazar multiculturel de Montréal 2026",
  },
  summary: {
    en: "Amazing vendors, many cultures, happy faces and wonderful memories, all under one roof.",
    fr: "D’excellents exposants, de nombreuses cultures, des visages heureux et de beaux souvenirs, sous un même toit.",
  },
  description: {
    en: [
      "Our Montreal Multicultural Bazaar brought vendors, visitors and supporters from many communities together to shop, connect and celebrate.",
      "A huge thank you to all our vendors, visitors and supporters for making it a success.",
    ],
    fr: [
      "Notre Bazar multiculturel de Montréal a réuni exposants, visiteurs et partenaires de nombreuses communautés pour magasiner, échanger et célébrer.",
      "Un immense merci à nos exposants, visiteurs et partenaires d’en avoir fait un succès.",
    ],
  },
  cover: {
    src: "https://images.unsplash.com/photo-1769634306787-7f2fff1cca7d",
    alt: { en: "Visitors browsing colourful market stalls", fr: "Visiteurs devant des kiosques colorés" },
    credit: "Harshit Katiyar on Unsplash",
  },
};

export default event;
