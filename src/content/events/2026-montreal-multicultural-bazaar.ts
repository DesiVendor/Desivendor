import type { DesiEvent, Photo } from "../types";

const dir = "/events/montreal-multicultural-bazaar-2026";
const photo = (file: string, width: number, height: number, en: string, fr: string): Photo => ({
  src: `${dir}/${file}`,
  alt: { en, fr },
  width,
  height,
});

const event: DesiEvent = {
  slug: "montreal-multicultural-bazaar-2026",
  type: "celebration",
  date: "2026-10-31",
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
      "Our Montreal Multicultural Festive Bazaar brought vendors, visitors and supporters from many communities together to shop, connect and celebrate, with live music, dancing and gifts on stage.",
      "A huge thank you to all our vendors, visitors and supporters for making it a success.",
    ],
    fr: [
      "Notre Bazar festif multiculturel de Montréal a réuni exposants, visiteurs et partenaires de nombreuses communautés pour magasiner, échanger et célébrer, avec musique, danse et cadeaux sur scène.",
      "Un immense merci à nos exposants, visiteurs et partenaires d’en avoir fait un succès.",
    ],
  },
  cover: {
    src: `${dir}/festive-bazaar-sign.jpg`,
    alt: {
      en: "Two women point to the Montreal Multicultural Festive Bazaar sign",
      fr: "Deux femmes montrent l’affiche du Bazar festif multiculturel de Montréal",
    },
  },
  photos: [
    photo("festive-bazaar-sign.jpg", 1200, 1600, "Two women point to the Montreal Multicultural Festive Bazaar sign", "Deux femmes montrent l’affiche du Bazar festif multiculturel de Montréal"),
    photo("performers-group.jpg", 1200, 900, "Performers, vendors and organizers together on the stage", "Artistes, exposants et organisateurs réunis sur la scène"),
    photo("bangles-stall.jpg", 1200, 1600, "Shoppers browse bangles and jewellery at table 31", "Des visiteuses regardent des bracelets et bijoux à la table 31"),
    photo("stage-dancing.jpg", 1200, 1600, "Visitors dance in front of the stage while a singer performs", "Des visiteurs dansent devant la scène pendant qu’un chanteur se produit"),
    photo("mk-medispa.jpg", 1200, 1600, "The owner of MK Médispa at her skincare table", "La propriétaire de MK Médispa à sa table de soins de la peau"),
    photo("three-women-backdrop.jpg", 1200, 1600, "Three women in embroidered outfits at the festive backdrop", "Trois femmes en tenues brodées devant le décor festif"),
    photo("kids-books-stall.jpg", 1200, 1600, "A table of Islamic children’s books, posters and gifts", "Une table de livres islamiques pour enfants, d’affiches et de cadeaux"),
    photo("saffron-stall.jpg", 1080, 1440, "A vendor shows a box of saffron to a smiling visitor", "Un exposant montre une boîte de safran à une visiteuse souriante"),
    photo("calligraphy-stall.jpg", 1200, 1600, "Arabic calligraphy plaques, mugs and gifts on display", "Plaques de calligraphie arabe, tasses et cadeaux en vente"),
    photo("vendors-group.jpg", 1200, 900, "Vendors and organizers smiling in front of the festive backdrop", "Exposants et organisatrices souriants devant le décor festif"),
    photo("festive-backdrop-traditional-dress.jpg", 1200, 1600, "Two women in festive dress in front of the Montreal Multicultural Festive Bazaar backdrop", "Deux femmes en tenue de fête devant le décor du Bazar festif multiculturel de Montréal"),
    photo("dj-booth.jpg", 1200, 1600, "The DJ smiling behind his decks", "Le DJ souriant derrière ses platines"),
    photo("visitors-backdrop.jpg", 1200, 1600, "Two visitors smiling in front of the festive backdrop", "Deux visiteuses souriantes devant le décor festif"),
    photo("gift-winner.jpg", 1200, 1279, "A guest receives a gift bag from the host on stage", "Un invité reçoit un sac-cadeau de l’animatrice sur scène"),
    photo("friends-selfie.jpg", 1080, 1440, "Two friends take a selfie on the busy bazaar floor", "Deux amies prennent un égoportrait dans le bazar animé"),
  ],
};

export default event;
