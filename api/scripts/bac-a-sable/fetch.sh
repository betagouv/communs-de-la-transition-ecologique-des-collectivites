#!/usr/bin/env bash
# Copies a tagged release of betagouv/api-projets-collectivites-bac-a-sable into public/bac-a-sable,
# served at /consultation/bac-a-sable/ (src/serve-bac-a-sable.ts). Usage: pnpm bac-a-sable:fetch v0.1.0
set -euo pipefail

TAG="${1:?usage: pnpm bac-a-sable:fetch <tag>, e.g. v0.1.0}"
REPO="betagouv/api-projets-collectivites-bac-a-sable"
DEST="$(cd "$(dirname "$0")/../.." && pwd)/public/bac-a-sable"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

curl -fsSL "https://codeload.github.com/${REPO}/tar.gz/refs/tags/${TAG}" | tar -xz -C "$TMP" --strip-components=1
test -f "$TMP/index.html" || { echo "index.html missing from ${REPO}@${TAG}" >&2; exit 1; }

rm -rf "$DEST"
mkdir -p "$DEST"
cp -R "$TMP/index.html" "$TMP/assets" "$TMP/vendor" "$TMP/LICENSE" "$DEST/"
printf '%s\n' "$TAG" > "$DEST/VERSION"
echo "bac à sable ${TAG} copied to ${DEST}"
