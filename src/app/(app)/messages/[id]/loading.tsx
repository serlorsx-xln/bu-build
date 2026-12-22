import { Skeleton } from "@/components/ui/skeleton";

export default function ConversationLoading() {
  return (
    <div className="grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-background">
      <div className="flex min-w-0 items-center gap-3 border-b border-border px-4 py-3">
        <Skeleton className="size-8 shrink-0 rounded-md lg:hidden" />
        <Skeleton className="size-9 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-4 w-28 max-w-full" />
          <Skeleton className="h-3 w-20 max-w-full" />
        </div>
      </div>
      <div className="min-h-0 space-y-3 overflow-hidden p-4">
        <Skeleton className="ml-auto h-12 w-2/3 max-w-xs rounded-2xl" />
        <Skeleton className="h-12 w-2/3 max-w-xs rounded-2xl" />
        <Skeleton className="ml-auto h-10 w-1/2 max-w-[14rem] rounded-2xl" />
      </div>
      <div className="border-t border-border p-3">
        <Skeleton className="h-11 w-full rounded-lg" />
      </div>
    </div>
  );
}
