# Security audit against docs/SECURITY-STANDARD.md

Date: 2026-12-07. Scope: `quran2` (Next.js frontend, `main`) and `quran` (Laravel 12 API, local clone at `~/quran-api`).
Every row marked PASS/FIXED/FAIL was exercised with a command; the command and its output are in the Evidence column and in `docs/audit/2026-12-07/`.

## Totals

| | count |
|---|---|
| Checks in the standard | 89 |
| Exercised with evidence | 38 |
| Failed | 21 |
| Fixed in this pass | 9 |
| Failed, not fixed | 12 |
| Not run (no evidence, reason given) | 46 |
| Not applicable (feature absent) | 5 |

## Failed and fixed

| Check | Sev | File | Why it failed | Fix | Proof |
|---|---|---|---|---|---|
| HDR-01 | Medium | `next.config.ts` | No security headers on any response (`curl -I` showed only Next defaults) | `headers()` returns the full set on `/:path*` | `curl -sI :3007/login` → CSP, nosniff, XFO, Referrer-Policy, Permissions-Policy, COOP, HSTS |
| HDR-03 | Medium | `next.config.ts` | No HSTS | `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload` in production | same `curl -sI` output (production `next start`) |
| HDR-04 | Medium | `next.config.ts` | App could be framed, MIME sniffed | `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` | `curl -sI :3007/login` |
| HDR-05 | Low | `next.config.ts` | No referrer or feature policy | `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()` | `curl -sI :3007/login` |
| SEC-06 | High | `src/lib/axios.ts:3-9` | Silent fallback to a hardcoded API host could ship a bundle pointing at the wrong backend | Production build throws when `NEXT_PUBLIC_API_URL` is unset; localhost fallback kept for dev only | `npx tsc --noEmit` exit 0, `npm run build` PASS, `npm test` 11/11 |
| UI-02 | High | `src/components/quiz/QuizView.tsx` | Null/absent data could render a blank screen | Null guards + explicit empty state | commit `90ec4c1`, 11 tests pass |
| UI-04 | Medium | `src/app/globals.css`, components | Classes used in JSX had no rule in the built CSS | Replaced non-existent tokens with real ones | commit `90ec4c1`, grep of built CSS |
| UI-06 | Medium | `src/app/(protected)/quran/session/page.tsx` | Timer not cleared on unmount | Cleanup in `useEffect` return | commit `90ec4c1` |
| UI-07 | Low | `src/app/layout.tsx:32-42` | Theme applied after first paint (flash) | Inline pre-paint script reading `theme-storage` | commit `90ec4c1`; script is a static constant, no user input |

## Failed, not fixed

| Check | Sev | File / evidence | Why it fails | Why not fixed |
|---|---|---|---|---|
| AUTH-03 | Critical | `src/lib/axios.ts:34`, `src/store/auth.store.ts:24` | Bearer token kept in `localStorage`; the standard requires an httpOnly session cookie. Any XSS reads the token | Needs cookie-based Sanctum SPA mode on both sides (CORS credentials, CSRF, cookie flags) plus a rework of every request path. Too large to land unverified in this pass |
| HDR-02 | High | `next.config.ts` | CSP still allows `'unsafe-inline'` for `script-src` and `style-src` | Next injects inline bootstrap scripts; a nonce CSP needs middleware + nonce plumbing and forces every route dynamic. Tracked as the next change |
| HDR-06 | Medium | `GET /api/quiz/generate?limit=abc` → 500 HTML page; `GET /api/stats` with `Authorization: Bearer x` → 500 HTML | API errors return the Laravel debug page instead of a JSON body with a generic message | Backend change (`APP_DEBUG=false` in production env + JSON exception renderer). Backend repo, not committed here |
| SEC-04 | High | `~/quran-api/.env.example:4` `APP_DEBUG=true` | A deploy that copies `.env.example` ships stack traces | Backend repo change |
| API-01 | High | `routes/api.php:25` — only the `auth:sanctum` group has `throttle:60,1` | `POST /api/login`, `/register`, `/password/*` are unthrottled: 10 wrong-password attempts returned 401 401 401 401 401 401 401 401 401 401 and the next correct login returned 200 | Backend repo change (add `throttle:5,1` on login, `throttle:3,1` on reset) |
| AUTH-02 | High | same evidence as API-01 | Login has no lockout or backoff | same |
| API-03 | Medium | `POST /api/password/send-code` | Existing address → 200 `{"status":"success"}`, unknown address → 422 `{"message":"البريد الإلكتروني غير مسجل لدينا."}`. Confirms which addresses have accounts | Backend change: always 200 |
| AUTH-06 | High | same as API-03 | Password reset enumerates accounts | same |
| AUTH-08 | Critical | `~/quran-api/database/seeders/DatabaseSeeder.php:24` | `User::factory(5)->create()` runs in every environment, so `db:seed` on production creates five accounts with known-pattern credentials | Backend change: wrap in `app()->environment('local','testing')` |
| AUTH-09 | Medium | no route, no column | No email verification on register | Feature work, out of this pass |
| AUTH-10 | Medium | no route, no MFA field | No second factor for any account | Feature work, out of this pass |
| DEP-01 | High | `composer audit --format=json` in the backend | 93 advisories across 16 packages (laravel/framework 28, league/commonmark 14, guzzle 9, phpmailer 8, symfony/* 24, …). Frontend is clean: `npm audit` 22 → 0 (next 16.5.1, axios 1.22.0) | Backend dependency upgrade needs its own test run; not attempted here |

## Passed with evidence

| Check | Evidence |
|---|---|
| SEC-01 | `rg "NEXT_PUBLIC_*(SECRET|KEY|TOKEN|PASSWORD|PRIVATE)"` → none |
| SEC-02 | `git ls-files` → only `.env.example`; key/credential regex → none; `git log --all -- .env` → empty |
| SEC-05 | Only `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL` — both non-secret |
| SEC-07 | No `console.log` of tokens/credentials; `axios.ts` warning removed with the fail-closed change |
| AUTH-01 | `users.password` prefix `$2y$`, length 60 (bcrypt, Laravel default) |
| AUTH-04 | `stats` 200 with token → `POST /logout` 200 → same token on `stats` 401; `AuthController::logout` calls `currentAccessToken()->delete()` |
| AUTH-07 | `POST /register` with `role:"admin", is_admin:true` → 201, response user keys contain neither field |
| AUTHZ-01 | No controller reads `user_id`/`role`/`is_admin` from the request (`rg` over `app/`) |
| AUTHZ-02 | Every authenticated endpoint is scoped by `$request->user()`; no route takes another user's id |
| INPUT-02 | Only raw SQL is `DB::raw('count(user_answers.id) as fails')` in `StatsController.php:45` — no interpolation |
| INPUT-03 | One `dangerouslySetInnerHTML` (`src/app/layout.tsx:42`) rendering a static constant theme script; no user data |
| INPUT-06 | No `eval`, `new Function`, `child_process` in `src/` |
| WEB-02 | `OPTIONS /api/login` with `Origin: https://evil.example` → no `Access-Control-Allow-Origin`; `config/cors.php` has an explicit origin list and `supports_credentials => false` |
| DEP-02 | `package-lock.json` and `composer.lock` tracked |
| DEP-03 | No `git:`/`file:`/`http:` dependency specifiers in `package.json` |
| DEP-05 | Next 16.5.1, React 19, Laravel 12, PHP 8.4 — all supported lines |
| LOG-02 | Only `\Log::error` of exception messages; no password or token logged |

## Not run, and why

- MAP-01/02/03, SEC-03, SEC-08: need a full route/asset inventory pass and a secret-history scan I did not complete.
- AUTH-05, AUTHZ-03/04/05/06/07/08/09: need multi-account fixtures and per-object authorization tests (a second user reading the first user's session, ayah, review rows).
- INPUT-01/04/05/07/08, WEB-01/03/04/05/06: need crafted payloads, SSRF/redirect probes and XSS checks against a running UI.
- UI-01/03/05/08/09/10: need a real browser (four states per route, keyboard focus ring, 320/390/768/1280 layouts, destructive-action confirm). A headless browser cannot reach a local server from this environment. Route-level smoke check only: `/`, `/login`, `/register`, `/profile`, `/quran/dashboard`, `/quran/session`, `/quran/stats`, `/hadith/dashboard`, `/hadith/session`, `/components-demo` all 200 unauth (client guard + API 401).
- API-02/04/05/06: pagination caps, method/content-type enforcement, response-size bounds and replay safety not exercised.
- DEP-04/06: no abandoned-package or new-dependency review done.
- OPS-01…08: no deployment target, backup system, queue worker or release pipeline exists to audit.
- LOG-01/03/04: no auth-failure logging, alerting or audit trail is implemented, so there is nothing to test; treat all three as open findings for the backend.
- UPL-01…05: no upload endpoint exists (`rg "->file\(|->store\(|Storage::put"` → none), so these five are not applicable.

## Environment

Frontend: `npm run lint` 0 problems, `npx tsc --noEmit` 0 errors, `npm test` 11/11 pass, `npm run build` PASS, `next start` serves the header set above.
Backend: `php artisan serve` on 127.0.0.1:8000, sqlite, 114 surahs / 6236 ayahs, live flows verified (register 201, login 200, session/start 200, quiz/generate 200, quiz/submit 200, ayah/confirm 200, stats 200, reciters 200, recitation 404, hadith/stats 200).
