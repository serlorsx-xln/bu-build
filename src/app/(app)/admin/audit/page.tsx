import { getTranslations } from "next-intl/server";
import { pageRequireRole } from "@/lib/auth/guards";
import { getAuditLogs } from "@/features/admin/queries";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { TimeAgo } from "@/components/time-ago";
import { UserDisplayName } from "@/components/user-display-name";
import { ScrollText } from "lucide-react";

export default async function AdminAuditPage() {
  await pageRequireRole("MODERATOR");
  const logs = await getAuditLogs();
  const t = await getTranslations("admin.audit");

  if (logs.length === 0) {
    return <EmptyState icon={ScrollText} title={t("empty")} />;
  }

  return (
    <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {logs.map((log) => (
        <div key={log.id} className="flex flex-wrap items-center gap-x-2.5 gap-y-1 px-4 py-2.5 text-sm">
          <Badge variant="outline">
            {t(`actions.${log.action}` as "actions.project.create")}
          </Badge>
          {log.entity && (
            <span className="text-muted-foreground">
              {log.entity}
              {log.entityId && (
                <span className="ml-1.5 font-mono text-xs">{log.entityId.slice(0, 8)}</span>
              )}
            </span>
          )}
          {log.user?.profile && (
            <span className="text-muted-foreground">
              <UserDisplayName
                name={log.user.profile.name}
                username={log.user.profile.username}
              />
            </span>
          )}
          <TimeAgo
            date={log.createdAt}
            className="ml-auto text-xs text-muted-foreground"
          />
        </div>
      ))}
    </div>
  );
}
