import localFont from "next/font/local";

/** Rozha One: a high-contrast display face with roots in Devanagari poster lettering. */
export const rozha = localFont({
  src: "../fonts/RozhaOne-Latin.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-rozha",
});

/** Figtree: a friendly, very legible sans for everything else. */
export const figtree = localFont({
  src: [
    { path: "../fonts/Figtree-Latin.woff2", weight: "300 900", style: "normal" },
    { path: "../fonts/Figtree-Latin-Italic.woff2", weight: "300 900", style: "italic" },
  ],
  display: "swap",
  variable: "--font-figtree",
});
