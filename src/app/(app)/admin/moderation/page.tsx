import { getTranslations } from "next-intl/server";
import { ScrollText } from "lucide-react";
import { getModerationLogs } from "@/features/moderation/queries";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { TimeAgo } from "@/components/time-ago";
import { UserDisplayName } from "@/components/user-display-name";

export default async function AdminModerationPage() {
  const logs = await getModerationLogs();
  const t = await getTranslations("admin.log");

  if (logs.length === 0) {
    return <EmptyState icon={ScrollText} title={t("empty")} />;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card">
      <div className="divide-y divide-border">
        {logs.map((log) => (
          <div key={log.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-sm">
            <Badge variant="outline" className="shrink-0">
              {t(`actions.${log.action}` as "actions.WARN")}
            </Badge>
            <span className="shrink-0 text-muted-foreground">
              {t(`targets.${log.targetType}` as "targets.PROJECT")} ·{" "}
              {log.targetId.slice(0, 8)}
            </span>
            {log.notes && (
              <span className="min-w-0 flex-1 truncate text-muted-foreground">
                — {log.notes}
              </span>
            )}
            <span className="ml-auto flex min-w-0 shrink-0 items-center gap-1 text-xs text-muted-foreground">
              {log.moderator.profile ? (
                <UserDisplayName
                  name={log.moderator.profile.name}
                  username={log.moderator.profile.username}
                />
              ) : (
                t("unknownModerator")
              )}{" "}
              · <TimeAgo date={log.createdAt} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
