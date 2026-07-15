import "server-only";
import { db } from "@/lib/db";

export async function getProfileByUsername(username: string) {
  return db.profile.findUnique({
    where: { username: username.toLowerCase() },
    include: {
      user: {
        select: { id: true, role: true, status: true, createdAt: true },
      },
    },
  });
}

export async function getProfileProjects(userId: string) {
  return db.project.findMany({
    where: { authorId: userId, status: "PUBLISHED" },
    orderBy: { createdAt: "desc" },
    include: {
      category: true,
      tags: { include: { tag: true } },
      roles: true,
      author: { include: { profile: true } },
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

export async function getCollaborationStats(userId: string) {
  const [projects, accepted, contributions] = await Promise.all([
    db.project.count({ where: { authorId: userId, status: "PUBLISHED" } }),
    db.collaborationRequest.count({
      where: { project: { authorId: userId }, status: "ACCEPTED" },
    }),
    db.collaborationRequest.count({
      where: { fromId: userId, status: "ACCEPTED" },
    }),
  ]);
  return { projects, accepted, contributions };
}
