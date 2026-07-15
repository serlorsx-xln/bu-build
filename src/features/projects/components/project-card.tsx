"use client";

import Link from "next/link";
import { RoleLabel } from "@/components/role-label";
import { useTranslations } from "next-intl";
import { Bookmark, Eye, MessageCircle, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CategoryBadge } from "@/components/category-badge";
import { UserAvatar } from "@/components/user-avatar";
import { UserDisplayName } from "@/components/user-display-name";
import { TimeAgo } from "@/components/time-ago";
import { InterestIconButton } from "@/features/collaboration/components/interest-icon-button";
import { ProjectCover } from "./project-cover";
import type { OwnerProjectCard, ProjectCard as ProjectCardType } from "../types";

export type FeedProjectItem = ProjectCardType & { viewerInterested?: boolean };

export function ProjectCard({
  project,
  variant = "grid",
  viewerUserId,
  viewerInterested = false,
}: {
  project: ProjectCardType | OwnerProjectCard;
  variant?: "grid" | "list" | "owner";
  viewerUserId?: string;
  viewerInterested?: boolean;
}) {
  const t = useTranslations("project");
  const tOwner = useTranslations("myProjects");
  const tStatus = useTranslations("admin.project.status");

  if (variant === "owner") {
    const p = project as OwnerProjectCard;
    return (
      <Card className="p-4">
        <div className="flex items-start gap-4">
          <ProjectCover
            slug={p.slug}
            title={p.title}
            coverImageUrl={p.coverImageUrl}
            layout="thumb"
          />
          <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <Link
                href={`/projects/${p.slug}`}
                className="font-medium hover:text-primary"
              >
                {p.title}
              </Link>
              <Badge variant={p.status === "PUBLISHED" ? "success" : "secondary"}>
                {tStatus(p.status)}
              </Badge>
            </div>
            <p className="line-clamp-1 text-sm text-muted-foreground">
              {p.summary}
            </p>
            <TimeAgo
              date={p.lastActivityAt}
              className="mt-1 block text-xs text-muted-foreground"
            />
          </div>
          <div className="flex shrink-0 flex-wrap gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1" title={tOwner("views")}>
              <Eye className="size-3.5" /> {p.viewCount}
            </span>
            <span className="flex items-center gap-1" title={tOwner("interested")}>
              <Users className="size-3.5" /> {p._count.interests}
            </span>
            <span className="flex items-center gap-1" title={tOwner("comments")}>
              <MessageCircle className="size-3.5" /> {p._count.comments}
            </span>
            {p._count.requests > 0 && (
              <span className="font-medium text-primary">
                {tOwner("pendingRequests", { count: p._count.requests })}
              </span>
            )}
          </div>
          </div>
        </div>
      </Card>
    );
  }

  const feedProject = project as ProjectCardType;
  const author = feedProject.author.profile;
  const openRoles = feedProject.roles.filter((r) => !r.filled);
  const canToggleInterest =
    viewerUserId && viewerUserId !== feedProject.authorId;

  function InterestStat() {
    if (canToggleInterest) {
      return (
        <span className="flex items-center gap-1" title={t("interested")}>
          <InterestIconButton
            projectId={feedProject.id}
            initialInterested={viewerInterested}
            showCount={feedProject._count.interests}
          />
        </span>
      );
    }
    return (
      <span className="flex items-center gap-1" title={t("interested")}>
        <Bookmark className="size-3.5" /> {feedProject._count.interests}
      </span>
    );
  }

  if (variant === "list") {
    return (
      <article className="group relative flex gap-4 py-5">
        <ProjectCover
          slug={feedProject.slug}
          title={feedProject.title}
          coverImageUrl={feedProject.coverImageUrl}
          layout="thumb"
        />
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
            {feedProject.category && (
              <CategoryBadge
                name={feedProject.category.name}
                slug={feedProject.category.slug}
                asLink
              />
            )}
            <span>{t(`stages.${feedProject.stage}`)}</span>
            <TimeAgo date={feedProject.createdAt} className="ml-auto sm:ml-0" />
          </div>

          <Link href={`/projects/${feedProject.slug}`} className="block">
            <h3 className="text-subtitle font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary">
              {feedProject.title}
            </h3>
          </Link>
          <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {feedProject.summary}
          </p>

          {openRoles.length > 0 && (
            <p className="mt-2 text-xs text-muted-foreground">
              {t("lookingFor")}{" "}
              {openRoles.slice(0, 3).map((r, i) => (
                <span key={r.id}>
                  {i > 0 && " · "}
                  <RoleLabel role={r.role} />
                </span>
              ))}
              {openRoles.length > 3 && ` +${openRoles.length - 3}`}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            {author && (
              <Link
                href={`/u/${author.username}`}
                className="flex items-center gap-1.5 transition-colors hover:text-foreground"
              >
                <UserAvatar
                  name={author.name}
                  src={author.avatarUrl}
                  className="size-4"
                />
                <span className="min-w-0 truncate">
                  <UserDisplayName
                    name={author.name}
                    username={author.username}
                    className="truncate"
                  />
                </span>
              </Link>
            )}
            <span className="hidden sm:inline text-border">·</span>
            {canToggleInterest ? (
              <InterestStat />
            ) : (
              <span>
                {feedProject._count.interests} {t("interested").toLowerCase()}
              </span>
            )}
            <span>·</span>
            <span>
              {feedProject._count.comments} {t("comments").toLowerCase()}
            </span>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-foreground/15">
      <ProjectCover
        slug={feedProject.slug}
        title={feedProject.title}
        coverImageUrl={feedProject.coverImageUrl}
        layout="banner"
      />

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2.5 flex items-center gap-2 text-xs text-muted-foreground">
          {feedProject.category && (
            <CategoryBadge
              name={feedProject.category.name}
              slug={feedProject.category.slug}
              asLink
            />
          )}
          <span>{t(`stages.${feedProject.stage}`)}</span>
          <TimeAgo date={feedProject.createdAt} className="ml-auto" />
        </div>

        <Link href={`/projects/${feedProject.slug}`} className="block">
          <h3 className="text-subtitle font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary">
            {feedProject.title}
          </h3>
        </Link>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {feedProject.summary}
        </p>

        {openRoles.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-muted-foreground">
              {t("lookingFor")}
            </span>
            {openRoles.slice(0, 3).map((r) => (
              <Badge key={r.id} variant="outline">
                <RoleLabel role={r.role} />
              </Badge>
            ))}
            {openRoles.length > 3 && (
              <span className="text-xs text-muted-foreground">
                +{openRoles.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
          {author && (
            <Link
              href={`/u/${author.username}`}
              className="flex min-w-0 items-center gap-2 text-sm transition-colors hover:text-foreground"
            >
              <UserAvatar
                name={author.name}
                src={author.avatarUrl}
                className="size-5"
              />
              <span className="truncate text-muted-foreground">
                <UserDisplayName
                  name={author.name}
                  username={author.username}
                  className="truncate"
                />
              </span>
            </Link>
          )}
          <div className="flex shrink-0 items-center gap-3 text-xs text-muted-foreground">
            <InterestStat />
            <span className="flex items-center gap-1" title={t("comments")}>
              <MessageCircle className="size-3.5" /> {feedProject._count.comments}
            </span>
            <span className="flex items-center gap-1" title={t("requests")}>
              <Users className="size-3.5" /> {feedProject._count.requests}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProjectCardSkeleton({
  variant = "grid",
}: {
  variant?: "grid" | "list";
}) {
  if (variant === "list") {
    return (
      <div className="flex gap-4 py-5">
        <div className="skeleton size-[4.5rem] shrink-0 rounded-md sm:size-20" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="skeleton h-4 w-24" />
          <div className="skeleton h-5 w-3/4" />
          <div className="skeleton h-4 w-full" />
          <div className="skeleton h-3 w-32" />
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="skeleton aspect-[16/9] w-full" />
      <div className="p-4">
      <div className="mb-2.5 flex gap-2">
        <div className="skeleton h-4 w-16 rounded-md" />
        <div className="skeleton h-4 w-12 rounded-md" />
      </div>
      <div className="skeleton h-5 w-3/4" />
      <div className="skeleton mt-2 h-4 w-full" />
      <div className="skeleton mt-1.5 h-4 w-2/3" />
      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        <div className="flex items-center gap-2">
          <div className="skeleton size-5 rounded-full" />
          <div className="skeleton h-4 w-24" />
        </div>
        <div className="skeleton h-4 w-16" />
      </div>
      </div>
    </div>
  );
}
