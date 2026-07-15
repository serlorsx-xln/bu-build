"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { runAction, type ActionResult } from "@/lib/action";
import { requireVerifiedStudent } from "@/lib/auth/guards";
import { rateLimit } from "@/lib/ratelimit";
import { sanitizePlain } from "@/lib/sanitize";
import { getValidationMsg, actionError } from "@/i18n/server-messages";
import { slugify } from "@/lib/utils";
import { spaceSchema } from "./schema";
import { assertCanJoinSpace } from "@/lib/spaces/access";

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

    await db.spaceMembership.create({
      data: { spaceId, userId: me.id, role: "MEMBER" },
    });
    revalidatePath("/spaces");
    return { joined: true };
  });
}
