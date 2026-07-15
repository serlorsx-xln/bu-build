import "server-only";

import type { RateLimitResult } from "@/lib/ratelimit";

type PipelineResult = { result: number | null; error?: string };

function upstashConfigured(): boolean {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
  );
}

/** Fixed-window rate limit via Upstash Redis REST API. Returns null when unavailable. */
export async function rateLimitUpstash(
  key: string,
  limit: number,
  windowSeconds: number,
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const bucket = Math.floor(Date.now() / 1000 / windowSeconds);
  const redisKey = `rl:${key}:${bucket}`;

  try {
    const res = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", redisKey],
        ["EXPIRE", redisKey, windowSeconds, "NX"],
        ["TTL", redisKey],
      ]),
      cache: "no-store",
    });

    if (!res.ok) return null;

    const data = (await res.json()) as PipelineResult[];
    const count = data[0]?.result;
    const ttl = data[2]?.result;

    if (typeof count !== "number") return null;

    const resetAt = new Date(
      Date.now() +
        (typeof ttl === "number" && ttl > 0 ? ttl * 1000 : windowSeconds * 1000),
    );

    if (count > limit) {
      return { success: false, remaining: 0, resetAt };
    }

    return {
      success: true,
      remaining: Math.max(0, limit - count),
      resetAt,
    };
  } catch {
    return null;
  }
}

export function isUpstashRateLimitEnabled(): boolean {
  return upstashConfigured();
}
