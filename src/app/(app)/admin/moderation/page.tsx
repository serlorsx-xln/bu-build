import { getTranslations } from "next-intl/server";
import { pageRequireRole } from "@/lib/auth/guards";
import { ScrollText } from "lucide-react";
import { getModerationLogs } from "@/features/moderation/queries";
import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { TimeAgo } from "@/components/time-ago";

export default async function AdminModerationPage() {
  await pageRequireRole("MODERATOR");
  const logs = await getModerationLogs();
  const t = await getTranslations("admin.log");

  if (logs.length === 0) {
    return <EmptyState icon={ScrollText} title={t("empty")} />;
  }

  return (
    <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
      {logs.map((log) => {
        // Feature/pin changes are stored as WARN with a note; the note is the
        // real description, so show it instead of a misleading "Warning".
        const isNote = log.action === "WARN" && !!log.notes;
        return (
          <li
            key={log.id}
            className="flex flex-col gap-1 px-4 py-3 text-sm sm:flex-row sm:items-center sm:gap-4"
          >
            <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-medium">
                {isNote ? log.notes : t(`actions.${log.action}` as "actions.WARN")}
              </span>
              <span className="min-w-0 truncate text-muted-foreground">
                {t(`targets.${log.targetType}` as "targets.PROJECT")}{" "}
                {log.target ? (
                  <Link href={log.target.href} className="text-foreground/80 hover:underline">
                    {log.target.label}
                  </Link>
                ) : (
                  <span className="font-mono text-xs">{log.targetId.slice(0, 8)}</span>
                )}
              </span>
              {!isNote && log.notes && (
                <span className="w-full truncate text-muted-foreground sm:w-auto">
                  {log.notes}
                </span>
              )}
            </div>
            <span className="flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
              {log.moderator.profile?.name ?? t("unknownModerator")}
              <span aria-hidden>·</span>
              <TimeAgo date={log.createdAt} />
            </span>
          </li>
        );
      })}
    </ul>
  );
}
