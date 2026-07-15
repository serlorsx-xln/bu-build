import { ProjectCardSkeleton } from "./project-card";

interface BrowseLoadingProps {
  titleWidth?: string;
  subtitleWidth?: string;
  showCategories?: boolean;
  showRail?: boolean;
  variant?: "list" | "grid";
  rows?: number;
}

export function BrowseLoading({
  titleWidth = "w-40",
  subtitleWidth = "w-72",
  showCategories = false,
  showRail = false,
  variant = "list",
  rows = 6,
}: BrowseLoadingProps) {
  const hasAside = showRail;

  return (
    <div
      className={
        hasAside
          ? "mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1fr_300px]"
          : "mx-auto max-w-6xl"
      }
    >
      <div>
        <div className={`skeleton mb-2 h-8 ${titleWidth} rounded-md`} />
        <div className={`skeleton mb-6 h-4 ${subtitleWidth} rounded-md`} />

        {showCategories && (
          <div className="mb-8">
            <div className="skeleton mb-3 h-4 w-32 rounded-md" />
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="skeleton h-20 rounded-lg" />
              ))}
            </div>
          </div>
        )}

        <div className="mb-6 flex gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-8 w-20 rounded-full" />
          ))}
        </div>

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

      {hasAside && (
        <div className="hidden lg:block">
          <div className="skeleton h-64 w-full rounded-lg" />
        </div>
      )}
    </div>
  );
}
