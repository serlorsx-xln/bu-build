import Link from "next/link";
import { getTranslations } from "next-intl/server";
import {
  FileText,
  Flag,
  FolderGit2,
  MessageSquare,
  GraduationCap,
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
  const user = await pageRequireRole("MODERATOR");
  const isAdmin = user.role === "ADMIN";
  const [stats, distribution] = await Promise.all([
    getAdminStats(),
    getCategoryDistribution(),
  ]);
  const maxCount = Math.max(1, ...distribution.map((d) => d.count));
  const t = await getTranslations("admin");
  const tcat = await getTranslations("categories");

  const cards = [
    { label: t("stats.users"), value: stats.users, icon: Users },
    { label: t("user.roleStudent"), value: stats.students, icon: GraduationCap },
    { label: t("stats.projects"), value: stats.projects, icon: FolderGit2 },
    { label: t("stats.comments"), value: stats.comments, icon: FileText },
    { label: t("stats.spaces"), value: stats.spaces, icon: Layers },
    { label: t("stats.messages"), value: stats.messages, icon: MessageSquare },
    { label: t("stats.newUsers"), value: stats.newToday, icon: UserPlus },
  ];

  const quickLinks = [
    { href: "/admin/projects", label: t("projects") },
    { href: "/admin/comments", label: t("comments") },
    { href: "/admin/spaces", label: t("spaces") },
    { href: "/admin/users", label: t("users") },
    { href: "/admin/reports", label: t("reports") },
    ...(isAdmin
      ? [{ href: "/admin/taxonomy", label: t("taxonomyTab") }]
      : []),
    { href: "/admin/requests", label: t("requests") },
    { href: "/admin/audit", label: t("auditTab") },
    { href: "/admin/moderation", label: t("moderation") },
  ];

  return (
    <div className="space-y-8">
      {stats.openReports > 0 && (
        <Link
          href="/admin/reports"
          className="flex items-center gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm"
        >
          <Flag className="size-5 text-destructive" />
          <span className="font-semibold text-destructive">
            {stats.openReports} {t("stats.reports")}
          </span>
        </Link>
      )}

      <section>
        <h2 className="mb-3 text-sm text-muted-foreground">{t("quickLinks")}</h2>
        <div className="grid grid-cols-1 gap-3 xs:grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          {quickLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent/40 hover:text-foreground"
          >
            {link.label}
          </Link>
        ))}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label} className="p-4">
            <c.icon className="mb-2 size-4 text-muted-foreground" />
            <p className="text-2xl font-bold tracking-tight">{c.value}</p>
            <p className="text-xs text-muted-foreground">{c.label}</p>
          </Card>
        ))}
      </div>

      <section>
        <h2 className="mb-3 text-sm text-muted-foreground">{t("byCategory")}</h2>
        <Card className="space-y-3 p-5">
          {distribution.length === 0 && (
            <p className="text-sm text-muted-foreground">{t("noProjects")}</p>
          )}
          {distribution.map((d) => (
            <div key={d.slug} className="flex min-w-0 items-center gap-2 sm:gap-3">
              <span className="flex w-20 shrink-0 items-center gap-1.5 text-sm sm:w-28">
                <CategoryIcon slug={d.slug} className="size-3.5 text-muted-foreground" />
                {tcat(d.slug)}
              </span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-primary"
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
