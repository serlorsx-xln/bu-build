import { Resend } from "resend";
import { env } from "@/lib/env";
import { renderEmail, type EmailContent } from "./template";

const resend = env.resendApiKey ? new Resend(env.resendApiKey) : null;

export const emailConfigured = resend !== null;

export async function deliverEmail(args: {
  to: string;
  subject: string;
  content: EmailContent;
  /** Page where the recipient can turn this kind of email off. */
  unsubscribeUrl?: string;
}): Promise<void> {
  if (!resend) throw new Error("Email delivery is not configured");
  const { html, text } = renderEmail(args.content);
  const { error } = await resend.emails.send({
    from: env.emailFrom,
    to: args.to,
    subject: args.subject,
    html,
    text,
    headers: args.unsubscribeUrl
      ? { "List-Unsubscribe": `<${args.unsubscribeUrl}>` }
      : undefined,
  });
  if (error) throw new Error(error.message);
}
