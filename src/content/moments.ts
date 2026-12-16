import type { Photo } from "./types";

/**
 * Photos from our events that aren't tied to one event page.
 * Shown on the home page and at the end of the gallery.
 */
const dir = "/moments";

export const moments: Photo[] = [
  {
    src: `${dir}/eid-al-fitr-2025-booth.jpg`,
    alt: {
      en: "A girl in a festive dress at the Eid al-Fitr 2025 with Desi Vendors photo frame",
      fr: "Une fille en robe de fête dans le cadre photo Eid al-Fitr 2025 avec Desi Vendors",
    },
    width: 1125,
    height: 2000,
  },
  {
    src: `${dir}/giveaway-winner.jpg`,
    alt: {
      en: "A giveaway winner receiving a gift bag at our bazaar",
      fr: "Une gagnante reçoit un sac-cadeau à notre bazar",
    },
    width: 1125,
    height: 2000,
  },
  {
    src: `${dir}/community-partners.jpg`,
    alt: {
      en: "Community partners smiling with a snowman mascot at their booth",
      fr: "Des partenaires communautaires souriants avec une mascotte bonhomme de neige à leur kiosque",
    },
    width: 1125,
    height: 2000,
  },
];
