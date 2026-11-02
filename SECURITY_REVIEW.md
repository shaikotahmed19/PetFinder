# Security review — 2 November 2026

Scope: repository code, production Worker, local metrics plugin, browser photo/backup processing and built static HTML. Based on the 20-item checklist in https://www.facebook.com/reel/3240073506193301 and OWASP guidance. This is a code review with regression tests, not a deployed-site penetration test or a guarantee of security.

| Checklist item | Result and evidence |
| --- | --- |
| SQL injection | All metrics values use bound SQL parameters; IDs and kinds are allowlisted. Injection tests use real in-memory SQLite. No pet text reaches SQL. |
| XSS | User content renders through React text/textarea or canvas, never HTML. SEO uses textContent and escaped JSON-LD. Built pages have CSP allowing self-hosted scripts and exact inline JSON-LD hashes, no unsafe-inline scripts/eval. Styles allow inline CSS for existing layout. Worker/static-host headers add nosniff and anti-framing. |
| CSRF | APIs reject foreign Origin and cross-/same-site Fetch Metadata. POST requires matching Origin or same-origin Fetch Metadata and exact application/json media type. No session cookies or ambient admin authentication. Missing-provenance requests fail closed. |
| File uploads | Photos remain in-browser. JPEG/PNG/WebP MIME + magic bytes, empty-file/12 MB bounds, actual image decode, pixel cap, resize and JPEG re-encoding. Scriptable SVG uploads are rejected. Backup import has size/schema/type/decode/dimension checks before replacing a draft. These are local processing checks, not a server upload firewall. |
| SSRF | No server URL-fetch/proxy/import endpoint. Worker only calls its bound ASSETS service. Browser image loading permits raster data, app-created blob URLs and the one bundled sample asset; remote and metadata URLs are rejected. |
| Broken object authorization | No server-side user/pet objects exist. Statistics are intentionally public aggregates only; the old private endpoint is removed. No write, database or hosting administration is exposed. |
| Rate limiting | Download writes and public detailed reports share a 30/minute connection bucket using short-lived hashes and an ephemeral process salt. Limits are per process/isolate; production edge limits remain recommended. |
| Password hashing | No password database or dashboard login exists. Key generation and comparison code have been removed. Future account passwords require a suitable password KDF. |
| MFA | Not applicable to the public, read-only aggregate dashboard. Hosting and database owner accounts still need provider MFA. Any future private administration needs an identity gate. |
| Server permissions | Only aggregate reports are public. Event POST retains strict validation and origin checks. Database and deployment access remain with the hosting account owner. |
| RLS | Not applicable to current aggregate SQLite/D1 metrics: there are no tenant-owned server records. Future hosted pet profiles/accounts require explicit ownership checks and an appropriate database isolation design; the current design does not provide multi-user isolation. |
| JWT secrets | No JWTs are used or issued. |
| API secrets server-side | No dashboard secret is required. Environment and database files remain ignored and denied by Vite. Any future service credentials must stay server-side. |
| Tokens out of localStorage | No authentication tokens are issued or stored. Browser storage contains only appearance preferences and local drafts. |
| Default credentials | No dashboard credentials or key generation remain. Old ignored token files are unused and not served. |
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
- Serve production over HTTPS. Configure the final domain, D1 migrations as described in COUNTER_SETUP.md and SEO_SETUP.md. Do not expose a development Vite server to the public Internet.
- Protect hosting/database owner accounts with MFA, and consider edge rate limiting for public statistics. No infrastructure settings were changed or deployed in this review.
- Shared scripts on an origin can access local drafts. CSP reduces script injection risk; a compromised dependency or device remains a separate risk.

References: [OWASP CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html), [OWASP uploads](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html), [OWASP SSRF](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html).
