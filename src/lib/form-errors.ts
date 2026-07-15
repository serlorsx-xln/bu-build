import type { ZodError } from "zod";

/** Map Zod issues to dotted field paths (e.g. `links.website`). */
export function zodFieldErrors(error: ZodError): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_form";
    if (!out[key]) out[key] = [];
    out[key].push(issue.message);
  }
  return out;
}

export function fieldErrorMessages(
  fieldErrors?: Record<string, string[]>,
): string[] {
  if (!fieldErrors) return [];
  return Object.values(fieldErrors).flat();
}
