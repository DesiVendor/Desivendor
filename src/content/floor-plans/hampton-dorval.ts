import type { Door, FloorPlan, Rect, Table } from "./types";

/**
 * Hampton Inn & Suites Montréal-Dorval, as laid out for the 6 February 2027 bazaar.
 *
 * Traced from the organizers' floor plan image (1440 × 1311 px). Positions are
 * kept in the image's pixels so the layout is easy to update from a new plan:
 * a 6 ft table measures about 115 px, so 19 px ≈ 1 ft.
 *
 * Two rooms: the main hall (tables 10 to 35, the stage) and the front room
 * (entrance, tables 1 to 9). The rooms connect through three doors.
 */

const PX_PER_FT = 19;
const LEFT = 82;
const RIGHT = 1352;
const TOP = 250;
const BOTTOM = 1128;
const DIVIDER = 845;
const CX = (LEFT + RIGHT) / 2;
const CY = (TOP + BOTTOM) / 2;

const ft = (px: number) => Math.round((px / PX_PER_FT) * 100) / 100;
const fx = (px: number) => ft(px - CX);
const fz = (px: number) => ft(px - CY);

function rect(x1: number, y1: number, x2: number, y2: number): Rect {
  return { x: fx((x1 + x2) / 2), z: fz((y1 + y2) / 2), width: ft(x2 - x1), depth: ft(y2 - y1) };
}

/** A table traced as a pixel box. Vertical boxes are tables facing left or right. */
function table(id: string, box: [number, number, number, number], facing: Table["facing"]): Table {
  const r = rect(...box);
  const sideways = facing === 90 || facing === 270;
  return { id, x: r.x, z: r.z, width: sideways ? r.depth : r.width, depth: sideways ? r.width : r.depth, facing };
}

/** A wall along y = constant (left to right), with gaps for doors. */
function hWall(y: number, gaps: [number, number][]): [number, number, number, number][] {
  const out: [number, number, number, number][] = [];
  let from = LEFT;
  for (const [a, b] of gaps) {
    out.push([fx(from), fz(y), fx(a), fz(y)]);
    from = b;
  }
  out.push([fx(from), fz(y), fx(RIGHT), fz(y)]);
  return out;
}

function door(px1: number, px2: number, y: number, kind: Door["kind"] = "door"): Door {
  return { x: fx((px1 + px2) / 2), z: fz(y), width: ft(px2 - px1), along: "x", kind };
}

const tables: Table[] = [
  // Main hall, back wall
  table("12", [121, 290, 177, 396], 90),
  table("13", [246, 290, 354, 333], 0),
  table("14", [428, 293, 543, 335], 0),
  table("15", [622, 294, 731, 331], 0),
  table("16", [731, 294, 850, 331], 0),
  table("17", [934, 291, 1067, 334], 0),
  table("18", [1131, 269, 1260, 323], 0),
  table("19", [1262, 308, 1325, 445], 270),
  // Main hall, left wall
  table("11", [114, 443, 170, 550], 90),
  table("10", [120, 595, 160, 677], 90),
  table("10b", [120, 677, 160, 772], 90),
  // Main hall, centre
  table("25", [398, 437, 515, 482], 180),
  table("24", [561, 435, 670, 483], 180),
  table("23", [755, 433, 848, 473], 180),
  table("22", [908, 431, 1004, 472], 180),
  table("26", [285, 488, 324, 566], 90),
  table("26b", [285, 566, 324, 638], 90),
  table("21", [1041, 476, 1091, 552], 270),
  table("21b", [1043, 556, 1089, 629], 270),
  table("27", [384, 633, 516, 677], 0),
  table("28", [567, 632, 682, 675], 0),
  table("29", [759, 630, 869, 675], 0),
  table("30", [909, 632, 1021, 675], 0),
  // Main hall, right wall
  table("20", [1265, 667, 1325, 813], 270),
  // Main hall, front row by the doors
  table("31", [375, 762, 494, 806], 180),
  table("32", [494, 762, 623, 806], 180),
  table("33", [692, 762, 814, 806], 180),
  table("34", [858, 760, 974, 805], 180),
  table("35", [974, 760, 1089, 805], 180),
  // Front room
  table("A", [110, 860, 208, 897], 0),
  table("9", [351, 862, 388, 942], 90),
  table("9b", [410, 924, 571, 956], 0),
  table("8", [617, 920, 742, 956], 0),
  table("8b", [742, 920, 854, 956], 0),
  table("7", [909, 855, 956, 963], 270),
  table("6", [1110, 933, 1160, 1115], 270),
  table("6b", [1160, 907, 1350, 952], 0),
  table("1", [149, 1069, 256, 1108], 180),
  table("2", [325, 1068, 443, 1110], 180),
  table("3", [498, 1068, 617, 1110], 180),
  table("4", [695, 1062, 819, 1108], 180),
  table("5", [905, 1058, 1047, 1107], 180),
];

export const hamptonDorval: FloorPlan = {
  id: "hampton-dorval",
  venue: "Hampton Inn & Suites Montréal-Dorval",
  room: { en: "main hall and front room", fr: "grande salle et salle d’entrée" },
  width: ft(RIGHT - LEFT),
  depth: ft(BOTTOM - TOP),
  walls: [
    ...hWall(TOP, [[395, 478], [985, 1073]]),
    ...hWall(BOTTOM, []),
    [fx(LEFT), fz(TOP), fx(LEFT), fz(914)],
    [fx(LEFT), fz(1030), fx(LEFT), fz(BOTTOM)],
    [fx(RIGHT), fz(TOP), fx(RIGHT), fz(BOTTOM)],
  ],
  innerWalls: hWall(DIVIDER, [[222, 338], [657, 808], [1112, 1247]]),
  doors: [
    door(395, 478, TOP),
    door(985, 1073, TOP),
    door(222, 338, DIVIDER),
    door(657, 808, DIVIDER),
    door(1112, 1247, DIVIDER),
    { x: fx(LEFT), z: fz((914 + 1030) / 2), width: ft(1030 - 914), along: "z", kind: "entrance" },
  ],
  stage: rect(1262, 476, 1328, 632),
  fixtures: [rect(690, 858, 795, 878)],
  tables,
  corners: [
    { id: "18", tables: ["18", "19"] },
    { id: "6", tables: ["6", "6b"] },
    { id: "9", tables: ["9", "9b"] },
  ],
  logoSpot: { x: fx(700), z: fz(560), size: 11 },
};
