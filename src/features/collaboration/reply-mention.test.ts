import { describe, expect, it } from "vitest";
import { normalizeReplyMention } from "./reply-mention";

describe("normalizeReplyMention", () => {
  it("prepends mention when missing", () => {
    expect(normalizeReplyMention("hello", "admin")).toBe("@admin hello");
  });

  it("keeps a single leading mention", () => {
    expect(normalizeReplyMention("@admin hello", "admin")).toBe("@admin hello");
  });

  it("strips a trailing duplicate mention", () => {
    expect(normalizeReplyMention("@admin test@admin", "admin")).toBe(
      "@admin test",
    );
  });

  it("collapses duplicate leading mentions", () => {
    expect(normalizeReplyMention("@admin @admin hello", "admin")).toBe(
      "@admin hello",
    );
  });

  it("returns mention-only when message is empty", () => {
    expect(normalizeReplyMention("@admin ", "admin")).toBe("@admin");
  });
});
