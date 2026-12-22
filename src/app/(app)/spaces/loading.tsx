import { useTranslations } from "next-intl";
import { PageLoading } from "@/components/page-loading";

export default function SpacesLoading() {
  const t = useTranslations("spaces");
  return <PageLoading title={t("title")} action />;
}
