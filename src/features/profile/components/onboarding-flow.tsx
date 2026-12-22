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
import { RolePicker } from "@/components/role-picker";
import { Textarea } from "@/components/ui/textarea";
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
  const [roles, setRoles] = React.useState<string[]>([]);
  const [skills, setSkills] = React.useState<string[]>([]);
  const [lookingFor, setLookingFor] = React.useState("");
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
        skills: [...roles, ...skills],
        interests,
        lookingFor,
      });
      if (!res.ok) {
        applyResult(res);
        const keys = Object.keys(res.fieldErrors ?? {});
        if (keys.some((k) => ["name", "username", "avatarUrl"].includes(k))) {
          setStep(0);
        } else if (keys.some((k) => k === "headline" || k === "skills")) {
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

  const steps = [t("stepProfile"), t("stepRoles"), t("stepGoals")];

  return (
    <div className="w-full">
      <div className="mb-8">
        <div className="flex gap-1.5" aria-hidden>
          {steps.map((label, i) => (
            <span
              key={label}
              className={cn(
                "h-1 flex-1 rounded-full transition-colors duration-300",
                i <= step ? "bg-foreground" : "bg-border",
              )}
            />
          ))}
        </div>
        <p className="mt-3 text-xs font-medium text-muted-foreground">
          {t("stepOf", { current: step + 1, total: 3 })} · {steps[step]}
        </p>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5"
        >
          {step === 0 && (
            <>
              <StepTitle title={t("title")} body={t("subtitle")} />
              <div className="flex items-center gap-4">
                <ImageUpload
                  value={avatarUrl}
                  onChange={setAvatarUrl}
                  folder="avatars"
                  aspect="square"
                  label={common("addPhoto")}
                  className="w-20"
                />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {t("photoHint")}
                </p>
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
                  {...fieldProps("name", "h-10")}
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
                    className={cn("h-10 pl-7", fieldProps("username").className)}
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
                  <p className="text-xs text-destructive">{t("usernameTaken")}</p>
                )}
                {username.length >= 3 && available === true && (
                  <p className="flex items-center gap-1 text-xs text-success">
                    <Check className="size-3" /> {t("usernameAvailable")}
                  </p>
                )}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <StepTitle title={t("rolesStepTitle")} body={t("rolesStepBody")} />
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
                  {...fieldProps("headline", "h-10")}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <FieldError message={errorMessage("headline")} field="headline" />
                  <span className="ml-auto tabular-nums">{headline.length}/80</span>
                </div>
              </div>
              <div className="space-y-2.5">
                <Label id="onboarding-roles-label">{t("rolesLabel")}</Label>
                <RolePicker
                  value={roles}
                  onChange={setRoles}
                  labelledBy="onboarding-roles-label"
                />
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <StepTitle title={t("skillsStepTitle")} body={t("skillsStepBody")} />
              <div className="space-y-2">
                <Label htmlFor="lookingFor">{t("lookingForLabel")}</Label>
                <Textarea
                  id="lookingFor"
                  value={lookingFor}
                  rows={2}
                  maxLength={160}
                  onChange={(e) => setLookingFor(e.target.value)}
                  placeholder={t("lookingForPlaceholder")}
                  className="min-h-[72px]"
                />
              </div>
              <div className="space-y-2">
                <Label>{t("skillsLabel")}</Label>
                <TagInput
                  value={skills}
                  onChange={setSkills}
                  suggestions={skillSuggestions}
                  placeholder={t("skillsPlaceholder")}
                  max={15}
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

      <div className="mt-8 flex items-center gap-3 border-t border-border pt-5">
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
          <Button size="lg" onClick={() => setStep((s) => s + 1)} disabled={!canNext}>
            {common("continue")} <ArrowRight className="size-4" />
          </Button>
        ) : (
          <Button size="lg" onClick={submit} disabled={pending}>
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

function StepTitle({ title, body }: { title: string; body: string }) {
  return (
    <div className="pb-1">
      <h1 className="text-[1.625rem] font-semibold leading-tight tracking-[-0.025em]">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
    </div>
  );
}
