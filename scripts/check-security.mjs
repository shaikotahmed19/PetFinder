import { readdir, readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
const root = resolve("dist");
let pages = 0;
async function check(dir) {
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = resolve(dir, item.name);
    if (
      /^(?:\.env|\.local|\.git|admin-token)/.test(item.name) ||
      /\.(?:map|sqlite(?:3)?|db)$/.test(item.name)
    )
      throw new Error(`Private or debug artifact in dist: ${item.name}`);
    if (item.isDirectory()) {
      await check(path);
      continue;
    }
    if (!item.name.endsWith(".html")) continue;
    pages++;
    const html = await readFile(path, "utf8");
    const policy = html.match(
      /http-equiv="Content-Security-Policy" content="([^"]+)"/,
    )?.[1];
    if (
      !policy ||
      !policy.includes("object-src 'none'") ||
      !policy.includes("base-uri 'none'")
    )
      throw new Error(`Missing CSP in ${path}`);
    const scripts = policy
      .split(";")
      .find((directive) => directive.trim().startsWith("script-src"));
    if (
      !scripts ||
      scripts.includes("unsafe-inline") ||
      scripts.includes("unsafe-eval")
    )
      throw new Error("Unsafe script policy");
    for (const [, attrs, content] of html.matchAll(
      /<script\b([^>]*)>([\s\S]*?)<\/script>/g,
    )) {
      if (/\bsrc\s*=/.test(attrs) || !content.trim()) continue;
      const hash = `'sha256-${createHash("sha256").update(content).digest("base64")}'`;
      if (!scripts.includes(hash))
        throw new Error(`Inline script hash mismatch in ${path}`);
    }
    if (!html.includes('src="/theme-init.js"'))
      throw new Error(`Missing safe theme initializer in ${path}`);
  }
}
await check(root);
if (!pages)
  throw new Error("Build the site before checking its security artifacts.");
console.log(
  `Security artifacts verified: ${pages} pages, CSP hashes match, no source maps or private-file artifacts.`,
);
