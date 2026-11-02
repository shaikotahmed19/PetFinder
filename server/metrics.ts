export interface Statement {
  bind(...values: (string | number)[]): Statement;
  first<T>(): Promise<T | null>;
  all<T>(): Promise<{ results: T[] }>;
  run(): Promise<unknown>;
}
export interface Database {
  prepare(sql: string): Statement;
}
export interface MetricsEnv {
  DB: Database;
  ADMIN_TOKEN: string;
  mode: "local" | "production";
}
const kinds = ["pdf", "poster", "square", "story", "kit"];
function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    },
  });
}
async function digest(value: string) {
  return new Uint8Array(
    await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
  );
}
async function secureEquals(a: string, b: string) {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}
export async function metrics(request: Request, env: MetricsEnv, ip: string) {
  const path = new URL(request.url).pathname;
  if (!["/api/metrics", "/api/admin/metrics", "/api/downloads"].includes(path))
    return json({ error: "Not found" }, 404);
  if (!env.ADMIN_TOKEN || env.ADMIN_TOKEN.length < 32)
    return json({ error: "Download statistics are not configured." }, 503);
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin)
    return json({ error: "Origin not allowed" }, 403);
  const site = request.headers.get("sec-fetch-site");
  if (site === "cross-site" || site === "same-site")
    return json({ error: "Cross-origin requests are not allowed" }, 403);
  if (
    request.method === "POST" &&
    origin !== new URL(request.url).origin &&
    site !== "same-origin"
  )
    return json({ error: "A same-origin request is required" }, 403);
  if (!(
    (request.method === "GET" &&
      ["/api/metrics", "/api/admin/metrics"].includes(path)) ||
    (request.method === "POST" && path === "/api/downloads")
  ))
    return json({ error: "Method not allowed" }, 405);
  if (request.method === "GET" && path === "/api/metrics") {
    const result = await env.DB.prepare(
      "SELECT COUNT(*) AS total FROM downloads",
    ).first<{ total: number }>();
    return json({ total: result?.total ?? 0, mode: env.mode });
  }
  // Store only a short-lived keyed hash for rate limiting, never a raw IP address.
  const minute = Math.floor(Date.now() / 60000);
  const rateHash = Array.from(
    await digest(`${env.ADMIN_TOKEN}:${ip}:${minute}`),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
  const bucket = await env.DB.prepare(
    "INSERT INTO rate_limits(key,attempts,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=attempts+1 RETURNING attempts",
  )
    .bind(rateHash, minute + 2)
    .first<{ attempts: number }>();
  await env.DB.prepare("DELETE FROM rate_limits WHERE expires < ?")
    .bind(minute)
    .run();
  if ((bucket?.attempts ?? 0) > 30)
    return json({ error: "Too many requests. Try again in a minute." }, 429);
  if (request.method === "GET" && path === "/api/admin/metrics") {
    if (
      !(await secureEquals(
        request.headers.get("Authorization") ?? "",
        `Bearer ${env.ADMIN_TOKEN}`,
      ))
    )
      return json({ error: "Incorrect admin key." }, 401);
    const summary = await env.DB.prepare(
      "SELECT kind, COUNT(*) AS total FROM downloads GROUP BY kind",
    ).all<{ kind: string; total: number }>();
    const daily = await env.DB.prepare(
      "SELECT substr(created_at,1,10) AS day,COUNT(*) AS total FROM downloads WHERE created_at>=datetime('now','-30 days') GROUP BY day ORDER BY day DESC",
    ).all<{ day: string; total: number }>();
    return json({
      total: summary.results.reduce((sum, r) => sum + r.total, 0),
      formats: summary.results,
      daily: daily.results,
      mode: env.mode,
    });
  }
  if (request.method !== "POST" || path !== "/api/downloads")
    return json({ error: "Method not allowed" }, 405);
  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  )
    return json({ error: "JSON required" }, 415);
  if (Number(request.headers.get("content-length")) > 256)
    return json({ error: "Request too large" }, 413);
  const reader = request.body?.getReader();
  let payload = "";
  let size = 0;
  const decoder = new TextDecoder();
  if (reader) {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > 256) {
        await reader.cancel();
        return json({ error: "Request too large" }, 413);
      }
      payload += decoder.decode(chunk.value, { stream: true });
    }
    payload += decoder.decode();
  }
  if (payload.length > 256) return json({ error: "Request too large" }, 413);
  let body: unknown;
  try {
    body = JSON.parse(payload);
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }
  if (!body || typeof body !== "object")
    return json({ error: "Invalid event" }, 400);
  const event = body as Record<string, unknown>;
  if (
    Object.keys(event).some((k) => k !== "id" && k !== "kind") ||
    typeof event.id !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      event.id,
    ) ||
    typeof event.kind !== "string" ||
    !kinds.includes(event.kind)
  )
    return json({ error: "Invalid download event" }, 400);
  await env.DB.prepare(
    "INSERT OR IGNORE INTO downloads(id,kind,created_at) VALUES(?,?,?)",
  )
    .bind(event.id, event.kind, new Date().toISOString())
    .run();
  return json({ accepted: true }, 202);
}
