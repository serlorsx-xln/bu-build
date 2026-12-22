import { useTranslations } from "next-intl";
import { PageLoading } from "@/components/page-loading";

export default function NotificationsLoading() {
  const t = useTranslations("notifications");
  return <PageLoading title={t("title")} />;
}
