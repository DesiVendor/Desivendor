"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Localized } from "@/i18n/config";
import type { BoothType, BoothTypeId, FloorPlan, Spot } from "@/content/floor-plans/types";
import { customLimits, fits, ftToM, tablesForWidth } from "@/content/floor-plans/booth-types";
import { cx } from "@/components/ui/primitives";
import { fill } from "@/lib/fill";
import { FloorPlanSvg } from "./floor-plan-svg";
import type { HallScene } from "./hall-scene";

export type BoothChoice = {
  type: BoothTypeId;
  width: number;
  depth: number;
  spot: string | null;
};

export type PlannerLabels = {
  title: string;
  intro: string;
  disclaimer: string;
  view3d: string;
  viewPlan: string;
  viewLabel: string;
  hint3d: string;
  hintPlan: string;
  loading3d: string;
  resetView: string;
  step1: string;
  step2: string;
  customWidth: string;
  customDepth: string;
  spotSelect: string;
  spotSelectPlaceholder: string;
  fitsCount: string;
  noFitting: string;
  tooSmall: string;
  cornerOnly: string;
  takenSpot: string;
  legendSelected: string;
  legendAvailable: string;
  legendNoFit: string;
  legendTaken: string;
  summaryTitle: string;
  noSpotYet: string;
  reserveCta: string;
  pickFirst: string;
  skipCta: string;
  reserveNote: string;
  selected: string;
  hovering: string;
  yourBusiness: string;
  entrance: string;
  zoneNames: Record<Spot["zone"], string>;
  spotOption: string;
  planTitle: string;
  range: string;
};

type Props = {
  locale: "en" | "fr";
  plan: FloorPlan;
  boothTypes: BoothType[];
  takenSpots: string[];
  labels: PlannerLabels;
  /** Names for the food, kids and welcome zones. */
  zoneLabels: Record<string, string>;
  initial?: BoothChoice | null;
  onReserve(choice: BoothChoice): void;
  onSkip(): void;
};


const pick = (v: Localized, locale: "en" | "fr") => v[locale];

let webglSupport: boolean | undefined;
function hasWebGL() {
  if (webglSupport === undefined) {
    try {
      const c = document.createElement("canvas");
      webglSupport = Boolean(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webglSupport = false;
    }
  }
  return webglSupport;
}
const noSubscribe = () => () => {};

export function BoothPlanner({ locale, plan, boothTypes, takenSpots, labels, zoneLabels, initial, onReserve, onSkip }: Props) {
  const [typeId, setTypeId] = useState<BoothTypeId>(initial?.type ?? "single");
  const [customW, setCustomW] = useState(initial?.type === "custom" ? initial.width : 10);
  const [customD, setCustomD] = useState(initial?.type === "custom" ? initial.depth : 6);
  const [spotId, setSpotId] = useState<string | null>(initial?.spot ?? null);
  const [chosenView, setView] = useState<"3d" | "plan">("3d");
  // Browsers without WebGL get the floor plan only.
  const webgl = useSyncExternalStore(noSubscribe, hasWebGL, () => true);
  const view = webgl ? chosenView : "plan";
  const [sceneReady, setSceneReady] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [message, setMessage] = useState<string>("");
  const [announce, setAnnounce] = useState("");

  const ids = { step1: useId(), step2: useId(), spot: useId(), w: useId(), d: useId(), msg: useId() };

  const type = boothTypes.find((b) => b.id === typeId) ?? boothTypes[1];
  const width = typeId === "custom" ? customW : type.width;
  const depth = typeId === "custom" ? customD : type.depth;
  const tables = typeId === "custom" ? tablesForWidth(width) : type.tables;

  const takenIds = useMemo(() => new Set(takenSpots), [takenSpots]);
  const fitIds = useMemo(
    () => new Set(plan.spots.filter((s) => fits(typeId, width, depth, s)).map((s) => s.id)),
    [plan.spots, typeId, width, depth],
  );
  const spotById = useMemo(() => new Map(plan.spots.map((s) => [s.id, s])), [plan.spots]);
  const available = plan.spots.filter((s) => fitIds.has(s.id) && !takenIds.has(s.id));

  const where = (s: Spot) => labels.zoneNames[s.zone];
  const spotLabel = (s: Spot) => fill(labels.spotOption, { id: s.id, where: where(s), w: s.width, d: s.depth });

  // If the booth changes and the chosen spot no longer fits, the choice is set aside (and explained).
  const chosen = spotId ? spotById.get(spotId) ?? null : null;
  const selectedSpot = chosen && fitIds.has(chosen.id) && !takenIds.has(chosen.id) ? chosen : null;
  const dropNote =
    chosen && !selectedSpot
      ? typeId === "corner"
        ? labels.cornerOnly
        : fill(labels.tooSmall, { id: chosen.id, w: chosen.width, d: chosen.depth })
      : "";
  const shownMessage = message || dropNote;

  const choose = useCallback(
    (id: string) => {
      const s = spotById.get(id);
      if (!s) return;
      if (takenIds.has(id)) {
        setMessage(fill(labels.takenSpot, { id }));
        return;
      }
      if (!fitIds.has(id)) {
        setMessage(typeId === "corner" ? labels.cornerOnly : fill(labels.tooSmall, { id, w: s.width, d: s.depth }));
        return;
      }
      setMessage("");
      setSpotId(id);
      setAnnounce(fill(labels.selected, { id, where: labels.zoneNames[s.zone] }));
    },
    [spotById, takenIds, fitIds, typeId, labels],
  );

  // ---- 3D scene lifecycle ----
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HallScene | null>(null);
  const chooseRef = useRef(choose);
  useEffect(() => {
    chooseRef.current = choose;
  }, [choose]);

  useEffect(() => {
    if (view !== "3d" || !webgl || !mountRef.current) return;
    let cancelled = false;
    const el = mountRef.current;
    import("./hall-scene").then(({ createHallScene }) => {
      if (cancelled) return;
      sceneRef.current = createHallScene(
        el,
        plan,
        { entrance: labels.entrance, zones: zoneLabels, banner: labels.yourBusiness },
        { onPick: (id) => chooseRef.current(id), onHover: setHoverId },
      );
      setSceneReady(true);
    });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
      setSceneReady(false);
    };
  }, [view, webgl, plan, labels.entrance, labels.yourBusiness, zoneLabels]);

  useEffect(() => {
    sceneRef.current?.update({
      selectedId: selectedSpot?.id ?? null,
      boothWidth: width,
      boothDepth: depth,
      tables,
      corner: typeId === "corner",
      fitIds,
      takenIds,
      businessName: "",
    });
  }, [sceneReady, selectedSpot, width, depth, tables, typeId, fitIds, takenIds]);

  const lastFocused = useRef<string | null>(null);
  useEffect(() => {
    const id = selectedSpot?.id ?? null;
    if (sceneReady && id && id !== lastFocused.current) {
      sceneRef.current?.focus(id);
      lastFocused.current = id;
    }
  }, [sceneReady, selectedSpot]);

  const hoverSpot = hoverId ? spotById.get(hoverId) : null;

  const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(v) || min));

  return (
    <div className="grid gap-8 lg:grid-cols-[1.45fr_1fr] lg:gap-10">
      {/* Viewer */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {webgl ? (
            <div role="radiogroup" aria-label={labels.viewLabel} className="inline-flex rounded-full border border-field bg-mist p-1">
              {(["3d", "plan"] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={view === v}
                  onClick={() => setView(v)}
                  className={cx(
                    "min-h-11 rounded-full px-4 text-sm font-semibold transition-colors",
                    view === v ? "bg-night text-white" : "text-night hover:bg-white",
                  )}
                >
                  {v === "3d" ? labels.view3d : labels.viewPlan}
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
          {view === "3d" && sceneReady && (
            <button
              type="button"
              onClick={() => sceneRef.current?.resetView()}
              className="inline-flex min-h-11 items-center text-sm font-semibold text-night underline underline-offset-4"
            >
              {labels.resetView}
            </button>
          )}
        </div>

        <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-stage sm:aspect-[16/11]">
          {view === "3d" ? (
            <>
              <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />
              {!sceneReady && (
                <div className="absolute inset-0 flex items-center justify-center text-muted">{labels.loading3d}</div>
              )}
              {hoverSpot && (
                <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-sm font-medium text-night shadow">
                  {fill(labels.hovering, { id: hoverSpot.id, w: hoverSpot.width, d: hoverSpot.depth, where: where(hoverSpot) })}
                </div>
              )}
            </>
          ) : (
            <div className="absolute inset-0 p-2 sm:p-4">
              <FloorPlanSvg
                plan={plan}
                selectedId={selectedSpot?.id ?? null}
                fitIds={fitIds}
                takenIds={takenIds}
                onPick={choose}
                labels={{ title: labels.planTitle, entrance: labels.entrance, zones: zoneLabels, spotLabel }}
              />
            </div>
          )}
        </div>

        <p className="mt-3 text-sm text-muted">{view === "3d" ? labels.hint3d : labels.hintPlan}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink" aria-label="Legend">
          {[
            { c: "bg-marigold", t: labels.legendSelected },
            { c: "bg-white ring-1 ring-night/30", t: labels.legendAvailable },
            { c: "bg-tile-nofit", t: labels.legendNoFit },
            ...(takenIds.size ? [{ c: "bg-tile-taken", t: labels.legendTaken }] : []),
          ].map((l) => (
            <li key={l.t} className="inline-flex items-center gap-2">
              <span className={cx("h-3.5 w-3.5 rounded-sm", l.c)} aria-hidden="true" />
              {l.t}
            </li>
          ))}
        </ul>
      </div>

      {/* Controls */}
      <div className="min-w-0 space-y-8">
        <fieldset>
          <legend id={ids.step1} className="flex items-center gap-3 font-display text-2xl text-night">
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-night font-sans text-base font-bold text-white">
              1
            </span>
            {labels.step1}
          </legend>
          <div className="mt-4 grid gap-2.5">
            {boothTypes.map((b) => {
              const active = b.id === typeId;
              const bw = b.id === "custom" ? customW : b.width;
              const bd = b.id === "custom" ? customD : b.depth;
              return (
                <label
                  key={b.id}
                  className={cx(
                    "flex cursor-pointer gap-3 rounded-xl border px-4 py-3 transition-colors",
                    active ? "border-night bg-mist" : "border-field hover:border-night",
                  )}
                >
                  <input
                    type="radio"
                    name="booth-type"
                    value={b.id}
                    checked={active}
                    onChange={() => {
                      setTypeId(b.id);
                      setMessage("");
                    }}
                    className="mt-1 h-4 w-4 shrink-0 accent-[var(--color-night)]"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <span className="font-semibold text-night">{pick(b.name, locale)}</span>
                      <span className="text-sm tabular-nums text-muted">
                        {bw} × {bd} {locale === "fr" ? "pi" : "ft"} ({ftToM(bw)} × {ftToM(bd)} m)
                      </span>
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">{pick(b.blurb, locale)}</span>
                  </span>
                </label>
              );
            })}
          </div>

          {typeId === "custom" && (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                { id: ids.w, label: labels.customWidth, value: customW, set: setCustomW, min: customLimits.minWidth, max: customLimits.maxWidth },
                { id: ids.d, label: labels.customDepth, value: customD, set: setCustomD, min: customLimits.minDepth, max: customLimits.maxDepth },
              ].map((f) => (
                <div key={f.id}>
                  <label htmlFor={f.id} className="block text-sm font-semibold text-night">
                    {f.label}
                  </label>
                  <input
                    id={f.id}
                    type="number"
                    inputMode="numeric"
                    min={f.min}
                    max={f.max}
                    step={1}
                    value={f.value}
                    onChange={(e) => f.set(clamp(Number(e.target.value), f.min, f.max))}
                    className="mt-1 block w-full rounded-xl border border-field bg-white px-4 py-2.5 text-base tabular-nums focus:border-night focus:outline-none focus:ring-2 focus:ring-marigold"
                  />
                  <span className="mt-1 block text-xs text-muted">
                    {fill(labels.range, { min: f.min, max: f.max })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </fieldset>

        <div>
          <h3 id={ids.step2} className="flex items-center gap-3 font-display text-2xl text-night">
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-night font-sans text-base font-bold text-white">
              2
            </span>
            {labels.step2}
          </h3>
          <p className="mt-2 text-sm text-muted">
            {available.length ? fill(labels.fitsCount, { n: available.length }) : labels.noFitting}
          </p>
          <label htmlFor={ids.spot} className="mt-3 block text-sm font-semibold text-night">
            {labels.spotSelect}
          </label>
          <select
            id={ids.spot}
            value={selectedSpot?.id ?? ""}
            onChange={(e) => e.target.value && choose(e.target.value)}
            aria-describedby={shownMessage ? ids.msg : undefined}
            className="mt-1 block w-full rounded-xl border border-field bg-white px-4 py-3 text-base focus:border-night focus:outline-none focus:ring-2 focus:ring-marigold"
          >
            <option value="">{labels.spotSelectPlaceholder}</option>
            {available.map((s) => (
              <option key={s.id} value={s.id}>
                {spotLabel(s)}
              </option>
            ))}
          </select>
          {shownMessage && (
            <p id={ids.msg} role="status" className="mt-2 text-sm font-semibold text-rani">
              {shownMessage}
            </p>
          )}
        </div>

        {/* Summary */}
        <div className="on-dark rounded-[var(--radius-card)] bg-night p-6 text-white">
          <p className="text-sm font-semibold text-marigold-soft">{labels.summaryTitle}</p>
          <p className="mt-1 font-display text-2xl">
            {pick(type.name, locale)}, {width} × {depth} {locale === "fr" ? "pi" : "ft"}
          </p>
          <p className="mt-1 text-white/80">
            {selectedSpot ? `${selectedSpot.id}, ${where(selectedSpot)}` : labels.noSpotYet}
          </p>
          <button
            type="button"
            disabled={!selectedSpot}
            onClick={() => selectedSpot && onReserve({ type: typeId, width, depth, spot: selectedSpot.id })}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-marigold px-6 font-semibold text-midnight transition-colors hover:bg-marigold-hover active:bg-marigold-press disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/70"
          >
            {selectedSpot ? labels.reserveCta : labels.pickFirst}
          </button>
          <p className="mt-3 text-sm text-white/70">{labels.reserveNote}</p>
          <button
            type="button"
            onClick={onSkip}
            className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-marigold-soft underline underline-offset-4"
          >
            {labels.skipCta}
          </button>
        </div>
        <p className="sr-only" role="status" aria-live="polite">
          {announce}
        </p>
      </div>
    </div>
  );
}
