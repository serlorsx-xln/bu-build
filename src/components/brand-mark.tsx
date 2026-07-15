"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const LOGO = "/images/bu-logo.png";

function BrandMark({ className }: { className?: string }) {
  return (
    <Image
      src={LOGO}
      alt=""
      width={512}
      height={168}
      className={cn(
        "h-8 w-auto shrink-0 object-contain object-left dark:invert",
        className,
      )}
      style={{ width: "auto", height: "2rem" }}
      aria-hidden
    />
  );
}

export function UniversityLogo({
  className,
  size = "md",
  priority = false,
}: {
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
  priority?: boolean;
}) {
  const t = useTranslations("brand");
  const heights = {
    sm: "2.5rem",
    md: "3.5rem",
    lg: "4rem",
    xl: "5rem",
  } as const;

  return (
    <Image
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

export function BrandLogo({
  href = "/feed",
  className,
  showWordmark = true,
}: {
  href?: string;
  className?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link href={href} className={cn("inline-flex items-center", className)}>
      {showWordmark ? <UniversityLogo size="sm" /> : <BrandMark />}
    </Link>
  );
}
