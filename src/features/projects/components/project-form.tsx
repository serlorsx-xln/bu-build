"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AppImage } from "@/components/app-image";
import { ImagePlus, Loader2, X } from "lucide-react";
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
import { CATEGORIES, PROJECT_STAGES } from "@/lib/constants";
import { RolePicker } from "@/components/role-picker";
import { FormSection, StickyActions } from "@/components/form-section";
import { categoryIconFor } from "@/components/category-icon";
import { cn } from "@/lib/utils";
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
  /** Preselected space when posting from a space page. */
  defaultSpaceId?: string;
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

export function ProjectForm({ spaces = [], defaultSpaceId, projectId, initial }: ProjectFormProps) {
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
    spaceId: initial?.spaceId ?? defaultSpaceId ?? "",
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
    <form onSubmit={submit} className="divide-y divide-border">
      <FormSection title={t("sectionBasics")} description={t("sectionBasicsBody")}>
        <div className="space-y-2">
          <Label htmlFor="title">{t("titleLabel")}</Label>
          <Input
            id="title"
            value={form.title}
            maxLength={120}
            onChange={(e) => set("title", e.target.value)}
            placeholder={t("titlePlaceholder")}
            className={fieldProps("title", "h-11 text-base font-medium").className}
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
          <div className="flex justify-between text-xs text-muted-foreground">
            <FieldError message={errorMessage("summary")} field="summary" />
            <span className="ml-auto tabular-nums">{form.summary.length}/200</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label id="category-label">{t("categoryLabel")}</Label>
          <div
            role="radiogroup"
            aria-labelledby="category-label"
            className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4"
          >
            {CATEGORIES.map((c) => {
              const Icon = categoryIconFor(c.slug);
              const on = form.categorySlug === c.slug;
              return (
                <button
                  key={c.slug}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set("categorySlug", c.slug)}
                  className={cn(
                    "flex h-11 items-center gap-2.5 rounded-lg border bg-card px-3 text-left text-sm font-medium transition-[border-color,box-shadow]",
                    on
                      ? "border-foreground shadow-[0_0_0_1px_var(--foreground)]"
                      : "border-border hover:border-border-strong",
                  )}
                >
                  <Icon className="size-4 shrink-0 opacity-70" />
                  <span className="truncate">{tcat(c.slug)}</span>
                </button>
              );
            })}
          </div>
          <FieldError message={errorMessage("categorySlug")} />
        </div>

        <div className="space-y-2">
          <Label id="stage-label">{t("stageLabel")}</Label>
          <div
            role="radiogroup"
            aria-labelledby="stage-label"
            className="flex flex-wrap gap-2"
          >
            {PROJECT_STAGES.map((st) => {
              const on = form.stage === st.value;
              return (
                <button
                  key={st.value}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => set("stage", st.value)}
                  className={cn(
                    "h-9 rounded-full border px-4 text-[0.8125rem] font-medium transition-colors",
                    on
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-card text-foreground/80 hover:border-border-strong hover:text-foreground",
                  )}
                >
                  {tp(`stages.${st.value}`)}
                </button>
              );
            })}
          </div>
        </div>
      </FormSection>

      <FormSection title={t("sectionTeam")} description={t("sectionTeamBody")}>
        <div className="space-y-2.5">
          <Label id="project-roles-label">{t("lookingForLabel")}</Label>
          <RolePicker
            value={form.roles}
            onChange={(v) => set("roles", v)}
            max={10}
            labelledBy="project-roles-label"
          />
          <FieldError message={errorMessage("roles")} />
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
      </FormSection>

      <FormSection title={t("sectionStory")} description={t("sectionStoryBody")}>
        <div className="space-y-2">
          <Label htmlFor="body">{t("descriptionLabel")}</Label>
          <Textarea
            id="body"
            value={form.body}
            onChange={(e) => set("body", e.target.value)}
            placeholder={t("descriptionPlaceholder")}
            {...fieldProps("body", "min-h-48 leading-relaxed")}
          />
          <div className="flex justify-between gap-3 text-xs text-muted-foreground">
            <FieldError message={errorMessage("body")} field="body" />
            <span className="ml-auto">{t("formatHint")}</span>
          </div>
        </div>

        <div className="space-y-2">
          <Label>{t("coverLabel")}</Label>
          <ImageUpload
            value={form.coverImageUrl}
            onChange={(v) => set("coverImageUrl", v)}
            folder="projects"
            aspect="video"
            label={t("coverHint")}
            className="max-w-md"
          />
          <p className="text-xs text-muted-foreground">{t("coverFallback")}</p>
          <FieldError message={errorMessage("coverImageUrl")} />
        </div>

        <div className="space-y-2">
          <Label>
            {t("mediaLabel")}{" "}
            <span className="font-normal text-muted-foreground">({common("optional")})</span>
          </Label>
          <div className="flex flex-wrap gap-3">
            {form.media.map((m, i) => (
              <div
                key={m.url}
                className="group relative size-24 overflow-hidden rounded-lg border border-border bg-muted"
              >
                {m.type === "VIDEO" ? (
                  <video src={m.url} className="size-full object-cover" />
                ) : (
                  <AppImage src={m.url} alt="" fill className="object-cover" sizes="96px" />
                )}
                <button
                  type="button"
                  aria-label={common("remove")}
                  onClick={() => set("media", form.media.filter((_, idx) => idx !== i))}
                  className="absolute right-1 top-1 flex size-6 items-center justify-center rounded-md bg-black/60 text-white opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => mediaInput.current?.click()}
              disabled={uploadingMedia || form.media.length >= 8}
              className="flex size-24 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border-strong bg-card text-muted-foreground transition-colors hover:border-solid hover:text-foreground disabled:opacity-50"
            >
              {uploadingMedia ? (
                <Loader2 className="size-5 animate-spin" />
              ) : (
                <>
                  <ImagePlus className="size-5" />
                  <span className="text-xs">{t("addMedia")}</span>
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

        <div className="space-y-2">
          <Label>{t("tagsLabel")}</Label>
          <TagInput
            value={form.tags}
            onChange={(v) => set("tags", v)}
            placeholder={t("tagsPlaceholder")}
            max={8}
            maxTagLength={24}
          />
        </div>
      </FormSection>

      {spaces.length > 0 && (
        <FormSection title={t("postToSpace")} description={t("sectionSpaceBody")}>
          <Select
            value={form.spaceId || "none"}
            onValueChange={(v) => set("spaceId", v === "none" ? "" : v)}
          >
            <SelectTrigger className="max-w-sm">
              <SelectValue placeholder={t("noSpace")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">{t("noSpace")}</SelectItem>
              {spaces.map((sp) => (
                <SelectItem key={sp.id} value={sp.id}>
                  {sp.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FormSection>
      )}

      <StickyActions>
        <Button type="button" variant="ghost" onClick={() => router.back()}>
          {common("cancel")}
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="size-4 animate-spin" />}
          {projectId ? t("update") : t("publish")}
        </Button>
      </StickyActions>
    </form>
  );
}
