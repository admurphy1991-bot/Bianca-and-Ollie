# Baby Voice Log

A voice-first app for logging a baby's feeds, pumping sessions and nappy changes. Tap the mic, say one sentence, confirm the parsed card, done.

Built with Next.js (App Router), TypeScript and Tailwind CSS, per the implementation notes in [`design/DESIGN.md`](design/DESIGN.md) — the original design handoff for this app.

## Features

- **Voice capture** via the Web Speech API, with a typed fallback when the browser/device doesn't support it (or permission is denied) — the confirm card is the safety net either way.
- **Now / Day / Week / Log** screens: at-a-glance state, daily totals, weekly patterns, and a full log book with CSV export.
- **Breast stopwatch** with a single-active-side invariant and drift-resistant, timestamp-based timing.
- **Nappy counter**, independent of the feed clock.
- **Top-up reminders**, persisted and (with permission) surfaced as a browser notification when due.
- **Local persistence** via `localStorage` — works fully offline, no backend required.
- Installable as a **PWA** (`public/manifest.webmanifest`) for a full-screen, one-handed, middle-of-the-night experience.

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run lint       # eslint
npx tsc --noEmit   # typecheck
npm run build      # production build
```

## Project structure

- `src/app` — Next.js App Router entry (`layout.tsx`, `page.tsx`, `globals.css` with the design's color/type tokens as Tailwind theme variables).
- `src/components` — `App.tsx` (state + orchestration) and the screen/overlay components.
- `src/lib` — pure logic: entry types, formatting, the voice transcript parser, CSV export, timer math, and `localStorage` persistence.
- `design/` — the original design handoff (prototype HTML, device-bezel reference, and the full design spec).

## Deployment

Deployed to Vercel from this repository — pushes to `main` deploy automatically.
