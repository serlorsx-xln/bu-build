"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Loader2, Plus } from "lucide-react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ImageUpload } from "@/components/image-upload";
import { FieldError } from "@/components/field-error";
import { useFieldErrors } from "@/hooks/use-field-errors";
import { createSpaceAction } from "../actions";

export function CreateSpaceDialog() {
  const router = useRouter();
  const t = useTranslations("spaces");
  const common = useTranslations("common");
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [iconUrl, setIconUrl] = React.useState<string | null>(null);
  const [isPrivate, setIsPrivate] = React.useState(false);
  const [pending, start] = React.useTransition();
  const { clear, applyResult, fieldProps, errorMessage } = useFieldErrors();

  function submit() {
    start(async () => {
      const res = await createSpaceAction({
        name,
        description,
        iconUrl,
        isPrivate,
      });
      if (!res.ok) {
        applyResult(res);
        return;
      }
      toast.success(t("create"));
      setOpen(false);
      router.push(`/spaces/${res.data.slug}`);
      router.refresh();
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="size-4" /> {t("create")}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("createTitle")}</DialogTitle>
          <DialogDescription>{t("subtitle")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="flex justify-center">
            <ImageUpload
              value={iconUrl}
              onChange={setIconUrl}
              folder="spaces"
              aspect="square"
              label={common("icon")}
              className="w-24"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sname">{t("nameLabel")}</Label>
            <Input
              id="sname"
              value={name}
              onChange={(e) => {
                clear("name");
                setName(e.target.value);
              }}
              {...fieldProps("name")}
            />
            <FieldError message={errorMessage("name")} field="name" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sdesc">{t("descriptionLabel")}</Label>
            <Textarea
              id="sdesc"
              value={description}
              onChange={(e) => {
                clear("description");
                setDescription(e.target.value);
              }}
              maxLength={300}
              {...fieldProps("description")}
            />
            <FieldError message={errorMessage("description")} field="description" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isPrivate}
              onChange={(e) => setIsPrivate(e.target.checked)}
              className="size-4 rounded border-border"
            />
            {t("privateLabel")}
          </label>
          <Button onClick={submit} disabled={pending} className="w-full">
            {pending && <Loader2 className="size-4 animate-spin" />}
            {t("create")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
