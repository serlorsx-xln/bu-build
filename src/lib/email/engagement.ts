import "server-only";
import { getLocale, getTranslations } from "next-intl/server";
import { Resend } from "resend";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { escapeHtml } from "@/lib/sanitize";

const resend = env.resendApiKey ? new Resend(env.resendApiKey) : null;

type EngagementKind = "collab" | "interest";

export async function sendEngagementEmail(args: {
  userId: string;
  kind: EngagementKind;
  projectTitle: string;
  projectUrl: string;
  actorLabel: string;
  preview?: string;
}): Promise<void> {
  if (!resend) return;

  const user = await db.user.findUnique({
    where: { id: args.userId },
    include: { profile: true },
  });
  if (!user?.profile) return;

  const prefs = user.profile;
  if (args.kind === "collab" && !prefs.emailOnCollab) return;
  if (args.kind === "interest" && !prefs.emailOnInterest) return;

  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "emailEngagement" });
  const subject =
    args.kind === "collab"
      ? t("collabSubject", { project: args.projectTitle })
      : t("interestSubject", { project: args.projectTitle });

  const body = t("body", {
    actor: args.actorLabel,
    project: args.projectTitle,
    action:
      args.kind === "collab" ? t("collabAction") : t("interestAction"),
    preview: args.preview ?? "",
  });

  const url = `${env.appUrl}${args.projectUrl}`;

  await resend.emails.send({
    from: env.emailFrom,
    to: user.email,
    subject,
    text: `${body}\n\n${url}`,
    html: `<p>${escapeHtml(body)}</p><p><a href="${escapeHtml(url)}">${escapeHtml(url)}</a></p>`,
  });
}

export async function sendDigestEmail(userId: string): Promise<boolean> {
  if (!resend) return false;

  const user = await db.user.findUnique({
    where: { id: userId },
    include: { profile: true },
  });
  if (!user?.profile?.emailDigest) return false;

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const projects = await db.project.findMany({
    where: {
      authorId: userId,
      OR: [
        { interests: { some: { createdAt: { gte: since } } } },
        { requests: { some: { createdAt: { gte: since } } } },
        { comments: { some: { createdAt: { gte: since } } } },
      ],
    },
    select: { title: true, slug: true, viewCount: true },
    take: 10,
  });

  if (projects.length === 0) return false;

  const locale = await getLocale();
  const t = await getTranslations({ locale, namespace: "emailEngagement" });
  const lines = projects
    .map((p) => t("digestLine", { title: p.title, count: p.viewCount }))
    .join("\n");

  const url = `${env.appUrl}/my-projects`;
  await resend.emails.send({
    from: env.emailFrom,
    to: user.email,
    subject: t("digestSubject"),
    text: `${t("digestIntro")}\n\n${lines}\n\n${url}`,
    html: `<p>${escapeHtml(t("digestIntro"))}</p><pre>${escapeHtml(lines)}</pre><p><a href="${escapeHtml(url)}">${escapeHtml(url)}</a></p>`,
  });
  return true;
}
