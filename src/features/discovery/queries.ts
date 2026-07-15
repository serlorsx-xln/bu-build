import "server-only";
import { db } from "@/lib/db";
import { projectCardInclude } from "@/features/projects/types";
import { scoreProjectsForUser } from "./matching";

// Suggested teammates: people who share interests or skills with you and are
// open to collaborate. No follower graph — purely interest/skill compatibility.
export async function getSuggestedPeople(userId: string, take = 5) {
  const me = await db.profile.findUnique({ where: { userId } });
  if (!me) {
    return db.profile.findMany({
      where: { userId: { not: userId }, openToCollab: true },
      take,
      orderBy: { createdAt: "desc" },
    });
  }

  const overlap = [...new Set([...me.skills, ...me.interests])];
  if (overlap.length === 0) {
    return db.profile.findMany({
      where: { userId: { not: userId }, openToCollab: true },
      take,
      orderBy: { createdAt: "desc" },
    });
  }

  return db.profile.findMany({
    where: {
      userId: { not: userId },
      openToCollab: true,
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
        status: "PUBLISHED",
        authorId: { not: userId },
        roles: { some: { filled: false } },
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
