"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useState } from "react";
import {
  analyticsEnabled,
  CONSENT_EVENT,
  GTM_CONTAINER_ID,
  readConsent,
  writeConsent,
  type Consent,
} from "@/lib/analytics";

type Labels = { text: string; accept: string; decline: string; policy: string; policyHref: string };

/**
 * Google Tag Manager (which carries Google Analytics), loaded only after the visitor says yes (Quebec Law 25: tracking is off by default).
 * Until then no Google script runs and no cookie is set.
 */
export function Analytics({ labels }: { labels: Labels }) {
  // null = not read yet (server render), "unset" = no choice made
  const [consent, setConsent] = useState<Consent | "unset" | null>(null);

  useEffect(() => {
    if (!analyticsEnabled) return;
    // Reading storage must wait for the browser, so this runs after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConsent(readConsent() ?? "unset");
    const reopen = () => setConsent("unset");
    window.addEventListener(CONSENT_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_EVENT, reopen);
  }, []);

  if (!analyticsEnabled || consent === null) return null;

  const choose = (v: Consent) => {
    writeConsent(v);
    setConsent(v);
    // Declining after accepting: reload so the already-running script stops.
    if (v === "denied" && typeof (window as unknown as { gtag?: unknown }).gtag === "function") window.location.reload();
  };

  return (
    <>
      {consent === "granted" && (
        <>
          {/* The tag from Google Tag Manager, plus the standard gtm.start push its page-view triggers wait for. */}
          <Script id="gtm-init" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});gtag('js',new Date());`}
          </Script>
          <Script src={`https://www.googletagmanager.com/gtm.js?id=${GTM_CONTAINER_ID}`} strategy="afterInteractive" />
        </>
      )}
      {consent === "unset" && (
        <div
          role="region"
          aria-label={labels.policy}
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md rounded-[var(--radius-card)] border border-line bg-white p-5 text-night shadow-float sm:right-auto sm:mx-0"
        >
          <p className="text-base">
            {labels.text}{" "}
            <Link href={labels.policyHref} className="font-medium underline underline-offset-4">
              {labels.policy}
            </Link>
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => choose("granted")}
              className="rounded-full bg-night px-5 py-2.5 font-semibold text-white hover:bg-midnight"
            >
              {labels.accept}
            </button>
            <button
              type="button"
              onClick={() => choose("denied")}
              className="rounded-full border border-night/25 px-5 py-2.5 font-semibold text-night hover:border-night"
            >
              {labels.decline}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/** Footer link that brings the prompt back so a visitor can change their mind. */
export function ConsentSettingsLink({ label }: { label: string }) {
  if (!analyticsEnabled) return null;
  return (
    <button
      type="button"
      onClick={() => {
        writeConsent(null);
        window.dispatchEvent(new Event(CONSENT_EVENT));
      }}
      className="underline-offset-4 hover:text-white hover:underline"
    >
      {label}
    </button>
  );
}
