import type { BoothType, BoothTypeId, Spot } from "./types";

export const boothTypes: BoothType[] = [
  {
    id: "half",
    name: { en: "Half table", fr: "Demi-table" },
    blurb: {
      en: "A 3 ft table. Good for henna, small crafts and trying us out.",
      fr: "Une table de 3 pi. Idéal pour le henné, l’artisanat et un premier essai.",
    },
    width: 5,
    depth: 5,
    tables: 0.5,
  },
  {
    id: "single",
    name: { en: "One table", fr: "Une table" },
    blurb: {
      en: "A 6 ft table with room for a banner behind you. Our most popular booth.",
      fr: "Une table de 6 pi avec de l’espace pour une bannière. Notre kiosque le plus populaire.",
    },
    width: 8,
    depth: 6,
    tables: 1,
  },
  {
    id: "double",
    name: { en: "Two tables", fr: "Deux tables" },
    blurb: {
      en: "Two 6 ft tables side by side for clothing racks, food or larger displays.",
      fr: "Deux tables de 6 pi côte à côte pour présentoirs de vêtements, nourriture ou grands étalages.",
    },
    width: 12,
    depth: 6,
    tables: 2,
  },
  {
    id: "corner",
    name: { en: "Corner booth", fr: "Kiosque de coin" },
    blurb: {
      en: "Two tables in an L, open on two sides. Only in the two back corners.",
      fr: "Deux tables en L, ouvert sur deux côtés. Seulement dans les deux coins du fond.",
    },
    width: 8,
    depth: 8,
    tables: 2,
    cornerOnly: true,
  },
  {
    id: "custom",
    name: { en: "Custom size", fr: "Taille sur mesure" },
    blurb: {
      en: "Enter the space you need and we’ll show which spots fit.",
      fr: "Indiquez l’espace dont vous avez besoin et nous vous montrerons les emplacements qui conviennent.",
    },
    width: 10,
    depth: 6,
    tables: 1,
  },
];

export const customLimits = { minWidth: 4, maxWidth: 16, minDepth: 4, maxDepth: 10 };

export function getBoothType(id: BoothTypeId): BoothType {
  return boothTypes.find((b) => b.id === id) ?? boothTypes[1];
}

/** Can a booth of this type and size go in this spot? */
export function fits(type: BoothTypeId, width: number, depth: number, spot: Spot): boolean {
  if (type === "corner") return Boolean(spot.corner);
  return width <= spot.width && depth <= spot.depth;
}

/** Number of 6 ft tables that fit a custom booth width (at least half a table). */
export function tablesForWidth(width: number): number {
  if (width < 6) return 0.5;
  return Math.max(1, Math.min(2, Math.floor((width - 1) / 6)));
}

export const ftToM = (ft: number) => Math.round(ft * 0.3048 * 10) / 10;
