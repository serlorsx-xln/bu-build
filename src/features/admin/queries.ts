import "server-only";

import { db } from "@/lib/db";
import type { ProjectStatus } from "@prisma/client";

export async function getProjectsForAdmin(opts?: {
  q?: string;
  status?: ProjectStatus;
}) {
  const q = opts?.q?.trim();
  return db.project.findMany({
    where: {
      ...(opts?.status ? { status: opts.status } : {}),
      ...(q
        ? {
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { summary: { contains: q, mode: "insensitive" } },
              { author: { profile: { username: { contains: q, mode: "insensitive" } } } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      author: { include: { profile: true } },
      category: true,
      _count: { select: { comments: true, interests: true } },
    },
  });
}

export async function getCommentsForAdmin(opts?: {
  q?: string;
  removed?: boolean;
}) {
  const q = opts?.q?.trim();
  return db.comment.findMany({
    where: {
      ...(opts?.removed !== undefined ? { removed: opts.removed } : {}),
      ...(q ? { body: { contains: q, mode: "insensitive" } } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      author: { include: { profile: true } },
      project: { select: { title: true, slug: true } },
    },
  });
}

export async function getSpacesForAdmin(q?: string) {
  const query = q?.trim();
  return db.space.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { slug: { contains: query, mode: "insensitive" } },
          ],
        }
      : {},
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { _count: { select: { memberships: true, projects: true } } },
  });
}

export async function getCategoriesForAdmin() {
  return db.category.findMany({ orderBy: { sort: "asc" } });
}

export async function getTagsForAdmin(q?: string) {
  const query = q?.trim();
  return db.tag.findMany({
    where: query
      ? {
          OR: [
            { name: { contains: query, mode: "insensitive" } },
            { slug: { contains: query, mode: "insensitive" } },
          ],
        }
      : {},
    orderBy: { name: "asc" },
    take: 100,
    include: { _count: { select: { projects: true } } },
  });
}

export async function getCollabRequestsForAdmin(status?: string) {
  return db.collaborationRequest.findMany({
    where: status ? { status: status as "PENDING" | "ACCEPTED" | "DECLINED" | "WITHDRAWN" } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      from: { include: { profile: true } },
      project: { select: { title: true, slug: true } },
    },
  });
}

export async function getAuditLogs(limit = 100) {
  return db.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: limit,
    include: { user: { include: { profile: true } } },
  });
}

export async function getMessageReportContext(messageId: string) {
  const message = await db.message.findUnique({
    where: { id: messageId },
    include: {
      sender: { include: { profile: true } },
      conversation: {
        include: {
          messages: {
            orderBy: { createdAt: "desc" },
            take: 6,
            include: { sender: { include: { profile: true } } },
          },
        },
      },
    },
  });
  if (!message) return null;
  return {
    message,
    context: message.conversation.messages.reverse(),
  };
}
