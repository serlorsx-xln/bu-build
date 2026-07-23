"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { runAction, type ActionResult } from "@/lib/action";
import { rateLimit } from "@/lib/ratelimit";
import { issueOtp, verifyOtp } from "@/lib/auth/otp";
import { sendOtpEmail } from "@/lib/email";
import { getValidationMsg } from "@/i18n/server-messages";
import {
  clearSessionCookie,
  createSession,
  generateSessionToken,
  invalidateSession,
  setSessionCookie,
  SESSION_COOKIE_NAME,
} from "@/lib/auth/session";
import { cookies } from "next/headers";
import { requestOtpSchema, verifyOtpSchema } from "./schema";

async function clientIp(): Promise<string> {
  const h = await headers();
  return (
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "local"
  );
}

export async function requestOtpAction(
  input: unknown,
): Promise<ActionResult<{ devCode?: string }>> {
  return runAction(async () => {
    const v = await getValidationMsg();
    const t = await getTranslations("auth.errors");
    const { email } = requestOtpSchema(v).parse(input);

    const ip = await clientIp();
    if (!env.e2eTestMode) {
      const byIp = await rateLimit(`otp:ip:${ip}`, 8, 60 * 15);
      const byEmail = await rateLimit(`otp:email:${email}`, 4, 60 * 15);
      if (!byIp.success || !byEmail.success) {
        throw new Error(t("otpRateLimit"));
      }
    }

    const code = await issueOtp(email);
    await sendOtpEmail(email, code);

    await db.auditLog.create({
      data: { action: "otp.request", entity: "auth", meta: { email }, ip },
    });

    return {
      devCode:
        env.devLogOtp || env.e2eTestMode || env.demoFixedOtp
          ? code
          : undefined,
    };
  });
}

export async function verifyOtpAction(
  input: unknown,
): Promise<ActionResult<{ needsOnboarding: boolean }>> {
  return runAction(async () => {
    const v = await getValidationMsg();
    const t = await getTranslations("auth.errors");
    const { email, code } = verifyOtpSchema(v).parse(input);

    const ip = await clientIp();
    if (!env.e2eTestMode) {
      const rl = await rateLimit(`otpverify:ip:${ip}`, 15, 60 * 15);
      if (!rl.success) throw new Error(t("otpVerifyRateLimit"));
    }

    const result = await verifyOtp(email, code);
    if (!result.ok) {
      const messages: Record<string, string> = {
        EXPIRED: t("otpExpired"),
        INVALID: t("otpInvalid"),
        TOO_MANY: t("otpTooMany"),
        NOT_FOUND: t("otpNotFound"),
      };
      throw new Error(messages[result.reason]);
    }

    const user = await db.user.upsert({
      where: { email },
      update: { emailVerified: new Date() },
      create: {
        email,
        role: "STUDENT",
        status: "ACTIVE",
        emailVerified: new Date(),
      },
      include: { profile: true },
    });

    if (user.status === "BANNED" || user.status === "SUSPENDED") {
      throw new Error(t("accountBlocked"));
    }

    if (user.role === "GUEST") {
      await db.user.update({ where: { id: user.id }, data: { role: "STUDENT" } });
    }

    const token = generateSessionToken();
    await createSession(token, user.id);
    await setSessionCookie(token);

    await db.auditLog.create({
      data: { userId: user.id, action: "auth.login", ip },
    });

    return { needsOnboarding: !user.profile };
  });
}

export async function logoutAction(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (token) await invalidateSession(token);
  await clearSessionCookie();
  redirect("/");
}
