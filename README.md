# PawNotice

A lost/found pet poster and sharing toolkit with private browser-local drafts and a separate anonymous download counter built with React, TypeScript, Vite, Tailwind CSS, Lucide, React Hook Form, Zod, IndexedDB, Canvas, jsPDF, and QRCode.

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
- `src/screens/DownloadDashboard.tsx`: public aggregate download dashboard
- `src/components/DownloadCounter.tsx`: public aggregate count
- `server/`: local SQLite integration, Worker API, and database migrations
- `COUNTER_SETUP.md`: local testing, production configuration, privacy, and metric definitions

## Features

No registration is needed. The pet tools require no backend; global download statistics use the small backend described below. Create missing-pet posters using an uploaded JPEG/PNG/WebP, with crop positioning, zoom, rotation, and ten poster designs. Browse the popup design library below the live preview; changing a design preserves the photo, pet details and crop settings. Export A4/US Letter PDF, high-resolution PNG, square social images, and story images. Choose published contact details and an optional email/call QR code. Copy captions or use native sharing when available. Drafts, photo, preferences, checklist, and sighting notes save locally. Export/restore validated JSON backups or delete local data.

The landing page uses an original inline illustration, explicitly labeled as illustrative. Uploaded photos are used in real exports. No pet photos or contact information are uploaded. Download events contain only a random event ID and file format; the counter adds a UTC timestamp. The public total and public download dashboard are explained in COUNTER_SETUP.md.

## Deploy

Run `npm ci` and `npm run build`. Deploy the resulting `dist` directory:

- Vercel: framework Vite, build `npm run build`, output `dist`.
- Netlify: build `npm run build`, publish `dist`.
- Cloudflare Pages: build `npm run build`, output `dist`.

The static deployment above supports the pet tools but not the global counter. For the counter, deploy the supplied Cloudflare Worker + D1 configuration; see [COUNTER_SETUP.md](COUNTER_SETUP.md). When API routes are unavailable, no public count is shown. Use HTTPS for clipboard and sharing support.

## Privacy and limitations

Browser storage is specific to a browser/device and can be cleared or evicted. Private browsing may disable persistence. Download a backup before clearing browser data. Backups contain contact details and photos; keep them private. Restoring replaces the current draft. Deleting in-app data does not remove files already downloaded or shared.

Photos are limited to 12 MB and 80 megapixels, then resized to at most 1800 pixels per side. Poster PNGs are 1600 pixels wide. Poster headings, instructions and captions are English-only. Exports use system Arial/Georgia; glyph coverage for user-entered text depends on installed system fonts. Long content is scaled to fit; use concise descriptions for distance readability. Check the preview and printed output before distributing. PDF is a raster poster, not selectable text. Print poster opens the browser print dialog. A black-and-white option uses a white page, black lettering and a grayscale photo for poster/PDF output; square/story images keep the selected colour design. Physical-printer coverage has not been established.

Native share support varies by browser. Download/copy works as the fallback. There are no public pet profiles, direct social publishing, live tracking, shelter search, or automatic recovery claims. The checklist is general guidance, not location-specific results. Runtime essentials require no backend; the application does not currently install an offline service worker.

## V2

Validate accessible crop gestures, more language/font coverage, editable vector PDF output and an explicitly installed offline PWA against real user needs. Up to six browser-local draft copies are already supported; this is not cloud sync. Consider hosted profiles only with a deliberate privacy/security design and an actual backend.

## Product and verification

The main workflow puts PDF and Print first. PNG, ZIP and contact QR are optional. A single social-image selector supports explicit saving and compatible device sharing. Basic photo-size, zoom and long-text hints do not perform pet recognition or guarantee print quality. Separate lost/found/reunited checklists include general guidance sources and regional limits.

The maker can store up to six draft copies in the same browser; loading requires explicit confirmation before replacing the current editor. Privacy & saved data exports the current draft only. Delete all saved data also removes draft copies. Browser storage is not a reliable substitute for private backups.

Use the Checks commands above to verify the current version; do not treat historical test counts as current results. Automated canvas/PDF tests include test doubles. Browser-width checks do not replace physical-device, screen-reader or printer testing. Test native sharing on target browser/app combinations before making compatibility claims.

See [Product decisions and pilot plan](docs/PRODUCT_DECISIONS.md) for implemented priorities, measurement limits and research-dependent future work.

## On-page SEO

Public pages have crawlable URLs and are pre-rendered at build time. Configure the final owned domain with VITE_SITE_URL before release to generate canonical URLs, absolute social cards, and sitemap.xml. The admin page is noindex. See [SEO_SETUP.md](SEO_SETUP.md) for configuration and launch checks. The public-facing brand is PawNotice; internal storage and backend resource names remain compatible with existing drafts and deployments.
