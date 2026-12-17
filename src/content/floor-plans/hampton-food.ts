import type { FloorPlan } from "./types";
import { tracer } from "./trace";

/**
 * The food stall room at Hampton Inn & Suites Montréal-Dorval, the same for
 * 6 and 20 February 2027. Traced from the organizers' plan (1366 × 948 px);
 * a 6 ft table measures about 183 px.
 *
 * Table numbers carry on from the main hall (36 to 43). The plan shows two
 * tables marked 40; the lower one is 40b here.
 */
const LEFT = 78;
const t = tracer({ left: LEFT, right: 1243, top: 111, bottom: 844, pxPerFt: 30.5 });

export const hamptonFood: FloorPlan = {
  id: "hampton-food",
  venue: "Hampton Inn & Suites Montréal-Dorval",
  room: { en: "food stall room", fr: "salle des kiosques de nourriture" },
  width: t.width,
  depth: t.depth,
  walls: [...t.hWall(111, []), ...t.hWall(844, []), ...t.vWall(LEFT, [[506, 732]]), ...t.vWall(1243, [])],
  innerWalls: [],
  doors: [t.leftEntrance(506, 732)],
  // The serving counter along the front wall, and the prayer area in the corner
  fixtures: [
    { ...t.rect(573, 800, 891, 840), kind: "counter" },
    { ...t.rect(1097, 642, 1214, 795), kind: "prayer" },
  ],
  tables: [
    t.table("36", [136, 220, 225, 392], 90),
    t.table("37", [407, 174, 590, 244], 0),
    t.table("38", [600, 174, 783, 244], 0),
    t.table("39", [881, 166, 1064, 236], 0),
    t.table("40", [1032, 295, 1102, 447], 270),
    t.table("40b", [1035, 456, 1103, 602], 270),
    t.table("43", [311, 681, 493, 741], 180),
    t.table("42", [581, 680, 763, 732], 180),
    t.table("41", [826, 680, 1001, 741], 180),
  ],
  corners: [],
  logoSpot: { x: t.fx(660), z: t.fz(470), size: 7 },
};
