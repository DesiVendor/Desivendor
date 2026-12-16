/**
 * 3D view of the event hall, built with three.js.
 * Loaded on demand (dynamic import) so it never weighs down other pages.
 * Units are feet; the hall centre is (0, 0).
 */
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { FloorPlan, Spot } from "@/content/floor-plans/types";

export type SceneState = {
  selectedId: string | null;
  boothWidth: number;
  boothDepth: number;
  tables: number;
  corner: boolean;
  fitIds: Set<string>;
  takenIds: Set<string>;
  businessName: string;
};

export type SceneLabels = {
  entrance: string;
  zones: Record<string, string>;
};

export type HallScene = {
  update(state: SceneState): void;
  focus(spotId: string | null): void;
  resetView(): void;
  dispose(): void;
};

const COLORS = {
  floor: 0xd9d3c7,
  wall: 0xf4f1ec,
  trim: 0x16224a,
  tileAvailable: 0xffffff,
  tileNoFit: 0xc8ccd8,
  tileTaken: 0x8c93a8,
  tileHover: 0xf6dfa4,
  tileSelected: 0xe3a21a,
  cloth: 0xffffff,
  runner: 0xe3a21a,
  navy: 0x16224a,
  rani: 0xb5175a,
  drape: 0xe9e6f0,
  chair: 0x3a3f55,
  food: 0xf6dfa4,
  kids: 0xf9d5e5,
};

const WALL_HEIGHT = 11;
const TABLE_H = 2.5;
const TABLE_D = 2.5;

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Text drawn onto a canvas, used for floor labels and the booth banner. */
function textTexture(text: string, opts: { color: string; bg?: string; font: string; w: number; h: number }) {
  const canvas = document.createElement("canvas");
  const scale = 2;
  canvas.width = opts.w * scale;
  canvas.height = opts.h * scale;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  if (opts.bg) {
    ctx.fillStyle = opts.bg;
    ctx.fillRect(0, 0, opts.w, opts.h);
  }
  ctx.fillStyle = opts.color;
  ctx.font = opts.font;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // Shrink long text to fit.
  let size = parseFloat(opts.font);
  while (ctx.measureText(text).width > opts.w * 0.88 && size > 8) {
    size -= 2;
    ctx.font = opts.font.replace(/\d+(\.\d+)?px/, `${size}px`);
  }
  ctx.fillText(text, opts.w / 2, opts.h / 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function floorLabel(text: string, width: number, height: number, color = "#16224a") {
  const tex = textTexture(text, { color, font: "600 64px system-ui, sans-serif", w: 512, h: 128 });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  return mesh;
}

function box(w: number, h: number, d: number, color: number, opts: { shadow?: boolean } = {}) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color, roughness: 0.85 }),
  );
  if (opts.shadow !== false) {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  }
  return mesh;
}

/** A clothed 6 ft (or 3 ft) table with a few products on top. Front edge faces +z. */
function table(length: number, seed: number) {
  const g = new THREE.Group();
  const cloth = box(length, TABLE_H, TABLE_D, COLORS.cloth);
  cloth.position.y = TABLE_H / 2;
  g.add(cloth);
  const runner = box(length + 0.02, TABLE_H * 0.55, 0.05, COLORS.runner, { shadow: false });
  runner.position.set(0, TABLE_H * 0.62, TABLE_D / 2 + 0.01);
  g.add(runner);
  const palette = [0xb5175a, 0x16224a, 0xe3a21a, 0x2f6b4f, 0x7a4fb5, 0xd65f2a];
  const count = Math.max(2, Math.round(length * 0.8));
  for (let i = 0; i < count; i++) {
    const c = palette[(seed + i) % palette.length];
    const tall = (seed + i) % 3 === 0;
    const item = tall
      ? new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.9, 12), new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 }))
      : box(0.6, 0.35, 0.45, c);
    item.castShadow = true;
    const x = -length / 2 + 0.5 + ((length - 1) * (i + 0.5)) / count;
    item.position.set(x, TABLE_H + (tall ? 0.45 : 0.18), ((i % 2) - 0.5) * 0.7);
    g.add(item);
  }
  return g;
}

function chair() {
  const g = new THREE.Group();
  const seat = box(1.4, 0.15, 1.4, COLORS.chair);
  seat.position.y = 1.5;
  const back = box(1.4, 1.5, 0.15, COLORS.chair);
  back.position.set(0, 2.3, -0.65);
  g.add(seat, back);
  for (const [x, z] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) {
    const leg = box(0.1, 1.5, 0.1, 0x9a9fb2);
    leg.position.set(x, 0.75, z);
    g.add(leg);
  }
  return g;
}

/** A simple generic table that fills every spot not chosen by the visitor. */
function genericBooth(spot: Spot, seed: number) {
  const g = new THREE.Group();
  const len = Math.min(6, spot.width - 1);
  if (spot.corner) {
    const t1 = table(len, seed);
    t1.position.set(0, 0, spot.depth / 2 - 1.6);
    g.add(t1);
  } else {
    const t = table(len, seed);
    t.position.z = spot.depth / 2 - 1.6;
    g.add(t);
  }
  return g;
}

/** The visitor's booth, built at the size they chose. Local front faces +z. */
function detailedBooth(state: SceneState, spot: Spot, labels: { banner: string }) {
  const g = new THREE.Group();
  const w = state.boothWidth;
  const d = state.boothDepth;

  // Booth carpet
  const carpet = new THREE.Mesh(
    new THREE.PlaneGeometry(w, d),
    new THREE.MeshStandardMaterial({ color: 0xf0c35a, roughness: 1 }),
  );
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.y = 0.05;
  carpet.receiveShadow = true;
  g.add(carpet);

  const bannerTex = textTexture(labels.banner, {
    color: "#f6dfa4",
    bg: "#16224a",
    font: "700 72px Georgia, serif",
    w: 1024,
    h: 256,
  });

  const backdrop = (length: number) => {
    const bg = new THREE.Group();
    const wall = box(length, 7, 0.25, COLORS.navy);
    wall.position.y = 3.5;
    bg.add(wall);
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(length - 0.6, 10), Math.min(length - 0.6, 10) / 4),
      new THREE.MeshBasicMaterial({ map: bannerTex }),
    );
    banner.position.set(0, 5.4, 0.14);
    bg.add(banner);
    return bg;
  };

  if (state.corner) {
    // L-shaped: backdrops on the two wall sides, tables on the two open sides.
    const mirror = spot.x > 0 ? -1 : 1; // C2 sits in the right-hand corner
    const back = backdrop(w);
    back.position.z = -d / 2 + 0.15;
    const side = backdrop(d);
    side.rotation.y = (Math.PI / 2) * mirror;
    side.position.x = (-w / 2 + 0.15) * mirror;
    g.add(back, side);
    const t1 = table(6, 1);
    t1.position.set(-0.8 * mirror, 0, d / 2 - 1.5);
    const t2 = table(4.5, 4);
    t2.rotation.y = (Math.PI / 2) * mirror;
    t2.position.set((w / 2 - 1.5) * mirror, 0, -1.2);
    g.add(t1, t2);
    const c = chair();
    c.position.set(-0.5 * mirror, 0, 0);
    c.rotation.y = Math.PI / 4 * mirror;
    g.add(c);
  } else {
    const back = backdrop(w);
    back.position.z = -d / 2 + 0.15;
    g.add(back);
    // Pipe-and-drape side panels
    for (const side of [-1, 1]) {
      const drape = box(0.12, 3, d - 0.3, COLORS.drape);
      drape.position.set((side * w) / 2, 1.5, 0.15);
      g.add(drape);
    }
    const tables = state.tables;
    if (tables === 0.5) {
      const t = table(3, 2);
      t.position.z = d / 2 - 1.5;
      g.add(t);
    } else {
      const n = Math.max(1, Math.round(tables));
      const len = Math.min(6, (w - 0.6) / n);
      for (let i = 0; i < n; i++) {
        const t = table(len, i * 3);
        t.position.set(-((n - 1) * len) / 2 + i * len, 0, d / 2 - 1.5);
        g.add(t);
      }
    }
    const chairs = tables >= 2 ? 2 : 1;
    for (let i = 0; i < chairs; i++) {
      const c = chair();
      c.position.set(chairs === 1 ? 0 : (i - 0.5) * 3, 0, d / 2 - 3.6);
      g.add(c);
    }
  }

  // Dimension labels on the floor in front of the booth
  const widthLabel = floorLabel(`${w} ft`, 4, 1, "#8a5a00");
  widthLabel.position.set(0, 0.07, d / 2 + 0.9);
  const depthLabel = floorLabel(`${d} ft`, 4, 1, "#8a5a00");
  depthLabel.rotation.z = Math.PI / 2;
  depthLabel.position.set(w / 2 + 0.9, 0.07, 0);
  g.add(widthLabel, depthLabel);

  return g;
}

/** Rotation of a spot: corners stay square to the walls. */
function spotRotation(spot: Spot) {
  return spot.corner ? 0 : THREE.MathUtils.degToRad(spot.facing);
}

export function createHallScene(
  container: HTMLElement,
  plan: FloorPlan,
  labels: SceneLabels & { banner: string },
  handlers: { onPick(id: string): void; onHover(id: string | null): void },
): HallScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.touchAction = "none";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xeef0f6);

  const camera = new THREE.PerspectiveCamera(38, 1, 1, 500);
  const HOME = { pos: new THREE.Vector3(0, 58, 62), target: new THREE.Vector3(0, 0, 1) };
  camera.position.copy(HOME.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(HOME.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = THREE.MathUtils.degToRad(78);
  controls.minDistance = 14;
  controls.maxDistance = 120;
  controls.screenSpacePanning = false;
  controls.update();

  // Lighting
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa0b8, 1.7));
  const sun = new THREE.DirectionalLight(0xfff4e0, 1.5);
  sun.position.set(22, 45, 28);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 32, bottom: -32, near: 1, far: 120 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const W = plan.width;
  const D = plan.depth;

  // Floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(W, D),
    new THREE.MeshStandardMaterial({ color: COLORS.floor, roughness: 1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Walls: tall at the back and sides, low at the front so the camera can see in.
  const wallMat = new THREE.MeshStandardMaterial({ color: COLORS.wall, roughness: 0.95 });
  const addWall = (w: number, h: number, d: number, x: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
    m.position.set(x, h / 2, z);
    m.receiveShadow = true;
    scene.add(m);
  };
  addWall(W + 1, WALL_HEIGHT, 0.5, 0, -D / 2 - 0.25);
  addWall(0.5, WALL_HEIGHT, D, -W / 2 - 0.25, 0);
  addWall(0.5, WALL_HEIGHT, D, W / 2 + 0.25, 0);
  const doorL = plan.entrance.x - plan.entrance.width / 2;
  const doorR = plan.entrance.x + plan.entrance.width / 2;
  addWall(doorL + W / 2, 1.2, 0.5, (-W / 2 + doorL) / 2, D / 2 + 0.25);
  addWall(W / 2 - doorR, 1.2, 0.5, (doorR + W / 2) / 2, D / 2 + 0.25);

  // Navy skirting along the walls
  const trimMat = new THREE.MeshStandardMaterial({ color: COLORS.trim });
  const trim = new THREE.Mesh(new THREE.BoxGeometry(W, 0.6, 0.55), trimMat);
  trim.position.set(0, 0.3, -D / 2 - 0.2);
  scene.add(trim);

  // Entrance marker
  const entrance = floorLabel(labels.entrance, 10, 2.5, "#16224a");
  entrance.position.set(plan.entrance.x, 0.06, D / 2 - 1.6);
  scene.add(entrance);
  const doorMat = new THREE.Mesh(
    new THREE.PlaneGeometry(plan.entrance.width, 2),
    new THREE.MeshStandardMaterial({ color: COLORS.navy, roughness: 1 }),
  );
  doorMat.rotation.x = -Math.PI / 2;
  doorMat.position.set(plan.entrance.x, 0.04, D / 2 - 0.2);
  scene.add(doorMat);

  // Zones: food, kids, welcome desk
  for (const zone of plan.zones) {
    if (zone.kind === "welcome") {
      const desk = box(zone.width, 3, zone.depth, COLORS.navy);
      desk.position.set(zone.x, 1.5, zone.z);
      scene.add(desk);
      const lbl = floorLabel(labels.zones[zone.id] ?? zone.id, 7, 1.6);
      lbl.position.set(zone.x, 0.06, zone.z - zone.depth / 2 - 1);
      scene.add(lbl);
      continue;
    }
    const pad = new THREE.Mesh(
      new THREE.PlaneGeometry(zone.width, zone.depth),
      new THREE.MeshStandardMaterial({ color: zone.kind === "food" ? COLORS.food : COLORS.kids, roughness: 1 }),
    );
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(zone.x, 0.03, zone.z);
    pad.receiveShadow = true;
    scene.add(pad);
    const lbl = floorLabel(labels.zones[zone.id] ?? zone.id, 10, 2.2);
    lbl.position.set(zone.x, 0.06, zone.z + zone.depth / 2 - 1.3);
    scene.add(lbl);

    if (zone.kind === "food") {
      for (const [dx, dz] of [[-4, -1.5], [3.5, -1.5]]) {
        const top = new THREE.Mesh(
          new THREE.CylinderGeometry(1.8, 1.8, 0.15, 24),
          new THREE.MeshStandardMaterial({ color: 0xffffff }),
        );
        top.position.set(zone.x + dx, 2.5, zone.z + dz);
        top.castShadow = true;
        const leg = box(0.3, 2.4, 0.3, 0x9a9fb2);
        leg.position.set(zone.x + dx, 1.2, zone.z + dz);
        scene.add(top, leg);
        for (let a = 0; a < 4; a++) {
          const c = chair();
          const ang = (a * Math.PI) / 2;
          c.position.set(zone.x + dx + Math.sin(ang) * 2.6, 0, zone.z + dz + Math.cos(ang) * 2.6);
          c.rotation.y = ang + Math.PI;
          c.scale.setScalar(0.8);
          scene.add(c);
        }
      }
    } else {
      // A little bouncy castle, like the ones at our Eid events
      const base = box(7, 2, 5, 0xe8463a);
      base.position.set(zone.x, 1, zone.z - 1);
      scene.add(base);
      const colors = [0xf4c430, 0x2b6cd8, 0xf4c430, 0x2b6cd8];
      [[-3, -3.2], [3, -3.2], [-3, 1.2], [3, 1.2]].forEach(([dx, dz], i) => {
        const tower = new THREE.Mesh(
          new THREE.CylinderGeometry(0.7, 0.7, 4, 16),
          new THREE.MeshStandardMaterial({ color: colors[i] }),
        );
        tower.position.set(zone.x + dx, 2, zone.z + dz);
        tower.castShadow = true;
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(0.9, 1.6, 16),
          new THREE.MeshStandardMaterial({ color: 0xe8463a }),
        );
        cone.position.set(zone.x + dx, 4.8, zone.z + dz);
        scene.add(tower, cone);
      });
    }
  }

  // Spots
  type SpotObj = { spot: Spot; group: THREE.Group; tile: THREE.Mesh; mat: THREE.MeshStandardMaterial; generic: THREE.Group };
  const spotObjs = new Map<string, SpotObj>();
  const tiles: THREE.Mesh[] = [];
  plan.spots.forEach((spot, i) => {
    const group = new THREE.Group();
    group.position.set(spot.x, 0, spot.z);
    group.rotation.y = spotRotation(spot);
    const mat = new THREE.MeshStandardMaterial({ color: COLORS.tileAvailable, roughness: 0.9 });
    const tile = new THREE.Mesh(new THREE.BoxGeometry(spot.width, 0.08, spot.depth), mat);
    tile.position.y = 0.04;
    tile.receiveShadow = true;
    tile.userData.spotId = spot.id;
    tiles.push(tile);
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(tile.geometry),
      new THREE.LineBasicMaterial({ color: COLORS.navy, transparent: true, opacity: 0.35 }),
    );
    edges.position.copy(tile.position);
    const label = floorLabel(spot.id, 3, 0.75);
    label.position.set(0, 0.1, spot.depth / 2 - 0.5);
    const generic = genericBooth(spot, i);
    group.add(tile, edges, label, generic);
    scene.add(group);
    spotObjs.set(spot.id, { spot, group, tile, mat, generic });
  });

  let current: SceneState | null = null;
  let hoverId: string | null = null;
  let detailed: THREE.Group | null = null;

  function paint() {
    if (!current) return;
    for (const { spot, mat, generic } of spotObjs.values()) {
      const selected = current.selectedId === spot.id;
      let color = COLORS.tileAvailable;
      if (current.takenIds.has(spot.id)) color = COLORS.tileTaken;
      else if (!current.fitIds.has(spot.id)) color = COLORS.tileNoFit;
      if (hoverId === spot.id && !selected && current.fitIds.has(spot.id) && !current.takenIds.has(spot.id))
        color = COLORS.tileHover;
      if (selected) color = COLORS.tileSelected;
      mat.color.setHex(color);
      generic.visible = !selected;
    }
  }

  function disposeGroup(g: THREE.Object3D) {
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

  function rebuildDetailed() {
    if (detailed) {
      detailed.parent?.remove(detailed);
      disposeGroup(detailed);
      detailed = null;
    }
    if (!current?.selectedId) return;
    const obj = spotObjs.get(current.selectedId);
    if (!obj) return;
    detailed = detailedBooth(current, obj.spot, { banner: current.businessName || labels.banner });
    // Push the booth against the back of the spot, so extra spot depth becomes aisle space.
    if (!current.corner) detailed.position.z = -(obj.spot.depth - current.boothDepth) / 2;
    obj.group.add(detailed);
  }

  // Camera animation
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
  function spotAt(ev: PointerEvent): string | null {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(tiles, false)[0];
    return (hit?.object.userData.spotId as string) ?? null;
  }
  let downAt: { x: number; y: number } | null = null;
  const onDown = (e: PointerEvent) => {
    downAt = { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent) => {
    if (!downAt) return;
    const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
    downAt = null;
    if (moved > 6) return;
    const id = spotAt(e);
    if (id) handlers.onPick(id);
  };
  const onMove = (e: PointerEvent) => {
    if (e.buttons) return;
    const id = spotAt(e);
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
  renderer.domElement.addEventListener("pointerdown", onDown);
  renderer.domElement.addEventListener("pointerup", onUp);
  renderer.domElement.addEventListener("pointermove", onMove);
  renderer.domElement.addEventListener("pointerleave", onLeave);
  renderer.domElement.style.cursor = "grab";

  // Sizing
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = container;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Pull back on narrow screens so the whole hall fits.
    camera.fov = w / h < 1 ? 52 : 38;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // Only render while on screen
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
      const needsRebuild =
        !current ||
        current.selectedId !== state.selectedId ||
        current.boothWidth !== state.boothWidth ||
        current.boothDepth !== state.boothDepth ||
        current.tables !== state.tables ||
        current.corner !== state.corner ||
        current.businessName !== state.businessName;
      current = state;
      paint();
      if (needsRebuild) rebuildDetailed();
    },
    focus(spotId) {
      const obj = spotId ? spotObjs.get(spotId) : null;
      if (!obj) return;
      const { spot } = obj;
      const angle = spot.corner ? THREE.MathUtils.degToRad(spot.facing) : spotRotation(spot);
      const dir = new THREE.Vector3(Math.sin(angle), 0, Math.cos(angle));
      const target = new THREE.Vector3(spot.x, 2, spot.z);
      const pos = target.clone().add(dir.multiplyScalar(22)).add(new THREE.Vector3(0, 21, 0));
      flyTo(pos, target);
    },
    resetView() {
      flyTo(HOME.pos.clone(), HOME.target.clone());
    },
    dispose() {
      renderer.setAnimationLoop(null);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      renderer.domElement.removeEventListener("pointermove", onMove);
      renderer.domElement.removeEventListener("pointerleave", onLeave);
      controls.dispose();
      disposeGroup(scene);
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
