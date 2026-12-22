import { getTranslations } from "next-intl/server";
import { pageRequireRole } from "@/lib/auth/guards";
import { getCollabRequestsForAdmin } from "@/features/admin/queries";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { RequestControls } from "@/features/admin/components/request-controls";
import { Badge } from "@/components/ui/badge";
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
import Link from "next/link";

export default async function AdminRequestsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await pageRequireRole("MODERATOR");
  const { status } = await searchParams;
  const requests = await getCollabRequestsForAdmin(status);
  const t = await getTranslations("admin.request");
  const tc = await getTranslations("collab");
  const tAdmin = await getTranslations("admin");

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <form className="flex flex-wrap gap-2" action="/admin/requests">
        <select
          name="status"
          defaultValue={status ?? ""}
          className="h-9 min-w-0 rounded-lg border border-input bg-card px-3 text-sm shadow-soft outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20"
        >
          <option value="">{t("allStatuses")}</option>
          <option value="PENDING">{tc("pending")}</option>
          <option value="ACCEPTED">{tc("accepted")}</option>
          <option value="DECLINED">{tc("declined")}</option>
          <option value="WITHDRAWN">{tc("withdrawn")}</option>
        </select>
        <button
          type="submit"
          className="h-9 rounded-lg border border-border-strong bg-card px-3.5 text-sm font-medium shadow-soft hover:bg-accent"
        >
          {t("filter")}
        </button>
      </form>

      {requests.length === 0 ? (
        <EmptyState icon={SearchX} title={tAdmin("emptyResults")} />
      ) : (
      <div className="min-w-0 md:overflow-hidden md:rounded-2xl md:border md:border-border md:bg-card">
        <Table stackOnMobile>
          <TableHeader>
            <TableRow>
              <TableHead>{t("from")}</TableHead>
              <TableHead>{t("project")}</TableHead>
              <TableHead>{t("type")}</TableHead>
              <TableHead>{t("status")}</TableHead>
              <TableHead>{t("date")}</TableHead>
              <TableHead className="text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {requests.map((r) => (
              <TableRow key={r.id}>
                <TableCell label={t("from")} className="text-sm">
                  {r.from.profile ? (
                    <UserDisplayName
                      name={r.from.profile.name}
                      username={r.from.profile.username}
                    />
                  ) : (
                    "-"
                  )}
                </TableCell>
                <TableCell label={t("project")}>
                  <Link
                    href={`/projects/${r.project.slug}`}
                    className="break-words text-sm hover:text-primary"
                  >
                    {r.project.title}
                  </Link>
                </TableCell>
                <TableCell label={t("type")} className="text-sm text-muted-foreground">
                  {tc(`types.${r.type}` as "types.JOIN")}
                </TableCell>
                <TableCell label={t("status")}>
                  <Badge variant="secondary">
                    {r.status === "PENDING"
                      ? tc("pending")
                      : r.status === "ACCEPTED"
                        ? tc("accepted")
                        : r.status === "DECLINED"
                          ? tc("declined")
                          : tc("withdrawn")}
                  </Badge>
                </TableCell>
                <TableCell label={t("date")}>
                  <TimeAgo date={r.createdAt} className="text-xs text-muted-foreground" />
                </TableCell>
                <TableCell className="text-right">
                  <RequestControls requestId={r.id} status={r.status} />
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
