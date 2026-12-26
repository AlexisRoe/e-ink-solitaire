# 0001. Stack and setup taken over from E-ink Backgammon

Date: 2026-12-26 · Status: accepted

## Context
[E-ink Backgammon](https://github.com/AlexisRoe/e-ink-backgammon) is the sister project: an offline-first PWA for the same e-ink tablets. Its stack, security setup and pipelines have proven themselves, and both apps should be maintained the same way.

## Decision
Its decisions apply here unless an ADR in this folder says otherwise. In short:
- React 19, TypeScript (strict), Vite, vite-plugin-pwa, zustand, Biome, Vitest; no UI library; plain CSS and SVG through JSX.
- Exact dependency versions, `npm ci`, npm lifecycle scripts off, GitHub Actions pinned to SHAs, one workflow per concern, Dependabot with a 7-day cooldown.
- Offline first, automatic updates without a prompt, a strict CSP with Trusted Types, a self-hosted font.
- Landscape manifest, light theme by default, no transitions, minimal repaint for e-ink.
- `npm audit` blocks on high severity. The known moderate findings in the PWA build tooling (`workbox-build` → `glob`, `minimatch`) are accepted: they run only at build time.
- Cloudflare Workers Builds deploys every push to `main`, here to https://solitaire.mnrv.cc (custom domain in `wrangler.jsonc`, no `workers.dev` address).

## Consequences
Fixes to the setup should be made in both repositories.
