import { createWriteStream } from "node:fs";
import { mkdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

/**
 * One-time ingest of demo photos into public/seed/covers: the Rangsit campus from
 * Wikimedia Commons, the rest CC0 photos found through Openverse.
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
  {
    file: "night-market.jpg",
    url: "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvZmw1MDE5MTAxMjI5MS1pbWFnZS1reWNpb2UxdS5qcGc.jpg",
  },
  {
    file: "matcha.jpg",
    url: "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9zdGF0aWMvaW1hZ2Uvd2Vic2l0ZS8yMDIyLTA0L2xyL2ZyYmV2ZXJhZ2VfaW5fbW9ybmluZ19kb184LWltYWdlLWt5YmM1MnJoLmpwZw.jpg",
  },
  {
    file: "guitar.jpg",
    url: "https://cdn.stocksnap.io/img-thumbs/960w/X61WN91SJ7.jpg",
  },
  {
    file: "film-kit.jpg",
    url: "https://images.rawpixel.com/editor_1024/cHJpdmF0ZS9sci9pbWFnZXMvd2Vic2l0ZS8yMDIyLTEyL2ZsNTE4NTQ3MDgyMTAtaW1hZ2UuanBn.jpg",
  },
  {
    file: "electronics.jpg",
    url: "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHg5MDgyMDUtaW1hZ2Uta3d5bzVvd2cuanBn.jpg",
  },
  {
    file: "stage-mic.jpg",
    url: "https://cdn.stocksnap.io/img-thumbs/960w/8KQC04JDT0.jpg",
  },
  {
    file: "coding.jpg",
    url: "https://cdn.stocksnap.io/img-thumbs/960w/PBTF1NEBCG.jpg",
  },
  {
    file: "sewing.jpg",
    url: "https://images.rawpixel.com/editor_1024/czNmcy1wcml2YXRlL3Jhd3BpeGVsX2ltYWdlcy93ZWJzaXRlX2NvbnRlbnQvbHIvcHg3NTkyNjMtaW1hZ2Uta3d2eGdlYnQuanBn.jpg",
  },
  {
    file: "vinyl.jpg",
    url: "https://cdn.stocksnap.io/img-thumbs/960w/0NOS06CDVI.jpg",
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
