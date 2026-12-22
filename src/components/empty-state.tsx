import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  /** Fill leftover page height and center. Use false inside a nested section. */
  fill?: boolean;
}

/**
 * Empty list: sits where the list would be, in the same card shape, left
 * aligned like the rows it stands in for. Icons are accepted for API
 * compatibility but not drawn; the sentence carries it.
 */
export function EmptyState({
  title,
  description,
  action,
  className,
  fill = true,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "w-full",
        fill ? "rounded-xl border border-border bg-card px-5 py-6 sm:px-6" : "py-8",
        className,
      )}
    >
      <h3 className="text-[0.9375rem] font-semibold tracking-[-0.012em]">{title}</h3>
      {description && (
        <p className="mt-1 max-w-prose text-sm leading-relaxed text-muted-foreground">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
