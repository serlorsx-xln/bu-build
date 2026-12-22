"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Check, Link2 } from "lucide-react";
import { toast } from "sonner";
import { Button, type ButtonProps } from "@/components/ui/button";

export function ShareButton({
  title,
  path,
  variant = "ghost",
  size = "icon-sm",
  withLabel = false,
  className,
}: {
  title: string;
  path: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  withLabel?: boolean;
  className?: string;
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
      variant={variant}
      size={size}
      onClick={share}
      aria-label={t("share")}
      className={className}
    >
      <Icon className="size-4" />
      {withLabel && t("share")}
    </Button>
  );
}
