import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { pageRequireRole } from "@/lib/auth/guards";
import { getUsersForAdmin } from "@/features/moderation/queries";
import { UserAvatar } from "@/components/user-avatar";
import { UserDisplayName } from "@/components/user-display-name";
import { Badge } from "@/components/ui/badge";
import { SearchX } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { adminRoleLabel, adminStatusLabel } from "@/lib/admin-user-labels";
import { UserControls } from "@/features/moderation/components/user-controls";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const me = await pageRequireRole("MODERATOR");
  const { q } = await searchParams;
  const users = await getUsersForAdmin(q);
  const isAdmin = me.role === "ADMIN";
  const t = await getTranslations("admin.user");
  const tAdmin = await getTranslations("admin");

  const statusVariant = (s: string) =>
    s === "ACTIVE" ? "success" : s === "SUSPENDED" ? "warning" : "destructive";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <form className="w-full max-w-sm" action="/admin/users">
        <Input
          name="q"
          defaultValue={q ?? ""}
          placeholder={t("searchPlaceholder")}
        />
      </form>

      {users.length === 0 ? (
        <EmptyState icon={SearchX} title={tAdmin("emptyResults")} />
      ) : (
      <div className="min-w-0 md:overflow-hidden md:rounded-2xl md:border md:border-border md:bg-card">
        <Table stackOnMobile>
          <TableHeader>
            <TableRow>
              <TableHead>{t("name")}</TableHead>
              <TableHead>{t("role")}</TableHead>
              <TableHead>{t("status")}</TableHead>
              <TableHead className="text-right" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map((u) => (
              <TableRow key={u.id}>
                <TableCell label={t("name")}>
                  <div className="flex min-w-0 items-center gap-3">
                    <UserAvatar
                      name={u.profile?.name ?? u.email}
                      src={u.profile?.avatarUrl}
                      className="size-9"
                    />
                    <div className="min-w-0">
                      {u.profile ? (
                        <Link
                          href={`/u/${u.profile.username}`}
                          className="truncate text-sm font-medium hover:text-primary"
                        >
                          <UserDisplayName
                            name={u.profile.name}
                            username={u.profile.username}
                            className="truncate text-sm font-medium"
                          />
                        </Link>
                      ) : (
                        <span className="text-sm font-medium text-muted-foreground">
                          -
                        </span>
                      )}
                      <p className="truncate text-xs text-muted-foreground">
                        {u.email}
                      </p>
                    </div>
                  </div>
                </TableCell>
                <TableCell label={t("role")}>
                  <Badge variant="outline" className="text-caption">
                    {adminRoleLabel(t, u.role)}
                  </Badge>
                </TableCell>
                <TableCell label={t("status")}>
                  <Badge variant={statusVariant(u.status)}>
                    {adminStatusLabel(t, u.status)}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  {(u.role !== "ADMIN" || isAdmin) && u.id !== me.id && (
                    <UserControls
                      userId={u.id}
                      currentRole={u.role}
                      targetRole={u.role}
                      isAdmin={isAdmin}
                    />
                  )}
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
