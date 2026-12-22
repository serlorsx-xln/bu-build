import { PageFrame } from "@/components/page-frame";
import { PageHeader } from "@/components/page-header";

/**
 * Loading state for standard pages. Uses the same frame and heading as the
 * loaded page so nothing shifts when the content arrives.
 */
export function PageLoading({
  title,
  variant = "list",
  action = false,
}: {
  title: string;
  /** "form" matches the wide two-column forms, "list" the bordered lists. */
  variant?: "list" | "form";
  /** Reserves room for the header button. */
  action?: boolean;
}) {
  return (
    <PageFrame width={variant === "form" ? "wide" : "medium"}>
      <PageHeader
        title={title}
        actions={action && <div aria-hidden className="skeleton h-9 w-28 rounded-lg" />}
      />
      {variant === "form" ? <FormSkeleton /> : <ListSkeleton />}
    </PageFrame>
  );
}

function ListSkeleton() {
  return (
    <div
      aria-hidden
      className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card"
    >
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 sm:px-5">
          <div className="skeleton size-12 shrink-0 rounded-xl" />
          <div className="min-w-0 flex-1 space-y-2">
            <div className="skeleton h-4 w-40 max-w-full" />
            <div className="skeleton h-3 w-3/4" />
          </div>
        </div>
      ))}
    </div>
  );
}

function FormSkeleton() {
  return (
    <div aria-hidden className="divide-y divide-border">
      {Array.from({ length: 2 }, (_, i) => (
        <div
          key={i}
          className="grid gap-5 py-8 first:pt-0 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10"
        >
          <div className="space-y-2">
            <div className="skeleton h-4 w-28" />
            <div className="skeleton h-3 w-44 max-w-full" />
          </div>
          <div className="min-w-0 space-y-5">
            {Array.from({ length: 3 }, (_, j) => (
              <div key={j} className="space-y-2">
                <div className="skeleton h-3 w-20" />
                <div className="skeleton h-11 w-full rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function AuthFormLoading() {
  return (
    <div className="w-full space-y-4">
      <div className="skeleton h-8 w-40 max-w-full rounded-md" />
      <div className="skeleton h-4 w-full rounded-md" />
      <div className="skeleton mt-6 h-11 w-full rounded-lg" />
      <div className="skeleton h-11 w-full rounded-lg" />
    </div>
  );
}
