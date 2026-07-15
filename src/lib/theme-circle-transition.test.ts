import { describe, expect, it } from "vitest";
import {
  applyThemeToDocument,
  readCurrentThemeFromDocument,
  runThemeCircleTransition,
} from "@/lib/theme-circle-transition";

describe("theme-circle-transition", () => {
  it("runs update immediately when window is undefined", () => {
    let called = false;
    runThemeCircleTransition("dark", () => {
      called = true;
    });
    expect(called).toBe(true);
  });

  it("defaults current theme to dark without document", () => {
    expect(readCurrentThemeFromDocument()).toBe("dark");
  });

  it("applyThemeToDocument is exported for sync updates", () => {
    expect(typeof applyThemeToDocument).toBe("function");
  });
});
