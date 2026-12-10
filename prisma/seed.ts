import { existsSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient, type NotificationType, type Prisma } from "@prisma/client";
import { CATEGORIES } from "../src/lib/constants";

// tsx doesn't auto-load .env the way the Prisma CLI does.
try {
  if (!process.env.DATABASE_URL) process.loadEnvFile(".env");
} catch {
  /* .env optional */
}

const db = new PrismaClient();

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "admin@bu.ac.th";
/** When false (production), only categories, tags, and admin are seeded. */
const SEED_DEMO =
  (process.env.SEED_DEMO ?? "true").toLowerCase() !== "false";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

type DemoStudent = {
  email: string;
  username: string;
  name: string;
  headline: string;
  bio: string;
  skills: string[];
  interests: string[];
  faculty: string;
  major: string;
  year: number;
};

const demoProfileFields = (s: DemoStudent) => ({
  name: s.name,
  headline: s.headline,
  bio: s.bio,
  skills: s.skills,
  interests: s.interests,
  faculty: s.faculty,
  major: s.major,
  year: s.year,
});

/**
 * Seed upserts by email, but leftover demo rows can already own
 * nicha/krit/ploy/win. Prisma then tries to create a second user
 * and hits Profile.username uniqueness (reported as User.username).
 */
async function upsertDemoStudent(s: DemoStudent) {
  const byEmail = await db.user.findUnique({
    where: { email: s.email },
    include: { profile: true },
  });
  if (byEmail) {
    await db.user.update({
      where: { id: byEmail.id },
      data: { role: "STUDENT", emailVerified: new Date(), status: "ACTIVE" },
    });
    if (byEmail.profile) {
      await db.profile.update({
        where: { userId: byEmail.id },
        data: demoProfileFields(s),
      });
    } else {
      await db.profile.create({
        data: { userId: byEmail.id, username: s.username, ...demoProfileFields(s) },
      });
    }
    return byEmail;
  }

  const byUsername = await db.profile.findUnique({
    where: { username: s.username },
    include: { user: true },
  });
  if (byUsername) {
    return db.user.update({
      where: { id: byUsername.userId },
      data: {
        email: s.email,
        role: "STUDENT",
        emailVerified: new Date(),
        status: "ACTIVE",
        profile: { update: demoProfileFields(s) },
      },
    });
  }

  return db.user.create({
    data: {
      email: s.email,
      role: "STUDENT",
      status: "ACTIVE",
      emailVerified: new Date(),
      profile: {
        create: { username: s.username, ...demoProfileFields(s) },
      },
    },
  });
}

/** Files in public/seed/covers - committed in git. DB stores the path only. */
const COVER = {
  campus: "/seed/covers/bu-campus.jpg",
  c2: "/seed/covers/bu-c2.jpg",
  stadium: "/seed/covers/bu-stadium.jpg",
} as const;

for (const rel of Object.values(COVER)) {
  const file = join(process.cwd(), "public", rel);
  if (!existsSync(file)) {
    throw new Error(
      `Missing ${rel}. Run: node scripts/fetch-seed-covers.mjs`,
    );
  }
}

const TAGS = [
  "ai", "ml", "web", "mobile", "react", "nextjs", "flutter", "unity",
  "branding", "ui-ux", "shortfilm", "documentary", "indie", "lofi",
  "coffee", "streetfood", "ecommerce", "fintech", "hardware", "iot",
  "hackathon", "competition", "research", "sustainability", "photography",
];

async function main() {
  console.log(
    SEED_DEMO
      ? "Seeding BU Build (categories, tags, admin, demo data)…"
      : "Seeding BU Build (production: categories, tags, admin only)…",
  );

  // Categories
  for (let i = 0; i < CATEGORIES.length; i++) {
    const c = CATEGORIES[i];
    await db.category.upsert({
      where: { slug: c.slug },
      update: { name: c.name, sort: i },
      create: { slug: c.slug, name: c.name, sort: i },
    });
  }

  // Tags
  for (const t of TAGS) {
    await db.tag.upsert({
      where: { slug: t },
      update: {},
      create: { slug: t, name: t.replace(/-/g, " ") },
    });
  }

  // Admin
  const admin = await db.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { role: "ADMIN", emailVerified: new Date(), status: "ACTIVE" },
    create: {
      email: ADMIN_EMAIL,
      role: "ADMIN",
      status: "ACTIVE",
      emailVerified: new Date(),
      profile: {
        create: {
          username: "admin",
          name: "BU Build Team",
          headline: "Keeping the community healthy",
          bio: "Official platform account for BU Build - we post campus initiatives and recruit student contributors.",
          skills: ["Community", "Moderation", "Events"],
          interests: ["Startups", "Design", "Campus"],
          faculty: "Bangkok University",
          major: "Platform",
          year: 0,
          openToCollab: true,
        },
      },
    },
  });

  if (!SEED_DEMO) {
    console.log("Seed complete (production).");
    return;
  }

  // Demo students
  const demoStudents: DemoStudent[] = [
    {
      email: "nicha.j@bu.ac.th",
      username: "nicha",
      name: "Nicha Jaroenkit",
      headline: "Building an AI study buddy",
      bio: "CS student obsessed with LLMs and good coffee. Currently shipping a study app.",
      skills: ["Next.js", "Python", "LLMs", "Product"],
      interests: ["AI", "Startups", "Coffee"],
      faculty: "School of ICT",
      major: "Computer Science",
      year: 3,
    },
    {
      email: "krit.s@bu.ac.th",
      username: "krit",
      name: "Krit Suwan",
      headline: "Indie filmmaker & editor",
      bio: "I make short films about Bangkok nightlife. Looking for sound designers.",
      skills: ["Cinematography", "Premiere Pro", "Storytelling"],
      interests: ["Film", "Music", "Photography"],
      faculty: "School of Communication Arts",
      major: "Film",
      year: 2,
    },
    {
      email: "ploy.t@bu.ac.th",
      username: "ploy",
      name: "Ploy Thanaporn",
      headline: "Designer who loves brand systems",
      bio: "Visual designer. I help founders look credible. Figma all day.",
      skills: ["Figma", "Branding", "Motion", "UI/UX"],
      interests: ["Design", "Startup", "Creator"],
      faculty: "School of Fine and Applied Arts",
      major: "Communication Design",
      year: 4,
    },
    {
      email: "win.p@bu.ac.th",
      username: "win",
      name: "Win Phongsathorn",
      headline: "Opening a specialty matcha cart",
      bio: "Business student turning a campus matcha obsession into a real cart.",
      skills: ["Operations", "Marketing", "Sales"],
      interests: ["Food", "Business", "Events"],
      faculty: "School of Business",
      major: "Entrepreneurship",
      year: 3,
    },
  ];

  const students = [];
  for (const s of demoStudents) {
    students.push(await upsertDemoStudent(s));
  }

  // A community space
  const space = await db.space.upsert({
    where: { slug: "startup-builders" },
    update: { bannerUrl: COVER.campus, iconUrl: COVER.campus },
    create: {
      slug: "startup-builders",
      name: "Startup Builders",
      description: "For BU students turning ideas into companies.",
      bannerUrl: COVER.campus,
      iconUrl: COVER.campus,
      memberships: {
        create: students.slice(0, 3).map((u, i) => ({
          userId: u.id,
          role: i === 0 ? "OWNER" : "MEMBER",
        })),
      },
    },
  });

  // Helper to connect tags
  async function tagConnect(slugs: string[]): Promise<Prisma.ProjectTagCreateNestedManyWithoutProjectInput> {
    return {
      create: slugs.map((slug) => ({ tag: { connect: { slug } } })),
    };
  }

  const projects: {
    author: string;
    category: string;
    title: string;
    summary: string;
    body: string;
    stage: "IDEA" | "PLANNING" | "BUILDING" | "LAUNCHED" | "SCALING" | "PAUSED";
    tags: string[];
    roles: string[];
    collaborationType: string;
    spaceSlug?: string;
    // Real Rangsit campus photos from Wikimedia Commons (CC BY-SA).
    coverImageUrl: string;
    legacyTitles?: string[];
  }[] = [
    {
      author: "nicha.j@bu.ac.th",
      category: "tech",
      title: "StudyBuddy - an AI tutor for BU courses",
      legacyTitles: ["StudyBuddy — an AI tutor for BU courses"],
      summary: "An AI study companion that turns lecture slides into quizzes and explanations.",
      body: "I'm building StudyBuddy, an AI tutor trained on course material. Upload slides, get instant flashcards, quizzes, and plain-language explanations. MVP works for ICT courses. Looking for a designer and a backend dev to scale it before midterms.",
      stage: "BUILDING",
      tags: ["ai", "web", "nextjs"],
      roles: ["developer", "designer"],
      collaborationType: "Looking for a cofounder + designer",
      spaceSlug: "startup-builders",
      coverImageUrl: COVER.c2,
    },
    {
      author: "krit.s@bu.ac.th",
      category: "film",
      title: "Neon Soi - a short film about night markets",
      legacyTitles: ["Neon Soi — a short film about night markets"],
      summary: "A 12-minute short capturing the people behind Bangkok's night markets.",
      body: "We've shot 70% of Neon Soi. Now I need a sound designer and a colorist to finish post. Festival submission deadline in 6 weeks. Portfolio reel available on request.",
      stage: "BUILDING",
      tags: ["shortfilm", "indie", "photography"],
      roles: ["editor", "musician"],
      collaborationType: "Need sound design + color",
      coverImageUrl: COVER.campus,
    },
    {
      author: "ploy.t@bu.ac.th",
      category: "design",
      title: "Open design portfolio - collab on real briefs",
      legacyTitles: ["Open design portfolio — collab on real briefs"],
      summary: "Building a portfolio of real startup brand systems. Want founders to work with.",
      body: "I want to design brand identities for 3 student startups, for free, to build my portfolio. You get a full visual identity, I get real work. First come first served.",
      stage: "IDEA",
      tags: ["branding", "ui-ux"],
      roles: ["teammate"],
      collaborationType: "Offering free design to founders",
      coverImageUrl: COVER.c2,
    },
    {
      author: "win.p@bu.ac.th",
      category: "food",
      title: "Matcha Cart - campus specialty matcha",
      legacyTitles: ["Matcha Cart — campus specialty matcha"],
      summary: "A specialty matcha cart for the BU campus. Looking for a partner + marketer.",
      body: "I've sourced ceremonial matcha and have a cart design. I need someone for social media and a partner to split shifts and costs. Targeting a soft launch next month near Building A.",
      stage: "PLANNING",
      tags: ["coffee", "streetfood", "ecommerce"],
      roles: ["marketer", "cofounder"],
      collaborationType: "Looking for a business partner",
      spaceSlug: "startup-builders",
      coverImageUrl: COVER.stadium,
    },
    {
      author: ADMIN_EMAIL,
      category: "tech",
      title: "Campus Makers Week 2026 - volunteer & showcase",
      legacyTitles: ["Campus Makers Week 2026 — volunteer & showcase"],
      summary: "A week-long campus build showcase. Recruiting student volunteers, hosts, and demo projects.",
      body: "BU Build is organizing Campus Makers Week - open demos, lightning talks, and a project fair. We're looking for students to help run events, promote on social, and showcase their own builds. Great for portfolio and meeting collaborators.",
      stage: "PLANNING",
      tags: ["hackathon", "web", "competition"],
      roles: ["marketer", "developer", "teammate"],
      collaborationType: "Recruiting volunteers and demo projects",
      spaceSlug: "startup-builders",
      coverImageUrl: COVER.campus,
    },
  ];

  for (const p of projects) {
    const author =
      p.author === ADMIN_EMAIL
        ? admin
        : students.find((s) => s.email === p.author)!;
    const existing = await db.project.findFirst({
      where: { title: { in: [p.title, ...(p.legacyTitles ?? [])] } },
    });
    if (existing) {
      await db.project.update({
        where: { id: existing.id },
        data: { title: p.title, coverImageUrl: p.coverImageUrl },
      });
      continue;
    }
    await db.project.create({
      data: {
        slug: `${slugify(p.title).slice(0, 50)}-${Math.random().toString(36).slice(2, 6)}`,
        title: p.title,
        summary: p.summary,
        body: p.body,
        stage: p.stage,
        status: "PUBLISHED",
        collaborationType: p.collaborationType,
        coverImageUrl: p.coverImageUrl,
        authorId: author.id,
        categoryId: (await db.category.findUnique({ where: { slug: p.category } }))!.id,
        spaceId: p.spaceSlug ? space.id : null,
        viewCount: Math.floor(Math.random() * 240),
        tags: await tagConnect(p.tags),
        roles: { create: p.roles.map((role) => ({ role })) },
      },
    });
  }

  const liveCovers = [COVER.campus, COVER.c2, COVER.stadium];
  await db.project.updateMany({
    where: {
      OR: [
        { coverImageUrl: { startsWith: "http://" } },
        { coverImageUrl: { startsWith: "https://" } },
        { coverImageUrl: { startsWith: "/images/" } },
        {
          AND: [
            { coverImageUrl: { startsWith: "/seed/" } },
            { coverImageUrl: { notIn: liveCovers } },
          ],
        },
      ],
    },
    data: { coverImageUrl: COVER.campus },
  });
  await db.space.updateMany({
    where: {
      OR: [
        { bannerUrl: { startsWith: "http://" } },
        { bannerUrl: { startsWith: "https://" } },
        { bannerUrl: { startsWith: "/images/" } },
        {
          AND: [
            { bannerUrl: { startsWith: "/seed/" } },
            { bannerUrl: { not: COVER.campus } },
          ],
        },
      ],
    },
    data: { bannerUrl: COVER.campus },
  });

  // Demo social data: comments, collab requests, DMs, notifications
  const nicha = students[0];
  const krit = students[1];
  const ploy = students[2];
  const win = students[3];

  async function ensureNotification(
    where: {
      recipientId: string;
      actorId: string | null;
      type: NotificationType;
    },
    data: {
      recipientId: string;
      actorId: string | null;
      type: NotificationType;
      title: string;
      url: string;
      data: { i18nKey: string; params?: Record<string, string> };
      body?: string;
    },
  ) {
    const existing = await db.notification.findFirst({ where });
    if (!existing) await db.notification.create({ data });
  }

  const studyBuddy = await db.project.findFirst({
    where: { authorId: nicha.id },
  });
  const adminProject = await db.project.findFirst({
    where: { authorId: admin.id },
  });

  if (adminProject) {
    const adminRequests: {
      from: (typeof students)[0];
      type: "JOIN" | "OFFER_HELP" | "COLLABORATE" | "INTERESTED";
      message: string;
      i18nKey: string;
    }[] = [
      {
        from: nicha,
        type: "JOIN",
        message: "I'd love to demo StudyBuddy at Makers Week and help with logistics.",
        i18nKey: "collabJoin",
      },
      {
        from: win,
        type: "INTERESTED",
        message: "Matcha Cart could be a food booth - happy to coordinate with the fair.",
        i18nKey: "collabInterested",
      },
      {
        from: krit,
        type: "OFFER_HELP",
        message: "I can shoot a promo reel for the event.",
        i18nKey: "collabOfferHelp",
      },
      {
        from: ploy,
        type: "COLLABORATE",
        message: "Want to design posters and wayfinding for the showcase.",
        i18nKey: "collabCollaborate",
      },
    ];

    for (const req of adminRequests) {
      const existing = await db.collaborationRequest.findFirst({
        where: {
          projectId: adminProject.id,
          fromId: req.from.id,
          type: req.type,
        },
      });
      if (!existing) {
        await db.collaborationRequest.create({
          data: {
            projectId: adminProject.id,
            fromId: req.from.id,
            type: req.type,
            message: req.message,
            status: "PENDING",
          },
        });
      }

      await ensureNotification(
        {
          recipientId: admin.id,
          actorId: req.from.id,
          type: "COLLAB_REQUEST",
        },
        {
          recipientId: admin.id,
          actorId: req.from.id,
          type: "COLLAB_REQUEST",
          title: adminProject.title,
          url: `/projects/${adminProject.slug}`,
          body: req.message.slice(0, 120),
          data: {
            i18nKey: req.i18nKey,
            params: { project: adminProject.title },
          },
        },
      );
    }

    for (const student of [nicha, win]) {
      const existing = await db.interest.findUnique({
        where: {
          userId_projectId: { userId: student.id, projectId: adminProject.id },
        },
      });
      if (!existing) {
        await db.interest.create({
          data: { userId: student.id, projectId: adminProject.id },
        });
      }
    }
  }

  if (studyBuddy) {
    const existingComment = await db.comment.findFirst({
      where: { projectId: studyBuddy.id, authorId: krit.id },
    });
    if (!existingComment) {
      await db.comment.create({
        data: {
          projectId: studyBuddy.id,
          authorId: krit.id,
          body: "This looks awesome - would love to help with sound if you ever do a promo video!",
        },
      });
    }

    const existingRequest = await db.collaborationRequest.findFirst({
      where: { projectId: studyBuddy.id, fromId: ploy.id },
    });
    if (!existingRequest) {
      await db.collaborationRequest.create({
        data: {
          projectId: studyBuddy.id,
          fromId: ploy.id,
          type: "OFFER_HELP",
          message: "I can help with brand/UI for StudyBuddy's landing page.",
          status: "PENDING",
        },
      });
    }

    let convo = await db.conversation.findFirst({
      where: {
        AND: [
          { participants: { some: { userId: nicha.id } } },
          { participants: { some: { userId: krit.id } } },
        ],
      },
    });
    if (!convo) {
      convo = await db.conversation.create({
        data: {
          participants: {
            create: [{ userId: nicha.id }, { userId: krit.id }],
          },
          messages: {
            create: [
              {
                senderId: krit.id,
                body: "Hey! Saw your film project - want to cross-promote with StudyBuddy?",
              },
              {
                senderId: nicha.id,
                body: "Love that idea. Let's chat after class tomorrow.",
              },
            ],
          },
        },
      });
    }

    const demoNotifs = [
      {
        recipientId: nicha.id,
        actorId: ploy.id,
        type: "COLLAB_REQUEST" as const,
        title: studyBuddy.title,
        url: `/projects/${studyBuddy.slug}`,
        data: {
          i18nKey: "collabOfferHelp",
          params: { project: studyBuddy.title },
        },
      },
      {
        recipientId: nicha.id,
        actorId: krit.id,
        type: "NEW_COMMENT" as const,
        title: studyBuddy.title,
        url: `/projects/${studyBuddy.slug}`,
        data: {
          i18nKey: "commentedOn",
          params: { project: studyBuddy.title },
        },
      },
      {
        recipientId: nicha.id,
        actorId: krit.id,
        type: "NEW_MESSAGE" as const,
        title: "Message",
        url: `/messages/${convo!.id}`,
        data: { i18nKey: "sentMessage" },
      },
    ];

    for (const n of demoNotifs) {
      await ensureNotification(
        {
          recipientId: n.recipientId,
          actorId: n.actorId,
          type: n.type,
        },
        n,
      );
    }
  }

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
