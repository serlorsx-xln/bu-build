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

/**
 * Real moderator account, only when SEED_ADMIN_EMAIL is set. There is no
 * default: an allowed-domain fallback would hand ADMIN to whoever owns that
 * mailbox.
 */
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase() || null;
/**
 * The "BU Build Team" account that authors official posts. `.invalid` can
 * never receive mail (RFC 2606), so nobody can sign in as it.
 */
const TEAM_EMAIL = "team@bubuild.invalid";
const TEAM_USERNAME = "admin";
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
  lookingFor?: string;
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
  lookingFor: s.lookingFor ?? null,
  openToCollab: true,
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

  // Only adopt an existing account by username when it is clearly this demo
  // person (same display name). A real student who registered the handle
  // first keeps their account; the demo account gets another username.
  const byUsername = await db.profile.findUnique({
    where: { username: s.username },
    include: { user: true },
  });
  if (byUsername && byUsername.name === s.name) {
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

  const username = byUsername ? await freeUsername(s.username) : s.username;
  if (username !== s.username) {
    console.warn(`Username "${s.username}" belongs to a real account; demo uses "${username}".`);
  }
  return db.user.create({
    data: {
      email: s.email,
      role: "STUDENT",
      status: "ACTIVE",
      emailVerified: new Date(),
      profile: {
        create: { username, ...demoProfileFields(s) },
      },
    },
  });
}

async function freeUsername(base: string): Promise<string> {
  for (let i = 1; i < 100; i++) {
    const candidate = `${base}_demo${i === 1 ? "" : i}`.slice(0, 20);
    const taken = await db.profile.findUnique({ where: { username: candidate } });
    if (!taken) return candidate;
  }
  throw new Error(`No free demo username for ${base}`);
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

  // Team account (reuses an existing "admin" profile, e.g. from older seeds).
  const existingTeam = await db.profile.findUnique({
    where: { username: TEAM_USERNAME },
    select: { userId: true },
  });
  const admin = existingTeam
    ? await db.user.findUniqueOrThrow({ where: { id: existingTeam.userId } })
    : await db.user.upsert({
        where: { email: TEAM_EMAIL },
        update: {},
        create: {
          email: TEAM_EMAIL,
          role: "ADMIN",
          status: "ACTIVE",
          emailVerified: new Date(),
          profile: {
            create: {
              username: TEAM_USERNAME,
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

  // Real moderator: promote (or pre-create) only the explicitly configured
  // address. Profile setup happens through onboarding on first sign-in.
  if (ADMIN_EMAIL) {
    await db.user.upsert({
      where: { email: ADMIN_EMAIL },
      update: { role: "ADMIN" },
      create: {
        email: ADMIN_EMAIL,
        role: "ADMIN",
        status: "ACTIVE",
        emailVerified: new Date(),
      },
    });
  }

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
      skills: ["developer", "Next.js", "Python", "LLMs"],
      interests: ["AI", "Startups", "Coffee"],
      faculty: "School of ICT",
      major: "Computer Science",
      year: 3,
      lookingFor: "A UI designer for StudyBuddy, and a hackathon team for BU Hack in March.",
    },
    {
      email: "krit.s@bu.ac.th",
      username: "krit",
      name: "Krit Suwan",
      headline: "Indie filmmaker & editor",
      bio: "I make short films about Bangkok nightlife. Looking for sound designers.",
      skills: ["editor", "Cinematography", "Premiere Pro"],
      interests: ["Film", "Music", "Photography"],
      faculty: "School of Communication Arts",
      major: "Film",
      year: 2,
      lookingFor: "Sound designer and colorist to finish a festival short.",
    },
    {
      email: "ploy.t@bu.ac.th",
      username: "ploy",
      name: "Ploy Thanaporn",
      headline: "Designer who loves brand systems",
      bio: "Visual designer. I help founders look credible. Figma all day.",
      skills: ["designer", "Figma", "Branding", "Motion"],
      interests: ["Design", "Startup", "Creator"],
      faculty: "School of Fine and Applied Arts",
      major: "Communication Design",
      year: 4,
      lookingFor: "Student founders who need a brand identity. Free, for my portfolio.",
    },
    {
      email: "win.p@bu.ac.th",
      username: "win",
      name: "Win Phongsathorn",
      headline: "Opening a specialty matcha cart",
      bio: "Business student turning a campus matcha obsession into a real cart.",
      skills: ["marketer", "cofounder", "Operations", "Sales"],
      interests: ["Food", "Business", "Events"],
      faculty: "School of Business",
      major: "Entrepreneurship",
      year: 3,
    },
    {
      email: "lena.f@bumail.net",
      username: "lena",
      name: "Lena Fischer",
      headline: "Exchange student, motion and 3D",
      bio: "Exchange student from Berlin for two semesters. Blender, After Effects and a lot of street photography.",
      skills: ["designer", "photographer", "Blender", "After Effects"],
      interests: ["Design", "Film", "Photography"],
      faculty: "School of Fine and Applied Arts",
      major: "Exchange, Digital Media",
      year: 3,
      lookingFor: "Any creative project where I can do motion graphics. English please, my Thai is still basic.",
    },
    {
      email: "arjun.m@bumail.net",
      username: "arjun",
      name: "Arjun Mehta",
      headline: "Backend dev, hackathon regular",
      bio: "International student in Computer Science. Five hackathons, two wins. I like APIs, databases and shipping on Sunday night.",
      skills: ["developer", "Go", "PostgreSQL", "AWS"],
      interests: ["Startups", "Tech", "Competition"],
      faculty: "School of ICT",
      major: "Computer Science",
      year: 2,
      lookingFor: "A team for the next hackathon. I bring the backend, you bring design or pitch.",
    },
    {
      email: "pim.r@bu.ac.th",
      username: "pim",
      name: "Pimchanok Rattana",
      headline: "Singer-songwriter, club president",
      bio: "President of the BU acoustic club. I write in Thai and English and produce in Logic.",
      skills: ["musician", "producer", "Logic Pro", "Vocals"],
      interests: ["Music", "Events", "Creator"],
      faculty: "School of Communication Arts",
      major: "Music Business",
      year: 3,
      lookingFor: "A videographer for a music video, and bands for the club showcase in February.",
    },
    {
      email: "tan.k@bu.ac.th",
      username: "tan",
      name: "Tanakorn Kittisak",
      headline: "Marketing, growth and copy",
      bio: "I run social for two campus clubs and love writing launch copy.",
      skills: ["marketer", "writer", "TikTok", "Copywriting"],
      interests: ["Startups", "Business", "Food"],
      faculty: "School of Business",
      major: "Marketing",
      year: 4,
    },
  ];

  const students = [];
  for (const s of demoStudents) {
    students.push(await upsertDemoStudent(s));
  }

  // A community space
  const space = await db.space.upsert({
    where: { slug: "startup-builders" },
    update: { bannerUrl: COVER.c2, iconUrl: null },
    create: {
      slug: "startup-builders",
      name: "Startup Builders",
      description: "For BU students turning ideas into companies.",
      bannerUrl: COVER.c2,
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
    // Null means the project shows its generative category cover.
    coverImageUrl: string | null;
    legacyTitles?: string[];
  }[] = [
    {
      author: "nicha.j@bu.ac.th",
      category: "tech",
      title: "StudyBuddy: an AI tutor for BU courses",
      legacyTitles: ["StudyBuddy - an AI tutor for BU courses", "StudyBuddy — an AI tutor for BU courses"],
      summary: "An AI study companion that turns lecture slides into quizzes and explanations.",
      body: "I'm building StudyBuddy, an AI tutor trained on course material. Upload slides, get instant flashcards, quizzes, and plain-language explanations. MVP works for ICT courses. Looking for a designer and a backend dev to scale it before midterms.",
      stage: "BUILDING",
      tags: ["ai", "web", "nextjs"],
      roles: ["developer", "designer"],
      collaborationType: "Looking for a cofounder + designer",
      spaceSlug: "startup-builders",
      coverImageUrl: null,
    },
    {
      author: "krit.s@bu.ac.th",
      category: "film",
      title: "Neon Soi: a short film about night markets",
      legacyTitles: ["Neon Soi - a short film about night markets", "Neon Soi — a short film about night markets"],
      summary: "A 12-minute short capturing the people behind Bangkok's night markets.",
      body: "We've shot 70% of Neon Soi. Now I need a sound designer and a colorist to finish post. Festival submission deadline in 6 weeks. Portfolio reel available on request.",
      stage: "BUILDING",
      tags: ["shortfilm", "indie", "photography"],
      roles: ["editor", "musician"],
      collaborationType: "Need sound design + color",
      coverImageUrl: null,
    },
    {
      author: "ploy.t@bu.ac.th",
      category: "design",
      title: "Open design portfolio: collab on real briefs",
      legacyTitles: ["Open design portfolio - collab on real briefs", "Open design portfolio — collab on real briefs"],
      summary: "Building a portfolio of real startup brand systems. Want founders to work with.",
      body: "I want to design brand identities for 3 student startups, for free, to build my portfolio. You get a full visual identity, I get real work. First come first served.",
      stage: "IDEA",
      tags: ["branding", "ui-ux"],
      roles: ["teammate"],
      collaborationType: "Offering free design to founders",
      coverImageUrl: null,
    },
    {
      author: "win.p@bu.ac.th",
      category: "food",
      title: "Matcha Cart: campus specialty matcha",
      legacyTitles: ["Matcha Cart - campus specialty matcha", "Matcha Cart — campus specialty matcha"],
      summary: "A specialty matcha cart for the BU campus. Looking for a partner + marketer.",
      body: "I've sourced ceremonial matcha and have a cart design. I need someone for social media and a partner to split shifts and costs. Targeting a soft launch next month near Building A.",
      stage: "PLANNING",
      tags: ["coffee", "streetfood", "ecommerce"],
      roles: ["marketer", "cofounder"],
      collaborationType: "Looking for a business partner",
      spaceSlug: "startup-builders",
      coverImageUrl: null,
    },
    {
      author: TEAM_EMAIL,
      category: "tech",
      title: "Campus Makers Week 2026: volunteer & showcase",
      legacyTitles: ["Campus Makers Week 2026 - volunteer & showcase", "Campus Makers Week 2026 — volunteer & showcase"],
      summary: "A week-long campus build showcase. Recruiting student volunteers, hosts, and demo projects.",
      body: "BU Build is organizing Campus Makers Week - open demos, lightning talks, and a project fair. We're looking for students to help run events, promote on social, and showcase their own builds. Great for portfolio and meeting collaborators.",
      stage: "PLANNING",
      tags: ["hackathon", "web", "competition"],
      roles: ["marketer", "developer", "teammate"],
      collaborationType: "Recruiting volunteers and demo projects",
      spaceSlug: "startup-builders",
      coverImageUrl: COVER.campus,
    },
    {
      author: "arjun.m@bumail.net",
      category: "tech",
      title: "BU Hack 2027 team: need a designer and a pitcher",
      legacyTitles: ["BU Hack 2027 team - need a designer and a pitcher"],
      summary: "Two developers looking for a product designer and someone who can pitch for the 36-hour BU Hack.",
      body: "We are two backend and mobile devs entering BU Hack in March (theme: campus sustainability). We need one product designer for flows and a strong presenter for the final pitch. We meet on Thursdays at the ICT building. English and Thai both fine.",
      stage: "IDEA",
      tags: ["hackathon", "competition", "sustainability"],
      roles: ["designer", "marketer"],
      collaborationType: "Hackathon team, 4 people",
      coverImageUrl: null,
    },
    {
      author: "pim.r@bu.ac.th",
      category: "music",
      title: "Acoustic Club showcase: music video",
      legacyTitles: ["Acoustic Club showcase - music video"],
      summary: "A one-take music video for our original song, filmed on campus for the February showcase.",
      body: "The BU Acoustic Club is releasing its first original song. We want a simple, beautiful one-take music video around the lake. Looking for a videographer and an editor. Credit plus a feature at the showcase.",
      stage: "PLANNING",
      tags: ["lofi", "photography", "indie"],
      roles: ["photographer", "editor"],
      collaborationType: "Club project, credited",
      coverImageUrl: null,
    },
    {
      author: "tan.k@bu.ac.th",
      category: "business",
      title: "Campus thrift pop-up",
      summary: "A weekend second-hand clothing pop-up run by students, profits to the student fund.",
      body: "Pop-up thrift market on the main plaza for two weekends. I have the venue approval and the stock donations started. Need a designer for the posters and an Instagram-ready photographer.",
      stage: "PLANNING",
      tags: ["sustainability", "ecommerce"],
      roles: ["designer", "photographer"],
      collaborationType: "Side project, weekends",
      coverImageUrl: null,
    },
  ];

  for (const p of projects) {
    const author =
      p.author === TEAM_EMAIL
        ? admin
        : students.find((s) => s.email === p.author)!;
    // Match by title only among this demo author's own posts, so a real
    // student's post that happens to share a title is never rewritten.
    const existing = await db.project.findFirst({
      where: {
        authorId: author.id,
        title: { in: [p.title, ...(p.legacyTitles ?? [])] },
      },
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
  // Repair stale covers on demo posts only; real uploads are never touched.
  const demoAuthorIds = [admin.id, ...students.map((u) => u.id)];
  await db.project.updateMany({
    where: {
      authorId: { in: demoAuthorIds },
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
    if (!existing) {
      await db.notification.create({ data });
    } else {
      // Keep copy in sync when a demo post is renamed between seeds.
      await db.notification.update({
        where: { id: existing.id },
        data: { title: data.title, url: data.url, body: data.body, data: data.data },
      });
    }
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
                senderId: nicha.id,
                body: "Hey! Saw your film project. Want to cross-promote with StudyBuddy?",
              },
              {
                senderId: krit.id,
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
