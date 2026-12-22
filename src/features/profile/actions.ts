"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { runAction, type ActionResult } from "@/lib/action";
import { requireUser, requireVerifiedStudent } from "@/lib/auth/guards";
import { sanitizePlain } from "@/lib/sanitize";
import { getValidationMsg, actionError } from "@/i18n/server-messages";
import { isUsernameAvailable } from "./queries";
import { onboardingSchema, profileSchema } from "./schema";

export async function completeOnboardingAction(
  input: unknown,
): Promise<ActionResult<{ username: string }>> {
  return runAction(async () => {
    const user = await requireUser();
    if (!user.emailVerified) throw new Error(await actionError("verifyEmailFirst"));

    const data = onboardingSchema(await getValidationMsg()).parse(input);

    if (!(await isUsernameAvailable(data.username, user.id))) {
      throw new Error(await actionError("usernameTaken"));
    }

    await db.profile.upsert({
      where: { userId: user.id },
      update: {
        name: sanitizePlain(data.name),
        username: data.username,
        headline: data.headline ? sanitizePlain(data.headline) : null,
        avatarUrl: data.avatarUrl || null,
        skills: data.skills,
        interests: data.interests,
        lookingFor: data.lookingFor ? sanitizePlain(data.lookingFor) : null,
      },
      create: {
        userId: user.id,
        name: sanitizePlain(data.name),
        username: data.username,
        headline: data.headline ? sanitizePlain(data.headline) : null,
        avatarUrl: data.avatarUrl || null,
        skills: data.skills,
        interests: data.interests,
        lookingFor: data.lookingFor ? sanitizePlain(data.lookingFor) : null,
      },
    });

    revalidatePath("/feed");
    return { username: data.username };
  });
}

export async function updateProfileAction(
  input: unknown,
): Promise<ActionResult<{ username: string }>> {
  return runAction(async () => {
    const user = await requireVerifiedStudent();
    const data = profileSchema(await getValidationMsg()).parse(input);

    if (!(await isUsernameAvailable(data.username, user.id))) {
      throw new Error(await actionError("usernameTaken"));
    }

    await db.profile.update({
      where: { userId: user.id },
      data: {
        name: sanitizePlain(data.name),
        username: data.username,
        headline: data.headline ? sanitizePlain(data.headline) : null,
        bio: data.bio ? sanitizePlain(data.bio) : null,
        avatarUrl: data.avatarUrl || null,
        bannerUrl: data.bannerUrl || null,
        skills: data.skills,
        interests: data.interests,
        faculty: data.faculty ? sanitizePlain(data.faculty) : null,
        major: data.major ? sanitizePlain(data.major) : null,
        year: data.year ?? null,
        openToCollab: data.openToCollab,
        lookingFor: data.lookingFor ? sanitizePlain(data.lookingFor) : null,
        emailOnCollab: data.emailOnCollab,
        emailOnInterest: data.emailOnInterest,
        emailDigest: data.emailDigest,
        links: data.links ?? undefined,
      },
    });

    revalidatePath(`/u/${data.username}`);
    revalidatePath("/settings");
    revalidatePath("/people");
    return { username: data.username };
  });
}

export async function checkUsernameAction(
  username: string,
): Promise<ActionResult<{ available: boolean }>> {
  return runAction(async () => {
    const user = await requireUser();
    const available = await isUsernameAvailable(
      username.toLowerCase(),
      user.id,
    );
    return { available };
  });
}
