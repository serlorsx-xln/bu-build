import "server-only";
import { db } from "@/lib/db";
import { createNotification } from "@/features/notifications/service";
import { rateLimit } from "@/lib/ratelimit";
import { findUsersForProject } from "./matching";

/** Notify matched users when a project is published. Returns count notified. */
export async function notifyProjectMatches(projectId: string): Promise<number> {
  const project = await db.project.findUnique({
    where: { id: projectId },
    select: {
      id: true,
      slug: true,
      title: true,
      authorId: true,
      space: { select: { isPrivate: true } },
      roles: { where: { filled: false }, select: { role: true } },
    },
  });
  if (!project) return 0;
  if (project.space?.isPrivate) return 0;

  const candidates = await findUsersForProject(projectId, { limit: 10 });
  if (candidates.length === 0) return 0;

  const openRoles = project.roles.map((r) => r.role);
  const rolesLabel = openRoles.slice(0, 3).join(", ");

  let notified = 0;
  for (const candidate of candidates) {
    const rl = await rateLimit(`match-notify:${candidate.userId}`, 3, 60 * 60 * 24);
    if (!rl.success) continue;

    const i18nKey =
      openRoles.length > 0 ? "sharedProjectMatch" : "sharedProjectMatchNoRoles";
    const params =
      openRoles.length > 0
        ? { project: project.title, roles: rolesLabel }
        : { project: project.title };

    await createNotification({
      recipientId: candidate.userId,
      actorId: project.authorId,
      type: "PROJECT_MATCH",
      title: project.title,
      url: `/projects/${project.slug}`,
      data: { i18nKey, params },
    });
    notified++;
  }

  return notified;
}
