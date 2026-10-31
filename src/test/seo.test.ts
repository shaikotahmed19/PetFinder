import { expect, it } from "vitest";
import {
  pages,
  siteOrigin,
  structuredData,
  viewFromLocation,
} from "../features/seo";
it("resolves direct URLs, reloads and legacy admin bookmarks", () => {
  expect(viewFromLocation("/poster-maker/")).toBe("create");
  expect(viewFromLocation("/search-checklist")).toBe("checklist");
  expect(viewFromLocation("/", "?view=admin")).toBe("admin");
});
it("has distinct titles, descriptions and public URLs", () => {
  expect(new Set(Object.values(pages).map((p) => p.title)).size).toBe(6);
  for (const p of Object.values(pages)) {
    expect(p.description.length).toBeGreaterThan(30);
    expect(p.path.startsWith("/")).toBe(true);
  }
});
it("does not invent a canonical domain or accept malformed site origins", () => {
  expect(siteOrigin(undefined)).toBe("");
  expect(siteOrigin("https://example.test")).toBe("https://example.test");
  for (const url of [
    "http://example.test",
    "https://user:password@example.test",
    "https://example.test/path",
    "https://example.test/?admin=secret",
  ])
    expect(() => siteOrigin(url)).toThrow();
});
it("keeps admin pages out of structured data and includes only truthful app data", () => {
  expect(structuredData("admin", "https://example.test")).toBeNull();
  const data = structuredData("home", "https://example.test");
  expect(data).toMatchObject({
    "@type": "WebApplication",
    url: "https://example.test/",
    isAccessibleForFree: true,
  });
  expect(data).not.toHaveProperty("aggregateRating");
});
