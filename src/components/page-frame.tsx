import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const widths = {
  narrow: "max-w-2xl",
  medium: "max-w-3xl",
  content: "max-w-4xl",
  wide: "max-w-5xl",
  xl: "max-w-6xl",
} as const;

/**
 * Every app page shares one 72rem frame so the left edge never jumps between
 * pages; narrower reading columns sit left-aligned inside it.
 */
export function PageFrame({
  width = "narrow",
  centered = false,
  className,
  children,
}: {
  width?: keyof typeof widths;
  /** Center the column (one-off confirmation pages). */
  centered?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className="mx-auto flex min-h-0 w-full min-w-0 max-w-[72rem] flex-1 flex-col">
      <div
        className={cn(
          "flex min-h-0 w-full min-w-0 flex-1 flex-col",
          centered && "mx-auto",
          widths[width],
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}
