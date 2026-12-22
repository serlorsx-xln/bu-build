import { PageFrame } from "@/components/page-frame";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProfileLoading() {
  return (
    <PageFrame width="medium">
      <div aria-hidden className="pt-2">
        <Skeleton className="size-20 rounded-full sm:size-24" />
        <Skeleton className="mt-5 h-8 w-52 max-w-full" />
        <Skeleton className="mt-2 h-4 w-32" />
        <Skeleton className="mt-6 h-4 w-full max-w-xl" />
        <Skeleton className="mt-2 h-4 w-2/3 max-w-md" />
      </div>
    </PageFrame>
  );
}
