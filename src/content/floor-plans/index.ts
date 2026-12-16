import { hamptonDorval } from "./hampton-dorval";
import { hamptonDorvalFeb20 } from "./hampton-dorval-feb20";
import { hamptonFood } from "./hampton-food";
import type { FloorPlan } from "./types";

export const floorPlans = {
  "hampton-dorval": hamptonDorval,
  "hampton-dorval-feb20": hamptonDorvalFeb20,
  "hampton-food": hamptonFood,
} satisfies Record<string, FloorPlan>;

export type FloorPlanId = keyof typeof floorPlans;
