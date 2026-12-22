"use client";

import { AppImage } from "@/components/app-image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const LOGO = "/images/bu-logo.png";

/**
 * BU Build mark: a faceted gem in the spirit of the Bangkok University
 * diamond, drawn as flat tonal planes of `currentColor` so it adapts to
 * light and dark surfaces. Keep in sync with src/app/icon.svg.
 */
export function BrandGlyph({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 32 32"
      fill="currentColor"
      className={cn("size-7 shrink-0 text-foreground", className)}
    >
      <path d="M1.5 12 8.5 5.5 12.2 12Z" opacity=".42" />
      <path d="M8.5 5.5H16L12.2 12Z" opacity=".22" />
      <path d="M16 5.5 19.8 12h-7.6Z" opacity=".6" />
      <path d="M16 5.5h7.5L19.8 12Z" opacity=".34" />
      <path d="M23.5 5.5 30.5 12H19.8Z" opacity=".72" />
      <path d="M1.5 12h10.7L16 26.5Z" opacity=".78" />
      <path d="M12.2 12H16v14.5Z" />
      <path d="M16 12h3.8L16 26.5Z" opacity=".88" />
      <path d="M19.8 12h10.7L16 26.5Z" />
    </svg>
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
        "w-auto max-w-full shrink-0 object-contain object-left dark:brightness-0 dark:invert",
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
      <span className="text-base font-semibold tracking-[-0.025em] text-foreground">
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
        "inline-flex items-center gap-2 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <BrandGlyph />
      {showWordmark && <BrandWordmark withTagline={withTagline} />}
    </Link>
  );
}
