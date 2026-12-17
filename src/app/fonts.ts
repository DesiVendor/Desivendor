import localFont from "next/font/local";

/**
 * Rozha One: a high-contrast display face with roots in Devanagari poster lettering.
 * Kept for one role only, the "Desi Vendors" wordmark, where it carries the brand.
 */
export const rozha = localFont({
  src: "../fonts/RozhaOne-Latin.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-rozha",
});

/**
 * Rethink Sans: one variable grotesk for headings and text, open and clear at
 * every size, in the spirit of the system faces on Apple and Google products.
 */
export const rethink = localFont({
  src: [{ path: "../fonts/RethinkSans-Latin.woff2", weight: "400 800", style: "normal" }],
  display: "swap",
  variable: "--font-rethink",
  adjustFontFallback: "Arial",
});
