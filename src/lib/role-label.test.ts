import { describe, expect, it } from "vitest";
import { roleSlug, roleTranslationKey } from "@/lib/role-label";

describe("role-label", () => {
  it("resolves slug keys", () => {
    expect(roleSlug("developer")).toBe("developer");
    expect(roleTranslationKey("developer")).toBe("developer");
  });

  it("maps legacy English labels", () => {
    expect(roleSlug("Developer")).toBe("developer");
    expect(roleSlug("Cofounder")).toBe("cofounder");
  });

  it("returns null for unknown custom roles", () => {
    expect(roleSlug("Blockchain wizard")).toBeNull();
    expect(roleTranslationKey("Blockchain wizard")).toBeNull();
  });
});
