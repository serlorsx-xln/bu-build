import Link from "next/link";
import { pageRequireRole } from "@/lib/auth/guards";
import { getTranslations } from "next-intl/server";
import { getCommentsForAdmin } from "@/features/admin/queries";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { CommentControls } from "@/features/admin/components/comment-controls";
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

export default async function AdminCommentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; removed?: string }>;
}) {
  await pageRequireRole("MODERATOR");
  const { q, removed } = await searchParams;
  const comments = await getCommentsForAdmin({
    q,
    removed: removed === "1" ? true : removed === "0" ? false : undefined,
  });
  const t = await getTranslations("admin.comment");
  const tAdmin = await getTranslations("admin");

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <form className="flex flex-wrap gap-2" action="/admin/comments">
        <Input
          name="q"
          defaultValue={q ?? ""}
          placeholder={t("searchPlaceholder")}
          className="w-full min-w-0 sm:w-auto sm:max-w-xs"
        />
        <select
          name="removed"
          defaultValue={removed ?? ""}
          className="h-9 min-w-0 rounded-lg border border-input bg-card px-3 text-sm shadow-soft outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20"
        >
          <option value="">{t("all")}</option>
          <option value="0">{t("active")}</option>
          <option value="1">{t("removedFilter")}</option>
        </select>
        <button
          type="submit"
          className="h-9 rounded-lg border border-border-strong bg-card px-3.5 text-sm font-medium shadow-soft hover:bg-accent"
        >
          {t("filter")}
        </button>
      </form>

      {comments.length === 0 ? (
        <EmptyState icon={SearchX} title={tAdmin("emptyResults")} />
      ) : (
      <div className="min-w-0 md:overflow-hidden md:rounded-2xl md:border md:border-border md:bg-card">
        <Table stackOnMobile>
          <TableHeader>
            <TableRow>
              <TableHead>{t("body")}</TableHead>
              <TableHead>{t("author")}</TableHead>
              <TableHead>{t("project")}</TableHead>
              <TableHead>{t("date")}</TableHead>
              <TableHead className="text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {comments.map((c) => (
              <TableRow key={c.id}>
                <TableCell label={t("body")} className="max-w-none md:max-w-xs">
                  <p className="line-clamp-3 text-sm md:truncate">{c.body}</p>
                  {c.removed && (
                    <Badge variant="destructive" className="mt-1">
                      {t("removedFilter")}
                    </Badge>
                  )}
                </TableCell>
                <TableCell label={t("author")} className="text-sm text-muted-foreground">
                  {c.author.profile ? (
                    <UserDisplayName
                      name={c.author.profile.name}
                      username={c.author.profile.username}
                    />
                  ) : (
                    "-"
                  )}
                </TableCell>
                <TableCell label={t("project")}>
                  <Link
                    href={`/projects/${c.project.slug}`}
                    className="break-words text-sm hover:text-primary"
                  >
                    {c.project.title}
                  </Link>
                </TableCell>
                <TableCell label={t("date")}>
                  <TimeAgo date={c.createdAt} className="text-xs text-muted-foreground" />
                </TableCell>
                <TableCell className="text-right">
                  <CommentControls commentId={c.id} removed={c.removed} />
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
