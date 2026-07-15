"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ArrowLeft, ArrowRight, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldError } from "@/components/field-error";
import { cn } from "@/lib/utils";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { requestOtpAction, verifyOtpAction } from "../actions";
import { safeInternalPath } from "@/lib/safe-redirect";

export function AuthForm({
  domain,
  variant = "default",
}: {
  domain: string;
  variant?: "default" | "minimal";
}) {
  const router = useRouter();
  const params = useSearchParams();
  const t = useTranslations("auth");
  const next = safeInternalPath(params.get("next"));
  const isMinimal = variant === "minimal";

  const [stage, setStage] = React.useState<"email" | "code">("email");
  const [email, setEmail] = React.useState("");
  const [code, setCode] = React.useState("");
  const [pending, startTransition] = React.useTransition();
  const { clear, applyResult, fieldProps, errorMessage } = useFieldErrors();

  function handleEmail(e: React.FormEvent) {
    e.preventDefault();
    clear();
    startTransition(async () => {
      const res = await requestOtpAction({ email });
      if (!res.ok) {
        applyResult(res);
        return;
      }
      toast.success(t("checkEmail"));
      if (res.data.devCode) {
        toast.message(t("devModeTitle"), {
          description: t("devModeDescription", { code: res.data.devCode }),
        });
      }
      setStage("code");
    });
  }

  function handleCode(e: React.FormEvent) {
    e.preventDefault();
    clear();
    startTransition(async () => {
      const res = await verifyOtpAction({ email, code });
      if (!res.ok) {
        applyResult(res);
        return;
      }
      toast.success(t("signInTitle"));
      router.replace(res.data.needsOnboarding ? "/onboarding" : next);
      router.refresh();
    });
  }

  return (
    <div>
      {(!isMinimal || stage === "code") && (
        <div className={isMinimal ? "mb-6" : "mb-8"}>
          {!isMinimal && (
            <h2 className="text-title">{t("signInTitle")}</h2>
          )}
          <p
            className={
              isMinimal
                ? "text-sm leading-relaxed text-muted-foreground"
                : "mt-1.5 text-sm leading-relaxed text-muted-foreground"
            }
          >
            {stage === "email" && !isMinimal ? (
              <>
                {t("signInSubtitle")}{" "}
                <span className="font-medium text-foreground">@{domain}</span>
              </>
            ) : stage === "code" ? (
              t("codeSentTo", { email })
            ) : null}
          </p>
        </div>
      )}

      {stage === "email" ? (
        <form key="email" onSubmit={handleEmail} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{t("emailLabel")}</Label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                autoFocus
                autoComplete="email"
                placeholder={t("emailPlaceholder")}
                className={cn("pl-10", fieldProps("email").className)}
                aria-invalid={fieldProps("email")["aria-invalid"]}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clear("email");
                }}
                required
              />
            </div>
            <FieldError message={errorMessage("email")} field="email" />
          </div>
          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <>
                {t("sendCode")} <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        </form>
      ) : (
        <form key="code" onSubmit={handleCode} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">{t("codeLabel")}</Label>
            <Input
              id="code"
              inputMode="numeric"
              autoFocus
              maxLength={6}
              placeholder="••••••"
              className={cn(
                "h-14 text-center font-mono text-2xl tracking-[0.5em]",
                fieldProps("code").className,
              )}
              aria-invalid={fieldProps("code")["aria-invalid"]}
              value={code}
              onChange={(e) => {
                setCode(e.target.value.replace(/\D/g, "").slice(0, 6));
                clear("code");
              }}
              required
            />
            <FieldError message={errorMessage("code")} field="code" />
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={pending || code.length !== 6}
          >
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              t("verify")
            )}
          </Button>
          <button
            type="button"
            onClick={() => {
              setStage("email");
              setCode("");
              clear();
            }}
            className="flex w-full items-center justify-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" /> {t("useAnotherEmail")}
          </button>
        </form>
      )}
    </div>
  );
}
