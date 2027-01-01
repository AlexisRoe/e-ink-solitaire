# E-ink Solitaire

[![Lint](https://github.com/AlexisRoe/e-ink-solitaire/actions/workflows/lint.yml/badge.svg)](https://github.com/AlexisRoe/e-ink-solitaire/actions/workflows/lint.yml)
[![Test](https://github.com/AlexisRoe/e-ink-solitaire/actions/workflows/test.yml/badge.svg)](https://github.com/AlexisRoe/e-ink-solitaire/actions/workflows/test.yml)
[![Build](https://github.com/AlexisRoe/e-ink-solitaire/actions/workflows/build.yml/badge.svg)](https://github.com/AlexisRoe/e-ink-solitaire/actions/workflows/build.yml)
[![Security](https://github.com/AlexisRoe/e-ink-solitaire/actions/workflows/security.yml/badge.svg)](https://github.com/AlexisRoe/e-ink-solitaire/actions/workflows/security.yml)
[![CodeQL](https://github.com/AlexisRoe/e-ink-solitaire/actions/workflows/codeql.yml/badge.svg)](https://github.com/AlexisRoe/e-ink-solitaire/actions/workflows/codeql.yml)

Classic Solitaire, Spider and FreeCell for e-ink tablets, in pure black and white: no colours, no fades, no dragging. The app is a Progressive Web App: after the first visit it works fully offline, installs to the home screen in landscape and updates itself.

**Play:** [solitaire.mnrv.cc](https://solitaire.mnrv.cc)

![FreeCell with a selected card and the places it can go](screenshots/freecell.png)

## Features

| Area | What you get |
| --- | --- |
| **Classic Solitaire** | Klondike as in Windows. Turn one or three cards; unlimited, three or one pass through the stock; points can be turned off. |
| **Spider** | Two decks with one, two or four suits. Dealing onto empty columns can be allowed. |
| **FreeCell** | The numbered Windows deals 1 to 32000, random or chosen by number, with one to four free cells. |
| **Moving** | Tap a card, then one of the dashed places it can go. Tap a selected single card again to send it to its foundation. |
| **Hint** | Marks one card that helps by inverting it; you make the move. Says so when nothing can be done any more, with the choice to give up. Can be turned off. |
| **Undo** | Back to the first move, including points. Can be turned off. |
| **Automatic moves** | Cards nobody needs any more go to the foundations by themselves. Can be turned off. |
| **Resume** | Close the app at any point and continue exactly where you stopped. Without an open game, the choice of games appears. |
| **History** | Won and given up games with name (up to five characters, the last one is remembered), settings, result, score, moves and time. Statistics per game: wins, streaks, best time, fewest moves, best score. |
| **Rules** | Each game is explained in the app. |
| **Look** | Six card backs, light and dark theme. Red suits are outlined, black suits solid. |
| **Few refreshes** | A tap only redraws the piles involved. No animations and no running clock. |

## Screenshots

| | |
| --- | --- |
| ![Choice of games](screenshots/start.png) **Choice of games** | ![Classic Solitaire](screenshots/classic.png) **Classic Solitaire** |
| ![Spider](screenshots/spider.png) **Spider** | ![Hint](screenshots/hint.png) **Hint:** the inverted card is worth moving |
| ![Dark theme](screenshots/classic-dark.png) **Dark theme** with another card back | ![Rules](screenshots/rules.png) **Rules** of each game |
| ![End of a game](screenshots/game-over.png) **End of a game:** enter a name | ![History](screenshots/history.png) **History** with statistics |
| ![Settings](screenshots/settings.png) **Settings:** card backs and theme | |

## Security by Design

- **Development:** exact dependency versions, `npm ci`, npm lifecycle scripts off, GitHub Actions pinned to commit SHAs, Dependabot with a 7-day cooldown, except for the author's own [e-ink-ui-lib](https://github.com/AlexisRoe/e-ink-ui-lib) ([ADR 0008](docs/decisions/0008-e-ink-ui-lib.md)). Git hooks scan every commit for secrets ([ADR 0003](docs/decisions/0003-git-hooks.md)).
- **Pipelines:** separate workflows for lint, tests, build, security (dependency review, npm audit and signatures, gitleaks, zizmor) and CodeQL.
- **Delivery:** static files on Cloudflare with a strict Content-Security-Policy: own origin only, no inline scripts, no `eval`, Trusted Types required ([`public/_headers`](public/_headers)).
- **Privacy:** no backend, no analytics, no third-party origin. Data stays in the browser's local storage and is validated when loaded.

Details: [SECURITY.md](SECURITY.md)

## Architecture

```
src/
  engine/       pure rules (no React): one Rules interface for klondike/, spider/ and freecell/
  stores/       game flow, history and settings (zustand), persisted to localStorage
  storage/      localStorage access and type guards for untrusted data
  features/
    cards/      card faces, suits and card backs as SVG
    table/      layout, piles, tap handling
    start/      choice of games
    dialogs/    menu, rules, settings, history, end of a game
  hooks/        PWA auto update, Trusted Types policy, theme, viewport, play clock
  app/          composition of table, start screen and dialogs
```

A game is stored as its deck and its list of actions; the table is always the result of replaying them ([ADR 0002](docs/decisions/0002-game-as-deck-and-actions.md)).

## Development

Requirements: Node.js as in `.nvmrc` (26.15.1), npm and [gitleaks](https://github.com/gitleaks/gitleaks) (`brew install gitleaks`).

```sh
nvm use
npm ci
npm run prepare      # once: enable the git hooks
npm run dev          # development server
npm run check        # lint + typecheck + tests with coverage + build
npm run security     # npm audit (high) + signature verification
npm run preview      # serve the production build
npm run screenshots  # regenerate README screenshots (needs preview + Chrome)
```

Coding conventions are in [CLAUDE.md](CLAUDE.md).

## Release and deployment

- Changes go through pull requests into `main`, which can only be merged when the lint, test and security checks pass. Every push to `main` is built and deployed to [solitaire.mnrv.cc](https://solitaire.mnrv.cc) by Cloudflare Workers Builds.
- **Release:** bump `package.json`, update [CHANGELOG.md](CHANGELOG.md), write `docs/releases/vX.Y.Z.md` and merge. Then tag the commit on `main`:

  ```sh
  git switch main && git pull
  git tag v1.0.0 && git push origin v1.0.0
  ```

  The [Release workflow](.github/workflows/release.yml) publishes the document as the GitHub release ([ADR 0004](docs/decisions/0004-release-on-tag.md)).
- Installed apps pick up a new version at their next start, or within an hour while online.

## Further documentation

- [CHANGELOG.md](CHANGELOG.md) and [release documents](docs/releases)
- [Architecture decisions](docs/decisions)

## License

[MIT](LICENSE)
