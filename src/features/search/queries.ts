import "server-only";
import { db } from "@/lib/db";
import { projectCardInclude } from "@/features/projects/types";
import type { ProjectCard } from "@/features/projects/types";
import { attachViewerInterest } from "@/features/projects/viewer-interest";
import type { WithViewerInterest } from "@/features/projects/viewer-interest";
import { visiblePublishedWhere } from "@/lib/projects/access";

export interface SearchResults {
  projects: WithViewerInterest<ProjectCard>[];
  people: {
    id: string;
    username: string;
    name: string;
    headline: string | null;
    avatarUrl: string | null;
    skills: string[];
  }[];
  tags: { slug: string; name: string }[];
  spaces: { slug: string; name: string; description: string | null }[];
}

async function substringProjectIds(
  q: string,
  limit: number,
  viewerId?: string | null,
): Promise<string[]> {
  const rows = await db.project.findMany({
    where: {
      AND: [
        visiblePublishedWhere(viewerId),
        {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
            { body: { contains: q, mode: "insensitive" } },
            { tags: { some: { tag: { name: { contains: q, mode: "insensitive" } } } } },
          ],
        },
      ],
    },
    select: { id: true },
    take: limit,
    orderBy: { createdAt: "desc" },
  });
  return rows.map((r) => r.id);
}

export async function searchProjectIds(
  q: string,
  limit = 20,
  viewerId?: string | null,
): Promise<string[]> {
  const viewer = viewerId ?? null;
  let ranked: string[] = [];
  // Prefer Postgres full-text ranking on the generated searchVector column.
  try {
    const rows = await db.$queryRaw<{ id: string }[]>`
      SELECT p.id FROM "Project" p
      LEFT JOIN "Space" s ON s.id = p."spaceId"
      WHERE p.status = 'PUBLISHED'
        AND p."searchVector" @@ websearch_to_tsquery('simple', ${q})
        AND (
          p."spaceId" IS NULL
          OR COALESCE(s."isPrivate", false) = false
          OR p."authorId" = ${viewer}
          OR (
            ${viewer}::text IS NOT NULL
            AND EXISTS (
              SELECT 1 FROM "SpaceMembership" m
              WHERE m."spaceId" = s.id AND m."userId" = ${viewer}
            )
          )
        )
      ORDER BY ts_rank(p."searchVector", websearch_to_tsquery('simple', ${q})) DESC
      LIMIT ${limit}
    `;
    ranked = rows.map((r) => r.id);
  } catch {
    // setup.sql not applied: substring search below covers it.
  }
  if (ranked.length >= limit) return ranked;

  // Full-text search cannot segment Thai (no spaces between words) and misses
  // partial words, so top up with a substring match.
  const extra = await substringProjectIds(q, limit, viewerId);
  const seen = new Set(ranked);
  for (const id of extra) {
    if (ranked.length >= limit) break;
    if (!seen.has(id)) {
      ranked.push(id);
      seen.add(id);
    }
  }
  return ranked;
}

export async function searchAll(
  q: string,
  viewerId?: string | null,
): Promise<SearchResults> {
  const query = q.trim();
  if (!query) {
    return { projects: [], people: [], tags: [], spaces: [] };
  }

  const projectIds = await searchProjectIds(query, 20, viewerId);

  const [projectsUnordered, people, tags, spaces] = await Promise.all([
    db.project.findMany({
      where: { id: { in: projectIds } },
      include: projectCardInclude,
    }),
    db.profile.findMany({
      where: {
        user: { status: "ACTIVE" },
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { username: { contains: query, mode: "insensitive" } },
          { headline: { contains: query, mode: "insensitive" } },
          { skills: { hasSome: [query] } },
          { interests: { hasSome: [query] } },
        ],
      },
      take: 12,
      select: {
        id: true,
        username: true,
        name: true,
        headline: true,
        avatarUrl: true,
        skills: true,
      },
    }),
    db.tag.findMany({
      where: { name: { contains: query, mode: "insensitive" } },
      take: 10,
      select: { slug: true, name: true },
    }),
    db.space.findMany({
      where: {
        isPrivate: false,
        OR: [
          { name: { contains: query, mode: "insensitive" } },
          { description: { contains: query, mode: "insensitive" } },
        ],
      },
      take: 6,
      select: { slug: true, name: true, description: true },
    }),
  ]);

  // Preserve FTS rank order.
  const byId = new Map(projectsUnordered.map((p) => [p.id, p]));
  const projects = await attachViewerInterest(
    projectIds
      .map((id) => byId.get(id))
      .filter((p): p is ProjectCard => !!p),
    viewerId,
  );

  return { projects, people, tags, spaces };
}
