"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { runAction, type ActionResult } from "@/lib/action";
import { requireVerifiedStudent } from "@/lib/auth/guards";
import { rateLimit } from "@/lib/ratelimit";
import { sanitizePlain } from "@/lib/sanitize";
import { createNotification } from "@/features/notifications/service";
import { notifyAuthorEngagement } from "@/features/notifications/engagement";
import { sendEngagementEmail } from "@/lib/email/engagement";
import { formatUserLabel } from "@/lib/user-label";
import { getValidationMsg, actionError } from "@/i18n/server-messages";
import { collabRequestSchema, commentSchema } from "./schema";
import { normalizeReplyMention } from "./reply-mention";
import { assertPublishedProject } from "@/lib/projects/access";

export async function toggleInterestAction(
  projectId: string,
): Promise<ActionResult<{ interested: boolean }>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    const profile = me.profile!;
    const existing = await db.interest.findUnique({
      where: { userId_projectId: { userId: me.id, projectId } },
    });

    if (existing) {
      await db.interest.delete({ where: { id: existing.id } });
      return { interested: false };
    }

    const project = await db.project.findUnique({
      where: { id: projectId },
      select: { authorId: true, title: true, slug: true },
    });
    if (!project) throw new Error(await actionError("projectNotFound"));
    await assertPublishedProject(projectId);

    await db.interest.create({ data: { userId: me.id, projectId } });
    const actorLabel = formatUserLabel(profile.name, profile.username);
    await createNotification({
      recipientId: project.authorId,
      actorId: me.id,
      type: "PROJECT_TRENDING",
      title: project.title,
      url: `/projects/${project.slug}`,
      data: {
        i18nKey: "interestIn",
        params: { project: project.title },
      },
    });
    await notifyAuthorEngagement(projectId, "first_interest");
    void sendEngagementEmail({
      userId: project.authorId,
      kind: "interest",
      projectTitle: project.title,
      projectUrl: `/projects/${project.slug}`,
      actorLabel,
    }).catch(() => {});
    return { interested: true };
  });
}

export async function createCollabRequestAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    const profile = me.profile!;
    const data = collabRequestSchema(await getValidationMsg()).parse(input);

    const rl = await rateLimit(`collab:${me.id}`, 30, 60 * 60);
    if (!rl.success) throw new Error(await actionError("tooManyRequests"));

    const project = await db.project.findUnique({
      where: { id: data.projectId },
      select: { authorId: true, title: true, slug: true },
    });
    if (!project) throw new Error(await actionError("projectNotFound"));
    if (project.authorId === me.id)
      throw new Error(await actionError("ownProject"));
    await assertPublishedProject(data.projectId);

    const request = await db.collaborationRequest.upsert({
      where: {
        projectId_fromId_type: {
          projectId: data.projectId,
          fromId: me.id,
          type: data.type,
        },
      },
      update: {
        message: data.message ? sanitizePlain(data.message) : null,
        roleWanted: data.roleWanted || null,
        status: "PENDING",
      },
      create: {
        projectId: data.projectId,
        fromId: me.id,
        type: data.type,
        message: data.message ? sanitizePlain(data.message) : null,
        roleWanted: data.roleWanted || null,
      },
    });

    const labels = {
      INTERESTED: "collabInterested",
      JOIN: "collabJoin",
      OFFER_HELP: "collabOfferHelp",
      COLLABORATE: "collabCollaborate",
    } as const;
    const actorLabel = formatUserLabel(profile.name, profile.username);
    await createNotification({
      recipientId: project.authorId,
      actorId: me.id,
      type: "COLLAB_REQUEST",
      title: project.title,
      body: data.message ? sanitizePlain(data.message).slice(0, 120) : undefined,
      url: `/projects/${project.slug}`,
      data: {
        i18nKey: labels[data.type],
        params: { project: project.title },
      },
    });

    await notifyAuthorEngagement(data.projectId, "first_request");
    void sendEngagementEmail({
      userId: project.authorId,
      kind: "collab",
      projectTitle: project.title,
      projectUrl: `/projects/${project.slug}`,
      actorLabel,
      preview: data.message ? sanitizePlain(data.message).slice(0, 120) : undefined,
    }).catch(() => {});

    revalidatePath(`/projects/${project.slug}`);
    return { id: request.id };
  });
}

export async function respondToRequestAction(
  requestId: string,
  decision: "ACCEPTED" | "DECLINED",
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    const request = await db.collaborationRequest.findUnique({
      where: { id: requestId },
      include: { project: { select: { authorId: true, title: true, slug: true } } },
    });
    if (!request) throw new Error(await actionError("requestNotFound"));
    if (request.project.authorId !== me.id)
      throw new Error(await actionError("notProjectOwner"));

    await db.collaborationRequest.update({
      where: { id: requestId },
      data: { status: decision },
    });

    const i18nKey =
      decision === "ACCEPTED" ? "requestAccepted" : "requestDeclined";
    await createNotification({
      recipientId: request.fromId,
      actorId: me.id,
      type: decision === "ACCEPTED" ? "REQUEST_ACCEPTED" : "REQUEST_DECLINED",
      title: request.project.title,
      url: `/projects/${request.project.slug}`,
      data: {
        i18nKey,
        params: { project: request.project.title },
      },
    });

    revalidatePath(`/projects/${request.project.slug}`);
    revalidatePath("/notifications");
    return undefined;
  });
}

export async function addCommentAction(
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    const data = commentSchema(await getValidationMsg()).parse(input);

    const rl = await rateLimit(`comment:${me.id}`, 40, 60 * 10);
    if (!rl.success) throw new Error(await actionError("tooManyComments"));

    const project = await db.project.findUnique({
      where: { id: data.projectId },
      select: { authorId: true, title: true, slug: true },
    });
    if (!project) throw new Error(await actionError("projectNotFound"));
    await assertPublishedProject(data.projectId);

    let storedParentId: string | null = data.parentId || null;
    let body = sanitizePlain(data.body);
    let notifyAuthorId: string | null = null;

    if (data.parentId) {
      const parent = await db.comment.findUnique({
        where: { id: data.parentId },
        select: {
          projectId: true,
          authorId: true,
          parentId: true,
          author: { select: { profile: { select: { username: true } } } },
        },
      });
      if (!parent || parent.projectId !== data.projectId) {
        throw new Error(await actionError("commentNotFound"));
      }

      notifyAuthorId = parent.authorId;

      if (parent.parentId) {
        const root = await db.comment.findUnique({
          where: { id: parent.parentId },
          select: { parentId: true },
        });
        if (root?.parentId) {
          throw new Error(await actionError("commentNotFound"));
        }
        storedParentId = parent.parentId;
        const username = parent.author.profile?.username;
        if (username) {
          body = normalizeReplyMention(body, username);
        }
      } else {
        storedParentId = data.parentId;
      }
    }

    const comment = await db.comment.create({
      data: {
        projectId: data.projectId,
        authorId: me.id,
        body,
        parentId: storedParentId,
      },
    });

    // Notify project owner of new comment; notify parent author of reply.
    if (notifyAuthorId) {
      await createNotification({
        recipientId: notifyAuthorId,
        actorId: me.id,
        type: "COMMENT_REPLY",
        title: project.title,
        url: `/projects/${project.slug}`,
        data: { i18nKey: "repliedToComment" },
      });
    } else {
      await createNotification({
        recipientId: project.authorId,
        actorId: me.id,
        type: "NEW_COMMENT",
        title: project.title,
        body: body.slice(0, 120),
        url: `/projects/${project.slug}`,
        data: {
          i18nKey: "commentedOn",
          params: { project: project.title },
        },
      });
    }

    revalidatePath(`/projects/${project.slug}`);
    return { id: comment.id };
  });
}

export async function withdrawRequestAction(
  requestId: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    const request = await db.collaborationRequest.findUnique({
      where: { id: requestId },
    });
    if (!request) throw new Error(await actionError("requestNotFound"));
    if (request.fromId !== me.id) throw new Error(await actionError("notYourRequest"));
    if (request.status !== "PENDING")
      throw new Error(await actionError("requestAlreadyHandled"));

    await db.collaborationRequest.update({
      where: { id: requestId },
      data: { status: "WITHDRAWN" },
    });
    revalidatePath("/requests");
    return undefined;
  });
}

export async function deleteCommentAction(
  commentId: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    const comment = await db.comment.findUnique({
      where: { id: commentId },
      include: { project: { select: { authorId: true, slug: true } } },
    });
    if (!comment) throw new Error(await actionError("commentNotFound"));
    const canModerate = me.role === "ADMIN" || me.role === "MODERATOR";
    const isOwner = comment.authorId === me.id;
    const isProjectOwner = comment.project.authorId === me.id;
    if (!isOwner && !isProjectOwner && !canModerate)
      throw new Error(await actionError("cannotDeleteComment"));

    await db.comment.update({
      where: { id: commentId },
      data: { removed: true, body: "" },
    });
    revalidatePath(`/projects/${comment.project.slug}`);
    return undefined;
  });
}
