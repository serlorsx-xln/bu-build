import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Plus } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { getFeed, getTrendingProjects } from "@/features/projects/queries";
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

  const user = await getCurrentUser();
  const [trending, t, nav] = await Promise.all([
    getTrendingProjects(8, user?.id),
    getTranslations("feed"),
    getTranslations("nav"),
  ]);
  const initial = await getFeed({ ...query, viewerId: user?.id });

  return (
    <BrowseShell
      title={t("greeting")}
      subtitle={user ? undefined : t("subtitleGuest")}
      actions={
        user ? (
          <Button asChild variant="outline" className="hidden sm:inline-flex lg:hidden">
            <Link href="/new">
              <Plus /> {nav("newProject")}
            </Link>
          </Button>
        ) : undefined
      }
      filters={<FeedFilters />}
      aside={<DiscoveryRail trending={trending} userId={user?.id} />}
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
