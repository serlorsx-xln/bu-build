import { readFileSync } from "node:fs";
import { join } from "node:path";

type JsonValue = string | number | boolean | null | JsonValue[] | { [k: string]: JsonValue };

function flattenKeys(obj: JsonValue, prefix = ""): string[] {
  if (obj === null) return prefix ? [prefix] : [];
  if (typeof obj === "string" || typeof obj === "number" || typeof obj === "boolean") {
    return prefix ? [prefix] : [];
  }
  if (Array.isArray(obj)) {
    return obj.flatMap((item, i) => flattenKeys(item, `${prefix}[${i}]`));
  }
  if (typeof obj === "object") {
    return Object.entries(obj).flatMap(([key, value]) => {
      const path = prefix ? `${prefix}.${key}` : key;
      if (typeof value === "object" && value !== null && !Array.isArray(value)) {
        return flattenKeys(value, path);
      }
      if (Array.isArray(value)) {
        return flattenKeys(value, path);
      }
      return [path];
    });
  }
  return [];
}

function loadLocale(code: string): JsonValue {
  const file = join(process.cwd(), "messages", `${code}.json`);
  return JSON.parse(readFileSync(file, "utf8")) as JsonValue;
}

const enKeys = new Set(flattenKeys(loadLocale("en")));
const locales = ["th", "zh", "ja"] as const;

let failed = false;

for (const locale of locales) {
  const keys = new Set(flattenKeys(loadLocale(locale)));
  const missing = [...enKeys].filter((k) => !keys.has(k)).sort();
  if (missing.length > 0) {
    failed = true;
    console.error(`\n${locale}.json missing ${missing.length} keys vs en.json:`);
    for (const key of missing) console.error(`  - ${key}`);
  } else {
    console.log(`${locale}.json: OK (${keys.size} keys)`);
  }
}

if (failed) {
  console.error("\ni18n parity check failed.");
  process.exit(1);
}

console.log(`\nAll locales match en.json (${enKeys.size} leaf keys).`);
