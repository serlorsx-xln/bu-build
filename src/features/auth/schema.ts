import { z } from "zod";
import { env } from "@/lib/env";
import type { ValidationMsg } from "@/i18n/server-messages";

function emailSchema(v: ValidationMsg) {
  const domains = env.allowedEmailDomains;
  return z
    .string()
    .trim()
    .toLowerCase()
    .email(v("emailInvalid"))
    .refine((val) => domains.some((d) => val.endsWith(`@${d}`)), {
      message: v("emailDomain", { domain: env.campusEmailHint }),
    });
}

export function requestOtpSchema(v: ValidationMsg) {
  return z.object({ email: emailSchema(v) });
}

export function verifyOtpSchema(v: ValidationMsg) {
  return z.object({
    email: emailSchema(v),
    code: z.string().trim().regex(/^\d{6}$/, v("otpCode")),
  });
}
