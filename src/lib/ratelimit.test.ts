import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { rateLimitUpstash, isUpstashRateLimitEnabled } = await import(
  "./ratelimit-upstash"
);

describe("rateLimitUpstash", () => {
  beforeEach(() => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://redis.example.com");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "test-token");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("returns null when Upstash is not configured", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    const result = await rateLimitUpstash("test:key", 5, 60);
    expect(result).toBeNull();
  });

  it("allows requests under the limit", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify([{ result: 1 }, { result: 1 }, { result: 59 }]), {
        status: 200,
      }),
    );

    const result = await rateLimitUpstash("otp:ip:1.2.3.4", 8, 60);
    expect(result).toEqual(
      expect.objectContaining({ success: true, remaining: 7 }),
    );
  });

  it("blocks requests over the limit", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      new Response(JSON.stringify([{ result: 9 }, { result: 1 }, { result: 30 }]), {
        status: 200,
      }),
    );

    const result = await rateLimitUpstash("otp:ip:1.2.3.4", 8, 60);
    expect(result).toEqual(
      expect.objectContaining({ success: false, remaining: 0 }),
    );
  });

  it("falls back when fetch fails", async () => {
    vi.spyOn(global, "fetch").mockRejectedValue(new Error("network"));
    const result = await rateLimitUpstash("test", 5, 60);
    expect(result).toBeNull();
  });

  it("detects Upstash configuration", () => {
    expect(isUpstashRateLimitEnabled()).toBe(true);
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    expect(isUpstashRateLimitEnabled()).toBe(false);
  });
});
