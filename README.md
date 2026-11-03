# PawNotice

A missing-pet recovery toolkit with private browser-local drafts and a separate anonymous download counter built with React, TypeScript, Vite, Tailwind CSS, Lucide, React Hook Form, Zod, IndexedDB, Canvas, jsPDF, and QRCode.

## Run locally

Use Node.js 24 LTS (tested with 24.22.1). The local download-counter development server uses Node�s built-in SQLite support.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. For phone testing on the same network, use `npm run dev -- --host 0.0.0.0`. Clipboard and native sharing generally require HTTPS or localhost.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
```

## Structure

- `src/App.tsx`: application screens, form, and browser state orchestration
- `src/screens/Home.tsx`: landing page and original inline illustration
- `src/components/PosterPreview.tsx`: canvas preview
- `src/features/model.ts`: typed schemas, defaults, and validated backups
- `src/features/content.ts`: public poster data, caption, QR action, and checklist logic
- `src/lib/storage.ts`: IndexedDB persistence
- `src/lib/image.ts`: local decoding, resizing, and file downloads
- `src/lib/export.ts`: shared poster/social canvas renderer and PDF generation
- `src/test/`: essential validation and privacy regression tests
- `src/style.css`: base styling, Tailwind entry, themes, and print styles
- `src/responsive.css`: viewport refinements across all screens
- `src/screens/HowItWorks.tsx`: full usage guide and FAQs
- `src/screens/DownloadDashboard.tsx`: private count dashboard
- `src/components/DownloadCounter.tsx`: public aggregate count
- `server/`: local SQLite integration, Worker API, and database migrations
- `COUNTER_SETUP.md`: local testing, production configuration, privacy, and metric definitions

## Features

No registration is needed. The pet tools require no backend; global download statistics use the small backend described below. Create missing-pet posters using an uploaded JPEG/PNG/WebP, with crop positioning, zoom, rotation, and ten poster designs. Browse the popup design library below the live preview; changing a design preserves the photo, pet details and crop settings. Export A4/US Letter PDF, high-resolution PNG, square social images, and story images. Choose published contact details and an optional email/call QR code. Copy captions or use native sharing when available. Drafts, photo, preferences, checklist, and sighting notes save locally. Export/restore validated JSON backups or delete local data.

The landing page uses an original inline illustration, explicitly labeled as illustrative. Uploaded photos are used in real exports. No pet photos or contact information are uploaded. Download events contain only a random event ID and file format; the counter adds a UTC timestamp. The public total and private owner dashboard are explained in COUNTER_SETUP.md.

## Deploy

Run `npm ci` and `npm run build`. Deploy the resulting `dist` directory:

- Vercel: framework Vite, build `npm run build`, output `dist`.
- Netlify: build `npm run build`, publish `dist`.
- Cloudflare Pages: build `npm run build`, output `dist`.

The static deployment above supports the pet tools but not the global counter. For the counter, deploy the supplied Cloudflare Worker + D1 configuration; see [COUNTER_SETUP.md](COUNTER_SETUP.md). When API routes are unavailable, no public count is shown. Use HTTPS for clipboard and sharing support.

## Privacy and limitations

Browser storage is specific to a browser/device and can be cleared or evicted. Private browsing may disable persistence. Download a backup before clearing browser data. Backups contain contact details and photos; keep them private. Restoring replaces the current draft. Deleting in-app data does not remove files already downloaded or shared.

Photos are limited to 12 MB and 80 megapixels, then resized to at most 1800 pixels per side. Poster PNGs are 1600 pixels wide. Exports use system Arial for predictable local rendering and may have limited glyph support for some scripts. Long content is scaled to fit; use concise descriptions for distance readability. Check the preview and printed output before distributing. PDF is a raster poster, not selectable text. Printing is through the downloaded PDF and the browser print dialog.

Native share support varies by browser. Download/copy works as the fallback. There are no public pet profiles, direct social publishing, live tracking, shelter search, or automatic recovery claims. The checklist is general guidance, not location-specific results. Runtime essentials require no backend; the application does not currently install an offline service worker.

## V2

Add accessible crop gestures, more language/font coverage, a multi-pet draft library, editable vector PDF output, and an explicitly installed offline PWA. Consider hosted profiles only with a deliberate privacy/security design and an actual backend.

## Verification results

Lint, TypeScript, all 37 Vitest tests, and production build pass. The final dependency installation reported zero audit vulnerabilities. The minimatch override keeps development tooling on a patched release and has been checked with lint, tests, and build.

Browser checks covered the desktop homepage, 320-pixel layout without horizontal overflow, photo upload and preview, A4 PDF with QR, poster PNG, square and story image downloads, caption copying, browser reload, JSON backup export/restore, and deletion of the backed-up sample draft. PDF assembly and long-content render variants also have automated coverage using canvas/PDF test doubles. Native sharing and physical printing have not been verified on every device.

Production output is in `dist/`. Zod emits two non-failing upstream pure-annotation warnings during bundling.

Responsive browser checks cover widths 320, 390, 600, 768, 820, 1024, and 1440 pixels. The maker uses a single column below 1024px, and small phones use single-column fields, 16px inputs, larger touch targets, and bounded dropdowns. Guide, checklist, privacy, and dashboard sign-in were checked at 320, 390, 768, and 1440px without horizontal overflow. The caption expands to its content.

## On-page SEO

Public pages have crawlable URLs and are pre-rendered at build time. Configure the final owned domain with VITE_SITE_URL before release to generate canonical URLs, absolute social cards, and sitemap.xml. The admin page is noindex. See [SEO_SETUP.md](SEO_SETUP.md) for configuration and launch checks. The public-facing brand is PawNotice; internal storage and backend resource names remain compatible with existing drafts and deployments.
