"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { CATEGORIES, SORT_OPTIONS } from "@/lib/constants";
import { categoryIconFor } from "@/components/category-icon";

const SORT_KEY: Record<string, string> = {
  trending: "trending",
  newest: "newest",
  "needs-help": "needsHelp",
};

const chipActive =
  "bg-primary/10 text-primary ring-1 ring-primary/20";
const chipInactive =
  "text-muted-foreground hover:text-foreground";

export function FeedFilters({ defaultSort = "trending" }: { defaultSort?: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const category = params.get("category");
  const sort = params.get("sort") ?? defaultSort;
  const t = useTranslations("feed");
  const tcat = useTranslations("categories");

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value === null) next.delete(key);
    else next.set(key, value);
    router.push(`${pathname}?${next.toString()}`, { scroll: false });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1">
        {SORT_OPTIONS.map((s) => (
          <button
            key={s.value}
            type="button"
            onClick={() => update("sort", s.value)}
            aria-pressed={sort === s.value}
            className={cn(
              "rounded-lg px-3 py-1.5 text-sm transition-colors",
              sort === s.value ? chipActive : chipInactive,
            )}
          >
            {t(`sort.${SORT_KEY[s.value]}`)}
          </button>
        ))}
      </div>

      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Chip
          active={!category}
          onClick={() => update("category", null)}
          label={t("all")}
        />
        {CATEGORIES.map((c) => (
          <Chip
            key={c.slug}
            active={category === c.slug}
            onClick={() => update("category", c.slug)}
            label={tcat(c.slug)}
            slug={c.slug}
          />
        ))}
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  label,
  slug,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  slug?: string;
}) {
  const Icon = slug ? categoryIconFor(slug) : null;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors",
        active ? chipActive : chipInactive,
      )}
    >
      {Icon && <Icon className="size-3.5" />}
      {label}
    </button>
  );
}
