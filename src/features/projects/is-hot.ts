const WINDOW_MS = 10 * 24 * 60 * 60 * 1000;
const MIN_SAVES = 5;

/** A recent post that several people saved. Kept strict so the label stays rare. */
export function isHot(project: { createdAt: Date | string; _count: { interests: number } }): boolean {
  const age = Date.now() - new Date(project.createdAt).getTime();
  return age <= WINDOW_MS && project._count.interests >= MIN_SAVES;
}
