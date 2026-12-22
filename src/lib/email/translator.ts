import { createTranslator } from "next-intl";
import { defaultLocale, locales, type Locale } from "@/i18n/config";
import { deepMergeMessages, type MessageDict } from "@/i18n/deep-merge";
import type en from "../../../messages/en.json";

export function toLocale(value: string | null | undefined): Locale {
  return locales.find((l) => l === value) ?? defaultLocale;
}

/**
 * Messages for the recipient's language. Emails can't use next-intl's request
 * locale: that belongs to whoever triggered the email, and the digest job
 * runs with no request at all.
 */
export async function emailTranslator(locale: Locale) {
  const load = async (l: Locale) =>
    (await import(`../../../messages/${l}.json`)).default as MessageDict;
  const messages = deepMergeMessages(await load(defaultLocale), await load(locale));
  return createTranslator({ locale, messages: messages as unknown as typeof en });
}
