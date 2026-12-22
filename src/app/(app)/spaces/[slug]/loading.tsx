import { Skeleton } from "@/components/ui/skeleton";
import { ProjectCardSkeleton } from "@/features/projects/components/project-card";

export default function SpaceDetailLoading() {
  return (
    <div aria-hidden className="mx-auto flex w-full max-w-[72rem] flex-1 flex-col">
      <Skeleton className="h-28 rounded-2xl sm:h-40" />
      <div className="flex items-center gap-3 pt-5 sm:gap-4">
        <Skeleton className="size-12 shrink-0 rounded-xl sm:size-14" />
        <div className="min-w-0 flex-1 space-y-2">
          <Skeleton className="h-6 w-48 max-w-full" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <div className="mt-8 flex flex-col">
        {Array.from({ length: 4 }, (_, i) => (
          <ProjectCardSkeleton key={i} variant="list" />
        ))}
      </div>
    </div>
  );
}
