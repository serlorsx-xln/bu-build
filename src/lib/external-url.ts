import { z } from "zod";
import type { ValidationMsg } from "@/i18n/server-messages";

const HANDLE_RE = /^[a-zA-Z0-9._-]+$/;

export function externalWebsite(v: ValidationMsg) {
  return z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((val) => !val || isHttpUrl(val), { message: v("invalidUrl") });
}

function isHttpUrl(val: string): boolean {
  try {
    const u = new URL(val);
    return (u.protocol === "https:" || u.protocol === "http:") && u.hostname.includes(".");
  } catch {
    return false;
  }
}

const SOCIAL_BASE = {
  github: "https://github.com/",
  instagram: "https://www.instagram.com/",
  behance: "https://www.behance.net/",
  linkedin: "https://www.linkedin.com/in/",
} as const;

/**
 * Turn a stored profile link into a safe href. Social fields accept either a
 * full URL or a bare handle; a handle maps to that network's profile URL.
 */
export function profileLinkHref(kind: string, value: string): string | null {
  if (/^https?:\/\//i.test(value)) return isHttpUrl(value) ? value : null;
  if (!HANDLE_RE.test(value)) return null;
  const base = SOCIAL_BASE[kind as keyof typeof SOCIAL_BASE];
  return base ? `${base}${value}` : null;
}

export function socialLinkField(v: ValidationMsg, max = 120) {
  return z
    .string()
    .trim()
    .max(max)
    .optional()
    .or(z.literal(""))
    .refine(
      (val) => {
        if (!val) return true;
        if (/^[a-z][a-z0-9+.-]*:/i.test(val)) return isHttpUrl(val);
        return HANDLE_RE.test(val);
      },
      { message: v("invalidUrl") },
    );
}
