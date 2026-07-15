import { Skeleton } from "@/components/ui/skeleton";

export default function ConversationLoading() {
  return (
    <div className="flex h-full flex-col bg-background">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <Skeleton className="size-8 rounded-md lg:hidden" />
        <Skeleton className="size-9 rounded-full" />
        <div className="space-y-1.5">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-3 w-20" />
        </div>
      </div>
      <div className="flex-1 space-y-3 p-4">
        <Skeleton className="ml-auto h-12 w-2/3 rounded-lg" />
        <Skeleton className="h-12 w-2/3 rounded-lg" />
        <Skeleton className="ml-auto h-10 w-1/2 rounded-lg" />
      </div>
      <div className="border-t border-border p-3">
        <Skeleton className="h-11 w-full rounded-md" />
      </div>
    </div>
  );
}
