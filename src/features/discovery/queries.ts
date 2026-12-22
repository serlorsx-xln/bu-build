import "server-only";
import { db } from "@/lib/db";
import { projectCardInclude } from "@/features/projects/types";
import { visiblePublishedWhere } from "@/lib/projects/access";
import { scoreProjectsForUser } from "./matching";
import { rolesForSkills } from "@/lib/role-label";
import { ROLE_SLUGS, type RoleSlug } from "@/lib/constants";

// Suggested teammates: people who share interests or skills with you and are
// open to collaborate. No follower graph — purely interest/skill compatibility.
export async function getSuggestedPeople(userId: string, take = 5) {
  const me = await db.profile.findUnique({ where: { userId } });
  if (!me) {
    return db.profile.findMany({
      where: {
        userId: { not: userId },
        openToCollab: true,
        user: { status: "ACTIVE" },
      },
      take,
      orderBy: { createdAt: "desc" },
    });
  }

  const overlap = [...new Set([...me.skills, ...me.interests])];
  if (overlap.length === 0) {
    return db.profile.findMany({
      where: {
        userId: { not: userId },
        openToCollab: true,
        user: { status: "ACTIVE" },
      },
      take,
      orderBy: { createdAt: "desc" },
    });
  }

  return db.profile.findMany({
    where: {
      userId: { not: userId },
      openToCollab: true,
      user: { status: "ACTIVE" },
      OR: [
        { skills: { hasSome: overlap } },
        { interests: { hasSome: overlap } },
      ],
    },
    take,
    orderBy: { createdAt: "desc" },
  });
}

// Suggested projects: scored by shared interests/skills with open roles.
export async function getSuggestedProjects(userId: string, take = 4) {
  const ids = await scoreProjectsForUser(userId, take);
  if (ids.length === 0) {
    return db.project.findMany({
      where: {
        AND: [
          visiblePublishedWhere(userId),
          {
            authorId: { not: userId },
            roles: { some: { filled: false } },
          },
        ],
      },
      orderBy: { createdAt: "desc" },
      take,
      include: projectCardInclude,
    });
  }

  const projects = await db.project.findMany({
    where: { id: { in: ids } },
    include: projectCardInclude,
  });
  const byId = new Map(projects.map((p) => [p.id, p]));
  return ids.map((id) => byId.get(id)).filter(Boolean) as typeof projects;
}

const openPersonSelect = {
  id: true,
  userId: true,
  username: true,
  name: true,
  avatarUrl: true,
  headline: true,
  bio: true,
  skills: true,
  interests: true,
  faculty: true,
  major: true,
  year: true,
  lookingFor: true,
  updatedAt: true,
} as const;

export type OpenPerson = Awaited<ReturnType<typeof getOpenPeople>>[number];

/**
 * People directory: students open to collaborate, most recently active first.
 * `role` filters by a role slug (matched against skills, incl. synonyms).
 */
function openPeopleBaseWhere(excludeUserId?: string) {
  return {
    openToCollab: true,
    // Staff/system accounts are not teammates; empty profiles are noise.
    user: { status: "ACTIVE" as const, role: { notIn: ["GUEST" as const, "ADMIN" as const] } },
    ...(excludeUserId ? { userId: { not: excludeUserId } } : {}),
  };
}

/**
 * Role slugs that at least one listed person offers, with counts, in
 * ROLE_SLUGS order. The People filter only offers roles that return results.
 */
export async function getOpenPeopleRoleCounts(excludeUserId?: string) {
  const rows = await db.profile.findMany({
    where: { ...openPeopleBaseWhere(excludeUserId), skills: { isEmpty: false } },
    select: { skills: true },
    take: 1000,
  });
  const counts = new Map<RoleSlug, number>();
  for (const r of rows) {
    for (const slug of rolesForSkills(r.skills)) {
      counts.set(slug, (counts.get(slug) ?? 0) + 1);
    }
  }
  return ROLE_SLUGS.filter((slug) => counts.has(slug)).map((slug) => ({
    slug,
    count: counts.get(slug)!,
  }));
}

export async function getOpenPeople({
  role,
  q,
  excludeUserId,
  take = 48,
}: {
  role?: string;
  q?: string;
  excludeUserId?: string;
  take?: number;
}) {
  const query = q?.trim();
  const people = await db.profile.findMany({
    where: {
      ...openPeopleBaseWhere(excludeUserId),
      AND: [
        { OR: [{ headline: { not: null } }, { skills: { isEmpty: false } }] },
        ...(query
          ? [
              {
                OR: [
                  { name: { contains: query, mode: "insensitive" as const } },
                  {
                    username: { contains: query, mode: "insensitive" as const },
                  },
                  {
                    headline: { contains: query, mode: "insensitive" as const },
                  },
                  {
                    lookingFor: {
                      contains: query,
                      mode: "insensitive" as const,
                    },
                  },
                  { major: { contains: query, mode: "insensitive" as const } },
                  {
                    faculty: { contains: query, mode: "insensitive" as const },
                  },
                  { skills: { has: query } },
                  { interests: { has: query } },
                ],
              },
            ]
          : []),
      ],
    },
    orderBy: { updatedAt: "desc" },
    take: role ? 300 : take,
    select: openPersonSelect,
  });

  const filtered = role
    ? people.filter((p) => rolesForSkills(p.skills).includes(role as never))
    : people;

  // Profiles that say what they want float to the top.
  return filtered
    .sort((a, b) => Number(!!b.lookingFor) - Number(!!a.lookingFor))
    .slice(0, take);
}
