import { useTranslations } from "next-intl";
import { PageLoading } from "@/components/page-loading";

export default function MyProjectsLoading() {
  const t = useTranslations("myProjects");
  return <PageLoading title={t("title")} action />;
}
