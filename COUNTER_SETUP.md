# Download counter setup

The poster toolkit still runs entirely in the browser. The newly requested global download counter is a separate, small backend: SQLite during local development, and Cloudflare Workers + D1 in production.

## Local testing

Use Node.js 24 LTS, then `npm ci` and `npm run dev`. Vite automatically creates `.local/downloads.sqlite` and a random admin key in `.local/admin-token`. These files are ignored by Git and blocked from Vite file serving. Do not share the key or commit this directory.

Open `http://127.0.0.1:5173/admin/` or choose **Owner dashboard** in the footer. Read the local admin key in your own terminal:

```powershell
Get-Content -LiteralPath .local/admin-token
```

Paste it into the dashboard. The key stays in page memory and clears when you lock or leave the dashboard. Local counts are labeled **local test downloads** and never become production counts. Local metrics accept loopback hosts only; the pet tools still work over your LAN, but metrics are intentionally unavailable on a LAN hostname.

## Live deployment with global counts

No cloud resources have been created or deployed by this change. You need your Cloudflare account and its D1 database ID.

1. Authenticate: `npx wrangler login`.
2. Create the database: `npx wrangler d1 create petfinder-downloads`.
3. Replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` in `wrangler.jsonc` with the returned ID. Preserve the `DB` binding and migrations directory.
4. Apply the schema: `npx wrangler d1 migrations apply petfinder-downloads --remote`.
5. Set a long random secret using `npx wrangler secret put ADMIN_TOKEN`. Use at least 32 characters; store it in a password manager. Do not use a VITE_ environment variable, commit it, or place it in a URL. The production key is separate from the local development key.
6. Run `npm run build` and `npx wrangler deploy`.
7. Open the deployed homepage and its footer's **Owner dashboard**. Use the production key there. Test one actual export and check that the total increases once.

The Worker serves `dist` through the ASSETS binding and routes `/api/*` to the database handler. The key is a Worker secret, never part of the client build. D1, deployment access, and key rotation remain under the owner's control. Review the provider's current quotas and billing before publishing.

A plain static deployment of `dist` continues to support poster creation, downloads, checklists, and backups. It does **not** supply these API routes: the public counter stays hidden and the dashboard explains that statistics are unavailable. It never invents a total or substitutes a device-only number for the global total.

## What is counted

- PDF, poster PNG, square PNG, and story PNG download actions.
- Complete ZIP kits count as one download (kind `kit`), not one event per file inside. Lost, found, and reunited exports are included. Sample previews never send download events.
- Repeated downloads count separately. Retrying the same random event ID does not count twice.
- Previews, JSON backups, and native share-sheet transfers are excluded.
- The browser can observe a download starting, not whether a person saved it to disk. Counts are **downloads started**, not unique people, unique pets, or successful reunions.
- Offline requests and browser/network blocking can prevent a count. No offline queue or cross-device visitor identifier is created.
- Counters cannot prove a real person downloaded a file. Origin checks, payload validation, deduplication, and 30 requests per minute per connection reduce accidental duplicates and basic abuse; they are not a fraud-proof measurement system.

The `0002_kit_downloads.sql` migration preserves existing downloads and adds the ZIP kind. Apply all D1 migrations before deploying this version; the local development server applies it once automatically.

## Data and access

The event request contains only a random per-download UUID and format. The server adds a UTC timestamp. No name, photo, email, phone, caption, or sighting note is sent. The database retains these anonymous events for totals and daily reports. Raw connection addresses are not stored in the database: rate limits use a secret-keyed, minute-specific hash that is pruned after a few minutes. Hosting providers may maintain their own logs.

The public endpoint exposes only the total and local/production mode. Format and daily breakdowns require a valid Authorization bearer key. Responses use no-store, and the admin key is never accepted from query parameters. Browser-local draft deletion does not delete aggregate download counts.

Rotate a production key with `npx wrangler secret put ADMIN_TOKEN` if it is exposed. Production administrators should use HTTPS and restrict deployment/database access.

## Verification

API tests use a real in-memory SQLite database, including authorization, deduplication, rejected private fields, origin checks, rate limits, and oversized requests. The Worker also passes a local Wrangler dry-run build. Local HTTP checks confirmed that duplicate events count once, private reports require authorization, and `/.local/admin-token` returns 403. Nothing has been published to a cloud account.

## Secret-file protection and production key generation

Git ignores `.local/`, `.wrangler/`, `.env*`, `.dev.vars*`, `admin-token` / `admin-token.*`, and SQLite/database files and sidecars. No matching private files are tracked. Vite denies HTTP access to these local secrets and databases. Deploy only the configured `dist` assets and Worker; never upload the entire checkout, `.local`, or secret files into a public directory. Git ignore does not prevent manual copying or `git add -f`.

For an already-deployed Worker, generate a fresh production key in PowerShell and copy it directly to your clipboard without printing it:

```powershell
node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex'))" | Set-Clipboard
npx wrangler secret put ADMIN_TOKEN
```

Paste the key at Wrangler's hidden prompt and save it in your password manager. The secret update creates and deploys a Worker version immediately. The same key opens the live Owner dashboard. Do not reuse the local development key. Never put the value in `wrangler.jsonc`, a `VITE_` environment variable, frontend code, a URL, screenshots, or Git. Clear your clipboard after saving/using it. To rotate it, generate a new key and repeat the secret update.
