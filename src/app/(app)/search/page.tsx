import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { Hash, Search as SearchIcon, Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { searchAll } from "@/features/search/queries";
import { SearchBox } from "@/features/search/components/search-box";
import { ProjectCard } from "@/features/projects/components/project-card";
import { UserAvatar } from "@/components/user-avatar";
import { UserDisplayName } from "@/components/user-display-name";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";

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
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-4 text-title">{t("title")}</h1>
      <SearchBox />

      {!query ? (
        <div className="mt-8">
          <EmptyState icon={SearchIcon} title={t("placeholder")} />
        </div>
      ) : totalResults === 0 ? (
        <div className="mt-8">
          <EmptyState
            icon={SearchIcon}
            title={t("noResults")}
            description={t("noResultsBody")}
          />
        </div>
      ) : (
        <div className="mt-8 space-y-10">
          {results.people.length > 0 && (
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
                <Users className="size-3.5" /> {t("people")}
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {results.people.map((p) => (
                  <Link
                    key={p.id}
                    href={`/u/${p.username}`}
                    className="flex items-center gap-3 rounded-md px-2 py-2 transition-colors hover:bg-accent/40"
                  >
                    <UserAvatar
                      name={p.name}
                      src={p.avatarUrl}
                      className="size-10"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        <UserDisplayName
                          name={p.name}
                          username={p.username}
                          className="truncate"
                        />
                      </p>
                      {p.headline && (
                        <p className="truncate text-xs text-muted-foreground">
                          {p.headline}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(results.tags.length > 0 || results.spaces.length > 0) && (
            <section className="flex flex-wrap gap-2">
              {results.spaces.map((s) => (
                <Link key={s.slug} href={`/spaces/${s.slug}`}>
                  <Badge variant="outline" className="gap-1 px-3 py-1">
                    <Users className="size-3" /> {s.name}
                  </Badge>
                </Link>
              ))}
              {results.tags.map((t) => (
                <Link key={t.slug} href={`/discover?tag=${t.slug}`}>
                  <Badge variant="secondary" className="gap-1 px-3 py-1">
                    <Hash className="size-3" /> {t.name}
                  </Badge>
                </Link>
              ))}
            </section>
          )}

          {results.projects.length > 0 && (
            <section>
              <h2 className="mb-3 text-sm text-muted-foreground">{t("projects")}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {results.projects.map((p) => (
                  <ProjectCard
                    key={p.id}
                    project={p}
                    viewerUserId={user?.id}
                    viewerInterested={p.viewerInterested}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
