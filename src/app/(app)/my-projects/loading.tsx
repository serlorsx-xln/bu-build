import { PageLoading } from "@/components/page-loading";

export default function MyProjectsLoading() {
  return (
    <PageLoading
      titleWidth="w-40"
      showSubtitle
      maxWidth="max-w-3xl"
      rows={4}
      rowVariant="card"
    />
  );
}
