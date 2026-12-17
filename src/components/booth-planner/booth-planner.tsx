"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { Localized } from "@/i18n/config";
import type { BoothArea, BoothType, BoothTypeId, FloorPlan, Table } from "@/content/floor-plans/types";
import { cornerOf, formatCad } from "@/content/floor-plans/booth-types";
import { cx } from "@/components/ui/primitives";
import { fill } from "@/lib/fill";
import { FloorPlanSvg } from "./floor-plan-svg";
import type { HallScene } from "./hall-scene";

export type BoothChoice = {
  type: BoothTypeId;
  tables: string[];
  priceCad: number;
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
  step2Single: string;
  step2Double: string;
  step2Corner: string;
  availableCount: string;
  noneLeft: string;
  noCornersLeft: string;
  bookedBy: string;
  cornerOnlyAsPair: string;
  notACorner: string;
  notSideBySide: string;
  legendSelected: string;
  legendAvailable: string;
  legendBooked: string;
  legendNotForType: string;
  summaryTitle: string;
  noTableYet: string;
  oneMore: string;
  tablesList: string;
  tableSingle: string;
  priceLabel: string;
  perEvent: string;
  reserveCta: string;
  pickFirst: string;
  skipCta: string;
  reserveNote: string;
  selected: string;
  hoverAvailable: string;
  hoverBooked: string;
  yourBooth: string;
  available: string;
  entrance: string;
  door: string;
  stage: string;
  tableOption: string;
  cornerOption: string;
  planTitle: string;
  tagline: string;
  and: string;
  areaLabel: string;
  areaHall: string;
  areaFood: string;
  planTitleFood: string;
  prayer: string;
};

type Props = {
  locale: "en" | "fr";
  /** The main hall, and the food stall room when the venue has one. */
  plans: { hall: FloorPlan; food?: FloorPlan | null };
  boothTypes: BoothType[];
  bookings: Record<string, string>;
  eventTitle: string;
  labels: PlannerLabels;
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

/** Two tables sit side by side when they face the same way and nearly touch. */
function sideBySide(a: Table, b: Table) {
  if (a.facing !== b.facing) return false;
  const along = a.facing === 90 || a.facing === 270 ? Math.abs(a.z - b.z) : Math.abs(a.x - b.x);
  const across = a.facing === 90 || a.facing === 270 ? Math.abs(a.x - b.x) : Math.abs(a.z - b.z);
  return across < 1 && along <= (a.width + b.width) / 2 + 1.5;
}

export function BoothPlanner({ locale, plans, boothTypes: allTypes, bookings, eventTitle, labels, initial, onReserve, onSkip }: Props) {
  const [typeId, setTypeId] = useState<BoothTypeId>(initial?.type ?? "single");
  const [picked, setPicked] = useState<string[]>(initial?.tables ?? []);
  const [chosenView, setView] = useState<"3d" | "plan">("3d");
  const webgl = useSyncExternalStore(noSubscribe, hasWebGL, () => true);
  const view = webgl ? chosenView : "plan";
  const [sceneReady, setSceneReady] = useState(false);
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [announce, setAnnounce] = useState("");
  const ids = { step2: useId(), msg: useId() };

  const boothTypes = useMemo(() => allTypes.filter((b) => b.area === "hall" || plans.food), [allTypes, plans.food]);
  const type = boothTypes.find((b) => b.id === typeId) ?? boothTypes[0];
  const area: BoothArea = type.area;
  const plan = (area === "food" && plans.food) || plans.hall;
  const areas: BoothArea[] = plans.food ? ["hall", "food"] : ["hall"];
  const switchArea = (a: BoothArea) => {
    if (a === area) return;
    const first = boothTypes.find((b) => b.area === a);
    if (first) setTypeId(first.id);
    setMessage("");
  };
  const tableById = useMemo(() => new Map(plan.tables.map((t) => [t.id, t])), [plan.tables]);
  const isBooked = useCallback((id: string) => Boolean(bookings[id]), [bookings]);

  const openCorners = useMemo(
    () => plan.corners.filter((c) => c.tables.every((id) => !isBooked(id))),
    [plan.corners, isBooked],
  );
  const pickable = useMemo(() => {
    if (typeId === "corner") return new Set(openCorners.flatMap((c) => c.tables));
    return new Set(plan.tables.filter((t) => !isBooked(t.id) && !cornerOf(plan, t.id)).map((t) => t.id));
  }, [typeId, openCorners, plan, isBooked]);

  // Tables picked for another booth type are set aside when the type changes.
  const selection = useMemo(() => picked.filter((id) => pickable.has(id)).slice(0, type.tables), [picked, pickable, type.tables]);
  const selectedSet = useMemo(() => new Set(selection), [selection]);
  const complete = selection.length === type.tables;

  const listTables = (list: string[]) =>
    list.length === 1 ? fill(labels.tableSingle, { id: list[0] }) : fill(labels.tablesList, { a: list[0], b: list[1] ?? "" });

  const choose = useCallback(
    (id: string) => {
      const vendor = bookings[id];
      if (vendor) {
        setMessage(fill(labels.bookedBy, { id, vendor }));
        return;
      }
      const corner = cornerOf(plan, id);
      if (typeId === "corner") {
        if (!corner) {
          setMessage(fill(labels.notACorner, { list: plan.corners.map((c) => c.tables.join(labels.and)).join(", ") }));
          return;
        }
        setMessage("");
        setPicked([...corner.tables]);
        setAnnounce(fill(labels.selected, { tables: fill(labels.tablesList, { a: corner.tables[0], b: corner.tables[1] }) }));
        return;
      }
      if (corner) {
        setMessage(fill(labels.cornerOnlyAsPair, { a: corner.tables[0], b: corner.tables[1] }));
        return;
      }
      setMessage("");
      setPicked((prev) => {
        const current = prev.filter((p) => pickable.has(p));
        let next: string[];
        if (current.includes(id)) next = current.filter((p) => p !== id);
        else if (type.tables === 1) next = [id];
        else next = [...current, id].slice(-type.tables);
        setAnnounce(next.length ? fill(labels.selected, { tables: next.join(labels.and) }) : "");
        return next;
      });
    },
    [bookings, plan, typeId, type.tables, pickable, labels],
  );

  // ---- 3D scene ----
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HallScene | null>(null);
  const chooseRef = useRef(choose);
  useEffect(() => {
    chooseRef.current = choose;
  }, [choose]);

  // The 3D view is made once and keeps every room it has shown, so switching
  // between the main hall and the food stalls swaps rooms instead of rebuilding.
  const planRef = useRef(plan);
  useEffect(() => {
    planRef.current = plan;
  }, [plan]);

  useEffect(() => {
    if (view !== "3d" || !webgl || !mountRef.current) return;
    let cancelled = false;
    const el = mountRef.current;
    import("./hall-scene").then(({ createHallScene }) => {
      if (cancelled) return;
      const scene = createHallScene(
        el,
        {
          entrance: labels.entrance,
          door: labels.door,
          stage: labels.stage,
          prayer: labels.prayer,
          available: labels.available,
          yourBooth: labels.yourBooth,
          eventTitle,
          tagline: labels.tagline,
        },
        { onPick: (id) => chooseRef.current(id), onHover: setHoverId },
      );
      scene.setPlan(planRef.current);
      sceneRef.current = scene;
      setSceneReady(true);
    });
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
      setSceneReady(false);
    };
  }, [view, webgl, eventTitle, labels]);

  useEffect(() => {
    if (sceneReady) sceneRef.current?.setPlan(plan);
  }, [sceneReady, plan]);

  useEffect(() => {
    sceneRef.current?.update({ selected: selectedSet, pickable, bookings });
  }, [sceneReady, selectedSet, pickable, bookings]);

  const lastFocus = useRef("");
  useEffect(() => {
    const key = selection.join(",");
    if (sceneReady && key && key !== lastFocus.current) {
      sceneRef.current?.focus(selection);
      lastFocus.current = key;
    }
  }, [sceneReady, selection]);

  const hoverTable = hoverId ? tableById.get(hoverId) : null;
  const tableLabel = (t: Table) =>
    bookings[t.id] ? fill(labels.hoverBooked, { id: t.id, vendor: bookings[t.id] }) : fill(labels.hoverAvailable, { id: t.id });

  const apart =
    type.tables === 2 &&
    typeId !== "corner" && selection.length === 2 && !sideBySide(tableById.get(selection[0])!, tableById.get(selection[1])!);

  const stepHint = typeId === "corner" ? labels.step2Corner : type.tables === 1 ? labels.step2Single : labels.step2Double;
  const options =
    typeId === "corner"
      ? openCorners.map((c) => ({ key: c.id, ids: c.tables as string[], label: fill(labels.cornerOption, { a: c.tables[0], b: c.tables[1] }) }))
      : plan.tables
          .filter((t) => pickable.has(t.id))
          .map((t) => ({ key: t.id, ids: [t.id], label: fill(labels.tableOption, { id: t.id }) }));

  const price = formatCad(type.priceCad, locale);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:gap-10">
      {/* Viewer */}
      <div className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            {areas.length > 1 && (
              <div role="radiogroup" aria-label={labels.areaLabel} className="inline-flex rounded-full border border-field bg-mist p-1">
                {areas.map((a) => (
                  <button
                    key={a}
                    type="button"
                    role="radio"
                    aria-checked={area === a}
                    onClick={() => switchArea(a)}
                    className={cx(
                      "min-h-11 rounded-full px-4 text-sm font-semibold transition-colors",
                      area === a ? "bg-marigold text-midnight" : "text-night hover:bg-white",
                    )}
                  >
                    {a === "hall" ? labels.areaHall : labels.areaFood}
                  </button>
                ))}
              </div>
            )}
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
            ) : null}
          </div>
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

        <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-stage sm:aspect-[3/2]">
          {view === "3d" ? (
            <>
              <div ref={mountRef} className="absolute inset-0" aria-hidden="true" />
              {!sceneReady && <div className="absolute inset-0 flex items-center justify-center text-muted">{labels.loading3d}</div>}
              {hoverTable && (
                <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-night shadow-float">
                  {tableLabel(hoverTable)}
                </div>
              )}
            </>
          ) : (
            <div className="absolute inset-0 p-2 sm:p-3">
              <FloorPlanSvg
                plan={plan}
                selected={selectedSet}
                pickable={pickable}
                bookings={bookings}
                onPick={choose}
                labels={{ title: area === "food" ? labels.planTitleFood : labels.planTitle, entrance: labels.entrance, stage: labels.stage, prayer: labels.prayer, tableLabel }}
              />
            </div>
          )}
        </div>

        <p className="mt-3 text-sm text-muted">{view === "3d" ? labels.hint3d : labels.hintPlan}</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink">
          {[
            { c: "bg-marigold", t: labels.legendSelected },
            { c: "bg-marigold-soft ring-1 ring-night/30", t: labels.legendAvailable },
            { c: "bg-night", t: labels.legendBooked },
            { c: "bg-tile-nofit", t: labels.legendNotForType },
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
          <legend className="flex items-center gap-3 font-display font-bold tracking-[-0.02em] text-2xl text-night">
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-night font-sans text-base font-bold text-white">
              1
            </span>
            {labels.step1}
          </legend>
          <div className="mt-4 grid gap-2.5">
            {boothTypes.map((b) => {
              const active = b.id === typeId;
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
                      <span className="font-semibold tabular-nums text-night">{formatCad(b.priceCad, locale)}</span>
                    </span>
                    <span className="mt-0.5 block text-sm text-muted">{pick(b.blurb, locale)}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div>
          <h3 id={ids.step2} className="flex items-center gap-3 font-display font-bold tracking-[-0.02em] text-2xl text-night">
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-full bg-night font-sans text-base font-bold text-white">
              2
            </span>
            {labels.step2}
          </h3>
          <p className="mt-2 text-sm text-muted">{stepHint}</p>
          {options.length === 0 ? (
            <p className="mt-3 rounded-xl bg-mist px-4 py-3 text-night">{typeId === "corner" ? labels.noCornersLeft : labels.noneLeft}</p>
          ) : (
            <>
              <p className="mt-1 text-sm text-muted">{fill(labels.availableCount, { n: options.length })}</p>
              <ul aria-labelledby={ids.step2} className="mt-3 flex flex-wrap gap-2">
                {options.map((o) => {
                  const on = o.ids.every((id) => selectedSet.has(id));
                  return (
                    <li key={o.key}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => choose(o.ids[0])}
                        className={cx(
                          "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border px-4 font-semibold tabular-nums transition-colors",
                          on ? "border-night bg-marigold text-midnight" : "border-field bg-white text-night hover:border-night",
                        )}
                      >
                        {o.label}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          {(message || apart) && (
            <p id={ids.msg} role="status" className="mt-3 text-sm font-semibold text-rani">
              {message || labels.notSideBySide}
            </p>
          )}
        </div>

        {/* Quote */}
        <div className="on-dark rounded-[var(--radius-card)] bg-night p-6 text-white">
          <h3 className="font-sans text-sm font-semibold text-marigold-soft">{labels.summaryTitle}</h3>
          <dl className="mt-2 space-y-1">
            <div>
              <dt className="sr-only">{labels.step1}</dt>
              <dd className="font-display font-bold tracking-[-0.02em] text-2xl">{pick(type.name, locale)}</dd>
            </div>
            <div>
              <dt className="sr-only">{labels.step2}</dt>
              <dd className="text-white/80">
                {selection.length === 0
                  ? labels.noTableYet
                  : complete
                    ? listTables(selection)
                    : fill(labels.oneMore, { tables: listTables(selection) })}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-white/15 pt-3">
              <dt className="text-white/80">{labels.priceLabel}</dt>
              <dd className="text-right">
                <span className="block font-display font-bold tracking-[-0.02em] text-4xl tabular-nums text-marigold-soft">{price} CAD</span>
                <span className="text-sm text-white/70">{labels.perEvent}</span>
              </dd>
            </div>
          </dl>
          <button
            type="button"
            disabled={!complete}
            onClick={() => complete && onReserve({ type: typeId, tables: selection, priceCad: type.priceCad })}
            className="mt-5 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-marigold px-6 font-semibold text-midnight transition-colors hover:bg-marigold-hover active:bg-marigold-press disabled:cursor-not-allowed disabled:bg-white/20 disabled:text-white/70"
          >
            {complete ? labels.reserveCta : labels.pickFirst}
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
