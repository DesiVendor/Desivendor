import type { Localized } from "@/i18n/config";

/**
 * All distances are in feet. The building's centre is (0, 0);
 * x runs left → right and z runs back → front, as on the printed plan.
 */

export type BoothTypeId = "single" | "double" | "corner" | "food" | "food-double";

/** Which room a booth type is sold in. */
export type BoothArea = "hall" | "food";

export type BoothType = {
  id: BoothTypeId;
  area: BoothArea;
  name: Localized;
  blurb: Localized;
  /** How many tables the vendor picks on the plan. */
  tables: number;
  /** Price per event, in Canadian dollars. */
  priceCad: number;
};

/** One table on the plan. Every table can be booked on its own. */
export type Table = {
  id: string;
  /** Centre of the table on the floor. */
  x: number;
  z: number;
  /** Table length and depth. */
  width: number;
  depth: number;
  /** Direction visitors approach from, in degrees: 0 = towards the front (+z), 90 = towards +x. */
  facing: 0 | 90 | 180 | 270;
};

/** Two tables set in an L, sold together as a corner booth. */
export type CornerBooth = {
  id: string;
  tables: [string, string];
};

export type Door = {
  x: number;
  z: number;
  width: number;
  /** "x": the door sits in a wall running left to right; "z": in a wall running back to front. */
  along: "x" | "z";
  kind: "entrance" | "door";
};

export type Rect = { x: number; z: number; width: number; depth: number };

/** Something in the room that is not a vendor table: a counter, or the prayer area. */
export type Fixture = Rect & { kind?: "counter" | "prayer" };

export type FloorPlan = {
  id: string;
  venue: string;
  room: Localized;
  width: number;
  depth: number;
  /** Wall segments [x1, z1, x2, z2], with gaps left for the doors. */
  walls: [number, number, number, number][];
  /** Walls between rooms are drawn lower so the camera can see over them. */
  innerWalls: [number, number, number, number][];
  doors: Door[];
  stage?: Rect;
  /** Fixed furniture that can't be booked (e.g. the welcome table). */
  fixtures: Fixture[];
  tables: Table[];
  corners: CornerBooth[];
  /** Where the Desi Vendors logo is painted on the floor. */
  logoSpot: { x: number; z: number; size: number };
};
