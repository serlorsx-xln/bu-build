import type { ReactNode } from "react";
import { BrowseShell } from "./browse-shell";
import { FeedFilters } from "./feed-filters";
import { ProjectCardSkeleton } from "./project-card";

interface BrowseLoadingProps {
  title: string;
  variant: "list" | "grid";
  defaultSort?: string;
  beforeFilters?: ReactNode;
  /** Reserves the side rail so the list does not jump when it arrives. */
  rail?: boolean;
}

/** Loading state for browse pages. Shares the real shell and filters, so only the content is a placeholder. */
export function BrowseLoading({
  title,
  variant,
  defaultSort,
  beforeFilters,
  rail = false,
}: BrowseLoadingProps) {
  return (
    <BrowseShell
      title={title}
      beforeFilters={beforeFilters}
      filters={<FeedFilters defaultSort={defaultSort} />}
      aside={rail ? <RailSkeleton /> : undefined}
    >
      <div
        aria-hidden
        className={variant === "list" ? "flex flex-col" : "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"}
      >
        {Array.from({ length: 6 }, (_, i) => (
          <ProjectCardSkeleton key={i} variant={variant} />
        ))}
      </div>
    </BrowseShell>
  );
}

function RailSkeleton() {
  return (
    <div aria-hidden className="space-y-3">
      <div className="skeleton h-4 w-28" />
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex items-center gap-3 py-2">
          <div className="skeleton size-10 shrink-0 rounded-md" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="skeleton h-3 w-3/4" />
            <div className="skeleton h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
