import Link from "next/link";
import { pageRequireRole } from "@/lib/auth/guards";
import { getTranslations } from "next-intl/server";
import { ShieldCheck } from "lucide-react";
import { getReports, resolveReportTarget } from "@/features/moderation/queries";
import { REPORT_REASONS } from "@/features/moderation/schema";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { ReportActions } from "@/features/moderation/components/report-actions";
import { MessageReportContext } from "@/features/admin/components/message-report-context";
import { TimeAgo } from "@/components/time-ago";
import { UserDisplayName } from "@/components/user-display-name";

export default async function AdminReportsPage() {
  await pageRequireRole("MODERATOR");
  const reports = await getReports();
  const enriched = await Promise.all(
    reports.map(async (r) => ({
      ...r,
      target: await resolveReportTarget(r.targetType, r.targetId),
    })),
  );
  const t = await getTranslations("admin.report");
  const treport = await getTranslations("report");

  const reasonLabel = (reason: string) => {
    if ((REPORT_REASONS as readonly string[]).includes(reason)) {
      return treport(`reasons.${reason}` as "reasons.spam");
    }
    return reason;
  };

  const open = enriched.filter(
    (r) => r.status === "OPEN" || r.status === "REVIEWING",
  );
  const closed = enriched.filter(
    (r) => r.status === "RESOLVED" || r.status === "DISMISSED",
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-8">
      <section className="flex min-h-0 flex-1 flex-col">
        <h2 className="mb-3 shrink-0 text-sm text-muted-foreground">
          {t("open")} ({open.length})
        </h2>
        {open.length === 0 ? (
          <EmptyState icon={ShieldCheck} title={t("empty")} />
        ) : (
          <div className="space-y-3">
            {open.map((r) => (
              <Card key={r.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="destructive">{reasonLabel(r.reason)}</Badge>
                      <Badge variant="outline">
                        {t(`targetTypes.${r.targetType}` as "targetTypes.PROJECT")}
                      </Badge>
                      <TimeAgo
                        date={r.createdAt}
                        className="text-xs text-muted-foreground"
                      />
                    </div>
                    <p className="mt-2 text-sm">
                      {t("target")}:{" "}
                      {r.target.href ? (
                        <Link
                          href={r.target.href}
                          className="font-medium text-primary hover:underline"
                        >
                          {r.target.label}
                        </Link>
                      ) : (
                        <span className="font-medium">{r.target.label}</span>
                      )}
                    </p>
                    {r.details && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        “{r.details}”
                      </p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">
                      {t("reporter")}:{" "}
                      {r.reporter.profile ? (
                        <UserDisplayName
                          name={r.reporter.profile.name}
                          username={r.reporter.profile.username}
                        />
                      ) : (
                        "-"
                      )}
                    </p>
                    {r.targetType === "MESSAGE" && (
                      <MessageReportContext messageId={r.targetId} />
                    )}
                  </div>
                  <ReportActions
                    reportId={r.id}
                    targetType={r.targetType}
                    targetId={r.targetId}
                    canRemove={
                      r.targetType === "PROJECT" ||
                      r.targetType === "COMMENT" ||
                      r.targetType === "MESSAGE" ||
                      r.targetType === "SPACE"
                    }
                  />
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {closed.length > 0 && (
        <section>
          <h2 className="mb-3 text-sm text-muted-foreground">{t("resolved")}</h2>
          <div className="divide-y divide-border/60">
            {closed.slice(0, 20).map((r) => (
              <div
                key={r.id}
                className="flex items-center gap-3 py-3 text-sm"
              >
                <Badge
                  variant={r.status === "RESOLVED" ? "success" : "secondary"}
                >
                  {r.status === "RESOLVED" ? t("resolved") : t("dismissed")}
                </Badge>
                <span className="truncate text-muted-foreground">
                  {reasonLabel(r.reason)} · {r.target.label}
                </span>
                <TimeAgo
                  date={r.updatedAt}
                  className="ml-auto shrink-0 text-xs text-muted-foreground"
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
