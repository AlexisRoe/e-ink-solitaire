# 0004. Releases are published when a tag is pushed

Date: 2026-12-26 · Status: accepted

## Context
Releases were published by hand from a release document. That step is easy to forget or to do with the wrong text.

## Decision
`.github/workflows/release.yml` runs on tags `v*.*.*` and publishes `docs/releases/<tag>.md` as the GitHub release. `scripts/check-release.sh` stops it unless the tag equals the version in `package.json`, the document exists and the commit is on `main`. Only this job may write to the repository contents, and it uses the `gh` tool of the runner instead of a third-party action.

## Consequences
Tag after merging: pull requests are squashed or rebased, so a commit of the branch is not on `main`. A rejected tag has to be deleted and set again. The text of a published release can be edited on GitHub, but the document in the repository stays the source.
