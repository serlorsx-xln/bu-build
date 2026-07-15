import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Eye, MessageSquare, Users } from "lucide-react";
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
} from "@/features/collaboration/queries";
import { Badge } from "@/components/ui/badge";
import { RoleLabel } from "@/components/role-label";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { CategoryBadge } from "@/components/category-badge";
import { ProjectCard } from "@/features/projects/components/project-card";
import { ProjectOwnerActions } from "@/features/projects/components/project-owner-actions";
import { InterestButton } from "@/features/collaboration/components/interest-button";
import { CollaborateDialog } from "@/features/collaboration/components/collaborate-dialog";
import { JoinAsRoleButton } from "@/features/collaboration/components/join-as-role-button";
import { CommentSection } from "@/features/collaboration/components/comment-section";
import { RequestActions } from "@/features/collaboration/components/request-actions";
import { ReportDialog } from "@/features/moderation/components/report-dialog";
import { MessageButton } from "@/features/messaging/components/message-button";
import { TimeAgo } from "@/components/time-ago";
import { UserDisplayName } from "@/components/user-display-name";
import { canViewProject } from "@/lib/projects/access";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [project, t] = await Promise.all([
    getProjectBySlug(slug),
    getTranslations("metadata"),
  ]);
  if (!project) return { title: t("projectNotFound") };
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
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const user = await getCurrentUser();
  if (!canViewProject(project, user)) notFound();
  const isOwner = user?.id === project.authorId;
  const isVerified =
    !!user && !!user.emailVerified && !!user.profile && user.status === "ACTIVE";

  const [comments, myInterest, myRequests, requests] = await Promise.all([
    getProjectComments(project.id),
    user ? getMyInterest(user.id, project.id) : null,
    user ? getMyRequests(user.id, project.id) : [],
    isOwner ? getRequestsForProject(project.id) : [],
  ]);

  if (!isOwner) {
    await incrementProjectView(
      project.id,
      project.authorId,
      user?.id ?? "anonymous",
    );
  }

  const author = project.author.profile;
  const openRoles = project.roles.filter((r) => !r.filled);
  const pendingOutgoing = myRequests.some((r) => r.status === "PENDING");
  const pendingRequests = requests.filter((r) => r.status === "PENDING");

  const t = await getTranslations("project");
  const tc = await getTranslations("collab");

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/feed"
        className="mb-4 inline-block text-sm text-muted-foreground hover:text-foreground"
      >
        ← {t("backToFeed")}
      </Link>

      {project.coverImageUrl && (
        <div className="relative mb-8 aspect-[16/8] overflow-hidden rounded-lg">
          <Image
            src={project.coverImageUrl}
            alt={project.title}
            fill
            className="object-cover"
            sizes="768px"
            priority
          />
        </div>
      )}

      <h1 className="text-display !text-3xl sm:!text-4xl">{project.title}</h1>
      <p className="mt-2 text-lg leading-relaxed text-muted-foreground">
        {project.summary}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {project.category && (
          <CategoryBadge
            name={project.category.name}
            slug={project.category.slug}
            asLink
          />
        )}
        <Badge variant="secondary">{t(`stages.${project.stage}`)}</Badge>
        {project.space && (
          <Link href={`/spaces/${project.space.slug}`}>
            <Badge variant="outline" className="gap-1">
              <Users className="size-3" /> {project.space.name}
            </Badge>
          </Link>
        )}
        <div className="ml-auto flex items-center gap-1">
          {isOwner && (
            <ProjectOwnerActions projectId={project.id} slug={project.slug} />
          )}
          {user && !isOwner && (
            <ReportDialog targetType="PROJECT" targetId={project.id} />
          )}
        </div>
      </div>

      {/* Author + meta */}
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
        {author && (
          <Link
            href={`/u/${author.username}`}
            className="flex items-center gap-2 hover:text-foreground"
          >
            <UserAvatar
              name={author.name}
              src={author.avatarUrl}
              className="size-7"
            />
            <span className="font-medium text-foreground">
              <UserDisplayName name={author.name} username={author.username} />
            </span>
          </Link>
        )}
        <TimeAgo date={project.createdAt} />
        <span className="flex items-center gap-1">
          <Eye className="size-3.5" /> {t("views", { count: project.viewCount })}
        </span>
      </div>

      {/* Collaboration CTA */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {isVerified && !isOwner && (
          <>
            <InterestButton
              projectId={project.id}
              initialInterested={!!myInterest}
              initialCount={project._count.interests}
            />
            <CollaborateDialog
              projectId={project.id}
              openRoles={openRoles.map((r) => r.role)}
              alreadyRequested={pendingOutgoing}
            />
            {author && (
              <MessageButton targetUserId={project.authorId} label={tc("dm")} />
            )}
          </>
        )}
        {!user && (
          <Button asChild>
            <Link href="/">{t("signInToCollab")}</Link>
          </Button>
        )}
        {isOwner && (
          <Button asChild variant="outline">
            <Link href={`/projects/${project.slug}/edit`}>{t("editProject")}</Link>
          </Button>
        )}
      </div>

      {project.roles.length > 0 && (
        <div className="mt-10 border-t border-border/60 pt-8">
          <h2 className="mb-3 text-base font-semibold tracking-tight">
            {t("lookingFor")}
          </h2>
          <div className="flex flex-wrap gap-2">
            {project.roles.map((r) => (
              <div key={r.id} className="flex items-center gap-2">
                <Badge
                  variant={r.filled ? "secondary" : "outline"}
                  className="px-2.5 py-1 text-sm"
                >
                  <RoleLabel role={r.role} />
                  {r.filled && ` · ${t("roleFilled")}`}
                </Badge>
                {isVerified && !isOwner && !r.filled && (
                  <JoinAsRoleButton
                    projectId={project.id}
                    role={r.role}
                    disabled={pendingOutgoing}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="prose-bu mt-8 whitespace-pre-wrap break-words">
        {project.body}
      </div>

      {/* Media gallery */}
      {project.media.length > 0 && (
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {project.media.map((m) =>
            m.type === "VIDEO" ? (
              <video
                key={m.id}
                src={m.url}
                controls
                className="aspect-square w-full rounded-lg border border-border object-cover"
              />
            ) : (
              <div
                key={m.id}
                className="relative aspect-square overflow-hidden rounded-lg border border-border"
              >
                <Image
                  src={m.url}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="240px"
                />
              </div>
            ),
          )}
        </div>
      )}

      {/* Contact */}
      {(project.collaborationType || project.contactMethod) && (
        <div className="mt-8 space-y-1 text-sm">
          {project.collaborationType && (
            <p>
              <span className="text-muted-foreground">{t("collabType")}: </span>
              {project.collaborationType}
            </p>
          )}
          {project.contactMethod && (
            <p>
              <span className="text-muted-foreground">{t("preferredContact")}: </span>
              {project.contactMethod}
            </p>
          )}
        </div>
      )}

      {/* Owner requests inbox */}
      {isOwner && (
        <div className="mt-10">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold tracking-tight">
            <MessageSquare className="size-4 text-muted-foreground" />{" "}
            {tc("requestsTitle")}
            {pendingRequests.length > 0 && (
              <Badge variant="primary">
                {t("newCount", { count: pendingRequests.length })}
              </Badge>
            )}
          </h2>
          {requests.length === 0 ? (
            <p className="text-sm text-muted-foreground">{t("noRequests")}</p>
          ) : (
            <div className="space-y-3">
              {requests.map((r) => (
                <div
                  key={r.id}
                  className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-center"
                >
                  <Link
                    href={`/u/${r.from.profile?.username}`}
                    className="flex items-center gap-3"
                  >
                    <UserAvatar
                      name={r.from.profile?.name ?? "?"}
                      src={r.from.profile?.avatarUrl}
                      className="size-9"
                    />
                    <div>
                      <p className="text-sm font-medium">
                        {r.from.profile ? (
                          <UserDisplayName
                            name={r.from.profile.name}
                            username={r.from.profile.username}
                          />
                        ) : (
                          "—"
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tc(`types.${r.type}`)}
                        {r.roleWanted ? (
                          <>
                            {" · "}
                            <RoleLabel role={r.roleWanted} />
                          </>
                        ) : null}
                      </p>
                    </div>
                  </Link>
                  {r.message && (
                    <p className="flex-1 text-sm text-muted-foreground sm:px-2">
                      “{r.message}”
                    </p>
                  )}
                  <div className="sm:ml-auto">
                    {r.status === "PENDING" ? (
                      <RequestActions requestId={r.id} />
                    ) : (
                      <Badge
                        variant={
                          r.status === "ACCEPTED" ? "success" : "secondary"
                        }
                      >
                        {r.status === "ACCEPTED"
                          ? tc("accepted")
                          : tc("declined")}
                      </Badge>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-12 border-t border-border/60 pt-10">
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
      </div>

      <RelatedProjects
        projectId={project.id}
        categoryId={project.categoryId}
        viewerUserId={user?.id}
      />
    </div>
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
    await getRelatedProjects(projectId, categoryId, 2),
    viewerUserId,
  );
  if (related.length === 0) return null;
  const t = await getTranslations("project");
  return (
    <div className="mt-12">
      <h2 className="mb-4 text-base font-semibold tracking-tight">
        {t("related")}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {related.map((p) => (
          <ProjectCard
            key={p.id}
            project={p}
            viewerUserId={viewerUserId}
            viewerInterested={p.viewerInterested}
          />
        ))}
      </div>
    </div>
  );
}
