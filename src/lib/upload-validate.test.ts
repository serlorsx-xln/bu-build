import { describe, expect, it } from "vitest";
import { validateUploadMagic } from "@/lib/upload-validate";

describe("validateUploadMagic", () => {
  it("accepts PNG magic bytes", () => {
    const buf = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(validateUploadMagic(buf, "image/png")).toBe(true);
  });

  it("rejects mismatched MIME", () => {
    const buf = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
    expect(validateUploadMagic(buf, "image/png")).toBe(false);
  });
});
