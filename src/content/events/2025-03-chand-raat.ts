import type { DesiEvent, Photo } from "../types";

const dir = "/events/chand-raat-2025";
const photo = (file: string, en: string, fr: string): Photo => ({
  src: `${dir}/${file}`,
  alt: { en, fr },
  width: 1200,
  height: 800,
});

const event: DesiEvent = {
  slug: "chand-raat-2025",
  type: "chandRaat",
  date: "2025-03-28",
  title: { en: "Chand Raat Bazaar 2025", fr: "Bazar Chand Raat 2025" },
  summary: {
    en: "A festive night before Eid with henna artists, jewellery, boutique fashion and last-minute shopping.",
    fr: "Une soirée festive avant l’Aïd avec artistes du henné, bijoux, mode de boutique et achats de dernière minute.",
  },
  vendors: ["hk-jewels", "heritage-boutique"],
  cover: {
    src: `${dir}/henna-artists.jpg`,
    alt: {
      en: "Two henna artists smiling at their table, cones in hand, with the bazaar behind them",
      fr: "Deux artistes du henné souriantes à leur table, cônes à la main, avec le bazar derrière elles",
    },
  },
  photos: [
    photo("bazaar-hall.jpg", "The bazaar hall under chandeliers, full of shoppers and vendor tables", "La salle du bazar sous les lustres, remplie de visiteurs et de tables d’exposants"),
    photo("henna-artists.jpg", "Two henna artists at their table holding henna cones", "Deux artistes du henné à leur table, cônes à la main"),
    photo("chai-cart.jpg", "Guests holding chai beside a flower-decked chai cart with copper urns", "Des invités tenant leur chai près d’un chariot fleuri aux urnes de cuivre"),
    photo("boutique-stall.jpg", "A vendor at her boutique stall with racks of embroidered suits", "Une exposante à son stand de boutique devant des portants d’ensembles brodés"),
    photo("jewellery-table.jpg", "Two vendors behind a table of necklaces and jhumka earrings", "Deux exposantes derrière une table de colliers et de boucles jhumka"),
    photo("eid-photo-frame.jpg", "A family posing in the Eid al-Fitr 2025 photo frame", "Une famille posant dans le cadre photo de l’Aïd al-Fitr 2025"),
    photo("gift-basket-stage.jpg", "A gift basket presented on stage during the evening", "Un panier-cadeau remis sur scène pendant la soirée"),
    photo("organizers-on-stage.jpg", "Organizers and prize winners together on stage with gift baskets", "Organisateurs et gagnants réunis sur scène avec leurs paniers-cadeaux"),
  ],
};

export default event;
