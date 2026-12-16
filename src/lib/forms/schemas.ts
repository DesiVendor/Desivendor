import { z } from "zod";
import { boothSizes, sponsorInterests, vendorCategories, type FieldError } from "./options";

export * from "./options";

const text = (max: number) => z.string().trim().min(1, "required").max(max, "tooLong");
const optionalText = (max: number) => z.string().trim().max(max, "tooLong").optional().or(z.literal(""));
const email = z.string().trim().min(1, "required").max(200, "tooLong").email("email");
const optionalUrl = z
  .string()
  .trim()
  .max(300, "tooLong")
  .refine((v) => v === "" || /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(v), "url")
  .optional();
const consent = z.literal("on", { message: "consent" });
const locale = z.enum(["en", "fr"]).catch("en");

export const vendorSchema = z.object({
  businessName: text(150),
  contactName: text(120),
  email,
  phone: optionalText(40),
  category: z.enum(vendorCategories, { message: "required" }),
  boothSize: z.enum(boothSizes, { message: "required" }),
  website: optionalUrl,
  instagram: optionalText(60),
  events: z.array(z.string().max(120)).max(20).default([]),
  message: optionalText(2000),
  // Filled in by the booth planner on event pages
  boothSpot: z
    .string()
    .trim()
    .refine((v) => v === "" || /^[A-Z][0-9]{1,2}$/.test(v), "required")
    .optional(),
  boothWidth: z.coerce.number().min(3).max(30).optional().catch(undefined),
  boothDepth: z.coerce.number().min(3).max(30).optional().catch(undefined),
  consent,
  locale,
});

export const sponsorSchema = z.object({
  company: text(150),
  contactName: text(120),
  email,
  phone: optionalText(40),
  website: optionalUrl,
  interest: z.enum(sponsorInterests, { message: "required" }),
  events: z.array(z.string().max(120)).max(20).default([]),
  message: optionalText(2000),
  consent,
  locale,
});

export const contactSchema = z.object({
  name: text(120),
  email,
  subject: optionalText(200),
  message: text(4000),
  consent,
  locale,
});

/** Turn zod issues into { field: code } using the first problem per field. */
export function toFieldErrors(error: z.ZodError): Record<string, FieldError> {
  const out: Record<string, FieldError> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0]);
    if (out[key]) continue;
    const code = issue.message as FieldError;
    out[key] = ["required", "email", "url", "consent", "tooLong"].includes(code) ? code : "required";
  }
  return out;
}
