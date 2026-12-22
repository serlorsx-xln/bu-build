import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  FileText,
  Flag,
  FolderGit2,
  MessageSquare,
  UserPlus,
  Users,
  Layers,
} from "lucide-react";
import {
  getAdminStats,
  getCategoryDistribution,
} from "@/features/moderation/queries";
import { pageRequireRole } from "@/lib/auth/guards";
import { Card } from "@/components/ui/card";
import { CategoryIcon } from "@/components/category-icon";

export default async function AdminOverviewPage() {
  await pageRequireRole("MODERATOR");
  const [stats, distribution] = await Promise.all([
    getAdminStats(),
    getCategoryDistribution(),
  ]);
  const maxCount = Math.max(1, ...distribution.map((d) => d.count));
  const t = await getTranslations("admin");
  const tcat = await getTranslations("categories");

  const cards = [
    { label: t("stats.users"), value: stats.users, icon: Users },
    { label: t("stats.projects"), value: stats.projects, icon: FolderGit2 },
    { label: t("stats.comments"), value: stats.comments, icon: FileText },
    { label: t("stats.spaces"), value: stats.spaces, icon: Layers },
    { label: t("stats.messages"), value: stats.messages, icon: MessageSquare },
    { label: t("stats.newUsers"), value: stats.newToday, icon: UserPlus },
  ];

  return (
    <div className="space-y-8">
      {stats.openReports > 0 && (
        <Link
          href="/admin/reports"
          className="flex items-center gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm"
        >
          <Flag className="size-5 text-destructive" />
          <span className="font-semibold text-destructive">
            {stats.openReports} {t("stats.reports")}
          </span>
        </Link>
      )}

      <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-border bg-card sm:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className="-mb-px -mr-px border-b border-r border-border px-4 py-4 sm:px-5"
          >
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <c.icon className="size-3.5" />
              {c.label}
            </dt>
            <dd className="mt-1.5 text-[1.75rem] font-semibold leading-none tracking-[-0.03em] tabular-nums">
              {c.value}
            </dd>
          </div>
        ))}
      </dl>

      <section>
        <h2 className="mb-3 text-[1.0625rem] font-semibold tracking-[-0.02em]">{t("byCategory")}</h2>
        <Card className="space-y-3 p-5">
          {distribution.length === 0 && (
            <p className="text-sm text-muted-foreground">{t("noProjects")}</p>
          )}
          {distribution.map((d) => (
            <div key={d.slug} className="flex min-w-0 items-center gap-2 sm:gap-3">
              <span className="flex w-24 min-w-0 shrink-0 items-center gap-1.5 truncate text-sm sm:w-28">
                <span className="shrink-0 text-muted-foreground">
                  <CategoryIcon slug={d.slug} />
                </span>
                {tcat(d.slug)}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-foreground/75"
                  style={{ width: `${(d.count / maxCount) * 100}%` }}
                />
              </div>
              <span className="w-8 text-right text-sm tabular-nums text-muted-foreground">
                {d.count}
              </span>
            </div>
          ))}
        </Card>
      </section>
    </div>
  );
}
