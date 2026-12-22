import { describe, expect, it } from "vitest";
import { isUploadUrl } from "./upload-url";

describe("isUploadUrl", () => {
  it("accepts app-relative file paths", () => {
    expect(isUploadUrl("/uploads/projects/123.webp")).toBe(true);
    expect(isUploadUrl("/seed/covers/bu-campus.jpg")).toBe(true);
  });

  it("rejects http(s) and external hosts", () => {
    expect(isUploadUrl("http://localhost:3000/uploads/x.jpg")).toBe(false);
    expect(
      isUploadUrl(
        "https://upload.wikimedia.org/wikipedia/commons/a/a4/x.jpg",
      ),
    ).toBe(false);
    expect(isUploadUrl("https://evil.com/x")).toBe(false);
  });

  it("rejects protocol-relative, traversal, and plain text", () => {
    expect(isUploadUrl("//evil.com/x")).toBe(false);
    expect(isUploadUrl("/uploads/../secret")).toBe(false);
    expect(isUploadUrl("not-a-url")).toBe(false);
    expect(isUploadUrl("")).toBe(false);
  });

  it("accepts files under the configured R2 public URL only", () => {
    const r2 = "https://cdn.bubuild.app/";
    expect(isUploadUrl("https://cdn.bubuild.app/projects/1-a.webp", r2)).toBe(true);
    expect(isUploadUrl("https://cdn.bubuild.app/", r2)).toBe(false);
    expect(isUploadUrl("https://cdn.bubuild.app.evil.com/x.webp", r2)).toBe(false);
    expect(isUploadUrl("https://cdn.bubuild.app/../x", r2)).toBe(false);
    expect(isUploadUrl("https://cdn.bubuild.app/x.webp", "")).toBe(false);
  });
});
