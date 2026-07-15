import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/lib/auth/session";
import { FeaturedRail } from "@/features/discovery/components/featured-rail";
import { getFeed, getTrendingProjects, getFeaturedProjects } from "@/features/projects/queries";
import { attachViewerInterest } from "@/features/projects/viewer-interest";
import { FeedFilters } from "@/features/projects/components/feed-filters";
import { FeedList } from "@/features/projects/components/feed-list";
import { BrowseShell } from "@/features/projects/components/browse-shell";
import { DiscoveryRail } from "@/features/discovery/components/discovery-rail";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("feedTitle") };
}

export default async function FeedPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const query = {
    category: sp.category,
    sort: (sp.sort as "trending" | "newest" | "needs-help") ?? "trending",
    tag: sp.tag,
    q: sp.q,
  };

  const [user, trending, featured, t] = await Promise.all([
    getCurrentUser(),
    getTrendingProjects(5),
    !query.category && !query.q ? getFeaturedProjects(4) : Promise.resolve([]),
    getTranslations("feed"),
  ]);
  const initial = await getFeed({ ...query, viewerId: user?.id });
  const featuredWithInterest = await attachViewerInterest(featured, user?.id);

  return (
    <BrowseShell
      title={t("title")}
      subtitle={user ? t("subtitleSignedIn") : t("subtitleGuest")}
      filters={<FeedFilters />}
      aside={<DiscoveryRail trending={trending} userId={user?.id} />}
      beforeFilters={
        featuredWithInterest.length > 0 ? (
          <FeaturedRail
            projects={featuredWithInterest}
            viewerUserId={user?.id}
          />
        ) : undefined
      }
    >
      <FeedList
        query={query}
        initial={initial}
        variant="list"
        viewerUserId={user?.id}
      />
    </BrowseShell>
  );
}
