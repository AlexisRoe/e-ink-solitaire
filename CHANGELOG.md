# Changelog

All notable changes to this project. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions follow [Semantic Versioning](https://semver.org/). Detailed release documents are in [docs/releases](docs/releases) and published as [GitHub Releases](https://github.com/AlexisRoe/e-ink-solitaire/releases).

## [1.1.0] – 2027-01-02

New look and fonts. Release document: [docs/releases/v1.1.0.md](docs/releases/v1.1.0.md).

### Changed
- Buttons, dialogs, settings, history and the choice of games use the components and the look of [e-ink-ui-lib](https://github.com/AlexisRoe/e-ink-ui-lib).
- New fonts: Inter for text and cards, JetBrains Mono for figures.

## [1.0.1] – 2027-01-01

Maintenance release. Release document: [docs/releases/v1.0.1.md](docs/releases/v1.0.1.md).

### Changed
- Updated dependencies: zustand 5.1.1 in the app; Node.js 26, TypeScript 7, Vite 8.4.6 and Biome 2.6.12 for development.

## [1.0.0] – 2026-12-26

First release. Release document: [docs/releases/v1.0.0.md](docs/releases/v1.0.0.md).

### Added
- **Three games:** Classic Solitaire, Spider and FreeCell, each with its rules explained and its own rule settings.
- **Tap to play:** tap a card, then one of the outlined places it can go. Undo back to the first move.
- **Hint** button that marks one card to move, and tells you when nothing is left to do.
- **Resume:** the app opens with the open game exactly as you left it, or with the choice of games.
- **History** with name, game, result, score, moves and time, plus statistics per game.
- **Six card backs**, light and dark theme.
- **Offline PWA** in landscape that updates itself.
