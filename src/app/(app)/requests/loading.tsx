import { useTranslations } from "next-intl";
import { PageLoading } from "@/components/page-loading";

export default function RequestsLoading() {
  const t = useTranslations("collab");
  return <PageLoading title={t("requestsTitle")} />;
}
