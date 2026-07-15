/** Allow only same-origin relative paths (blocks open redirects). */
export function safeInternalPath(
  next: string | null | undefined,
  fallback = "/feed",
): string {
  if (!next) return fallback;
  const trimmed = next.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback;
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)) return fallback;
  return trimmed;
}
