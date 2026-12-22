import "server-only";
import { db } from "@/lib/db";
import { CATEGORY_BY_SLUG, type CategorySlug } from "@/lib/constants";
import { slugify } from "@/lib/utils";
import { visiblePublishedWhere } from "@/lib/projects/access";
import { rolesForSkills } from "@/lib/role-label";

export interface ProjectMatchContext {
  id: string;
  authorId: string;
  categorySlug: string | null;
  categoryName: string | null;
  tagSlugs: string[];
  tagNames: string[];
  openRoles: string[];
}

export interface ProfileMatchInput {
  userId: string;
  skills: string[];
  interests: string[];
  openToCollab: boolean;
}

export interface MatchCandidate {
  userId: string;
  score: number;
  profile: {
    username: string;
    name: string;
  };
}

function normalizeToken(value: string): string {
  return slugify(value.trim().toLowerCase()) || value.trim().toLowerCase();
}

function tokenSet(values: string[]): Set<string> {
  const out = new Set<string>();
  for (const v of values) {
    const n = normalizeToken(v);
    if (n) out.add(n);
    out.add(v.trim().toLowerCase());
  }
  return out;
}

function overlapCount(a: Set<string>, b: Set<string>): number {
  let n = 0;
  for (const x of a) if (b.has(x)) n++;
  return n;
}

/** Score how well a profile matches a project (0–100). */
export function scoreProfileForProject(
  profile: ProfileMatchInput,
  project: ProjectMatchContext,
): number {
  if (!profile.openToCollab) return 0;

  let score = 0;
  const interests = tokenSet(profile.interests);
  const skills = tokenSet(profile.skills);

  const tagTokens = tokenSet([...project.tagSlugs, ...project.tagNames]);
  const tagOverlap = overlapCount(interests, tagTokens);
  if (tagOverlap > 0) score += Math.min(30, tagOverlap * 15);

  if (project.categorySlug) {
    const cat = CATEGORY_BY_SLUG[project.categorySlug as CategorySlug];
    const catTokens = tokenSet([
      project.categorySlug,
      project.categoryName ?? "",
      cat?.name ?? "",
    ]);
    if (overlapCount(interests, catTokens) > 0) score += 20;
  }

  // Roles are compared as canonical slugs, so "Figma" on a profile still
  // matches a project asking for a "designer".
  const roleTokens = tokenSet(rolesForSkills(project.openRoles));
  const skillRoles = tokenSet(rolesForSkills(profile.skills));
  const roleOverlap = Math.max(
    overlapCount(skills, tokenSet(project.openRoles)),
    overlapCount(skillRoles, roleTokens),
  );
  if (roleOverlap > 0) score += Math.min(25, roleOverlap * 12);

  // Bonus when project still needs teammates.
  if (project.openRoles.length > 0) score += 5;

  return Math.min(100, score);
}

export function buildProjectMatchContext(project: {
  id: string;
  authorId: string;
  category: { slug: string; name: string } | null;
  tags: { tag: { slug: string; name: string } }[];
  roles: { role: string; filled: boolean }[];
}): ProjectMatchContext {
  return {
    id: project.id,
    authorId: project.authorId,
    categorySlug: project.category?.slug ?? null,
    categoryName: project.category?.name ?? null,
    tagSlugs: project.tags.map((t) => t.tag.slug),
    tagNames: project.tags.map((t) => t.tag.name),
    openRoles: project.roles.filter((r) => !r.filled).map((r) => r.role),
  };
}

const projectMatchInclude = {
  category: { select: { slug: true, name: true } },
  tags: { include: { tag: { select: { slug: true, name: true } } } },
  roles: { select: { role: true, filled: true } },
} as const;

/** Find users who may be interested in a newly published project. */
export async function findUsersForProject(
  projectId: string,
  opts: { limit?: number } = {},
): Promise<MatchCandidate[]> {
  const limit = opts.limit ?? 10;

  const project = await db.project.findUnique({
    where: { id: projectId },
    select: { id: true, authorId: true, ...projectMatchInclude },
  });
  if (!project) return [];

  const ctx = buildProjectMatchContext(project);

  const [profiles, bookmarked] = await Promise.all([
    db.profile.findMany({
      where: {
        openToCollab: true,
        userId: { not: project.authorId },
        user: { status: "ACTIVE", role: { not: "GUEST" } },
      },
      select: {
        userId: true,
        username: true,
        name: true,
        skills: true,
        interests: true,
        openToCollab: true,
      },
    }),
    db.interest.findMany({
      where: { projectId },
      select: { userId: true },
    }),
  ]);

  const skip = new Set(bookmarked.map((b) => b.userId));

  const scored = profiles
    .filter((p) => !skip.has(p.userId))
    .map((p) => ({
      userId: p.userId,
      score: scoreProfileForProject(
        {
          userId: p.userId,
          skills: p.skills,
          interests: p.interests,
          openToCollab: p.openToCollab,
        },
        ctx,
      ),
      profile: { username: p.username, name: p.name },
    }))
    .filter((c) => c.score >= 15)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  return scored;
}

/** Score published projects for a user (pull suggestions). */
export async function scoreProjectsForUser(
  userId: string,
  take = 4,
): Promise<string[]> {
  const me = await db.profile.findUnique({ where: { userId } });
  if (!me) return [];

  const profile: ProfileMatchInput = {
    userId,
    skills: me.skills,
    interests: me.interests,
    openToCollab: me.openToCollab,
  };

  const projects = await db.project.findMany({
    where: {
      AND: [
        visiblePublishedWhere(userId),
        { authorId: { not: userId } },
      ],
    },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: { id: true, authorId: true, ...projectMatchInclude },
  });

  return projects
    .map((p) => ({
      id: p.id,
      score: scoreProfileForProject(profile, buildProjectMatchContext(p)),
    }))
    .filter((x) => x.score >= 10)
    .sort((a, b) => b.score - a.score)
    .slice(0, take)
    .map((x) => x.id);
}
