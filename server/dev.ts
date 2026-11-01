import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { resolve } from "node:path";
import type { Plugin } from "vite";
import { metrics, type Database, type Statement } from "./metrics";
export function wrapSQLite(db: DatabaseSync): Database {
  return {
    prepare(sql) {
      let args: (string | number)[] = [];
      const statement: Statement = {
        bind(...values) {
          args = values;
          return statement;
        },
        async first<T>() {
          return (db.prepare(sql).get(...args) as T | undefined) ?? null;
        },
        async all<T>() {
          return { results: db.prepare(sql).all(...args) as T[] };
        },
        async run() {
          return db.prepare(sql).run(...args);
        },
      };
      return statement;
    },
  };
}
export function localMetrics(): Plugin {
  return {
    name: "local-download-metrics",
    apply: "serve",
    configureServer(server) {
      const dir = resolve(".local");
      mkdirSync(dir, { recursive: true });
      const tokenPath = resolve(dir, "admin-token");
      if (!existsSync(tokenPath))
        writeFileSync(tokenPath, randomBytes(32).toString("hex"), {
          mode: 0o600,
        });
      const token = readFileSync(tokenPath, "utf8").trim();
      const db = new DatabaseSync(resolve(dir, "downloads.sqlite"));
      db.exec(
        readFileSync(resolve("server/migrations/0001_downloads.sql"), "utf8"),
      );
      const version = db.prepare("PRAGMA user_version").get() as {
        user_version: number;
      };
      if (version.user_version < 2) {
        db.exec("BEGIN");
        try {
          db.exec(
            readFileSync(
              resolve("server/migrations/0002_kit_downloads.sql"),
              "utf8",
            ),
          );
          db.exec("PRAGMA user_version = 2; COMMIT");
        } catch (error) {
          db.exec("ROLLBACK");
          throw error;
        }
      }
      const store = wrapSQLite(db);
      server.httpServer?.once("close", () => db.close());
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/api/")) return next();
        try {
          const host = req.headers.host ?? "";
          if (!/^(127\.0\.0\.1|localhost|\[::1\])(?::\d+)?$/.test(host)) {
            res.statusCode = 403;
            res.end("Local metrics accept loopback requests only.");
            return;
          }
          const chunks: Buffer[] = [];
          let size = 0;
          for await (const chunk of req) {
            size += chunk.length;
            if (size > 256) {
              res.statusCode = 413;
              res.end("Request too large");
              return;
            }
            chunks.push(Buffer.from(chunk));
          }
          const headers = new Headers();
          for (const [name, value] of Object.entries(req.headers))
            if (value)
              headers.set(name, Array.isArray(value) ? value.join(",") : value);
          const request = new Request(`http://${host}${req.url}`, {
            method: req.method,
            headers,
            ...(req.method !== "GET" && req.method !== "HEAD"
              ? { body: Buffer.concat(chunks).toString() }
              : {}),
          });
          const result = await metrics(
            request,
            { DB: store, ADMIN_TOKEN: token, mode: "local" },
            req.socket.remoteAddress ?? "local",
          );
          res.statusCode = result.status;
          result.headers.forEach((value, name) => res.setHeader(name, value));
          res.end(await result.text());
        } catch {
          res.statusCode = 500;
          res.end(
            JSON.stringify({
              error: "Statistics are temporarily unavailable.",
            }),
          );
        }
      });
    },
  };
}
