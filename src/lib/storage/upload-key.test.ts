import { describe, expect, it } from "vitest";
import { uploadKey } from "./index";

describe("uploadKey", () => {
  it("uses a MIME-safe extension instead of the original filename", () => {
    expect(uploadKey("avatars", "image/jpeg")).toMatch(
      /^avatars\/\d+-[a-z0-9]+\.jpg$/,
    );
    expect(uploadKey("media", "image/png")).toMatch(/\.png$/);
    expect(uploadKey("media", "video/mp4")).toMatch(/\.mp4$/);
  });

  it("does not keep a spoofed html extension", () => {
    expect(uploadKey("avatars", "text/html")).toMatch(/\.bin$/);
  });
});
