import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { getProjectBySlug } from "@/features/projects/queries";
import { pageRequireVerifiedStudent } from "@/lib/auth/guards";
import { ProjectSharedSuccess } from "@/features/projects/components/project-shared-success";
import { PageFrame } from "@/components/page-frame";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("projectShared");
  return { title: t("title") };
}

export default async function ProjectSharedPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ matched?: string }>;
}) {
  const user = await pageRequireVerifiedStudent();
  const { slug } = await params;
  const sp = await searchParams;
  const project = await getProjectBySlug(slug);

  if (!project || project.authorId !== user.id) redirect("/feed");

  const matchCount = Math.max(0, parseInt(sp.matched ?? "0", 10) || 0);

  return (
    <PageFrame centered className="py-8">
      <ProjectSharedSuccess
        slug={slug}
        title={project.title}
        matchCount={matchCount}
      />
    </PageFrame>
  );
}
