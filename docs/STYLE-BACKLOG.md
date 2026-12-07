# Style backlog (paused)

Mohammed is not happy with the current UI look and will send the reference he likes.
Until that reference arrives, **no visual, colour or font work** lands in this repo.
This file records what to fix the moment the reference is in hand.

## Blocker 1: the design fonts never load (next/font variables vs :root)

`src/app/layout.tsx` puts the `next/font` variable classes on `<body>`:

```tsx
<body className={`${plexArabic.variable} ${amiri.variable} ...`}>
```

but `src/app/globals.css` declares the type tokens in `:root` and reads those variables there:

```css
:root { --font-display: var(--font-amiri), Georgia, serif; }
```

A custom property that references an undefined variable becomes *invalid at computed-value
time* on the element where it is declared, so `--font-display` resolves to nothing at `:root`
and inherits as nothing everywhere. Every page has therefore been rendering in the browser's
default serif (Times / DejaVu), not in Amiri or Scheherazade.

Two ways out, pick one when styling reopens:

1. Move the variable classes to `<html>` (they then sit on `:root` itself).
2. Declare the type tokens on `body` instead of `:root`.

Either fix changes the typeface of **every** page, which is why it is parked here.

## Blocker 2: Amiri Quran does not shape in Chrome

`Amiri Quran` (Google Fonts subset and the upstream `AmiriQuran.ttf` from
aliftype/amiri, 168 KB, GDEF/GPOS/GSUB present) renders with unjoined letters and
marks floating away from their base letters. Evidence gathered:

- `letter-spacing: normal`, `word-spacing: 0px`, `text-rendering: auto`,
  `font-feature-settings: normal`, `font-variant-ligatures: normal` on the element: not the cause.
- Both the Google woff2 subset and the official TTF render identically broken, so it is not subsetting.
- A bare HTML page with only `@font-face` + the ayah still breaks, so it is not our CSS.
- Forcing `ccmp/init/medi/fina/rlig/mark/mkmk` makes it worse (all isolated forms).
- Control on the same bare page: Scheherazade New shapes correctly.

Next attempt, in this order, always in the bare-page harness before touching the app:
KFGQPC Uthmanic Script HAFS (self-hosted, licence to confirm for web), then
Noto Naskh Arabic as a safe fallback.

## Current state

`.quran-text` asks for the next/font variables directly
(`var(--font-quran), var(--font-ui-ar), "Scheherazade New", ...`), which works because the
element sits under `<body>` where those variables are defined. Only the ayah text uses
Scheherazade New; the rest of the app is still on the browser fallback serif until Blocker 1
is resolved.

## Backend tests, parked with the same rule

`php artisan test` in the API repo is 10 passed / 4 failed, all four pre-existing and
unrelated to the security work:

| test | why it fails |
| --- | --- |
| `SpacedRepetitionTest > sr success progression` | expects `interval` 3 after a success, the model returns 2 |
| `SpacedRepetitionTest > sr failure reset` | expects `interval` 14 after a failure, the model returns 1 |
| `GatingTest > confirm requires quiz attempt` | expects 400 when no attempts exist, the controller returns 200 |
| `QuizAlgorithmTest > quiz generation ratio` | expects 200, gets 422 because the request omits `target_ayah_id` |

Each one is a disagreement between a stale test and today's behaviour, so fixing them needs a
product decision (change the test, or change the endpoint), not a silent edit.
