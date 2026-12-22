import "server-only";
import { db } from "@/lib/db";
import { canModerate } from "@/lib/auth/guards";
import type { SessionUser } from "@/lib/auth/session";
import { visiblePublishedWhere } from "@/lib/projects/access";
import { publicUserSelect } from "@/lib/public-user";

export async function getProfileByUsername(
  username: string,
  viewer?: SessionUser | null,
) {
  const profile = await db.profile.findUnique({
    where: { username: username.toLowerCase() },
    include: {
      user: {
        select: { id: true, role: true, status: true, createdAt: true },
      },
    },
  });
  if (!profile) return null;
  const hidden =
    profile.user.status === "BANNED" || profile.user.status === "SUSPENDED";
  if (hidden && !canModerate(viewer ?? null) && viewer?.id !== profile.userId) {
    return null;
  }
  return profile;
}

export async function getProfileProjects(
  userId: string,
  viewerId?: string | null,
) {
  return db.project.findMany({
    where: {
      AND: [visiblePublishedWhere(viewerId), { authorId: userId }],
    },
    orderBy: { createdAt: "desc" },
    include: {
      category: true,
      tags: { include: { tag: true } },
      roles: true,
      author: { select: publicUserSelect },
      _count: { select: { interests: true, comments: true, requests: true } },
    },
  });
}

export async function isUsernameAvailable(
  username: string,
  excludeUserId?: string,
): Promise<boolean> {
  const existing = await db.profile.findUnique({
    where: { username: username.toLowerCase() },
    select: { userId: true },
  });
  if (!existing) return true;
  return existing.userId === excludeUserId;
}

export async function getCollaborationStats(
  userId: string,
  viewerId?: string | null,
) {
  const [projects, accepted, contributions] = await Promise.all([
    db.project.count({
      where: { AND: [visiblePublishedWhere(viewerId), { authorId: userId }] },
    }),
    db.collaborationRequest.count({
      where: { project: { authorId: userId }, status: "ACCEPTED" },
    }),
    db.collaborationRequest.count({
      where: { fromId: userId, status: "ACCEPTED" },
    }),
  ]);
  return { projects, accepted, contributions };
}
