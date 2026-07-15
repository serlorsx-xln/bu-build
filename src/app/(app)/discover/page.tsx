import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/auth/session";
import { DiscoveryRail } from "@/features/discovery/components/discovery-rail";
import {
  FeaturedRail,
  FeaturedRailCompact,
} from "@/features/discovery/components/featured-rail";
import { getFeed, getCategoryCounts, getFeaturedProjects, getTrendingProjects } from "@/features/projects/queries";
import { attachViewerInterest } from "@/features/projects/viewer-interest";
import { getSuggestedProjects } from "@/features/discovery/queries";
import { db } from "@/lib/db";
import { FeedFilters } from "@/features/projects/components/feed-filters";
import { FeedList } from "@/features/projects/components/feed-list";
import { BrowseShell } from "@/features/projects/components/browse-shell";
import { ProjectCard } from "@/features/projects/components/project-card";
import { CATEGORIES } from "@/lib/constants";
import { CategoryIcon } from "@/components/category-icon";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return {
    title: t("discoverTitle"),
    description: t("discoverDescription"),
  };
}

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const query = {
    category: sp.category,
    sort: (sp.sort as "trending" | "newest" | "needs-help") ?? "newest",
    tag: sp.tag,
    q: sp.q,
  };

  const [user, counts, categories, trending, featured] = await Promise.all([
    getCurrentUser(),
    getCategoryCounts(),
    db.category.findMany({ orderBy: { sort: "asc" } }),
    getTrendingProjects(5),
    !query.category && !query.q ? getFeaturedProjects(4) : Promise.resolve([]),
  ]);
  const initial = await getFeed({ ...query, viewerId: user?.id });
  const featuredWithInterest = await attachViewerInterest(featured, user?.id);

  const suggestedRaw =
    user && !query.category && !query.q
      ? await getSuggestedProjects(user.id, 2)
      : [];
  const suggested = await attachViewerInterest(suggestedRaw, user?.id);

  const t = await getTranslations("discover");
  const tcat = await getTranslations("categories");
  const showCategoryTiles = !query.category && !query.q;

  const beforeFilters = (
    <>
      {featuredWithInterest.length > 0 && (
        <>
          <div className="hidden lg:block">
            <FeaturedRail
              projects={featuredWithInterest}
              viewerUserId={user?.id}
            />
          </div>
          <FeaturedRailCompact projects={featuredWithInterest} />
        </>
      )}
      {showCategoryTiles && (
        <div className="mb-8">
          <h2 className="mb-3 text-sm text-muted-foreground">
            {t("byCategory")}
          </h2>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {CATEGORIES.map((c) => {
              const cat = categories.find((x) => x.slug === c.slug);
              const count = cat ? (counts.get(cat.id) ?? 0) : 0;
              return (
                <Link
                  key={c.slug}
                  href={`/discover?category=${c.slug}`}
                  className="group flex flex-col items-start gap-1.5 rounded-lg px-3 py-3 transition-colors hover:bg-accent/40"
                >
                  <CategoryIcon
                    slug={c.slug}
                    className="size-4 text-muted-foreground transition-colors group-hover:text-foreground"
                  />
                  <span className="text-sm font-medium">{tcat(c.slug)}</span>
                  <span className="text-xs text-muted-foreground">
                    {t("projectCount", { count })}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {suggested.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-3 text-sm text-muted-foreground">
            {t("suggestedForYou")}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {suggested.map((p) => (
              <ProjectCard
                key={p.id}
                project={p}
                variant="grid"
                viewerUserId={user?.id}
                viewerInterested={p.viewerInterested}
              />
            ))}
          </div>
        </div>
      )}
    </>
  );

  return (
    <BrowseShell
      title={t("title")}
      subtitle={t("subtitle")}
      beforeFilters={beforeFilters}
      filters={<FeedFilters defaultSort="newest" />}
      aside={<DiscoveryRail trending={trending} userId={user?.id} />}
    >
      <FeedList
        query={query}
        initial={initial}
        variant="grid"
        viewerUserId={user?.id}
      />
    </BrowseShell>
  );
}
