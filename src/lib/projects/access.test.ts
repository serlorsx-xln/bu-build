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

describe("canViewProject", () => {
  it("allows published projects for everyone", () => {
    expect(
      canViewProject({ status: "PUBLISHED", authorId: "other" }, null),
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
