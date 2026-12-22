import type { CollabType } from "@prisma/client";
import { env } from "@/lib/env";
import type { Locale } from "@/i18n/config";
import { roleSlug } from "@/lib/role-label";
import type { EmailContent } from "./template";
import { emailTranslator } from "./translator";

type Email = { subject: string; content: EmailContent };

export const emailSettingsUrl = `${env.appUrl}/settings`;

export async function otpEmail(locale: Locale, code: string): Promise<Email> {
  const t = await emailTranslator(locale);
  const { appName } = env;
  const intro = t("email.otp.intro", { appName });
  return {
    subject: t("email.otp.subject", { appName, code }),
    content: {
      locale,
      preheader: intro,
      heading: t("email.otp.heading"),
      blocks: [
        { type: "text", text: intro },
        { type: "code", code },
        { type: "note", text: t("email.otp.ignore") },
      ],
      footer: t("email.otp.footer", { appName, domain: env.campusEmailHint }),
      universityName: t("brand.universityName"),
    },
  };
}

export type EngagementEmail = {
  project: { title: string };
  actor: { name: string; username: string };
} & (
  | { kind: "interest" }
  | { kind: "request"; type: CollabType; roleWanted: string | null; message: string | null }
);

const REQUEST_HEADINGS = {
  INTERESTED: "collabInterested",
  JOIN: "collabJoin",
  OFFER_HELP: "collabOfferHelp",
  COLLABORATE: "collabCollaborate",
} as const satisfies Record<CollabType, string>;

export async function engagementEmail(locale: Locale, event: EngagementEmail): Promise<Email> {
  const t = await emailTranslator(locale);
  const project = event.project.title;
  const common = {
    locale,
    footer: t("email.reasonActivity"),
    footerLink: { label: t("email.settings"), url: emailSettingsUrl },
    universityName: t("brand.universityName"),
  };

  if (event.kind === "interest") {
    const intro = t("email.interest.intro");
    return {
      subject: t("email.interest.subject", { project }),
      content: {
        ...common,
        preheader: intro,
        heading: `${event.actor.name} ${t("notificationMessages.interestIn", { project })}`,
        blocks: [
          { type: "text", text: intro },
          {
            type: "button",
            label: t("email.interest.button"),
            url: `${env.appUrl}/u/${event.actor.username}`,
          },
        ],
      },
    };
  }

  const slug = event.roleWanted ? roleSlug(event.roleWanted) : null;
  const role = slug ? t(`project.roles.${slug}`) : event.roleWanted;
  const intro = role ? t("email.request.introRole", { role }) : t("email.request.intro");
  return {
    subject: t("email.request.subject", { project }),
    content: {
      ...common,
      preheader: event.message || intro,
      heading: `${event.actor.name} ${t(`notificationMessages.${REQUEST_HEADINGS[event.type]}`, { project })}`,
      blocks: [
        { type: "text", text: intro },
        ...(event.message
          ? [{ type: "quote" as const, label: t("email.request.messageLabel"), text: event.message }]
          : []),
        { type: "button", label: t("email.request.button"), url: `${env.appUrl}/requests` },
      ],
    },
  };
}

export interface DigestProject {
  title: string;
  slug: string;
  requests: number;
  interests: number;
  comments: number;
}

export async function digestEmail(locale: Locale, projects: DigestProject[]): Promise<Email> {
  const t = await emailTranslator(locale);
  const items = projects.map((p) => ({
    title: p.title,
    url: `${env.appUrl}/projects/${p.slug}`,
    detail: (["requests", "interests", "comments"] as const)
      .filter((key) => p[key] > 0)
      .map((key) => t(`email.digest.${key}`, { count: p[key] }))
      .join(" · "),
  }));
  return {
    subject: t("email.digest.subject"),
    content: {
      locale,
      preheader: items.map((i) => `${i.title}: ${i.detail}`).join(", "),
      heading: t("email.digest.heading"),
      blocks: [
        { type: "text", text: t("email.digest.intro") },
        { type: "list", items },
        { type: "button", label: t("email.digest.button"), url: `${env.appUrl}/my-projects` },
      ],
      footer: t("email.reasonDigest"),
      footerLink: { label: t("email.settings"), url: emailSettingsUrl },
      universityName: t("brand.universityName"),
    },
  };
}
