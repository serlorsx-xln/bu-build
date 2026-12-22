import { SectionHeader } from "@/components/page-header";
import { getTranslations } from "next-intl/server";
import {
  ProjectMini,
  type FeedProjectItem,
} from "@/features/projects/components/project-card";

/** Luma-style two-column list of compact rows. */
export async function FeaturedRail({
  projects,
  title,
  wide = false,
}: {
  projects: FeedProjectItem[];
  title?: string;
  /** Lay rows out in two columns when the rail spans the full width. */
  wide?: boolean;
}) {
  if (projects.length === 0) return null;
  const t = await getTranslations("discover");

  return (
    <section className={wide ? "min-w-0 md:col-span-2" : "min-w-0"}>
      <SectionHeader title={title ?? t("featuredThisWeek")} />
      <div className={wide ? "grid gap-x-8 gap-y-1 md:grid-cols-2" : "grid gap-y-1"}>
        {projects.slice(0, wide ? 6 : 4).map((p) => (
          <ProjectMini key={p.id} project={p} />
        ))}
      </div>
    </section>
  );
}
