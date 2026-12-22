"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/field-error";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { inviteToSpaceAction } from "../actions";

export function InviteMemberForm({ spaceId }: { spaceId: string }) {
  const router = useRouter();
  const t = useTranslations("spaces");
  const [username, setUsername] = React.useState("");
  const [pending, start] = React.useTransition();
  const { clear, applyResult, fieldProps, errorMessage } = useFieldErrors();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const res = await inviteToSpaceAction(spaceId, username);
      if (!res.ok) {
        applyResult(res);
        return;
      }
      toast.success(t("inviteSent"));
      setUsername("");
      clear();
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="mt-5 max-w-sm space-y-2">
      <Label htmlFor="invite-username">{t("inviteUsername")}</Label>
      <div className="flex gap-2">
        <Input
          id="invite-username"
          value={username}
          onChange={(e) => {
            clear();
            setUsername(e.target.value);
          }}
          placeholder={t("invitePlaceholder")}
          autoComplete="off"
          {...fieldProps("username")}
        />
        <Button type="submit" disabled={pending || !username.trim()}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          {t("invite")}
        </Button>
      </div>
      <FieldError message={errorMessage("username")} field="username" />
    </form>
  );
}
