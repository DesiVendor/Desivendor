import type { FloorPlan } from "./types";
import { tracer } from "./trace";

/**
 * Hampton Inn & Suites Montréal-Dorval, as laid out for the 20 February 2027 bazaar.
 *
 * Traced from the organizers' "20 February Event" plan (1395 × 1153 px). Same rooms
 * as 6 February, but the back row and left wall are numbered differently and
 * table 6 stands alone along the front wall (no corner booth there).
 */
const LEFT = 82;
const TOP = 105;
const DIVIDER = 700;
const t = tracer({ left: LEFT, right: 1345, top: TOP, bottom: 982, pxPerFt: 18.9 });

export const hamptonDorvalFeb20: FloorPlan = {
  id: "hampton-dorval-feb20",
  venue: "Hampton Inn & Suites Montréal-Dorval",
  room: { en: "main hall and front room", fr: "grande salle et salle d’entrée" },
  width: t.width,
  depth: t.depth,
  walls: [
    ...t.hWall(TOP, [[399, 480], [990, 1077]]),
    ...t.hWall(982, []),
    ...t.vWall(LEFT, [[771, 882]]),
    ...t.vWall(1345, []),
  ],
  innerWalls: t.hWall(DIVIDER, [[224, 335], [661, 805], [1115, 1245]]),
  doors: [
    t.door(399, 480, TOP),
    t.door(990, 1077, TOP),
    t.door(224, 335, DIVIDER),
    t.door(661, 805, DIVIDER),
    t.door(1115, 1245, DIVIDER),
    t.leftEntrance(771, 882),
  ],
  stage: t.rect(1266, 334, 1324, 458),
  fixtures: [t.rect(693, 715, 790, 731)],
  tables: [
    // Main hall, back wall
    t.table("13", [122, 153, 153, 259], 90),
    t.table("14", [262, 152, 416, 200], 0),
    t.table("15", [479, 151, 640, 199], 0),
    t.table("16", [725, 152, 904, 203], 0),
    t.table("17", [967, 155, 1116, 205], 0),
    t.table("18", [1160, 139, 1282, 186], 0),
    t.table("19", [1265, 161, 1322, 297], 270),
    // Main hall, left wall
    t.table("12", [120, 307, 161, 401], 90),
    t.table("11", [124, 462, 153, 539], 90),
    t.table("10", [124, 546, 154, 643], 90),
    // Main hall, centre
    t.table("25", [400, 294, 511, 334], 180),
    t.table("24", [564, 292, 667, 335], 180),
    t.table("23", [758, 290, 845, 324], 180),
    t.table("22", [911, 288, 1001, 324], 180),
    t.table("26", [288, 345, 321, 416], 90),
    t.table("26b", [288, 430, 325, 497], 90),
    t.table("21", [1043, 333, 1089, 404], 270),
    t.table("21b", [1046, 413, 1086, 481], 270),
    t.table("27", [387, 490, 513, 529], 0),
    t.table("28", [571, 489, 679, 526], 0),
    t.table("29", [762, 487, 866, 526], 0),
    t.table("30", [913, 489, 1018, 527], 0),
    // Main hall, right wall
    t.table("20", [1267, 524, 1322, 666], 270),
    // Main hall, front row by the doors
    t.table("31", [381, 622, 506, 659], 180),
    t.table("32", [514, 621, 617, 660], 180),
    t.table("33", [698, 621, 824, 663], 180),
    t.table("34", [899, 616, 985, 657], 180),
    t.table("35", [994, 616, 1089, 657], 180),
    // Front room
    t.table("A", [112, 716, 205, 748], 0),
    t.table("9", [354, 720, 385, 793], 90),
    t.table("9b", [413, 781, 569, 808], 0),
    t.table("8", [620, 777, 739, 808], 0),
    t.table("8b", [746, 778, 851, 808], 0),
    t.table("7", [912, 711, 953, 815], 270),
    t.table("1", [152, 925, 254, 960], 180),
    t.table("2", [328, 923, 440, 961], 180),
    t.table("3", [501, 925, 614, 961], 180),
    t.table("4", [699, 918, 816, 960], 180),
    t.table("5", [908, 916, 1044, 959], 180),
    t.table("6", [1155, 925, 1315, 964], 180),
  ],
  corners: [
    { id: "18", tables: ["18", "19"] },
    { id: "9", tables: ["9", "9b"] },
  ],
  logoSpot: { x: t.fx(700), z: t.fz(410), size: 11 },
};
