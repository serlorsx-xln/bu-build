import { z } from "zod";
import { optionalUploadUrl } from "@/lib/upload-url";
import type { ValidationMsg } from "@/i18n/server-messages";

export function spaceSchema(v: ValidationMsg) {
  return z.object({
    name: z.string().trim().min(3, v("spaceNameMin")).max(50),
    description: z.string().trim().max(300).optional().or(z.literal("")),
    iconUrl: optionalUploadUrl(v),
    bannerUrl: optionalUploadUrl(v),
    isPrivate: z.boolean().default(false),
  });
}
