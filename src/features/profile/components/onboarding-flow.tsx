"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TagInput } from "@/components/tag-input";
import { ImageUpload } from "@/components/image-upload";
import { completeOnboardingAction, checkUsernameAction } from "../actions";
import { slugify, cn } from "@/lib/utils";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { FieldError } from "@/components/field-error";
import { asStringArray } from "@/i18n/deep-merge";

export function OnboardingFlow({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const t = useTranslations("onboarding");
  const common = useTranslations("common");
  const [step, setStep] = React.useState(0);
  const [pending, startTransition] = React.useTransition();

  const [avatarUrl, setAvatarUrl] = React.useState<string | null>(null);
  const [name, setName] = React.useState(defaultName);
  const [username, setUsername] = React.useState("");
  const [usernameTouched, setUsernameTouched] = React.useState(false);
  const [available, setAvailable] = React.useState<boolean | null>(null);
  const [headline, setHeadline] = React.useState("");
  const [skills, setSkills] = React.useState<string[]>([]);
  const [interests, setInterests] = React.useState<string[]>([]);
  const { clear, applyResult, fieldProps, errorMessage } = useFieldErrors();

  const skillSuggestions = asStringArray(t.raw("skillSuggestions"));
  const interestSuggestions = asStringArray(t.raw("interestSuggestions"));

  React.useEffect(() => {
    if (!usernameTouched && name) setUsername(slugify(name).replace(/-/g, ""));
  }, [name, usernameTouched]);

  React.useEffect(() => {
    if (username.length < 3) {
      setAvailable(null);
      return;
    }
    const timer = setTimeout(async () => {
      const res = await checkUsernameAction(username);
      if (res.ok) setAvailable(res.data.available);
    }, 400);
    return () => clearTimeout(timer);
  }, [username]);

  const canNext =
    step === 0
      ? name.trim().length >= 2 && username.length >= 3 && available !== false
      : true;

  function submit() {
    startTransition(async () => {
      const res = await completeOnboardingAction({
        name,
        username,
        headline,
        avatarUrl,
        skills,
        interests,
      });
      if (!res.ok) {
        applyResult(res);
        const keys = Object.keys(res.fieldErrors ?? {});
        if (keys.some((k) => ["name", "username", "avatarUrl"].includes(k))) {
          setStep(0);
        } else if (keys.some((k) => k === "headline")) {
          setStep(1);
        } else if (keys.length > 0) {
          setStep(2);
        }
        return;
      }
      toast.success(t("done"));
      router.replace("/feed");
      router.refresh();
    });
  }

  return (
    <div className="w-full">
      <p className="mb-6 text-sm text-muted-foreground">
        {t("stepOf", { current: step + 1, total: 3 })}
      </p>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="space-y-5"
        >
          {step === 0 && (
            <>
              <div>
                <h1 className="text-title">{t("title")}</h1>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {t("subtitle")}
                </p>
              </div>
              <div className="flex justify-start">
                <ImageUpload
                  value={avatarUrl}
                  onChange={setAvatarUrl}
                  folder="avatars"
                  aspect="square"
                  label={common("addPhoto")}
                  className="w-28"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">{t("nameLabel")}</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => {
                    clear("name");
                    setName(e.target.value);
                  }}
                  placeholder={t("namePlaceholder")}
                  {...fieldProps("name")}
                />
                <FieldError message={errorMessage("name")} field="name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">{t("usernameLabel")}</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                    @
                  </span>
                  <Input
                    id="username"
                    value={username}
                    className={cn("pl-7", fieldProps("username").className)}
                    aria-invalid={fieldProps("username")["aria-invalid"]}
                    onChange={(e) => {
                      clear("username");
                      setUsernameTouched(true);
                      setUsername(
                        e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                      );
                    }}
                    placeholder={t("usernamePlaceholder")}
                  />
                </div>
                <FieldError message={errorMessage("username")} field="username" />
                {username.length >= 3 && available === false && (
                  <p className="text-xs text-destructive">
                    {t("usernameTaken")}
                  </p>
                )}
                {username.length >= 3 && available === true && (
                  <p className="flex items-center gap-1 text-xs text-[var(--success)]">
                    <Check className="size-3" /> {t("usernameAvailable")}
                  </p>
                )}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <div>
                <h1 className="text-title">{t("bioStepTitle")}</h1>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {t("bioStepBody")}
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="headline">{t("bioLabel")}</Label>
                <Input
                  id="headline"
                  value={headline}
                  maxLength={80}
                  onChange={(e) => {
                    clear("headline");
                    setHeadline(e.target.value);
                  }}
                  placeholder={t("bioPlaceholder")}
                  {...fieldProps("headline")}
                />
                <FieldError message={errorMessage("headline")} field="headline" />
                <p className="text-right text-xs text-muted-foreground">
                  {headline.length}/80
                </p>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <h1 className="text-title">{t("skillsStepTitle")}</h1>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  {t("skillsStepBody")}
                </p>
              </div>
              <div className="space-y-2">
                <Label>{t("skillsLabel")}</Label>
                <TagInput
                  value={skills}
                  onChange={setSkills}
                  suggestions={skillSuggestions}
                  placeholder={t("skillsPlaceholder")}
                />
              </div>
              <div className="space-y-2">
                <Label>{t("interestsLabel")}</Label>
                <TagInput
                  value={interests}
                  onChange={setInterests}
                  suggestions={interestSuggestions}
                  placeholder={t("interestsPlaceholder")}
                />
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-8 flex items-center gap-3">
        {step > 0 && (
          <Button
            variant="ghost"
            onClick={() => setStep((s) => s - 1)}
            disabled={pending}
          >
            <ArrowLeft className="size-4" /> {common("back")}
          </Button>
        )}
        <div className="flex-1" />
        {step < 2 ? (
          <Button onClick={() => setStep((s) => s + 1)} disabled={!canNext}>
            {common("continue")} <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button onClick={submit} disabled={pending}>
            {pending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <>
                {t("finish")} <ArrowRight className="size-4" />
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
