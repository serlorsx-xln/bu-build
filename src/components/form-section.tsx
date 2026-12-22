import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Two-column form section: label column on the left, fields on the right. */
export function FormSection({
  id,
  title,
  description,
  children,
  className,
}: {
  id?: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "grid scroll-mt-24 gap-5 py-8 first:pt-0 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10",
        className,
      )}
    >
      <div>
        <h2 className="text-[0.9375rem] font-semibold tracking-tight">{title}</h2>
        {description && (
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      <div className="min-w-0 space-y-5">{children}</div>
    </section>
  );
}

/** Save bar pinned to the bottom of the form column, above the mobile tab bar. */
export function StickyActions({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <div className="sticky bottom-[var(--mobile-nav-height)] z-20 -mt-px border-t border-border bg-background/95 py-3 backdrop-blur-md lg:bottom-0">
      <div className="flex items-center justify-end gap-2">
        {hint && <span className="mr-auto hidden text-xs text-muted-foreground sm:inline">{hint}</span>}
        {children}
      </div>
    </div>
  );
}
