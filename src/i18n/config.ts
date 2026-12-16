export const locales = ["en", "fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Text that exists in both languages. */
export type Localized<T = string> = Record<Locale, T>;

export function pick<T>(value: Localized<T>, locale: Locale): T {
  return value[locale] ?? value[defaultLocale];
}

export const localeNames: Record<Locale, string> = {
  en: "English",
  fr: "Français",
};

/** BCP-47 tags used for <html lang>, dates and hreflang. */
export const localeTags: Record<Locale, string> = {
  en: "en-CA",
  fr: "fr-CA",
};
