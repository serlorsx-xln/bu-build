import { PageLoading } from "@/components/page-loading";

export default function ProfileLoading() {
  return (
    <PageLoading
      titleWidth="w-56"
      maxWidth="max-w-4xl"
      rows={3}
      rowVariant="card"
    />
  );
}
