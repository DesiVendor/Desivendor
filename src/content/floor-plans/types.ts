import type { Localized } from "@/i18n/config";

/** All distances are in feet. The hall's centre is (0, 0); x runs left→right, z runs back→front (entrance). */

export type BoothTypeId = "half" | "single" | "double" | "corner" | "custom";

export type BoothType = {
  id: BoothTypeId;
  name: Localized;
  blurb: Localized;
  /** Footprint, along the aisle (width) and from aisle to back wall (depth). */
  width: number;
  depth: number;
  /** Number of 6 ft tables shown in the 3D preview (a half table is 3 ft). */
  tables: number;
  /** Corner booths are open on two sides and only fit corner spots. */
  cornerOnly?: boolean;
};

export type Spot = {
  id: string;
  zone: "back" | "corner" | "left" | "right" | "islandBack" | "islandFront";
  /** Centre of the spot on the hall floor. */
  x: number;
  z: number;
  /** Space available: along the aisle, and front-to-back. */
  width: number;
  depth: number;
  /** Direction visitors approach from, in degrees: 0 = facing the entrance (+z), 90 = facing +x. */
  facing: 0 | 45 | 90 | 135 | 180 | 225 | 270 | 315;
  corner?: boolean;
};

export type Zone = {
  id: string;
  label: Localized;
  x: number;
  z: number;
  width: number;
  depth: number;
  kind: "food" | "kids" | "welcome" | "stage";
};

export type FloorPlan = {
  id: string;
  venue: string;
  room: Localized;
  width: number;
  depth: number;
  /** Entrance door on the front wall, centred at x. */
  entrance: { x: number; width: number };
  spots: Spot[];
  zones: Zone[];
};
