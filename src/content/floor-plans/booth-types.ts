import type { BoothType, BoothTypeId, CornerBooth, FloorPlan } from "./types";

export const boothTypes: BoothType[] = [
  {
    id: "single",
    area: "hall",
    name: { en: "One table", fr: "Une table" },
    blurb: {
      en: "One table for your products, with space behind it for you and a banner.",
      fr: "Une table pour vos produits, avec de l’espace derrière pour vous et une bannière.",
    },
    tables: 1,
    priceCad: 250,
  },
  {
    id: "double",
    area: "hall",
    name: { en: "Two tables", fr: "Deux tables" },
    blurb: {
      en: "Two tables for clothing racks, food or larger displays. Pick two that sit side by side.",
      fr: "Deux tables pour présentoirs de vêtements, nourriture ou grands étalages. Choisissez-en deux côte à côte.",
    },
    tables: 2,
    priceCad: 500,
  },
  {
    id: "corner",
    area: "hall",
    name: { en: "Corner booth", fr: "Kiosque de coin" },
    blurb: {
      en: "Two tables set in an L, open on two sides.",
      fr: "Deux tables en L, ouvert sur deux côtés.",
    },
    tables: 2,
    priceCad: 300,
  },
  {
    id: "food",
    area: "food",
    name: { en: "Food stall", fr: "Kiosque de nourriture" },
    blurb: {
      en: "One table in the food stall room, for hot food, snacks and desserts.",
      fr: "Une table dans la salle des kiosques de nourriture, pour plats chauds, collations et desserts.",
    },
    tables: 1,
    priceCad: 300,
  },
  {
    id: "food-double",
    area: "food",
    name: { en: "Two food tables", fr: "Deux tables de nourriture" },
    blurb: {
      en: "Two tables side by side in the food stall room, at $300 each.",
      fr: "Deux tables côte à côte dans la salle des kiosques de nourriture, à 300 $ chacune.",
    },
    tables: 2,
    priceCad: 600,
  },
];

export const priceFor = (type: BoothTypeId) => boothTypes.find((b) => b.id === type)?.priceCad ?? 0;

export function getBoothType(id: BoothTypeId): BoothType {
  return boothTypes.find((b) => b.id === id) ?? boothTypes[0];
}

/** The corner booth a table belongs to, if any. */
export function cornerOf(plan: FloorPlan, tableId: string): CornerBooth | undefined {
  return plan.corners.find((c) => c.tables.includes(tableId));
}

/** Tables that can be picked on their own (corner tables are only sold as a pair). */
export function isCornerTable(plan: FloorPlan, tableId: string) {
  return Boolean(cornerOf(plan, tableId));
}

export const ftToM = (ft: number) => Math.round(ft * 0.3048 * 10) / 10;

/** "$250", "250 $" */
export function formatCad(amount: number, locale: "en" | "fr") {
  return new Intl.NumberFormat(locale === "fr" ? "fr-CA" : "en-CA", {
    style: "currency",
    currency: "CAD",
    maximumFractionDigits: 0,
  }).format(amount);
}
