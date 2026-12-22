import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Standard page heading: title, optional description and trailing actions. */
export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={cn(
        "mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && <p className="mb-1.5 text-[0.8125rem] font-medium text-muted-foreground">{eyebrow}</p>}
        <h1 className="text-title">{title}</h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-[0.9375rem]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

/** Small section heading used inside pages and rails. */
export function SectionHeader({
  title,
  action,
  className,
  as: Tag = "h2",
  size = "md",
}: {
  title: ReactNode;
  action?: ReactNode;
  className?: string;
  as?: "h2" | "h3";
  /** "sm" for side rails, "md" for page sections. */
  size?: "sm" | "md";
}) {
  return (
    <div className={cn("mb-3 flex items-center justify-between gap-3", className)}>
      <Tag
        className={cn(
          "font-semibold text-foreground",
          size === "md" ? "text-[1.0625rem] tracking-[-0.02em]" : "text-sm tracking-[-0.01em]",
        )}
      >
        {title}
      </Tag>
      {action && <div className="text-xs text-muted-foreground">{action}</div>}
    </div>
  );
}
