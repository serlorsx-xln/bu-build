import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { UsersRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import { getOpenPeople, getOpenPeopleRoleCounts } from "@/features/discovery/queries";
import { PersonCard } from "@/features/people/components/person-card";
import { PeopleFilters } from "@/features/people/components/people-filters";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { ROLE_SLUGS } from "@/lib/constants";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("people");
  return { title: t("title"), description: t("subtitle") };
}

export default async function PeoplePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const role =
    sp.role && (ROLE_SLUGS as readonly string[]).includes(sp.role) ? sp.role : undefined;
  const user = await getCurrentUser();
  const [people, roleCounts, t] = await Promise.all([
    getOpenPeople({ role, q: sp.q, excludeUserId: user?.id }),
    getOpenPeopleRoleCounts(user?.id),
    getTranslations("people"),
  ]);
  const canMessage = !!user?.profile && user.status === "ACTIVE";
  const ownOpen = user?.profile?.openToCollab;

  return (
    <div className="mx-auto flex w-full max-w-[72rem] flex-1 flex-col">
      <PageHeader
        title={t("title")}
        actions={
          user ? (
            <Button asChild variant="outline">
              <Link href="/settings#collab">
                {ownOpen ? t("editMyCard") : t("listMe")}
              </Link>
            </Button>
          ) : (
            <Button asChild>
              <Link href="/">{t("signInToList")}</Link>
            </Button>
          )
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:gap-10">
        <aside className="min-w-0 lg:sticky lg:top-[calc(var(--app-topbar-height)+2rem)] lg:self-start">
          <PeopleFilters roles={roleCounts} />
        </aside>

        <div className="min-w-0">
          {people.length === 0 ? (
            <EmptyState
              icon={UsersRound}
              title={t("emptyTitle")}
              description={t("emptyBody")}
              action={
                role || sp.q ? (
                  <Button asChild variant="outline" size="sm">
                    <Link href="/people">{t("clearFilters")}</Link>
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <>
              <p className="mb-3 text-[0.8125rem] text-muted-foreground">
                {t("count", { count: people.length })}
              </p>
              <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                {people.map((person) => (
                  <li key={person.id}>
                    <PersonCard person={person} canMessage={canMessage} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
