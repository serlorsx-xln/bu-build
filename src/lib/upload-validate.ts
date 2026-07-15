const SIGNATURES: Record<string, number[][]> = {
  "image/jpeg": [[0xff, 0xd8, 0xff]],
  "image/png": [[0x89, 0x50, 0x4e, 0x47]],
  "image/gif": [[0x47, 0x49, 0x46, 0x38]],
  "image/webp": [[0x52, 0x49, 0x46, 0x46]], // RIFF header; WEBP at offset 8
  "video/mp4": [[0x00, 0x00, 0x00], [0x66, 0x74, 0x79, 0x70]], // ftyp at offset 4
  "video/webm": [[0x1a, 0x45, 0xdf, 0xa3]],
};

function matchesSignature(buffer: Buffer, bytes: number[], offset = 0): boolean {
  if (buffer.length < offset + bytes.length) return false;
  return bytes.every((b, i) => buffer[offset + i] === b);
}

export function validateUploadMagic(buffer: Buffer, mimeType: string): boolean {
  const sigs = SIGNATURES[mimeType];
  if (!sigs) return false;

  if (mimeType === "image/webp") {
    return (
      matchesSignature(buffer, [0x52, 0x49, 0x46, 0x46]) &&
      matchesSignature(buffer, [0x57, 0x45, 0x42, 0x50], 8)
    );
  }

  if (mimeType === "video/mp4") {
    return (
      buffer.length >= 12 &&
      matchesSignature(buffer, [0x66, 0x74, 0x79, 0x70], 4)
    );
  }

  return sigs.some((bytes) => matchesSignature(buffer, bytes));
}
