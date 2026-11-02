import type { View } from "./navigation";
export const pages: Record<
  View,
  { path: string; title: string; description: string }
> = {
  home: {
    path: "/",
    title: "Free Missing Pet Poster Maker | PawNotice",
    description:
      "Make free lost, found and reunited pet posters with your own photo. Download printable PDFs, social images and captions. No signup needed.",
  },
  create: {
    path: "/poster-maker/",
    title: "Create a Missing Pet Poster — Free PDF & PNG | PawNotice",
    description:
      "Make a lost dog, missing cat, or other pet poster with your photo. Choose safe contact details and download A4, US Letter PDF, PNG, and social images.",
  },
  checklist: {
    path: "/search-checklist/",
    title: "Lost Pet Search Checklist — What to Do Now | PawNotice",
    description:
      "Follow practical steps when your dog, cat, or other pet goes missing. Organize a safe local search, notify shelters, share posters, and record sightings.",
  },
  how: {
    path: "/how-it-works/",
    title: "How to Make and Share a Missing Pet Poster | PawNotice",
    description:
      "Learn how to create a missing pet poster, choose public contact details, print and share it, follow a search checklist, and back up your local draft.",
  },
  privacy: {
    path: "/privacy/",
    title: "Privacy & Local Data — Photos, Backups and Counts | PawNotice",
    description:
      "Understand where your pet photo and draft are stored, what appears on shared posters, how anonymous download counts work, and how to delete or back up data.",
  },
  admin: {
    path: "/admin/",
    title: "Public Download Statistics | PawNotice",
    description: "Public download totals, format breakdowns and daily statistics for PawNotice.",
  },
};
export function viewFromLocation(path: string, search = ""): View {
  if (new URLSearchParams(search).get("view") === "admin") return "admin";
  const normalized =
    path === "/" ? "/" : `/${path.split("/").filter(Boolean).join("/")}/`;
  return (
    (Object.entries(pages).find(([, page]) => page.path === normalized)?.[0] as
      View | undefined) ?? "home"
  );
}
export function siteOrigin(value: string | undefined) {
  if (!value) return "";
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error(
      "VITE_SITE_URL must be the final HTTPS origin without a path, query, or credentials.",
    );
  return url.origin;
}
export function structuredData(view: View, origin: string) {
  if (view === "admin") return null;
  const page = pages[view];
  const base = {
    "@context": "https://schema.org",
    "@type": view === "home" ? "WebApplication" : "WebPage",
    name: view === "home" ? "PawNotice" : page.title,
    description: page.description,
    ...(origin ? { url: origin + page.path } : {}),
  };
  return view === "home"
    ? {
        ...base,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Any",
        isAccessibleForFree: true,
      }
    : base;
}
export function updateSeo(view: View) {
  const page = pages[view];
  const origin = siteOrigin(import.meta.env.VITE_SITE_URL);
  document.title = page.title;
  const set = (selector: string, attr: string, value: string) => {
    let element = document.head.querySelector(selector);
    if (!element) {
      element = document.createElement("meta");
      const key = selector.includes("property=") ? "property" : "name";
      const name = selector.match(/="([^"]+)"/)?.[1];
      if (name) element.setAttribute(key, name);
      document.head.append(element);
    }
    element.setAttribute(attr, value);
  };
  set('meta[name="description"]', "content", page.description);
  set(
    'meta[name="robots"]',
    "content",
    view === "admin"
      ? "noindex, nofollow"
      : "index, follow, max-image-preview:large",
  );
  for (const [name, value] of [
    ["og:title", page.title],
    ["og:description", page.description],
    ["og:type", "website"],
    ["og:site_name", "PawNotice"],
    ["twitter:card", "summary_large_image"],
    ["twitter:title", page.title],
    ["twitter:description", page.description],
  ])
    set(
      `meta[${name.startsWith("og:") ? "property" : "name"}="${name}"]`,
      "content",
      value,
    );
  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (origin && view !== "admin") {
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.append(canonical);
    }
    canonical.setAttribute("href", origin + page.path);
    set('meta[property="og:url"]', "content", origin + page.path);
    set('meta[property="og:image"]', "content", origin + "/social-preview.png");
    set(
      'meta[name="twitter:image"]',
      "content",
      origin + "/social-preview.png",
    );
  } else canonical?.remove();
  let data = document.head.querySelector("script[data-site-schema]");
  const schema = structuredData(view, origin);
  if (schema) {
    if (!data) {
      data = document.createElement("script");
      data.setAttribute("type", "application/ld+json");
      data.setAttribute("data-site-schema", "");
      document.head.append(data);
    }
    data.textContent = JSON.stringify(schema);
  } else data?.remove();
}
