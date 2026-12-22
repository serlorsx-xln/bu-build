"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

export function SearchBox() {
  const router = useRouter();
  const params = useSearchParams();
  const t = useTranslations("search");
  const [value, setValue] = React.useState(params.get("q") ?? "");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (value.trim()) router.push(`/search?q=${encodeURIComponent(value.trim())}`);
      }}
      className="relative"
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
      <label htmlFor="search-q" className="sr-only">
        {t("placeholder")}
      </label>
      <Input
        id="search-q"
        // Focus an empty search; with results showing, a focused field would
        // pop the mobile keyboard over them.
        autoFocus={!params.get("q")}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={t("placeholder")}
        className="h-12 pl-11 text-base"
      />
    </form>
  );
}
