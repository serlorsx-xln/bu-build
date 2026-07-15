import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

vi.mock("@/i18n/server-messages", () => ({
  actionError: vi.fn(async (key: string) => key),
}));

const { findUniqueSpace, findUniqueMember } = vi.hoisted(() => ({
  findUniqueSpace: vi.fn(),
  findUniqueMember: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    space: { findUnique: findUniqueSpace },
    spaceMembership: { findUnique: findUniqueMember },
  },
}));

import {
  assertCanJoinSpace,
  assertSpaceMember,
  getSpaceAccess,
} from "./access";

describe("getSpaceAccess", () => {
  beforeEach(() => {
    findUniqueSpace.mockReset();
    findUniqueMember.mockReset();
  });

  it("allows public spaces without membership", async () => {
    findUniqueSpace.mockResolvedValue({
      id: "s1",
      isPrivate: false,
    });
    const access = await getSpaceAccess("s1");
    expect(access.canView).toBe(true);
    expect(access.isMember).toBe(false);
  });

  it("blocks private spaces for non-members", async () => {
    findUniqueSpace.mockResolvedValue({
      id: "s1",
      isPrivate: true,
    });
    findUniqueMember.mockResolvedValue(null);
    const access = await getSpaceAccess("s1", "u1");
    expect(access.canView).toBe(false);
    expect(access.isMember).toBe(false);
  });

  it("allows private spaces for members", async () => {
    findUniqueSpace.mockResolvedValue({
      id: "s1",
      isPrivate: true,
    });
    findUniqueMember.mockResolvedValue({ spaceId: "s1", userId: "u1" });
    const access = await getSpaceAccess("s1", "u1");
    expect(access.canView).toBe(true);
    expect(access.isMember).toBe(true);
  });
});

describe("assertCanJoinSpace", () => {
  beforeEach(() => {
    findUniqueSpace.mockReset();
  });

  it("rejects joining private spaces", async () => {
    findUniqueSpace.mockResolvedValue({
      id: "s1",
      isPrivate: true,
    });
    await expect(assertCanJoinSpace("s1", "u1")).rejects.toThrow(
      "privateSpaceJoinDenied",
    );
  });
});

describe("assertSpaceMember", () => {
  beforeEach(() => {
    findUniqueMember.mockReset();
  });

  it("requires membership", async () => {
    findUniqueMember.mockResolvedValue(null);
    await expect(assertSpaceMember("s1", "u1")).rejects.toThrow(
      "spaceMembershipRequired",
    );
  });
});
