import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageRequireUser } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { getProjectBySlug } from "@/features/projects/queries";
import { ProjectForm } from "@/features/projects/components/project-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("editProjectTitle") };
}

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await pageRequireUser();
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const canEdit =
    project.authorId === user.id ||
    user.role === "ADMIN" ||
    user.role === "MODERATOR";
  if (!canEdit) redirect(`/projects/${slug}`);

  const memberships = await db.spaceMembership.findMany({
    where: { userId: user.id },
    include: { space: { select: { id: true, name: true } } },
  });
  const t = await getTranslations("projectForm");

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-title">{t("editTitle")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("editSubtitle")}</p>
      </div>
      <ProjectForm
        projectId={project.id}
        spaces={memberships.map((m) => m.space)}
        initial={{
          title: project.title,
          summary: project.summary,
          body: project.body,
          categorySlug: project.category?.slug ?? "",
          stage: project.stage,
          coverImageUrl: project.coverImageUrl,
          collaborationType: project.collaborationType ?? "",
          contactMethod: project.contactMethod ?? "",
          tags: project.tags.map((t) => t.tag.name),
          roles: project.roles.map((r) => r.role),
          media: project.media.map((m) => ({ url: m.url, type: m.type })),
          spaceId: project.spaceId,
        }}
      />
    </div>
  );
}
