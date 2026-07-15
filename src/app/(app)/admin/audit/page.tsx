import { getTranslations } from "next-intl/server";
import { getAuditLogs } from "@/features/admin/queries";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { TimeAgo } from "@/components/time-ago";
import { UserDisplayName } from "@/components/user-display-name";
import { ScrollText } from "lucide-react";

export default async function AdminAuditPage() {
  const logs = await getAuditLogs();
  const t = await getTranslations("admin.audit");

  if (logs.length === 0) {
    return <EmptyState icon={ScrollText} title={t("empty")} />;
  }

  return (
    <div className="divide-y divide-border/60">
      {logs.map((log) => (
        <div key={log.id} className="flex flex-wrap items-start gap-2 py-3 text-sm">
          <Badge variant="outline">
            {t(`actions.${log.action}` as "actions.project.create")}
          </Badge>
          {log.entity && (
            <span className="text-muted-foreground">
              {log.entity}
              {log.entityId ? ` · ${log.entityId.slice(0, 8)}` : ""}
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
