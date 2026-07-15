import { z } from "zod";
import { PROJECT_STAGES } from "@/lib/constants";
import { optionalUploadUrl, uploadUrl } from "@/lib/upload-url";
import type { ValidationMsg } from "@/i18n/server-messages";

export function projectSchema(v: ValidationMsg) {
  const stageValues = PROJECT_STAGES.map((s) => s.value) as [string, ...string[]];
  return z.object({
    title: z.string().trim().min(4, v("titleMin")).max(120),
    summary: z
      .string()
      .trim()
      .min(10, v("summaryMin"))
      .max(200, v("summaryMax")),
    body: z.string().trim().min(20, v("bodyMin")).max(8000),
    categorySlug: z.string().min(1, v("categoryRequired")),
    stage: z.enum(stageValues),
    coverImageUrl: optionalUploadUrl(v),
    collaborationType: z.string().trim().max(120).optional().or(z.literal("")),
    contactMethod: z.string().trim().max(120).optional().or(z.literal("")),
    tags: z.array(z.string().trim().min(1).max(24)).max(8).default([]),
    roles: z.array(z.string().trim().min(1).max(40)).max(10).default([]),
    media: z
      .array(
        z.object({
          url: uploadUrl(v),
          type: z.enum(["IMAGE", "VIDEO"]),
        }),
      )
      .max(8)
      .default([]),
    spaceId: z.string().optional().nullable().or(z.literal("")),
  });
}

export const feedQuerySchema = z.object({
  category: z.string().optional(),
  sort: z.enum(["trending", "newest", "needs-help"]).default("trending"),
  q: z.string().optional(),
  tag: z.string().optional(),
  spaceId: z.string().optional(),
  cursor: z.string().optional(),
});
