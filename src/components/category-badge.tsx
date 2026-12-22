"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { CategoryIcon } from "@/components/category-icon";

interface CategoryBadgeProps {
  name?: string;
  slug?: string;
  asLink?: boolean;
  className?: string;
  /** "text" renders inline with meta text, "chip" as a bordered tag. */
  variant?: "text" | "chip";
}

export function CategoryBadge({
  name,
  slug,
  asLink,
  className,
  variant = "chip",
}: CategoryBadgeProps) {
  const t = useTranslations("categories");
  const label = slug ? t(slug) : (name ?? "");

  const content = (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap",
        variant === "chip"
          ? "rounded-md border border-border bg-card px-2 py-0.5 text-xs font-medium text-secondary-foreground"
          : "text-xs font-medium text-foreground/80",
        asLink && slug && "transition-colors hover:text-foreground",
        asLink && slug && variant === "chip" && "hover:border-border-strong",
        className,
      )}
    >
      <CategoryIcon slug={slug} className="size-3.5 text-muted-foreground" />
      {label}
    </span>
  );

  if (asLink && slug) {
    return (
      <Link href={`/discover?category=${slug}`} className="relative z-10">
        {content}
      </Link>
    );
  }
  return content;
}
