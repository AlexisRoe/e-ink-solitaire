# 0003. Git hooks for secrets, style and commit messages

Date: 2026-12-26 · Status: accepted

## Context
E-ink Backgammon checks only in CI, after a push. A secret that reaches a public repository is already leaked by then.

## Decision
Hooks are taken over from E-ink Sudoku:
- `pre-commit`: gitleaks on the staged changes (refuses to commit if gitleaks is missing) and `biome check --staged`.
- `commit-msg`: Conventional Commits, checked by commitlint.
- `.claude/hooks/format-edited-file.sh` formats files edited by Claude Code; `.claude/settings.json` blocks force pushes, pushes to `main` and skipping hooks.

New development dependencies: `husky`, `@commitlint/cli`, `@commitlint/config-conventional`. They never reach the app.

## Consequences
Lifecycle scripts stay off, so husky is not set up by `npm ci`: run `npm run prepare` once after cloning. gitleaks must be installed (`brew install gitleaks`). CI repeats the secret and style checks.
