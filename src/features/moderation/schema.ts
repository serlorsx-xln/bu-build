import { z } from "zod";

export const REPORT_REASONS = [
  "spam",
  "harassment",
  "inappropriate",
  "impersonation",
  "other",
] as const;

export const reportSchema = z.object({
  targetType: z.enum(["PROJECT", "COMMENT", "USER", "MESSAGE", "SPACE"]),
  targetId: z.string().min(1),
  reason: z.enum(REPORT_REASONS),
  details: z.string().trim().max(1000).optional().or(z.literal("")),
});
