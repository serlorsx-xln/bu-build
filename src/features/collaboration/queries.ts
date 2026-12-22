import "server-only";
import { db } from "@/lib/db";
import { publicUserSelect } from "@/lib/public-user";

export async function getProjectComments(projectId: string) {
  const comments = await db.comment.findMany({
    where: { projectId },
    orderBy: { createdAt: "asc" },
    include: { author: { select: publicUserSelect } },
  });
  // One visible level: direct replies under each root comment.
  const roots = comments.filter((c) => !c.parentId);
  const byParent = new Map<string, typeof comments>();
  for (const c of comments) {
    if (c.parentId) {
      const arr = byParent.get(c.parentId) ?? [];
      arr.push(c);
      byParent.set(c.parentId, arr);
    }
  }
  return roots.map((r) => ({
    ...r,
    replies: (byParent.get(r.id) ?? []).sort(
      (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
    ),
  }));
}

export async function getMyInterest(userId: string, projectId: string) {
  return db.interest.findUnique({
    where: { userId_projectId: { userId, projectId } },
  });
}

export async function getMyRequests(userId: string, projectId: string) {
  return db.collaborationRequest.findMany({
    where: { fromId: userId, projectId },
  });
}

export async function getAcceptedTeam(projectId: string) {
  return db.collaborationRequest.findMany({
    where: {
      projectId,
      status: "ACCEPTED",
      type: { in: ["JOIN", "COLLABORATE", "OFFER_HELP"] },
    },
    include: { from: { select: publicUserSelect } },
    orderBy: { createdAt: "asc" },
  });
}

export async function getRequestsForProject(projectId: string) {
  return db.collaborationRequest.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    include: { from: { select: publicUserSelect } },
  });
}

export async function getIncomingPendingRequestCount(
  userId: string,
): Promise<number> {
  return db.collaborationRequest.count({
    where: { project: { authorId: userId }, status: "PENDING" },
  });
}

// All incoming requests across the user's projects (inbox).
export async function getIncomingRequests(userId: string) {
  return db.collaborationRequest.findMany({
    where: { project: { authorId: userId } },
    orderBy: { createdAt: "desc" },
    include: {
      from: { select: publicUserSelect },
      project: { select: { id: true, title: true, slug: true } },
    },
  });
}

export async function getOutgoingRequests(userId: string) {
  return db.collaborationRequest.findMany({
    where: { fromId: userId },
    orderBy: { createdAt: "desc" },
    include: {
      project: {
        select: {
          id: true,
          title: true,
          slug: true,
          coverImageUrl: true,
          category: { select: { slug: true } },
          author: { select: publicUserSelect },
        },
      },
    },
  });
}
