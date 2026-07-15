type JsonPrimitive = string | number | boolean | null;
export type JsonValue = JsonPrimitive | JsonValue[] | { [key: string]: JsonValue };
export type MessageDict = { [key: string]: JsonValue };

/**
 * Deep-merge message catalogs. Arrays are replaced wholesale (never index-merged),
 * otherwise locale overrides become plain objects and `.filter`/`.map` crash at runtime.
 */
export function deepMergeMessages(
  base: MessageDict,
  override: MessageDict,
): MessageDict {
  const out: MessageDict = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const existing = out[key];
    if (Array.isArray(value)) {
      out[key] = value;
    } else if (
      value &&
      typeof value === "object" &&
      existing &&
      typeof existing === "object" &&
      !Array.isArray(existing)
    ) {
      out[key] = deepMergeMessages(
        existing as MessageDict,
        value as MessageDict,
      );
    } else {
      out[key] = value;
    }
  }
  return out;
}

/** Coerce next-intl `t.raw()` results into a string array safely. */
export function asStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.filter((x): x is string => typeof x === "string");
  }
  if (value && typeof value === "object") {
    return Object.values(value).filter((x): x is string => typeof x === "string");
  }
  return [];
}
