import "server-only";
import { writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { env } from "@/lib/env";

export interface StorageAdapter {
  put(key: string, body: Buffer, contentType: string): Promise<string>;
  publicUrl(key: string): string;
}

class DiskAdapter implements StorageAdapter {
  private root = join(process.cwd(), "public", "uploads");

  async put(key: string, body: Buffer): Promise<string> {
    const full = join(this.root, key);
    await mkdir(join(full, ".."), { recursive: true });
    await writeFile(full, body);
    return this.publicUrl(key);
  }

  publicUrl(key: string): string {
    return `/uploads/${key}`;
  }
}

class R2Adapter implements StorageAdapter {
  // Lazily import the AWS SDK so disk-only deployments stay lean.
  private async client() {
    const { S3Client } = await import("@aws-sdk/client-s3");
    return new S3Client({
      region: "auto",
      endpoint: `https://${env.r2.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: env.r2.accessKeyId,
        secretAccessKey: env.r2.secretAccessKey,
      },
    });
  }

  async put(key: string, body: Buffer, contentType: string): Promise<string> {
    const { PutObjectCommand } = await import("@aws-sdk/client-s3");
    const client = await this.client();
    await client.send(
      new PutObjectCommand({
        Bucket: env.r2.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
    return this.publicUrl(key);
  }

  publicUrl(key: string): string {
    return `${env.r2.publicUrl.replace(/\/$/, "")}/${key}`;
  }
}

export const storage: StorageAdapter =
  env.storageDriver === "r2" ? new R2Adapter() : new DiskAdapter();

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const VIDEO_TYPES = ["video/mp4", "video/webm"];
export const ALLOWED_UPLOAD_TYPES = [...IMAGE_TYPES, ...VIDEO_TYPES];
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25MB

const EXT_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export function uploadKey(folder: string, contentType: string): string {
  const ext = EXT_BY_MIME[contentType] ?? "bin";
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${folder}/${id}.${ext}`;
}

export function mediaTypeFor(contentType: string): "IMAGE" | "VIDEO" {
  return VIDEO_TYPES.includes(contentType) ? "VIDEO" : "IMAGE";
}
