/**
 * 3D view of the event hall, built with three.js.
 * Loaded on demand (dynamic import) so it never weighs down other pages.
 * Units are feet; the building's centre is (0, 0).
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { FloorPlan, Table } from "@/content/floor-plans/types";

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
  available: string;
  yourBooth: string;
  eventTitle: string;
  tagline: string;
};

export type HallScene = {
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
  midnight: 0x0d1530,
  marigold: 0xe3a21a,
  marigoldSoft: 0xf6dfa4,
  rani: 0xb5175a,
  sky: 0x5fa8d3,
  cloth: 0xfbfbfd,
  chair: 0x3a3f55,
  leg: 0x9a9fb2,
  door: 0xc9b48a,
};
const CSS = {
  navy: "#16224a",
  marigold: "#e3a21a",
  marigoldSoft: "#f6dfa4",
  marigoldText: "#8a5a00",
  sky: "#5fa8d3",
  paper: "#fbfbfd",
  rani: "#b5175a",
};

const WALL_H = 10;
const INNER_WALL_H = 3.2;
const TABLE_H = 2.5;

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function canvasTexture(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w * 2;
  canvas.height = h * 2;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);
  draw(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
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
  // Crescent: a sky disc with a navy disc cut out of it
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

function plane(w: number, h: number, map: THREE.Texture, opts: { transparent?: boolean } = {}) {
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({ map, transparent: opts.transparent ?? false, depthWrite: !opts.transparent }),
  );
}

function floorText(text: string, w: number, h: number, color: string, weight = 700) {
  const tex = canvasTexture(512, 128, (ctx) => {
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    fitText(ctx, text, 490, (s) => `${weight} ${s}px system-ui, sans-serif`, 72);
    ctx.fillText(text, 256, 64);
  });
  const m = plane(w, h, tex, { transparent: true });
  m.rotation.x = -Math.PI / 2;
  return m;
}

function box(w: number, h: number, d: number, color: number, shadow = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: 0.85 }));
  mesh.castShadow = shadow;
  mesh.receiveShadow = shadow;
  return mesh;
}

/** A clothed table. Local front faces +z. */
function clothedTable(t: Table, cloth: number, runner: number | null, products: boolean, seed: number) {
  const g = new THREE.Group();
  const top = box(t.width, TABLE_H, t.depth, cloth);
  top.position.y = TABLE_H / 2;
  g.add(top);
  if (runner !== null) {
    const r = box(t.width + 0.02, TABLE_H * 0.5, 0.05, runner, false);
    r.position.set(0, TABLE_H * 0.62, t.depth / 2 + 0.01);
    g.add(r);
  }
  if (products) {
    const palette = [C.rani, C.navy, C.marigold, 0x2f6b4f, 0x7a4fb5, 0xd65f2a];
    const n = Math.max(2, Math.round(t.width * 0.8));
    for (let i = 0; i < n; i++) {
      const c = palette[(seed + i) % palette.length];
      const tall = (seed + i) % 3 === 0;
      const item = tall
        ? new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.9, 12), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }))
        : box(0.6, 0.35, 0.45, c);
      item.castShadow = true;
      item.position.set(-t.width / 2 + 0.45 + ((t.width - 0.9) * (i + 0.5)) / n, TABLE_H + (tall ? 0.45 : 0.18), ((i % 2) - 0.5) * 0.6);
      g.add(item);
    }
  }
  return g;
}

/** A pull-up banner behind the table with the vendor's name. */
function vendorSign(name: string, width: number) {
  const g = new THREE.Group();
  // A real pull-up banner: about 2.8 ft wide and 6 ft tall, whatever the table.
  const w = Math.min(width, 4);
  const tex = canvasTexture(512, 768, (ctx) => {
    ctx.fillStyle = CSS.navy;
    ctx.fillRect(0, 0, 512, 768);
    ctx.fillStyle = CSS.marigold;
    ctx.fillRect(0, 0, 512, 18);
    ctx.fillRect(0, 750, 512, 18);
    drawMark(ctx, 256, 170, 92);
    ctx.fillStyle = CSS.marigoldSoft;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const words = name.split(" ");
    const lines: string[] = [];
    let line = "";
    ctx.font = "700 76px Georgia, serif";
    for (const word of words) {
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
  const banner = plane(w, w * 1.5, tex);
  banner.position.y = (w * 1.5) / 2 + 0.3;
  const back = box(w, w * 1.5, 0.08, C.leg);
  back.position.set(0, banner.position.y, -0.05);
  const foot = box(w * 0.7, 0.25, 0.8, C.leg);
  foot.position.y = 0.12;
  g.add(back, banner, foot);
  return g;
}

function chair() {
  const g = new THREE.Group();
  const seat = box(1.4, 0.15, 1.4, C.chair);
  seat.position.y = 1.5;
  const back = box(1.4, 1.5, 0.15, C.chair);
  back.position.set(0, 2.3, -0.65);
  g.add(seat, back);
  return g;
}

export function createHallScene(
  container: HTMLElement,
  plan: FloorPlan,
  labels: SceneLabels,
  handlers: { onPick(id: string): void; onHover(id: string | null): void },
): HallScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  Object.assign(renderer.domElement.style, { display: "block", width: "100%", height: "100%", touchAction: "none", cursor: "grab" });
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeef0f6);

  const camera = new THREE.PerspectiveCamera(38, 1, 1, 600);
  // Camera distance scales with the room, so a small room fills the view as well as the main hall.
  const zoom = Math.max(plan.width / 66.8, (plan.depth * 1.45) / 66.8, 0.45);
  const HOME = { pos: new THREE.Vector3(0, 66 * zoom, 66 * zoom), target: new THREE.Vector3(0, 0, 2 * zoom) };
  camera.position.copy(HOME.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(HOME.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = THREE.MathUtils.degToRad(78);
  controls.minDistance = 12;
  controls.maxDistance = 140;
  controls.screenSpacePanning = false;
  controls.update();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa0b8, 1.7));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.5);
  sun.position.set(24, 50, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 35, bottom: -35, near: 1, far: 140 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const W = plan.width;
  const D = plan.depth;

  // Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ color: C.floor, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Walls: the back and side walls stand tall, the front wall and the wall between the rooms stay low.
  const wallMat = new THREE.MeshStandardMaterial({ color: C.wall, roughness: 0.95 });
  const addWall = ([x1, z1, x2, z2]: [number, number, number, number], height: number) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    if (len < 0.1) return;
    const m = new THREE.Mesh(new THREE.BoxGeometry(len, height, 0.5), wallMat);
    m.position.set((x1 + x2) / 2, height / 2, (z1 + z2) / 2);
    m.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
    m.receiveShadow = true;
    scene.add(m);
  };
  const frontZ = D / 2;
  const isFront = (w: [number, number, number, number]) => Math.abs(w[1] - frontZ) < 0.3 && Math.abs(w[3] - frontZ) < 0.3;
  for (const w of plan.walls) addWall(w, isFront(w) ? 1.2 : WALL_H);
  for (const w of plan.innerWalls) addWall(w, INNER_WALL_H);

  // Doors: a marigold threshold and a label
  for (const d of plan.doors) {
    const mat = new THREE.Mesh(
      new THREE.PlaneGeometry(d.along === "x" ? d.width : 2, d.along === "x" ? 2 : d.width),
      new THREE.MeshStandardMaterial({ color: d.kind === "entrance" ? C.marigold : C.door, roughness: 1 }),
    );
    mat.rotation.x = -Math.PI / 2;
    mat.position.set(d.x + (d.along === "z" ? 1 : 0), 0.03, d.z);
    scene.add(mat);
    if (d.kind === "entrance") {
      const lbl = floorText(labels.entrance, 9, 2.2, CSS.navy);
      lbl.rotation.z = Math.PI / 2;
      lbl.position.set(d.x + 3.2, 0.05, d.z);
      scene.add(lbl);
      // Welcome arch over the entrance, in Desi Vendors colours
      const archTex = canvasTexture(1024, 256, (ctx) => {
        ctx.fillStyle = CSS.navy;
        ctx.fillRect(0, 0, 1024, 256);
        drawMark(ctx, 128, 128, 92);
        ctx.fillStyle = CSS.marigoldSoft;
        ctx.textBaseline = "middle";
        ctx.textAlign = "left";
        fitText(ctx, "Desi Vendors", 760, (s) => `700 ${s}px Georgia, serif`, 110);
        ctx.fillText("Desi Vendors", 250, 128);
      });
      const sign = plane(d.width + 2, (d.width + 2) / 4, archTex);
      sign.rotation.y = Math.PI / 2;
      sign.position.set(d.x + 0.35, 8.6, d.z);
      scene.add(sign);
    }
  }

  // Back wall banner: the Desi Vendors brand across the main hall
  {
    const tex = canvasTexture(2048, 384, (ctx) => {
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
    const bw = Math.min(30, plan.width * 0.75);
    const banner = plane(bw, bw * (384 / 2048), tex);
    banner.position.set(0, 7.4, -D / 2 + 0.3);
    scene.add(banner);
  }

  // Stage, with a rani pink backdrop and the brand on it
  if (plan.stage) {
    const s = plan.stage;
    const deck = box(s.width, 1.2, s.depth, C.rani);
    deck.position.set(s.x, 0.6, s.z);
    scene.add(deck);
    const tex = canvasTexture(1024, 512, (ctx) => {
      ctx.fillStyle = CSS.rani;
      ctx.fillRect(0, 0, 1024, 512);
      drawMark(ctx, 512, 190, 130);
      ctx.fillStyle = CSS.paper;
      ctx.textAlign = "center";
      ctx.font = "700 96px Georgia, serif";
      ctx.fillText("Desi Vendors", 512, 420);
    });
    const backdrop = plane(s.depth, s.depth / 2, tex);
    backdrop.rotation.y = -Math.PI / 2;
    backdrop.position.set(W / 2 - 0.3, 1.2 + s.depth / 4 + 0.6, s.z);
    scene.add(backdrop);
    const lbl = floorText(labels.stage, 6, 1.5, CSS.rani);
    lbl.rotation.z = Math.PI / 2;
    lbl.position.set(s.x - s.width / 2 - 1.2, 0.05, s.z);
    scene.add(lbl);
  }

  // The logo painted on the floor in the middle of the hall
  {
    const L = plan.logoSpot;
    const tex = canvasTexture(1024, 1024, (ctx) => {
      ctx.globalAlpha = 0.9;
      drawMark(ctx, 512, 420, 300);
      ctx.fillStyle = CSS.navy;
      ctx.textAlign = "center";
      ctx.font = "700 120px Georgia, serif";
      ctx.fillText("Desi Vendors", 512, 880);
    });
    const decal = plane(L.size, L.size, tex, { transparent: true });
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(L.x, 0.04, L.z);
    scene.add(decal);
  }

  for (const f of plan.fixtures) {
    const t = box(f.width, TABLE_H, f.depth, C.marigoldSoft);
    t.position.set(f.x, TABLE_H / 2, f.z);
    scene.add(t);
  }

  /** Free floor behind a table (towards its back) before the nearest wall, in feet. */
  const allWalls = [...plan.walls, ...plan.innerWalls];
  function spaceBehind(t: Table) {
    const a = THREE.MathUtils.degToRad(t.facing);
    const bx = -Math.round(Math.sin(a));
    const bz = -Math.round(Math.cos(a));
    const ox = t.x + (bx * t.depth) / 2;
    const oz = t.z + (bz * t.depth) / 2;
    let best = 99;
    for (const [x1, z1, x2, z2] of allWalls) {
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

  // Tables
  type TableObj = {
    table: Table;
    group: THREE.Group;
    hit: THREE.Mesh;
    tile: THREE.Mesh;
    tileMat: THREE.MeshStandardMaterial;
    dressing: THREE.Group | null;
  };
  const objs = new Map<string, TableObj>();
  const hits: THREE.Mesh[] = [];
  plan.tables.forEach((t) => {
    const group = new THREE.Group();
    group.position.set(t.x, 0, t.z);
    group.rotation.y = THREE.MathUtils.degToRad(t.facing);
    // A floor tile around the table shows its state; it is also what the pointer hits.
    const tileMat = new THREE.MeshStandardMaterial({ color: C.floor, roughness: 1, transparent: true, opacity: 0 });
    const tile = new THREE.Mesh(new THREE.BoxGeometry(t.width + 0.8, 0.06, t.depth + 2.6), tileMat);
    tile.position.set(0, 0.03, -0.9);
    tile.receiveShadow = true;
    const hit = new THREE.Mesh(new THREE.BoxGeometry(t.width + 0.8, 3.2, t.depth + 2.6), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.set(0, 1.6, -0.9);
    hit.userData.tableId = t.id;
    hits.push(hit);
    const num = floorText(t.id, 2.6, 0.65, CSS.navy, 800);
    num.position.set(0, 0.08, t.depth / 2 + 0.6);
    group.add(tile, hit, num);
    scene.add(group);
    objs.set(t.id, { table: t, group, hit, tile, tileMat, dressing: null });
  });

  let current: SceneState | null = null;
  let hoverId: string | null = null;

  function disposeTree(g: THREE.Object3D) {
    g.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const mat of mats) {
        (mat as THREE.MeshBasicMaterial).map?.dispose();
        mat.dispose();
      }
    });
  }

  /** Dress each table for its state: booked (vendor sign), selected, available. */
  function dress(state: SceneState, prev: SceneState | null) {
    plan.tables.forEach((t, i) => {
      const o = objs.get(t.id)!;
      const vendor = state.bookings[t.id];
      const selected = state.selected.has(t.id);
      const key = vendor ? `b:${vendor}` : selected ? "s" : "a";
      const prevKey = prev ? (prev.bookings[t.id] ? `b:${prev.bookings[t.id]}` : prev.selected.has(t.id) ? "s" : "a") : null;
      if (o.dressing && key === prevKey) return;
      if (o.dressing) {
        o.group.remove(o.dressing);
        disposeTree(o.dressing);
      }
      const d = new THREE.Group();
      if (vendor) {
        d.add(clothedTable(t, C.navy, C.marigold, true, i));
        // One sign per vendor: on the first of their tables
        const first = plan.tables.find((x) => state.bookings[x.id] === vendor);
        const room = spaceBehind(t);
        if (first?.id === t.id) {
          const sign = vendorSign(vendor, t.width);
          sign.position.z = -t.depth / 2 - Math.max(0.3, Math.min(1.8, room - 0.45));
          d.add(sign);
        }
        if (room > 1.6) {
          const c = chair();
          c.position.z = -t.depth / 2 - Math.min(0.9, room / 2 - 0.2);
          d.add(c);
        }
      } else if (selected) {
        d.add(clothedTable(t, C.cloth, C.marigold, false, i));
        const tex = canvasTexture(512, 768, (ctx) => {
          ctx.fillStyle = CSS.marigold;
          ctx.fillRect(0, 0, 512, 768);
          drawMark(ctx, 256, 230, 130);
          ctx.fillStyle = CSS.navy;
          ctx.textAlign = "center";
          ctx.font = "700 80px Georgia, serif";
          ctx.fillText(labels.yourBooth, 256, 560);
        });
        const w = Math.max(3, Math.min(t.width, 5));
        const sign = plane(w, w * 1.5, tex);
        sign.position.set(0, (w * 1.5) / 2 + 0.3, -t.depth / 2 - Math.max(0.3, Math.min(1.8, spaceBehind(t) - 0.45)));
        d.add(sign);
      } else {
        d.add(clothedTable(t, C.cloth, null, false, i));
        const lbl = floorText(labels.available, Math.min(t.width, 5), 0.9, CSS.marigoldText, 700);
        lbl.position.set(0, 0.1, -t.depth / 2 - 1);
        d.add(lbl);
      }
      o.dressing = d;
      o.group.add(d);
    });
  }

  function paint() {
    if (!current) return;
    for (const o of objs.values()) {
      const id = o.table.id;
      const booked = Boolean(current.bookings[id]);
      const selected = current.selected.has(id);
      const pickable = current.pickable.has(id);
      let color = C.floor;
      let opacity = 0;
      if (selected) {
        color = C.marigold;
        opacity = 1;
      } else if (!booked && pickable) {
        color = hoverId === id ? C.marigold : C.marigoldSoft;
        opacity = hoverId === id ? 0.9 : 0.85;
      } else if (!booked) {
        color = 0xc8ccd8;
        opacity = 0.7;
      }
      o.tileMat.color.setHex(color);
      o.tileMat.opacity = opacity;
    }
  }

  // Camera moves
  let anim: { fromPos: THREE.Vector3; toPos: THREE.Vector3; fromT: THREE.Vector3; toT: THREE.Vector3; start: number; dur: number } | null = null;
  function flyTo(pos: THREE.Vector3, target: THREE.Vector3) {
    if (reducedMotion()) {
      camera.position.copy(pos);
      controls.target.copy(target);
      controls.update();
      return;
    }
    anim = { fromPos: camera.position.clone(), toPos: pos, fromT: controls.target.clone(), toT: target, start: performance.now(), dur: 900 };
  }

  // Picking
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const tableAt = (ev: PointerEvent): string | null => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(((ev.clientX - rect.left) / rect.width) * 2 - 1, -((ev.clientY - rect.top) / rect.height) * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    return (raycaster.intersectObjects(hits, false)[0]?.object.userData.tableId as string) ?? null;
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
      renderer.domElement.style.cursor = id ? "pointer" : "grab";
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
  const el = renderer.domElement;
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
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  let visible = true;
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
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
    }
    controls.update();
    renderer.render(scene, camera);
  });

  return {
    update(state) {
      dress(state, current);
      current = state;
      paint();
    },
    focus(ids) {
      const ts = ids.map((id) => objs.get(id)?.table).filter((t): t is Table => Boolean(t));
      if (!ts.length) return;
      const cx = ts.reduce((a, t) => a + t.x, 0) / ts.length;
      const cz = ts.reduce((a, t) => a + t.z, 0) / ts.length;
      const a = THREE.MathUtils.degToRad(ts[0].facing);
      const target = new THREE.Vector3(cx, 2, cz);
      const pos = target.clone().add(new THREE.Vector3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(20)).add(new THREE.Vector3(0, 18, 0));
      flyTo(pos, target);
    },
    resetView() {
      flyTo(HOME.pos.clone(), HOME.target.clone());
    },
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      io.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      controls.dispose();
      disposeTree(scene);
      renderer.dispose();
      el.remove();
    },
  };
}
