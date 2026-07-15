/**
 * Daily digest for authors who opted in. Run via cron:
 * pnpm digest:send
 */
import { PrismaClient } from "@prisma/client";
import { sendDigestEmail } from "@/lib/email/engagement";

try {
  if (!process.env.DATABASE_URL) process.loadEnvFile(".env");
} catch {
  /* optional */
}

const db = new PrismaClient();

async function main() {
  const profiles = await db.profile.findMany({
    where: { emailDigest: true },
    select: { userId: true },
  });

  let sent = 0;
  for (const p of profiles) {
    const ok = await sendDigestEmail(p.userId);
    if (ok) sent++;
  }
  console.log(`Digest complete: ${sent}/${profiles.length} emails sent.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
