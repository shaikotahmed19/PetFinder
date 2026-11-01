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
export interface AdminMetrics extends PublicMetrics {
  formats: { kind: string; total: number }[];
  daily: { day: string; total: number }[];
}
export async function readMetrics(
  key?: string,
  signal?: AbortSignal,
): Promise<AdminMetrics> {
  const response = await fetch(key ? "/api/admin/metrics" : "/api/metrics", {
    headers: key ? { Authorization: `Bearer ${key}` } : {},
    cache: "no-store",
    signal,
  });
  if (!response.ok)
    throw new Error(
      response.status === 401
        ? "Incorrect admin key."
        : response.status === 429
          ? "Too many attempts. Please wait a minute."
          : "Statistics are unavailable. Check the counter backend configuration.",
    );
  const data = await response.json();
  if (
    !Number.isSafeInteger(data.total) ||
    data.total < 0 ||
    !["local", "production"].includes(data.mode)
  )
    throw new Error("The counter returned an invalid response.");
  return data;
}
