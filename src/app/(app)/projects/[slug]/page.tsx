import { notFound } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ChevronRight, Eye, MessageCircle, Users } from "lucide-react";
import { AppImage } from "@/components/app-image";
import { getCurrentUser } from "@/lib/auth/session";
import {
  getProjectBySlug,
  getRelatedProjects,
  incrementProjectView,
} from "@/features/projects/queries";
import { attachViewerInterest } from "@/features/projects/viewer-interest";
import {
  getProjectComments,
  getMyInterest,
  getMyRequests,
  getRequestsForProject,
  getAcceptedTeam,
} from "@/features/collaboration/queries";
import { Badge } from "@/components/ui/badge";
import { RoleLabel } from "@/components/role-label";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { ProjectMini } from "@/features/projects/components/project-card";
import { ProjectBody } from "@/features/projects/components/project-body";
import { ProjectOwnerActions } from "@/features/projects/components/project-owner-actions";
import { InterestButton } from "@/features/collaboration/components/interest-button";
import { CollaborateDialog } from "@/features/collaboration/components/collaborate-dialog";
import { CommentSection } from "@/features/collaboration/components/comment-section";
import { RequestActions } from "@/features/collaboration/components/request-actions";
import { ReportDialog } from "@/features/moderation/components/report-dialog";
import { MessageButton } from "@/features/messaging/components/message-button";
import { ShareButton } from "@/components/share-button";
import { SectionHeader } from "@/components/page-header";
import { CategoryBadge } from "@/components/category-badge";
import { TimeAgo } from "@/components/time-ago";
import { resolveProjectAccess } from "@/lib/projects/access";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [project, user, t] = await Promise.all([
    getProjectBySlug(slug),
    getCurrentUser(),
    getTranslations("metadata"),
  ]);
  if (!project || !(await resolveProjectAccess(project, user))) {
    return { title: t("projectNotFound") };
  }
  return {
    title: project.title,
    description: project.summary,
    openGraph: {
      title: project.title,
      description: project.summary,
      images: project.coverImageUrl ? [project.coverImageUrl] : undefined,
    },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, user] = await Promise.all([
    getProjectBySlug(slug),
    getCurrentUser(),
  ]);
  if (!project) notFound();
  if (!(await resolveProjectAccess(project, user))) notFound();
  const isOwner = user?.id === project.authorId;
  const isVerified =
    !!user && !!user.emailVerified && !!user.profile && user.status === "ACTIVE";

  const [comments, myInterest, myRequests, requests, team] = await Promise.all([
    getProjectComments(project.id),
    user ? getMyInterest(user.id, project.id) : null,
    user ? getMyRequests(user.id, project.id) : [],
    isOwner ? getRequestsForProject(project.id) : [],
    getAcceptedTeam(project.id),
  ]);

  if (!isOwner) {
    void incrementProjectView(
      project.id,
      project.authorId,
      user?.id ?? "anonymous",
    );
  }

  const author = project.author.profile;
  const openRoles = project.roles.filter((r) => !r.filled);
  const pendingOutgoing = myRequests.some((r) => r.status === "PENDING");
  const acceptedOutgoing = myRequests.some((r) => r.status === "ACCEPTED");
  const pendingRequests = requests.filter((r) => r.status === "PENDING");
  const tags = project.tags.map((t) => t.tag);

  const [t, tc, tCat, tNav] = await Promise.all([
    getTranslations("project"),
    getTranslations("collab"),
    getTranslations("categories"),
    getTranslations("nav"),
  ]);

  const canAct = isVerified && !isOwner;

  /* ---------- Action panel, shared by the desktop aside and mobile flow ---------- */
  const actionPanel = (
    <div className="rounded-xl border border-border bg-card shadow-soft">
      {project.roles.length > 0 && (
        <div className="border-b border-border p-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-semibold">
              {openRoles.length > 0 && (
                <span aria-hidden className="size-2 rounded-full bg-brand" />
              )}
              {t("openRoles")}
            </p>
            <span className="text-xs tabular-nums text-muted-foreground">
              {t("rolesOpenCount", {
                open: openRoles.length,
                total: project.roles.length,
              })}
            </span>
          </div>
          <ul className="-mx-1 mt-2 divide-y divide-border/70">
            {project.roles.map((r) => (
              <li
                key={r.id}
                className="flex min-h-11 items-center justify-between gap-2 px-1 py-1.5"
              >
                <span
                  className={cn(
                    "flex items-center gap-2.5 text-sm font-medium",
                    r.filled && "text-muted-foreground line-through decoration-muted-foreground/40",
                  )}
                >
                  <RoleLabel role={r.role} />
                </span>
                {r.filled && (
                  <span className="text-xs text-muted-foreground">{t("roleFilled")}</span>
                )}
              </li>
            ))}
          </ul>
          {openRoles.length === 0 && (
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              {t("noOpenRoles")}
            </p>
          )}
        </div>
      )}

      <div className="space-y-2.5 p-5">
        {isOwner ? (
          <>
            <p className="text-sm font-semibold">{t("ownerPanelTitle")}</p>
            <p className="text-sm text-muted-foreground">
              {t("ownerPending", { count: pendingRequests.length })}
            </p>
            <div className="flex gap-2 pt-1">
              <Button asChild className="flex-1">
                <Link href="#requests">{t("reviewRequests")}</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href={`/projects/${project.slug}/edit`}>{t("editProject")}</Link>
              </Button>
            </div>
          </>
        ) : canAct ? (
          <>
            {acceptedOutgoing ? (
              <p className="rounded-lg bg-success/10 px-3 py-2 text-sm font-medium text-success">
                {t("acceptedHint")}
              </p>
            ) : (
              <CollaborateDialog
                projectId={project.id}
                openRoles={openRoles.map((r) => r.role)}
                alreadyRequested={pendingOutgoing}
                size="lg"
                className="w-full"
              />
            )}
            {pendingOutgoing && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                {t("requestPendingHint")}
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <InterestButton
                projectId={project.id}
                initialInterested={!!myInterest}
                initialCount={project._count.interests}
                className="w-full"
              />
              {author && (
                <MessageButton
                  targetUserId={project.authorId}
                  label={tc("dm")}
                  variant="outline"
                  className="w-full"
                />
              )}
            </div>
          </>
        ) : !user ? (
          <>
            <Button asChild size="lg" className="w-full">
              <Link href={`/?next=/projects/${project.slug}`}>{t("signInToCollab")}</Link>
            </Button>
            <p className="text-xs leading-relaxed text-muted-foreground">{t("signInHint")}</p>
          </>
        ) : null}
      </div>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-border p-5 text-sm">
        <div>
          <dt className="text-xs text-muted-foreground">{t("posted")}</dt>
          <dd className="mt-0.5 font-medium">
            <TimeAgo date={project.createdAt} />
          </dd>
        </div>
        {project.collaborationType && (
          <div className="col-span-2">
            <dt className="text-xs text-muted-foreground">{t("collabType")}</dt>
            <dd className="mt-0.5 font-medium">{project.collaborationType}</dd>
          </div>
        )}
        {project.contactMethod && (
          <div className="col-span-2">
            <dt className="text-xs text-muted-foreground">{t("preferredContact")}</dt>
            <dd className="mt-0.5 break-words font-medium">{project.contactMethod}</dd>
          </div>
        )}
        <div className="col-span-2 flex items-center gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 tabular-nums">
            <Eye className="size-3.5" /> {t("views", { count: project.viewCount })}
          </span>
          {project._count.comments > 0 && (
            <span className="flex items-center gap-1.5 tabular-nums">
              <MessageCircle className="size-3.5" /> {project._count.comments}
            </span>
          )}
        </div>
      </dl>
    </div>
  );

  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[72rem]",
      )}
    >
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1 text-sm text-muted-foreground">
        <Link href="/discover" className="rounded-sm hover:text-foreground">
          {tNav("discover")}
        </Link>
        {project.category && (
          <>
            <ChevronRight className="size-3.5 opacity-60" />
            <Link
              href={`/discover?category=${project.category.slug}`}
              className="rounded-sm hover:text-foreground"
            >
              {tCat.has(project.category.slug)
                ? tCat(project.category.slug)
                : project.category.name}
            </Link>
          </>
        )}
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-12">
        <article className="min-w-0">
          {/* Header */}
          <header>
            <div className="flex min-h-9 items-center justify-between gap-4">
              <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[0.8125rem] text-muted-foreground">
                {project.category && (
                  <CategoryBadge
                    name={project.category.name}
                    slug={project.category.slug}
                    asLink
                    variant="text"
                    className="text-[0.8125rem] font-medium text-foreground/80"
                  />
                )}
                <span aria-hidden className="text-border-strong">·</span>
                <span>{t(`stages.${project.stage}`)}</span>
                {project.space && (
                  <>
                    <span aria-hidden className="text-border-strong">·</span>
                    <Link
                      href={`/spaces/${project.space.slug}`}
                      className="inline-flex items-center gap-1 hover:text-foreground"
                    >
                      <Users className="size-3.5" /> {project.space.name}
                    </Link>
                  </>
                )}
              </p>
              <div className="-mr-2 flex shrink-0 items-center gap-0.5">
                <ShareButton title={project.title} path={`/projects/${project.slug}`} />
                {isOwner && (
                  <ProjectOwnerActions projectId={project.id} slug={project.slug} />
                )}
                {user && !isOwner && (
                  <ReportDialog targetType="PROJECT" targetId={project.id} />
                )}
              </div>
            </div>
            <h1 className="mt-3 text-pretty break-words text-[1.875rem] font-[650] leading-[1.1] tracking-[-0.032em] sm:text-[2.5rem]">
              {project.title}
            </h1>
            <p className="mt-3 max-w-[60ch] text-[1.0625rem] leading-relaxed text-muted-foreground">
              {project.summary}
            </p>

            {author && (
              <Link
                href={`/u/${author.username}`}
                className="group mt-5 inline-flex items-center gap-3 rounded-lg pr-2"
              >
                <UserAvatar name={author.name} src={author.avatarUrl} className="size-9" />
                <span className="leading-tight">
                  <span className="block text-sm font-medium group-hover:underline">
                    {author.name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    @{author.username}
                    {author.headline ? ` · ${author.headline}` : ""}
                  </span>
                </span>
              </Link>
            )}
          </header>

          {/* Cover: only when there is a real image; text-first otherwise */}
          {project.coverImageUrl && (
            <div className="relative mt-7 aspect-[16/9] overflow-hidden rounded-2xl border border-border bg-muted">
              <AppImage
                src={project.coverImageUrl}
                alt={project.title}
                fill
                className="object-cover"
                sizes="(min-width: 1024px) 760px, 100vw"
                priority
              />
            </div>
          )}

          {/* Mobile: actions sit right under the cover */}
          <div className="mt-6 lg:hidden">{actionPanel}</div>

          {/* Body */}
          <section className="mt-10">
            <SectionHeader title={t("about")} as="h2" />
            <ProjectBody body={project.body} />
            {tags.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <Link key={tag.id} href={`/feed?tag=${encodeURIComponent(tag.slug)}`}>
                    <Badge variant="outline" className="font-normal text-muted-foreground hover:bg-accent hover:text-foreground">
                      #{tag.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Gallery */}
          {project.media.length > 0 && (
            <section className="mt-10">
              <SectionHeader title={t("gallery")} as="h2" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {project.media.map((m) =>
                  m.type === "VIDEO" ? (
                    <video
                      key={m.id}
                      src={m.url}
                      controls
                      className="aspect-[4/3] w-full rounded-xl border border-border bg-black object-cover"
                    />
                  ) : (
                    <div
                      key={m.id}
                      className="relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted"
                    >
                      <AppImage src={m.url} alt="" fill className="object-cover" sizes="260px" />
                    </div>
                  ),
                )}
              </div>
            </section>
          )}

          {/* Team */}
          {team.length > 0 && (
            <section className="mt-10">
              <SectionHeader title={t("team")} as="h2" />
              <ul className="grid gap-2 sm:grid-cols-2">
                {author && (
                  <TeamRow
                    name={author.name}
                    username={author.username}
                    avatarUrl={author.avatarUrl}
                    detail={t("postedBy")}
                  />
                )}
                {team.map((r) => {
                  const profile = r.from.profile;
                  if (!profile) return null;
                  return (
                    <TeamRow
                      key={r.id}
                      name={profile.name}
                      username={profile.username}
                      avatarUrl={profile.avatarUrl}
                      detail={r.roleWanted ? <RoleLabel role={r.roleWanted} /> : tc(`types.${r.type}`)}
                    />
                  );
                })}
              </ul>
            </section>
          )}

          {/* Owner: requests inbox */}
          {isOwner && (
            <section id="requests" className="mt-10 scroll-mt-24">
              <SectionHeader
                as="h2"
                title={tc("requestsTitle")}
                action={
                  pendingRequests.length > 0 ? (
                    <Badge variant="brand">
                      {t("newCount", { count: pendingRequests.length })}
                    </Badge>
                  ) : undefined
                }
              />
              {requests.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
                  {t("noRequests")}
                </p>
              ) : (
                <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                  {requests.map((r) => {
                    const who = (
                      <>
                        <UserAvatar
                          name={r.from.profile?.name ?? "?"}
                          src={r.from.profile?.avatarUrl}
                          className="size-9"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {r.from.profile?.name ?? "-"}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {tc(`types.${r.type}`)}
                            {r.roleWanted ? (
                              <>
                                {" · "}
                                <RoleLabel role={r.roleWanted} />
                              </>
                            ) : null}
                          </p>
                        </div>
                      </>
                    );
                    const whoClass = "flex min-w-0 items-center gap-3 sm:w-56 sm:shrink-0";
                    return (
                      <li key={r.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
                        {r.from.profile ? (
                          <Link href={`/u/${r.from.profile.username}`} className={whoClass}>
                            {who}
                          </Link>
                        ) : (
                          <div className={whoClass}>{who}</div>
                        )}
                        <p className="min-w-0 flex-1 text-sm leading-relaxed text-foreground/85">
                          {r.message ?? ""}
                        </p>
                        <div className="sm:ml-auto sm:shrink-0">
                          {r.status === "PENDING" ? (
                            <RequestActions requestId={r.id} />
                          ) : (
                            <Badge variant={r.status === "ACCEPTED" ? "success" : "secondary"}>
                              {r.status === "ACCEPTED" ? tc("accepted") : tc("declined")}
                            </Badge>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}

          {/* Comments */}
          <section className="mt-12 border-t border-border pt-10">
            <CommentSection
              projectId={project.id}
              comments={comments.map((c) => ({
                id: c.id,
                body: c.body,
                authorId: c.authorId,
                removed: c.removed,
                createdAt: c.createdAt,
                author: { profile: c.author.profile },
                replies: c.replies.map((r) => ({
                  id: r.id,
                  body: r.body,
                  authorId: r.authorId,
                  removed: r.removed,
                  createdAt: r.createdAt,
                  author: { profile: r.author.profile },
                })),
              }))}
              currentUserId={user?.id}
              canComment={isVerified}
              isProjectOwner={isOwner}
            />
          </section>
        </article>

        {/* Desktop aside */}
        <aside className="hidden lg:block">
          <div className="sticky top-[calc(var(--app-topbar-height,3.5rem)+1.5rem)]">
            {actionPanel}
          </div>
        </aside>
      </div>

      <Suspense
        fallback={
          <div className="mt-16 grid gap-x-8 gap-y-4 border-t border-border pt-10 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="skeleton size-16 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-3 w-24" />
                  <div className="skeleton h-4 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        }
      >
        <RelatedProjects
          projectId={project.id}
          categoryId={project.categoryId}
          viewerUserId={user?.id}
        />
      </Suspense>

    </div>
  );
}

function TeamRow({
  name,
  username,
  avatarUrl,
  detail,
}: {
  name: string;
  username: string;
  avatarUrl: string | null;
  detail: React.ReactNode;
}) {
  return (
    <li>
      <Link
        href={`/u/${username}`}
        className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2.5 transition-colors hover:border-border-strong"
      >
        <UserAvatar name={name} src={avatarUrl} className="size-9" />
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-sm font-medium">{name}</span>
          <span className="block truncate text-xs text-muted-foreground">{detail}</span>
        </span>
      </Link>
    </li>
  );
}

async function RelatedProjects({
  projectId,
  categoryId,
  viewerUserId,
}: {
  projectId: string;
  categoryId: string | null;
  viewerUserId?: string;
}) {
  const related = await attachViewerInterest(
    await getRelatedProjects(projectId, categoryId, 6, viewerUserId),
    viewerUserId,
  );
  if (related.length === 0) return null;
  const t = await getTranslations("project");
  return (
    <section className="mt-16 border-t border-border pt-10">
      <SectionHeader title={t("related")} as="h2" />
      <div className="grid gap-x-8 gap-y-1 md:grid-cols-2 xl:grid-cols-3">
        {related.map((p) => (
          <ProjectMini key={p.id} project={p} />
        ))}
      </div>
    </section>
  );
}
