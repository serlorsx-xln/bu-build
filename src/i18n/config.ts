export const locales = ["en", "th", "zh", "ja"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

// Locales rendered right-to-left. Empty for now, but the architecture reads this
// to set <html dir> so future RTL languages (e.g. Arabic) drop in cleanly.
const rtlLocales: readonly Locale[] = [] as const;

export const localeNames: Record<Locale, string> = {
  en: "English",
  th: "ไทย",
  zh: "中文",
  ja: "日本語",
};

export function isRtl(locale: string): boolean {
  return rtlLocales.includes(locale as Locale);
}
