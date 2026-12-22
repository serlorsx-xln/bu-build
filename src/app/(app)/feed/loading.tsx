import { useTranslations } from "next-intl";
import { BrowseLoading } from "@/features/projects/components/browse-loading";

export default function FeedLoading() {
  const t = useTranslations("feed");
  return <BrowseLoading title={t("greeting")} variant="list" rail />;
}
