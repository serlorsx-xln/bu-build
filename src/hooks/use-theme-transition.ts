"use client";

import type { MouseEvent } from "react";
import { useCallback } from "react";
import { useTheme } from "next-themes";
import {
  originFromEventTarget,
  readCurrentThemeFromDocument,
  runThemeCircleTransition,
  type ThemeMode,
  type ThemeTransitionOrigin,
} from "@/lib/theme-circle-transition";

function resolveOrigin(
  event?: MouseEvent | ThemeTransitionOrigin | null,
): ThemeTransitionOrigin | null {
  if (!event) return null;
  if ("currentTarget" in event) {
    return originFromEventTarget(event);
  }
  if ("clientX" in event && "clientY" in event) {
    return { clientX: event.clientX, clientY: event.clientY };
  }
  return null;
}

export function useThemeTransition() {
  const { resolvedTheme, setTheme } = useTheme();

  const setThemeWithTransition = useCallback(
    (next: ThemeMode, event?: MouseEvent | ThemeTransitionOrigin | null) => {
      runThemeCircleTransition(next, () => setTheme(next), resolveOrigin(event));
    },
    [setTheme],
  );

  const toggleTheme = useCallback(
    (event?: MouseEvent) => {
      const current = readCurrentThemeFromDocument();
      const next: ThemeMode = current === "light" ? "dark" : "light";
      setThemeWithTransition(next, event);
    },
    [setThemeWithTransition],
  );

  return {
    resolvedTheme,
    setThemeWithTransition,
    toggleTheme,
  };
}
