import { PageLoading } from "@/components/page-loading";

export default function SpaceDetailLoading() {
  return (
    <PageLoading
      titleWidth="w-48"
      maxWidth="max-w-4xl"
      rows={4}
      rowVariant="list"
    />
  );
}
