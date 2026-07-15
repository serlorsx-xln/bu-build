import Link from "next/link";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageRequireVerifiedStudent } from "@/lib/auth/guards";
import { getAuthorProjects } from "@/features/projects/queries";
import { ProjectCard } from "@/features/projects/components/project-card";
import { FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("myProjects");
  return { title: t("title") };
}

export default async function MyProjectsPage() {
  const user = await pageRequireVerifiedStudent();
  const projects = await getAuthorProjects(user.id);
  const t = await getTranslations("myProjects");

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-title">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Button asChild>
          <Link href="/new">{t("newProject")}</Link>
        </Button>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title={t("empty")}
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
    </div>
  );
}
