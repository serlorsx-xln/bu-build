import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Hash, Search as SearchIcon, Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { searchAll } from "@/features/search/queries";
import { SearchBox } from "@/features/search/components/search-box";
import { ProjectCard } from "@/features/projects/components/project-card";
import { UserAvatar } from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { PageFrame } from "@/components/page-frame";
import { PageHeader, SectionHeader } from "@/components/page-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("searchTitle") };
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const user = await getCurrentUser();
  const results = query
    ? await searchAll(query, user?.id)
    : { projects: [], people: [], tags: [], spaces: [] };

  const totalResults =
    results.projects.length +
    results.people.length +
    results.tags.length +
    results.spaces.length;

  const t = await getTranslations("search");

  return (
    <PageFrame width="medium">
      <PageHeader title={t("title")} className="mb-4 sm:mb-5" />
      <div className="shrink-0">
        <SearchBox />
      </div>

      {!query ? (
        <EmptyState icon={SearchIcon} title={t("placeholder")} />
      ) : totalResults === 0 ? (
        <EmptyState
          icon={SearchIcon}
          title={t("noResults")}
          description={t("noResultsBody")}
        />
      ) : (
        <div className="mt-8 space-y-10">
          {results.projects.length > 0 && (
            <section>
              <SectionHeader title={t("projects")} />
              <div className="flex flex-col">
                {results.projects.map((p) => (
                  <ProjectCard
                    key={p.id}
                    variant="list"
                    project={p}
                    viewerUserId={user?.id}
                    viewerInterested={p.viewerInterested}
                  />
                ))}
              </div>
            </section>
          )}

          {results.people.length > 0 && (
            <section>
              <SectionHeader title={t("people")} />
              <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                {results.people.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/u/${p.username}`}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-foreground/[0.02]"
                    >
                      <UserAvatar name={p.name} src={p.avatarUrl} className="size-10" />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">
                          {p.name}{" "}
                          <span className="font-normal text-muted-foreground">@{p.username}</span>
                        </span>
                        {p.headline && (
                          <span className="block truncate text-xs text-muted-foreground">
                            {p.headline}
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {(results.tags.length > 0 || results.spaces.length > 0) && (
            <section>
              <SectionHeader title={t("tagsAndSpaces")} />
              <div className="flex flex-wrap gap-2">
                {results.spaces.map((s) => (
                  <Link key={s.slug} href={`/spaces/${s.slug}`}>
                    <Badge variant="outline" className="gap-1 px-3 py-1">
                      <Users className="size-3" /> {s.name}
                    </Badge>
                  </Link>
                ))}
                {results.tags.map((t) => (
                  <Link key={t.slug} href={`/discover?tag=${t.slug}`}>
                    <Badge variant="outline" className="gap-1 px-3 py-1">
                      <Hash className="size-3" /> {t.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </PageFrame>
  );
}
