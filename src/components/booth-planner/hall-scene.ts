/**
 * 3D view of the event rooms, built with three.js.
 * Loaded on demand (dynamic import) so it never weighs down other pages.
 * Units are feet; each room's centre is (0, 0).
 *
 * One renderer serves every room of the venue. Each room is built the first
 * time it is shown and kept, so switching between the main hall and the food
 * stall room is a short fade, not a rebuild. Textures, materials and shapes are
 * shared, and the scene is only drawn again when something changes.
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { Fixture, FloorPlan, Table } from "@/content/floor-plans/types";

export type SceneState = {
  /** Tables the visitor has picked. */
  selected: Set<string>;
  /** Tables the visitor can pick for the chosen booth type. */
  pickable: Set<string>;
  /** Booked tables and the vendor on each. */
  bookings: Record<string, string>;
};

export type SceneLabels = {
  entrance: string;
  door: string;
  stage: string;
  prayer: string;
  available: string;
  yourBooth: string;
  eventTitle: string;
  tagline: string;
};

export type HallScene = {
  /** Show a room. The first call shows it at once; later calls fade between rooms. */
  setPlan(plan: FloorPlan): void;
  update(state: SceneState): void;
  focus(tableIds: string[]): void;
  resetView(): void;
  dispose(): void;
};

/** Brand colours, matching the site's tokens. */
const C = {
  floor: 0xd9d3c7,
  wall: 0xf4f1ec,
  navy: 0x16224a,
  marigold: 0xe3a21a,
  marigoldSoft: 0xf6dfa4,
  rani: 0xb5175a,
  cloth: 0xfbfbfd,
  chair: 0x3a3f55,
  leg: 0x9a9fb2,
  door: 0xc9b48a,
  tileOff: 0xc8ccd8,
};
const CSS = {
  navy: "#16224a",
  marigold: "#e3a21a",
  marigoldSoft: "#f6dfa4",
  marigoldText: "#8a5a00",
  sky: "#5fa8d3",
  paper: "#fbfbfd",
  rani: "#b5175a",
  prayer: "#2f6b4f",
  prayerSoft: "#d6e7da",
};

const WALL_H = 10;
const INNER_WALL_H = 3.2;
const TABLE_H = 2.5;
const FADE_MS = 180;

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Fit a line of text into a width by shrinking the font. */
function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, font: (size: number) => string, start: number) {
  let size = start;
  ctx.font = font(size);
  while (ctx.measureText(text).width > maxWidth && size > 10) {
    size -= 2;
    ctx.font = font(size);
  }
  return size;
}

/** The Desi Vendors mark: a navy disc, a marigold ring and a sky-blue crescent. */
function drawMark(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.fillStyle = CSS.navy;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = CSS.marigold;
  ctx.lineWidth = r * 0.07;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.88, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = CSS.sky;
  ctx.beginPath();
  ctx.arc(cx - r * 0.05, cy + r * 0.04, r * 0.56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CSS.navy;
  ctx.beginPath();
  ctx.arc(cx + r * 0.2, cy - r * 0.14, r * 0.48, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = CSS.marigold;
  ctx.beginPath();
  ctx.arc(cx + r * 0.3, cy - r * 0.32, r * 0.06, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Shared resources. Every texture, material and shape is made once and reused
 * by all rooms and tables, then freed together when the view closes.
 */
function makeKit() {
  const textures = new Map<string, THREE.CanvasTexture>();
  const materials = new Map<string, THREE.Material>();
  const geometries = new Map<string, THREE.BufferGeometry>();
  const r2 = (n: number) => Math.round(n * 100) / 100;

  const kit = {
    texture(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
      let tex = textures.get(key);
      if (!tex) {
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        draw(canvas.getContext("2d")!);
        tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        textures.set(key, tex);
      }
      return tex;
    },
    solid(color: number, roughness = 0.85) {
      const key = `s:${color}:${roughness}`;
      let m = materials.get(key);
      if (!m) materials.set(key, (m = new THREE.MeshStandardMaterial({ color, roughness })));
      return m;
    },
    image(tex: THREE.Texture, transparent: boolean) {
      const key = `i:${tex.id}:${transparent}`;
      let m = materials.get(key);
      if (!m) materials.set(key, (m = new THREE.MeshBasicMaterial({ map: tex, transparent, depthWrite: !transparent })));
      return m;
    },
    boxGeo(w: number, h: number, d: number) {
      const key = `b:${r2(w)}:${r2(h)}:${r2(d)}`;
      let g = geometries.get(key);
      if (!g) geometries.set(key, (g = new THREE.BoxGeometry(w, h, d)));
      return g;
    },
    planeGeo(w: number, h: number) {
      const key = `p:${r2(w)}:${r2(h)}`;
      let g = geometries.get(key);
      if (!g) geometries.set(key, (g = new THREE.PlaneGeometry(w, h)));
      return g;
    },
    dispose() {
      textures.forEach((t) => t.dispose());
      materials.forEach((m) => m.dispose());
      geometries.forEach((g) => g.dispose());
    },
  };

  return {
    ...kit,
    box(w: number, h: number, d: number, color: number, shadow = true) {
      const mesh = new THREE.Mesh(kit.boxGeo(w, h, d), kit.solid(color));
      mesh.castShadow = shadow;
      mesh.receiveShadow = shadow;
      return mesh;
    },
    plane(w: number, h: number, tex: THREE.Texture, transparent = false) {
      return new THREE.Mesh(kit.planeGeo(w, h), kit.image(tex, transparent));
    },
    /** Text lying flat on the floor. One texture per text and colour, shared. */
    floorText(text: string, w: number, h: number, color: string, weight = 700) {
      const tex = kit.texture(`ft:${text}:${color}:${weight}`, 512, 128, (ctx) => {
        ctx.fillStyle = color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        fitText(ctx, text, 490, (s) => `${weight} ${s}px system-ui, sans-serif`, 72);
        ctx.fillText(text, 256, 64);
      });
      const m = new THREE.Mesh(kit.planeGeo(w, h), kit.image(tex, true));
      m.rotation.x = -Math.PI / 2;
      return m;
    },
  };
}
type Kit = ReturnType<typeof makeKit>;

/** A clothed table. Local front faces +z. */
function clothedTable(kit: Kit, t: Table, cloth: number, runner: number | null, products: boolean, seed: number) {
  const g = new THREE.Group();
  const top = kit.box(t.width, TABLE_H, t.depth, cloth);
  top.position.y = TABLE_H / 2;
  g.add(top);
  if (runner !== null) {
    const r = kit.box(t.width + 0.02, TABLE_H * 0.5, 0.05, runner, false);
    r.position.set(0, TABLE_H * 0.62, t.depth / 2 + 0.01);
    g.add(r);
  }
  if (products) {
    const palette = [C.rani, C.navy, C.marigold, 0x2f6b4f, 0x7a4fb5, 0xd65f2a];
    const n = Math.max(2, Math.round(t.width * 0.8));
    for (let i = 0; i < n; i++) {
      const c = palette[(seed + i) % palette.length];
      const tall = (seed + i) % 3 === 0;
      const item = tall ? kit.box(0.4, 0.9, 0.4, c) : kit.box(0.6, 0.35, 0.45, c);
      item.position.set(-t.width / 2 + 0.45 + ((t.width - 0.9) * (i + 0.5)) / n, TABLE_H + (tall ? 0.45 : 0.18), ((i % 2) - 0.5) * 0.6);
      g.add(item);
    }
  }
  return g;
}

/** A pull-up banner behind the table with the vendor's name: about 2.8 by 6 ft. */
function vendorSign(kit: Kit, name: string, width: number) {
  const g = new THREE.Group();
  const w = Math.min(width, 4);
  const tex = kit.texture(`vendor:${name}`, 512, 768, (ctx) => {
    ctx.fillStyle = CSS.navy;
    ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = CSS.marigold;
    ctx.fillRect(0, 0, 512, 18);
    ctx.fillRect(0, 750, 512, 18);
    drawMark(ctx, 256, 170, 92);
    ctx.fillStyle = CSS.marigoldSoft;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const lines: string[] = [];
    let line = "";
    ctx.font = "700 76px Georgia, serif";
    for (const word of name.split(" ")) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 440 && line) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    lines.push(line);
    const size = lines.length > 2 ? 60 : 76;
    ctx.font = `700 ${size}px Georgia, serif`;
    lines.slice(0, 3).forEach((l, i) => ctx.fillText(l, 256, 400 + (i - (lines.length - 1) / 2) * (size * 1.15)));
  });
  const banner = kit.plane(w, w * 1.5, tex);
  banner.position.y = (w * 1.5) / 2 + 0.3;
  const back = kit.box(w, w * 1.5, 0.08, C.leg);
  back.position.set(0, banner.position.y, -0.05);
  const foot = kit.box(w * 0.7, 0.25, 0.8, C.leg);
  foot.position.y = 0.12;
  g.add(back, banner, foot);
  return g;
}

function chair(kit: Kit) {
  const g = new THREE.Group();
  const seat = kit.box(1.4, 0.15, 1.4, C.chair);
  seat.position.y = 1.5;
  const back = kit.box(1.4, 1.5, 0.15, C.chair);
  back.position.set(0, 2.3, -0.65);
  g.add(seat, back);
  return g;
}

/** A prayer rug area: green, with a marigold border and its name. */
function prayerArea(kit: Kit, f: Fixture, label: string) {
  // Draw along the long side, so the name reads large
  const tall = f.depth > f.width;
  const W = 512;
  const H = Math.max(128, Math.round(W * (tall ? f.width / f.depth : f.depth / f.width)));
  const tex = kit.texture(`prayer:${label}:${H}`, W, H, (ctx) => {
    ctx.fillStyle = CSS.prayerSoft;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = CSS.prayer;
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, W - 18, H - 18);
    ctx.strokeStyle = CSS.marigold;
    ctx.lineWidth = 6;
    ctx.strokeRect(30, 30, W - 60, H - 60);
    ctx.fillStyle = CSS.prayer;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    fitText(ctx, label, W - 110, (s) => `700 ${s}px system-ui, sans-serif`, 64);
    ctx.fillText(label, W / 2, H / 2);
  });
  const rug = kit.plane(tall ? f.depth : f.width, tall ? f.width : f.depth, tex);
  rug.rotation.x = -Math.PI / 2;
  if (tall) rug.rotation.z = Math.PI / 2;
  rug.position.set(f.x, 0.05, f.z);
  return rug;
}

/** Turn for floor text on a table, so it reads the right way up from the front of the room. */
function upright(t: Table) {
  const a = THREE.MathUtils.degToRad(t.facing);
  // Text across a sideways table runs along the table; only flip what would read upside down
  return Math.cos(a) < -0.5 ? Math.PI : 0;
}

type TableObj = { table: Table; group: THREE.Group; tileMat: THREE.MeshStandardMaterial; dressing: THREE.Group | null; key: string };
type Room = {
  plan: FloorPlan;
  group: THREE.Group;
  objs: Map<string, TableObj>;
  hits: THREE.Mesh[];
  home: { pos: THREE.Vector3; target: THREE.Vector3 };
  shadow: { half: number };
  own: { dispose(): void }[];
};

/** Build one room: walls, doors, branding, fixtures and the tables (undressed). */
function buildRoom(kit: Kit, plan: FloorPlan, labels: SceneLabels): Room {
  const group = new THREE.Group();
  const own: { dispose(): void }[] = [];
  const W = plan.width;
  const D = plan.depth;

  const floor = new THREE.Mesh(kit.planeGeo(W, D), kit.solid(C.floor, 1));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Walls: the back and side walls stand tall, the front wall and the wall between the rooms stay low.
  const wallMat = kit.solid(C.wall, 0.95);
  const addWall = ([x1, z1, x2, z2]: [number, number, number, number], height: number) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.1) return;
    const m = new THREE.Mesh(kit.boxGeo(len, height, 0.5), wallMat);
    m.position.set((x1 + x2) / 2, height / 2, (z1 + z2) / 2);
    m.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    m.receiveShadow = true;
    group.add(m);
  };
  const frontZ = D / 2;
  const isFront = (w: [number, number, number, number]) => Math.abs(w[1] - frontZ) < 0.3 && Math.abs(w[3] - frontZ) < 0.3;
  for (const w of plan.walls) addWall(w, isFront(w) ? 1.2 : WALL_H);
  for (const w of plan.innerWalls) addWall(w, INNER_WALL_H);

  // Doors: a threshold, and at the entrance a label and a Desi Vendors welcome sign
  for (const d of plan.doors) {
    const mat = new THREE.Mesh(
      kit.planeGeo(d.along === "x" ? d.width : 2, d.along === "x" ? 2 : d.width),
      kit.solid(d.kind === "entrance" ? C.marigold : C.door, 1),
    );
    mat.rotation.x = -Math.PI / 2;
    mat.position.set(d.x + (d.along === "z" ? 1 : 0), 0.03, d.z);
    group.add(mat);
    if (d.kind === "entrance") {
      const lbl = kit.floorText(labels.entrance, 9, 2.2, CSS.navy);
      lbl.rotation.z = Math.PI / 2;
      lbl.position.set(d.x + 3.2, 0.05, d.z);
      group.add(lbl);
      const archTex = kit.texture("arch", 1024, 256, (ctx) => {
        ctx.fillStyle = CSS.navy;
        ctx.fillRect(0, 0, 1024, 256);
        drawMark(ctx, 128, 128, 92);
        ctx.fillStyle = CSS.marigoldSoft;
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        fitText(ctx, "Desi Vendors", 760, (s) => `700 ${s}px Georgia, serif`, 110);
        ctx.fillText("Desi Vendors", 250, 128);
      });
      const sign = kit.plane(d.width + 2, (d.width + 2) / 4, archTex);
      sign.rotation.y = Math.PI / 2;
      sign.position.set(d.x + 0.35, 8.6, d.z);
      group.add(sign);
    }
  }

  // Back wall banner with the event title
  {
    const tex = kit.texture(`banner:${labels.eventTitle}`, 2048, 384, (ctx) => {
      ctx.fillStyle = CSS.navy;
      ctx.fillRect(0, 0, 2048, 384);
      ctx.fillStyle = CSS.marigold;
      ctx.fillRect(0, 0, 2048, 14);
      ctx.fillRect(0, 370, 2048, 14);
      drawMark(ctx, 230, 192, 140);
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = CSS.paper;
      fitText(ctx, labels.eventTitle, 1600, (s) => `700 ${s}px Georgia, serif`, 120);
      ctx.fillText(labels.eventTitle, 420, 200);
      ctx.fillStyle = CSS.marigoldSoft;
      ctx.font = "600 64px system-ui, sans-serif";
      ctx.fillText(`Desi Vendors. ${labels.tagline}`, 420, 300);
    });
    const bw = Math.min(30, W * 0.75);
    const banner = kit.plane(bw, bw * (384 / 2048), tex);
    banner.position.set(0, 7.4, -D / 2 + 0.3);
    group.add(banner);
  }

  // Stage, with a rani pink backdrop and the brand on it
  if (plan.stage) {
    const s = plan.stage;
    const deck = kit.box(s.width, 1.2, s.depth, C.rani);
    deck.position.set(s.x, 0.6, s.z);
    group.add(deck);
    const tex = kit.texture("stage", 1024, 512, (ctx) => {
      ctx.fillStyle = CSS.rani;
      ctx.fillRect(0, 0, 1024, 512);
      drawMark(ctx, 512, 190, 130);
      ctx.fillStyle = CSS.paper;
      ctx.textAlign = "center";
      ctx.font = "700 96px Georgia, serif";
      ctx.fillText("Desi Vendors", 512, 420);
    });
    const backdrop = kit.plane(s.depth, s.depth / 2, tex);
    backdrop.rotation.y = -Math.PI / 2;
    backdrop.position.set(W / 2 - 0.3, 1.2 + s.depth / 4 + 0.6, s.z);
    group.add(backdrop);
    const lbl = kit.floorText(labels.stage, 6, 1.5, CSS.rani);
    lbl.rotation.z = Math.PI / 2;
    lbl.position.set(s.x - s.width / 2 - 1.2, 0.05, s.z);
    group.add(lbl);
  }

  // The logo painted on the floor
  {
    const L = plan.logoSpot;
    const tex = kit.texture("floor-logo", 1024, 1024, (ctx) => {
      ctx.globalAlpha = 0.9;
      drawMark(ctx, 512, 420, 300);
      ctx.fillStyle = CSS.navy;
      ctx.textAlign = "center";
      ctx.font = "700 120px Georgia, serif";
      ctx.fillText("Desi Vendors", 512, 880);
    });
    // Swap in the official badge once it loads; the drawn mark stands in until then.
    const badge = new Image();
    badge.onload = () => {
      const canvas = tex.image as HTMLCanvasElement;
      const ctx = canvas.getContext("2d")!;
      ctx.clearRect(0, 0, 1024, 1024);
      ctx.globalAlpha = 0.92;
      ctx.save();
      ctx.beginPath();
      ctx.arc(512, 512, 480, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(badge, 32, 32, 960, 960);
      ctx.restore();
      tex.needsUpdate = true;
    };
    badge.src = "/brand/logo-512.png";
    const decal = kit.plane(L.size, L.size, tex, true);
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(L.x, 0.04, L.z);
    group.add(decal);
  }

  for (const f of plan.fixtures) {
    if (f.kind === "prayer") {
      group.add(prayerArea(kit, f, labels.prayer));
    } else {
      const t = kit.box(f.width, TABLE_H, f.depth, C.marigoldSoft);
      t.position.set(f.x, TABLE_H / 2, f.z);
      group.add(t);
    }
  }

  // Tables: a floor tile shows each table's state; an invisible box is what the pointer hits.
  const objs = new Map<string, TableObj>();
  const hits: THREE.Mesh[] = [];
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  own.push(hitMat);
  for (const t of plan.tables) {
    const g = new THREE.Group();
    g.position.set(t.x, 0, t.z);
    g.rotation.y = THREE.MathUtils.degToRad(t.facing);
    const tileMat = new THREE.MeshStandardMaterial({ color: C.floor, roughness: 1, transparent: true, opacity: 0 });
    own.push(tileMat);
    const tile = new THREE.Mesh(kit.boxGeo(t.width + 0.8, 0.06, t.depth + 2.6), tileMat);
    tile.position.set(0, 0.03, -0.9);
    tile.receiveShadow = true;
    const hit = new THREE.Mesh(kit.boxGeo(t.width + 0.8, 3.2, t.depth + 2.6), hitMat);
    hit.position.set(0, 1.6, -0.9);
    hit.userData.tableId = t.id;
    hits.push(hit);
    const num = kit.floorText(t.id, 2.6, 0.65, CSS.navy, 800);
    num.position.set(0, 0.08, t.depth / 2 + 0.6);
    num.rotation.z = upright(t);
    g.add(tile, hit, num);
    group.add(g);
    objs.set(t.id, { table: t, group: g, tileMat, dressing: null, key: "" });
  }

  // Camera distance scales with the room, so a small room fills the view as well as the main hall.
  const zoom = Math.max(W / 66.8, (D * 1.45) / 66.8, 0.45);
  return {
    plan,
    group,
    objs,
    hits,
    home: { pos: new THREE.Vector3(0, 66 * zoom, 66 * zoom), target: new THREE.Vector3(0, 0, 2 * zoom) },
    shadow: { half: Math.max(W, D) / 2 + 4 },
    own,
  };
}

/** Free floor behind a table (towards its back) before the nearest wall, in feet. */
function spaceBehind(plan: FloorPlan, t: Table) {
  const a = THREE.MathUtils.degToRad(t.facing);
  const bx = -Math.round(Math.sin(a));
  const bz = -Math.round(Math.cos(a));
  const ox = t.x + (bx * t.depth) / 2;
  const oz = t.z + (bz * t.depth) / 2;
  let best = 99;
  for (const [x1, z1, x2, z2] of [...plan.walls, ...plan.innerWalls]) {
    if (bz !== 0 && Math.abs(z1 - z2) < 0.01) {
      const d = (z1 - oz) * bz;
      const within = ox >= Math.min(x1, x2) - t.width / 2 && ox <= Math.max(x1, x2) + t.width / 2;
      if (d > 0 && within) best = Math.min(best, d);
    }
    if (bx !== 0 && Math.abs(x1 - x2) < 0.01) {
      const d = (x1 - ox) * bx;
      const within = oz >= Math.min(z1, z2) - t.width / 2 && oz <= Math.max(z1, z2) + t.width / 2;
      if (d > 0 && within) best = Math.min(best, d);
    }
  }
  return best;
}

export function createHallScene(
  container: HTMLElement,
  labels: SceneLabels,
  handlers: { onPick(id: string): void; onHover(id: string | null): void },
): HallScene {
  const kit = makeKit();
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  Object.assign(renderer.domElement.style, {
    display: "block",
    width: "100%",
    height: "100%",
    touchAction: "none",
    cursor: "grab",
    transition: `opacity ${FADE_MS}ms ease`,
  });
  container.appendChild(renderer.domElement);
  const el = renderer.domElement;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeef0f6);

  const camera = new THREE.PerspectiveCamera(38, 1, 1, 600);
  const controls = new OrbitControls(camera, el);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = THREE.MathUtils.degToRad(78);
  controls.minDistance = 8;
  controls.maxDistance = 140;
  controls.screenSpacePanning = false;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa0b8, 1.7));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.5);
  sun.position.set(24, 50, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  // Draw only when something changed
  let dirty = true;
  const invalidate = () => {
    dirty = true;
  };
  const refreshShadows = () => {
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  };
  controls.addEventListener("change", invalidate);

  const rooms = new Map<string, Room>();
  let room: Room | null = null;
  let state: SceneState | null = null;
  let hoverId: string | null = null;
  let swapTimer: ReturnType<typeof setTimeout> | null = null;

  /** Dress each table for its state: booked (vendor sign), selected or open. */
  function dress(r: Room, s: SceneState) {
    r.plan.tables.forEach((t, i) => {
      const o = r.objs.get(t.id)!;
      const vendor = s.bookings[t.id];
      const selected = s.selected.has(t.id);
      const key = vendor ? `b:${vendor}` : selected ? "s" : "a";
      if (o.dressing && o.key === key) return;
      if (o.dressing) o.group.remove(o.dressing);
      const d = new THREE.Group();
      const room = spaceBehind(r.plan, t);
      const behind = -t.depth / 2 - Math.max(0.3, Math.min(1.8, room - 0.45));
      if (vendor) {
        d.add(clothedTable(kit, t, C.navy, C.marigold, true, i));
        // One sign per vendor: on the first of their tables
        if (r.plan.tables.find((x) => s.bookings[x.id] === vendor)?.id === t.id) {
          const sign = vendorSign(kit, vendor, t.width);
          sign.position.z = behind;
          d.add(sign);
        }
        if (room > 1.6) {
          const c = chair(kit);
          c.position.z = -t.depth / 2 - Math.min(0.9, room / 2 - 0.2);
          d.add(c);
        }
      } else if (selected) {
        d.add(clothedTable(kit, t, C.cloth, C.marigold, false, i));
        const tex = kit.texture(`yours:${labels.yourBooth}`, 512, 768, (ctx) => {
          ctx.fillStyle = CSS.marigold;
          ctx.fillRect(0, 0, 512, 768);
          drawMark(ctx, 256, 230, 130);
          ctx.fillStyle = CSS.navy;
          ctx.textAlign = "center";
          ctx.font = "700 80px Georgia, serif";
          ctx.fillText(labels.yourBooth, 256, 560);
        });
        const w = Math.max(3, Math.min(t.width, 5));
        const sign = kit.plane(w, w * 1.5, tex);
        sign.position.set(0, (w * 1.5) / 2 + 0.3, behind);
        d.add(sign);
      } else {
        d.add(clothedTable(kit, t, C.cloth, null, false, i));
        const lbl = kit.floorText(labels.available, Math.min(t.width, 5), 0.9, CSS.marigoldText, 700);
        lbl.position.set(0, 0.1, -t.depth / 2 - 1);
        lbl.rotation.z = upright(t);
        d.add(lbl);
      }
      o.dressing = d;
      o.key = key;
      o.group.add(d);
    });
    if (r === room) refreshShadows();
  }

  function paint() {
    if (!room || !state) return;
    for (const o of room.objs.values()) {
      const id = o.table.id;
      const booked = Boolean(state.bookings[id]);
      const selected = state.selected.has(id);
      const pickable = state.pickable.has(id);
      let color = C.floor;
      let opacity = 0;
      if (selected) {
        color = C.marigold;
        opacity = 1;
      } else if (!booked && pickable) {
        color = hoverId === id ? C.marigold : C.marigoldSoft;
        opacity = hoverId === id ? 0.9 : 0.85;
      } else if (!booked) {
        color = C.tileOff;
        opacity = 0.7;
      }
      o.tileMat.color.setHex(color);
      o.tileMat.opacity = opacity;
    }
    invalidate();
  }

  // Camera moves
  let anim: { fromPos: THREE.Vector3; toPos: THREE.Vector3; fromT: THREE.Vector3; toT: THREE.Vector3; start: number; dur: number } | null = null;
  function flyTo(pos: THREE.Vector3, target: THREE.Vector3, dur = 900) {
    if (reducedMotion()) {
      anim = null;
      camera.position.copy(pos);
      controls.target.copy(target);
      controls.update();
      invalidate();
      return;
    }
    anim = { fromPos: camera.position.clone(), toPos: pos, fromT: controls.target.clone(), toT: target, start: performance.now(), dur };
    invalidate();
  }

  /** Put a room on show and point the shadow light at it. */
  function show(next: Room, entering: boolean) {
    if (room) scene.remove(room.group);
    room = next;
    scene.add(next.group);
    const h = next.shadow.half;
    Object.assign(sun.shadow.camera, { left: -h, right: h, top: h, bottom: -h, near: 1, far: 160 });
    sun.shadow.camera.updateProjectionMatrix();
    hoverId = null;
    handlers.onHover(null);
    el.style.cursor = "grab";
    if (state) dress(next, state);
    paint();
    refreshShadows();
    const { pos, target } = next.home;
    if (entering && !reducedMotion()) {
      // Arrive from a little further out, then settle on the room
      camera.position.copy(pos).multiplyScalar(1.12);
      controls.target.copy(target);
      controls.update();
      flyTo(pos.clone(), target.clone(), 500);
    } else {
      anim = null;
      camera.position.copy(pos);
      controls.target.copy(target);
      controls.update();
    }
  }

  // Picking
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const tableAt = (ev: PointerEvent): string | null => {
    if (!room) return null;
    const rect = el.getBoundingClientRect();
    pointer.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    return (raycaster.intersectObjects(room.hits, false)[0]?.object.userData.tableId as string) ?? null;
  };
  let downAt: { x: number; y: number } | null = null;
  const onDown = (e: PointerEvent) => {
    downAt = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent) => {
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
    downAt = null;
    if (moved > 6) return;
    const id = tableAt(e);
    if (id) handlers.onPick(id);
  };
  const onMove = (e: PointerEvent) => {
    if (e.buttons) return;
    const id = tableAt(e);
    if (id !== hoverId) {
      hoverId = id;
      el.style.cursor = id ? "pointer" : "grab";
      handlers.onHover(id);
      paint();
    }
  };
  const onLeave = () => {
    if (hoverId) {
      hoverId = null;
      handlers.onHover(null);
      paint();
    }
  };
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerleave", onLeave);

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 56 : 38;
    camera.updateProjectionMatrix();
    invalidate();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) invalidate();
  });
  io.observe(container);

  renderer.setAnimationLoop((now) => {
    if (!visible) return;
    if (anim) {
      const t = Math.min(1, (now - anim.start) / anim.dur);
      const k = 1 - Math.pow(1 - t, 3);
      camera.position.lerpVectors(anim.fromPos, anim.toPos, k);
      controls.target.lerpVectors(anim.fromT, anim.toT, k);
      if (t >= 1) anim = null;
      dirty = true;
    }
    // While damping settles, update() reports a change and fires "change"
    controls.update();
    if (!dirty) return;
    dirty = false;
    renderer.render(scene, camera);
  });

  return {
    setPlan(plan) {
      if (room?.plan.id === plan.id) return;
      let next = rooms.get(plan.id);
      if (!next) {
        next = buildRoom(kit, plan, labels);
        rooms.set(plan.id, next);
      }
      if (swapTimer) clearTimeout(swapTimer);
      if (!room || reducedMotion()) {
        show(next, false);
        return;
      }
      // Fade out, swap rooms while hidden, fade back in
      const target = next;
      el.style.opacity = "0";
      swapTimer = setTimeout(() => {
        swapTimer = null;
        show(target, true);
        el.style.opacity = "1";
      }, FADE_MS);
    },
    update(s) {
      state = s;
      if (room) dress(room, s);
      paint();
    },
    focus(ids) {
      if (!room) return;
      const ts = ids.map((id) => room!.objs.get(id)?.table).filter((t): t is Table => Boolean(t));
      if (!ts.length) return;
      const cx = ts.reduce((a, t) => a + t.x, 0) / ts.length;
      const cz = ts.reduce((a, t) => a + t.z, 0) / ts.length;
      const a = THREE.MathUtils.degToRad(ts[0].facing);
      const target = new THREE.Vector3(cx, 2, cz);
      const pos = target.clone().add(new THREE.Vector3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(20)).add(new THREE.Vector3(0, 18, 0));
      flyTo(pos, target);
    },
    resetView() {
      if (room) flyTo(room.home.pos.clone(), room.home.target.clone());
    },
    dispose() {
      if (swapTimer) clearTimeout(swapTimer);
      renderer.setAnimationLoop(null);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      controls.removeEventListener("change", invalidate);
      controls.dispose();
      for (const r of rooms.values()) r.own.forEach((x) => x.dispose());
      kit.dispose();
      renderer.dispose();
      el.remove();
    },
  };
}
