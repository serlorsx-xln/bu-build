import Link from "next/link";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageRequireVerifiedStudent } from "@/lib/auth/guards";
import { getAuthorProjects } from "@/features/projects/queries";
import { ProjectCard } from "@/features/projects/components/project-card";
import { FolderOpen, Plus } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { PageFrame } from "@/components/page-frame";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("myProjects");
  return { title: t("title") };
}

export default async function MyProjectsPage() {
  const user = await pageRequireVerifiedStudent();
  const projects = await getAuthorProjects(user.id);
  const t = await getTranslations("myProjects");

  return (
    <PageFrame width="medium">
      <PageHeader
        title={t("title")}
        actions={
          <Button asChild>
            <Link href="/new">
              <Plus className="size-4" /> {t("newProject")}
            </Link>
          </Button>
        }
      />

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title={t("empty")}
          description={t("emptyBody")}
          action={
            <Button asChild>
              <Link href="/new">{t("emptyCta")}</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} variant="owner" />
          ))}
        </div>
      )}
    </PageFrame>
  );
}
