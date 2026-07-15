import { z } from "zod";
import type { ValidationMsg } from "@/i18n/server-messages";

const HANDLE_RE = /^[a-zA-Z0-9._-]+$/;

export function externalWebsite(v: ValidationMsg) {
  return z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine(
      (val) => !val || z.string().url().safeParse(val).success,
      { message: v("invalidUrl") },
    );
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
        if (z.string().url().safeParse(val).success) {
          try {
            const u = new URL(val);
            return u.protocol === "https:" || u.protocol === "http:";
          } catch {
            return false;
          }
        }
        return HANDLE_RE.test(val);
      },
      { message: v("invalidUrl") },
    );
}
