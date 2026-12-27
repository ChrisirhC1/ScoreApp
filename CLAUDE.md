# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

**This repository is public: document the app only. No plans, personal notes or deployment guides.**

## Project overview

ScoreApp is a board game score keeper (React + TypeScript + Vite), installable as a PWA, live at `https://scoreo.ch/`. No backend: everything stays in the browser. All app source lives under `score-app/`. The UI is in French. The name displayed in the app is Scoreo; everything else keeps the ScoreApp name on purpose.

Full documentation (French): `docs/v2.0/`. `docs/v1.0/` is an archive of the previous version; do not update it.

## Commands

All commands must be run from `score-app/`:

```bash
npm run dev       # Dev server (no service worker)
npm run test      # Vitest (src/**/*.test.ts)
npm run typecheck # tsc --noEmit
npm run lint      # ESLint
npm run build     # Typecheck + production build → dist/
npm run preview   # Serve the build, PWA included
```

## Architecture

- `src/core/` — pure logic, no React: engines, session store, standings, team setup, storage, wake lock. Tests live here and in `src/games/`.
- `src/games/<id>/` — one `GameDefinition` per game (`src/games/types.ts`), registered in `registry.ts`. Screens are generic: options, rules and score input come from the definition. Adding a game: `docs/v2.0/jeux.md`.
- `src/features/` — one folder per screen. `src/app/` — HashRouter and the browser-backed stores. `src/ui/` — shared components.
- `src/i18n/fr.ts` — every UI string.

## Rules of the code

- A game is a list of events (`score`, `round`) replayed by its engine; scores are never stored. A new event type must also be added to the validator in `core/session/session.ts`.
- Team mode: points are entered per player and summed per team.
- Storage slots are versioned and must never throw. No game history: only the current game, recent names and settings are kept.
- Custom CSS with variables (`src/styles/`), no component library. Shared styles are imported before `App` in `main.tsx` so screens can override them.
- Keep tap targets ≥ 48px, never rely on colour alone, respect `prefers-reduced-motion` (the title easter egg in `ui/Brand.tsx` is user-triggered and keeps its confetti).
- Rule summaries are in our own words, with a link to the publisher.
- Vite `base` defaults to `/` (`VITE_BASE` overrides it).
- A CSP meta tag is injected at build time (`plugins/csp.ts`): everything is same-origin, so add any external resource there. Check with `npm run preview`.
- The service worker only runs in a production build (`registerType: 'prompt'`). `package.json` overrides `glob` under `workbox-build` to keep `npm audit` clean.
