import "server-only";
import { getLocale, getTranslations } from "next-intl/server";
import { Resend } from "resend";
import { env } from "@/lib/env";

const resend = env.resendApiKey ? new Resend(env.resendApiKey) : null;

export async function sendOtpEmail(to: string, code: string): Promise<void> {
  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "auth.email" });

  if (env.devLogOtp || env.e2eTestMode) {
    console.log(`\n[BU Build] OTP for ${to}: ${code}\n`);
    return;
  }

  if (!resend) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Email delivery is not configured");
    }
    console.log(`\n[BU Build] OTP for ${to}: ${code}\n`);
    return;
  }

  const subject = t("subject", { appName: env.appName, code });
  const text = t("textBody", { appName: env.appName, code });

  const { error } = await resend.emails.send({
    from: env.emailFrom,
    to,
    subject,
    html: otpTemplate(code, t),
    text,
  });
  if (error) throw new Error(error.message);
}

function otpTemplate(
  code: string,
  t: (key: "bodyIntro" | "bodyFooter", values?: Record<string, string>) => string,
): string {
  return `<!doctype html>
<html>
  <body style="margin:0;background:#1a1a23;font-family:ui-sans-serif,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:40px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td align="center">
        <table role="presentation" width="440" cellpadding="0" cellspacing="0" style="background:#27272a;border:1px solid #3f3f46;border-radius:12px;padding:36px;">
          <tr><td style="color:#fafafa;font-size:20px;font-weight:600;padding-bottom:8px;">${env.appName}</td></tr>
          <tr><td style="color:#a1a1aa;font-size:14px;line-height:22px;padding-bottom:24px;">${t("bodyIntro")}</td></tr>
          <tr><td>
            <div style="background:#18181b;border:1px solid #4f46e5;border-radius:8px;padding:18px;text-align:center;color:#fafafa;font-size:34px;font-weight:700;letter-spacing:10px;">${code}</div>
          </td></tr>
          <tr><td style="color:#71717a;font-size:12px;padding-top:28px;">${t("bodyFooter", { domain: env.campusEmailHint })}</td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}
