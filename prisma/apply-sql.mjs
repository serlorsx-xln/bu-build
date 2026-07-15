import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

// Native ESM runner (no tsx) for production migrate entrypoint.
try {
  if (!process.env.DATABASE_URL) process.loadEnvFile(".env");
} catch {
  /* .env optional */
}

const __dirname = dirname(fileURLToPath(import.meta.url));

async function main() {
  const url = process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");

  const sql = readFileSync(join(__dirname, "sql", "setup.sql"), "utf8");
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    await client.query(sql);
    console.log("Applied prisma/sql/setup.sql");
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
