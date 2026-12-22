import { Skeleton } from "@/components/ui/skeleton";

export default function MessagesLoading() {
  return (
    <div className="flex flex-col overflow-hidden max-lg:fixed max-lg:inset-x-0 max-lg:top-[var(--app-topbar-height)] max-lg:bottom-[var(--mobile-nav-height)] max-lg:z-20 max-lg:h-[var(--messages-panel-height)] max-lg:max-h-[var(--messages-panel-height)] lg:-mx-8 lg:-mt-6 lg:-mb-10 lg:h-[calc(100dvh-var(--app-topbar-height))] lg:max-h-[calc(100dvh-var(--app-topbar-height))] lg:shrink-0">
      <div className="grid h-full min-h-0 grid-cols-1 overflow-hidden lg:grid-cols-[20rem_minmax(0,1fr)]">
        <aside className="flex min-h-0 flex-col overflow-hidden lg:border-r lg:border-border">
          <div className="border-b border-border px-4 py-3">
            <Skeleton className="h-7 w-32 max-w-full" />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="divide-y divide-border/60">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 px-4 py-3">
                  <Skeleton className="size-11 shrink-0 rounded-full" />
                  <div className="min-w-0 flex-1 space-y-2">
                    <Skeleton className="h-4 w-28 max-w-full" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
        <main className="hidden min-h-0 flex-col overflow-hidden lg:flex">
          <Skeleton className="m-8 h-6 w-48 max-w-full" />
        </main>
      </div>
    </div>
  );
}
