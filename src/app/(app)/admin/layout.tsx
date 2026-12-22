import { getTranslations } from "next-intl/server";
import { pageRequireRole } from "@/lib/auth/guards";
import { AdminNav } from "@/features/admin/components/admin-nav";
import { PageHeader } from "@/components/page-header";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await pageRequireRole("MODERATOR");
  const t = await getTranslations("admin");
  const isAdmin = user.role === "ADMIN";

  const tabs = [
    { href: "/admin", label: t("overview") },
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
    <div className="mx-auto flex w-full max-w-[72rem] flex-1 flex-col">
      <PageHeader title={t("title")} className="mb-4 sm:mb-5" />
      <div className="mb-6 shrink-0">
        <AdminNav tabs={tabs} />
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  );
}
