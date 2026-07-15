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
  rowVariant?: "list" | "card";
}) {
  return (
    <div className={`mx-auto ${maxWidth} space-y-6`}>
      <div className={`skeleton h-8 ${titleWidth} rounded-md`} />
      {showSubtitle && <div className="skeleton h-4 w-64 rounded-md" />}
      {rowVariant === "list" ? (
        <div className="divide-y divide-border/60">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 py-4">
              <div className="skeleton size-10 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-2">
                <div className="skeleton h-4 w-32" />
                <div className="skeleton h-3 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {Array.from({ length: rows }).map((_, i) => (
            <div key={i} className="skeleton h-24 w-full rounded-lg" />
          ))}
        </div>
      )}
    </div>
  );
}
