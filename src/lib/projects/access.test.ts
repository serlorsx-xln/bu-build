import { describe, expect, it } from "vitest";
import { canViewProject } from "./access";

const baseUser = {
  id: "u1",
  email: "a@bu.ac.th",
  emailVerified: true,
  role: "STUDENT" as const,
  status: "ACTIVE" as const,
  profile: { name: "A", username: "a", avatarUrl: null },
};

const modUser = {
  ...baseUser,
  id: "mod",
  role: "MODERATOR" as const,
};

describe("canViewProject", () => {
  it("allows public published projects for everyone", () => {
    expect(
      canViewProject({ status: "PUBLISHED", authorId: "other" }, null),
    ).toBe(true);
  });

  it("blocks published posts in a private space from guests", () => {
    expect(
      canViewProject(
        {
          status: "PUBLISHED",
          authorId: "other",
          space: { isPrivate: true },
        },
        null,
      ),
    ).toBe(false);
  });

  it("allows private-space published posts for members", () => {
    expect(
      canViewProject(
        {
          status: "PUBLISHED",
          authorId: "other",
          space: { isPrivate: true },
        },
        baseUser,
        { isSpaceMember: true },
      ),
    ).toBe(true);
  });

  it("allows private-space published posts for the author", () => {
    expect(
      canViewProject(
        {
          status: "PUBLISHED",
          authorId: "u1",
          space: { isPrivate: true },
        },
        baseUser,
      ),
    ).toBe(true);
  });

  it("allows private-space published posts for moderators", () => {
    expect(
      canViewProject(
        {
          status: "PUBLISHED",
          authorId: "other",
          space: { isPrivate: true },
        },
        modUser,
      ),
    ).toBe(true);
  });

  it("blocks draft for non-owners", () => {
    expect(
      canViewProject({ status: "DRAFT", authorId: "other" }, baseUser),
    ).toBe(false);
  });

  it("allows draft for author", () => {
    expect(
      canViewProject({ status: "DRAFT", authorId: "u1" }, baseUser),
    ).toBe(true);
  });
});
