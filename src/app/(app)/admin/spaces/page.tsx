import Link from "next/link";
import { pageRequireRole } from "@/lib/auth/guards";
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
  await pageRequireRole("MODERATOR");
  const { q } = await searchParams;
  const spaces = await getSpacesForAdmin(q);
  const t = await getTranslations("admin.space");
  const tAdmin = await getTranslations("admin");

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <form action="/admin/spaces" className="w-full max-w-sm">
        <Input
          name="q"
          defaultValue={q ?? ""}
          placeholder={t("searchPlaceholder")}
        />
      </form>

      {spaces.length === 0 ? (
        <EmptyState icon={SearchX} title={tAdmin("emptyResults")} />
      ) : (
      <div className="min-w-0 md:overflow-hidden md:rounded-2xl md:border md:border-border md:bg-card">
        <Table stackOnMobile>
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
                <TableCell label={t("name")}>
                  <Link
                    href={`/spaces/${s.slug}`}
                    className="break-words font-medium hover:text-primary"
                  >
                    {s.name}
                  </Link>
                  <p className="text-xs text-muted-foreground">/{s.slug}</p>
                </TableCell>
                <TableCell label={t("members")}>{s._count.memberships}</TableCell>
                <TableCell label={t("projects")}>{s._count.projects}</TableCell>
                <TableCell label={t("date")}>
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
