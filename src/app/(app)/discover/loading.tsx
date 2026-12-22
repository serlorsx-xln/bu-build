import { useTranslations } from "next-intl";
import { SectionHeader } from "@/components/page-header";
import { BrowseLoading } from "@/features/projects/components/browse-loading";

export default function DiscoverLoading() {
  const t = useTranslations("discover");
  return (
    <BrowseLoading
      title={t("title")}
      variant="grid"
      defaultSort="newest"
      beforeFilters={<SectionHeader title={t("allProjects")} />}
    />
  );
}
