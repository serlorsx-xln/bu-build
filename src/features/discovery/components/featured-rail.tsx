import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  ProjectCard,
  type FeedProjectItem,
} from "@/features/projects/components/project-card";

export async function FeaturedRail({
  projects,
  viewerUserId,
}: {
  projects: FeedProjectItem[];
  viewerUserId?: string;
}) {
  if (projects.length === 0) return null;
  const t = await getTranslations("discover");

  return (
    <section className="mb-8">
      <h2 className="mb-3 text-sm font-medium text-muted-foreground">
        {t("featuredThisWeek")}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {projects.map((p) => (
          <ProjectCard
            key={p.id}
            project={p}
            variant="grid"
            viewerUserId={viewerUserId}
            viewerInterested={p.viewerInterested}
          />
        ))}
      </div>
    </section>
  );
}

export async function FeaturedRailCompact({
  projects,
}: {
  projects: { id: string; slug: string; title: string }[];
}) {
  if (projects.length === 0) return null;
  const t = await getTranslations("discover");

  return (
    <section className="mb-6 rounded-lg border border-border bg-muted/20 p-4 lg:hidden">
      <h2 className="mb-2 text-sm text-muted-foreground">{t("featuredThisWeek")}</h2>
      <div className="space-y-2">
        {projects.slice(0, 3).map((p) => (
          <Link
            key={p.id}
            href={`/projects/${p.slug}`}
            className="block truncate text-sm font-medium hover:text-primary"
          >
            {p.title}
          </Link>
        ))}
      </div>
    </section>
  );
}
