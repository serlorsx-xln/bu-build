"use client";

import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { ROLE_SLUGS } from "@/lib/constants";
import { roleSlug } from "@/lib/role-label";
import { cn } from "@/lib/utils";

/**
 * Pick the roles you can take on a team. Stored in `skills` as role slugs,
 * the same vocabulary projects use for open roles, so matching is exact.
 */
export function RolePicker({
  value,
  onChange,
  max = 5,
  id,
  labelledBy,
}: {
  value: string[];
  onChange: (value: string[]) => void;
  max?: number;
  id?: string;
  /** Id of the visible label, so the group has an accessible name. */
  labelledBy?: string;
}) {
  const t = useTranslations("project.roles");
  const selected = new Set(value.map((v) => roleSlug(v)).filter(Boolean));
  const count = selected.size;

  const toggle = (slug: string) => {
    if (selected.has(slug as never)) {
      onChange(value.filter((v) => roleSlug(v) !== slug));
    } else if (count < max) {
      onChange([...value, slug]);
    }
  };

  return (
    <div id={id} role="group" aria-labelledby={labelledBy} className="flex flex-wrap gap-1.5">
      {ROLE_SLUGS.map((slug) => {
        const on = selected.has(slug);
        return (
          <button
            key={slug}
            type="button"
            aria-pressed={on}
            disabled={!on && count >= max}
            onClick={() => toggle(slug)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[0.8125rem] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40",
              on
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-border-strong hover:text-foreground",
            )}
          >
            {on && <Check className="size-3.5" strokeWidth={2.5} />}
            {t(slug)}
          </button>
        );
      })}
    </div>
  );
}
