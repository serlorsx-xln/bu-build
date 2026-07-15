import { describe, expect, it } from "vitest";
import { safeInternalPath } from "./safe-redirect";

describe("safeInternalPath", () => {
  it("allows internal paths", () => {
    expect(safeInternalPath("/feed")).toBe("/feed");
    expect(safeInternalPath("/projects/foo")).toBe("/projects/foo");
  });

  it("rejects external and protocol-relative URLs", () => {
    expect(safeInternalPath("https://evil.com")).toBe("/feed");
    expect(safeInternalPath("//evil.com")).toBe("/feed");
    expect(safeInternalPath("javascript:alert(1)")).toBe("/feed");
  });

  it("uses fallback for empty values", () => {
    expect(safeInternalPath(null)).toBe("/feed");
    expect(safeInternalPath("", "/onboarding")).toBe("/onboarding");
  });
});
