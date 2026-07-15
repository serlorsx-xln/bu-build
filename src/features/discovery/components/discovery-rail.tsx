import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { UserAvatar } from "@/components/user-avatar";
import { UserDisplayName } from "@/components/user-display-name";
import { getSuggestedPeople } from "../queries";
import type { ProjectCard } from "@/features/projects/types";
import type { CategorySlug } from "@/lib/constants";

export async function DiscoveryRail({
  trending,
  userId,
}: {
  trending: ProjectCard[];
  userId?: string;
}) {
  const people = userId ? await getSuggestedPeople(userId, 4) : [];
  const [t, tcat] = await Promise.all([
    getTranslations("discover"),
    getTranslations("categories"),
  ]);

  return (
    <div className="divide-y divide-border/60">
      <section className="pb-5">
        <h2 className="mb-3 text-sm text-muted-foreground">
          {t("trendingNow")}
        </h2>
        <div className="space-y-3">
          {trending.length === 0 && (
            <p className="text-xs text-muted-foreground">
              {t("nothingTrending")}
            </p>
          )}
          {trending.map((p, i) => (
            <Link
              key={p.id}
              href={`/projects/${p.slug}`}
              className="group flex gap-3"
            >
              <span className="w-4 shrink-0 text-sm tabular-nums text-muted-foreground">
                {i + 1}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium group-hover:text-primary">
                  {p.title}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {t("interestedShort", { count: p._count.interests })}
                  {p.category
                    ? ` · ${tcat(p.category.slug as CategorySlug)}`
                    : ""}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {people.length > 0 && (
        <section className="py-5">
          <h2 className="mb-1 text-sm text-muted-foreground">
            {t("suggestedPeople")}
          </h2>
          <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
            {t("tipBody")}
          </p>
          <div className="space-y-3">
            {people.map((person) => (
              <Link
                key={person.id}
                href={`/u/${person.username}`}
                className="group flex items-center gap-3"
              >
                <UserAvatar
                  name={person.name}
                  src={person.avatarUrl}
                  className="size-8"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium group-hover:text-primary">
                    <UserDisplayName
                      name={person.name}
                      username={person.username}
                      className="truncate"
                    />
                  </p>
                  {person.headline && (
                    <p className="truncate text-xs text-muted-foreground">
                      {person.headline}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
