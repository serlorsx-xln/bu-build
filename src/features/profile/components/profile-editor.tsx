"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TagInput } from "@/components/tag-input";
import { ImageUpload } from "@/components/image-upload";
import { updateProfileAction } from "../actions";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { FieldError } from "@/components/field-error";
import { Switch } from "@/components/ui/switch";
import { FormSection, StickyActions } from "@/components/form-section";
import { RolePicker } from "@/components/role-picker";
import { splitSkills } from "@/lib/role-label";

interface ProfileEditorProps {
  initial: {
    name: string;
    username: string;
    headline: string;
    bio: string;
    avatarUrl: string | null;
    bannerUrl: string | null;
    skills: string[];
    interests: string[];
    faculty: string;
    major: string;
    year: number | null;
    openToCollab: boolean;
    lookingFor: string;
    emailOnCollab: boolean;
    emailOnInterest: boolean;
    emailDigest: boolean;
    links: Record<string, string>;
  };
}

/** Bachelor programmes run 4 years; 5 to 8 cover longer degrees and extensions. */
const YEAR_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export function ProfileEditor({ initial }: ProfileEditorProps) {
  const router = useRouter();
  const t = useTranslations("onboarding");
  const common = useTranslations("common");
  const profileT = useTranslations("profile");
  const settingsT = useTranslations("settings");
  const [pending, start] = React.useTransition();
  const [form, setForm] = React.useState(initial);
  const { clear, applyResult, fieldProps, errorMessage } = useFieldErrors();

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    clear(String(k));
    setForm((f) => ({ ...f, [k]: v }));
  };

  function save(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const res = await updateProfileAction({
        ...form,
        year: form.year ?? undefined,
      });
      if (!res.ok) {
        applyResult(res);
        return;
      }
      toast.success(settingsT("saved"));
      router.refresh();
    });
  }

  const { roles, other } = splitSkills(form.skills);
  const skillSuggestions = (t.raw("skillSuggestions") as string[]) ?? [];
  const interestSuggestions = (t.raw("interestSuggestions") as string[]) ?? [];

  return (
    <form onSubmit={save} className="divide-y divide-border">
      <FormSection
        title={settingsT("profileSection")}
        description={settingsT("profileSectionBody")}
      >
        <div className="space-y-2">
          <Label>{common("photo")}</Label>
          <ImageUpload
            value={form.avatarUrl}
            onChange={(v) => set("avatarUrl", v)}
            folder="avatars"
            aspect="square"
            className="w-24"
          />
        </div>

        <div className="space-y-2">
          <Label>{common("banner")}</Label>
          <ImageUpload
            value={form.bannerUrl}
            onChange={(v) => set("bannerUrl", v)}
            folder="banners"
            aspect="banner"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">{t("nameLabel")}</Label>
            <Input
              id="name"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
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
                value={form.username}
                onChange={(e) =>
                  set(
                    "username",
                    e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
                  )
                }
                {...fieldProps("username", "pl-7")}
              />
            </div>
            <FieldError message={errorMessage("username")} field="username" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="headline">{settingsT("headlineLabel")}</Label>
          <Input
            id="headline"
            maxLength={80}
            value={form.headline}
            placeholder={settingsT("headlinePlaceholder")}
            onChange={(e) => set("headline", e.target.value)}
            {...fieldProps("headline")}
          />
          <FieldError message={errorMessage("headline")} field="headline" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="bio">{t("bioLabel")}</Label>
          <Textarea
            id="bio"
            maxLength={600}
            value={form.bio}
            onChange={(e) => set("bio", e.target.value)}
            placeholder={t("bioPlaceholder")}
            {...fieldProps("bio")}
          />
          <FieldError message={errorMessage("bio")} field="bio" />
        </div>
      </FormSection>

      <FormSection
        id="collab"
        title={settingsT("collabSection")}
        description={settingsT("collabSectionBody")}
      >
        <div className="flex items-start justify-between gap-4 rounded-lg border border-border bg-surface-sunken/60 p-4">
          <div>
            <Label htmlFor="openToCollab" className="text-sm">
              {profileT("openToCollab")}
            </Label>
            <p id="openToCollab-hint" className="mt-1 text-xs leading-relaxed text-muted-foreground">
              {settingsT("openToCollabHint")}
            </p>
          </div>
          <Switch
            id="openToCollab"
            checked={form.openToCollab}
            onCheckedChange={(v) => set("openToCollab", v)}
            aria-describedby="openToCollab-hint"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="lookingFor">{settingsT("lookingForLabel")}</Label>
          <Textarea
            id="lookingFor"
            maxLength={160}
            rows={2}
            value={form.lookingFor}
            placeholder={settingsT("lookingForPlaceholder")}
            onChange={(e) => set("lookingFor", e.target.value)}
            {...fieldProps("lookingFor", "min-h-[72px]")}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <FieldError message={errorMessage("lookingFor")} />
            <span className="ml-auto tabular-nums">{form.lookingFor.length}/160</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label id="profile-roles-label">{settingsT("rolesLabel")}</Label>
          <p className="text-xs text-muted-foreground">{settingsT("rolesHint")}</p>
          <RolePicker
            labelledBy="profile-roles-label"
            value={roles}
            onChange={(next) => set("skills", [...next, ...other])}
          />
        </div>

        <div className="space-y-2">
          <Label>{settingsT("otherSkillsLabel")}</Label>
          <TagInput
            value={other}
            onChange={(next) => set("skills", [...roles, ...next])}
            suggestions={skillSuggestions}
            placeholder={t("skillsPlaceholder")}
            max={15}
          />
        </div>
        <div className="space-y-2">
          <Label>{profileT("interests")}</Label>
          <TagInput
            value={form.interests}
            onChange={(v) => set("interests", v)}
            suggestions={interestSuggestions}
            placeholder={t("interestsPlaceholder")}
          />
        </div>
      </FormSection>

      <FormSection
        title={settingsT("schoolSection")}
        description={settingsT("schoolSectionBody")}
      >
        <div className="grid gap-4 sm:grid-cols-[1fr_1fr_6rem]">
          <div className="space-y-2">
            <Label htmlFor="major">{settingsT("major")}</Label>
            <Input
              id="major"
              value={form.major}
              onChange={(e) => set("major", e.target.value)}
              {...fieldProps("major")}
            />
            <FieldError message={errorMessage("major")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="faculty">{settingsT("faculty")}</Label>
            <Input
              id="faculty"
              value={form.faculty}
              onChange={(e) => set("faculty", e.target.value)}
              {...fieldProps("faculty")}
            />
            <FieldError message={errorMessage("faculty")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="year">{settingsT("year")}</Label>
            <Select
              value={form.year ? String(form.year) : "none"}
              onValueChange={(v) => set("year", v === "none" ? null : Number(v))}
            >
              <SelectTrigger id="year" {...fieldProps("year")}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{settingsT("yearNone")}</SelectItem>
                {YEAR_OPTIONS.map((y) => (
                  <SelectItem key={y} value={String(y)}>
                    {profileT("yearLabel", { year: y })}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError message={errorMessage("year")} />
          </div>
        </div>
      </FormSection>

      <FormSection title={settingsT("links")} description={settingsT("linksBody")}>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["website", "github", "instagram", "behance", "linkedin"] as const).map(
            (k) => (
              <div key={k} className="space-y-2">
                <Label htmlFor={k}>
                  {settingsT(`linkLabels.${k}` as "linkLabels.website")}
                </Label>
                <Input
                  id={k}
                  value={form.links[k] ?? ""}
                  onChange={(e) => {
                    clear(`links.${k}`);
                    set("links", { ...form.links, [k]: e.target.value });
                  }}
                  placeholder={
                    k === "website"
                      ? settingsT("linkPlaceholderWebsite")
                      : settingsT("linkPlaceholderSocial")
                  }
                  {...fieldProps(`links.${k}`)}
                />
                <FieldError message={errorMessage(`links.${k}`)} />
              </div>
            ),
          )}
        </div>
      </FormSection>

      <FormSection
        title={settingsT("emailSection")}
        description={settingsT("emailSectionBody")}
      >
        <div className="divide-y divide-border rounded-lg border border-border">
          {(
            [
              ["emailOnCollab", settingsT("emailOnCollab")],
              ["emailOnInterest", settingsT("emailOnInterest")],
              ["emailDigest", settingsT("emailDigest")],
            ] as const
          ).map(([key, label]) => (
            <div key={key} className="flex items-center justify-between gap-4 px-4 py-3">
              <Label htmlFor={key} className="text-sm font-normal leading-snug">
                {label}
              </Label>
              <Switch
                id={key}
                checked={form[key]}
                onCheckedChange={(v) => set(key, v)}
              />
            </div>
          ))}
        </div>
      </FormSection>

      <StickyActions hint={settingsT("saveHint")}>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          {common("saveChanges")}
        </Button>
      </StickyActions>
    </form>
  );
}
