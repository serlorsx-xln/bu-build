import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/auth/session";
import { FeaturedRail } from "@/features/discovery/components/featured-rail";
import { getFeed, getFeaturedProjects } from "@/features/projects/queries";
import { attachViewerInterest } from "@/features/projects/viewer-interest";
import { getSuggestedProjects } from "@/features/discovery/queries";
import { FeedFilters } from "@/features/projects/components/feed-filters";
import { FeedList } from "@/features/projects/components/feed-list";
import { BrowseShell } from "@/features/projects/components/browse-shell";
import { type CategorySlug } from "@/lib/constants";
import { SectionHeader } from "@/components/page-header";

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

  const user = await getCurrentUser();
  const browsing = !query.category && !query.q;
  const [featured, suggestedRaw] = await Promise.all([
    browsing ? getFeaturedProjects(4, user?.id) : Promise.resolve([]),
    user && browsing ? getSuggestedProjects(user.id, 4) : Promise.resolve([]),
  ]);
  const initial = await getFeed({ ...query, viewerId: user?.id });
  // One strip of picks: staff features first, then personal suggestions.
  const seen = new Set<string>();
  const picks = await attachViewerInterest(
    [...featured, ...suggestedRaw]
      .filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)))
      .slice(0, 4),
    user?.id,
  );

  const t = await getTranslations("discover");
  const tcat = await getTranslations("categories");

  const beforeFilters = (
    <>
      {picks.length >= 2 && (
        <div className="mb-10 border-b border-border pb-10">
          <FeaturedRail projects={picks} wide title={user ? t("suggestedForYou") : undefined} />
        </div>
      )}

      <SectionHeader
        title={
          query.category && tcat.has(query.category as CategorySlug)
            ? tcat(query.category as CategorySlug)
            : t("allProjects")
        }
        className="mb-3"
      />
    </>
  );

  return (
    <BrowseShell
      title={t("title")}
      beforeFilters={beforeFilters}
      filters={<FeedFilters defaultSort="newest" />}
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
