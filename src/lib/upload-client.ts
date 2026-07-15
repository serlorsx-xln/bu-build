export async function uploadFile(
  file: File,
  folder: string,
): Promise<{ url: string; type: "IMAGE" | "VIDEO" }> {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("folder", folder);
  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(typeof data.error === "string" ? data.error : "Upload failed");
  }
  return data as { url: string; type: "IMAGE" | "VIDEO" };
}
