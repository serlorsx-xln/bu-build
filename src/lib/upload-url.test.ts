import { describe, expect, it } from "vitest";
import { isUploadUrl } from "./upload-url";

describe("isUploadUrl", () => {
  it("accepts allowed-host https URLs", () => {
    expect(isUploadUrl("http://localhost:3000/uploads/x.jpg")).toBe(true);
  });

  it("accepts app-relative upload paths", () => {
    expect(isUploadUrl("/uploads/projects/123.webp")).toBe(true);
    expect(isUploadUrl("/seed/covers/studybuddy.svg")).toBe(true);
  });

  it("rejects arbitrary external hosts", () => {
    expect(isUploadUrl("https://evil.com/x")).toBe(false);
  });

  it("rejects protocol-relative and plain text", () => {
    expect(isUploadUrl("//evil.com/x")).toBe(false);
    expect(isUploadUrl("not-a-url")).toBe(false);
    expect(isUploadUrl("")).toBe(false);
  });
});
