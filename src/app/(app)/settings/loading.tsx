import { useTranslations } from "next-intl";
import { PageLoading } from "@/components/page-loading";

export default function SettingsLoading() {
  const t = useTranslations("settings");
  return <PageLoading title={t("title")} variant="form" />;
}
