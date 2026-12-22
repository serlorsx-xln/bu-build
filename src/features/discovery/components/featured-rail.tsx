import { SectionHeader } from "@/components/page-header";
import { getTranslations } from "next-intl/server";
import {
  ProjectMini,
  type FeedProjectItem,
} from "@/features/projects/components/project-card";

/** Two-column list of compact rows. */
export async function FeaturedRail({
  projects,
  title,
}: {
  projects: FeedProjectItem[];
  title?: string;
}) {
  if (projects.length === 0) return null;
  const t = await getTranslations("discover");

  return (
    <section className="min-w-0">
      <SectionHeader title={title ?? t("featuredThisWeek")} />
      <div className="grid gap-x-8 gap-y-1 md:grid-cols-2">
        {projects.slice(0, 6).map((p) => (
          <ProjectMini key={p.id} project={p} />
        ))}
      </div>
    </section>
  );
}
