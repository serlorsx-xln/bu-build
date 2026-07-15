import { describe, expect, it } from "vitest";
import {
  applyThemeToDocument,
  originFromEventTarget,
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

  it("originFromEventTarget prefers element center", () => {
    const el = {
      getBoundingClientRect: () => ({
        left: 100,
        top: 50,
        width: 40,
        height: 20,
      }),
    };
    expect(
      originFromEventTarget({
        currentTarget: el as unknown as Element,
        clientX: 999,
        clientY: 999,
      }),
    ).toEqual({ clientX: 120, clientY: 60 });
  });
});
