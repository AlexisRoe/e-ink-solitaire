# 0007. Node.js 26 and TypeScript 7

Date: 2027-01-01 · Status: accepted

## Context
The project was set up with Node.js 24 and TypeScript 6. Node.js 26 is the current LTS line, and TypeScript 7 is the current release of the compiler. Nothing here uses the compiler API: Vite transpiles, Biome lints, and `tsc` only checks types.

## Decision
- Node.js 26 everywhere: `.nvmrc` (used by CI), `engines` and `@types/node` share the major version.
- TypeScript 7 for `npm run typecheck`, with an unchanged `tsconfig.json`.
- `npm run outdated` no longer hides TypeScript. It still hides `@types/node`, which follows the Node.js version and not its own latest release.
- Updates by hand keep the 7-day cooldown of Dependabot (ADR 0001).

## Consequences
Older Node.js versions are refused by `npm ci` (`engine-strict`): run `nvm install` after pulling. A tool that needs the TypeScript compiler API must support version 7 before it can be added.
