// Optional standalone realtime worker.
//
// On serverless (e.g. Vercel) long-lived LISTEN connections are unreliable, so
// the SSE route opens its own short-lived listener and the client also polls.
// For a persistent host (Railway/Render/Fly) you can run this worker with
// `pnpm realtime:worker` to keep a durable LISTEN connection and verify the
// pipeline. It logs every event the database emits.

import { Client } from "pg";
import { REALTIME_CHANNEL } from "./events";

// tsx doesn't auto-load .env the way the Prisma CLI does.
try {
  if (!process.env.DATABASE_URL) process.loadEnvFile(".env");
} catch {
  /* .env optional */
}

async function main() {
  const url = process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");

  const client = new Client({ connectionString: url });
  client.on("notification", (msg) => {
    console.log(`[realtime] ${msg.channel}:`, msg.payload);
  });
  client.on("error", (e) => {
    console.error("[realtime] client error", e);
    process.exit(1);
  });

  await client.connect();
  await client.query(`LISTEN ${REALTIME_CHANNEL}`);
  console.log(`[realtime] listening on "${REALTIME_CHANNEL}"…`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
