"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { updateCategoryAction } from "@/features/admin/actions";
import { useAdminAction } from "@/hooks/use-admin-action";

export function CategoryEditRow({
  id,
  slug,
  initialName,
  initialSort,
}: {
  id: string;
  slug: string;
  initialName: string;
  initialSort: number;
}) {
  const t = useTranslations("admin.taxonomy");
  const [name, setName] = React.useState(initialName);
  const [sort, setSort] = React.useState(String(initialSort));
  const { pending, act } = useAdminAction();

  return (
    <div className="flex flex-wrap items-center gap-2 py-3">
      <span className="w-full text-xs text-muted-foreground sm:w-24 sm:shrink-0">
        {slug}
      </span>
      <Input
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="h-8 w-full min-w-0 text-sm sm:max-w-[12rem]"
      />
      <Input
        value={sort}
        onChange={(e) => setSort(e.target.value)}
        type="number"
        className="h-8 w-16 text-sm"
      />
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          act(
            () =>
              updateCategoryAction(id, {
                name,
                sort: Number(sort) || 0,
              }),
            t("saved"),
          )
        }
        disabled={pending}
      >
        {pending && <Loader2 className="size-3 animate-spin" />}
        {t("save")}
      </Button>
    </div>
  );
}
