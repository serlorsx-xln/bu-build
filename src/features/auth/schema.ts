import { z } from "zod";
import { env } from "@/lib/env";
import type { ValidationMsg } from "@/i18n/server-messages";

function emailSchema(v: ValidationMsg) {
  const domain = env.allowedEmailDomain;
  return z
    .string()
    .trim()
    .toLowerCase()
    .email(v("emailInvalid"))
    .refine((val) => val.endsWith(`@${domain}`), {
      message: v("emailDomain", { domain }),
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
