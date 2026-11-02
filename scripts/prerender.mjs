import { readFile, writeFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { loadEnv } from "vite";
import {
  render,
  pages,
  siteOrigin,
  structuredData,
} from "../.qa/ssr/entry-server.js";
const env = loadEnv("production", process.cwd(), "VITE_");
const origin = siteOrigin(process.env.VITE_SITE_URL || env.VITE_SITE_URL);
const outputDirectory = resolve(process.env.SEO_OUTPUT_DIR || "dist");
const template = await readFile(
  resolve(
    process.env.SEO_OUTPUT_DIR
      ? ".qa/ssr/base-template.html"
      : "dist/index.html",
  ),
  "utf8",
);
if (!process.env.SEO_OUTPUT_DIR)
  await writeFile(".qa/ssr/base-template.html", template);
await mkdir(outputDirectory, { recursive: true });
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
function withCsp(html) {
  const hashes = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)]
    .filter(([, attrs, content]) => !/\bsrc\s*=/.test(attrs) && content.trim())
    .map(
      ([, , content]) =>
        `'sha256-${createHash("sha256").update(content).digest("base64")}'`,
    );
  const policy = `default-src 'self'; script-src 'self' ${hashes.join(" ")}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'`;
  return html.replace(
    "<head>",
    `<head>\n<meta http-equiv="Content-Security-Policy" content="${escape(policy)}">`,
  );
}
for (const [view, page] of Object.entries(pages)) {
  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${escape(page.title)}</title>`)
    .replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?\s*>/s, "");
  html = html.replace(
    /<meta\s+property="og:(?:title|description|type)"\s+content="[^"]*"\s*\/?\s*>/gs,
    "",
  );
  const robots =
    view === "admin"
      ? "noindex, nofollow"
      : "index, follow, max-image-preview:large";
  const meta = (key, value, attr = "name") =>
    `<meta ${attr}="${key}" content="${escape(value)}">`;
  const tags = [
    meta("description", page.description),
    meta("robots", robots),
    meta("og:title", page.title, "property"),
    meta("og:description", page.description, "property"),
    meta("og:type", "website", "property"),
    meta("og:site_name", "PawNotice", "property"),
    meta(
      "og:image:alt",
      "PawNotice: Free missing pet posters and search checklist",
      "property",
    ),
    meta("twitter:card", "summary_large_image"),
    meta("twitter:title", page.title),
    meta("twitter:description", page.description),
  ];
  if (origin && view !== "admin")
    tags.push(
      `<link rel="canonical" href="${origin + page.path}">`,
      meta("og:url", origin + page.path, "property"),
      meta("og:image", origin + "/social-preview.png", "property"),
      meta("og:image:width", "1200", "property"),
      meta("og:image:height", "630", "property"),
      meta("twitter:image", origin + "/social-preview.png"),
    );
  const schema = structuredData(view, origin);
  if (schema)
    tags.push(
      `<script type="application/ld+json" data-site-schema>${JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>`,
    );
  html = html
    .replace("</head>", tags.join("\n") + "\n</head>")
    .replace('<div id="root"></div>', `<div id="root">${render(view)}</div>`);
  const target = resolve(outputDirectory, page.path.slice(1), "index.html");
  await mkdir(resolve(target, ".."), { recursive: true });
  await writeFile(target, withCsp(html));
}
await writeFile(
  resolve(outputDirectory, "robots.txt"),
  `User-agent: *\nAllow: /\nDisallow: /api/\n${origin ? "Sitemap: " + origin + "/sitemap.xml\n" : ""}`,
);
if (origin) {
  const urls = Object.entries(pages)
    .filter(([view]) => view !== "admin")
    .map(([, p]) => `<url><loc>${origin + p.path}</loc></url>`)
    .join("");
  await writeFile(
    resolve(outputDirectory, "sitemap.xml"),
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
  );
} else
  console.log(
    "SEO: set VITE_SITE_URL to the final HTTPS domain to emit canonical URLs, absolute social-image URLs, and sitemap.xml.",
  );
console.log("Pre-rendered public pages and noindex admin page.");

const notFound = template
  .replace(/<title>[^<]*<\/title>/, "<title>Page Not Found | PawNotice</title>")
  .replace(/<script\s+type="module"[^>]*>[\s\S]*?<\/script>/g, "")
  .replace("</head>", '<meta name="robots" content="noindex, follow"></head>')
  .replace(
    '<div id="root"></div>',
    '<div id="root"><main class="shell workspace"><h1>Page not found.</h1><p>This address does not match a PawNotice page.</p><a class="button" href="/">Return to the free missing pet poster toolkit</a></main></div>',
  );
await writeFile(resolve(outputDirectory, "404.html"), withCsp(notFound));
await writeFile(
  resolve(outputDirectory, "_headers"),
  `/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n  X-Frame-Options: DENY\n  Content-Security-Policy: frame-ancestors 'none'\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n`,
);
