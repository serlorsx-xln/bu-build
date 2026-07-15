"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { ImagePlus, Loader2, Plus, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TagInput } from "@/components/tag-input";
import { ImageUpload } from "@/components/image-upload";
import { CATEGORIES, ROLE_SLUGS, PROJECT_STAGES } from "@/lib/constants";
import { createProjectAction, updateProjectAction } from "../actions";
import { uploadFile } from "@/lib/upload-client";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { FieldError } from "@/components/field-error";

interface MediaItem {
  url: string;
  type: "IMAGE" | "VIDEO";
}

interface ProjectFormProps {
  spaces?: { id: string; name: string }[];
  projectId?: string;
  initial?: {
    title: string;
    summary: string;
    body: string;
    categorySlug: string;
    stage: string;
    coverImageUrl: string | null;
    collaborationType: string;
    contactMethod: string;
    tags: string[];
    roles: string[];
    media: MediaItem[];
    spaceId: string | null;
  };
}

export function ProjectForm({ spaces = [], projectId, initial }: ProjectFormProps) {
  const router = useRouter();
  const t = useTranslations("projectForm");
  const tu = useTranslations("upload");
  const tp = useTranslations("project");
  const tcat = useTranslations("categories");
  const common = useTranslations("common");
  const [pending, start] = React.useTransition();
  const [uploadingMedia, setUploadingMedia] = React.useState(false);
  const mediaInput = React.useRef<HTMLInputElement>(null);
  const { clear, applyResult, fieldProps, errorMessage, errors } = useFieldErrors();

  const [form, setForm] = React.useState({
    title: initial?.title ?? "",
    summary: initial?.summary ?? "",
    body: initial?.body ?? "",
    categorySlug: initial?.categorySlug ?? "",
    stage: initial?.stage ?? "IDEA",
    coverImageUrl: initial?.coverImageUrl ?? null,
    collaborationType: initial?.collaborationType ?? "",
    contactMethod: initial?.contactMethod ?? "",
    tags: initial?.tags ?? [],
    roles: initial?.roles ?? [],
    media: initial?.media ?? ([] as MediaItem[]),
    spaceId: initial?.spaceId ?? "",
  });

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) => {
    clear(String(k));
    setForm((f) => ({ ...f, [k]: v }));
  };

  const mediaError = React.useMemo(() => {
    for (const [key, msgs] of Object.entries(errors)) {
      if (key.startsWith("media") && msgs[0]) return msgs[0];
    }
    return undefined;
  }, [errors]);

  async function addMedia(file: File) {
    setUploadingMedia(true);
    try {
      const data = await uploadFile(file, "projects");
      set("media", [...form.media, { url: data.url, type: data.type }]);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tu("failed"));
    } finally {
      setUploadingMedia(false);
    }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const payload = { ...form, spaceId: form.spaceId || null };
      const res = projectId
        ? await updateProjectAction(projectId, payload)
        : await createProjectAction(payload);
      if (!res.ok) {
        applyResult(res);
        return;
      }
      toast.success(projectId ? t("updated") : t("created"));
      const slug = res.data.slug;
      if (projectId) {
        router.push(`/projects/${slug}`);
      } else {
        const matched =
          "matchCount" in res.data ? (res.data.matchCount ?? 0) : 0;
        router.push(`/projects/${slug}/shared?matched=${matched}`);
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="space-y-2">
        <Label>{t("coverLabel")}</Label>
        <ImageUpload
          value={form.coverImageUrl}
          onChange={(v) => set("coverImageUrl", v)}
          folder="projects"
          aspect="video"
          label={t("coverHint")}
        />
        <FieldError message={errorMessage("coverImageUrl")} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="title">{t("titleLabel")}</Label>
        <Input
          id="title"
          value={form.title}
          onChange={(e) => set("title", e.target.value)}
          placeholder={t("titlePlaceholder")}
          className={fieldProps("title", "text-lg font-medium").className}
          aria-invalid={fieldProps("title")["aria-invalid"]}
        />
        <FieldError message={errorMessage("title")} field="title" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="summary">{t("summaryLabel")}</Label>
        <Input
          id="summary"
          maxLength={200}
          value={form.summary}
          onChange={(e) => set("summary", e.target.value)}
          placeholder={t("summaryPlaceholder")}
          {...fieldProps("summary")}
        />
        <FieldError message={errorMessage("summary")} field="summary" />
        <p className="text-right text-xs text-muted-foreground">
          {form.summary.length}/200
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>{t("categoryLabel")}</Label>
          <Select
            value={form.categorySlug}
            onValueChange={(v) => set("categorySlug", v)}
          >
            <SelectTrigger {...fieldProps("categorySlug")}>
              <SelectValue placeholder={t("categoryPlaceholder")} />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map((c) => (
                <SelectItem key={c.slug} value={c.slug}>
                  {tcat(c.slug)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FieldError message={errorMessage("categorySlug")} />
        </div>
        <div className="space-y-2">
          <Label>{t("stageLabel")}</Label>
          <Select value={form.stage} onValueChange={(v) => set("stage", v)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PROJECT_STAGES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {tp(`stages.${s.value}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="body">{t("descriptionLabel")}</Label>
        <Textarea
          id="body"
          value={form.body}
          onChange={(e) => set("body", e.target.value)}
          placeholder={t("descriptionPlaceholder")}
          {...fieldProps("body", "min-h-40")}
        />
        <FieldError message={errorMessage("body")} field="body" />
      </div>

      {/* Media gallery */}
      <div className="space-y-2">
        <Label>
          {t("mediaLabel")}{" "}
          <span className="text-muted-foreground">({common("optional")})</span>
        </Label>
        <div className="flex flex-wrap gap-3">
          {form.media.map((m, i) => (
            <div
              key={m.url}
              className="group relative size-24 overflow-hidden rounded-lg border border-border"
            >
              {m.type === "VIDEO" ? (
                <video src={m.url} className="size-full object-cover" />
              ) : (
                <Image
                  src={m.url}
                  alt=""
                  fill
                  className="object-cover"
                  sizes="96px"
                />
              )}
              <button
                type="button"
                onClick={() =>
                  set(
                    "media",
                    form.media.filter((_, idx) => idx !== i),
                  )
                }
                className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-md bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => mediaInput.current?.click()}
            disabled={uploadingMedia || form.media.length >= 8}
            className="flex size-24 flex-col items-center justify-center gap-1 rounded-lg border border-border bg-muted/20 text-muted-foreground transition-colors hover:border-primary/30 hover:bg-accent/40"
          >
            {uploadingMedia ? (
              <Loader2 className="size-5 animate-spin" />
            ) : (
              <>
                <ImagePlus className="size-5" />
                <span className="text-caption">{t("addMedia")}</span>
              </>
            )}
          </button>
          <input
            ref={mediaInput}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) addMedia(f);
              e.target.value = "";
            }}
          />
        </div>
        <FieldError message={mediaError} />
      </div>

      {/* Looking for */}
      <div className="space-y-2">
        <Label>{t("lookingForLabel")}</Label>
        <TagInput
          value={form.roles}
          onChange={(v) => set("roles", v)}
          suggestions={ROLE_SLUGS}
          resolveLabel={(slug) => tp(`roles.${slug}` as "roles.developer")}
          placeholder={t("lookingForHint")}
          max={10}
        />
      </div>

      <div className="space-y-2">
        <Label>{t("tagsLabel")}</Label>
        <TagInput
          value={form.tags}
          onChange={(v) => set("tags", v)}
          placeholder={t("tagsPlaceholder")}
          max={8}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="collab">{t("collabNoteLabel")}</Label>
          <Input
            id="collab"
            value={form.collaborationType}
            onChange={(e) => set("collaborationType", e.target.value)}
            placeholder={t("collabNotePlaceholder")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact">{t("contactLabel")}</Label>
          <Input
            id="contact"
            value={form.contactMethod}
            onChange={(e) => set("contactMethod", e.target.value)}
            placeholder={t("contactPlaceholder")}
          />
        </div>
      </div>

      {spaces.length > 0 && (
        <div className="space-y-2">
          <Label>{t("postToSpace")}</Label>
          <Select
            value={form.spaceId || "none"}
            onValueChange={(v) => set("spaceId", v === "none" ? "" : v)}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("noSpace")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">{t("noSpace")}</SelectItem>
              {spaces.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="flex justify-end gap-3 border-t border-border pt-5">
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          {common("cancel")}
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          {projectId ? (
            t("update")
          ) : (
            <>
              <Plus className="size-4" /> {t("publish")}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
