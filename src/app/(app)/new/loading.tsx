import { PageLoading } from "@/components/page-loading";

export default function NewProjectLoading() {
  return (
    <PageLoading
      titleWidth="w-40"
      showSubtitle
      maxWidth="max-w-2xl"
      rows={5}
      rowVariant="card"
    />
  );
}
