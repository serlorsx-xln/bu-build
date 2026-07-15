import "server-only";
import { db } from "@/lib/db";
import { projectCardInclude } from "@/features/projects/types";
import type { ProjectCard } from "@/features/projects/types";
import { attachViewerInterest } from "@/features/projects/viewer-interest";
import type { WithViewerInterest } from "@/features/projects/viewer-interest";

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

export async function searchProjectIds(q: string, limit = 20): Promise<string[]> {
  // Prefer Postgres full-text ranking on the generated searchVector column.
  try {
    const rows = await db.$queryRaw<{ id: string }[]>`
      SELECT id FROM "Project"
      WHERE status = 'PUBLISHED'
        AND "searchVector" @@ websearch_to_tsquery('simple', ${q})
      ORDER BY ts_rank("searchVector", websearch_to_tsquery('simple', ${q})) DESC
      LIMIT ${limit}
    `;
    return rows.map((r) => r.id);
  } catch {
    // Fallback (e.g. setup.sql not applied): trigram/ILIKE on title+summary.
    const rows = await db.project.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { title: { contains: q, mode: "insensitive" } },
          { summary: { contains: q, mode: "insensitive" } },
          { body: { contains: q, mode: "insensitive" } },
        ],
      },
      select: { id: true },
      take: 20,
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r) => r.id);
  }
}

export async function searchAll(
  q: string,
  viewerId?: string | null,
): Promise<SearchResults> {
  const query = q.trim();
  if (!query) {
    return { projects: [], people: [], tags: [], spaces: [] };
  }

  const projectIds = await searchProjectIds(query);

  const [projectsUnordered, people, tags, spaces] = await Promise.all([
    db.project.findMany({
      where: { id: { in: projectIds } },
      include: projectCardInclude,
    }),
    db.profile.findMany({
      where: {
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
