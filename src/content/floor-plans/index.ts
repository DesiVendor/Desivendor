import { hamptonDorval } from "./hampton-dorval";
import type { FloorPlan } from "./types";

export const floorPlans: Record<"hampton-dorval", FloorPlan> = {
  "hampton-dorval": hamptonDorval,
};
