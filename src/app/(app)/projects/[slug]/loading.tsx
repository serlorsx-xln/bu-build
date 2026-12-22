import { Skeleton } from "@/components/ui/skeleton";

export default function ProjectLoading() {
  return (
    <div className="mx-auto w-full max-w-[72rem]" aria-busy>
      <Skeleton className="mb-5 h-4 w-40 rounded-md" />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-12">
        <div className="min-w-0">
          <Skeleton className="h-6 w-20 rounded-md" />
          <Skeleton className="mt-4 h-9 w-4/5 rounded-lg" />
          <Skeleton className="mt-3 h-5 w-3/5 rounded-md" />
          <div className="mt-5 flex items-center gap-3">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-4 w-32 rounded-md" />
          </div>
          <Skeleton className="mt-7 aspect-[16/9] w-full rounded-2xl" />
          <div className="mt-10 space-y-2.5">
            <Skeleton className="h-4 w-full rounded-md" />
            <Skeleton className="h-4 w-11/12 rounded-md" />
            <Skeleton className="h-4 w-4/5 rounded-md" />
          </div>
        </div>
        <Skeleton className="hidden h-80 rounded-xl lg:block" />
      </div>
    </div>
  );
}
