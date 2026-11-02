import type { Settings } from "../features/model";

// Open during the original button click, before asynchronous image rendering.
export function openPrintWindow() {
  const popup = window.open("about:blank", "_blank", "width=960,height=760");
  if (!popup)
    throw new Error(
      "Your browser blocked the print window. Allow pop-ups for this site or download the PDF to print it.",
    );
  popup.opener = null;
  popup.document.title = "Preparing your poster — PawNotice";
  popup.document.body.textContent = "Preparing your poster for printing…";
  return popup;
}

export async function printPoster(
  canvas: HTMLCanvasElement,
  paper: Settings["paper"],
  popup: Window,
) {
  if (popup.closed)
    throw new Error(
      "The print window was closed. Choose Print poster to try again.",
    );
  const doc = popup.document;
  doc.title = "Print poster — PawNotice";
  const style = doc.createElement("style");
  const width = paper === "a4" ? "210mm" : "215.9mm";
  const height = paper === "a4" ? "297mm" : "279.4mm";
  style.textContent = `
    @page { size: ${paper === "a4" ? "A4" : "letter"} portrait; margin: 0; }
    html, body { margin: 0; padding: 0; background: white; color: #243c32; }
    body { font-family: Arial, sans-serif; }
    .print-toolbar { padding: 16px; background: #f1f5ed; text-align: center; }
    .print-toolbar button { margin: 8px; padding: 12px 20px; cursor: pointer; }
    img { display: block; width: ${width}; height: ${height}; object-fit: contain; margin: auto; }
    @media print {
      .print-toolbar { display: none; }
      html, body { width: ${width}; height: ${height}; }
      img { margin: 0; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    }
    @media screen and (max-width: 800px) { img { max-width: 100%; height: auto; } }
  `;
  doc.head.append(style);
  const toolbar = doc.createElement("div");
  toolbar.className = "print-toolbar";
  const note = doc.createElement("p");
  note.textContent = `Paper: ${paper === "a4" ? "A4" : "US Letter"}. Choose your printer and check the paper size, margins and scaling in the print dialog. If it does not open automatically, use the button below.`;
  const button = doc.createElement("button");
  button.type = "button";
  button.textContent = "Open print dialog";
  const openDialog = () => {
    popup.focus();
    popup.print();
  };
  button.addEventListener("click", openDialog);
  toolbar.append(note, button);
  const image = doc.createElement("img");
  image.alt = "Your printable pet poster";
  const loaded = new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(
      () =>
        reject(
          new Error(
            "The print image took too long to load. Download the PDF to print instead.",
          ),
        ),
      15000,
    );
    image.onload = () => {
      clearTimeout(timeout);
      resolve();
    };
    image.onerror = () => {
      clearTimeout(timeout);
      reject(
        new Error(
          "The print preview could not load. Download the PDF to print instead.",
        ),
      );
    };
  });
  doc.body.replaceChildren(toolbar, image);
  image.src = canvas.toDataURL("image/png");
  await loaded;
  if (!popup.closed) openDialog();
}
