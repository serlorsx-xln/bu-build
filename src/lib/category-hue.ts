/**
 * Poster tone per category. Used for covers of projects without an image
 * and for the category glyph colour. A curated set of saturated, print-like
 * inks rather than pastel tints, so a board without photos still reads as
 * a wall of distinct posters.
 */
type Tone = { l: number; c: number; h: number; fg?: string };

const TONES: Record<string, Tone> = {
  tech: { l: 0.44, c: 0.15, h: 262 },
  startup: { l: 0.6, c: 0.18, h: 38 },
  business: { l: 0.44, c: 0.09, h: 165 },
  design: { l: 0.5, c: 0.16, h: 340 },
  film: { l: 0.34, c: 0.09, h: 285 },
  music: { l: 0.52, c: 0.17, h: 18 },
  food: { l: 0.56, c: 0.11, h: 128 },
  gaming: { l: 0.48, c: 0.1, h: 205 },
  events: { l: 0.8, c: 0.15, h: 78, fg: "oklch(0.24 0.05 60)" },
  research: { l: 0.4, c: 0.06, h: 230 },
  creator: { l: 0.58, c: 0.13, h: 52 },
  other: { l: 0.32, c: 0.01, h: 85 },
};

const FALLBACK: Tone = TONES.other;

export function categoryTone(slug?: string | null): Tone {
  return (slug && TONES[slug]) || FALLBACK;
}

/** CSS custom properties consumed by `.cover-poster`. */
export function posterStyle(slug?: string | null): React.CSSProperties {
  const t = categoryTone(slug);
  return {
    "--poster-l": t.l,
    "--poster-c": t.c,
    "--poster-h": t.h,
    ...(t.fg ? { "--poster-fg": t.fg } : {}),
  } as React.CSSProperties;
}
