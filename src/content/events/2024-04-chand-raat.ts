import type { DesiEvent, Photo } from "../types";

const dir = "/events/chand-raat-2024";
const photo = (file: string, en: string, fr: string): Photo => ({
  src: `${dir}/${file}`,
  alt: { en, fr },
  width: 1125,
  height: 2000,
});

const event: DesiEvent = {
  slug: "chand-raat-2024",
  type: "chandRaat",
  date: "2024-04-09",
  title: { en: "Chand Raat 2024", fr: "Chand Raat 2024" },
  summary: {
    en: "The night before Eid: fresh henna, festive outfits and Eid Mubarak photos with family and friends.",
    fr: "La veille de l’Aïd : henné frais, tenues festives et photos « Eid Mubarak » en famille et entre amis.",
  },
  cover: {
    src: `${dir}/henna-sisters.jpg`,
    alt: { en: "Two girls showing their henna in the Eid Mubarak photo frame", fr: "Deux filles montrent leur henné dans le cadre photo Eid Mubarak" },
  },
  photos: [
    photo("henna-sisters.jpg", "Two girls showing their fresh henna in the Eid Mubarak photo frame", "Deux filles montrent leur henné dans le cadre photo Eid Mubarak"),
    photo("eid-booth-1.jpg", "A mother and daughter in festive outfits at the Eid Mubarak photo booth", "Une mère et sa fille en tenue de fête au photomaton Eid Mubarak"),
    photo("henna-hands.jpg", "A young woman showing henna designs on both palms", "Une jeune femme montre les motifs de henné sur ses paumes"),
    photo("henna-little-one.jpg", "A little girl proudly showing her henna", "Une petite fille montre fièrement son henné"),
  ],
};

export default event;
