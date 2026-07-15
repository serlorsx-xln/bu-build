import { describe, expect, it } from "vitest";
import { asStringArray, deepMergeMessages } from "./deep-merge";

describe("deepMergeMessages", () => {
  it("replaces arrays instead of index-merging them into objects", () => {
    const base = {
      onboarding: {
        skillSuggestions: ["React", "Python", "Figma"],
        title: "Welcome",
      },
    };
    const override = {
      onboarding: {
        skillSuggestions: ["React", "ตัดต่อวิดีโอ"],
        title: "ยินดีต้อนรับ",
      },
    };

    const merged = deepMergeMessages(base, override);
    const skills = (merged.onboarding as { skillSuggestions: unknown })
      .skillSuggestions;

    expect(Array.isArray(skills)).toBe(true);
    expect(skills).toEqual(["React", "ตัดต่อวิดีโอ"]);
    expect(
      (merged.onboarding as { title: string }).title,
    ).toBe("ยินดีต้อนรับ");
  });

  it("still deep-merges nested objects", () => {
    const merged = deepMergeMessages(
      { a: { x: "1", y: "2" }, z: "keep" },
      { a: { y: "over" } },
    );
    expect(merged).toEqual({ a: { x: "1", y: "over" }, z: "keep" });
  });
});

describe("asStringArray", () => {
  it("normalizes arrays and array-like objects", () => {
    expect(asStringArray(["a", "b"])).toEqual(["a", "b"]);
    expect(asStringArray({ 0: "a", 1: "b" })).toEqual(["a", "b"]);
    expect(asStringArray(null)).toEqual([]);
  });
});
