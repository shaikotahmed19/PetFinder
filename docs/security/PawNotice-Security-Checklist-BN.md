> Current update (2 November 2026): download statistics are intentionally public and read-only. Dashboard key generation, login, lock and the private metrics endpoint have been removed. No ADMIN_TOKEN is required. Earlier admin-key/MFA checklist items below apply only if private administration is added later. Hosting/database account access stays private.

# PawNotice — সংরক্ষণযোগ্য Security Checklist

প্রস্তুত: ২ নভেম্বর ২০২৬ · PawNotice / PetFinder repository

এটি বর্তমান code review-এর snapshot এবং পরবর্তী কাজের তালিকা। Production-এ সেটিংস প্রয়োগ বা পূর্ণ penetration test করা হয়েছে—এমন দাবি নয়। Security কখনো স্থায়ী ১০০% নিশ্চয়তা নয়।

চিহ্ন: [x] করা/যাচাই হয়েছে · [ ] বাকি · ভবিষ্যৎ = feature যোগ হলে প্রযোজ্য।

P0 = launch-এর আগে অগ্রাধিকার · P1 = production hardening। খালি ঘর শুধুমাত্র কাজ করে যাচাই করার পরে tick দিন।

## ১ · কোডে করা হয়েছে

- [x] **SQL injection** — Database query-তে bound parameters; event ID ও format allowlist। Injection payload দিয়ে SQLite test করা হয়েছে।

- [x] **XSS-safe rendering** — User input React text/textarea বা canvas-এ দেখানো হয়; HTML হিসেবে execute করা হয় না। SEO JSON-LD-ও escape করা হয়।

- [x] **Content Security Policy** — Production HTML-এ self-hosted script এবং নির্দিষ্ট JSON-LD hash অনুমোদিত। unsafe-inline JavaScript ও unsafe-eval অনুমোদিত নয়। Layout-এর জন্য inline CSS এখনও অনুমোদিত।

- [x] **Security headers** — nosniff, no-referrer, anti-framing ও camera/microphone/geolocation restriction যোগ করা হয়েছে। Live host-এ এগুলো কার্যকর আছে কি না আলাদা করে দেখতে হবে।

- [x] **CSRF ও request validation** — Cross-origin Origin/Fetch Metadata প্রত্যাখ্যান; POST-এ same-origin প্রমাণ ও সঠিক application/json লাগে। Method ও body-size limit-ও আছে।

- [x] **Photo validation** — JPEG/PNG/WebP-এর MIME ও magic bytes যাচাই; empty/১২ MB-এর বেশি file বাতিল; decode, pixel limit, resize ও JPEG re-encoding। SVG upload গ্রহণ করা হয় না। এটি browser-local processing।

- [x] **Backup import validation** — JSON backup-এর size, schema ও ছবির content/decode/dimensions যাচাইয়ের পরে draft বদলায়। Photo ও contact থাকা backup ব্যক্তিগত ফাইল হিসেবে রাখতে হবে।

- [x] **Remote URL ও SSRF সীমা** — Server-এ URL proxy/import নেই। Browser photo loader-এ remote/metadata/script URL বন্ধ; bundled sample, local blob ও raster data অনুমোদিত।

- [x] **Server-side admin access** — Private stats API-তে Bearer key বাধ্যতামূলক। UI লুকানোকে security ধরা হয়নি; URL parameter, cookie বা object ID দিয়ে access পাওয়া যায় না।

- [x] **Rate limiting** — Download write ও admin attempt-এ প্রতি connection-এ ৩০/minute limit। Short-lived keyed hash রাখা হয়; raw IP database-এ রাখা হয় না। Public stats GET-এর edge limit এখনও বাকি।

- [x] **Admin key browser storage-এ নয়** — Key component memory-তে থাকে; localStorage/IndexedDB-এ authentication token রাখা হয় না। Appearance preference ও নিজের draft আলাদা local data।

- [x] **Dashboard lock race fix** — Lock করার পরে পুরোনো refresh response এসে private dashboard আবার খুলতে পারে না। Regression test যোগ করা হয়েছে।

- [x] **Server-side secrets** — ADMIN_TOKEN frontend/VITE_ variable-এ নয়। .env, .local, token ও database file Git থেকে ignore এবং development file serving থেকে block করা আছে।

- [x] **Default credential নেই** — Local install-এ random 256-bit key তৈরি হয়। Live environment-এ আলাদা long random secret দিতে হবে; কোনো shared default password নেই।

- [x] **CORS সীমিত** — Wildcard CORS বা arbitrary Origin reflection নেই; server origin validation করে।

- [x] **Source maps ও private build artifacts** — Production sourcemap:false; security:check build-এ .map/private-file artifact খোঁজে এবং CSP hash মেলায়। শুধু dist ও নির্দিষ্ট Worker deploy করতে হবে।

- [x] **Sensitive logging এড়ানো** — Application server photo, caption, contact, request body বা Authorization log করে না। Error response generic। Hosting provider-এর log policy আলাদা।

- [x] **Dependency ও regression checks** — Review-এর সময় npm audit-এ ০ পরিচিত vulnerability; ৫৬টি test, TypeScript, lint, build ও ৭টি HTML artifact check পাস। এই ফল সময়ভিত্তিক, স্থায়ী নিশ্চয়তা নয়।


## ২ · Launch-এর আগে করতে হবে

- [ ] **P0 — Admin MFA / identity gate** — Private stats প্রকাশের আগে /admin* এবং /api/admin/*—দুটি path-এই identity-aware access ও MFA দিন। শুধু dashboard page protect করলেই API secure হবে না। কনফিগার না করা পর্যন্ত private stats বন্ধ/অপ্রকাশিত রাখুন।

- [ ] **P0 — মালিকের account সুরক্ষা** — Registrar, DNS/Cloudflare, GitHub ও hosting account-এ MFA দিন; unique password/password manager ব্যবহার করুন। Recovery codes নিরাপদে offline রাখুন।

- [ ] **P0 — HTTPS ও final domain** — সঠিক domain-এ valid TLS/HTTPS ও HTTP→HTTPS redirect যাচাই করুন। Final domain দিয়ে build করুন; development Vite server Internet-এ expose করবেন না।

- [ ] **P0 — Production secret** — Local key থেকে আলাদা random ADMIN_TOKEN provider secret store-এ রাখুন। Source, URL, screenshot, chat বা VITE_ variable-এ দেবেন না। Secret manager/password manager-এ সংরক্ষণ করুন।

- [ ] **P0 — Deployment scope** — dist এবং নির্দিষ্ট Worker ছাড়া .qa, .local, source, backup, env বা database file upload করবেন না। Public URL দিয়ে এগুলো পাওয়া যায় না নিশ্চিত করুন।

- [ ] **P0 — Live access test** — ভুল/no admin key-তে 401, অতিরিক্ত attempt-এ 429, foreign-origin POST-এ rejection যাচাই করুন। শুধু local test pass-কে live verification ধরে নেবেন না।

- [ ] **P1 — Least privilege** — Hosting/API token ও database permission যতটুকু দরকার ততটুকুই দিন। Production ও test configuration/secret আলাদা রাখুন; অপ্রয়োজনীয় collaborator access সরান।

- [ ] **P1 — D1 migration ও restore** — Production D1 binding ও সব migration যাচাই করুন। Database backup এবং পরীক্ষিত restore পদ্ধতি রাখুন; migration-এর আগে recovery point নিশ্চিত করুন।

- [ ] **P1 — Edge abuse protection** — Public stats GET ও distributed abuse-এর জন্য provider rate limits/WAF rules নির্ধারণ করুন। Shared-IP ব্যবহারকারী ও search crawler যেন অকারণে block না হয়, পরীক্ষা করুন।

- [ ] **P1 — Live headers** — CSP, nosniff, anti-framing ও permission headers বাস্তব response-এ আছে দেখুন। CSP সরিয়ে কোনো script/plugin যোগ করবেন না; নতুন origin দরকার হলে policy review করুন।

- [ ] **P1 — Logging ও alert** — 401/429/5xx বা অস্বাভাবিক usage-এর alert দিন। Log-এ credential/ব্যক্তিগত তথ্য না রাখার filter এবং retention period ঠিক করুন।

- [ ] **P1 — Secret scanning ও CI** — Git history ও staged change-এ secret scanner চালু করুন। CI-তে tests, lint, build, security:check ও dependency audit যোগ করুন; finding এলে review ও fix করুন।

- [ ] **P1 — Rollback plan** — শেষ ভালো release, deployment rollback ও database recovery ধাপ লিখে রাখুন। Test/preview deployment দিয়ে release পরীক্ষা করুন।


## ৩ · নিয়মিত রক্ষণাবেক্ষণ

- [ ] **প্রতি release** — Tests, lint, build, security:check ও npm audit চালান; নতুন API, input, third-party script এবং dependency পরিবর্তন review করুন।

- [ ] **সাপ্তাহিক প্রস্তাব** — Dependency advisory, failed access, 429/5xx spike ও hosting usage দেখুন। গুরুত্বপূর্ণ security fix অগ্রাধিকার দিয়ে দিন।

- [ ] **মাসিক প্রস্তাব** — Account/collaborator access, key ব্যবহার, log retention, TLS status ও backup restore প্রক্রিয়া review করুন। প্রয়োজন অনুযায়ী এই সময়সূচি বদলাতে পারেন।

- [ ] **নতুন integration-এর সময়** — Analytics, ads, chat widget বা payment provider যোগের আগে data flow, CSP, permission ও privacy policy review করুন। প্রয়োজন ছাড়া third-party script যোগ করবেন না।

- [ ] **Key leak সন্দেহ হলে** — আগে exposed key revoke/rotate করুন; তারপর repository/history/artifact/log থেকে leak সরানোর কাজ করুন। শুধু Git থেকে file মুছলে key নিরাপদ হয় না।

- [ ] **ব্যবহারকারীর privacy** — Shared device-এ draft ও downloaded backup/photo রয়ে যেতে পারে—ব্যবহারকারীকে control দিন। Draft delete করলে অন্য জায়গায় ইতিমধ্যে share করা file মুছে যায় না।


## ৪ · ভবিষ্যৎ feature যোগ হলে

- [ ] **User account / password** — বর্তমানে নেই। যোগ করলে server-side adaptive password hashing (যেমন Argon2id), secure recovery, MFA ও authentication abuse protection দরকার। Plaintext বা সাধারণ SHA-256 দিয়ে password রাখবেন না।

- [ ] **Hosted pet profile / বহু ব্যবহারকারী** — বর্তমানে server-এ user-owned pet record নেই, তাই RLS প্রযোজ্য নয়। যোগ করলে প্রতিটি read/write-এ ownership/role authorization এবং database অনুযায়ী RLS বা equivalent tenant isolation লাগবে।

- [ ] **JWT / session** — বর্তমানে JWT নেই। ভবিষ্যতে issuer/audience/expiry/algorithm validation, key management, session revocation এবং উপযুক্ত cookie/CSRF design লাগবে। Token localStorage-এ রাখাকে default করবেন না।

- [ ] **Webhook** — বর্তমানে handler নেই। যোগ করলে provider signature সঠিক raw body-তে verify, timestamp/replay protection এবং idempotency রাখতে হবে।

- [ ] **Server-side upload** — বর্তমানে ছবি browser-এই থাকে। Server storage এলে backend validation, generated filename, private storage/access policy, size/pixel limits, safe re-encoding ও প্রয়োজনমাফিক malware scanning লাগবে।

- [ ] **Remote URL import** — বর্তমানে বন্ধ। ভবিষ্যতে যোগ করলে scheme/host/IP allowlist, private/metadata IP নিষেধ, DNS/redirect revalidation, timeout ও response-size limits দরকার। শুধু browser check যথেষ্ট নয়।


## যাচাইয়ের কমান্ড

প্রজেক্টের terminal-এ চালাবেন। npm audit-এর finding বুঝে fix করুন; review ছাড়া npm audit fix --force চালাবেন না।

```powershell
npm test -- --maxWorkers=2
npm run typecheck
npm run lint
npm run build
npm run security:check
npm audit
```

## জরুরি নোট

- এই checklist-এ password, admin key বা recovery code লিখবেন না।
- সন্দেহজনক access হলে প্রয়োজনমাফিক endpoint সাময়িক বন্ধ, key revoke, প্রাসঙ্গিক log সংরক্ষণ, সমস্যা fix/test ও rollback করুন; ব্যক্তিগত data প্রভাবিত হলে উপযুক্ত যোগাযোগের ব্যবস্থা নিন।
- এই তালিকা account/MFA/DNS/database settings নিজে পরিবর্তন করে না।

## রেফারেন্স

- [OWASP CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP File Upload](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
- [OWASP SSRF](https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html)
- [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
- [OWASP MFA](https://cheatsheetseries.owasp.org/cheatsheets/Multifactor_Authentication_Cheat_Sheet.html)
- [OWASP Secrets Management](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)

প্রকল্পের বিস্তারিত technical evidence: SECURITY_REVIEW.md; deployment: COUNTER_SETUP.md ও SEO_SETUP.md।
