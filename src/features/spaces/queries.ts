import "server-only";
import { db } from "@/lib/db";
import { publicUserSelect } from "@/lib/public-user";

export async function getSpaces(userId?: string) {
  return db.space.findMany({
    where: userId
      ? {
          OR: [
            { isPrivate: false },
            { memberships: { some: { userId } } },
          ],
        }
      : { isPrivate: false },
    orderBy: { memberships: { _count: "desc" } },
    include: {
      _count: { select: { memberships: true, projects: true } },
    },
  });
}

export async function getSpaceBySlug(slug: string, userId?: string) {
  const space = await db.space.findUnique({
    where: { slug },
    include: {
      _count: { select: { memberships: true, projects: true } },
      memberships: {
        include: { user: { select: publicUserSelect } },
        orderBy: { createdAt: "asc" },
        take: 12,
      },
    },
  });
  if (!space) return null;
  if (space.isPrivate && userId) {
    const member = await db.spaceMembership.findUnique({
      where: { spaceId_userId: { spaceId: space.id, userId } },
    });
    if (!member) return null;
  } else if (space.isPrivate && !userId) {
    return null;
  }
  return space;
}

export async function getMembership(spaceId: string, userId: string) {
  return db.spaceMembership.findUnique({
    where: { spaceId_userId: { spaceId, userId } },
  });
}
