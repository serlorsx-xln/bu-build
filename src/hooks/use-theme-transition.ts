"use client";

import type { MouseEvent } from "react";
import { useCallback } from "react";
import { useTheme } from "next-themes";
import {
  readCurrentThemeFromDocument,
  runThemeCircleTransition,
  type ThemeMode,
  type ThemeTransitionOrigin,
} from "@/lib/theme-circle-transition";

export function useThemeTransition() {
  const { resolvedTheme, setTheme } = useTheme();

  const setThemeWithTransition = useCallback(
    (next: ThemeMode, event?: MouseEvent | ThemeTransitionOrigin | null) => {
      const origin =
        event && "clientX" in event
          ? { clientX: event.clientX, clientY: event.clientY }
          : (event ?? null);
      runThemeCircleTransition(next, () => setTheme(next), origin);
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
