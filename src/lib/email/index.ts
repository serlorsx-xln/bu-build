import "server-only";
import { getLocale } from "next-intl/server";
import { env } from "@/lib/env";
import { otpEmail } from "./content";
import { deliverEmail, emailConfigured } from "./send";
import { toLocale } from "./translator";

export async function sendOtpEmail(to: string, code: string): Promise<void> {
  const logOnly =
    env.devLogOtp ||
    env.e2eTestMode ||
    (!emailConfigured && process.env.NODE_ENV !== "production");
  if (logOnly) {
    console.log(`\n[BU Build] OTP for ${to}: ${code}\n`);
    return;
  }

  // The person asking for the code is the one reading it, so the request
  // locale is right here.
  const { subject, content } = await otpEmail(toLocale(await getLocale()), code);
  await deliverEmail({ to, subject, content });
}
