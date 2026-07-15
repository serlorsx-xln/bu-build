import { execSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "@prisma/client";

const E2E_READY_EMAIL = "e2e-ready@bu.ac.th";
const E2E_NEW_EMAIL = "e2e-new@bu.ac.th";
const E2E_DEMO_PEER_EMAIL = "nicha.j@bu.ac.th";

/** Long unbroken body for scroll/layout E2E (matches manual repro strings). */
const E2E_LONG_MESSAGE_BODY = "846219".repeat(80);

function run(cmd: string, env: Record<string, string | undefined> = {}) {
  execSync(cmd, {
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
}

function setupDatabase(databaseUrl: string) {
  const env = { DATABASE_URL: databaseUrl };
  try {
    run("pnpm exec prisma migrate deploy", env);
  } catch {
    // Empty DB without migration history (or first CI run after partial setup).
    run("pnpm exec prisma db push --accept-data-loss", env);
  }
  run("tsx prisma/apply-sql.ts", env);
  run("tsx prisma/seed.ts", {
    ...env,
    SEED_DEMO: "true",
    SEED_ADMIN_EMAIL: "admin@bu.ac.th",
  });
}

export default async function globalSetup() {
  const databaseUrl =
    process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@localhost:5432/bubuild";

  setupDatabase(databaseUrl);

  const db = new PrismaClient({ datasources: { db: { url: databaseUrl } } });

  await db.rateLimit.deleteMany({
    where: { key: { startsWith: "otp" } },
  });

  await db.user.deleteMany({ where: { email: E2E_NEW_EMAIL } });

  await db.user.upsert({
    where: { email: E2E_READY_EMAIL },
    update: {
      role: "STUDENT",
      status: "ACTIVE",
      emailVerified: new Date(),
    },
    create: {
      email: E2E_READY_EMAIL,
      role: "STUDENT",
      status: "ACTIVE",
      emailVerified: new Date(),
      profile: {
        create: {
          username: "e2eready",
          name: "E2E Ready",
          headline: "Test user for E2E",
          skills: ["Testing"],
          interests: ["Quality"],
        },
      },
    },
  });

  const ready = await db.user.findUnique({
    where: { email: E2E_READY_EMAIL },
    include: { profile: true },
  });
  if (ready && !ready.profile) {
    await db.profile.create({
      data: {
        userId: ready.id,
        username: "e2eready",
        name: "E2E Ready",
        headline: "Test user for E2E",
        skills: ["Testing"],
        interests: ["Quality"],
      },
    });
  }

  const readyUser = await db.user.findUnique({
    where: { email: E2E_READY_EMAIL },
    include: { profile: true },
  });
  const peer = await db.user.findUnique({
    where: { email: E2E_DEMO_PEER_EMAIL },
    include: { profile: true },
  });

  let conversationId: string | null = null;
  if (readyUser && peer) {
    let convo = await db.conversation.findFirst({
      where: {
        AND: [
          { participants: { some: { userId: readyUser.id } } },
          { participants: { some: { userId: peer.id } } },
        ],
      },
    });
    if (!convo) {
      convo = await db.conversation.create({
        data: {
          participants: {
            create: [{ userId: readyUser.id }, { userId: peer.id }],
          },
        },
      });
    }
    conversationId = convo.id;

    const existingLong = await db.message.findFirst({
      where: { conversationId: convo.id, body: E2E_LONG_MESSAGE_BODY },
    });
    if (!existingLong) {
      await db.message.create({
        data: {
          conversationId: convo.id,
          senderId: readyUser.id,
          body: E2E_LONG_MESSAGE_BODY,
        },
      });
    }
  }

  if (conversationId) {
    writeFileSync(
      join(process.cwd(), "e2e/.test-state.json"),
      JSON.stringify({ conversationId }, null, 2),
    );
  }

  await db.$disconnect();
}

export {
  E2E_READY_EMAIL,
  E2E_NEW_EMAIL,
  E2E_DEMO_PEER_EMAIL,
  E2E_LONG_MESSAGE_BODY,
};
