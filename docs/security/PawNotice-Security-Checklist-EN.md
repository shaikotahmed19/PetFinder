> Current update (2 November 2026): download statistics are intentionally public and read-only. Dashboard key generation, login, lock and the private metrics endpoint have been removed. No ADMIN_TOKEN is required. Earlier admin-key/MFA checklist items below apply only if private administration is added later. Hosting/database account access stays private.

# PawNotice — Security Checklist

Prepared: 2 November 2026 · PawNotice / PetFinder repository

This is a snapshot of the code review and a list of remaining actions. It does not claim that production settings have been applied or that a full penetration test has been performed. Security is not a permanent 100% guarantee.

[x] implemented/verified · [ ] pending · Future = applicable when the feature is introduced. P0 = pre-launch priority; P1 = production hardening. Tick an empty box only after completing and verifying the action.

## 1 · Implemented in the code

- [x] **SQL injection** — Database values use bound parameters; event IDs and formats are allowlisted. Injection payloads were tested against SQLite.

- [x] **XSS-safe rendering** — User input is rendered as React text, textarea content or canvas text, never executable HTML. SEO JSON-LD is escaped.

- [x] **Content Security Policy** — Production pages allow self-hosted scripts and exact JSON-LD hashes. Inline JavaScript and unsafe-eval are not allowed. Inline CSS remains permitted for the existing layout.

- [x] **Security headers** — Added nosniff, no-referrer, anti-framing and camera/microphone/geolocation restrictions. Verify that the live host actually serves these headers.

- [x] **CSRF and request validation** — Rejects foreign Origin and cross-origin Fetch Metadata. POST requires same-origin provenance and the exact application/json media type. Method and body-size limits are enforced.

- [x] **Photo validation** — Checks JPEG/PNG/WebP MIME labels and file signatures; rejects empty files and files over 12 MB. Decodes, checks pixel limits, resizes and re-encodes as JPEG. SVG uploads are rejected. Processing stays in the browser.

- [x] **Backup import validation** — Validates JSON size, schema and photo content, decoding and dimensions before replacing a draft. Downloaded backups contain photos and contact details: keep them private.

- [x] **Remote URLs and SSRF boundaries** — There is no server URL proxy/import endpoint. The browser image loader rejects remote, metadata and script URLs; only the bundled sample, local blobs and raster data are permitted.

- [x] **Server-side admin access** — The private statistics API requires a Bearer key. Hiding the dashboard is not treated as authorization. Query parameters, cookies and object IDs cannot bypass the key check.

- [x] **Rate limiting** — Download writes and admin attempts are limited to 30 per minute per connection. Short-lived keyed hashes are stored rather than raw IP addresses. Public statistics GET still needs production edge limits.

- [x] **No authentication tokens in browser storage** — The admin key stays in component memory, not localStorage or IndexedDB. Appearance preferences and local drafts are separate, non-authentication data.

- [x] **Dashboard locking race fixed** — A refresh response started before locking cannot reopen the private dashboard. A regression test covers this behavior.

- [x] **Server-side secrets** — ADMIN_TOKEN is not placed in frontend code or a VITE_ variable. Environment, token and database files are ignored by Git and blocked from development file serving.

- [x] **No shared default credentials** — Local installation generates a random 256-bit key. Production requires its own long random secret; there is no shared default password.

- [x] **Restricted CORS** — There is no wildcard CORS policy or arbitrary Origin reflection. The API checks request origins.

- [x] **Source maps and private build artifacts** — Production sourcemap:false is explicit. security:check checks for source maps/private-file artifacts and verifies CSP hashes. Deploy only dist and the intended Worker.

- [x] **Avoiding sensitive logs** — Application server code does not log photos, captions, contact details, request bodies or Authorization headers. Errors are generic. Hosting-provider log policies must be configured separately.

- [x] **Dependencies and regression checks** — At review time, npm audit reported zero known vulnerabilities; 56 tests, TypeScript, lint, build and checks on seven HTML artifacts passed. Results are time-specific, not permanent guarantees.


## 2 · Complete before launch

- [ ] **P0 — Admin MFA / identity gate** — Before exposing private statistics, protect BOTH /admin* and /api/admin/* with identity-aware access and MFA. Protecting only the dashboard page does not protect the API. Keep private statistics disabled or unexposed until this is configured.

- [ ] **P0 — Owner account security** — Enable MFA on registrar, DNS/Cloudflare, GitHub and hosting accounts. Use unique passwords and a password manager. Store recovery codes safely offline.

- [ ] **P0 — HTTPS and final domain** — Verify valid TLS/HTTPS and HTTP-to-HTTPS redirects on the real domain. Build with the final domain configured. Never expose the Vite development server to the Internet.

- [ ] **P0 — Production secret** — Store a production-only random ADMIN_TOKEN in the provider secret store, separate from the local key. Never put it in source, URLs, screenshots, chats or VITE_ variables. Keep a copy in a password/secret manager.

- [ ] **P0 — Deployment scope** — Do not upload .qa, .local, source files, backups, environment files or databases. Publish only dist and the intended Worker. Verify private files cannot be retrieved through public URLs.

- [ ] **P0 — Live access tests** — Verify 401 for missing/wrong admin keys, 429 for excessive attempts, and rejection of foreign-origin POST requests. Passing local tests does not substitute for live verification.

- [ ] **P1 — Least privilege** — Grant hosting/API tokens and database bindings only the permissions they need. Separate production and test configuration/secrets. Remove unnecessary collaborator access.

- [ ] **P1 — D1 migrations and restore** — Verify the production D1 binding and all migrations. Maintain a database backup and a tested restore procedure. Ensure a recovery point exists before migrations.

- [ ] **P1 — Edge abuse protection** — Configure provider rate limits/WAF rules for public statistics GET and distributed abuse. Check that shared-IP users and search crawlers are not unnecessarily blocked.

- [ ] **P1 — Live headers** — Inspect real responses for CSP, nosniff, anti-framing and permissions headers. Do not remove CSP to add a plugin/script. Review the policy before permitting new origins.

- [ ] **P1 — Logging and alerts** — Set alerts for unusual usage and spikes in 401/429/5xx responses. Configure credential/personal-data redaction and a log-retention period.

- [ ] **P1 — Secret scanning and CI** — Scan Git history and staged changes for secrets. Add tests, lint, build, security:check and dependency audits to CI. Review and resolve findings.

- [ ] **P1 — Rollback plan** — Document the last known-good release, deployment rollback and database recovery steps. Verify releases in a test/preview environment.


## 3 · Ongoing maintenance

- [ ] **Every release** — Run tests, lint, build, security:check and npm audit. Review new API routes, inputs, third-party scripts and dependency changes.

- [ ] **Suggested weekly review** — Review dependency advisories, failed access attempts, 429/5xx spikes and hosting usage. Prioritize important security fixes.

- [ ] **Suggested monthly review** — Review collaborator access, key usage, log retention, TLS status and backup restoration. Adjust this suggested schedule to your needs.

- [ ] **Whenever adding an integration** — Review data flow, CSP, permissions and the privacy policy before adding analytics, ads, chat widgets or payment services. Avoid unnecessary third-party scripts.

- [ ] **If a key may have leaked** — Revoke or rotate the exposed key FIRST, then clean up repository/history/artifact/log exposure. Deleting a file from Git does not make an exposed key safe.

- [ ] **User privacy** — Drafts and downloaded photos/backups may remain on shared devices: give users control. Deleting a draft does not remove copies already shared elsewhere.


## 4 · When future features are added

- [ ] **User accounts / passwords** — Not currently implemented. If added, use server-side adaptive password hashing such as Argon2id, secure recovery, MFA and authentication abuse protection. Do not store plaintext passwords or use plain SHA-256 for password storage.

- [ ] **Hosted pet profiles / multiple users** — There are currently no user-owned server-side pet records, so RLS is not applicable. If added, enforce ownership/role checks on every read/write and use RLS or equivalent tenant isolation suited to the database.

- [ ] **JWTs / sessions** — No JWTs are currently issued. If added, validate issuer, audience, expiry and algorithm; manage keys and revocation; design cookies and CSRF protection appropriately. Do not default to storing tokens in localStorage.

- [ ] **Webhooks** — There is no webhook handler. If added, verify the provider signature against the correct raw body, enforce timestamp/replay protection and make processing idempotent.

- [ ] **Server-side uploads** — Photos currently stay in the browser. Server storage would require backend validation, generated filenames, private storage/access controls, size/pixel limits, safe re-encoding and malware scanning where appropriate.

- [ ] **Remote URL imports** — Currently disabled. If introduced, add scheme/host/IP allowlists, block private/metadata addresses, revalidate DNS and redirects, and enforce timeouts and response-size limits. Browser checks alone are insufficient.


## Verification commands

Run in the project terminal. Review audit findings; do not run npm audit fix --force without reviewing the changes.

```powershell
npm test -- --maxWorkers=2
npm run typecheck
npm run lint
npm run build
npm run security:check
npm audit
```

## Important notes

Never put passwords, admin keys or recovery codes in this checklist. If access is suspicious, restrict affected endpoints as appropriate, revoke exposed keys, preserve relevant logs, fix and test or roll back, and arrange appropriate communications if personal data was affected. This document does not itself change account, MFA, DNS or database settings.

## References

- [OWASP CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
- [OWASP SSRF](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [OWASP MFA](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html)
- [OWASP Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

Review evidence: 56 tests, TypeScript, lint, build and checks on seven HTML artifacts passed; npm audit reported zero known vulnerabilities at review time. Recheck after changes. Technical evidence: SECURITY_REVIEW.md. Deployment: COUNTER_SETUP.md and SEO_SETUP.md.
