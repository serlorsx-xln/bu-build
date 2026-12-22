"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Handshake, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FieldError } from "@/components/field-error";
import { RoleLabel } from "@/components/role-label";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { COLLAB_TYPES } from "@/lib/constants";
import { createCollabRequestAction } from "../actions";
import { asStringArray } from "@/i18n/deep-merge";
import { cn } from "@/lib/utils";

export function CollaborateDialog({
  projectId,
  openRoles,
  alreadyRequested,
  className,
  size,
}: {
  projectId: string;
  openRoles: string[];
  alreadyRequested?: boolean;
  className?: string;
  size?: "default" | "lg";
}) {
  const router = useRouter();
  const t = useTranslations("collab");
  const [open, setOpen] = React.useState(false);
  const [type, setType] = React.useState<
    "INTERESTED" | "JOIN" | "OFFER_HELP" | "COLLABORATE"
  >(openRoles.length > 0 ? "JOIN" : "OFFER_HELP");
  const [message, setMessage] = React.useState("");
  const [roleWanted, setRoleWanted] = React.useState(openRoles[0] ?? "");
  const [pending, start] = React.useTransition();
  const { clear, applyResult, fieldProps, errorMessage } = useFieldErrors();

  React.useEffect(() => {
    if (openRoles.length > 0) {
      setType("JOIN");
      setRoleWanted(openRoles[0]);
    }
  }, [openRoles]);

  const presets = asStringArray(t.raw(`presets.${type}`));

  function submit() {
    start(async () => {
      const res = await createCollabRequestAction({
        projectId,
        type,
        message,
        roleWanted,
      });
      if (!res.ok) {
        applyResult(res);
        return;
      }
      toast.success(t("requestSent"));
      setOpen(false);
      setMessage("");
      router.refresh();
    });
  }

  if (alreadyRequested) {
    return (
      <Button variant="outline" size={size} disabled className={className}>
        <Handshake className="size-4" />
        {t("requestPending")}
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size={size} className={className}>
          <Handshake className="size-4" />
          {openRoles.length > 0 ? t("requestToJoin") : t("collaborate")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("requestTitle")}</DialogTitle>
          <DialogDescription>{t("requestSubtitle")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-2 xs:grid-cols-2">
            {COLLAB_TYPES.filter((ct) => ct.value !== "INTERESTED").map((ct) => (
              <button
                key={ct.value}
                type="button"
                onClick={() => setType(ct.value)}
                className={cn(
                  "rounded-lg border p-3 text-left transition-[border-color,background-color,box-shadow]",
                  type === ct.value
                    ? "border-foreground bg-card shadow-[0_0_0_1px_var(--foreground)]"
                    : "border-border bg-card hover:border-border-strong",
                )}
              >
                <p className="text-sm font-medium">{t(`types.${ct.value}`)}</p>
                <p className="text-xs text-muted-foreground">
                  {t(`typeDesc.${ct.value}`)}
                </p>
              </button>
            ))}
          </div>

          {openRoles.length > 0 && type === "JOIN" && (
            <div className="space-y-2">
              <Label htmlFor="roleWanted">{t("join")}</Label>
              <Select
                value={roleWanted}
                onValueChange={(v) => {
                  clear("roleWanted");
                  setRoleWanted(v);
                }}
              >
                <SelectTrigger id="roleWanted" {...fieldProps("roleWanted")}>
                  <SelectValue placeholder={t("join")} />
                </SelectTrigger>
                <SelectContent>
                  {openRoles.map((r) => (
                    <SelectItem key={r} value={r}>
                      <RoleLabel role={r} />
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError message={errorMessage("roleWanted")} field="roleWanted" />
            </div>
          )}

          {presets.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {presets.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    clear("message");
                    setMessage(preset);
                  }}
                  className="rounded-md border border-dashed border-border-strong px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-solid hover:text-foreground"
                >
                  {preset.length > 48 ? `${preset.slice(0, 48)}…` : preset}
                </button>
              ))}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="msg">{t("messageLabel")}</Label>
            <Textarea
              id="msg"
              value={message}
              onChange={(e) => {
                clear("message");
                setMessage(e.target.value);
              }}
              placeholder={t("messagePlaceholder")}
              maxLength={1000}
              {...fieldProps("message")}
            />
            <FieldError message={errorMessage("message")} field="message" />
          </div>

          <Button onClick={submit} disabled={pending} className="w-full">
            {pending && <Loader2 className="size-4 animate-spin" />}
            {t("sendRequest")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
