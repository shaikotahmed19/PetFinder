import { metrics, type MetricsEnv } from "./metrics";
interface Env extends Omit<MetricsEnv, "mode"> {
  ASSETS: { fetch(request: Request): Promise<Response> };
}
export default {
  async fetch(request: Request, env: Env) {
    if (new URL(request.url).pathname.startsWith("/api/")) {
      try {
        return await metrics(
          request,
          { ...env, mode: "production" },
          request.headers.get("CF-Connecting-IP") ?? "unknown",
        );
      } catch {
        return Response.json(
          { error: "Statistics are temporarily unavailable." },
          { status: 503, headers: { "Cache-Control": "no-store" } },
        );
      }
    }
    return env.ASSETS.fetch(request);
  },
};
