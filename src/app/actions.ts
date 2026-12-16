"use server";

import { after } from "next/server";
import { getSupabase } from "@/lib/supabase";
import {
  contactSchema,
  sponsorSchema,
  toFieldErrors,
  vendorSchema,
  type FormState,
} from "@/lib/forms/schemas";
import { notifyTeam } from "@/lib/forms/notify";
import { priceFor } from "@/content/floor-plans/booth-types";

/** Read a FormData into a plain object, keeping multi-value fields (checkboxes) as arrays. */
function readForm(formData: FormData, multi: string[] = []) {
  const values: Record<string, string | string[]> = {};
  for (const [key, value] of formData.entries()) {
    if (key.startsWith("$") || typeof value !== "string") continue;
    if (multi.includes(key)) {
      values[key] = [...((values[key] as string[]) ?? []), value];
    } else {
      values[key] = value;
    }
  }
  for (const key of multi) values[key] ??= [];
  return values;
}

/** Bots fill in the hidden "company_site" field; people never see it. */
function isBot(formData: FormData) {
  return String(formData.get("company_site") ?? "").length > 0;
}

async function save(table: string, row: Record<string, unknown>): Promise<boolean> {
  const supabase = getSupabase();
  if (!supabase) {
    console.error(`[forms] Supabase is not configured; ${table} submission was not saved.`);
    return false;
  }
  const { error } = await supabase.from(table).insert(row);
  if (error) {
    console.error(`[forms] Could not save ${table}:`, error.message);
    return false;
  }
  return true;
}

export async function submitVendorRegistration(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = readForm(formData, ["events"]);
  if (isBot(formData)) return { status: "success" };

  const parsed = vendorSchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: toFieldErrors(parsed.error), values };

  const d = parsed.data;
  const row = {
    business_name: d.businessName,
    contact_name: d.contactName,
    email: d.email,
    phone: d.phone || null,
    category: d.category,
    booth_size: d.boothSize,
    website: d.website || null,
    instagram: d.instagram ? d.instagram.replace(/^@/, "") : null,
    event_slugs: d.events,
    message: d.message || null,
    booth_tables: d.boothTables ? d.boothTables.split(",") : [],
    // The price is worked out here from the booth type, never taken from the browser.
    quoted_price_cad: d.boothTables ? priceFor(d.boothSize) : null,
    locale: d.locale,
  };
  if (!(await save("vendor_registrations", row))) return { status: "error", values };

  after(() => notifyTeam("New vendor registration", row));
  return { status: "success" };
}

export async function submitSponsorInquiry(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = readForm(formData, ["events"]);
  if (isBot(formData)) return { status: "success" };

  const parsed = sponsorSchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: toFieldErrors(parsed.error), values };

  const d = parsed.data;
  const row = {
    company: d.company,
    contact_name: d.contactName,
    email: d.email,
    phone: d.phone || null,
    website: d.website || null,
    interest: d.interest,
    event_slugs: d.events,
    message: d.message || null,
    locale: d.locale,
  };
  if (!(await save("sponsor_inquiries", row))) return { status: "error", values };

  after(() => notifyTeam("New sponsorship enquiry", row));
  return { status: "success" };
}

export async function submitContactMessage(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = readForm(formData);
  if (isBot(formData)) return { status: "success" };

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) return { status: "error", errors: toFieldErrors(parsed.error), values };

  const d = parsed.data;
  const row = { name: d.name, email: d.email, subject: d.subject || null, message: d.message, locale: d.locale };
  if (!(await save("contact_messages", row))) return { status: "error", values };

  after(() => notifyTeam("New message from the website", row));
  return { status: "success" };
}
