import { describe, expect, it, vi, beforeEach } from "vitest";

const mockFindUnique = vi.fn();
const mockFindUsersForProject = vi.fn();
const mockCreateNotification = vi.fn();
const mockRateLimit = vi.fn();

vi.mock("@/lib/db", () => ({
  db: {
    project: { findUnique: (...args: unknown[]) => mockFindUnique(...args) },
  },
}));

vi.mock("./matching", () => ({
  findUsersForProject: (...args: unknown[]) => mockFindUsersForProject(...args),
}));

vi.mock("@/features/notifications/service", () => ({
  createNotification: (...args: unknown[]) => mockCreateNotification(...args),
}));

vi.mock("@/lib/ratelimit", () => ({
  rateLimit: (...args: unknown[]) => mockRateLimit(...args),
}));

import { notifyProjectMatches } from "./notify-matches";

const baseProject = {
  id: "p1",
  slug: "test-project",
  title: "Test Project",
  authorId: "author1",
  author: { profile: { name: "Alice" } },
  roles: [{ role: "developer", filled: false }],
};

describe("notifyProjectMatches", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockRateLimit.mockResolvedValue({ success: true });
    mockCreateNotification.mockResolvedValue(undefined);
  });

  it("notifies matched users with PROJECT_MATCH", async () => {
    mockFindUnique.mockResolvedValue(baseProject);
    mockFindUsersForProject.mockResolvedValue([
      { userId: "u1", score: 10 },
      { userId: "u2", score: 8 },
    ]);

    const count = await notifyProjectMatches("p1");

    expect(count).toBe(2);
    expect(mockCreateNotification).toHaveBeenCalledTimes(2);
    expect(mockCreateNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        recipientId: "u1",
        type: "PROJECT_MATCH",
        data: expect.objectContaining({ i18nKey: "sharedProjectMatch" }),
      }),
    );
  });

  it("skips candidates when rate limited", async () => {
    mockFindUnique.mockResolvedValue(baseProject);
    mockFindUsersForProject.mockResolvedValue([
      { userId: "u1", score: 10 },
      { userId: "u2", score: 8 },
    ]);
    mockRateLimit
      .mockResolvedValueOnce({ success: false })
      .mockResolvedValueOnce({ success: true });

    const count = await notifyProjectMatches("p1");

    expect(count).toBe(1);
    expect(mockCreateNotification).toHaveBeenCalledTimes(1);
    expect(mockCreateNotification).toHaveBeenCalledWith(
      expect.objectContaining({ recipientId: "u2" }),
    );
  });

  it("uses projectMatchNoRoles when no open roles", async () => {
    mockFindUnique.mockResolvedValue({
      ...baseProject,
      roles: [],
    });
    mockFindUsersForProject.mockResolvedValue([{ userId: "u1", score: 5 }]);

    const count = await notifyProjectMatches("p1");

    expect(count).toBe(1);
    expect(mockCreateNotification).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ i18nKey: "sharedProjectMatchNoRoles" }),
      }),
    );
  });
});
