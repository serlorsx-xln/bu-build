"use client";

import * as React from "react";
import { AppImage } from "@/components/app-image";
import { useTranslations } from "next-intl";
import { ImagePlus, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { uploadFile } from "@/lib/upload-client";

interface ImageUploadProps {
  value?: string | null;
  onChange: (url: string | null) => void;
  folder: string;
  className?: string;
  aspect?: "square" | "video" | "banner";
  label?: string;
}

export function ImageUpload({
  value,
  onChange,
  folder,
  className,
  aspect = "video",
  label,
}: ImageUploadProps) {
  const t = useTranslations("common");
  const tu = useTranslations("upload");
  const uploadLabel = label ?? t("uploadImage");
  const [uploading, setUploading] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      const data = await uploadFile(file, folder);
      onChange(data.url);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : tu("failed"));
    } finally {
      setUploading(false);
    }
  }

  const aspectClass =
    aspect === "square"
      ? "aspect-square"
      : aspect === "banner"
        ? "aspect-[3/1] lg:aspect-[5/1]"
        : "aspect-video";

  return (
    <div className={cn("relative", className)}>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />
      {value ? (
        <div
          className={cn(
            "group relative w-full overflow-hidden rounded-xl border border-border bg-muted",
            aspectClass,
          )}
        >
          <AppImage
            src={value}
            alt={uploadLabel}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 600px"
          />
          <button
            type="button"
            aria-label={t("remove")}
            onClick={() => onChange(null)}
            className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-lg bg-black/60 text-white opacity-100 transition-opacity focus-visible:opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
          >
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          aria-label={uploadLabel}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border-strong bg-card text-muted-foreground transition-colors hover:border-solid hover:text-foreground disabled:opacity-60",
            aspectClass,
          )}
        >
          {uploading ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <>
              <ImagePlus className="size-5" />
              {aspect !== "square" && <span className="text-xs">{uploadLabel}</span>}
            </>
          )}
        </button>
      )}
    </div>
  );
}
