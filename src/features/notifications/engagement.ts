import "server-only";
import { db } from "@/lib/db";
import { createNotification } from "@/features/notifications/service";
import { rateLimit } from "@/lib/ratelimit";

type EngagementMilestone =
  | "first_view"
  | "first_interest"
  | "first_request"
  | "views_10";

async function alreadyNotified(
  projectId: string,
  authorId: string,
  milestone: EngagementMilestone,
): Promise<boolean> {
  const rows = await db.notification.findMany({
    where: {
      recipientId: authorId,
      type: "PROJECT_ENGAGEMENT",
    },
    select: { data: true },
    take: 200,
  });
  return rows.some((r) => {
    const d = r.data as { milestone?: string; projectId?: string } | null;
    return d?.milestone === milestone && d?.projectId === projectId;
  });
}

/** Notify project author on engagement milestones (anti-spam). */
export async function notifyAuthorEngagement(
  projectId: string,
  milestone: EngagementMilestone,
): Promise<void> {
  const project = await db.project.findUnique({
    where: { id: projectId },
    select: { id: true, slug: true, title: true, authorId: true, viewCount: true },
  });
  if (!project) return;

  if (await alreadyNotified(project.id, project.authorId, milestone)) return;

  const rlKey =
    milestone === "first_view" || milestone.startsWith("views_")
      ? `engagement-view:${project.authorId}:${project.id}`
      : `engagement:${project.authorId}:${milestone}:${project.id}`;

  const window =
    milestone === "first_view" || milestone.startsWith("views_")
      ? 60 * 60 * 24
      : 60 * 60 * 24 * 365;
  const rl = await rateLimit(rlKey, 1, window);
  if (!rl.success) return;

  const keys: Record<EngagementMilestone, string> = {
    first_view: "engagementFirstView",
    first_interest: "engagementFirstInterest",
    first_request: "engagementFirstRequest",
    views_10: "engagementViews10",
  };

  const i18nKey = keys[milestone];
  const params =
    milestone === "views_10"
      ? { project: project.title, count: String(project.viewCount) }
      : { project: project.title };

  await createNotification({
    recipientId: project.authorId,
    type: "PROJECT_ENGAGEMENT",
    title: project.title,
    url: `/projects/${project.slug}`,
    data: {
      i18nKey,
      params,
      milestone,
      projectId: project.id,
    },
  });
}

export async function checkViewMilestones(
  projectId: string,
  viewCount: number,
): Promise<void> {
  if (viewCount === 1) {
    await notifyAuthorEngagement(projectId, "first_view");
  } else if (viewCount >= 10 && viewCount % 10 === 0) {
    await notifyAuthorEngagement(projectId, "views_10");
  }
}
