import { metrics, type MetricsEnv } from "./metrics";
import { securityHeaders } from "./security";
interface Env extends Omit<MetricsEnv, "mode"> {
  ASSETS: { fetch(request: Request): Promise<Response> };
}
export default {
  async fetch(request: Request, env: Env) {
    if (new URL(request.url).pathname.endsWith(".map"))
      return securityHeaders(new Response("Not found", { status: 404 }));
    if (new URL(request.url).pathname.startsWith("/api/")) {
      try {
        return securityHeaders(
          await metrics(
            request,
            { ...env, mode: "production" },
            request.headers.get("CF-Connecting-IP") ?? "unknown",
          ),
        );
      } catch {
        return securityHeaders(
          Response.json(
            { error: "Statistics are temporarily unavailable." },
            { status: 503, headers: { "Cache-Control": "no-store" } },
          ),
        );
      }
    }
    return securityHeaders(await env.ASSETS.fetch(request));
  },
};
