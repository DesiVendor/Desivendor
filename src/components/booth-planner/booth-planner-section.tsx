"use client";

import { useEffect, useRef, useState } from "react";
import type { BoothType, FloorPlan } from "@/content/floor-plans/types";
import { VendorRegistrationForm, type EventOption, type PickedBooth } from "@/components/forms/forms";
import type { FormLabels } from "@/components/forms/fields";
import { BoothPlanner, type BoothChoice, type PlannerLabels } from "./booth-planner";

type Props = {
  locale: "en" | "fr";
  eventSlug: string;
  plan: FloorPlan | null;
  boothTypes: BoothType[];
  takenSpots: string[];
  plannerLabels: PlannerLabels & { formBooth: string; formChange: string; formNoSpot: string };
  zoneLabels: Record<string, string>;
  formLabels: FormLabels;
  events: EventOption[];
  headings: { planner: string; plannerIntro: string; disclaimer: string; form: string; formIntro: string };
};

/**
 * Booth planner and vendor registration form on an event page.
 * Choosing "Reserve this booth" fills the form and scrolls down to it.
 */
export function BoothPlannerSection({
  locale,
  eventSlug,
  plan,
  boothTypes,
  takenSpots,
  plannerLabels,
  zoneLabels,
  formLabels,
  events,
  headings,
}: Props) {
  const [booth, setBooth] = useState<BoothChoice | null>(null);
  const [scrollRequest, setScrollRequest] = useState(0);
  const formRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!scrollRequest || !formRef.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    formRef.current.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    // Move keyboard focus to the first field once the scroll has started.
    const t = window.setTimeout(() => {
      formRef.current?.querySelector<HTMLInputElement>('input[name="businessName"]')?.focus({ preventScroll: true });
    }, reduce ? 0 : 450);
    return () => window.clearTimeout(t);
  }, [scrollRequest]);

  const unit = locale === "fr" ? "pi" : "ft";
  const picked: PickedBooth | null = booth
    ? {
        type: booth.type,
        width: booth.width,
        depth: booth.depth,
        spot: booth.spot,
        summary: [
          boothTypes.find((b) => b.id === booth.type)?.name[locale],
          `${booth.width} × ${booth.depth} ${unit}`,
          booth.spot ?? plannerLabels.formNoSpot,
        ].join(" · "),
      }
    : null;

  return (
    <>
      {plan && (
        <section id="plan" aria-labelledby="plan-title" className="scroll-mt-24 border-t border-line bg-white py-16 sm:py-24">
          <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h2 id="plan-title" className="text-4xl leading-tight text-night sm:text-5xl">
                {headings.planner}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-ink/85">{headings.plannerIntro}</p>
              <p className="mt-2 text-sm text-muted">{headings.disclaimer}</p>
            </div>
            <div className="mt-10">
              <BoothPlanner
                locale={locale}
                plan={plan}
                boothTypes={boothTypes}
                takenSpots={takenSpots}
                labels={plannerLabels}
                zoneLabels={zoneLabels}
                initial={booth}
                onReserve={(choice) => {
                  setBooth(choice);
                  setScrollRequest((n) => n + 1);
                }}
                onSkip={() => setScrollRequest((n) => n + 1)}
              />
            </div>
          </div>
        </section>
      )}

      <section
        id="register"
        ref={formRef}
        aria-labelledby="register-title"
        className="scroll-mt-20 bg-mist py-16 sm:py-24"
      >
        <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 id="register-title" className="text-4xl leading-tight text-night sm:text-5xl">
            {headings.form}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-ink/85">{headings.formIntro}</p>
          <div className="mt-10 rounded-[var(--radius-card)] bg-white p-6 shadow-[0_12px_40px_-24px_rgb(22_34_74/0.35)] sm:p-10">
            <VendorRegistrationForm
              locale={locale}
              labels={formLabels}
              events={events}
              defaultEvents={[eventSlug]}
              booth={picked}
              boothLabels={plan ? { title: plannerLabels.formBooth, change: plannerLabels.formChange, changeHref: "#plan" } : undefined}
            />
          </div>
        </div>
      </section>
    </>
  );
}
