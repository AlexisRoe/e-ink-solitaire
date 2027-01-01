# CLAUDE.md

Guidance for Claude Code in this repository.

## Purpose
Offline-first PWA for e-ink tablets in landscape: Classic Solitaire (Klondike), Spider and FreeCell. Live at https://solitaire.mnrv.cc. Sister project: E-ink Backgammon (ADR 0001). UI texts are English. Icon sources are in `logos/` (git-ignored).

## Commands
- `npm run dev` / `npm run build` / `npm run preview`
- `npm test` / `npm run test:watch` / `npm run coverage`; single file: `npx vitest run path/to/file.test.ts`
- `npm run typecheck`, `npm run lint`, `npm run lint:fix`, `npm run format`
- `npm run security`: npm audit + signature check
- `npm run screenshots`: README screenshots from a running `npm run preview` (needs Chrome); scenes come from `node scripts/make-scenes.mjs`
- `npm run check`: lint + typecheck + tests with coverage + build. Run before considering any change done.

Use `npm ci` to install, then `npm run prepare` once for the git hooks (ADR 0003). Node version: `.nvmrc` (`nvm use`).

## Architecture
- React + TypeScript (strict) + Vite + vite-plugin-pwa + zustand (ADR 0001), controls and fonts from `e-ink-ui-lib` (ADR 0008).
- `src/engine/`: pure rules behind one `Rules` interface; `src/stores/`: game, history, settings with validated localStorage persistence (`src/storage/`); `src/features/`: cards, table, start, dialogs; `src/app/`: composition.
- A game is its deck plus its actions; the table is always replayed (ADR 0002). Changes to rules or automatic moves can invalidate stored games.
- Components only render (plus local UI state); behaviour lives in hooks, calculations in pure `*.utils.ts`.
- No magic numbers or strings: name them as constants with JSDoc. SVG path data, `viewBox` and UI text stay inline.
- Persisted field names never change without a migration. Every change of the game is persisted at once, because updates reload the app without a prompt.

## UI rules
- Outside the card table, use the components of `e-ink-ui-lib` before writing own ones. A newly used component needs its stylesheet in `src/styles/eink-ui-lib.css`.
- Plain CSS in `src/styles/app.css` with the theme tokens `--paper`, `--ink`, `--mid`, `--soft`, `--veil`, which also set the library's tokens; light is the default theme.
- SVG only through JSX; never `innerHTML` or `dangerouslySetInnerHTML`.
- No CSS transitions, fades or running clocks (e-ink). A tap only changes the piles involved (ADR 0005).
- In a row of buttons the main action (filled `Button`, `main` of `Modal`) is always on the right.
- Dropdowns use the library's `Select`, never the native `<select>`, whose list cannot be styled.
- No information by colour: red suits are outlined, black suits solid.

## File naming
Suffix states the purpose: `*.component.tsx`, `*.hook.ts`, `*.store.ts`, `*.utils.ts`, `*.constants.ts`, `*.config.ts`, `*.types.ts`, tests `*.test.ts(x)` co-located. Lowercase, dash-separated.

## Documentation
- JSDoc on every exported symbol (purpose, not internals). Comments only when necessary.
- Blank line before and after every control structure and before `return`, unless it is the first or last statement of its block. Returned JSX is exempt.
- Every architectural or tooling decision gets an ADR in `docs/decisions/NNNN-title.md`.
- User-visible changes go into `CHANGELOG.md` (Keep a Changelog, SemVer).

## Security
- Keep `public/_headers` CSP strict; no third-party origins, no `eval`.
- Pin exact dependency versions; justify new ones in an ADR. New versions must be 7 days old, except `e-ink-ui-lib` (ADR 0008). Pin GitHub Actions to SHAs.
- Never commit secrets, never bypass the hooks.

## Git and releases
- Feature branches and pull requests into `main`; Conventional Commits. Every push to `main` is deployed by Cloudflare Workers Builds.
- Release: bump `package.json`, update `CHANGELOG.md`, write `docs/releases/vX.Y.Z.md`, merge, then tag the commit on `main` with `vX.Y.Z` and push the tag. The Release workflow publishes the document (ADR 0004).
