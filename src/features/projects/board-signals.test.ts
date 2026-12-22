import { afterEach, describe, expect, it, vi } from "vitest";
import { boardStampsFor } from "./board-signals";

describe("boardStampsFor", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("marks a fresh project as just posted only", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-22T12:00:00Z"));
    expect(
      boardStampsFor({
        createdAt: "2026-08-21T18:00:00Z",
        viewCount: 1,
        roles: [{ filled: false }],
        _count: { interests: 0 },
      }),
    ).toEqual(["justPosted"]);
  });

  it("marks a busy recent project as trending", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-22T12:00:00Z"));
    expect(
      boardStampsFor({
        createdAt: "2026-08-16T12:00:00Z",
        viewCount: 4,
        roles: [{ filled: true }],
        _count: { interests: 5 },
      }),
    ).toEqual(["trending"]);
  });

  it("prefers just posted over trending when both qualify", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-22T12:00:00Z"));
    expect(
      boardStampsFor({
        createdAt: "2026-08-21T18:00:00Z",
        viewCount: 30,
        roles: [{ filled: false }],
        _count: { interests: 8 },
      }),
    ).toEqual(["justPosted"]);
  });
});
