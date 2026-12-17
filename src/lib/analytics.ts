/**
 * Google Tag Manager container for desivendors.ca. It already carries the Google Analytics 4
 * property G-0GNPLYD2V5, so Analytics is set up inside Tag Manager, not loaded separately here
 * (loading both would count every visit twice). These IDs are public, not secrets.
 */
export const GTM_CONTAINER_ID = "GTM-TLSLKM3V";

/** Only the live site reports to Analytics, so previews and local runs don't skew the numbers. */
export const analyticsEnabled = process.env.NEXT_PUBLIC_VERCEL_ENV === "production";

export const CONSENT_KEY = "dv-analytics-consent";
export const CONSENT_EVENT = "dv:consent-reset";
export type Consent = "granted" | "denied";

type Gtag = (...args: unknown[]) => void;

/** Send a GA4 event. Does nothing until the visitor has allowed analytics. */
export function track(event: string, params?: Record<string, string | number>) {
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  gtag?.("event", event, params);
}

export function readConsent(): Consent | null {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function writeConsent(v: Consent | null) {
  try {
    if (v) window.localStorage.setItem(CONSENT_KEY, v);
    else window.localStorage.removeItem(CONSENT_KEY);
  } catch {
    /* private mode: the choice lasts for this page only */
  }
}
