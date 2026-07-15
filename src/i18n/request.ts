import { getRequestConfig } from "next-intl/server";
import { getUserLocale } from "./locale";
import { defaultLocale } from "./config";
import { deepMergeMessages, type MessageDict } from "./deep-merge";

export default getRequestConfig(async () => {
  const locale = await getUserLocale();

  const base = (await import(`../../messages/${defaultLocale}.json`))
    .default as MessageDict;
  const messages =
    locale === defaultLocale
      ? base
      : deepMergeMessages(
          base,
          (await import(`../../messages/${locale}.json`)).default as MessageDict,
        );

  return { locale, messages };
});
