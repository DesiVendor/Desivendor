"use client";

import type { KeyboardEvent } from "react";
import type { FloorPlan, Spot } from "@/content/floor-plans/types";

type Props = {
  plan: FloorPlan;
  selectedId: string | null;
  fitIds: Set<string>;
  takenIds: Set<string>;
  onPick(id: string): void;
  labels: {
    title: string;
    entrance: string;
    zones: Record<string, string>;
    spotLabel(spot: Spot): string;
  };
};

/** Top-down floor plan. Every spot is a keyboard-focusable button. */
export function FloorPlanSvg({ plan, selectedId, fitIds, takenIds, onPick, labels }: Props) {
  const pad = 2;
  const vb = `${-plan.width / 2 - pad} ${-plan.depth / 2 - pad} ${plan.width + pad * 2} ${plan.depth + pad * 2 + 2}`;
  const door = plan.entrance;

  const onKey = (e: KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onPick(id);
    }
  };

  return (
    <svg viewBox={vb} role="group" aria-label={labels.title} className="h-full w-full select-none">
      {/* Room */}
      <rect
        x={-plan.width / 2}
        y={-plan.depth / 2}
        width={plan.width}
        height={plan.depth}
        rx={0.6}
        fill="var(--color-hall-floor)"
        stroke="var(--color-night)"
        strokeWidth={0.5}
      />
      {/* Entrance gap */}
      <rect x={door.x - door.width / 2} y={plan.depth / 2 - 0.4} width={door.width} height={0.8} fill="var(--color-hall-floor)" />
      <text x={door.x} y={plan.depth / 2 + 2.6} textAnchor="middle" fontSize={1.6} fontWeight={600} fill="var(--color-night)">
        {labels.entrance}
      </text>

      {/* Zones */}
      {plan.zones.map((z) => (
        <g key={z.id} aria-hidden="true">
          <rect
            x={z.x - z.width / 2}
            y={z.z - z.depth / 2}
            width={z.width}
            height={z.depth}
            rx={0.6}
            fill={z.kind === "food" ? "var(--color-marigold-soft)" : z.kind === "kids" ? "var(--color-kids)" : "var(--color-night)"}
          />
          <text
            x={z.x}
            y={z.kind === "welcome" ? z.z - z.depth / 2 - 0.8 : z.z + 0.5}
            textAnchor="middle"
            fontSize={1.3}
            fill="var(--color-night)"
          >
            {labels.zones[z.id] ?? z.id}
          </text>
        </g>
      ))}

      {/* Spots */}
      {plan.spots.map((spot) => {
        const selected = spot.id === selectedId;
        const taken = takenIds.has(spot.id);
        const fit = fitIds.has(spot.id);
        const fill = selected ? "var(--color-marigold)" : taken ? "var(--color-tile-taken)" : fit ? "var(--color-paper)" : "var(--color-tile-nofit)";
        const rotate = spot.corner ? 0 : -spot.facing;
        return (
          <g
            key={spot.id}
            role="button"
            tabIndex={0}
            aria-pressed={selected}
            aria-disabled={taken || !fit || undefined}
            aria-label={labels.spotLabel(spot)}
            onClick={() => onPick(spot.id)}
            onKeyDown={(e) => onKey(e, spot.id)}
            className="cursor-pointer outline-none [&:focus-visible>rect]:stroke-focus [&:focus-visible>rect]:[stroke-width:0.8]"
          >
            <rect
              x={spot.x - spot.width / 2}
              y={spot.z - spot.depth / 2}
              width={spot.width}
              height={spot.depth}
              rx={0.4}
              fill={fill}
              stroke="var(--color-night)"
              strokeWidth={selected ? 0.5 : 0.25}
              transform={`rotate(${rotate} ${spot.x} ${spot.z})`}
            />
            <text
              x={spot.x}
              y={spot.z + 0.6}
              textAnchor="middle"
              fontSize={1.8}
              fontWeight={700}
              fill={selected ? "var(--color-midnight)" : fit && !taken ? "var(--color-night)" : "var(--color-muted)"}
              pointerEvents="none"
            >
              {spot.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
