import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowRight } from "lucide-react";
import { UserAvatar } from "@/components/user-avatar";
import { SectionHeader } from "@/components/page-header";
import { ProjectCover } from "@/features/projects/components/project-cover";
import { RoleLabel } from "@/components/role-label";
import { getOpenPeople, getSuggestedPeople } from "../queries";
import type { ProjectCard } from "@/features/projects/types";
import { roleSlug } from "@/lib/role-label";

export async function DiscoveryRail({
  trending,
  userId,
}: {
  trending: ProjectCard[];
  userId?: string;
}) {
  const people = userId
    ? await getSuggestedPeople(userId, 4)
    : await getOpenPeople({ take: 4 });
  const t = await getTranslations("discover");
  // Role-first rows, a different cut from the feed itself.
  const openRoles = trending
    .map((p) => ({ project: p, roles: p.roles.filter((r) => !r.filled) }))
    .filter((x) => x.roles.length > 0)
    .slice(0, 5);

  return (
    <div className="space-y-8">
      <section>
        <SectionHeader size="sm" title={t("openRolesNow")} />
        {openRoles.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            {t("noOpenRolesRail")}
          </p>
        ) : (
          <ul className="space-y-1">
            {openRoles.map(({ roles, project: p }) => (
              <li key={p.id}>
                <Link
                  href={`/projects/${p.slug}`}
                  className="group -mx-2 flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-foreground/[0.03]"
                >
                  <ProjectCover
                    slug={p.slug}
                    title={p.title}
                    coverImageUrl={p.coverImageUrl}
                    categorySlug={p.category?.slug}
                    layout="thumb"
                    linked={false}
                    className="!size-10 rounded-md"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.8125rem] font-medium leading-snug">
                      {roles.slice(0, 2).map((r, i) => (
                        <span key={r.id}>
                          {i > 0 && ", "}
                          <RoleLabel role={r.role} />
                        </span>
                      ))}
                      {roles.length > 2 && (
                        <span className="font-normal text-muted-foreground">
                          {" "}
                          +{roles.length - 2}
                        </span>
                      )}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {p.title}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {people.length > 0 && (
        <section>
          <SectionHeader
            size="sm"
            title={t("openPeopleTitle")}
            action={
              <Link
                href="/people"
                className="inline-flex items-center gap-1 font-medium transition-colors hover:text-foreground"
              >
                {t("seeAll")} <ArrowRight className="size-3" />
              </Link>
            }
          />
          <ul className="space-y-1">
            {people.map((person) => {
              const roles = person.skills
                .filter((s) => roleSlug(s))
                .slice(0, 2);
              return (
                <li key={person.id}>
                  <Link
                    href={`/u/${person.username}`}
                    className="group -mx-2 flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-foreground/[0.03]"
                  >
                    <UserAvatar
                      name={person.name}
                      src={person.avatarUrl}
                      className="size-10"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.8125rem] font-medium leading-snug">
                        {person.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {roles.length > 0
                          ? roles.map((r, i) => (
                              <span key={r}>
                                {i > 0 && ", "}
                                <RoleLabel role={r} />
                              </span>
                            ))
                          : (person.headline ?? `@${person.username}`)}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="border-t border-border pt-6">
        <p className="text-[0.8125rem] font-semibold">{t("railCtaTitle")}</p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          {t("tipBody")}
        </p>
        <Link
          href={userId ? "/settings" : "/"}
          className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-link underline decoration-border-strong underline-offset-4 hover:decoration-current"
        >
          {userId ? t("railCtaAction") : t("railCtaGuest")}{" "}
          <ArrowRight className="size-3" />
        </Link>
      </section>
    </div>
  );
}
