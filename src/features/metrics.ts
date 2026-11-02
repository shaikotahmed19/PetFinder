export type DownloadKind = "pdf" | "poster" | "square" | "story" | "kit";
export function downloadKind(name: string): DownloadKind | null {
  if (!/^(missing|found|reunited)-pet-/.test(name)) return null;
  if (name.endsWith("-kit.zip")) return "kit";
  if (name.endsWith(".pdf")) return "pdf";
  if (name.endsWith(".png")) {
    if (name.includes("-square")) return "square";
    if (name.includes("-story")) return "story";
    return "poster";
  }
  return null;
}
export function recordDownload(name: string) {
  const kind = downloadKind(name);
  if (!kind || !crypto.randomUUID) return;
  const body = JSON.stringify({ id: crypto.randomUUID(), kind });
  void fetch("/api/downloads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
    keepalive: true,
    credentials: "omit",
  })
    .then((response) => {
      if (response.ok)
        window.dispatchEvent(new Event("download-count-updated"));
    })
    .catch(() => {
      /* An unavailable counter must never prevent downloading. */
    });
}
export interface PublicMetrics {
  total: number;
  mode: "local" | "production";
}
export interface DownloadMetrics extends PublicMetrics {
  formats: { kind: string; total: number }[];
  daily: { day: string; total: number }[];
}
export async function readMetrics(
  signal?: AbortSignal,
): Promise<DownloadMetrics> {
  const response = await fetch("/api/statistics", {
    cache: "no-store",
    signal,
  });
  if (!response.ok)
    throw new Error(
      response.status === 429
        ? "Too many attempts. Please wait a minute."
        : "Statistics are unavailable. Check the counter backend configuration.",
    );
  const data = await response.json();
  if (
    !Number.isSafeInteger(data.total) ||
    data.total < 0 ||
    !["local", "production"].includes(data.mode) ||
    !Array.isArray(data.formats) ||
    !data.formats.every(
      (row: { kind: unknown; total: number }) =>
        typeof row?.kind === "string" &&
        Number.isSafeInteger(row.total) &&
        row.total >= 0,
    ) ||
    !Array.isArray(data.daily) ||
    !data.daily.every(
      (row: { day: unknown; total: number }) =>
        typeof row?.day === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(row.day) &&
        Number.isSafeInteger(row.total) &&
        row.total >= 0,
    )
  )
    throw new Error("The counter returned an invalid response.");
  return data;
}
