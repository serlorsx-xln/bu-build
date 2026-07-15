import { PageLoading } from "@/components/page-loading";

export default function SpacesLoading() {
  return (
    <PageLoading
      titleWidth="w-32"
      showSubtitle
      maxWidth="max-w-5xl"
      rows={6}
      rowVariant="card"
    />
  );
}
