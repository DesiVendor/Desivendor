"use client";

import type { KeyboardEvent } from "react";
import type { FloorPlan, Table } from "@/content/floor-plans/types";

type Props = {
  plan: FloorPlan;
  selected: Set<string>;
  pickable: Set<string>;
  bookings: Record<string, string>;
  onPick(id: string): void;
  labels: {
    title: string;
    entrance: string;
    stage: string;
    prayer: string;
    tableLabel(t: Table): string;
  };
};

/**
 * Top-down floor plan, drawn like the organizers' printed plan:
 * booked tables carry the vendor's name, open tables are buttons.
 */
export function FloorPlanSvg({ plan, selected, pickable, bookings, onPick, labels }: Props) {
  const pad = 1.5;
  const vb = `${-plan.width / 2 - pad} ${-plan.depth / 2 - pad} ${plan.width + pad * 2} ${plan.depth + pad * 2}`;

  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPick(id);
    }
  };

  // Each vendor's name is written once, beside their first table.
  const named = new Set<string>();

  return (
    <svg viewBox={vb} role="group" aria-label={labels.title} className="h-full w-full select-none">
      <rect
        x={-plan.width / 2}
        y={-plan.depth / 2}
        width={plan.width}
        height={plan.depth}
        fill="var(--color-hall-floor)"
      />
      {[...plan.walls, ...plan.innerWalls].map(([x1, z1, x2, z2], i) => (
        <line key={i} x1={x1} y1={z1} x2={x2} y2={z2} stroke="var(--color-night)" strokeWidth={0.55} strokeLinecap="square" />
      ))}
      {plan.doors.map((d, i) => (
        <g key={i} aria-hidden="true">
          <rect
            x={d.along === "x" ? d.x - d.width / 2 : d.x - 0.5}
            y={d.along === "x" ? d.z - 0.5 : d.z - d.width / 2}
            width={d.along === "x" ? d.width : 1}
            height={d.along === "x" ? 1 : d.width}
            fill={d.kind === "entrance" ? "var(--color-marigold)" : "var(--color-door)"}
          />
          {d.kind === "entrance" && (
            <text
              x={d.x + 1.6}
              y={d.z}
              fontSize={1.2}
              fontWeight={700}
              fill="var(--color-night)"
              textAnchor="middle"
              transform={`rotate(-90 ${d.x + 1.6} ${d.z})`}
            >
              {labels.entrance}
            </text>
          )}
        </g>
      ))}
      {plan.stage && (
        <g aria-hidden="true">
          <rect
            x={plan.stage.x - plan.stage.width / 2}
            y={plan.stage.z - plan.stage.depth / 2}
            width={plan.stage.width}
            height={plan.stage.depth}
            fill="var(--color-rani)"
          />
          <text
            x={plan.stage.x}
            y={plan.stage.z}
            fontSize={1.3}
            fontWeight={700}
            fill="var(--color-paper)"
            textAnchor="middle"
            dominantBaseline="middle"
            transform={`rotate(-90 ${plan.stage.x} ${plan.stage.z})`}
          >
            {labels.stage}
          </text>
        </g>
      )}
      {plan.fixtures.map((f, i) =>
        f.kind === "prayer" ? (
          <g key={i} aria-hidden="true">
            <rect
              x={f.x - f.width / 2}
              y={f.z - f.depth / 2}
              width={f.width}
              height={f.depth}
              fill="var(--color-prayer-soft)"
              stroke="var(--color-prayer)"
              strokeWidth={0.15}
            />
            <text
              x={f.x}
              y={f.z}
              fontSize={Math.min(1.1, Math.max(f.width, f.depth) / 7)}
              fontWeight={700}
              fill="var(--color-prayer)"
              textAnchor="middle"
              dominantBaseline="middle"
              transform={f.depth > f.width ? `rotate(-90 ${f.x} ${f.z})` : undefined}
            >
              {labels.prayer}
            </text>
          </g>
        ) : (
          <rect key={i} x={f.x - f.width / 2} y={f.z - f.depth / 2} width={f.width} height={f.depth} fill="var(--color-marigold-soft)" aria-hidden="true" />
        ),
      )}

      {plan.tables.map((t) => {
        const sideways = t.facing === 90 || t.facing === 270;
        const w = sideways ? t.depth : t.width;
        const h = sideways ? t.width : t.depth;
        const vendor = bookings[t.id];
        const isSelected = selected.has(t.id);
        const canPick = !vendor && pickable.has(t.id);
        const fill = isSelected
          ? "var(--color-marigold)"
          : vendor
            ? "var(--color-tile-taken)"
            : canPick
              ? "var(--color-paper)"
              : "var(--color-tile-nofit)";
        const showName = vendor && !named.has(vendor);
        if (vendor) named.add(vendor);
        // Name goes on the aisle side of the table
        const a = (t.facing * Math.PI) / 180;
        const nx = t.x + Math.sin(a) * (t.depth / 2 + 0.9);
        const nz = t.z + Math.cos(a) * (t.depth / 2 + 0.9);
        const body = (
          <>
            <rect
              x={t.x - w / 2}
              y={t.z - h / 2}
              width={w}
              height={h}
              rx={0.2}
              fill={fill}
              stroke="var(--color-night)"
              strokeWidth={isSelected ? 0.3 : 0.15}
            />
            <text
              x={t.x}
              y={t.z + 0.4}
              textAnchor="middle"
              fontSize={1.1}
              fontWeight={800}
              fill={vendor ? "var(--color-paper)" : "var(--color-night)"}
              pointerEvents="none"
            >
              {t.id}
            </text>
          </>
        );
        return (
          <g key={t.id}>
            {vendor ? (
              <g aria-label={labels.tableLabel(t)} role="img" onClick={() => onPick(t.id)} className="cursor-help">
                {body}
              </g>
            ) : (
              <g
                role="button"
                tabIndex={canPick ? 0 : -1}
                aria-pressed={isSelected}
                aria-disabled={!canPick || undefined}
                aria-label={labels.tableLabel(t)}
                onClick={() => onPick(t.id)}
                onKeyDown={(e) => onKey(e, t.id)}
                className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-focus [&:focus-visible>rect]:[stroke-width:0.45]"
              >
                {body}
              </g>
            )}
            {showName && (
              <text
                x={nx}
                y={nz + (sideways ? 0 : 0.35)}
                textAnchor="middle"
                dominantBaseline={sideways ? "middle" : "auto"}
                fontSize={0.95}
                fontWeight={600}
                fill="var(--color-night)"
                pointerEvents="none"
                transform={sideways ? `rotate(-90 ${nx} ${nz})` : undefined}
                aria-hidden="true"
              >
                {vendor}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
