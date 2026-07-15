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
}

export function CategoryBadge({
  name,
  slug,
  asLink,
  className,
}: CategoryBadgeProps) {
  const t = useTranslations("categories");
  const label = slug ? t(slug) : (name ?? "");

  const content = (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border border-border bg-secondary/60 px-2 py-0.5 text-xs font-medium text-secondary-foreground",
        asLink && slug && "transition-colors hover:bg-secondary hover:text-foreground",
        className,
      )}
    >
      <CategoryIcon slug={slug} className="size-3 text-muted-foreground" />
      {label}
    </span>
  );

  if (asLink && slug) {
    return <Link href={`/discover?category=${slug}`}>{content}</Link>;
  }
  return content;
}
