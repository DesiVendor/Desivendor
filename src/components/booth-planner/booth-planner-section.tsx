"use client";

import { useEffect, useRef, useState } from "react";
import type { BoothType, FloorPlan } from "@/content/floor-plans/types";
import { formatCad } from "@/content/floor-plans/booth-types";
import { fill } from "@/lib/fill";
import { VendorRegistrationForm, type EventOption, type PickedBooth } from "@/components/forms/forms";
import type { FormLabels } from "@/components/forms/fields";
import { BoothPlanner, type BoothChoice, type PlannerLabels } from "./booth-planner";

type Props = {
  locale: "en" | "fr";
  eventSlug: string;
  plan: FloorPlan | null;
  /** The food stall room, when the venue has one. */
  foodPlan?: FloorPlan | null;
  boothTypes: BoothType[];
  bookings: Record<string, string>;
  eventTitle: string;
  plannerLabels: PlannerLabels & { formBooth: string; formChange: string; formNoSpot: string };
  formLabels: FormLabels;
  events: EventOption[];
  headings: { planner: string; plannerIntro: string; disclaimer: string; form: string; formIntro: string };
};

/**
 * Booth planner and vendor registration form on an event page.
 * Choosing "Reserve these tables" fills the form and scrolls down to it.
 */
export function BoothPlannerSection({
  locale,
  eventSlug,
  plan,
  foodPlan,
  boothTypes,
  bookings,
  eventTitle,
  plannerLabels,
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

  const L = plannerLabels;
  const picked: PickedBooth | null = booth
    ? {
        type: booth.type,
        tables: booth.tables,
        summary: [
          boothTypes.find((b) => b.id === booth.type)?.name[locale],
          booth.tables.length === 1
            ? fill(L.tableSingle, { id: booth.tables[0] })
            : booth.tables.length === 2
              ? fill(L.tablesList, { a: booth.tables[0], b: booth.tables[1] })
              : L.formNoSpot,
          `${formatCad(booth.priceCad, locale)} CAD`,
        ].join(", "),
      }
    : null;

  return (
    <>
      {plan && (
        <section id="plan" aria-labelledby="plan-title" className="section-m scroll-mt-24 border-t border-line bg-paper">
          <div className="container-desi">
            <div className="max-w-3xl">
              <h2 id="plan-title" className="text-section text-night">
                {headings.planner}
              </h2>
              <p className="mt-5 text-lead text-ink/85">{headings.plannerIntro}</p>
              <p className="mt-2 text-sm text-muted">{headings.disclaimer}</p>
            </div>
            <div className="mt-10">
              <BoothPlanner
                locale={locale}
                plans={{ hall: plan, food: foodPlan }}
                boothTypes={boothTypes}
                bookings={bookings}
                eventTitle={eventTitle}
                labels={plannerLabels}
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
        className="section-m scroll-mt-20 border-t border-line bg-mist"
      >
        <div className="container-desi grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h2 id="register-title" className="text-section text-night">
                {headings.form}
              </h2>
              <p className="mt-5 text-lead text-ink/85">{headings.formIntro}</p>
            </div>
          </div>
          <div className="border-t-4 border-marigold pt-8 lg:col-span-7 lg:col-start-6">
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
