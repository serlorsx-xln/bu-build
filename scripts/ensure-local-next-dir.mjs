import {
  existsSync,
  lstatSync,
  mkdirSync,
  readlinkSync,
  rmSync,
  symlinkSync,
  unlinkSync,
} from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

/**
 * External volumes store AppleDouble `._*` next to every file. Next.js
 * cache readdir()s and can pick those sidecars (broken images, failed
 * font downloads, abort retries). Keep compiled output in the project
 * and relocate the whole cache onto the internal disk.
 */
const cwd = process.cwd();
if (!cwd.startsWith("/Volumes/")) process.exit(0);

const nextDir = join(cwd, ".next");
const cacheLink = join(nextDir, "cache");
const cacheTarget = join(homedir(), "Library", "Caches", "bu-build-next", "cache");

mkdirSync(cacheTarget, { recursive: true });

if (existsSync(nextDir) && lstatSync(nextDir).isSymbolicLink()) {
  unlinkSync(nextDir);
}

mkdirSync(nextDir, { recursive: true });

function isCorrectLink(path, target) {
  try {
    return lstatSync(path).isSymbolicLink() && readlinkSync(path) === target;
  } catch {
    return false;
  }
}

if (isCorrectLink(cacheLink, cacheTarget)) process.exit(0);
if (existsSync(cacheLink)) rmSync(cacheLink, { recursive: true, force: true });
symlinkSync(cacheTarget, cacheLink);
