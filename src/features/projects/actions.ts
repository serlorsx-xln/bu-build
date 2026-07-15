"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { runAction, type ActionResult } from "@/lib/action";
import { requireVerifiedStudent } from "@/lib/auth/guards";
import { rateLimit } from "@/lib/ratelimit";
import { sanitizePlain, sanitizeRich } from "@/lib/sanitize";
import { getValidationMsg, actionError } from "@/i18n/server-messages";
import { slugify } from "@/lib/utils";
import { projectSchema } from "./schema";
import { notifyProjectMatches } from "@/features/discovery/notify-matches";
import { assertSpaceMember } from "@/lib/spaces/access";

async function resolveTagIds(names: string[]): Promise<string[]> {
  const ids: string[] = [];
  for (const raw of names) {
    const slug = slugify(raw);
    if (!slug) continue;
    const tag = await db.tag.upsert({
      where: { slug },
      update: {},
      create: { slug, name: raw.trim() },
    });
    ids.push(tag.id);
  }
  return ids;
}

async function resolveProjectSpaceId(
  userId: string,
  spaceId: string | null | undefined,
): Promise<string | null> {
  if (!spaceId) return null;
  const space = await db.space.findUnique({ where: { id: spaceId } });
  if (!space) throw new Error(await actionError("notFound"));
  await assertSpaceMember(spaceId, userId);
  return spaceId;
}

export async function createProjectAction(
  input: unknown,
): Promise<ActionResult<{ slug: string; matchCount: number }>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();

    const rl = await rateLimit(`post:${me.id}`, 10, 60 * 60);
    if (!rl.success) throw new Error(await actionError("tooManyPosts"));

    const data = projectSchema(await getValidationMsg()).parse(input);

    const category = await db.category.findUnique({
      where: { slug: data.categorySlug },
    });
    if (!category) throw new Error(await actionError("invalidCategory"));

    const tagIds = await resolveTagIds(data.tags);
    const baseSlug = slugify(data.title).slice(0, 50) || "project";
    const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 7)}`;
    const resolvedSpaceId = await resolveProjectSpaceId(me.id, data.spaceId);

    const project = await db.project.create({
      data: {
        slug,
        title: sanitizePlain(data.title),
        summary: sanitizePlain(data.summary),
        body: sanitizeRich(data.body),
        stage: data.stage as never,
        status: "PUBLISHED",
        coverImageUrl: data.coverImageUrl || null,
        collaborationType: data.collaborationType
          ? sanitizePlain(data.collaborationType)
          : null,
        contactMethod: data.contactMethod
          ? sanitizePlain(data.contactMethod)
          : null,
        authorId: me.id,
        categoryId: category.id,
        spaceId: resolvedSpaceId,
        tags: { create: tagIds.map((tagId) => ({ tagId })) },
        roles: { create: data.roles.map((role) => ({ role })) },
        media: {
          create: data.media.map((m, i) => ({
            url: m.url,
            type: m.type,
            sort: i,
          })),
        },
      },
    });

    await db.auditLog.create({
      data: {
        userId: me.id,
        action: "project.create",
        entity: "project",
        entityId: project.id,
      },
    });

    revalidatePath("/feed");
    revalidatePath("/discover");
    revalidatePath("/my-projects");

    const matchCount = await notifyProjectMatches(project.id);
    return { slug: project.slug, matchCount };
  });
}

export async function updateProjectAction(
  projectId: string,
  input: unknown,
): Promise<ActionResult<{ slug: string }>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    const existing = await db.project.findUnique({
      where: { id: projectId },
      select: { authorId: true, slug: true },
    });
    if (!existing) throw new Error(await actionError("projectNotFound"));
    if (existing.authorId !== me.id && me.role === "STUDENT")
      throw new Error(await actionError("cannotEditProject"));

    const data = projectSchema(await getValidationMsg()).parse(input);
    const category = await db.category.findUnique({
      where: { slug: data.categorySlug },
    });
    if (!category) throw new Error(await actionError("invalidCategory"));

    const tagIds = await resolveTagIds(data.tags);
    const resolvedSpaceId = await resolveProjectSpaceId(me.id, data.spaceId);

    await db.$transaction([
      db.projectTag.deleteMany({ where: { projectId } }),
      db.projectRole.deleteMany({ where: { projectId } }),
      db.projectMedia.deleteMany({ where: { projectId } }),
      db.project.update({
        where: { id: projectId },
        data: {
          title: sanitizePlain(data.title),
          summary: sanitizePlain(data.summary),
          body: sanitizeRich(data.body),
          stage: data.stage as never,
          coverImageUrl: data.coverImageUrl || null,
          collaborationType: data.collaborationType
            ? sanitizePlain(data.collaborationType)
            : null,
          contactMethod: data.contactMethod
            ? sanitizePlain(data.contactMethod)
            : null,
          categoryId: category.id,
          spaceId: resolvedSpaceId,
          tags: { create: tagIds.map((tagId) => ({ tagId })) },
          roles: { create: data.roles.map((role) => ({ role })) },
          media: {
            create: data.media.map((m, i) => ({
              url: m.url,
              type: m.type,
              sort: i,
            })),
          },
        },
      }),
    ]);

    revalidatePath(`/projects/${existing.slug}`);
    revalidatePath("/feed");
    return { slug: existing.slug };
  });
}

export async function deleteProjectAction(
  projectId: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    const existing = await db.project.findUnique({
      where: { id: projectId },
      select: { authorId: true },
    });
    if (!existing) throw new Error(await actionError("projectNotFound"));
    const isOwner = existing.authorId === me.id;
    const canModerate = me.role === "ADMIN" || me.role === "MODERATOR";
    if (!isOwner && !canModerate)
      throw new Error(await actionError("cannotDeleteProject"));

    await db.project.delete({ where: { id: projectId } });
    revalidatePath("/feed");
    return undefined;
  });
}
