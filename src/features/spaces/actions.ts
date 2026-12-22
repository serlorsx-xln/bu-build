"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { runAction, type ActionResult } from "@/lib/action";
import { requireVerifiedStudent } from "@/lib/auth/guards";
import { rateLimit } from "@/lib/ratelimit";
import { sanitizePlain } from "@/lib/sanitize";
import { getValidationMsg, actionError } from "@/i18n/server-messages";
import { slugify } from "@/lib/utils";
import { spaceSchema } from "./schema";
import { assertCanJoinSpace } from "@/lib/spaces/access";
import { createNotification } from "@/features/notifications/service";

export async function createSpaceAction(
  input: unknown,
): Promise<ActionResult<{ slug: string }>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    const rl = await rateLimit(`space:${me.id}`, 5, 60 * 60 * 24);
    if (!rl.success) throw new Error(await actionError("tooManySpaces"));

    const data = spaceSchema(await getValidationMsg()).parse(input);
    const base = slugify(data.name).slice(0, 40) || "space";
    let slug = base;
    if (await db.space.findUnique({ where: { slug } })) {
      slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
    }

    const space = await db.space.create({
      data: {
        slug,
        name: sanitizePlain(data.name),
        description: data.description ? sanitizePlain(data.description) : null,
        iconUrl: data.iconUrl || null,
        bannerUrl: data.bannerUrl || null,
        isPrivate: data.isPrivate,
        memberships: { create: { userId: me.id, role: "OWNER" } },
      },
    });

    revalidatePath("/spaces");
    return { slug: space.slug };
  });
}

export async function toggleSpaceMembershipAction(
  spaceId: string,
): Promise<ActionResult<{ joined: boolean }>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    const existing = await db.spaceMembership.findUnique({
      where: { spaceId_userId: { spaceId, userId: me.id } },
    });

    if (existing) {
      if (existing.role === "OWNER")
        throw new Error(await actionError("ownerCannotLeave"));
      await db.spaceMembership.delete({ where: { id: existing.id } });
      revalidatePath("/spaces");
      return { joined: false };
    }

    await assertCanJoinSpace(spaceId, me.id);

    try {
      await db.spaceMembership.create({
        data: { spaceId, userId: me.id, role: "MEMBER" },
      });
    } catch (e) {
      // A double click already joined; the end state is the same.
      if (!isUniqueViolation(e)) throw e;
    }
    revalidatePath("/spaces");
    return { joined: true };
  });
}

export async function inviteToSpaceAction(
  spaceId: string,
  username: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    const rl = await rateLimit(`space-invite:${me.id}`, 20, 60 * 60);
    if (!rl.success) throw new Error(await actionError("tooManyInvites"));

    const space = await db.space.findUnique({
      where: { id: spaceId },
      select: { id: true, slug: true, name: true, isPrivate: true },
    });
    if (!space) throw new Error(await actionError("notFound"));

    const membership = await db.spaceMembership.findUnique({
      where: { spaceId_userId: { spaceId, userId: me.id } },
    });
    if (membership?.role !== "OWNER") {
      throw new Error(await actionError("notSpaceOwner"));
    }

    const handle = username.trim().toLowerCase();
    const profile = await db.profile.findUnique({
      where: { username: handle },
      include: { user: { select: { id: true, status: true } } },
    });
    if (!profile || profile.user.status !== "ACTIVE") {
      throw new Error(await actionError("userNotFound"));
    }
    if (profile.userId === me.id) {
      throw new Error(await actionError("cannotInviteSelf"));
    }

    const already = await db.spaceMembership.findUnique({
      where: { spaceId_userId: { spaceId, userId: profile.userId } },
    });
    if (already) throw new Error(await actionError("alreadySpaceMember"));

    try {
      await db.spaceMembership.create({
        data: { spaceId, userId: profile.userId, role: "MEMBER" },
      });
    } catch (e) {
      // Joined between the check above and this insert.
      if (isUniqueViolation(e)) throw new Error(await actionError("alreadySpaceMember"));
      throw e;
    }

    await createNotification({
      recipientId: profile.userId,
      actorId: me.id,
      type: "SPACE_INVITE",
      title: space.name,
      url: `/spaces/${space.slug}`,
      data: {
        i18nKey: "spaceInvite",
        params: { space: space.name },
      },
    });

    revalidatePath(`/spaces/${space.slug}`);
    revalidatePath("/spaces");
    return undefined;
  });
}

function isUniqueViolation(e: unknown): boolean {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}
