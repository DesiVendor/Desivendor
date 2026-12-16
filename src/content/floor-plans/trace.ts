import type { Door, Rect, Table } from "./types";

/**
 * Helpers to trace a floor plan from an image of the organizers' plan.
 * Positions are given in the image's pixels; the frame says where the outer
 * walls are and how many pixels make one foot. The room's centre is (0, 0).
 */
export type Frame = { left: number; right: number; top: number; bottom: number; pxPerFt: number };

export function tracer(f: Frame) {
  const cx = (f.left + f.right) / 2;
  const cy = (f.top + f.bottom) / 2;
  const ft = (px: number) => Math.round((px / f.pxPerFt) * 100) / 100;
  const fx = (px: number) => ft(px - cx);
  const fz = (px: number) => ft(px - cy);

  const rect = (x1: number, y1: number, x2: number, y2: number): Rect => ({
    x: fx((x1 + x2) / 2),
    z: fz((y1 + y2) / 2),
    width: ft(x2 - x1),
    depth: ft(y2 - y1),
  });

  /** A table traced as a pixel box. Vertical boxes are tables facing left or right. */
  const table = (id: string, box: [number, number, number, number], facing: Table["facing"]): Table => {
    const r = rect(...box);
    const sideways = facing === 90 || facing === 270;
    return { id, x: r.x, z: r.z, width: sideways ? r.depth : r.width, depth: sideways ? r.width : r.depth, facing };
  };

  /** A wall along y = constant (left to right), with gaps for doors. */
  const hWall = (y: number, gaps: [number, number][]): [number, number, number, number][] => {
    const out: [number, number, number, number][] = [];
    let from = f.left;
    for (const [a, b] of gaps) {
      out.push([fx(from), fz(y), fx(a), fz(y)]);
      from = b;
    }
    out.push([fx(from), fz(y), fx(f.right), fz(y)]);
    return out;
  };

  /** A wall along x = constant (back to front), with gaps for doors. */
  const vWall = (x: number, gaps: [number, number][]): [number, number, number, number][] => {
    const out: [number, number, number, number][] = [];
    let from = f.top;
    for (const [a, b] of gaps) {
      out.push([fx(x), fz(from), fx(x), fz(a)]);
      from = b;
    }
    out.push([fx(x), fz(from), fx(x), fz(f.bottom)]);
    return out;
  };

  const door = (px1: number, px2: number, y: number, kind: Door["kind"] = "door"): Door => ({
    x: fx((px1 + px2) / 2),
    z: fz(y),
    width: ft(px2 - px1),
    along: "x",
    kind,
  });

  /** An entrance in the left wall, between two y positions. */
  const leftEntrance = (y1: number, y2: number): Door => ({
    x: fx(f.left),
    z: fz((y1 + y2) / 2),
    width: ft(y2 - y1),
    along: "z",
    kind: "entrance",
  });

  return {
    ft,
    fx,
    fz,
    rect,
    table,
    hWall,
    vWall,
    door,
    leftEntrance,
    width: ft(f.right - f.left),
    depth: ft(f.bottom - f.top),
  };
}
