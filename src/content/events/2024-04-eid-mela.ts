import type { DesiEvent, Photo } from "../types";

const dir = "/events/eid-mela-2024";
const photo = (file: string, en: string, fr: string): Photo => ({
  src: `${dir}/${file}`,
  alt: { en, fr },
  width: 1125,
  height: 2000,
});

const event: DesiEvent = {
  slug: "eid-mela-2024",
  type: "eidFitr",
  date: "2024-04-20",
  title: { en: "Eid Mela 2024", fr: "Mela de l’Aïd 2024" },
  summary: {
    en: "An Eid fair full of colour: jewellery and fashion stalls, beauty services, face painting and family fun.",
    fr: "Une foire de l’Aïd haute en couleur : bijoux et mode, soins de beauté, maquillage pour enfants et plaisir en famille.",
  },
  description: {
    en: [
      "Our Eid Mela brought shoppers and local businesses together to celebrate Eid ul-Fitr. Visitors browsed jewellery and clothing stalls, discovered local beauty services, and children enjoyed face painting and activities.",
    ],
    fr: [
      "Notre Mela de l’Aïd a réuni magasineurs et entreprises d’ici pour célébrer l’Aïd al-Fitr. Les visiteurs ont découvert des kiosques de bijoux et de vêtements et des soins de beauté locaux, et les enfants ont profité du maquillage et des activités.",
    ],
  },
  cover: {
    src: `${dir}/bazaar-floor.jpg`,
    alt: { en: "Vendors and shoppers at the Eid Mela", fr: "Exposants et visiteurs à la Mela de l’Aïd" },
  },
  photos: [
    photo("bazaar-floor.jpg", "Two women smiling beside a jewellery stall on the busy bazaar floor", "Deux femmes souriantes près d’un kiosque de bijoux dans le bazar animé"),
    photo("hk-jewels-stall.jpg", "HK Jewels table with earrings, bangles and necklaces on display", "Le kiosque HK Jewels avec boucles d’oreilles, bracelets et colliers"),
    photo("blissful-spa.jpg", "The owner of BlissFul Spa & Massage beside her services banner", "La propriétaire de BlissFul Spa & Massage près de sa bannière"),
    photo("face-painting.jpg", "A face painter decorating a little girl’s face", "Une maquilleuse décore le visage d’une petite fille"),
  ],
  vendors: ["hk-jewels", "blissful-spa"],
};

export default event;
