import QRCode from "qrcode";

import type { Pet, Settings } from "../features/model";
import { posterData, contactAction, noticeHeading } from "../features/content";
import { loadImage, download } from "./image";
export type Output = "poster" | "square" | "story";
export async function renderPoster(
  p: Pet,
  photo: string,
  s: Settings,
  output: Output = "poster",
) {
  const reunited = p.notice === "reunited";
  const found = p.notice === "found";
  s = { ...s, qr: s.qr && !reunited };
  const w = output === "poster" ? 1600 : 1080,
    h =
      output === "square"
        ? 1080
        : output === "story"
          ? 1920
          : s.paper === "a4"
            ? 2263
            : 2071;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const scale = w / 1080;
  ctx.scale(scale, scale);
  const H = h / scale;
  const pad = 64,
    inner = 1080 - pad * 2;
  const urgent = s.template === "urgent";
  const ink = "#163f38",
    accent = urgent
      ? reunited
        ? "#36715b"
        : found
          ? "#285c79"
          : "#b83e2f"
      : ink;
  const d = posterData(p);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 1080, H);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 1080, 140);
  ctx.fillStyle = "white";
  ctx.font = "900 76px Arial";
  ctx.textAlign = "center";
  ctx.fillText(noticeHeading(p), 540, 99);
  ctx.textAlign = "left";
  let y = 176;
  function lines(text: string, size: number, bold = false, maxWidth = inner) {
    ctx.font = `${bold ? "700" : "400"} ${size}px Arial`;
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
    Math.min(compact ? 300 : output === "story" ? 700 : 620, available),
  );
  const im = await loadImage(photo);
  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, y, inner, photoH);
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
  const remaining = H - y - 45;
  const textScale = Math.min(1, remaining / bodyHeight);
  ctx.save();
  ctx.translate(pad, y);
  ctx.scale(textScale, textScale);
  let ty = 0;
  ctx.fillStyle = ink;
  function write(arr: string[], font: number, bold = false, gap = 10) {
    ctx.font = `${bold ? "700" : "400"} ${font}px Arial`;
    for (const line of arr) {
      ty += font * 1.2;
      ctx.fillText(line, 0, ty);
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
  write(contacts, compact ? 30 : 40, true);
  if (s.qr && contactAction(p)) {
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
  ctx.fillStyle = "#546a64";
  ctx.font = "19px Arial";
  ctx.textAlign = "center";
  ctx.fillText(
    reunited
      ? "Please update earlier posts and remove missing-pet posters."
      : found
        ? "Please provide proof of ownership when getting in touch."
        : "Please do not chase. Note the location and contact the owner.",
    540,
    H - 22,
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
