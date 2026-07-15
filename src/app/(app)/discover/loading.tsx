import { BrowseLoading } from "@/features/projects/components/browse-loading";

export default function DiscoverLoading() {
  return (
    <BrowseLoading
      titleWidth="w-40"
      showCategories
      variant="grid"
      rows={4}
    />
  );
}
