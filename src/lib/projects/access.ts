import "server-only";
import { db } from "@/lib/db";
import { canModerate } from "@/lib/auth/guards";
import type { SessionUser } from "@/lib/auth/session";
import { actionError } from "@/i18n/server-messages";

export function canViewProject(
  project: { status: string; authorId: string },
  user: SessionUser | null,
): boolean {
  if (project.status === "REMOVED") return false;
  if (project.status === "PUBLISHED") return true;
  if (!user) return false;
  if (project.authorId === user.id) return true;
  return canModerate(user);
}

export async function assertPublishedProject(projectId: string): Promise<void> {
  const project = await db.project.findUnique({
    where: { id: projectId },
    select: { status: true },
  });
  if (!project) throw new Error(await actionError("projectNotFound"));
  if (project.status !== "PUBLISHED") {
    throw new Error(await actionError("projectNotPublished"));
  }
}
