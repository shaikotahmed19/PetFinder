# On-page SEO setup

The public site now has crawlable links and static, pre-rendered HTML at `/`, `/poster-maker/`, `/search-checklist/`, `/how-it-works/`, and `/privacy/`. Each page has its own title, description, heading, Open Graph/Twitter text, and factual schema.org data. Build-time rendering never loads a visitor's IndexedDB draft. Interactive editing remains entirely client-side. The `/admin/` login page is pre-rendered with `noindex, nofollow` and excluded from the sitemap. The admin API still requires the secret key; robots directives are not authentication.

The approved public brand is **PawNotice**. No unowned domain or invented business details, ratings, success statistics, or endorsements have been inserted.

## Set the final public domain before launch

Set **VITE_SITE_URL** to the final HTTPS origin in your build environment, then rebuild:

```powershell
$env:VITE_SITE_URL = 'https://your-final-domain.example'
npm run build
```

Replace that reserved example with your actual owned domain. The value must be an HTTPS origin only, with no credentials, path, query, or fragment. It is public configuration, not a secret. Never put ADMIN_TOKEN in a VITE_ variable.

When this variable is set, the build emits absolute canonical links, `og:url`, a 1200×630 social preview PNG URL, and `sitemap.xml`. It also includes the sitemap URL in robots.txt. If no domain is set, it emits titles, page HTML, descriptions, schema, and robots rules, but deliberately skips canonical and sitemap URLs. Nothing is sent to a search engine automatically.

The build creates a noindex `404.html`, and the Worker assets configuration uses 404-page handling. Deploy the entire generated `dist` output, not just its root index.html. Do not add a blanket rewrite that turns every unknown URL into the homepage. The normal Vite development server still uses SPA fallback for local testing.

## Launch checks

- Set the final brand and domain, then rebuild and deploy.
- Open each public URL directly, reload it, and inspect its HTML source for the matching title, description, one H1, and canonical.
- Verify `/sitemap.xml`, `/robots.txt`, `/social-preview.png`, and a genuinely missing page returning HTTP 404.
- Confirm `/admin/` has noindex and no private report or secret in its HTML. Do not index API routes or expose admin keys.
- Add your owned domain to Google Search Console and submit its sitemap. Request indexing for the important public pages.
- Test social cards with the target platforms' preview tools. Metadata and valid schema do not guarantee rankings or special search appearances.

The public app has no fabricated hosted pet profiles. QR codes remain email/call actions. Social images use the user's selected contact details and never become static public SEO pages.

## Performance and maintenance

Country flags now use locally hosted, lazy-loaded SVG files instead of a large stylesheet containing every flag variant. React and form dependencies have separate vendor chunks; PDF generation remains on-demand. The source CSS and link styling preserve the existing responsive breakpoints.

Prerender source: `src/entry-server.tsx` and `scripts/prerender.mjs`. Route and metadata map: `src/features/seo.ts`. An SSR bundle is generated only under the ignored `.qa/ssr` directory; it is not shipped as a server or copied into public assets.
