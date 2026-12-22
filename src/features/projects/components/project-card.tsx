"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { Eye, MessageCircle, Pencil, Pin, Users } from "lucide-react";
import { RoleLabel } from "@/components/role-label";
import { Badge } from "@/components/ui/badge";
import { CategoryBadge } from "@/components/category-badge";
import { UserAvatar } from "@/components/user-avatar";
import { TimeAgo } from "@/components/time-ago";
import { InterestIconButton } from "@/features/collaboration/components/interest-icon-button";
import { ProjectCover } from "./project-cover";
import { boardStampsFor } from "../board-signals";
import type { OwnerProjectCard, ProjectCard as ProjectCardType } from "../types";
import { cn } from "@/lib/utils";

export type FeedProjectItem = ProjectCardType & { viewerInterested?: boolean };

function Dot() {
  return <span aria-hidden className="text-border-strong">·</span>;
}

/** "Looking for" line: amber marker + role names as text, no chip noise. */
export function OpenRoles({
  roles,
  max = 3,
  className,
}: {
  roles: { id: string; role: string }[];
  max?: number;
  className?: string;
}) {
  const t = useTranslations("project");
  if (roles.length === 0) return null;
  const shown = roles.slice(0, max);
  return (
    <p className={cn("flex min-w-0 items-baseline gap-1.5 text-[0.8125rem] leading-5", className)}>
      <span aria-hidden className="relative top-[-1px] inline-block size-1.5 shrink-0 rounded-full bg-brand" />
      <span className="shrink-0 text-muted-foreground">{t("lookingFor")}</span>
      <span className="min-w-0 font-medium text-foreground">
        {shown.map((r, i) => (
          <span key={r.id}>
            {i > 0 && <span className="text-muted-foreground">, </span>}
            <RoleLabel role={r.role} />
          </span>
        ))}
        {roles.length > max && (
          <span className="font-normal text-muted-foreground"> +{roles.length - max}</span>
        )}
      </span>
    </p>
  );
}

export function ProjectCard({
  project,
  variant = "grid",
  viewerUserId,
  viewerInterested = false,
  hideAuthor = false,
}: {
  project: ProjectCardType | OwnerProjectCard;
  variant?: "grid" | "list" | "owner";
  viewerUserId?: string;
  viewerInterested?: boolean;
  /** On the author's own profile the byline is implied. */
  hideAuthor?: boolean;
}) {
  const t = useTranslations("project");
  const tOwner = useTranslations("myProjects");
  const tStatus = useTranslations("admin.project.status");
  const tCat = useTranslations("categories");
  const tStamps = useTranslations("project.stamps");

  if (variant === "owner") {
    const p = project as OwnerProjectCard;
    return (
      <article className="group relative flex items-center gap-4 rounded-xl border border-border bg-card p-3 pr-4 transition-[border-color,box-shadow] hover:border-border-strong hover:shadow-md-soft sm:p-4">
        <ProjectCover
          slug={p.slug}
          title={p.title}
          coverImageUrl={p.coverImageUrl}
          categorySlug={p.category?.slug}
          layout="thumb"
          tabIndex={-1}
        />
        <div className="min-w-0 flex-1">
          <div className="flex min-w-0 items-center gap-2">
            <Link
              href={`/projects/${p.slug}`}
              className="truncate text-[0.9375rem] font-semibold tracking-tight after:absolute after:inset-0"
            >
              {p.title}
            </Link>
            {p.status !== "PUBLISHED" && (
              <Badge variant="secondary" className="shrink-0">
                {tStatus(p.status)}
              </Badge>
            )}
          </div>
          <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{p.summary}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <TimeAgo date={p.createdAt} />
            <span className="flex items-center gap-1" title={tOwner("views")}>
              <Eye className="size-3.5" /> {p.viewCount}
            </span>
            {p._count.interests > 0 && (
              <span className="flex items-center gap-1" title={tOwner("interested")}>
                <Pin className="size-3.5" /> {p._count.interests}
              </span>
            )}
            {p._count.comments > 0 && (
              <span className="flex items-center gap-1" title={tOwner("comments")}>
                <MessageCircle className="size-3.5" /> {p._count.comments}
              </span>
            )}
          </div>
        </div>
        {p._count.requests > 0 && (
          <span className="relative z-10 hidden shrink-0 items-center gap-1.5 rounded-md bg-brand-soft px-2 py-1 text-xs font-semibold text-brand-ink sm:inline-flex">
            <Users className="size-3.5" />
            {tOwner("pendingRequests", { count: p._count.requests })}
          </span>
        )}
        <Link
          href={`/projects/${p.slug}/edit`}
          className="relative z-10 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground/80 transition-colors hover:border-border-strong hover:text-foreground"
        >
          <Pencil className="size-3.5" />
          <span className="max-sm:sr-only">{t("editProject")}</span>
        </Link>
      </article>
    );
  }

  const feedProject = project as ProjectCardType;
  const author = feedProject.author.profile;
  const openRoles = feedProject.roles.filter((r) => !r.filled);
  const canToggleInterest = !!viewerUserId && viewerUserId !== feedProject.authorId;
  const trending = boardStampsFor(feedProject, 1).includes("trending");
  const href = `/projects/${feedProject.slug}`;
  const categoryLabel = feedProject.category
    ? tCat.has(feedProject.category.slug)
      ? tCat(feedProject.category.slug)
      : feedProject.category.name
    : null;

  const authorLink = author && !hideAuthor ? (
    <Link
      href={`/u/${author.username}`}
      className="relative z-10 flex min-w-0 items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
    >
      <UserAvatar name={author.name} src={author.avatarUrl} className="size-[1.125rem] text-[0.5rem]" />
      <span className="truncate">{author.name}</span>
    </Link>
  ) : null;

  if (variant === "list") {
    return (
      <article className="group relative -mx-3 flex items-start gap-4 rounded-xl px-3 py-4 transition-colors hover:bg-foreground/[0.025] sm:gap-5">
        <ProjectCover
          slug={feedProject.slug}
          title={feedProject.title}
          coverImageUrl={feedProject.coverImageUrl}
          categorySlug={feedProject.category?.slug}
          layout="thumb"
          tabIndex={-1}
        />
        <div className="min-w-0 flex-1 pt-0.5">
          <h3 className="break-words text-[0.9688rem] font-semibold leading-snug tracking-[-0.012em]">
            <Link href={href} className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:underline">
              {feedProject.title}
            </Link>
          </h3>
          <p className="mt-0.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground sm:line-clamp-1">
            {feedProject.summary}
          </p>
          <OpenRoles roles={openRoles} max={2} className="mt-2" />
          <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            {authorLink}
            {feedProject.category && (
              <span className="hidden items-center gap-x-2 sm:inline-flex">
                {authorLink && <Dot />}
                <CategoryBadge
                  name={feedProject.category.name}
                  slug={feedProject.category.slug}
                  variant="text"
                  asLink
                  className="font-normal text-muted-foreground"
                />
              </span>
            )}
            {/* Separator only when something precedes the time; the category
                is hidden on mobile, so its separator is too. */}
            {authorLink ? (
              <Dot />
            ) : feedProject.category ? (
              <span className="hidden sm:inline">
                <Dot />
              </span>
            ) : null}
            <TimeAgo date={feedProject.createdAt} />
            {feedProject._count.comments > 0 && (
              <>
                <Dot />
                <span className="inline-flex items-center gap-1" title={t("comments")}>
                  <MessageCircle className="size-3.5" />
                  {feedProject._count.comments}
                </span>
              </>
            )}
            {trending && (
              <>
                <Dot />
                <span className="font-medium text-brand-ink">{tStamps("trending")}</span>
              </>
            )}
          </div>
        </div>
        {canToggleInterest ? (
          <InterestIconButton
            projectId={feedProject.id}
            initialInterested={viewerInterested}
            showCount={feedProject._count.interests}
            variant="box"
            className="max-sm:h-10 max-sm:w-9"
          />
        ) : feedProject._count.interests > 0 ? (
          <span
            title={t("interested")}
            className="flex h-12 w-11 shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg border border-border text-xs font-semibold tabular-nums text-muted-foreground max-sm:h-10 max-sm:w-9"
          >
            <Pin className="size-4" />
            {feedProject._count.interests}
          </span>
        ) : null}
      </article>
    );
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-[border-color,box-shadow] duration-200 hover:border-border-strong hover:shadow-md-soft">
      <ProjectCover
        slug={feedProject.slug}
        title={feedProject.title}
        coverImageUrl={feedProject.coverImageUrl}
        categorySlug={feedProject.category?.slug}
        categoryLabel={categoryLabel}
        layout="banner"
        tabIndex={-1}
        className="aspect-[2/1]"
      />

      <div className="flex min-h-0 flex-1 flex-col p-4">
        <h3 className="line-clamp-2 text-[0.9688rem] font-semibold leading-snug tracking-[-0.012em]">
          <Link href={href} className="outline-none after:absolute after:inset-0 focus-visible:underline">
            {feedProject.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {feedProject.summary}
        </p>

        <OpenRoles roles={openRoles} max={2} className="mt-3" />

        <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs text-muted-foreground">
          {authorLink}
          <div className="flex shrink-0 items-center gap-3 tabular-nums">
            {canToggleInterest ? (
              <InterestIconButton
                projectId={feedProject.id}
                initialInterested={viewerInterested}
                showCount={feedProject._count.interests}
              />
            ) : feedProject._count.interests > 0 ? (
              <span className="flex items-center gap-1" title={t("interested")}>
                <Pin className="size-3.5" /> {feedProject._count.interests}
              </span>
            ) : null}
            {feedProject._count.comments > 0 && (
              <span className="flex items-center gap-1" title={t("comments")}>
                <MessageCircle className="size-3.5" /> {feedProject._count.comments}
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Compact row (Luma style) for featured and suggested sections. */
export function ProjectMini({ project }: { project: ProjectCardType }) {
  const t = useTranslations("project");
  const tCat = useTranslations("categories");
  const openRoles = project.roles.filter((r) => !r.filled);
  const category = project.category
    ? tCat.has(project.category.slug)
      ? tCat(project.category.slug)
      : project.category.name
    : null;
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group -mx-2 flex min-w-0 items-center gap-4 rounded-xl p-2 transition-colors hover:bg-foreground/[0.03]"
    >
      <ProjectCover
        slug={project.slug}
        title={project.title}
        coverImageUrl={project.coverImageUrl}
        categorySlug={project.category?.slug}
        layout="thumb"
        linked={false}
        className="sm:size-[4.5rem]"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-xs text-muted-foreground">
          {category}
          {category && " · "}
          {t(`stages.${project.stage}`)}
        </span>
        <span className="mt-0.5 line-clamp-2 block text-[0.9375rem] font-semibold leading-snug tracking-[-0.012em] group-hover:underline group-hover:decoration-border-strong group-hover:underline-offset-4">
          {project.title}
        </span>
        <OpenRoles roles={openRoles} max={2} className="mt-1" />
      </span>
    </Link>
  );
}

export function ProjectCardSkeleton({
  variant = "grid",
}: {
  variant?: "grid" | "list";
}) {
  if (variant === "list") {
    return (
      <div className="flex gap-5 py-4">
        <div className="skeleton size-14 shrink-0 rounded-lg sm:size-16" />
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="skeleton h-3 w-40 max-w-full" />
          <div className="skeleton h-4 w-3/4 max-w-full" />
          <div className="skeleton h-3.5 w-full" />
          <div className="skeleton h-3 w-48 max-w-full" />
        </div>
        <div className="skeleton h-14 w-12 shrink-0 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card">
      <div className="skeleton aspect-[2/1] w-full rounded-none" />
      <div className="space-y-2.5 p-4">
        <div className="skeleton h-3 w-28" />
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3.5 w-full" />
        <div className="skeleton h-3.5 w-2/3" />
        <div className="flex items-center justify-between border-t border-border pt-3">
          <div className="flex items-center gap-2">
            <div className="skeleton size-5 rounded-full" />
            <div className="skeleton h-3 w-20" />
          </div>
          <div className="skeleton h-3 w-12" />
        </div>
      </div>
    </div>
  );
}
