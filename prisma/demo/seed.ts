import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ModerationAction, Prisma, PrismaClient, ReportStatus, ReportTargetType } from "@prisma/client";
import {
  COMMENTS,
  COVER,
  INTERESTS,
  PROJECTS,
  REQUESTS,
  SPACES,
  type ActorKey,
  type DemoComment,
  type DemoProject,
  type DemoRequest,
  type DemoSpace,
} from "./content";
import {
  OWNER_CHATS,
  OWNER_COMMENTS,
  OWNER_NOTIFICATIONS,
  OWNER_POST_INTERESTS,
  OWNER_PROFILE,
  OWNER_PROJECTS,
  OWNER_REQUESTS,
  OWNER_SAVED,
  OWNER_SPACES,
} from "./owner";
import { demoEmail, PEOPLE, type DemoPerson } from "./people";

/**
 * Demo content. Safe to run again: rows carry fixed `demo-*` ids (or a natural
 * unique key), copy and dates are refreshed so the board stays current, and
 * state that people change (request status, read state, post status, joined
 * spaces, the owner's profile) is kept. Only rows of demo people, the team
 * account and the owner account are ever written.
 */

const DAY = 24 * 60 * 60 * 1000;
const START = Date.now();
const ago = (days: number) => new Date(START - days * DAY);

type Actors = Map<ActorKey, string>;

function idOf(actors: Actors, key: ActorKey): string {
  const id = actors.get(key);
  if (!id) throw new Error(`Unknown demo account "${key}"`);
  return id;
}

export async function freeUsername(db: PrismaClient, base: string): Promise<string> {
  for (let i = 0; i < 100; i++) {
    const suffix = i === 0 ? "" : `_${i + 1}`;
    const candidate = base.slice(0, 20 - suffix.length) + suffix;
    if (!(await db.profile.findUnique({ where: { username: candidate } }))) return candidate;
  }
  throw new Error(`No free username for ${base}`);
}

async function seedPerson(db: PrismaClient, person: DemoPerson): Promise<string> {
  const email = demoEmail(person.username);
  const profile = {
    name: person.name,
    headline: person.headline || null,
    bio: person.bio || null,
    skills: [...person.skills],
    interests: [...person.interests],
    faculty: person.faculty || null,
    major: person.major || null,
    year: person.year,
    lookingFor: person.lookingFor ?? null,
    openToCollab: person.openToCollab ?? true,
    emailOnCollab: false,
    emailOnInterest: false,
  };
  const user = {
    email,
    role: person.role ?? "STUDENT",
    status: person.status ?? "ACTIVE",
    emailVerified: ago(person.joined),
    createdAt: ago(person.joined),
  } as const;

  // Older seeds used bu.ac.th addresses. Adopt a row by username only when it
  // is clearly this demo person; a real student who took the handle keeps it.
  const taken = await db.profile.findUnique({ where: { username: person.username } });
  const existing =
    (await db.user.findUnique({ where: { email }, select: { id: true } })) ??
    (taken?.name === person.name ? { id: taken.userId } : null);

  if (existing) {
    await db.user.update({
      where: { id: existing.id },
      data: { ...user, profile: { update: profile } },
    });
    return existing.id;
  }
  const username = await freeUsername(db, person.username);
  const created = await db.user.create({
    data: { ...user, profile: { create: { username, ...profile } } },
  });
  return created.id;
}

async function seedOwnerProfile(db: PrismaClient, ownerId: string): Promise<void> {
  const owner = await db.user.findUniqueOrThrow({
    where: { id: ownerId },
    include: { profile: true },
  });
  if (!owner.profile) {
    const local = owner.email.split("@")[0];
    const username = local.toLowerCase().replace(/[^a-z0-9_]/g, "_").slice(0, 20).padEnd(3, "_");
    const name = local
      .split(/[^a-zA-Z0-9]+/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(" ");
    await db.profile.create({
      data: {
        userId: ownerId,
        username: await freeUsername(db, username),
        name: name.length >= 2 ? name : "BU Build",
        ...OWNER_PROFILE,
      },
    });
    return;
  }

  const current = owner.profile;
  const isEmpty = (value: unknown) =>
    value == null || value === "" || (Array.isArray(value) && value.length === 0);
  const missing = Object.fromEntries(
    Object.entries(OWNER_PROFILE).filter(([field]) => isEmpty(current[field as keyof typeof OWNER_PROFILE])),
  );
  if (Object.keys(missing).length > 0) {
    await db.profile.update({ where: { userId: ownerId }, data: missing });
  }
}

async function seedSpace(db: PrismaClient, actors: Actors, s: DemoSpace): Promise<void> {
  const data = {
    name: s.name,
    description: s.description,
    iconUrl: s.icon ?? null,
    bannerUrl: s.banner ?? null,
    isPrivate: s.isPrivate ?? false,
    createdAt: ago(s.age),
  };
  const space = await db.space.upsert({
    where: { slug: s.slug },
    update: data,
    create: { slug: s.slug, ...data },
  });
  const members = Object.entries(s.members).filter(([key]) => actors.has(key as ActorKey));
  await db.spaceMembership.createMany({
    data: members.map(([key, role]) => ({
      spaceId: space.id,
      userId: idOf(actors, key as ActorKey),
      role,
      createdAt: ago(s.age),
    })),
    skipDuplicates: true,
  });
}

/** Creates or refreshes a post and returns its id. */
async function seedProject(db: PrismaClient, actors: Actors, p: DemoProject): Promise<string> {
  const authorId = idOf(actors, p.author);
  const id = `demo-${p.key}`;
  const existing = await db.project.findFirst({
    where: { OR: [{ id }, { authorId, title: { in: [p.title, ...(p.oldTitles ?? [])] } }] },
    select: { id: true },
  });

  const content = {
    title: p.title,
    summary: p.summary,
    body: p.body,
    collaborationType: p.note || null,
    contactMethod: p.contact ?? null,
    coverImageUrl: p.cover ?? null,
    createdAt: ago(p.age),
    updatedAt: ago(p.age / 2),
    category: { connect: { slug: p.category } },
    space: p.space ? { connect: { slug: p.space } } : undefined,
  };
  const roles = p.roles.map((r) => (typeof r === "string" ? { role: r } : r));
  const media = (p.gallery ?? []).map((url, sort) => ({ url, sort }));

  if (existing) {
    await db.project.update({
      where: { id: existing.id },
      data: { ...content, media: { deleteMany: {}, create: media } },
    });
    return existing.id;
  }
  await db.project.create({
    data: {
      id,
      slug: `${p.key.replace(/^owner-/, "")}-demo`,
      ...content,
      author: { connect: { id: authorId } },
      stage: p.stage,
      status: p.status ?? "PUBLISHED",
      viewCount: p.views,
      featuredAt: p.featured ? ago(1) : null,
      pinnedUntil: p.pinned ? ago(-7) : null,
      tags: {
        create: p.tags.map((slug) => ({
          tag: { connectOrCreate: { where: { slug }, create: { slug, name: slug.replace(/-/g, " ") } } },
        })),
      },
      roles: { create: roles },
      media: { create: media },
    },
  });
  return id;
}

async function seedRequest(db: PrismaClient, actors: Actors, projects: Map<string, string>, r: DemoRequest) {
  const projectId = projects.get(r.project)!;
  const fromId = idOf(actors, r.from);
  await db.collaborationRequest.upsert({
    where: { projectId_fromId_type: { projectId, fromId, type: r.type } },
    update: { createdAt: ago(r.age) },
    create: {
      projectId,
      fromId,
      type: r.type,
      roleWanted: r.role ?? null,
      message: r.message ?? null,
      status: r.status,
      createdAt: ago(r.age),
    },
  });
}

async function seedComment(db: PrismaClient, actors: Actors, projects: Map<string, string>, c: DemoComment) {
  const id = `demo-${c.key}`;
  const projectId = projects.get(c.project)!;
  const authorId = idOf(actors, c.author);
  const createdAt = ago(c.age);
  await db.comment.upsert({
    where: { id },
    update: { createdAt },
    create: {
      id,
      projectId,
      authorId,
      body: c.body,
      removed: c.removed ?? false,
      parentId: c.replyTo ? `demo-${c.replyTo}` : null,
      createdAt,
    },
  });
}

async function seedInterests(
  db: PrismaClient,
  actors: Actors,
  projects: Map<string, string>,
  interests: Record<string, readonly ActorKey[]>,
) {
  await db.interest.createMany({
    data: Object.entries(interests).flatMap(([project, people]) =>
      people.map((person, i) => ({
        projectId: projects.get(project)!,
        userId: idOf(actors, person),
        createdAt: ago(1 + i / 2),
      })),
    ),
    skipDuplicates: true,
  });
}

interface Chat {
  a: string;
  b: string;
  /** When `a` last read it. `b` is always up to date. */
  readAt: Date | null;
  messages: { id: string; senderId: string; body: string; createdAt: Date }[];
}

async function seedChat(db: PrismaClient, chat: Chat): Promise<string> {
  const existing = await db.conversation.findFirst({
    where: {
      AND: [
        { participants: { some: { userId: chat.a } } },
        { participants: { some: { userId: chat.b } } },
      ],
    },
    select: { id: true },
  });
  const conversationId =
    existing?.id ??
    (
      await db.conversation.create({
        data: {
          participants: {
            create: [
              { userId: chat.a, lastReadAt: chat.readAt },
              { userId: chat.b, lastReadAt: new Date(START) },
            ],
          },
        },
      })
    ).id;
  for (const { id, ...message } of chat.messages) {
    await db.message.upsert({
      where: { id },
      update: { createdAt: message.createdAt },
      create: { id, conversationId, ...message },
    });
  }
  const last = await db.message.findFirst({
    where: { conversationId },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  if (last) {
    await db.conversation.update({ where: { id: conversationId }, data: { updatedAt: last.createdAt } });
  }
  return conversationId;
}

/** Reports, moderation history and audit entries for the admin pages. */
async function seedModeration(db: PrismaClient, actors: Actors, projects: Map<string, string>) {
  const by = (key: ActorKey) => idOf(actors, key);
  const project = (key: string) => projects.get(key)!;
  const space = await db.space.findUniqueOrThrow({ where: { slug: "game-makers" } });

  await seedChat(db, {
    a: by("beam"),
    b: by("nut_quiet"),
    readAt: null,
    messages: [
      { id: "demo-mod-m1", senderId: by("beam"), body: "สวัสดีครับ สนใจมาทดสอบเกมไหม", createdAt: ago(3.2) },
      { id: "demo-mod-m2", senderId: by("nut_quiet"), body: "เลิกทักมาได้แล้ว น่ารำคาญมาก", createdAt: ago(3.1) },
    ],
  });

  const reports: {
    key: string;
    from: ActorKey;
    type: ReportTargetType;
    target: string;
    reason: string;
    details: string;
    status: ReportStatus;
    age: number;
  }[] = [
    { key: "thrift", from: "mai", type: "PROJECT", target: project("thrift-popup"), reason: "other", details: "The date clashes with the student fair on the same plaza. Please check with the organiser.", status: "OPEN", age: 0.3 },
    { key: "offtopic", from: "win", type: "COMMENT", target: "demo-mw-offtopic", reason: "spam", details: "Not related to the event.", status: "OPEN", age: 1 },
    { key: "message", from: "beam", type: "MESSAGE", target: "demo-mod-m2", reason: "harassment", details: "ทักไปชวนเล่นเกมครั้งเดียว แต่ได้ข้อความแบบนี้กลับมา", status: "REVIEWING", age: 3 },
    { key: "account", from: "tan", type: "USER", target: by("quickcash_bkk"), reason: "impersonation", details: "Uses the university name to promise paid work.", status: "RESOLVED", age: 7.5 },
    { key: "spam", from: "nicha", type: "PROJECT", target: project("spam"), reason: "spam", details: "Same text posted in three groups.", status: "RESOLVED", age: 7.8 },
    { key: "space", from: "nut_quiet", type: "SPACE", target: space.id, reason: "inappropriate", details: "Too many events.", status: "DISMISSED", age: 5 },
  ];
  for (const r of reports) {
    const id = `demo-report-${r.key}`;
    await db.report.upsert({
      where: { id },
      update: { createdAt: ago(r.age), updatedAt: ago(r.age * 0.95) },
      create: {
        id,
        reporterId: by(r.from),
        targetType: r.type,
        targetId: r.target,
        reason: r.reason,
        details: r.details,
        status: r.status,
        createdAt: ago(r.age),
        updatedAt: ago(r.age * 0.95),
      },
    });
  }

  const log: {
    key: string;
    by: ActorKey;
    action: ModerationAction;
    type: ReportTargetType;
    target: string;
    report?: string;
    notes?: string;
    age: number;
  }[] = [
    { key: "remove-spam", by: "may_mod", action: "REMOVE_CONTENT", type: "PROJECT", target: project("spam"), report: "spam", age: 7.7 },
    { key: "ban", by: "team", action: "BAN_USER", type: "USER", target: by("quickcash_bkk"), report: "account", notes: "Repeated scam posts.", age: 7.4 },
    { key: "dismiss", by: "may_mod", action: "DISMISS_REPORT", type: "SPACE", target: space.id, report: "space", age: 4.8 },
    { key: "suspend", by: "may_mod", action: "SUSPEND_USER", type: "USER", target: by("nut_quiet"), notes: "Suspended while the message report is reviewed.", age: 2.9 },
    { key: "remove-comment", by: "may_mod", action: "REMOVE_CONTENT", type: "COMMENT", target: "demo-mw-spam", age: 2.4 },
    { key: "restore", by: "team", action: "RESTORE_CONTENT", type: "PROJECT", target: project("sign-language"), notes: "Removed by mistake.", age: 10 },
    { key: "feature", by: "team", action: "WARN", type: "PROJECT", target: project("makers-week"), notes: "Pinned to feed", age: 2.8 },
    { key: "role", by: "team", action: "ROLE_CHANGE", type: "USER", target: by("may_mod"), notes: "Role set to MODERATOR", age: 60 },
  ];
  for (const l of log) {
    const id = `demo-log-${l.key}`;
    await db.moderationLog.upsert({
      where: { id },
      update: { createdAt: ago(l.age) },
      create: {
        id,
        moderatorId: by(l.by),
        action: l.action,
        targetType: l.type,
        targetId: l.target,
        reportId: l.report ? `demo-report-${l.report}` : null,
        notes: l.notes ?? null,
        createdAt: ago(l.age),
      },
    });
  }

  const audit: (Prisma.AuditLogUncheckedCreateInput & { id: string })[] = [
    ...(["nicha", "arjun", "lena", "mai", "beam"] as const).flatMap((person, i) => [
      { id: `demo-audit-otp-${person}`, action: "otp.request", entity: "auth", meta: { email: demoEmail(person) }, createdAt: ago(0.2 + i * 0.7) },
      { id: `demo-audit-login-${person}`, userId: by(person), action: "auth.login", createdAt: ago(0.199 + i * 0.7) },
    ]),
    ...(["studybuddy", "matcha-cart", "bu-hack-team", "podcast"] as const).map((key) => {
      const p = PROJECTS.find((item) => item.key === key)!;
      return {
        id: `demo-audit-post-${key}`,
        userId: by(p.author),
        action: "project.create",
        entity: "project",
        entityId: project(key),
        createdAt: ago(p.age),
      };
    }),
  ];
  for (const { id, ...entry } of audit) {
    await db.auditLog.upsert({
      where: { id },
      update: { createdAt: entry.createdAt },
      create: { id, ...entry },
    });
  }
}

async function seedOwnerInbox(db: PrismaClient, actors: Actors, projects: Map<string, string>) {
  const ownerId = idOf(actors, "owner");

  const chats = new Map<string, string>();
  for (const chat of OWNER_CHATS) {
    const otherId = idOf(actors, chat.with);
    const id = await seedChat(db, {
      a: ownerId,
      b: otherId,
      readAt: chat.readAge === null ? null : ago(chat.readAge),
      messages: chat.messages.map((m, i) => ({
        id: `demo-dm-${chat.with}-${i}`,
        senderId: m.from === "me" ? ownerId : otherId,
        body: m.body,
        createdAt: ago(m.age),
      })),
    });
    chats.set(chat.with, id);
  }

  for (const n of OWNER_NOTIFICATIONS) {
    let title = "Message";
    let url: string;
    let params: Record<string, string> = {};
    if ("chat" in n.link) {
      url = `/messages/${chats.get(n.link.chat)}`;
    } else if ("space" in n.link) {
      const space = await db.space.findUniqueOrThrow({ where: { slug: n.link.space } });
      title = space.name;
      url = `/spaces/${space.slug}`;
      params = { space: space.name };
    } else {
      const project = await db.project.findUniqueOrThrow({
        where: { id: projects.get(n.link.project)! },
        select: { title: true, slug: true, viewCount: true },
      });
      title = project.title;
      url = `/projects/${project.slug}`;
      params = {
        project: project.title,
        ...(n.roles ? { roles: n.roles } : {}),
        ...(n.milestone === "views_10" ? { count: String(project.viewCount) } : {}),
      };
    }
    const id = `demo-notification-${n.key}`;
    const content = {
      title,
      url,
      createdAt: ago(n.age),
      data: {
        i18nKey: n.i18nKey,
        params,
        ...(n.milestone && "project" in n.link
          ? { milestone: n.milestone, projectId: projects.get(n.link.project)! }
          : {}),
      },
    };
    await db.notification.upsert({
      where: { id },
      update: content,
      create: {
        id,
        recipientId: ownerId,
        actorId: n.from ? idOf(actors, n.from) : null,
        type: n.type,
        readAt: n.read ? ago(n.age / 2) : null,
        ...content,
      },
    });
  }
}

/** Rows written by the first version of this seed that the new data replaces. */
async function dropOldDemoRows(db: PrismaClient, demoIds: string[]) {
  const fromOldSeed = { NOT: { id: { startsWith: "demo-" } } };
  await db.conversation.deleteMany({
    where: {
      participants: { every: { userId: { in: demoIds } } },
      messages: { every: fromOldSeed },
    },
  });
  await db.comment.deleteMany({
    where: { ...fromOldSeed, authorId: { in: demoIds }, project: { authorId: { in: demoIds } }, replies: { none: {} } },
  });
  await db.notification.deleteMany({ where: { recipientId: { in: demoIds } } });
}

/** When SEED_ADMIN_EMAIL changes, the showcase moves instead of being split. */
async function clearPreviousOwner(db: PrismaClient, ownerId: string, seededIds: string[]) {
  const showcase = await db.project.findFirst({
    where: { id: { startsWith: "demo-owner-" }, authorId: { not: ownerId } },
    select: { authorId: true },
  });
  if (!showcase) return;
  const previousId = showcase.authorId;
  const slugs = [...SPACES, ...OWNER_SPACES].map((s) => s.slug);
  await db.project.deleteMany({ where: { id: { startsWith: "demo-owner-" }, authorId: previousId } });
  await db.comment.deleteMany({ where: { id: { startsWith: "demo-o-" } } });
  await db.notification.deleteMany({
    where: { id: { startsWith: "demo-notification-" }, recipientId: previousId },
  });
  await db.collaborationRequest.deleteMany({
    where: { fromId: previousId, project: { authorId: { in: seededIds } } },
  });
  await db.interest.deleteMany({ where: { userId: previousId, project: { authorId: { in: seededIds } } } });
  await db.spaceMembership.deleteMany({ where: { userId: previousId, space: { slug: { in: slugs } } } });
  await db.message.deleteMany({ where: { id: { startsWith: "demo-dm-" } } });
  await db.conversation.deleteMany({
    where: { participants: { some: { userId: previousId } }, messages: { none: {} } },
  });
}

export async function seedDemo(
  db: PrismaClient,
  accounts: { teamId: string; ownerId: string | null },
): Promise<void> {
  for (const rel of Object.values(COVER)) {
    if (!existsSync(join(process.cwd(), "public", rel))) {
      throw new Error(`Missing public${rel}. Run: node scripts/fetch-seed-covers.mjs`);
    }
  }

  const actors: Actors = new Map([["team", accounts.teamId]]);
  for (const person of PEOPLE) actors.set(person.username, await seedPerson(db, person));
  const demoIds = PEOPLE.map((p) => idOf(actors, p.username));
  await dropOldDemoRows(db, demoIds);

  const { ownerId } = accounts;
  if (ownerId) {
    actors.set("owner", ownerId);
    await clearPreviousOwner(db, ownerId, [...demoIds, accounts.teamId]);
    await seedOwnerProfile(db, ownerId);
  }

  for (const space of [...SPACES, ...(ownerId ? OWNER_SPACES : [])]) await seedSpace(db, actors, space);

  const projects = new Map<string, string>();
  for (const [i, p] of [...PROJECTS, ...(ownerId ? OWNER_PROJECTS : [])].entries()) {
    // Spread same-day posts a few minutes apart: lists sort by creation time.
    projects.set(p.key, await seedProject(db, actors, { ...p, age: p.age + i / 200 }));
  }
  for (const r of [...REQUESTS, ...(ownerId ? OWNER_REQUESTS : [])]) await seedRequest(db, actors, projects, r);
  // In order: a reply needs its parent to exist.
  for (const c of [...COMMENTS, ...(ownerId ? OWNER_COMMENTS : [])]) await seedComment(db, actors, projects, c);
  await seedInterests(db, actors, projects, INTERESTS);
  await seedModeration(db, actors, projects);

  if (ownerId) {
    await seedInterests(db, actors, projects, OWNER_POST_INTERESTS);
    await seedInterests(db, actors, projects, Object.fromEntries(OWNER_SAVED.map((key) => [key, ["owner"]])));
    await seedOwnerInbox(db, actors, projects);
  }
}
