"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface TagInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  max?: number;
  /** Longest single tag, matching the server schema. */
  maxTagLength?: number;
  suggestions?: readonly string[];
  /** Display label for stored tag values (e.g. i18n role slugs). */
  resolveLabel?: (tag: string) => string;
  className?: string;
}

export function TagInput({
  value,
  onChange,
  placeholder,
  max = 20,
  maxTagLength = 30,
  suggestions = [],
  resolveLabel,
  className,
}: TagInputProps) {
  const t = useTranslations("common");
  const resolvedPlaceholder = placeholder ?? t("tagPlaceholder");
  const [draft, setDraft] = React.useState("");

  const add = (raw: string) => {
    const tag = raw.trim();
    if (!tag) return;
    const exists = value.some((v) => v.toLowerCase() === tag.toLowerCase());
    if (exists || value.length >= max) {
      setDraft("");
      return;
    }
    onChange([...value, tag]);
    setDraft("");
  };

  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i));

  const filtered = (Array.isArray(suggestions) ? suggestions : [])
    .filter(
      (s) =>
        (resolveLabel?.(s) ?? s).toLowerCase().includes(draft.toLowerCase()) &&
        !value.some((v) => v.toLowerCase() === s.toLowerCase()),
    )
    .slice(0, 6);

  const label = (tag: string) => resolveLabel?.(tag) ?? tag;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg border border-input bg-card px-2 py-1.5 shadow-soft transition-[border-color,box-shadow] hover:border-border-strong focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/20">
        {value.map((tag, i) => (
          <span
            key={tag}
            className="inline-flex h-6 items-center gap-1 rounded-md border border-border bg-secondary pl-2 pr-1 text-xs font-medium text-secondary-foreground"
          >
            {label(tag)}
            <button
              type="button"
              aria-label={`${t("remove")} ${tag}`}
              onClick={() => remove(i)}
              className="flex size-4 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          value={draft}
          maxLength={maxTagLength}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              add(draft);
            } else if (e.key === "Backspace" && !draft && value.length) {
              remove(value.length - 1);
            }
          }}
          placeholder={value.length === 0 ? resolvedPlaceholder : ""}
          className="h-7 min-w-[120px] flex-1 bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground/80"
        />
      </div>
      {draft && filtered.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {filtered.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => add(s)}
              className="h-7 rounded-md border border-dashed border-border-strong bg-card px-2.5 text-xs text-muted-foreground transition-colors hover:border-solid hover:text-foreground"
            >
              + {label(s)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
