import { cn } from "@/lib/utils";

export function PageLoading({
  titleWidth = "w-48",
  showSubtitle = false,
  maxWidth = "max-w-2xl",
  rows = 4,
  rowVariant = "list",
}: {
  titleWidth?: string;
  showSubtitle?: boolean;
  maxWidth?: string;
  rows?: number;
  rowVariant?: "list" | "card" | "form";
}) {
  return (
    <div className={cn("mx-auto flex w-full min-w-0 flex-1 flex-col", maxWidth)}>
      <div className={cn("skeleton mb-6 h-8 max-w-full rounded-md", titleWidth)} />
      {showSubtitle && (
        <div className="skeleton mb-6 h-4 w-full max-w-64 rounded-md" />
      )}
      {rowVariant === "form" ? (
        <div className="space-y-4">
          <div className="skeleton aspect-video w-full rounded-2xl" />
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton h-3 w-20 max-w-full rounded-md" />
              <div className="skeleton h-11 w-full rounded-lg" />
            </div>
          ))}
        </div>
      ) : rowVariant === "list" ? (
        <div className="divide-y divide-border/60">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 py-4">
              <div className="skeleton size-10 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="skeleton h-4 w-32 max-w-full" />
                <div className="skeleton h-3 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="skeleton h-24 w-full rounded-2xl" />
          ))}
        </div>
      )}
    </div>
  );
}

export function BannerPageLoading() {
  return (
    <div className="mx-auto flex w-full min-w-0 max-w-4xl flex-1 flex-col">
      <div className="skeleton h-32 w-full rounded-2xl sm:h-40" />
      <div className="flex flex-col gap-4 px-1 pt-5 sm:px-4">
        <div className="flex items-start gap-4">
          <div className="skeleton size-20 shrink-0 rounded-xl border-4 border-background" />
          <div className="min-w-0 flex-1 space-y-2 pb-1">
            <div className="skeleton h-7 w-40 max-w-full rounded-md" />
            <div className="skeleton h-4 w-28 max-w-full rounded-md" />
          </div>
        </div>
        <div className="mt-6 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton h-24 w-full rounded-2xl" />
          ))}
        </div>
      </div>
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
