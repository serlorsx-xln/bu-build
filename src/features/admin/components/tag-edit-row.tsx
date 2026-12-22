"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deleteTagAction, updateTagAction } from "@/features/admin/actions";
import { useAdminAction } from "@/hooks/use-admin-action";

export function TagEditRow({
  id,
  slug,
  initialName,
  projectCount,
}: {
  id: string;
  slug: string;
  initialName: string;
  projectCount: number;
}) {
  const t = useTranslations("admin.taxonomy");
  const [name, setName] = React.useState(initialName);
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
      <span className="text-xs text-muted-foreground">
        {t("projectCount", { count: projectCount })}
      </span>
      <Button
        size="sm"
        variant="outline"
        onClick={() => act(() => updateTagAction(id, name), t("saved"))}
        disabled={pending}
      >
        {pending && <Loader2 className="size-3 animate-spin" />}
        {t("save")}
      </Button>
      <Button
        size="sm"
        variant="ghost"
        onClick={() => act(() => deleteTagAction(id), t("deleted"))}
        disabled={pending}
      >
        <Trash2 className="size-3.5" />
      </Button>
    </div>
  );
}
