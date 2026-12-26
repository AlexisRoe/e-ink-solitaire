#!/bin/sh
# Checks that a tag may be released: vX.Y.Z equals the package.json version, the release
# document exists and the tagged commit is on the main branch.
# Usage: sh scripts/check-release.sh <tag> [main-ref]
set -eu

tag=$1
main_ref=${2:-origin/main}

fail() {
  echo "Not released: $1" >&2
  exit 1
}

printf '%s\n' "$tag" | grep -Eqx 'v[0-9]+\.[0-9]+\.[0-9]+' || fail "$tag is not of the form vX.Y.Z"

version=$(node -p 'JSON.parse(require("node:fs").readFileSync("package.json", "utf8")).version')
[ "$tag" = "v$version" ] || fail "$tag does not match version $version in package.json"
[ -s "docs/releases/$tag.md" ] || fail "docs/releases/$tag.md is missing or empty"
git merge-base --is-ancestor HEAD "$main_ref" || fail "the commit is not on $main_ref"

echo "$tag can be released"
