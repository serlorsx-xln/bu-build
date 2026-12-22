import "server-only";
import { db } from "@/lib/db";
import { canModerate } from "@/lib/auth/guards";
import type { SessionUser } from "@/lib/auth/session";
import { actionError } from "@/i18n/server-messages";
import type { Prisma } from "@prisma/client";

export function visiblePublishedWhere(
  viewerId?: string | null,
): Prisma.ProjectWhereInput {
  return {
    status: "PUBLISHED",
    OR: [
      { spaceId: null },
      { space: { isPrivate: false } },
      ...(viewerId
        ? [
            { space: { memberships: { some: { userId: viewerId } } } },
            { authorId: viewerId },
          ]
        : []),
    ],
  };
}

export function canViewProject(
  project: {
    status: string;
    authorId: string;
    space?: { isPrivate: boolean } | null;
  },
  user: SessionUser | null,
  opts?: { isSpaceMember?: boolean },
): boolean {
  if (project.status === "REMOVED") return false;

  if (project.status !== "PUBLISHED") {
    if (!user) return false;
    if (project.authorId === user.id) return true;
    return canModerate(user);
  }

  if (canModerate(user)) return true;
  if (user?.id === project.authorId) return true;
  if (project.space?.isPrivate) return !!opts?.isSpaceMember;
  return true;
}

export async function resolveProjectAccess(
  project: {
    status: string;
    authorId: string;
    space?: { id: string; isPrivate: boolean } | null;
  },
  user: SessionUser | null,
): Promise<boolean> {
  let isSpaceMember = false;
  if (project.space?.isPrivate && user) {
    const member = await db.spaceMembership.findUnique({
      where: { spaceId_userId: { spaceId: project.space.id, userId: user.id } },
    });
    isSpaceMember = !!member;
  }
  return canViewProject(project, user, { isSpaceMember });
}

export async function assertPublishedProject(
  projectId: string,
  viewerId?: string,
): Promise<void> {
  const project = await db.project.findUnique({
    where: { id: projectId },
    select: {
      status: true,
      authorId: true,
      space: { select: { id: true, isPrivate: true } },
    },
  });
  if (!project) throw new Error(await actionError("projectNotFound"));
  if (project.status !== "PUBLISHED") {
    throw new Error(await actionError("projectNotPublished"));
  }
  if (!project.space?.isPrivate) return;
  if (project.authorId === viewerId) return;
  if (!viewerId) {
    throw new Error(await actionError("spaceMembershipRequired"));
  }
  const member = await db.spaceMembership.findUnique({
    where: { spaceId_userId: { spaceId: project.space.id, userId: viewerId } },
  });
  if (!member) {
    throw new Error(await actionError("spaceMembershipRequired"));
  }
}
