import { notFound } from "next/navigation";
import Link from "next/link";
import { AppImage } from "@/components/app-image";
import type { Metadata } from "next";
import { formatUserLabel } from "@/lib/user-label";
import { getTranslations } from "next-intl/server";
import { FolderOpen } from "lucide-react";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getSpaceBySlug,
  getMembership,
} from "@/features/spaces/queries";
import { getFeed } from "@/features/projects/queries";
import { FeedList } from "@/features/projects/components/feed-list";
import { JoinButton } from "@/features/spaces/components/join-button";
import { InviteMemberForm } from "@/features/spaces/components/invite-member-form";
import { ReportDialog } from "@/features/moderation/components/report-dialog";
import { UserAvatar } from "@/components/user-avatar";
import { PageBanner } from "@/components/page-banner";
import { hueFor } from "@/components/user-avatar";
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
    <div className="mx-auto flex w-full max-w-[72rem] flex-1 flex-col">
      <PageBanner src={space.bannerUrl} hue={hueFor(space.name)} heightClass="h-28 sm:h-40" />

      <div className="flex min-h-0 flex-1 flex-col pt-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <div
              className="cover-poster flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl sm:size-14"
              style={{ "--poster-c": 0.1, "--poster-h": hueFor(space.name) } as React.CSSProperties}
            >
              {space.iconUrl ? (
                <AppImage
                  src={space.iconUrl}
                  alt=""
                  width={80}
                  height={80}
                  className="size-full object-cover"
                />
              ) : (
                <span className="text-xl font-semibold sm:text-2xl">
                  {space.name.trim().charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h1 className="break-words text-[1.5rem] font-semibold leading-tight tracking-[-0.022em]">
                {space.name}
              </h1>
              <p className="text-sm text-muted-foreground">
                {t("members", { count: space._count.memberships })}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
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
            {user && <ReportDialog targetType="SPACE" targetId={space.id} />}
          </div>
        </div>

        {space.description && (
          <p className="mt-4 max-w-2xl text-sm text-muted-foreground">
            {space.description}
          </p>
        )}

        {membership?.role === "OWNER" && space.isPrivate && (
          <InviteMemberForm spaceId={space.id} />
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

        <div className="mt-8 flex min-h-0 flex-1 flex-col">
          <div className="mb-4 flex shrink-0 items-center justify-between">
            <h2 className="text-[1.0625rem] font-semibold tracking-[-0.02em]">
              {t("projectsSection")}
            </h2>
            {membership && (
              <Button asChild size="sm" variant="outline">
                <Link href={`/new?space=${space.id}`}>{common("post")}</Link>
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
