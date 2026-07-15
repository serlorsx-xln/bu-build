import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { pageRequireUser } from "@/lib/auth/guards";
import { getNotifications } from "@/features/notifications/queries";
import { NotificationList } from "@/features/notifications/components/notification-list";
import type { NotificationI18nData } from "@/features/notifications/notification-i18n-keys";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("notificationsTitle") };
}

export default async function NotificationsPage() {
  const user = await pageRequireUser();
  const notifications = await getNotifications(user.id);
  const t = await getTranslations("notifications");

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-title">{t("title")}</h1>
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
    </div>
  );
}
