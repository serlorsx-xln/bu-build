import { ProjectCardSkeleton } from "./project-card";

interface BrowseLoadingProps {
  titleWidth?: string;
  subtitleWidth?: string;
  showCategories?: boolean;
  showPoster?: boolean;
  showRail?: boolean;
  variant?: "list" | "grid";
  rows?: number;
}

export function BrowseLoading({
  titleWidth = "w-40",
  subtitleWidth = "w-72",
  showCategories = false,
  showPoster = false,
  showRail = false,
  variant = "list",
  rows = 6,
}: BrowseLoadingProps) {
  const hasAside = Boolean(showRail);

  return (
    <div
      className={
        hasAside
          ? "mx-auto grid w-full min-w-0 max-w-6xl flex-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,300px)]"
          : "mx-auto flex w-full min-w-0 max-w-6xl flex-1 flex-col"
      }
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className={`skeleton mb-2 h-8 max-w-full rounded-md ${titleWidth}`} />
        <div className={`skeleton mb-6 h-4 max-w-full rounded-md ${subtitleWidth}`} />

        {showPoster ? (
          <div className="mb-8 overflow-hidden rounded-xl border border-border">
            <div className="skeleton aspect-[16/9] w-full" />
          </div>
        ) : null}

        {showCategories && (
          <div className="mb-8">
            <div className="skeleton mb-3 h-4 w-32 max-w-full rounded-md" />
            <div className="grid grid-cols-2 gap-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="skeleton h-20 rounded-2xl" />
              ))}
            </div>
          </div>
        )}

        <div className="-mx-1 mb-6 flex gap-2 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton h-8 w-20 shrink-0 rounded-full" />
          ))}
        </div>

        <div className="min-h-0 flex-1">
          {variant === "list" ? (
            <div className="divide-y divide-border/60">
              {Array.from({ length: rows }).map((_, i) => (
                <ProjectCardSkeleton key={i} variant="list" />
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {Array.from({ length: rows }).map((_, i) => (
                <ProjectCardSkeleton key={i} variant="grid" />
              ))}
            </div>
          )}
        </div>
      </div>

      {hasAside ? (
        <aside className="hidden min-w-0 lg:block">
          <div className="skeleton h-64 w-full rounded-2xl" />
        </aside>
      ) : null}
    </div>
  );
}
