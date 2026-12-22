import { Skeleton } from "@/components/ui/skeleton";

export default function AdminLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <Skeleton className="h-10 w-full max-w-sm rounded-lg" />
      <div className="space-y-3 md:space-y-0 md:overflow-hidden md:rounded-2xl md:border md:border-border md:bg-card">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton
            key={i}
            className="h-24 w-full rounded-2xl md:h-12 md:rounded-none"
          />
        ))}
      </div>
    </div>
  );
}
