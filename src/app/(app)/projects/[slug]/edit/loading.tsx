import { useTranslations } from "next-intl";
import { PageLoading } from "@/components/page-loading";

export default function EditProjectLoading() {
  const t = useTranslations("projectForm");
  return <PageLoading title={t("editTitle")} variant="form" />;
}
