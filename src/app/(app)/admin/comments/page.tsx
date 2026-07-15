import Link from "next/link";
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
  const { q, removed } = await searchParams;
  const comments = await getCommentsForAdmin({
    q,
    removed: removed === "1" ? true : removed === "0" ? false : undefined,
  });
  const t = await getTranslations("admin.comment");
  const tAdmin = await getTranslations("admin");

  return (
    <div className="space-y-4">
      <form className="flex flex-wrap gap-2" action="/admin/comments">
        <Input
          name="q"
          defaultValue={q ?? ""}
          placeholder={t("searchPlaceholder")}
          className="max-w-xs"
        />
        <select
          name="removed"
          defaultValue={removed ?? ""}
          className="h-9 rounded-md border border-border bg-background px-3 text-sm"
        >
          <option value="">{t("all")}</option>
          <option value="0">{t("active")}</option>
          <option value="1">{t("removedFilter")}</option>
        </select>
        <button
          type="submit"
          className="rounded-md border border-border px-3 text-sm hover:bg-accent/40"
        >
          {t("filter")}
        </button>
      </form>

      {comments.length === 0 ? (
        <EmptyState icon={SearchX} title={tAdmin("emptyResults")} />
      ) : (
      <div className="overflow-x-auto">
        <Table>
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
                <TableCell className="max-w-xs">
                  <p className="truncate text-sm">{c.body}</p>
                  {c.removed && (
                    <Badge variant="destructive" className="mt-1">
                      {t("removedFilter")}
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {c.author.profile ? (
                    <UserDisplayName
                      name={c.author.profile.name}
                      username={c.author.profile.username}
                    />
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell>
                  <Link
                    href={`/projects/${c.project.slug}`}
                    className="text-sm hover:text-primary"
                  >
                    {c.project.title}
                  </Link>
                </TableCell>
                <TableCell>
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
