import { getTranslations } from "next-intl/server";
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
  const { status } = await searchParams;
  const requests = await getCollabRequestsForAdmin(status);
  const t = await getTranslations("admin.request");
  const tc = await getTranslations("collab");
  const tAdmin = await getTranslations("admin");

  return (
    <div className="space-y-4">
      <form className="flex gap-2" action="/admin/requests">
        <select
          name="status"
          defaultValue={status ?? ""}
          className="h-9 rounded-md border border-border bg-background px-3 text-sm"
        >
          <option value="">{t("allStatuses")}</option>
          <option value="PENDING">{tc("pending")}</option>
          <option value="ACCEPTED">{tc("accepted")}</option>
          <option value="DECLINED">{tc("declined")}</option>
          <option value="WITHDRAWN">{tc("withdrawn")}</option>
        </select>
        <button
          type="submit"
          className="rounded-md border border-border px-3 text-sm hover:bg-accent/40"
        >
          {t("filter")}
        </button>
      </form>

      {requests.length === 0 ? (
        <EmptyState icon={SearchX} title={tAdmin("emptyResults")} />
      ) : (
      <div className="overflow-x-auto">
        <Table>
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
                <TableCell className="text-sm">
                  {r.from.profile ? (
                    <UserDisplayName
                      name={r.from.profile.name}
                      username={r.from.profile.username}
                    />
                  ) : (
                    "—"
                  )}
                </TableCell>
                <TableCell>
                  <Link
                    href={`/projects/${r.project.slug}`}
                    className="text-sm hover:text-primary"
                  >
                    {r.project.title}
                  </Link>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {tc(`types.${r.type}` as "types.JOIN")}
                </TableCell>
                <TableCell>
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
                <TableCell>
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
