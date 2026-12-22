"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { runAction, type ActionResult } from "@/lib/action";
import {
  requireVerifiedStudent,
  requireModerator,
  requireAdmin,
} from "@/lib/auth/guards";
import { rateLimit } from "@/lib/ratelimit";
import { sanitizePlain } from "@/lib/sanitize";
import { actionError } from "@/i18n/server-messages";
import { deleteSpaceAndArchiveProjects } from "@/lib/spaces/archive";
import { reportSchema } from "./schema";
import type {
  ModerationAction,
  ReportStatus,
  Role,
  UserStatus,
} from "@prisma/client";

async function assertCanModerateUser(
  actorRole: Role,
  target: { role: Role },
) {
  if (target.role === "ADMIN") throw new Error(await actionError("cannotModerateAdmin"));
  if (target.role === "MODERATOR" && actorRole !== "ADMIN")
    throw new Error(await actionError("cannotModerateModerator"));
}

export async function createReportAction(
  input: unknown,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireVerifiedStudent();
    const data = reportSchema.parse(input);

    const rl = await rateLimit(`report:${me.id}`, 10, 60 * 60);
    if (!rl.success) throw new Error(await actionError("tooManyReports"));

    await db.report.create({
      data: {
        reporterId: me.id,
        targetType: data.targetType,
        targetId: data.targetId,
        reason: data.reason,
        details: data.details ? sanitizePlain(data.details) : null,
      },
    });
    return undefined;
  });
}

export async function updateReportStatusAction(
  reportId: string,
  status: ReportStatus,
  notes?: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireModerator();
    const report = await db.report.update({
      where: { id: reportId },
      data: { status },
    });
    await db.moderationLog.create({
      data: {
        moderatorId: me.id,
        action: status === "DISMISSED" ? "DISMISS_REPORT" : "WARN",
        targetType: report.targetType,
        targetId: report.targetId,
        reportId: report.id,
        notes: notes ? sanitizePlain(notes) : null,
      },
    });
    revalidatePath("/admin/reports");
    return undefined;
  });
}

export async function removeContentAction(
  reportId: string,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireModerator();
    const report = await db.report.findUnique({ where: { id: reportId } });
    if (!report) throw new Error(await actionError("reportNotFound"));

    if (report.targetType === "PROJECT") {
      await db.project.update({
        where: { id: report.targetId },
        data: { status: "REMOVED" },
      });
    } else if (report.targetType === "COMMENT") {
      await db.comment.update({
        where: { id: report.targetId },
        data: { removed: true, body: "" },
      });
    } else if (report.targetType === "MESSAGE") {
      await db.message.delete({ where: { id: report.targetId } });
    } else if (report.targetType === "SPACE") {
      await deleteSpaceAndArchiveProjects(report.targetId);
    }

    await db.report.update({
      where: { id: reportId },
      data: { status: "RESOLVED" },
    });
    await db.moderationLog.create({
      data: {
        moderatorId: me.id,
        action: "REMOVE_CONTENT",
        targetType: report.targetType,
        targetId: report.targetId,
        reportId: report.id,
      },
    });
    revalidatePath("/admin/reports");
    return undefined;
  });
}

export async function setUserStatusAction(
  userId: string,
  status: UserStatus,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const me = await requireModerator();
    const target = await db.user.findUnique({ where: { id: userId } });
    if (!target) throw new Error(await actionError("userNotFound"));
    await assertCanModerateUser(me.role, target);

    await db.user.update({ where: { id: userId }, data: { status } });
    if (status !== "ACTIVE") {
      await db.session.deleteMany({ where: { userId } });
    }
    const action: ModerationAction =
      status === "BANNED"
        ? "BAN_USER"
        : status === "SUSPENDED"
          ? "SUSPEND_USER"
          : "RESTORE_CONTENT";
    await db.moderationLog.create({
      data: {
        moderatorId: me.id,
        action,
        targetType: "USER",
        targetId: userId,
      },
    });
    revalidatePath("/admin/users");
    revalidatePath("/admin/reports");
    return undefined;
  });
}

export async function setUserRoleAction(
  userId: string,
  role: Role,
): Promise<ActionResult<undefined>> {
  return runAction(async () => {
    const admin = await requireAdmin();
    if (userId === admin.id) throw new Error(await actionError("cannotDemoteSelf"));

    const target = await db.user.findUnique({ where: { id: userId } });
    if (!target) throw new Error(await actionError("userNotFound"));

    if (target.role === "ADMIN" && role !== "ADMIN") {
      const adminCount = await db.user.count({ where: { role: "ADMIN" } });
      if (adminCount <= 1) throw new Error(await actionError("lastAdmin"));
    }

    await db.user.update({ where: { id: userId }, data: { role } });
    await db.moderationLog.create({
      data: {
        moderatorId: admin.id,
        action: "ROLE_CHANGE",
        targetType: "USER",
        targetId: userId,
        notes: `Role set to ${role}`,
      },
    });
    revalidatePath("/admin/users");
    return undefined;
  });
}
