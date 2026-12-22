import Link from "next/link";
import { pageRequireRole } from "@/lib/auth/guards";
import { getTranslations } from "next-intl/server";
import { getProjectsForAdmin } from "@/features/admin/queries";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { ProjectControls } from "@/features/admin/components/project-controls";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TimeAgo } from "@/components/time-ago";
import { UserDisplayName } from "@/components/user-display-name";
import type { ProjectStatus } from "@prisma/client";

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string }>;
}) {
  await pageRequireRole("MODERATOR");
  const { q, status } = await searchParams;
  const projects = await getProjectsForAdmin({
    q,
    status: status as ProjectStatus | undefined,
  });
  const t = await getTranslations("admin.project");
  const tAdmin = await getTranslations("admin");

  const statusVariant = (s: string) =>
    s === "PUBLISHED" ? "success" : s === "REMOVED" ? "destructive" : "secondary";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <form className="flex flex-wrap gap-2" action="/admin/projects">
        <Input
          name="q"
          defaultValue={q ?? ""}
          placeholder={t("searchPlaceholder")}
          className="w-full min-w-0 sm:w-auto sm:max-w-xs"
        />
        <select
          name="status"
          defaultValue={status ?? ""}
          className="h-9 min-w-0 rounded-lg border border-input bg-card px-3 text-sm shadow-soft outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20"
        >
          <option value="">{t("allStatuses")}</option>
          <option value="PUBLISHED">{t("status.PUBLISHED")}</option>
          <option value="DRAFT">{t("status.DRAFT")}</option>
          <option value="ARCHIVED">{t("status.ARCHIVED")}</option>
          <option value="REMOVED">{t("status.REMOVED")}</option>
        </select>
        <button
          type="submit"
          className="h-9 rounded-lg border border-border-strong bg-card px-3.5 text-sm font-medium shadow-soft hover:bg-accent"
        >
          {t("filter")}
        </button>
      </form>

      {projects.length === 0 ? (
        <EmptyState icon={SearchX} title={tAdmin("emptyResults")} />
      ) : (
      <div className="min-w-0 md:overflow-hidden md:rounded-2xl md:border md:border-border md:bg-card">
        <Table stackOnMobile>
          <TableHeader>
            <TableRow>
              <TableHead>{t("titleCol")}</TableHead>
              <TableHead>{t("author")}</TableHead>
              <TableHead>{t("statusCol")}</TableHead>
              <TableHead>{t("date")}</TableHead>
              <TableHead className="text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {projects.map((p) => (
              <TableRow key={p.id}>
                <TableCell label={t("titleCol")}>
                  <Link
                    href={`/projects/${p.slug}`}
                    className="break-words font-medium hover:text-primary"
                  >
                    {p.title}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {p.viewCount} {t("viewsCol")} · {p._count.comments}{" "}
                    {t("comments")} · {p._count.interests} {t("interested")}
                    {p.featuredAt ? ` · ${t("featured")}` : ""}
                    {p.pinnedUntil && p.pinnedUntil > new Date()
                      ? ` · ${t("pinned")}`
                      : ""}
                  </p>
                </TableCell>
                <TableCell label={t("author")} className="text-sm text-muted-foreground">
                  {p.author.profile ? (
                    <UserDisplayName
                      name={p.author.profile.name}
                      username={p.author.profile.username}
                    />
                  ) : (
                    "-"
                  )}
                </TableCell>
                <TableCell label={t("statusCol")}>
                  <Badge variant={statusVariant(p.status)}>
                    {t(`status.${p.status}`)}
                  </Badge>
                </TableCell>
                <TableCell label={t("date")}>
                  <TimeAgo date={p.createdAt} className="text-xs text-muted-foreground" />
                </TableCell>
                <TableCell className="text-right">
                  <ProjectControls
                    projectId={p.id}
                    status={p.status}
                    featuredAt={p.featuredAt}
                    pinnedUntil={p.pinnedUntil}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      )}
    </div>
  );
}
