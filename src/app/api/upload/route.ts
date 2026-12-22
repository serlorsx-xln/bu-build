import { NextResponse } from "next/server";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/lib/auth/guards";
import { rateLimit } from "@/lib/ratelimit";
import {
  storage,
  uploadKey,
  ALLOWED_UPLOAD_TYPES,
  MAX_UPLOAD_BYTES,
  mediaTypeFor,
} from "@/lib/storage";
import { validateUploadMagic } from "@/lib/upload-validate";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const t = await getTranslations("upload");

  let user;
  try {
    user = await requireUser();
    if (!user.emailVerified) {
      return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
    }
  } catch {
    return NextResponse.json({ error: t("unauthorized") }, { status: 401 });
  }

  const rl = await rateLimit(`upload:${user.id}`, 30, 60 * 10);
  if (!rl.success) {
    return NextResponse.json({ error: t("rateLimit") }, { status: 429 });
  }

  const form = await req.formData();
  const file = form.get("file");
  const folder = (form.get("folder") as string) || "misc";

  if (!(file instanceof File)) {
    return NextResponse.json({ error: t("noFile") }, { status: 400 });
  }
  if (!ALLOWED_UPLOAD_TYPES.includes(file.type)) {
    return NextResponse.json({ error: t("unsupportedType") }, { status: 415 });
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: t("tooLarge") }, { status: 413 });
  }

  const safeFolder = folder.replace(/[^a-z0-9-]/gi, "").toLowerCase() || "misc";
  const key = uploadKey(safeFolder, file.type);
  const buffer = Buffer.from(await file.arrayBuffer());
  if (!validateUploadMagic(buffer, file.type)) {
    return NextResponse.json({ error: t("unsupportedType") }, { status: 415 });
  }
  const url = await storage.put(key, buffer, file.type);

  return NextResponse.json({
    url,
    type: mediaTypeFor(file.type),
  });
}
