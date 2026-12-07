# منصة حفظ القرآن الكريم — Quran memorization frontend

Next.js frontend for a spaced-repetition Quran and Hadith memorization app. It talks to a
Laravel API over JSON with a bearer token, and stores the session in `localStorage`.

## Stack

- Next.js 16 (App Router, Turbopack) with React 19 and TypeScript (strict)
- Tailwind CSS 3 with `tailwindcss-animate`, dark mode via the `dark` class
- Zustand for state, Axios for the API layer
- ESLint 9 (`eslint-config-next` core-web-vitals + TypeScript) and `tsc --noEmit`
- Unit tests with the built-in `node:test` runner (no extra test framework)

## Getting started

```bash
npm ci
cp .env.example .env.local   # then set NEXT_PUBLIC_API_URL
npm run dev                  # http://localhost:3000
```

`NEXT_PUBLIC_API_URL` must include the `/api` prefix, e.g. `http://localhost:8000/api`.
Without it the app falls back to `http://localhost:8000/api` and logs a warning in the browser.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint over the repo |
| `npm run lint:fix` | ESLint with autofix |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit tests (`node --test --experimental-strip-types`) |
| `npm run verify` | typecheck, lint, tests and build in one go |

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page with the sign-in / sign-up actions |
| `/login`, `/register` | Auth, plus the OTP-based password reset flow |
| `/quran/dashboard` | Stats, last memorized ayah, session CTA |
| `/quran/session` | View a new ayah, then take the quiz (or work through due reviews) |
| `/quran/stats` | Detailed accuracy and most-failed ayahs |
| `/hadith/dashboard` | Hadith stats and review alerts |
| `/hadith/session` | Hadith memorization session |
| `/hadith/[bookId]` | Browse a book by chapter, add hadiths to review |
| `/hadith/quiz/[hadithId]` | Quiz for one hadith |
| `/profile` | Update profile, change password, OTP reset |
| `/components-demo` | Internal UI kit preview |

Everything under `(protected)` requires a token; the layout redirects to `/login` without one.

## API endpoints used

`POST /login`, `POST /register`, `GET|PUT /profile`, `POST /logout`,
`POST /profile/change-password`, `POST /password/send-code`, `POST /password/verify-code`,
`POST /password/reset`, `GET /stats`, `POST /session/start`, `GET /quiz/generate`,
`POST /quiz/submit`, `POST /review/submit`, `POST /ayah/confirm`,
`GET /hadith/books`, `GET /hadith/books/{id}/chapters`, `GET /hadith/books/{id}/hadiths`,
`GET /hadith/{id}`, `GET /hadith/stats`, `GET /hadith-review/due`, `POST /hadith-review/confirm`,
`GET /hadith-quiz/generate`, `POST /hadith-quiz/submit`, `POST /hadith/session/start`,
`POST /hadith/session/confirm`, `GET /reciters`, `GET /recitation`.

## Project layout

```
src/app          routes (App Router); (protected) group is the auth-gated area
src/components   feature components (auth, dashboard, session, quiz, hadith, stats, audio, ui)
src/lib          API clients, axios instance, error helpers, pure quiz maths
src/store        Zustand stores (auth, session, hadith session, dashboard, stats, audio, theme)
tests            node:test unit tests for the pure helpers
types            ambient declarations
```

## Notes

- The app is client-heavy: pages render their data in the browser, so a running API is required
  for anything past the static shell.
- `src/lib/quiz.ts` holds the quiz maths (pass threshold, percentages, countdowns, pagination) so
  it can be unit tested without React.
