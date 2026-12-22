"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { CATEGORIES, SORT_OPTIONS } from "@/lib/constants";

const SORT_KEY: Record<string, string> = {
  trending: "trending",
  newest: "newest",
  "needs-help": "needsHelp",
};

export function FeedFilters({
  defaultSort = "trending",
  showCategories = true,
}: {
  defaultSort?: string;
  showCategories?: boolean;
}) {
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
    <div className="flex min-w-0 flex-col gap-3">
      <div
        role="group"
        aria-label={t("sortLabel")}
        className="flex shrink-0 items-center gap-5 border-b border-border"
      >
        {SORT_OPTIONS.map((s) => {
          const active = sort === s.value;
          return (
            <button
              key={s.value}
              type="button"
              aria-pressed={active}
              onClick={() => update("sort", s.value)}
              className={cn(
                "-mb-px whitespace-nowrap border-b-2 pb-2.5 pt-1 text-sm font-medium transition-colors",
                active
                  ? "border-foreground text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground",
              )}
            >
              {t(`sort.${SORT_KEY[s.value]}`)}
            </button>
          );
        })}
      </div>

      {showCategories && (
        <div className="relative min-w-0">
          <div className="no-scrollbar -mx-4 flex min-w-0 gap-1 overflow-x-auto overscroll-x-contain px-4 sm:-mx-6 sm:px-6 md:mx-0 md:px-0 [mask-image:linear-gradient(to_right,black_calc(100%-4rem),transparent)]">
            <Chip
              active={!category}
              onClick={() => update("category", null)}
              label={t("all")}
            />
            {CATEGORIES.map((c) => (
              <Chip
                key={c.slug}
                active={category === c.slug}
                onClick={() =>
                  update("category", category === c.slug ? null : c.slug)
                }
                label={tcat(c.slug)}
              />
            ))}
            <span aria-hidden className="w-6 shrink-0" />
          </div>
        </div>
      )}
    </div>
  );
}

function Chip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[0.8125rem] font-medium transition-colors",
        active
          ? "bg-foreground text-background"
          : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}
