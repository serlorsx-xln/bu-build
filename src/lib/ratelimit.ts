import "server-only";
import { db } from "@/lib/db";
import { rateLimitUpstash } from "@/lib/ratelimit-upstash";

export interface RateLimitResult {
  success: boolean;
  remaining: number;
  resetAt: Date;
}

async function rateLimitPostgres(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const now = new Date();
  const newReset = new Date(now.getTime() + windowSeconds * 1000);

  const existing = await db.rateLimit.findUnique({ where: { key } });

  if (!existing || existing.resetAt <= now) {
    await db.rateLimit.upsert({
      where: { key },
      update: { count: 1, resetAt: newReset },
      create: { key, count: 1, resetAt: newReset },
    });
    return { success: true, remaining: limit - 1, resetAt: newReset };
  }

  if (existing.count >= limit) {
    return { success: false, remaining: 0, resetAt: existing.resetAt };
  }

  const updated = await db.rateLimit.update({
    where: { key },
    data: { count: { increment: 1 } },
  });
  return {
    success: true,
    remaining: Math.max(0, limit - updated.count),
    resetAt: existing.resetAt,
  };
}

/** Rate limit with optional Upstash Redis; falls back to Postgres when Redis is unavailable. */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult> {
  const upstash = await rateLimitUpstash(key, limit, windowSeconds);
  if (upstash) return upstash;
  return rateLimitPostgres(key, limit, windowSeconds);
}
