# AGENTS.md

## Project overview
ICS-Gen is a static web app (no build step) that converts travel itineraries (text or images) into RFC 5545 `.ics` calendar files using any OpenAI-compatible Chat Completions endpoint.

## Repo layout
- `index.html`: Semantic markup for the workspace, overview brief, and setup/settings modals.
- `styles/app.css`: Design tokens and responsive styles aligned with `DESIGN.md`.
- `DESIGN.md`: Semantic design system reference (palette, typography, components, motion, anti-patterns).
- `src/`: Modular ES modules (`app/`, `domain/`, `infrastructure/`, `ui/`, `utils/`).
- `tests/`: Vitest + jsdom unit tests.
- `manifest.json` & `sw.js`: PWA metadata and offline service worker cache list.
- `icons/`: Light and dark app icons.

## How to run & test
- Serve locally: `bun run serve`
- Run tests: `bun run test`

## Developer notes
- Keep changes compatible with static hosting (no build tooling or bundler).
- Support only the unified OpenAI-compatible provider (`src/infrastructure/providers/openaiCompatibleProvider.js`).
- Keep `index.html` asset query version in sync with `sw.js` cache entries whenever adding/removing modules or updating `styles/app.css`.
- Render untrusted model output via DOM `textContent`, never raw HTML interpolation.
- Verify UI and style changes in a browser.
