import { createWriteStream } from "node:fs";
import { mkdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

/**
 * One-time ingest of Rangsit campus JPEGs into public/seed/covers.
 * After this, files live in git. The app never calls these hosts.
 */
const COVERS = [
  {
    file: "bu-campus.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e5/Bangkok_University_-_panoramio.jpg/1280px-Bangkok_University_-_panoramio.jpg",
  },
  {
    file: "bu-c2.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/0/07/Building_C2_at_Bangkok_University.jpg/1280px-Building_C2_at_Bangkok_University.jpg",
  },
  {
    file: "bu-stadium.jpg",
    url: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Bangkok_University_Stadium.jpg/1280px-Bangkok_University_Stadium.jpg",
  },
];

const destDir = join(process.cwd(), "public", "seed", "covers");
const ua = "BU-Build seed/1.0 (local git assets)";

async function download(url, dest) {
  const res = await fetch(url, { headers: { "user-agent": ua } });
  if (!res.ok || !res.body) {
    throw new Error(`${url} -> ${res.status}`);
  }
  await pipeline(Readable.fromWeb(res.body), createWriteStream(dest));
}

const dir = destDir;
await mkdir(dir, { recursive: true });

for (const item of COVERS) {
  const dest = join(dir, item.file);
  process.stdout.write(`fetch ${item.file}… `);
  await download(item.url, dest);
  const s = await stat(dest);
  if (s.size < 8_000) throw new Error(`${item.file} too small (${s.size})`);
  console.log(`${s.size} bytes`);
}

console.log("Seed cover JPEGs are in public/seed/covers. Commit them, then pnpm db:seed.");
