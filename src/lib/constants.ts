// Categories carry a Lucide icon name (resolved in category-icon.tsx) instead of
// emoji. Per-category accent colors are intentionally gone — the design uses a
// single neutral category treatment so the feed reads calm and scannable.
export const CATEGORIES = [
  { slug: "tech", name: "Tech", icon: "Code" },
  { slug: "startup", name: "Startup", icon: "Rocket" },
  { slug: "business", name: "Business", icon: "TrendingUp" },
  { slug: "design", name: "Design", icon: "PenTool" },
  { slug: "film", name: "Film", icon: "Clapperboard" },
  { slug: "music", name: "Music", icon: "Music" },
  { slug: "food", name: "Food", icon: "UtensilsCrossed" },
  { slug: "gaming", name: "Gaming", icon: "Gamepad2" },
  { slug: "events", name: "Events", icon: "CalendarDays" },
  { slug: "research", name: "Research", icon: "FlaskConical" },
  { slug: "creator", name: "Creator", icon: "Palette" },
  { slug: "other", name: "Other", icon: "Shapes" },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export const CATEGORY_BY_SLUG = Object.fromEntries(
  CATEGORIES.map((c) => [c.slug, c]),
) as Record<CategorySlug, (typeof CATEGORIES)[number]>;

export const ROLE_SLUGS = [
  "developer",
  "designer",
  "marketer",
  "cofounder",
  "actor",
  "editor",
  "tester",
  "teammate",
  "musician",
  "photographer",
  "writer",
  "producer",
  "researcher",
  "mentor",
] as const;

export type RoleSlug = (typeof ROLE_SLUGS)[number];

/** Maps legacy English role labels (seed/demo) to slugs for i18n lookup. */
export const LEGACY_ROLE_TO_SLUG: Record<string, RoleSlug> = {
  Developer: "developer",
  Designer: "designer",
  Marketer: "marketer",
  Cofounder: "cofounder",
  Actor: "actor",
  Editor: "editor",
  Tester: "tester",
  Teammate: "teammate",
  Musician: "musician",
  Photographer: "photographer",
  Writer: "writer",
  Producer: "producer",
  Researcher: "researcher",
  Mentor: "mentor",
};

export const PROJECT_STAGES = [
  { value: "IDEA", label: "Idea" },
  { value: "PLANNING", label: "Planning" },
  { value: "BUILDING", label: "Building" },
  { value: "LAUNCHED", label: "Launched" },
  { value: "SCALING", label: "Scaling" },
  { value: "PAUSED", label: "Paused" },
] as const;

export const COLLAB_TYPES = [
  {
    value: "INTERESTED",
    label: "Interested",
    description: "Follow this project's journey",
  },
  {
    value: "JOIN",
    label: "Join Project",
    description: "Ask to join the team",
  },
  {
    value: "OFFER_HELP",
    label: "Offer Help",
    description: "Offer a specific skill",
  },
  {
    value: "COLLABORATE",
    label: "Collaborate",
    description: "Propose working together",
  },
] as const;

export const SORT_OPTIONS = [
  { value: "trending", label: "Trending" },
  { value: "newest", label: "Newest" },
  { value: "needs-help", label: "Needs help" },
] as const;
