import { PrismaClient } from "@prisma/client";

/**
 * Onboarding tests create a fresh e2etester profile that defaults to "open to
 * collaborate". Hide test accounts again so they never show up in the People
 * directory of a shared dev database after a run.
 */
export default async function globalTeardown() {
  const databaseUrl =
    process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@localhost:5432/bubuild";
  const db = new PrismaClient({ datasources: { db: { url: databaseUrl } } });
  try {
    await db.profile.updateMany({
      where: { username: { in: ["e2eready", "e2etester"] } },
      data: { openToCollab: false },
    });
  } finally {
    await db.$disconnect();
  }
}
