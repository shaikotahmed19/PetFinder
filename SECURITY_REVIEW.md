# Security review — 2 November 2026

Scope: repository code, production Worker, local metrics plugin, browser photo/backup processing and built static HTML. Based on the 20-item checklist in https://www.facebook.com/reel/3240073506193301 and OWASP guidance. This is a code review with regression tests, not a deployed-site penetration test or a guarantee of security.

| Checklist item | Result and evidence |
| --- | --- |
| SQL injection | All metrics values use bound SQL parameters; IDs and kinds are allowlisted. Injection tests use real in-memory SQLite. No pet text reaches SQL. |
| XSS | User content renders through React text/textarea or canvas, never HTML. SEO uses textContent and escaped JSON-LD. Built pages have CSP allowing self-hosted scripts and exact inline JSON-LD hashes, no unsafe-inline scripts/eval. Styles allow inline CSS for existing layout. Worker/static-host headers add nosniff and anti-framing. |
| CSRF | APIs reject foreign Origin and cross-/same-site Fetch Metadata. POST requires matching Origin or same-origin Fetch Metadata and exact application/json media type. No session cookies or ambient admin authentication. Missing-provenance requests fail closed. |
| File uploads | Photos remain in-browser. JPEG/PNG/WebP MIME + magic bytes, empty-file/12 MB bounds, actual image decode, pixel cap, resize and JPEG re-encoding. Scriptable SVG uploads are rejected. Backup import has size/schema/type/decode/dimension checks before replacing a draft. These are local processing checks, not a server upload firewall. |
| SSRF | No server URL-fetch/proxy/import endpoint. Worker only calls its bound ASSETS service. Browser image loading permits raster data, app-created blob URLs and the one bundled sample asset; remote and metadata URLs are rejected. |
| Broken object authorization | No server-side user/pet objects or user-controlled record lookup exists. Aggregate admin API always requires Bearer authorization. Query strings, cookies and IDs cannot bypass it. |
| Rate limiting | Download writes and admin attempts share a 30/minute bucket per connection, stored as short-lived secret-keyed hashes. Tests cover brute-force attempts and HTTP 429. Public aggregate GET is not application-rate-limited; production edge limits remain recommended. Distributed requests/shared-IP effects are outside this protection. |
| Password hashing | No user password database. Admin uses a randomly generated 256-bit machine secret; comparison hashes both presented/expected values and compares all digest bytes. A human-password flow must use a password KDF if added later. |
| MFA | **Not enabled by this repository.** The private stats endpoint currently uses one Bearer secret. Before exposing private stats, configure an identity-aware gate such as Cloudflare Access with MFA for both `/admin*` and `/api/admin/*`, or keep private stats disabled. This requires the owner's hosting/identity configuration. MFA is not claimed complete. |
| Server permissions | Authorization is enforced in server/metrics.ts, independent of dashboard visibility. Locking the dashboard invalidates in-flight refreshes so stale responses cannot reopen it. API failures never expose exception details. |
| RLS | Not applicable to current aggregate SQLite/D1 metrics: there are no tenant-owned server records. Future hosted pet profiles/accounts require explicit ownership checks and an appropriate database isolation design; the current design does not provide multi-user isolation. |
| JWT secrets | No JWTs are used or issued. |
| API secrets server-side | ADMIN_TOKEN remains a server secret. Local token/DB/env files are ignored and denied by Vite. Never use a VITE_ variable for it. Production uses Wrangler secret storage. |
| Tokens out of localStorage | Admin key remains component memory only; locking/unmounting drops it. localStorage contains appearance preference, not auth tokens. Browser IndexedDB contains the user's private draft; it is not an authentication store. |
| Default credentials | No shared/default password. Local secret is generated per install, production secret is owner-supplied and minimum-length checked. No secret value was printed by this review. |
| CORS | No permissive CORS headers or origin reflection; API performs origin checks. |
| Webhook signatures | No webhook handler exists; unknown API paths return 404. Signature verification must accompany any future webhook feature. |
| Source maps | Production sourcemap:false is explicit. Build artifact check rejects any .map files. Worker also refuses map paths if routed to it. Do not upload source/SSR/.qa/.local files to static hosting. |
| Sensitive logging | No request-body, photo, contact or authorization logging in app server code. API errors are generic. Hosting/platform access logs are separate and must be configured by the owner. |
| Dependencies | Run npm audit plus tests/typecheck/lint/build; audit result is time-specific, not a permanent guarantee. |

## Verification results

- `npm test -- --maxWorkers=2`: 16 files, 56 tests passed. Covers injection payloads against SQLite, CSRF provenance/media types, admin authorization/rate limits, dashboard locking races, unsafe image sources, spoofed uploads and XSS rendering.
- `npm run build`: passed, including TypeScript and prerendering. `npm run lint`: passed.
- `npm run security:check`: 7 generated HTML pages checked; CSP hashes match and no private/source-map artifacts found.
- `npm audit`: zero known vulnerabilities reported on the review date.
- Production preview browser smoke check: theme controls and sample canvas render under CSP with no console errors. Temporary preview was stopped after testing. No production infrastructure was changed.

## Deployment boundaries

- Deploy `dist` and the intended Worker only. CSP lives in each built HTML page, so script restrictions survive static hosts that ignore `_headers`; frame/permission headers still require host support. `_headers` is emitted for compatible asset hosts; the Worker applies response headers itself. Do not remove the CSP meta tag or inject third-party scripts without reviewing the policy.
- Serve production over HTTPS. Configure the final domain, D1 migrations and ADMIN_TOKEN as described in COUNTER_SETUP.md and SEO_SETUP.md. Do not expose a development Vite server to the public Internet.
- Configure MFA/identity protection for the private stats paths, and consider edge rate limiting. No infrastructure settings were changed or deployed in this review.
- Shared scripts on an origin can access local drafts. CSP reduces script injection risk; a compromised dependency or device remains a separate risk.

References: [OWASP CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), [OWASP uploads](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), [OWASP SSRF](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).
