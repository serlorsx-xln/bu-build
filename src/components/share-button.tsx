"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Check, Link2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ShareButton({
  title,
  path,
}: {
  title: string;
  path: string;
}) {
  const t = useTranslations("project");
  const [copied, setCopied] = React.useState(false);

  async function share() {
    const url = `${window.location.origin}${path}`;
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* dismissed: fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success(t("linkCopied"));
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast.error(t("linkCopyFailed"));
    }
  }

  const Icon = copied ? Check : Link2;
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={share}
      aria-label={t("share")}
    >
      <Icon className="size-4" />
    </Button>
  );
}
