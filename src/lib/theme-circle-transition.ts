export type ThemeMode = "light" | "dark";

export type ThemeTransitionOrigin = {
  clientX: number;
  clientY: number;
};

/** Keep short - View Transitions already cost a full-page snapshot. */
const TRANSITION_MS = 420;
const REDUCED_MOTION_MS = 220;
const THEME_EASING = "cubic-bezier(0.22, 1, 0.36, 1)";
const THEME_CLASSES: ThemeMode[] = ["light", "dark"];

let transitionLock = false;

type ViewTransition = {
  ready: Promise<void>;
  finished: Promise<void>;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => ViewTransition;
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

/**
 * Prefer the control's center so the reveal is anchored to the toggle,
 * not a slight offset from the click point (or viewport center if coords race).
 */
export function originFromEventTarget(
  event: { currentTarget?: EventTarget | null; clientX?: number; clientY?: number },
): ThemeTransitionOrigin | null {
  const el = event.currentTarget;
  if (
    el &&
    typeof el === "object" &&
    "getBoundingClientRect" in el &&
    typeof (el as Element).getBoundingClientRect === "function"
  ) {
    const rect = (el as Element).getBoundingClientRect();
    return {
      clientX: rect.left + rect.width / 2,
      clientY: rect.top + rect.height / 2,
    };
  }
  if (
    typeof event.clientX === "number" &&
    typeof event.clientY === "number" &&
    Number.isFinite(event.clientX) &&
    Number.isFinite(event.clientY)
  ) {
    return { clientX: event.clientX, clientY: event.clientY };
  }
  return null;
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

  root.style.setProperty("--theme-transition-duration", `${duration}ms`);
  root.classList.add("theme-transition-active");

  const doc = document as DocumentWithViewTransition;

  try {
    const transition = doc.startViewTransition!(() => {
      applyThemeToDocument(next);
      syncState();
    });

    // Animate after VT snapshots exist - CSS injected earlier often resolves
    // clip-path against the wrong box (looks like it expands from the center).
    await transition.ready;
    const newRoot = document.documentElement;
    newRoot.animate(
      [
        { clipPath: `circle(0px at ${x}px ${y}px)` },
        { clipPath: `circle(${radius}px at ${x}px ${y}px)` },
      ],
      {
        duration,
        easing: THEME_EASING,
        fill: "forwards",
        pseudoElement: "::view-transition-new(root)",
      },
    );

    await transition.finished;
  } catch {
    runInstantThemeChange(next, syncState);
  } finally {
    transitionLock = false;
    root.classList.remove("theme-transition-active");
    root.style.removeProperty("--theme-transition-duration");
  }
}

/**
 * Circular color reveal - layout stays frozen; new theme colors expand from the origin point.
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
