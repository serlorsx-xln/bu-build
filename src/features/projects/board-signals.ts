export type BoardStampKind = "justPosted" | "trending";

const DAY_MS = 1000 * 60 * 60 * 24;

export function boardStampsFor(
  project: {
    createdAt: Date | string;
    viewCount: number;
    roles: { filled: boolean }[];
    _count: { interests: number };
  },
  max = 1,
): BoardStampKind[] {
  const created = new Date(project.createdAt).getTime();
  const ageMs = Date.now() - created;
  const ageDays = ageMs / DAY_MS;
  const stamps: BoardStampKind[] = [];

  if (ageMs < 2 * DAY_MS) stamps.push("justPosted");
  else if (
    ageDays <= 14 &&
    (project._count.interests >= 3 || project.viewCount >= 20)
  ) {
    stamps.push("trending");
  }

  return stamps.slice(0, max);
}
