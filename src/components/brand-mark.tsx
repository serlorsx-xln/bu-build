"use client";

import { AppImage } from "@/components/app-image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const LOGO = "/images/bu-logo.png";

/**
 * BU Build glyph: a faceted diamond (a nod to the Bangkok University
 * diamond) on an ink tile.
 */
export function BrandGlyph({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex size-7 shrink-0 items-center justify-center rounded-[0.5rem] bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.14)]",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-[62%]">
        <path
          d="M7 3.5h10l4.5 5L12 20.5 2.5 8.5 7 3.5Z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M2.5 8.5h19M9.6 8.5 12 20.5l2.4-12M7 3.5l2.6 5L12 3.5l2.4 5L17 3.5"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinejoin="round"
          opacity="0.55"
        />
      </svg>
    </span>
  );
}

/** Official Bangkok University lockup (raster, used sparingly). */
export function UniversityLogo({
  className,
  size = "md",
  priority = false,
}: {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  priority?: boolean;
}) {
  const t = useTranslations("brand");
  const heights = {
    xs: "1.75rem",
    sm: "2.5rem",
    md: "3.5rem",
    lg: "4rem",
    xl: "5rem",
  } as const;

  return (
    <AppImage
      src={LOGO}
      alt={t("universityName")}
      width={512}
      height={168}
      priority={priority}
      className={cn(
        "w-auto max-w-full shrink-0 object-contain object-left dark:invert",
        className,
      )}
      style={{ width: "auto", height: heights[size] }}
    />
  );
}

export function BrandWordmark({
  className,
  withTagline = false,
}: {
  className?: string;
  withTagline?: boolean;
}) {
  const t = useTranslations("brand");
  return (
    <span className={cn("flex min-w-0 flex-col leading-none", className)}>
      <span className="text-[0.9375rem] font-semibold tracking-[-0.02em] text-foreground">
        BU Build
      </span>
      {withTagline && (
        <span className="mt-1 truncate text-[0.6875rem] font-medium text-muted-foreground">
          {t("universityName")}
        </span>
      )}
    </span>
  );
}

export function BrandLogo({
  href = "/feed",
  className,
  showWordmark = true,
  withTagline = false,
}: {
  href?: string;
  className?: string;
  showWordmark?: boolean;
  withTagline?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label="BU Build"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <BrandGlyph />
      {showWordmark && <BrandWordmark withTagline={withTagline} />}
    </Link>
  );
}
