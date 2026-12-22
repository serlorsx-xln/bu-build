import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageRequireVerifiedStudent } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { ProjectForm } from "@/features/projects/components/project-form";
import { PageFrame } from "@/components/page-frame";
import { PageHeader } from "@/components/page-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("newProjectTitle") };
}

export default async function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ space?: string }>;
}) {
  const user = await pageRequireVerifiedStudent();
  const { space } = await searchParams;
  const memberships = await db.spaceMembership.findMany({
    where: { userId: user.id },
    include: { space: { select: { id: true, name: true } } },
  });
  const t = await getTranslations("projectForm");

  return (
    <PageFrame width="wide">
      <PageHeader title={t("createTitle")} />
      <ProjectForm
        spaces={memberships.map((m) => m.space)}
        defaultSpaceId={memberships.some((m) => m.space.id === space) ? space : undefined}
      />
    </PageFrame>
  );
}
