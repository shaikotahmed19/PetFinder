# Download counter setup

The poster toolkit still runs entirely in the browser. The newly requested global download counter is a separate, small backend: SQLite during local development, and Cloudflare Workers + D1 in production.

## Local testing

Use Node.js 24 LTS, then `npm ci` and `npm run dev`. Vite automatically creates `.local/downloads.sqlite`. The directory is ignored by Git and blocked from file serving. No admin key is generated or required.

Choose **Download statistics** in the footer (the existing `/admin/` URL remains compatible). Totals, format breakdowns and the last 30 days load immediately. Refresh reloads the report. Local data is labeled separately from production.

## Live deployment with global counts

Deploy the supplied Cloudflare Worker + D1 setup:

1. Authenticate: `npx wrangler login`.
2. Create the database: `npx wrangler d1 create petfinder-downloads`.
3. Set the returned database ID in `wrangler.jsonc`, preserving the DB binding and migrations directory.
4. Apply migrations: `npx wrangler d1 migrations apply petfinder-downloads --remote`.
5. Run `npm run build` and `npx wrangler deploy`.
6. Open **Download statistics** and test an actual export. No dashboard secret is needed.

No cloud resources have been deployed by this change. Static-only hosting still runs the pet tools but cannot supply global statistics; unavailable APIs never produce invented totals.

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

The public `/api/statistics` endpoint exposes only aggregate total, format counts, daily counts and local/production mode. `/api/metrics` remains a lightweight total endpoint. The former `/api/admin/metrics` endpoint is removed and returns 404. No row IDs, connection hashes, photos or contact details are returned. Reports are read-only and no-store. Requests to the detailed report and download writes are rate limited; raw IPs are replaced with minute-specific hashes using an ephemeral process salt. Limits apply within a server process/isolate; distributed edge limits are recommended for production.

Local database and environment files remain ignored and denied by Vite. The old local admin-token file is no longer read or generated and has been removed. A previously deployed ADMIN_TOKEN secret is no longer used by this code and can be removed from the hosting provider by the owner.

## Verification

Tests use in-memory SQLite to verify public aggregate reports without credentials, removal of the private endpoint, rate limits, event deduplication, input validation and origin protections. UI tests verify immediate loading, Refresh, retry and absence of login/lock controls. Hosting and database management permissions remain private; this change publishes only aggregate download statistics.
