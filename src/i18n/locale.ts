import { cookies } from "next/headers";
import { defaultLocale, locales, type Locale } from "./config";

export const LOCALE_COOKIE = "NEXT_LOCALE";

export async function getUserLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  if (value && locales.includes(value as Locale)) {
    return value as Locale;
  }
  return defaultLocale;
}
