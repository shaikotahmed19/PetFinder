import { recordDownload } from "../features/metrics";
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    // Only app-owned raster data, local object URLs and the bundled demo asset.
    // This is also a privacy boundary: drafts must never load a remote photo.
    if (
      !/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(src) &&
      !src.startsWith("blob:") &&
      src !== "/sample-pet.svg" &&
      src !== "/sample-retriever.jpg"
    ) {
      reject(new Error("Remote or unsupported image sources are not allowed."));
      return;
    }
    const im = new Image();
    const timeout = setTimeout(() => {
      im.src = "";
      reject(new Error("Image decoding timed out. Try a smaller photo."));
    }, 15000);
    im.onload = () => {
      clearTimeout(timeout);
      resolve(im);
    };
    im.onerror = () => {
      clearTimeout(timeout);
      reject(
        new Error(
          "This image could not be decoded. Try a different JPEG, PNG, or WebP.",
        ),
      );
    };
    im.src = src;
  });
}
export async function processPhoto(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Choose a JPEG, PNG, or WebP photo.");
  if (file.size > 12 * 1024 * 1024)
    throw new Error("Choose a photo smaller than 12 MB.");
  if (!file.size) throw new Error("This photo is empty.");
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const matches =
    file.type === "image/jpeg"
      ? bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
      : file.type === "image/png"
        ? [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v)
        : String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
          String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  if (!matches)
    throw new Error(
      "The photo contents do not match its JPEG, PNG or WebP type.",
    );
  const url = URL.createObjectURL(file);
  try {
    const im = await loadImage(url);
    if (!im.width || !im.height || im.width * im.height > 80_000_000)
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
