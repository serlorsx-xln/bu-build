import { getRequestConfig } from "next-intl/server";
import { getUserLocale } from "./locale";
import { defaultLocale } from "./config";

type Dict = { [key: string]: string | Dict };

function deepMerge(base: Dict, override: Dict): Dict {
  const out: Dict = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const existing = out[key];
    if (
      value &&
      typeof value === "object" &&
      existing &&
      typeof existing === "object"
    ) {
      out[key] = deepMerge(existing as Dict, value as Dict);
    } else {
      out[key] = value;
    }
  }
  return out;
}

export default getRequestConfig(async () => {
  const locale = await getUserLocale();

  const base = (await import(`../../messages/${defaultLocale}.json`)).default;
  const messages =
    locale === defaultLocale
      ? base
      : deepMerge(
          base,
          (await import(`../../messages/${locale}.json`)).default,
        );

  return { locale, messages };
});
