"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function PeopleFilters({ roles }: { roles: { slug: string; count: number }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const t = useTranslations("people");
  const troles = useTranslations("project.roles");
  const role = params.get("role");
  const urlQ = params.get("q") ?? "";
  const [q, setQ] = React.useState(urlQ);
  // Follow the URL when it changes from outside (back/forward, a link), but
  // not when it is just catching up with what the user typed.
  const [seenUrlQ, setSeenUrlQ] = React.useState(urlQ);
  if (urlQ !== seenUrlQ) {
    setSeenUrlQ(urlQ);
    if (q.trim() !== urlQ) setQ(urlQ);
  }

  const push = (next: URLSearchParams) =>
    router.push(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false });

  const setRole = (value: string | null) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set("role", value);
    else next.delete("role");
    push(next);
  };

  React.useEffect(() => {
    const id = window.setTimeout(() => {
      const current = params.get("q") ?? "";
      if (q.trim() === current) return;
      const next = new URLSearchParams(params.toString());
      if (q.trim()) next.set("q", q.trim());
      else next.delete("q");
      push(next);
    }, 300);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="flex flex-col gap-3 lg:gap-5">
      <div className="relative max-w-md lg:max-w-none">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchPlaceholder")}
          className="h-10 w-full rounded-lg border border-input bg-card pl-9 pr-9 text-sm shadow-soft outline-none transition-[border-color,box-shadow] placeholder:text-muted-foreground/80 hover:border-border-strong focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/20 [&::-webkit-search-cancel-button]:hidden"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ("")}
            aria-label={t("clearSearch")}
            className="absolute right-2 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        )}
      </div>
      <p className="hidden px-2.5 text-xs font-medium text-muted-foreground lg:block">{t("roleFilterLabel")}</p>
      <div className="no-scrollbar -mx-4 flex gap-1 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:-mt-3 lg:flex-col lg:gap-px lg:overflow-visible lg:px-0">
        <RoleChip active={!role} onClick={() => setRole(null)} label={t("allRoles")} />
        {roles.map(({ slug, count }) => (
          <RoleChip
            key={slug}
            active={role === slug}
            onClick={() => setRole(role === slug ? null : slug)}
            label={troles(slug)}
            count={count}
          />
        ))}
      </div>
    </div>
  );
}

function RoleChip({
  active,
  onClick,
  label,
  count,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "flex h-8 shrink-0 items-center gap-2 rounded-full px-3 text-[0.8125rem] font-medium transition-colors lg:w-full lg:rounded-lg lg:px-2.5 lg:text-left lg:text-sm",
        active
          ? "bg-foreground text-background lg:bg-foreground/[0.06] lg:font-semibold lg:text-foreground"
          : "text-muted-foreground hover:bg-foreground/[0.05] hover:text-foreground lg:text-foreground/70",
      )}
    >
      {label}
      {count !== undefined && (
        <span
          className={cn(
            "ml-auto hidden text-xs font-normal tabular-nums lg:inline",
            active ? "text-foreground/60" : "text-muted-foreground/70",
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}
