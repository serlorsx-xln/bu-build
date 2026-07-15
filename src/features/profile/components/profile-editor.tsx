"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { TagInput } from "@/components/tag-input";
import { ImageUpload } from "@/components/image-upload";
import { updateProfileAction } from "../actions";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { FieldError } from "@/components/field-error";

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
    emailOnCollab: boolean;
    emailOnInterest: boolean;
    emailDigest: boolean;
    links: Record<string, string>;
  };
}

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

  return (
    <form onSubmit={save} className="space-y-8">
      <div className="space-y-2">
        <Label>{common("banner")}</Label>
        <ImageUpload
          value={form.bannerUrl}
          onChange={(v) => set("bannerUrl", v)}
          folder="banners"
          aspect="banner"
          label={common("banner")}
        />
      </div>

      <div className="flex items-end gap-4">
        <div className="space-y-2">
          <Label>{common("photo")}</Label>
          <ImageUpload
            value={form.avatarUrl}
            onChange={(v) => set("avatarUrl", v)}
            folder="avatars"
            aspect="square"
            label={common("photo")}
            className="w-24"
          />
        </div>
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
          <Input
            id="username"
            value={form.username}
            onChange={(e) =>
              set(
                "username",
                e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""),
              )
            }
            {...fieldProps("username")}
          />
          <FieldError message={errorMessage("username")} field="username" />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="headline">{profileT("about")}</Label>
        <Input
          id="headline"
          maxLength={80}
          value={form.headline}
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

      <div className="space-y-2">
        <Label>{profileT("skills")}</Label>
        <TagInput value={form.skills} onChange={(v) => set("skills", v)} />
      </div>
      <div className="space-y-2">
        <Label>{profileT("interests")}</Label>
        <TagInput
          value={form.interests}
          onChange={(v) => set("interests", v)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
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
          <Input
            id="year"
            type="number"
            min={1}
            max={8}
            value={form.year ?? ""}
            onChange={(e) =>
              set("year", e.target.value ? Number(e.target.value) : null)
            }
            {...fieldProps("year")}
          />
          <FieldError message={errorMessage("year")} />
        </div>
      </div>

      <div className="space-y-3 border-t border-border/60 pt-6">
        <p className="text-sm font-medium">{settingsT("links")}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {(["website", "github", "instagram", "behance", "linkedin"] as const).map(
            (k) => (
              <div key={k} className="space-y-1.5">
                <Label htmlFor={k} className="text-xs">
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
      </div>

      <div className="space-y-3 border-t border-border/60 py-4">
        <p className="text-sm font-medium">{settingsT("emailSection")}</p>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={form.emailOnCollab}
            onChange={(e) => set("emailOnCollab", e.target.checked)}
            className="size-4 accent-[var(--primary)]"
          />
          <span className="text-sm text-muted-foreground">
            {settingsT("emailOnCollab")}
          </span>
        </label>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={form.emailOnInterest}
            onChange={(e) => set("emailOnInterest", e.target.checked)}
            className="size-4 accent-[var(--primary)]"
          />
          <span className="text-sm text-muted-foreground">
            {settingsT("emailOnInterest")}
          </span>
        </label>
        <label className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={form.emailDigest}
            onChange={(e) => set("emailDigest", e.target.checked)}
            className="size-4 accent-[var(--primary)]"
          />
          <span className="text-sm text-muted-foreground">
            {settingsT("emailDigest")}
          </span>
        </label>
      </div>

      <label className="flex items-center gap-3 border-t border-border/60 py-4">
        <input
          type="checkbox"
          checked={form.openToCollab}
          onChange={(e) => set("openToCollab", e.target.checked)}
          className="size-4 accent-[var(--primary)]"
        />
        <span className="text-sm">
          <span className="font-medium">{profileT("openToCollab")}</span>
        </span>
      </label>

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          {common("saveChanges")}
        </Button>
      </div>
    </form>
  );
}
