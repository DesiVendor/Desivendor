import "server-only";
import { site } from "@/content/site";

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * Emails the team about a new submission.
 * Optional: only runs when RESEND_API_KEY is set in Vercel. Submissions are
 * always saved in Supabase first, so nothing is lost if email is off.
 */
export async function notifyTeam(subject: string, fields: Record<string, unknown>) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return;

  const rows = Object.entries(fields)
    .filter(([, v]) => v !== null && v !== "" && !(Array.isArray(v) && v.length === 0))
    .map(([k, v]) => `<tr><th align="left" style="padding:4px 12px 4px 0">${escape(k)}</th><td>${escape(Array.isArray(v) ? v.join(", ") : String(v))}</td></tr>`)
    .join("");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.NOTIFY_FROM_EMAIL ?? "Desi Vendors website <onboarding@resend.dev>",
        to: [process.env.NOTIFY_TO_EMAIL ?? site.email],
        reply_to: typeof fields.email === "string" ? fields.email : undefined,
        subject,
        html: `<h2>${escape(subject)}</h2><table>${rows}</table>`,
      }),
    });
    if (!res.ok) console.error("[notify] Email failed:", res.status, await res.text());
  } catch (err) {
    console.error("[notify] Email failed:", err);
  }
}
