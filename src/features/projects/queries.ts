import "server-only";
import { db } from "@/lib/db";
import { searchProjectIds } from "@/features/search/queries";
import { projectCardInclude, ownerProjectInclude } from "./types";
import { attachViewerInterest } from "./viewer-interest";
import { canViewSpaceFeed } from "@/lib/spaces/access";
import { rateLimit } from "@/lib/ratelimit";
import type { Prisma } from "@prisma/client";

const PAGE_SIZE = 12;

export interface FeedParams {
  category?: string;
  sort?: "trending" | "newest" | "needs-help";
  tag?: string;
  q?: string;
  spaceId?: string;
  cursor?: string;
  viewerId?: string;
}

export async function getFeed(params: FeedParams) {
  if (params.spaceId) {
    const allowed = await canViewSpaceFeed(params.spaceId, params.viewerId);
    if (!allowed) {
      return { items: [], nextCursor: null };
    }
  }

  let ftsIds: string[] | null = null;
  if (params.q?.trim()) {
    ftsIds = await searchProjectIds(params.q.trim(), 100);
    if (ftsIds.length === 0) {
      return { items: [], nextCursor: null };
    }
  }

  const where: Prisma.ProjectWhereInput = {
    status: "PUBLISHED",
    ...(ftsIds ? { id: { in: ftsIds } } : {}),
    ...(params.category
      ? { category: { slug: params.category } }
      : {}),
    ...(params.tag ? { tags: { some: { tag: { slug: params.tag } } } } : {}),
    ...(params.spaceId ? { spaceId: params.spaceId } : {}),
    ...(params.sort === "needs-help"
      ? { roles: { some: { filled: false } } }
      : {}),
    ...(params.q && !ftsIds
      ? {
          OR: [
            { title: { contains: params.q, mode: "insensitive" } },
            { summary: { contains: params.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  // "Trending": recent + engagement. Approximate with interests+requests count
  // over recently-active projects. Newest: createdAt desc.
  const orderBy: Prisma.ProjectOrderByWithRelationInput[] =
    params.sort === "newest" || params.sort === "needs-help"
      ? [{ createdAt: "desc" }]
      : [{ interests: { _count: "desc" } }, { createdAt: "desc" }];

  const rows = await db.project.findMany({
    where,
    orderBy,
    take: PAGE_SIZE + 1,
    ...(params.cursor ? { cursor: { id: params.cursor }, skip: 1 } : {}),
    include: projectCardInclude,
  });

  const hasMore = rows.length > PAGE_SIZE;
  let page = hasMore ? rows.slice(0, PAGE_SIZE) : rows;

  if (
    !params.cursor &&
    !params.q &&
    !params.category &&
    !params.tag &&
    !params.spaceId
  ) {
    const pinned = await getPinnedProjects(3);
    if (pinned.length > 0) {
      const pinnedIds = new Set(pinned.map((p) => p.id));
      page = [...pinned, ...page.filter((p) => !pinnedIds.has(p.id))].slice(
        0,
        PAGE_SIZE,
      );
    }
  }

  if (ftsIds) {
    page = [...page].sort(
      (a, b) => ftsIds.indexOf(a.id) - ftsIds.indexOf(b.id),
    );
  }

  const feedItems = await attachViewerInterest(page, params.viewerId);

  return {
    items: feedItems,
    nextCursor: hasMore ? page[page.length - 1]?.id : null,
  };
}

export async function getProjectBySlug(slug: string) {
  return db.project.findUnique({
    where: { slug },
    include: {
      category: true,
      tags: { include: { tag: true } },
      roles: true,
      media: { orderBy: { sort: "asc" } },
      space: true,
      author: { include: { profile: true } },
      _count: { select: { interests: true, comments: true, requests: true } },
    },
  });
}

export async function getRelatedProjects(
  projectId: string,
  categoryId: string | null,
  take = 3,
) {
  return db.project.findMany({
    where: {
      id: { not: projectId },
      status: "PUBLISHED",
      ...(categoryId ? { categoryId } : {}),
    },
    orderBy: { createdAt: "desc" },
    take,
    include: projectCardInclude,
  });
}

export async function getTrendingProjects(take = 5) {
  const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 14);
  return db.project.findMany({
    where: { status: "PUBLISHED", createdAt: { gte: since } },
    orderBy: [{ interests: { _count: "desc" } }, { viewCount: "desc" }],
    take,
    include: projectCardInclude,
  });
}

export async function getCategoryCounts() {
  const rows = await db.project.groupBy({
    by: ["categoryId"],
    where: { status: "PUBLISHED" },
    _count: { _all: true },
  });
  const map = new Map<string, number>();
  for (const r of rows) if (r.categoryId) map.set(r.categoryId, r._count._all);
  return map;
}

export async function incrementProjectView(
  id: string,
  authorId?: string,
  viewerKey?: string,
) {
  if (viewerKey) {
    const rl = await rateLimit(`view:${id}:${viewerKey}`, 1, 60 * 30);
    if (!rl.success) return;
  }

  const updated = await db.project
    .update({
      where: { id },
      data: { viewCount: { increment: 1 } },
      select: { viewCount: true, authorId: true },
    })
    .catch(() => null);

  if (updated && authorId && updated.authorId !== authorId) {
    const { checkViewMilestones } = await import(
      "@/features/notifications/engagement"
    );
    await checkViewMilestones(id, updated.viewCount).catch(() => {});
  }
}

export async function getAuthorProjects(userId: string) {
  const projects = await db.project.findMany({
    where: { authorId: userId },
    orderBy: { updatedAt: "desc" },
    include: ownerProjectInclude,
  });

  if (projects.length === 0) return [];

  const ids = projects.map((p) => p.id);
  const [commentMax, requestMax] = await Promise.all([
    db.comment.groupBy({
      by: ["projectId"],
      where: { projectId: { in: ids } },
      _max: { createdAt: true },
    }),
    db.collaborationRequest.groupBy({
      by: ["projectId"],
      where: { projectId: { in: ids } },
      _max: { createdAt: true },
    }),
  ]);

  const commentAt = new Map(
    commentMax.map((r) => [r.projectId, r._max.createdAt]),
  );
  const requestAt = new Map(
    requestMax.map((r) => [r.projectId, r._max.createdAt]),
  );

  return projects.map((p) => {
    const dates = [
      p.updatedAt,
      commentAt.get(p.id),
      requestAt.get(p.id),
    ].filter(Boolean) as Date[];
    const lastActivityAt = dates.reduce((a, b) => (a > b ? a : b));
    return { ...p, lastActivityAt };
  });
}

async function getPinnedProjects(take = 3) {
  const now = new Date();
  return db.project.findMany({
    where: {
      status: "PUBLISHED",
      pinnedUntil: { gt: now },
    },
    orderBy: [{ featuredSort: "asc" }, { createdAt: "desc" }],
    take,
    include: projectCardInclude,
  });
}

export async function getFeaturedProjects(take = 6) {
  const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 14);
  return db.project.findMany({
    where: {
      status: "PUBLISHED",
      featuredAt: { gte: since },
    },
    orderBy: [{ featuredSort: "asc" }, { featuredAt: "desc" }],
    take,
    include: projectCardInclude,
  });
}
