import { PrismaClient } from "@prisma/client";
import { CATEGORIES } from "../src/lib/constants";
import { freeUsername, seedDemo } from "./demo/seed";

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
 * mailbox. With demo data on, this is also the account the demo is built around.
 */
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase() || null;
/**
 * The "BU Build Team" account that authors official posts. `.invalid` can
 * never receive mail (RFC 2606), so nobody can sign in as it.
 */
const TEAM_EMAIL = "team@bubuild.invalid";
const TEAM_USERNAME = "admin";
/** When false (production), only categories, tags and the admin are seeded. */
const SEED_DEMO = (process.env.SEED_DEMO ?? "true").toLowerCase() !== "false";

const TAGS = [
  "ai", "ml", "web", "mobile", "react", "nextjs", "flutter", "unity",
  "branding", "ui-ux", "shortfilm", "documentary", "indie", "lofi",
  "coffee", "streetfood", "ecommerce", "fintech", "hardware", "iot",
  "hackathon", "competition", "research", "sustainability", "photography",
  "podcast", "boardgame", "community",
];

/** Returns the team account id, reusing an "admin" profile from older seeds. */
async function seedTeam(): Promise<string> {
  const existing =
    (await db.user.findUnique({ where: { email: TEAM_EMAIL }, select: { id: true } })) ??
    (await db.user.findFirst({
      where: {
        profile: { username: TEAM_USERNAME },
        ...(ADMIN_EMAIL ? { email: { not: ADMIN_EMAIL } } : {}),
      },
      select: { id: true },
    }));
  if (existing) return existing.id;

  const team = await db.user.create({
    data: {
      email: TEAM_EMAIL,
      role: "ADMIN",
      status: "ACTIVE",
      emailVerified: new Date(),
      profile: {
        create: {
          username: await freeUsername(db, TEAM_USERNAME),
          name: "BU Build Team",
          headline: "Keeping the community healthy",
          bio: "Official platform account for BU Build. We post campus initiatives and recruit student contributors.",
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
  return team.id;
}

/** Promotes (or pre-creates) only the explicitly configured address. */
async function seedAdmin(): Promise<string | null> {
  if (!ADMIN_EMAIL) return null;
  const admin = await db.user.upsert({
    where: { email: ADMIN_EMAIL },
    update: { role: "ADMIN" },
    create: { email: ADMIN_EMAIL, role: "ADMIN", status: "ACTIVE", emailVerified: new Date() },
  });
  return admin.id;
}

async function main() {
  console.log(`Seeding BU Build (${SEED_DEMO ? "with" : "without"} demo data)`);

  for (const [sort, { slug, name }] of CATEGORIES.entries()) {
    await db.category.upsert({
      where: { slug },
      update: { name, sort },
      create: { slug, name, sort },
    });
  }
  await db.tag.createMany({
    data: TAGS.map((slug) => ({ slug, name: slug.replace(/-/g, " ") })),
    skipDuplicates: true,
  });

  const teamId = await seedTeam();
  const ownerId = await seedAdmin();
  if (SEED_DEMO) await seedDemo(db, { teamId, ownerId });

  console.log("Seed complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
