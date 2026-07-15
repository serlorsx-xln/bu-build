import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getSpacesForAdmin } from "@/features/admin/queries";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { SpaceControls } from "@/features/admin/components/space-controls";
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

export default async function AdminSpacesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const spaces = await getSpacesForAdmin(q);
  const t = await getTranslations("admin.space");
  const tAdmin = await getTranslations("admin");

  return (
    <div className="space-y-4">
      <form action="/admin/spaces">
        <Input
          name="q"
          defaultValue={q ?? ""}
          placeholder={t("searchPlaceholder")}
          className="max-w-xs"
        />
      </form>

      {spaces.length === 0 ? (
        <EmptyState icon={SearchX} title={tAdmin("emptyResults")} />
      ) : (
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("name")}</TableHead>
              <TableHead>{t("members")}</TableHead>
              <TableHead>{t("projects")}</TableHead>
              <TableHead>{t("date")}</TableHead>
              <TableHead className="text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {spaces.map((s) => (
              <TableRow key={s.id}>
                <TableCell>
                  <Link
                    href={`/spaces/${s.slug}`}
                    className="font-medium hover:text-primary"
                  >
                    {s.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">/{s.slug}</p>
                </TableCell>
                <TableCell>{s._count.memberships}</TableCell>
                <TableCell>{s._count.projects}</TableCell>
                <TableCell>
                  <TimeAgo date={s.createdAt} className="text-xs text-muted-foreground" />
                </TableCell>
                <TableCell className="text-right">
                  <SpaceControls spaceId={s.id} />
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
