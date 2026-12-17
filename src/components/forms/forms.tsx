"use client";

import { track } from "@/lib/analytics";
import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { submitContactMessage, submitSponsorInquiry, submitVendorRegistration } from "@/app/actions";
import {
  boothSizes,
  initialFormState,
  sponsorInterests,
  vendorCategories,
  type FormState,
} from "@/lib/forms/options";
import { Button } from "@/components/ui/primitives";
import { CheckIcon } from "@/components/ui/icons";
import { CheckboxGroup, ConsentField, Honeypot, SelectField, TextField, type FormLabels } from "./fields";

export type EventOption = { value: string; label: string; detail?: string };

type Action = (state: FormState, data: FormData) => Promise<FormState>;

/** Shared form behaviour: pending state, error summary, success message and focus management. */
function FormFrame({
  action,
  locale,
  labels,
  submitLabel,
  successMessage,
  trackAs,
  children,
}: {
  action: Action;
  locale: string;
  labels: FormLabels;
  submitLabel: string;
  successMessage: string;
  /** Reported to Analytics as a lead when the form goes through. */
  trackAs: "vendor_registration" | "sponsor_inquiry" | "contact_message";
  children: (state: FormState) => ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, initialFormState);
  const statusRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status !== "idle") statusRef.current?.focus();
    if (state.status === "success") track("generate_lead", { form: trackAs });
  }, [state, trackAs]);

  if (state.status === "success") {
    return (
      <div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        className="flex items-start gap-4 rounded-[var(--radius-card)] bg-mist p-6 text-lg text-night"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-marigold text-midnight">
          <CheckIcon />
        </span>
        <p className="pt-1.5">{successMessage}</p>
      </div>
    );
  }

  const hasFieldErrors = state.errors && Object.keys(state.errors).length > 0;

  return (
    <form action={formAction} noValidate className="relative space-y-6">
      {state.status === "error" && (
        <div
          ref={statusRef}
          tabIndex={-1}
          role="alert"
          className="rounded-xl border-2 border-rani bg-white px-5 py-4 font-semibold text-rani"
        >
          {hasFieldErrors ? labels.errorFields : labels.errorGeneric}
        </div>
      )}
      <input type="hidden" name="locale" value={locale} />
      <Honeypot />
      {children(state)}
      <Button type="submit" disabled={pending} className="w-full sm:w-auto">
        {pending ? labels.sending : submitLabel}
      </Button>
    </form>
  );
}

/** Tick the event passed as ?event=<slug>, e.g. when coming from an event page. Keeps the page static. */
function usePreselectEvent() {
  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("event");
    if (!slug) return;
    const box = document.querySelector<HTMLInputElement>(`input[name="events"][value="${CSS.escape(slug)}"]`);
    if (box) box.checked = true;
  }, []);
}

const v = (state: FormState, key: string) => {
  const value = state.values?.[key];
  return typeof value === "string" ? value : undefined;
};
const list = (state: FormState, key: string) => {
  const value = state.values?.[key];
  return Array.isArray(value) ? value : [];
};

/** A booth picked with the booth planner on an event page. */
export type PickedBooth = {
  type: (typeof boothSizes)[number];
  /** Table numbers from the floor plan, e.g. ["22", "23"] */
  tables: string[];
  /** e.g. "Two tables, Tables 22 and 23, $500 CAD" */
  summary: string;
};

export function VendorRegistrationForm({
  locale,
  labels,
  events,
  defaultEvents = [],
  booth,
  boothLabels,
}: {
  locale: string;
  labels: FormLabels;
  events: EventOption[];
  /** Events ticked from the start, e.g. the event whose page the form is on. */
  defaultEvents?: string[];
  booth?: PickedBooth | null;
  boothLabels?: { title: string; change: string; changeHref: string };
}) {
  usePreselectEvent();
  return (
    <FormFrame
      action={submitVendorRegistration}
      locale={locale}
      labels={labels}
      submitLabel={labels.submitVendor}
      successMessage={labels.successVendor}
      trackAs="vendor_registration"
    >
      {(s) => (
        <>
          {booth && boothLabels && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-marigold bg-marigold-soft/40 px-5 py-4">
              <p>
                <span className="block text-sm font-semibold text-marigold-text">{boothLabels.title}</span>
                <span className="font-display font-bold tracking-[-0.02em] text-xl text-night">{booth.summary}</span>
              </p>
              <a href={boothLabels.changeHref} className="font-semibold text-night underline underline-offset-4">
                {boothLabels.change}
              </a>
            </div>
          )}
          <input type="hidden" name="boothTables" value={booth?.tables.join(",") ?? ""} />
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField name="businessName" label={labels.businessName} labels={labels} required autoComplete="organization" defaultValue={v(s, "businessName")} error={s.errors?.businessName} />
            <TextField name="contactName" label={labels.contactName} labels={labels} required autoComplete="name" defaultValue={v(s, "contactName")} error={s.errors?.contactName} />
            <TextField name="email" type="email" label={labels.email} labels={labels} required autoComplete="email" inputMode="email" defaultValue={v(s, "email")} error={s.errors?.email} />
            <TextField name="phone" type="tel" label={labels.phone} labels={labels} autoComplete="tel" inputMode="tel" defaultValue={v(s, "phone")} error={s.errors?.phone} />
            <SelectField
              name="category"
              label={labels.category}
              labels={labels}
              required
              placeholder={labels.categoryPlaceholder}
              options={vendorCategories.map((c) => ({ value: c, label: labels.categories[c] }))}
              defaultValue={v(s, "category")}
              error={s.errors?.category}
            />
            <SelectField
              key={`booth-${booth?.type ?? ""}`}
              name="boothSize"
              label={labels.boothSize}
              labels={labels}
              required
              placeholder={labels.boothPlaceholder}
              options={boothSizes.map((b) => ({ value: b, label: labels.booths[b] }))}
              defaultValue={booth?.type ?? v(s, "boothSize")}
              error={s.errors?.boothSize}
            />
            <TextField name="website" type="url" label={labels.website} labels={labels} hint={labels.websiteHint} autoComplete="url" inputMode="url" defaultValue={v(s, "website")} error={s.errors?.website} />
            <TextField name="instagram" label={labels.instagram} labels={labels} hint={labels.instagramHint} autoCapitalize="none" defaultValue={v(s, "instagram")} error={s.errors?.instagram} />
          </div>
          <CheckboxGroup
            name="events"
            legend={labels.events}
            hint={labels.eventsHint}
            options={events}
            defaultValue={s.values ? list(s, "events") : defaultEvents}
            empty={labels.noEventsOpen}
          />
          <TextField name="message" multiline label={labels.message} labels={labels} defaultValue={v(s, "message")} error={s.errors?.message} />
          <ConsentField labels={labels} error={s.errors?.consent} defaultChecked={v(s, "consent") === "on"} />
        </>
      )}
    </FormFrame>
  );
}

export function SponsorInquiryForm({
  locale,
  labels,
  events,
}: {
  locale: string;
  labels: FormLabels;
  events: EventOption[];
}) {
  usePreselectEvent();
  return (
    <FormFrame
      action={submitSponsorInquiry}
      locale={locale}
      labels={labels}
      submitLabel={labels.submitSponsor}
      successMessage={labels.successSponsor}
      trackAs="sponsor_inquiry"
    >
      {(s) => (
        <>
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField name="company" label={labels.company} labels={labels} required autoComplete="organization" defaultValue={v(s, "company")} error={s.errors?.company} />
            <TextField name="contactName" label={labels.contactName} labels={labels} required autoComplete="name" defaultValue={v(s, "contactName")} error={s.errors?.contactName} />
            <TextField name="email" type="email" label={labels.email} labels={labels} required autoComplete="email" inputMode="email" defaultValue={v(s, "email")} error={s.errors?.email} />
            <TextField name="phone" type="tel" label={labels.phone} labels={labels} autoComplete="tel" inputMode="tel" defaultValue={v(s, "phone")} error={s.errors?.phone} />
            <TextField name="website" type="url" label={labels.website} labels={labels} hint={labels.websiteHint} autoComplete="url" inputMode="url" defaultValue={v(s, "website")} error={s.errors?.website} />
            <SelectField
              name="interest"
              label={labels.interest}
              labels={labels}
              required
              placeholder={labels.interestPlaceholder}
              options={sponsorInterests.map((i) => ({ value: i, label: labels.interests[i] }))}
              defaultValue={v(s, "interest")}
              error={s.errors?.interest}
            />
          </div>
          <CheckboxGroup
            name="events"
            legend={labels.events}
            hint={labels.eventsHint}
            options={events}
            defaultValue={list(s, "events")}
            empty={labels.noEventsOpen}
          />
          <TextField name="message" multiline label={labels.message} labels={labels} defaultValue={v(s, "message")} error={s.errors?.message} />
          <ConsentField labels={labels} error={s.errors?.consent} defaultChecked={v(s, "consent") === "on"} />
        </>
      )}
    </FormFrame>
  );
}

export function ContactForm({ locale, labels }: { locale: string; labels: FormLabels }) {
  return (
    <FormFrame
      action={submitContactMessage}
      locale={locale}
      labels={labels}
      submitLabel={labels.submitContact}
      successMessage={labels.successContact}
      trackAs="contact_message"
    >
      {(s) => (
        <>
          <div className="grid gap-6 sm:grid-cols-2">
            <TextField name="name" label={labels.contactName} labels={labels} required autoComplete="name" defaultValue={v(s, "name")} error={s.errors?.name} />
            <TextField name="email" type="email" label={labels.email} labels={labels} required autoComplete="email" inputMode="email" defaultValue={v(s, "email")} error={s.errors?.email} />
          </div>
          <TextField name="subject" label={labels.subject} labels={labels} defaultValue={v(s, "subject")} error={s.errors?.subject} />
          <TextField name="message" multiline label={labels.yourMessage} labels={labels} required defaultValue={v(s, "message")} error={s.errors?.message} />
          <ConsentField labels={labels} error={s.errors?.consent} defaultChecked={v(s, "consent") === "on"} />
        </>
      )}
    </FormFrame>
  );
}
