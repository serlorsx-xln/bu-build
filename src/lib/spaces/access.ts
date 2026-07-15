import "server-only";
import { db } from "@/lib/db";
import { actionError } from "@/i18n/server-messages";

export async function getSpaceAccess(spaceId: string, userId?: string) {
  const space = await db.space.findUnique({ where: { id: spaceId } });
  if (!space) {
    return { space: null, isMember: false, canView: false };
  }
  if (!space.isPrivate) {
    return { space, isMember: false, canView: true };
  }
  if (!userId) {
    return { space, isMember: false, canView: false };
  }
  const member = await db.spaceMembership.findUnique({
    where: { spaceId_userId: { spaceId, userId } },
  });
  return { space, isMember: !!member, canView: !!member };
}

export async function assertCanJoinSpace(
  spaceId: string,
  _userId: string,
): Promise<void> {
  const space = await db.space.findUnique({ where: { id: spaceId } });
  if (!space) throw new Error(await actionError("notFound"));
  if (space.isPrivate) {
    throw new Error(await actionError("privateSpaceJoinDenied"));
  }
}

export async function assertSpaceMember(
  spaceId: string,
  userId: string,
): Promise<void> {
  const member = await db.spaceMembership.findUnique({
    where: { spaceId_userId: { spaceId, userId } },
  });
  if (!member) {
    throw new Error(await actionError("spaceMembershipRequired"));
  }
}

export async function canViewSpaceFeed(
  spaceId: string,
  userId?: string,
): Promise<boolean> {
  const { canView } = await getSpaceAccess(spaceId, userId);
  return canView;
}
