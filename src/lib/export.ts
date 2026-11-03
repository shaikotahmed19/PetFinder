import QRCode from "qrcode";

import type { Pet, Settings } from "../features/model";
import {
  posterData,
  contactAction,
  noticeHeading,
  posterAccent,
} from "../features/content";
import { loadImage, download } from "./image";
import { posterDesign } from "../features/posterDesigns";
export type Output = "poster" | "square" | "story";
export async function renderPoster(
  p: Pet,
  photo: string,
  s: Settings,
  output: Output = "poster",
  previewWidth?: number,
) {
  const reunited = p.notice === "reunited";
  const found = p.notice === "found";
  s = { ...s, qr: s.qr && !reunited };
  const design = posterDesign(s.template);
  const originalWidth = output === "poster" ? 1600 : 1080;
  const originalHeight =
    output === "square"
      ? 1080
      : output === "story"
        ? 1920
        : s.paper === "a4"
          ? 2263
          : 2071;
  const w = previewWidth ?? originalWidth;
  const h = Math.round((originalHeight * w) / originalWidth);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const scale = w / 1080;
  ctx.scale(scale, scale);
  const H = h / scale;
  const pad = design.layout === "frame" ? 82 : 64,
    inner = 1080 - pad * 2;
  const ink = design.ink,
    accent = posterAccent(p, s);
  const d = posterData(p);
  ctx.fillStyle = design.paper;
  ctx.fillRect(0, 0, 1080, H);
  const tagline = reunited
    ? "A LITTLE THANK YOU. A WHOLE LOT OF LOVE."
    : found
      ? "SOMEONE IS MISSING THIS FAMILIAR FACE."
      : "A FAMILIAR FACE. SOMEONE'S WHOLE WORLD.";
  let y = 220;
  ctx.textAlign = "center";
  ctx.fillStyle = accent;
  if (design.layout === "banner" || design.layout === "bold") {
    ctx.fillRect(0, 0, 1080, 140);
    ctx.fillStyle = design.layout === "bold" ? design.paper : "white";
    ctx.font = "900 76px Arial";
    ctx.fillText(noticeHeading(p), 540, 99);
    y = 176;
    if (design.layout === "bold") {
      ctx.fillStyle = accent;
      ctx.fillRect(22, 162, 5, H - 192);
      ctx.fillRect(1053, 162, 5, H - 192);
      ctx.font = "700 18px Arial";
      ctx.fillText(tagline, 540, 183);
      y = 220;
    }
  } else if (design.layout === "notice" || design.layout === "ribbon") {
    const ribbon = design.layout === "ribbon";
    ctx.fillRect(ribbon ? 32 : pad, 36, ribbon ? 1016 : inner, 112);
    ctx.fillStyle = "white";
    ctx.font = "900 72px Arial";
    ctx.fillText(noticeHeading(p), 540, 116);
    ctx.fillStyle = accent;
    ctx.font = "700 17px Arial";
    ctx.fillText(
      ribbon ? tagline : "A NEIGHBORHOOD THAT LOOKS OUT FOR EACH OTHER.",
      540,
      184,
    );
    if (ribbon) {
      ctx.fillRect(32, 158, 72, 9);
      ctx.fillRect(976, 158, 72, 9);
    }
  } else {
    if (design.layout === "frame") {
      for (const [x, yy, width, height] of [
        [22, 22, 1036, 9],
        [22, H - 31, 1036, 9],
        [22, 22, 9, H - 44],
        [1049, 22, 9, H - 44],
      ])
        ctx.fillRect(x, yy, width, height);
      ctx.fillRect(pad, 172, inner, 2);
    } else if (design.layout === "sunrise") {
      ctx.fillRect(0, 0, 1080, 16);
      ctx.font = "26px Georgia";
      ctx.fillText("A LITTLE HOPE GOES A LONG WAY", 540, 59);
    } else if (design.layout === "soft") {
      ctx.font = "38px Georgia";
      ctx.fillText("♥", 540, 59);
    } else if (design.layout === "coral") {
      ctx.fillRect(24, 24, 10, H - 48);
      ctx.fillRect(pad, 146, 126, 8);
    } else {
      ctx.font = "700 17px Arial";
      ctx.fillText(tagline, 540, 48);
      ctx.fillRect(450, 173, 180, 2);
    }
    ctx.font = `700 ${design.layout === "frame" ? 70 : 76}px ${design.font}`;
    ctx.textAlign = design.layout === "coral" ? "left" : "center";
    ctx.fillText(noticeHeading(p), design.layout === "coral" ? pad : 540, 130);
    if (design.layout !== "editorial" && design.layout !== "frame") {
      ctx.font = "700 17px Arial";
      ctx.fillText(tagline, design.layout === "coral" ? pad : 540, 186);
    }
  }
  ctx.textAlign = "left";
  function lines(text: string, size: number, bold = false, maxWidth = inner) {
    ctx.font = `${bold ? "700" : "400"} ${size}px ${bold && size > 40 ? design.font : "Arial"}`;
    const out: string[] = [];
    let line = "";
    for (const word of text.split(/\s+/)) {
      let rest = word;
      while (ctx.measureText(rest).width > maxWidth) {
        let cut = rest.length - 1;
        while (cut > 1 && ctx.measureText(rest.slice(0, cut)).width > maxWidth)
          cut--;
        if (line) {
          out.push(line);
          line = "";
        }
        out.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      const test = line ? line + " " + rest : rest;
      if (ctx.measureText(test).width > maxWidth && line) {
        out.push(line);
        line = rest;
      } else line = test;
    }
    if (line) out.push(line);
    return out;
  }
  const compact = output === "square";
  const size = compact ? 26 : 30;
  const nameLines = lines(d.name, compact ? 52 : 68, true);
  const descriptionLines = lines(
    reunited ? "Safe at home. Thank you for helping." : d.description,
    size,
  );
  const locationLines = reunited
    ? []
    : lines((found ? "Found near: " : "Last seen: ") + d.location, size, true);
  const dateLines = reunited ? [] : lines(d.date, size);
  const featureLines = reunited ? [] : lines(d.features, size);
  const additionalLines = d.additional ? lines(d.additional, size) : [];
  const contacts = d.contacts.flatMap((t) =>
    lines(t, compact ? 30 : 40, true, s.qr ? inner - 180 : inner),
  );
  const lineH = size * 1.3;
  const bodyHeight =
    nameLines.length * (compact ? 58 : 76) +
    descriptionLines.length * lineH +
    locationLines.length * lineH +
    dateLines.length * lineH +
    (featureLines.length + additionalLines.length) * lineH +
    contacts.length * (compact ? 38 : 48) +
    (s.qr ? 250 : 160);
  const available = H - y - 70 - bodyHeight;
  const photoH = Math.max(
    100,
    Math.min(
      compact ? 300 : output === "story" ? 700 : design.centered ? 660 : 620,
      available,
    ),
  );
  const im = await loadImage(photo);
  if (["editorial", "soft", "frame", "sunrise"].includes(design.layout)) {
    ctx.fillStyle = design.layout === "frame" ? accent : "#ffffff";
    ctx.fillRect(pad - 12, y - 12, inner + 24, photoH + 24);
  }
  if (design.layout === "coral") {
    ctx.fillStyle = accent;
    ctx.fillRect(pad - 12, y + 18, 5, photoH - 36);
  }
  ctx.save();
  ctx.beginPath();
  if (
    (design.layout === "soft" || design.layout === "sunrise") &&
    ctx.roundRect
  )
    ctx.roundRect(pad, y, inner, photoH, design.layout === "soft" ? 80 : 36);
  else ctx.rect(pad, y, inner, photoH);
  ctx.clip();
  ctx.translate(pad + inner / 2, y + photoH / 2);
  ctx.rotate((s.rotation * Math.PI) / 180);
  const rw = s.rotation % 180 ? im.height : im.width,
    rh = s.rotation % 180 ? im.width : im.height;
  const fit = Math.max(inner / rw, photoH / rh) * s.zoom;
  const overflowX = rw * fit - inner,
    overflowY = rh * fit - photoH;
  ctx.translate((0.5 - s.x / 100) * overflowX, (0.5 - s.y / 100) * overflowY);
  ctx.drawImage(
    im,
    (-im.width * fit) / 2,
    (-im.height * fit) / 2,
    im.width * fit,
    im.height * fit,
  );
  ctx.restore();
  y += photoH + 30;
  // Fit all text together for worst-case long descriptions without clipping.
  const remaining = H - y - (design.layout === "frame" ? 75 : 45);
  const textScale = Math.min(1, remaining / bodyHeight);
  ctx.save();
  ctx.translate(pad, y);
  ctx.scale(textScale, textScale);
  let ty = 0;
  ctx.fillStyle = ink;
  function write(
    arr: string[],
    font: number,
    bold = false,
    gap = 10,
    alignCenter = design.centered,
  ) {
    ctx.font = `${bold ? "700" : "400"} ${font}px ${font > 40 ? design.font : "Arial"}`;
    for (const line of arr) {
      ty += font * 1.2;
      ctx.textAlign = alignCenter ? "center" : "left";
      ctx.fillText(line, alignCenter ? inner / 2 : 0, ty);
    }
    ty += gap;
  }
  write(nameLines, compact ? 52 : 68, true);
  write(descriptionLines, size);
  write(locationLines, size, true);
  write(dateLines, size);
  write(featureLines, size);
  write(additionalLines, size);
  ctx.fillStyle = accent;
  write(
    [
      reunited
        ? "A COMMUNITY THAT CARES. THANK YOU."
        : found
          ? "IS THIS YOUR PET? PLEASE GET IN TOUCH."
          : "SEEN THEM? PLEASE GET IN TOUCH.",
    ],
    compact ? 23 : 28,
    true,
  );
  ctx.fillStyle = ink;
  const contactY = ty;
  // QR codes reserve the right edge, so contact text stays left-aligned.
  write(contacts, compact ? 30 : 40, true, 10, !s.qr && design.centered);
  if (s.qr && contactAction(p)) {
    ctx.textAlign = "left";
    const qr = await QRCode.toDataURL(contactAction(p), {
      width: 160,
      margin: 2,
      errorCorrectionLevel: "M",
    });
    const q = await loadImage(qr);
    ctx.drawImage(q, inner - 160, contactY - 15, 150, 150);
    ctx.font = "18px Arial";
    ctx.fillText(
      p.preferred === "email" ? "Scan to email" : "Scan to call",
      inner - 160,
      contactY + 155,
    );
  }
  ctx.restore();
  ctx.fillStyle = design.layout === "bold" ? "#d2dce3" : ink;
  ctx.font = "19px Arial";
  ctx.textAlign = "center";
  ctx.fillText(
    reunited
      ? "Please update earlier posts and remove missing-pet posters."
      : found
        ? "Please provide proof of ownership when getting in touch."
        : "Please do not chase. Note the location and contact the owner.",
    540,
    H - (design.layout === "frame" ? 48 : 22),
  );
  return c;
}
export async function imageBlob(canvas: HTMLCanvasElement) {
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Image export failed."))),
      "image/png",
    ),
  );
  return blob;
}
export async function exportImage(canvas: HTMLCanvasElement, name: string) {
  const blob = await imageBlob(canvas);
  download(blob, name);
  return blob;
}
export async function exportPDF(
  canvas: HTMLCanvasElement,
  paper: Settings["paper"],
  name = "missing-pet-poster.pdf",
) {
  download(await pdfBlob(canvas, paper), name);
}
export async function pdfBlob(
  canvas: HTMLCanvasElement,
  paper: Settings["paper"],
) {
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: paper === "a4" ? "a4" : "letter",
  });
  pdf.addImage(
    canvas.toDataURL("image/jpeg", 0.95),
    "JPEG",
    0,
    0,
    pdf.internal.pageSize.getWidth(),
    pdf.internal.pageSize.getHeight(),
  );
  return pdf.output("blob");
}
