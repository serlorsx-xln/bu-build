import "server-only";
import { z } from "zod";
import { env } from "@/lib/env";
import type { ValidationMsg } from "@/i18n/server-messages";

/**
 * Files this app stored: an app-relative upload path, or (with
 * STORAGE_DRIVER=r2) a URL under the configured R2 public URL. Any other
 * external image URL is rejected.
 */
export function isUploadUrl(value: string, r2PublicUrl: string = env.r2.publicUrl): boolean {
  if (!value || value.startsWith("//") || /\s|\.\./.test(value)) return false;
  if (value.startsWith("/uploads/") || value.startsWith("/seed/")) return true;
  const base = r2PublicUrl.replace(/\/+$/, "");
  return /^https:\/\/[^/]+/.test(base) && value.startsWith(`${base}/`) && value.length > base.length + 1;
}

export function uploadUrl(v: ValidationMsg) {
  return z.string().refine(isUploadUrl, { message: v("invalidUrl") });
}

export function optionalUploadUrl(v: ValidationMsg) {
  return z.union([z.literal(""), z.null(), z.undefined(), uploadUrl(v)]);
}
