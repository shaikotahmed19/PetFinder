// @vitest-environment node
import { afterEach, beforeEach, expect, it } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { metrics, type MetricsEnv } from "../../server/metrics";
import { wrapSQLite } from "../../server/dev";
let db: DatabaseSync;
let env: MetricsEnv;
beforeEach(() => {
  db = new DatabaseSync(":memory:");
  db.exec(readFileSync("server/migrations/0001_downloads.sql", "utf8"));
  env = { DB: wrapSQLite(db), mode: "local" };
});
afterEach(() => db.close());
const event = { id: "12345678-1234-4123-8123-123456789012", kind: "pdf" };
it("rejects SQL injection inputs without changing stored events", async () => {
  expect(
    (await post({ ...event, kind: "pdf'); DROP TABLE downloads;--" })).status,
  ).toBe(400);
  expect((await post({ ...event, id: "' OR 1=1 --" })).status).toBe(400);
  expect(db.prepare("SELECT COUNT(*) AS n FROM downloads").get()?.n).toBe(0);
});
it("rejects missing origin, hostile fetch metadata and spoofed JSON content types", async () => {
  for (const headers of [
    { "Content-Type": "application/json" },
    {
      "Content-Type": "application/json",
      Origin: "https://example.test",
      "Sec-Fetch-Site": "cross-site",
    },
    {
      "Content-Type": "application/json",
      Origin: "https://example.test",
      "Sec-Fetch-Site": "same-site",
    },
  ] as Record<string, string>[]) {
    expect(
      (
        await metrics(
          new Request("https://example.test/api/downloads", {
            method: "POST",
            headers,
            body: JSON.stringify(event),
          }),
          env,
          "local",
        )
      ).status,
    ).toBe(403);
  }
  expect(
    (
      await metrics(
        new Request("https://example.test/api/downloads", {
          method: "POST",
          headers: {
            Origin: "https://example.test",
            "Content-Type": "application/json-evil",
          },
          body: JSON.stringify(event),
        }),
        env,
        "local",
      )
    ).status,
  ).toBe(415);
});
function post(body: unknown, origin = "https://example.test") {
  return metrics(
    new Request("https://example.test/api/downloads", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify(body),
    }),
    env,
    "127.0.0.1",
  );
}
it("stores a valid event once and returns real public counts", async () => {
  expect((await post(event)).status).toBe(202);
  expect((await post(event)).status).toBe(202);
  const result = await metrics(
    new Request("https://example.test/api/metrics"),
    env,
    "local",
  );
  expect(await result.json()).toEqual({ total: 1, mode: "local" });
});
it("preserves existing metrics during the kit migration and counts a ZIP once", async () => {
  await post(event);
  db.exec(readFileSync("server/migrations/0002_kit_downloads.sql", "utf8"));
  const kit = { id: "22345678-1234-4123-8123-123456789012", kind: "kit" };
  expect((await post(kit)).status).toBe(202);
  await post(kit);
  expect(db.prepare("SELECT COUNT(*) AS n FROM downloads").get()?.n).toBe(2);
});
it("does not accept pet information or foreign origins", async () => {
  expect((await post({ ...event, email: "private@example.com" })).status).toBe(
    400,
  );
  expect((await post(event, "https://foreign.test")).status).toBe(403);
  expect(db.prepare("SELECT COUNT(*) AS n FROM downloads").get()?.n).toBe(0);
});
it("makes only aggregate statistics public without a key", async () => {
  await post(event);
  const response = await metrics(
    new Request("https://example.test/api/statistics"),
    env,
    "public",
  );
  expect(response.status).toBe(200);
  const data = await response.json();
  expect(Object.keys(data).sort()).toEqual([
    "daily",
    "formats",
    "mode",
    "total",
  ]);
  expect(data.total).toBe(1);
  expect(data.formats).toEqual([{ kind: "pdf", total: 1 }]);
  expect(data.daily[0].total).toBe(1);
  expect(Object.keys(data.daily[0]).sort()).toEqual(["day", "total"]);
  expect(
    (
      await metrics(
        new Request("https://example.test/api/admin/metrics"),
        env,
        "public",
      )
    ).status,
  ).toBe(404);
  expect(
    (
      await metrics(
        new Request("https://example.test/api/statistics", {
          method: "POST",
          headers: { Origin: "https://example.test" },
        }),
        env,
        "public",
      )
    ).status,
  ).toBe(405);
});
it("rate limits public statistics requests", async () => {
  for (let i = 0; i < 30; i++)
    expect(
      (
        await metrics(
          new Request("https://example.test/api/statistics"),
          env,
          "reader",
        )
      ).status,
    ).toBe(200);
  expect(
    (
      await metrics(
        new Request("https://example.test/api/statistics"),
        env,
        "reader",
      )
    ).status,
  ).toBe(429);
});
it("bounds payloads and rate limits repeated requests", async () => {
  expect((await post({ text: "x".repeat(300) })).status).toBe(413);
  for (let i = 0; i < 30; i++) await post(event);
  expect((await post(event)).status).toBe(429);
});
