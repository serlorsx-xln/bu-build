"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { runAction, type ActionResult } from "@/lib/action";
import { requireModerator, requireAdmin } from "@/lib/auth/guards";
import { sanitizePlain } from "@/lib/sanitize";
import { actionError } from "@/i18n/server-messages";
import { deleteSpaceAndArchiveProjects } from "@/lib/spaces/archive";
import type { ProjectStatus, Role, ModerationAction } from "@prisma/client";

async function logModeration(
  moderatorId: string,
  action: ModerationAction,
  targetType: string,
  targetId: string,
  notes?: string,
) {
  await db.moderationLog.create({
    data: {
      moderatorId,
      action,
      targetType: targetType as "PROJECT" | "COMMENT" | "USER" | "MESSAGE" | "SPACE",
      targetId,
      notes: notes ? sanitizePlain(notes) : null,
    },
  });
}

async function assertCanRevokeSessions(actorRole: Role, target: { role: Role }) {
  if (target.role === "ADMIN") throw new Error(await actionError("cannotRevokeAdminSessions"));
  if (target.role === "MODERATOR" && actorRole !== "ADMIN")
    throw new Error(await actionError("cannotRevokeModeratorSessions"));
}

export async function setProjectFeaturedAction(
  projectId: string,
  featured: boolean,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireModerator();
    await db.project.update({
      where: { id: projectId },
      data: { featuredAt: featured ? new Date() : null },
    });
    await logModeration(
      me.id,
      "WARN",
      "PROJECT",
      projectId,
      featured ? "Featured on feed" : "Unfeatured",
    );
    revalidatePath("/admin/projects");
    revalidatePath("/feed");
    revalidatePath("/discover");
    return undefined;
  });
}

export async function setProjectPinnedAction(
  projectId: string,
  pinned: boolean,
  days = 7,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireModerator();
    if (pinned) {
      const now = new Date();
      const active = await db.project.count({
        where: { pinnedUntil: { gt: now } },
      });
      if (active >= 3) throw new Error(await actionError("tooManyPinned"));
    }
    await db.project.update({
      where: { id: projectId },
      data: {
        pinnedUntil: pinned
          ? new Date(Date.now() + days * 24 * 60 * 60 * 1000)
          : null,
      },
    });
    await logModeration(
      me.id,
      "WARN",
      "PROJECT",
      projectId,
      pinned ? "Pinned to feed" : "Unpinned",
    );
    revalidatePath("/admin/projects");
    revalidatePath("/feed");
    return undefined;
  });
}

export async function setProjectStatusAction(
  projectId: string,
  status: ProjectStatus,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireModerator();
    await db.project.update({ where: { id: projectId }, data: { status } });
    const action: ModerationAction =
      status === "REMOVED"
        ? "REMOVE_CONTENT"
        : status === "PUBLISHED"
          ? "RESTORE_CONTENT"
          : "WARN";
    await logModeration(me.id, action, "PROJECT", projectId, `Status → ${status}`);
    revalidatePath("/admin/projects");
    revalidatePath("/feed");
    return undefined;
  });
}

export async function adminDeleteProjectAction(
  projectId: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireModerator();
    await db.project.update({
      where: { id: projectId },
      data: { status: "REMOVED" },
    });
    await logModeration(me.id, "REMOVE_CONTENT", "PROJECT", projectId);
    revalidatePath("/admin/projects");
    return undefined;
  });
}

export async function adminRemoveCommentAction(
  commentId: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireModerator();
    await db.comment.update({
      where: { id: commentId },
      data: { removed: true, body: "" },
    });
    await logModeration(me.id, "REMOVE_CONTENT", "COMMENT", commentId);
    revalidatePath("/admin/comments");
    return undefined;
  });
}

export async function adminRestoreCommentAction(
  commentId: string,
  body?: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireModerator();
    const comment = await db.comment.findUnique({ where: { id: commentId } });
    if (!comment) throw new Error(await actionError("commentNotFound"));
    await db.comment.update({
      where: { id: commentId },
      data: {
        removed: false,
        body: body?.trim() ? sanitizePlain(body) : comment.body,
      },
    });
    await logModeration(me.id, "RESTORE_CONTENT", "COMMENT", commentId);
    revalidatePath("/admin/comments");
    return undefined;
  });
}

export async function adminDeleteSpaceAction(
  spaceId: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireModerator();
    await deleteSpaceAndArchiveProjects(spaceId);
    await logModeration(me.id, "REMOVE_CONTENT", "SPACE", spaceId);
    revalidatePath("/admin/spaces");
    return undefined;
  });
}

export async function updateCategoryAction(
  id: string,
  data: { name?: string; sort?: number; emoji?: string | null },
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    await requireAdmin();
    await db.category.update({
      where: { id },
      data: {
        ...(data.name ? { name: sanitizePlain(data.name) } : {}),
        ...(data.sort !== undefined ? { sort: data.sort } : {}),
        ...(data.emoji !== undefined ? { emoji: data.emoji } : {}),
      },
    });
    revalidatePath("/admin/taxonomy");
    return undefined;
  });
}

export async function updateTagAction(
  id: string,
  name: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    await requireAdmin();
    await db.tag.update({
      where: { id },
      data: { name: sanitizePlain(name) },
    });
    revalidatePath("/admin/taxonomy");
    return undefined;
  });
}

export async function deleteTagAction(id: string): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    await requireAdmin();
    await db.tag.delete({ where: { id } });
    revalidatePath("/admin/taxonomy");
    return undefined;
  });
}

export async function adminWithdrawRequestAction(
  requestId: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireModerator();
    const request = await db.collaborationRequest.findUnique({
      where: { id: requestId },
      select: { projectId: true },
    });
    if (!request) throw new Error(await actionError("requestNotFound"));
    await db.collaborationRequest.update({
      where: { id: requestId },
      data: { status: "WITHDRAWN" },
    });
    await logModeration(
      me.id,
      "WARN",
      "PROJECT",
      request.projectId,
      "Request withdrawn by moderator",
    );
    revalidatePath("/admin/requests");
    return undefined;
  });
}

export async function revokeUserSessionsAction(
  userId: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireModerator();
    const target = await db.user.findUnique({ where: { id: userId } });
    if (!target) throw new Error(await actionError("userNotFound"));
    await assertCanRevokeSessions(me.role, target);
    await db.session.deleteMany({ where: { userId } });
    revalidatePath("/admin/users");
    return undefined;
  });
}
