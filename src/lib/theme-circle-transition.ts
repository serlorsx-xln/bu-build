export type ThemeMode = "light" | "dark";

export type ThemeTransitionOrigin = {
  clientX: number;
  clientY: number;
};

/** Snappy timing with circle reveal keyframes (not cross-fade). */
const TRANSITION_MS = 500;
const REDUCED_MOTION_MS = 320;
const THEME_EASING = "ease-in-out";
const THEME_CLASSES: ThemeMode[] = ["light", "dark"];

let transitionLock = false;

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

export function readCurrentThemeFromDocument(): ThemeMode {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

/** Mirror next-themes class attribute updates synchronously (its setTheme runs in useEffect). */
export function applyThemeToDocument(theme: ThemeMode) {
  const root = document.documentElement;
  root.classList.remove(...THEME_CLASSES);
  root.classList.add(theme);
  root.style.colorScheme = theme;
}

function circleRadius(x: number, y: number) {
  const { innerWidth: w, innerHeight: h } = window;
  const corners = [
    [0, 0],
    [w, 0],
    [0, h],
    [w, h],
  ] as const;
  return (
    Math.ceil(
      Math.max(...corners.map(([cx, cy]) => Math.hypot(cx - x, cy - y))),
    ) + 48
  );
}

function transitionDurationMs() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return REDUCED_MOTION_MS;
  }
  return TRANSITION_MS;
}

function runInstantThemeChange(next: ThemeMode, syncState: () => void) {
  applyThemeToDocument(next);
  syncState();
}

function waitForPaint() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
}

function injectCircleRevealKeyframes(
  x: number,
  y: number,
  radius: number,
  duration: number,
) {
  const styleId = `theme-circle-keyframes-${Date.now()}`;
  const style = document.createElement("style");
  style.id = styleId;
  style.textContent = `
    ::view-transition-new(root) {
      animation: ${styleId} ${duration}ms ${THEME_EASING} forwards !important;
      will-change: clip-path;
    }
    @keyframes ${styleId} {
      from {
        clip-path: circle(0px at ${x}px ${y}px);
        -webkit-clip-path: circle(0px at ${x}px ${y}px);
      }
      to {
        clip-path: circle(${radius}px at ${x}px ${y}px);
        -webkit-clip-path: circle(${radius}px at ${x}px ${y}px);
      }
    }
  `;
  document.head.appendChild(style);
  return style;
}

async function runViewTransitionReveal(
  next: ThemeMode,
  syncState: () => void,
  origin?: ThemeTransitionOrigin | null,
  duration = TRANSITION_MS,
) {
  if (transitionLock) {
    runInstantThemeChange(next, syncState);
    return;
  }
  transitionLock = true;

  const root = document.documentElement;
  const x = origin?.clientX ?? window.innerWidth / 2;
  const y = origin?.clientY ?? window.innerHeight / 2;
  const radius = circleRadius(x, y);
  const keyframesStyle = injectCircleRevealKeyframes(x, y, radius, duration);

  root.style.setProperty("--theme-transition-duration", `${duration}ms`);
  root.classList.add("theme-transition-active");

  const doc = document as DocumentWithViewTransition;

  try {
    await waitForPaint();

    const transition = doc.startViewTransition!(() => {
      applyThemeToDocument(next);
      syncState();
    });

    await transition.finished;
  } catch {
    runInstantThemeChange(next, syncState);
  } finally {
    transitionLock = false;
    root.classList.remove("theme-transition-active");
    root.style.removeProperty("--theme-transition-duration");
    keyframesStyle.remove();
  }
}

/**
 * Circular color reveal — layout stays frozen; new theme colors expand from the origin point.
 */
export function runThemeCircleTransition(
  next: ThemeMode,
  syncState: () => void,
  origin?: ThemeTransitionOrigin | null,
) {
  if (typeof window === "undefined" || typeof document === "undefined") {
    syncState();
    return;
  }

  if (next === readCurrentThemeFromDocument()) {
    syncState();
    return;
  }

  const duration = transitionDurationMs();
  const doc = document as DocumentWithViewTransition;

  if (typeof doc.startViewTransition !== "function") {
    runInstantThemeChange(next, syncState);
    return;
  }

  void runViewTransitionReveal(next, syncState, origin, duration);
}
