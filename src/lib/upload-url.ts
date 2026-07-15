import "server-only";
import { z } from "zod";
import { env } from "@/lib/env";
import type { ValidationMsg } from "@/i18n/server-messages";

function allowedUploadHosts(): string[] {
  const hosts = new Set<string>();
  try {
    hosts.add(new URL(env.appUrl).host);
  } catch {
    /* ignore */
  }
  if (env.r2.publicUrl) {
    try {
      hosts.add(new URL(env.r2.publicUrl).host);
    } catch {
      /* ignore */
    }
  }
  return [...hosts];
}

/** Absolute URL on allowed hosts or app-relative upload path. */
export function isUploadUrl(value: string): boolean {
  if (!value || value.startsWith("//")) return false;
  if (
    (value.startsWith("/uploads/") || value.startsWith("/seed/")) &&
    !/\s/.test(value)
  ) {
    return true;
  }
  try {
    const u = new URL(value);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    return allowedUploadHosts().includes(u.host);
  } catch {
    return false;
  }
}

export function uploadUrl(v: ValidationMsg) {
  return z.string().refine(isUploadUrl, { message: v("invalidUrl") });
}

export function optionalUploadUrl(v: ValidationMsg) {
  return z.union([z.literal(""), z.null(), z.undefined(), uploadUrl(v)]);
}
