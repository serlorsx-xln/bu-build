import "server-only";
import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { formatUserLabel } from "@/lib/user-label";

export async function getAdminStats() {
  const [
    users,
    students,
    projects,
    comments,
    spaces,
    openReports,
    messages,
    newToday,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { role: "STUDENT" } }),
    db.project.count({ where: { status: "PUBLISHED" } }),
    db.comment.count({ where: { removed: false } }),
    db.space.count(),
    db.report.count({ where: { status: "OPEN" } }),
    db.message.count(),
    db.user.count({
      where: {
        createdAt: { gte: new Date(Date.now() - 1000 * 60 * 60 * 24) },
      },
    }),
  ]);
  return {
    users,
    students,
    projects,
    comments,
    spaces,
    openReports,
    messages,
    newToday,
  };
}

export async function getCategoryDistribution() {
  const rows = await db.project.groupBy({
    by: ["categoryId"],
    where: { status: "PUBLISHED" },
    _count: { _all: true },
  });
  const cats = await db.category.findMany();
  return rows
    .map((r) => ({
      name: cats.find((c) => c.id === r.categoryId)?.name ?? "Other",
      slug: cats.find((c) => c.id === r.categoryId)?.slug ?? "other",
      count: r._count._all,
    }))
    .sort((a, b) => b.count - a.count);
}

export async function getReports(status?: "OPEN" | "REVIEWING" | "RESOLVED" | "DISMISSED") {
  return db.report.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { reporter: { include: { profile: true } } },
  });
}

export async function getUsersForAdmin(query?: string) {
  return db.user.findMany({
    where: query
      ? {
          OR: [
            { email: { contains: query, mode: "insensitive" } },
            { profile: { name: { contains: query, mode: "insensitive" } } },
            { profile: { username: { contains: query, mode: "insensitive" } } },
          ],
        }
      : {},
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { profile: true },
  });
}

export async function getModerationLogs() {
  const logs = await db.moderationLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { moderator: { include: { profile: true } } },
  });

  // Resolve project/user/space targets to names in three batched lookups.
  const ids = (type: string) => [
    ...new Set(logs.filter((l) => l.targetType === type).map((l) => l.targetId)),
  ];
  const [projects, users, spaces] = await Promise.all([
    db.project.findMany({
      where: { id: { in: ids("PROJECT") } },
      select: { id: true, title: true, slug: true },
    }),
    db.profile.findMany({
      where: { userId: { in: ids("USER") } },
      select: { userId: true, name: true, username: true },
    }),
    db.space.findMany({
      where: { id: { in: ids("SPACE") } },
      select: { id: true, name: true, slug: true },
    }),
  ]);
  const targets = new Map<string, { label: string; href: string }>([
    ...projects.map((p) => [p.id, { label: p.title, href: `/projects/${p.slug}` }] as const),
    ...users.map((u) => [u.userId, { label: u.name, href: `/u/${u.username}` }] as const),
    ...spaces.map((s) => [s.id, { label: s.name, href: `/spaces/${s.slug}` }] as const),
  ]);

  return logs.map((l) => ({ ...l, target: targets.get(l.targetId) ?? null }));
}

// Resolve a report's target into a human-readable label + link.
export async function resolveReportTarget(
  targetType: string,
  targetId: string,
): Promise<{ label: string; href?: string }> {
  const t = await getTranslations("admin.report");

  switch (targetType) {
    case "PROJECT": {
      const p = await db.project.findUnique({
        where: { id: targetId },
        select: { title: true, slug: true },
      });
      return p
        ? { label: p.title, href: `/projects/${p.slug}` }
        : { label: t("deletedProject") };
    }
    case "COMMENT": {
      const c = await db.comment.findUnique({
        where: { id: targetId },
        select: { body: true, project: { select: { slug: true } } },
      });
      return c
        ? { label: c.body.slice(0, 60), href: `/projects/${c.project.slug}` }
        : { label: t("deletedComment") };
    }
    case "USER": {
      const u = await db.profile.findUnique({
        where: { userId: targetId },
        select: { name: true, username: true },
      });
      return u
        ? { label: formatUserLabel(u.name, u.username), href: `/u/${u.username}` }
        : { label: t("unknownUser") };
    }
    case "MESSAGE": {
      const m = await db.message.findUnique({
        where: { id: targetId },
        select: { body: true, conversationId: true },
      });
      return m
        ? { label: m.body.slice(0, 60), href: `/messages/${m.conversationId}` }
        : { label: t("deletedMessage") };
    }
    case "SPACE": {
      const s = await db.space.findUnique({
        where: { id: targetId },
        select: { name: true, slug: true },
      });
      return s
        ? { label: s.name, href: `/spaces/${s.slug}` }
        : { label: t("deletedSpace") };
    }
    default:
      return { label: `${targetType} ${targetId.slice(0, 8)}` };
  }
}
