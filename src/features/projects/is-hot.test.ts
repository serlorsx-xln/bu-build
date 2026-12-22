import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isHot } from "./is-hot";

const post = (createdAt: string, interests: number) => ({ createdAt, _count: { interests } });

describe("isHot", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-22T12:00:00Z"));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("marks a recent post that several people saved", () => {
    expect(isHot(post("2026-08-16T12:00:00Z", 5))).toBe(true);
  });

  it("ignores posts with few saves", () => {
    expect(isHot(post("2026-08-21T12:00:00Z", 4))).toBe(false);
  });

  it("ignores older posts however popular they were", () => {
    expect(isHot(post("2026-08-01T12:00:00Z", 40))).toBe(false);
  });
});
