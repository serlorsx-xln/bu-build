import { z } from "zod";
import type { ValidationMsg } from "@/i18n/server-messages";

export function collabRequestSchema(v: ValidationMsg) {
  return z.object({
    projectId: z.string().min(1),
    type: z.enum(["INTERESTED", "JOIN", "OFFER_HELP", "COLLABORATE"]),
    message: z
      .string()
      .trim()
      .max(1000, v("messageMax"))
      .optional()
      .or(z.literal("")),
    roleWanted: z
      .string()
      .trim()
      .max(40, v("roleWantedMax"))
      .optional()
      .or(z.literal("")),
  });
}

export function commentSchema(v: ValidationMsg) {
  return z.object({
    projectId: z.string().min(1),
    body: z.string().trim().min(1, v("commentMin")).max(2000),
    parentId: z.string().optional().nullable(),
  });
}
