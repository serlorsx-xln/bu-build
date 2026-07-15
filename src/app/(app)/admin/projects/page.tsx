import Link from "next/link";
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
    <div className="space-y-4">
      <form className="flex flex-wrap gap-2" action="/admin/projects">
        <Input
          name="q"
          defaultValue={q ?? ""}
          placeholder={t("searchPlaceholder")}
          className="max-w-xs"
        />
        <select
          name="status"
          defaultValue={status ?? ""}
          className="h-9 rounded-md border border-border bg-background px-3 text-sm"
        >
          <option value="">{t("allStatuses")}</option>
          <option value="PUBLISHED">{t("status.PUBLISHED")}</option>
          <option value="DRAFT">{t("status.DRAFT")}</option>
          <option value="ARCHIVED">{t("status.ARCHIVED")}</option>
          <option value="REMOVED">{t("status.REMOVED")}</option>
        </select>
        <button
          type="submit"
          className="rounded-md border border-border px-3 text-sm hover:bg-accent/40"
        >
          {t("filter")}
        </button>
      </form>

      {projects.length === 0 ? (
        <EmptyState icon={SearchX} title={tAdmin("emptyResults")} />
      ) : (
      <div className="overflow-x-auto">
        <Table>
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
                <TableCell>
                  <Link
                    href={`/projects/${p.slug}`}
                    className="font-medium hover:text-primary"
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
                <TableCell className="text-sm text-muted-foreground">
                  {p.author.profile ? (
                    <UserDisplayName
                      name={p.author.profile.name}
                      username={p.author.profile.username}
                    />
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariant(p.status)}>
                    {t(`status.${p.status}`)}
                  </Badge>
                </TableCell>
                <TableCell>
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
