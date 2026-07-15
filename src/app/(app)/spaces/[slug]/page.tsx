import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { formatUserLabel } from "@/lib/user-label";
import { getTranslations } from "next-intl/server";
import { FolderOpen, Users } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getSpaceBySlug,
  getMembership,
} from "@/features/spaces/queries";
import { getFeed } from "@/features/projects/queries";
import { FeedList } from "@/features/projects/components/feed-list";
import { JoinButton } from "@/features/spaces/components/join-button";
import { UserAvatar } from "@/components/user-avatar";
import { PageBanner } from "@/components/page-banner";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [space, t] = await Promise.all([
    getSpaceBySlug(slug, (await getCurrentUser())?.id),
    getTranslations("metadata"),
  ]);
  if (!space) return { title: t("spaceNotFound") };
  return { title: space.name, description: space.description ?? undefined };
}

export default async function SpacePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await getCurrentUser();
  const space = await getSpaceBySlug(slug, user?.id);
  if (!space) notFound();

  const membership = user ? await getMembership(space.id, user.id) : null;
  const initial = await getFeed({
    spaceId: space.id,
    sort: "newest",
    viewerId: user?.id,
  });
  const t = await getTranslations("spaces");
  const common = await getTranslations("common");

  return (
    <div className="mx-auto max-w-4xl isolate">
      <PageBanner src={space.bannerUrl} />

      <div className="relative z-10 px-1 sm:px-4">
        <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-end gap-4">
            <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border-4 border-background bg-background shadow-soft">
              {space.iconUrl ? (
                <Image
                  src={space.iconUrl}
                  alt=""
                  width={80}
                  height={80}
                  className="size-full object-cover"
                />
              ) : (
                <Users className="size-7 text-muted-foreground" />
              )}
            </div>
            <div className="pb-1">
              <h1 className="text-2xl font-bold tracking-tight">
                {space.name}
              </h1>
              <p className="text-sm text-muted-foreground">
                {t("members", { count: space._count.memberships })}
              </p>
            </div>
          </div>
          {user ? (
            <JoinButton
              spaceId={space.id}
              initialJoined={!!membership}
              isOwner={membership?.role === "OWNER"}
            />
          ) : (
            <Button asChild>
              <Link href="/">{t("join")}</Link>
            </Button>
          )}
        </div>

        {space.description && (
          <p className="mt-4 max-w-2xl text-sm text-muted-foreground">
            {space.description}
          </p>
        )}

        {/* Members */}
        {space.memberships.length > 0 && (
          <div className="mt-5 flex items-center gap-2">
            <div className="flex -space-x-2">
              {space.memberships.slice(0, 8).map((m) => {
                const profile = m.user.profile;
                const memberLabel = profile
                  ? formatUserLabel(profile.name, profile.username)
                  : undefined;
                return (
                <Link
                  key={m.id}
                  href={`/u/${profile?.username}`}
                  aria-label={memberLabel}
                >
                  <UserAvatar
                    name={profile?.name ?? "?"}
                    src={profile?.avatarUrl}
                    label={memberLabel}
                    className="size-8 border-2 border-background"
                  />
                </Link>
              );})}
            </div>
            {space._count.memberships > 8 && (
              <span className="text-xs text-muted-foreground">
                {t("membersMore", { count: space._count.memberships - 8 })}
              </span>
            )}
          </div>
        )}

        <div className="mt-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm text-muted-foreground">
              {t("projectsSection")}
            </h2>
            {membership && (
              <Button asChild size="sm" variant="outline">
                <Link href="/new">{common("post")}</Link>
              </Button>
            )}
          </div>

          {initial.items.length === 0 ? (
            <EmptyState
              icon={FolderOpen}
              title={t("empty")}
              description={t("emptyBody")}
            />
          ) : (
            <FeedList
              query={{ spaceId: space.id, sort: "newest" }}
              initial={initial}
              viewerUserId={user?.id}
            />
          )}
        </div>
      </div>
    </div>
  );
}
