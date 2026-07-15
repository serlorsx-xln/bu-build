import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageRequireVerifiedStudent } from "@/lib/auth/guards";
import { db } from "@/lib/db";
import { ProjectForm } from "@/features/projects/components/project-form";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("newProjectTitle") };
}

export default async function NewProjectPage() {
  const user = await pageRequireVerifiedStudent();
  const memberships = await db.spaceMembership.findMany({
    where: { userId: user.id },
    include: { space: { select: { id: true, name: true } } },
  });
  const t = await getTranslations("projectForm");

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <h1 className="text-title">{t("createTitle")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("createSubtitle")}
        </p>
      </div>
      <ProjectForm spaces={memberships.map((m) => m.space)} />
    </div>
  );
}
