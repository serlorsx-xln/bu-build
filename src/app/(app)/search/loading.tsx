import { useTranslations } from "next-intl";
import { PageLoading } from "@/components/page-loading";

export default function SearchLoading() {
  const t = useTranslations("search");
  return <PageLoading title={t("title")} />;
}
