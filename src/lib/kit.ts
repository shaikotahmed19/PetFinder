import { zipSync, strToU8 } from "fflate";
import type { Pet, Settings } from "../features/model";
import { caption } from "../features/content";
import { imageBlob, pdfBlob, renderPoster } from "./export";

export function packKit(files: Record<string, Uint8Array>, text: string) {
  return zipSync(
    {
      ...files,
      "caption.txt": strToU8(text),
      "READ-ME.txt": strToU8(
        "Your PawNotice kit\n\nposter.pdf: print at actual size on your selected paper.\nposter.png: high-resolution poster.\nsquare.png: social post (1080 x 1080).\nstory.png: story or status (1080 x 1920).\ncaption.txt: copy and paste alongside your image.\n\nChoose suitable local groups and follow their rules. You control what you share.\nYour photo and draft were processed in your browser.\nMade with PawNotice.",
      ),
    },
    { level: 0 },
  );
}

export async function createKit(
  pet: Pet,
  photo: string,
  settings: Settings,
  progress: (label: string) => void,
) {
  const files: Record<string, Uint8Array> = {};
  for (const kind of ["poster", "square", "story"] as const) {
    progress(
      `Preparing ${kind === "poster" ? "print poster" : kind + " image"}…`,
    );
    const canvas = await renderPoster(pet, photo, settings, kind);
    files[`${kind}.png`] = new Uint8Array(
      await (await imageBlob(canvas)).arrayBuffer(),
    );
    if (kind === "poster")
      files["poster.pdf"] = new Uint8Array(
        await (await pdfBlob(canvas, settings.paper)).arrayBuffer(),
      );
    canvas.width = canvas.height = 1;
  }
  progress("Packing your complete kit…");
  const bytes = packKit(files, caption(pet));
  return new Blob([new Uint8Array(bytes)], { type: "application/zip" });
}
