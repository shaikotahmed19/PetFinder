# PetFinder Kit

A private, browser-only missing-pet recovery toolkit built with React, TypeScript, Vite, Tailwind CSS, Lucide, React Hook Form, Zod, IndexedDB, Canvas, jsPDF, and QRCode.

## Run locally

Use Node.js 24 LTS (tested with 24.22.1), or Node.js 22.13+ on the 22.x release line. The test and lint toolchain needs these newer versions.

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
- `src/style.css`: responsive layout, Tailwind entry, accessibility, and print styles

## Features

No registration or backend. Create missing-pet posters using an uploaded JPEG/PNG/WebP, with crop positioning, zoom, rotation, and two templates. Export A4/US Letter PDF, high-resolution PNG, square social images, and story images. Choose published contact details and an optional email/call QR code. Copy captions or use native sharing when available. Drafts, photo, preferences, checklist, and sighting notes save locally. Export/restore validated JSON backups or delete local data.

The landing page uses an original inline illustration, explicitly labeled as illustrative. Uploaded photos are used in real exports. No remote fonts, photos, analytics, external APIs, or runtime uploads.

## Deploy

Run `npm ci` and `npm run build`. Deploy the resulting `dist` directory:

- Vercel: framework Vite, build `npm run build`, output `dist`.
- Netlify: build `npm run build`, publish `dist`.
- Cloudflare Pages: build `npm run build`, output `dist`.

There are no server routes, secrets, or environment variables. Use HTTPS for clipboard and sharing support. Screens are local UI state; no rewrite rules are needed.

## Privacy and limitations

Browser storage is specific to a browser/device and can be cleared or evicted. Private browsing may disable persistence. Download a backup before clearing browser data. Backups contain contact details and photos; keep them private. Restoring replaces the current draft. Deleting in-app data does not remove files already downloaded or shared.

Photos are limited to 12 MB and 80 megapixels, then resized to at most 1800 pixels per side. Poster PNGs are 1600 pixels wide. Exports use system Arial for predictable local rendering and may have limited glyph support for some scripts. Long content is scaled to fit; use concise descriptions for distance readability. Check the preview and printed output before distributing. PDF is a raster poster, not selectable text. Printing is through the downloaded PDF and the browser print dialog.

Native share support varies by browser. Download/copy works as the fallback. There are no public pet profiles, direct social publishing, live tracking, shelter search, or automatic recovery claims. The checklist is general guidance, not location-specific results. Runtime essentials require no backend; the application does not currently install an offline service worker.

## V2

Add accessible crop gestures, more language/font coverage, a multi-pet draft library, editable vector PDF output, and an explicitly installed offline PWA. Consider hosted profiles only with a deliberate privacy/security design and an actual backend.

## Verification results

Lint, TypeScript, all 14 Vitest tests, and production build pass. The final dependency installation reported zero audit vulnerabilities. The minimatch override keeps development tooling on a patched release and has been checked with lint, tests, and build.

Browser checks covered the desktop homepage, 320-pixel layout without horizontal overflow, photo upload and preview, A4 PDF with QR, poster PNG, square and story image downloads, caption copying, browser reload, JSON backup export/restore, and deletion of the backed-up sample draft. PDF assembly and long-content render variants also have automated coverage using canvas/PDF test doubles. Native sharing and physical printing have not been verified on every device.

Production output is in `dist/`. Zod emits two non-failing upstream pure-annotation warnings during bundling.

