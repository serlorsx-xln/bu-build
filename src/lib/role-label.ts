import { LEGACY_ROLE_TO_SLUG, ROLE_SLUGS, type RoleSlug } from "@/lib/constants";

export function roleSlug(raw: string): RoleSlug | null {
  const trimmed = raw.trim();
  if ((ROLE_SLUGS as readonly string[]).includes(trimmed)) {
    return trimmed as RoleSlug;
  }
  return LEGACY_ROLE_TO_SLUG[trimmed] ?? null;
}

/** Resolve a stored role string to an i18n key under `project.roles.*`. */
export function roleTranslationKey(raw: string): string | null {
  const slug = roleSlug(raw);
  return slug;
}
