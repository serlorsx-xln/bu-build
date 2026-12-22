import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageRequireUser } from "@/lib/auth/guards";
import { getNotifications } from "@/features/notifications/queries";
import { NotificationList } from "@/features/notifications/components/notification-list";
import type { NotificationI18nData } from "@/features/notifications/notification-i18n-keys";
import { PageFrame } from "@/components/page-frame";
import { PageHeader } from "@/components/page-header";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("notificationsTitle") };
}

export default async function NotificationsPage() {
  const user = await pageRequireUser();
  const notifications = await getNotifications(user.id);
  const t = await getTranslations("notifications");

  return (
    <PageFrame width="medium">
      <PageHeader title={t("title")} />
      <NotificationList
        notifications={notifications.map((n) => ({
          id: n.id,
          type: n.type,
          title: n.title,
          body: n.body,
          url: n.url,
          data: (n.data as NotificationI18nData | null) ?? null,
          readAt: n.readAt,
          createdAt: n.createdAt,
          actor: n.actor ? { profile: n.actor.profile } : null,
        }))}
      />
    </PageFrame>
  );
}
