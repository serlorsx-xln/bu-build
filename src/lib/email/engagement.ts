// No "server-only" here: src/lib/jobs/digest.ts runs this outside Next.
import { db } from "@/lib/db";
import {
  digestEmail,
  emailSettingsUrl,
  engagementEmail,
  type EngagementEmail,
} from "./content";
import { deliverEmail, emailConfigured } from "./send";
import { toLocale } from "./translator";

export async function sendEngagementEmail(
  userId: string,
  event: EngagementEmail,
): Promise<void> {
  if (!emailConfigured) return;

  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      email: true,
      locale: true,
      profile: { select: { emailOnCollab: true, emailOnInterest: true } },
    },
  });
  if (!user?.profile) return;
  if (event.kind === "request" && !user.profile.emailOnCollab) return;
  if (event.kind === "interest" && !user.profile.emailOnInterest) return;

  const { subject, content } = await engagementEmail(toLocale(user.locale), event);
  await deliverEmail({ to: user.email, subject, content, unsubscribeUrl: emailSettingsUrl });
}

/** Sends the last day's activity. Returns false when there is nothing to send. */
export async function sendDigestEmail(userId: string): Promise<boolean> {
  if (!emailConfigured) return false;

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { email: true, locale: true, profile: { select: { emailDigest: true } } },
  });
  if (!user?.profile?.emailDigest) return false;

  const createdAt = { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) };
  const fromOthers = { createdAt, userId: { not: userId } };
  const comments = { createdAt, removed: false, authorId: { not: userId } };
  const projects = await db.project.findMany({
    where: {
      authorId: userId,
      status: "PUBLISHED",
      OR: [
        { requests: { some: { createdAt } } },
        { interests: { some: fromOthers } },
        { comments: { some: comments } },
      ],
    },
    select: {
      title: true,
      slug: true,
      _count: {
        select: {
          requests: { where: { createdAt } },
          interests: { where: fromOthers },
          comments: { where: comments },
        },
      },
    },
    take: 10,
  });
  if (projects.length === 0) return false;

  const { subject, content } = await digestEmail(
    toLocale(user.locale),
    projects.map(({ title, slug, _count }) => ({ title, slug, ..._count })),
  );
  await deliverEmail({ to: user.email, subject, content, unsubscribeUrl: emailSettingsUrl });
  return true;
}
