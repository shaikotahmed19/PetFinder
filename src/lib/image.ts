import { recordDownload } from "../features/metrics";
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () =>
      reject(
        new Error(
          "This image could not be decoded. Try a different JPEG, PNG, or WebP.",
        ),
      );
    im.src = src;
  });
}
export async function processPhoto(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Choose a JPEG, PNG, or WebP photo.");
  if (file.size > 12 * 1024 * 1024)
    throw new Error("Choose a photo smaller than 12 MB.");
  const url = URL.createObjectURL(file);
  try {
    const im = await loadImage(url);
    if (im.width * im.height > 80_000_000)
      throw new Error(
        "This photo has too many pixels. Please resize it first.",
      );
    const scale = Math.min(1, 1800 / Math.max(im.width, im.height));
    const c = document.createElement("canvas");
    c.width = im.width * scale;
    c.height = im.height * scale;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.drawImage(im, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.9);
  } finally {
    URL.revokeObjectURL(url);
  }
}
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  recordDownload(name);
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export async function validateRestoredPhoto(photo: string | null) {
  if (!photo) return;
  const encoded = photo.split(",")[1];
  let bytes: Uint8Array;
  try {
    const raw = atob(encoded);
    bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
  } catch {
    throw new Error(
      "The backup contains an invalid photo. Your current draft has been kept.",
    );
  }
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff)
    throw new Error(
      "The backup photo is not a valid JPEG. Your current draft has been kept.",
    );
  const im = await loadImage(photo);
  if (!im.width || !im.height || im.width > 1800 || im.height > 1800)
    throw new Error(
      "The backup photo exceeds the saved image limits. Your current draft has been kept.",
    );
}
