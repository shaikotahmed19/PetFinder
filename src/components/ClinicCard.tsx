import { useState } from "react";
import { pages, siteOrigin } from "../features/seo";

export default function ClinicCard() {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function createCard() {
    const origin =
      siteOrigin(import.meta.env.VITE_SITE_URL) || window.location.origin;
    if (
      !origin.startsWith("https://") ||
      ["localhost", "127.0.0.1", "[::1]"].includes(new URL(origin).hostname)
    ) {
      setStatus(
        "A public HTTPS site address is needed for a scannable card. Set VITE_SITE_URL to the published site address.",
      );
      return;
    }
    setBusy(true);
    setStatus("Preparing your counter card…");
    try {
      const [{ jsPDF }, { default: QRCode }] = await Promise.all([
        import("jspdf"),
        import("qrcode"),
      ]);
      const address = origin + pages.create.path;
      const qr = await QRCode.toDataURL(address, { width: 512, margin: 4 });
      const pdf = new jsPDF({ format: "a6", unit: "mm" });
      pdf.setTextColor("#205647");
      pdf.setFontSize(12);
      pdf.text("PawNotice", 12, 17);
      pdf.setFontSize(22);
      pdf.text(["Lost or found", "a pet?"], 12, 35);
      pdf.setFontSize(12);
      pdf.text(
        ["Scan to make a free pet poster.", "Use your own photo. No sign-up."],
        12,
        58,
      );
      pdf.addImage(qr, "PNG", 26, 72, 53, 53);
      pdf.setFontSize(9);
      pdf.text(pdf.splitTextToSize(address, 86), 52.5, 132, {
        align: "center",
      });
      pdf.save("pawnotice-clinic-counter-card.pdf");
      setStatus("Your A6 counter card is ready to print.");
    } catch {
      setStatus("The card could not be created. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="clinic-card shell">
      <summary>For clinics and rescue groups</summary>
      <p>
        Put a QR card on your counter so visitors can open the poster maker on
        their phones.
      </p>
      <button className="text-button" disabled={busy} onClick={createCard}>
        Download counter card (PDF)
      </button>
      <p role="status">{status}</p>
    </details>
  );
}
