import "server-only";
import { db } from "@/lib/db";

export type WithViewerInterest<T> = T & { viewerInterested?: boolean };

/** Batch-attach whether the viewer has bookmarked each project. */
export async function attachViewerInterest<T extends { id: string }>(
  projects: T[],
  viewerId?: string | null,
): Promise<WithViewerInterest<T>[]> {
  if (!viewerId || projects.length === 0) return projects;

  const interested = await db.interest.findMany({
    where: {
      userId: viewerId,
      projectId: { in: projects.map((p) => p.id) },
    },
    select: { projectId: true },
  });
  const interestedIds = new Set(interested.map((i) => i.projectId));

  return projects.map((p) => ({
    ...p,
    viewerInterested: interestedIds.has(p.id),
  }));
}
