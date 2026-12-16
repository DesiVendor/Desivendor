import type { FloorPlan, Spot } from "./types";

/**
 * Conference Centre, Hampton Inn & Suites Montréal-Dorval.
 * About 2,640 sq ft (listed by Tourisme Montréal), modelled here as a 60 × 44 ft room.
 * The booth layout is illustrative: the team confirms final placement with each vendor.
 *
 * To change the layout, move or resize spots below (feet, centre of the room = 0,0).
 */

const backRow: Spot[] = [-16, 0, 16].map((x, i) => ({
  id: `A${i + 1}`,
  zone: "back",
  x,
  z: -18.5,
  width: 12,
  depth: 7,
  facing: 0,
}));

const leftWall: Spot[] = [-9, 0, 9].map((z, i) => ({
  id: `B${i + 1}`,
  zone: "left",
  x: -27,
  z,
  width: 8,
  depth: 6,
  facing: 90,
}));

const rightWall: Spot[] = [-9, 0, 9].map((z, i) => ({
  id: `D${i + 1}`,
  zone: "right",
  x: 27,
  z,
  width: 8,
  depth: 6,
  facing: 270,
}));

const islandBack: Spot[] = [-12.5, 0, 12.5].map((x, i) => ({
  id: `E${i + 1}`,
  zone: "islandBack",
  x,
  z: -5,
  width: 12,
  depth: 6,
  facing: 180,
}));

const islandFront: Spot[] = [-12.5, 0, 12.5].map((x, i) => ({
  id: `F${i + 1}`,
  zone: "islandFront",
  x,
  z: 1,
  width: 12,
  depth: 6,
  facing: 0,
}));

const corners: Spot[] = [
  { id: "C1", zone: "corner", x: -26, z: -18, width: 8, depth: 8, facing: 45, corner: true },
  { id: "C2", zone: "corner", x: 26, z: -18, width: 8, depth: 8, facing: 315, corner: true },
];

export const hamptonDorval: FloorPlan = {
  id: "hampton-dorval",
  venue: "Hampton Inn & Suites Montréal-Dorval",
  room: { en: "Conference Centre", fr: "Centre de conférences" },
  width: 60,
  depth: 44,
  entrance: { x: 0, width: 8 },
  spots: [...corners, ...backRow, ...leftWall, ...islandBack, ...islandFront, ...rightWall],
  zones: [
    { id: "food", kind: "food", label: { en: "Food & seating", fr: "Repas et places assises" }, x: -12, z: 14, width: 14, depth: 8 },
    { id: "kids", kind: "kids", label: { en: "Kids' corner", fr: "Coin des enfants" }, x: 12, z: 14, width: 14, depth: 8 },
    { id: "welcome", kind: "welcome", label: { en: "Welcome desk", fr: "Accueil" }, x: 0, z: 17.5, width: 6, depth: 2.5 },
  ],
};
