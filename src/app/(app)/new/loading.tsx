import { useTranslations } from "next-intl";
import { PageLoading } from "@/components/page-loading";

export default function NewProjectLoading() {
  const t = useTranslations("projectForm");
  return <PageLoading title={t("createTitle")} variant="form" />;
}
