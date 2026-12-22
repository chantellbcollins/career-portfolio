#!/usr/bin/env bash
# Copies the type scale numbers from styles.css (the --h1, --h2 and
# --digits variables) into the captions on design-system.html, and refreshes the ?v= hash
# of each shared file on every page. Deliberately narrow scope: the prose on
# design-system.html needs human judgment, not mechanical extraction.
#
# Usage: scripts/sync-design-system.sh
# Run from the repo root, or anywhere - it cd's to its own parent/.. first.
# Exits 0 whether or not anything changed; check `git diff --stat design-system.html`
# afterward to see if a commit is warranted.

set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

SRC="index.html"
DS="design-system.html"
CSS="styles.css"

for f in "$SRC" "$DS" "$CSS"; do
  if [ ! -f "$f" ]; then echo "sync-design-system: missing $f" >&2; exit 1; fi
done

fail() { echo "sync-design-system: $1" >&2; exit 1; }

# --- 1. Read the type scale from styles.css (rem, 1rem = 16px) --------------

px() {
  local v
  v=$(grep -oP "(?<![\\w-])--$1:\\K[0-9.]+(?=rem)" "$CSS" | head -1)
  [ -n "${v:-}" ] || fail "could not find --$1 in $CSS"
  awk "BEGIN{printf \"%g\", $v*16}"
}
DIGITS="$(px digits)px / $(px digits-lh)px, $(px digits-sm)px / $(px digits-sm-lh)px below 640px"
H1="$(px h1)px / $(px h1-lh)px"
H2="$(px h2)px / $(px h2-lh)px"

# --- 2. Patch the captions on design-system.html ----------------------------

patch() {
  grep -q "data-type=\"$1\"" "$DS" || fail "could not find data-type=\"$1\" in $DS"
  V="$2" perl -pi -e "s/(<span data-type=\"$1\">)[^<]*/\${1}\$ENV{V}/" "$DS"
}
patch digits "$DIGITS"
patch h1 "$H1"
patch h2 "$H2"

# --- 3. Cache-bust styles.css on every page that links it -------------------
# Re-run whenever a shared file changes, so returning visitors' browsers fetch
# the new file instead of serving a stale cached copy.
CSS_HASH=$(sha256sum "$CSS" | cut -c1-8)
for f in "$SRC" "privacy.html" "timer.html" "404.html" "$DS"; do
  perl -pi -e "s/href=\"styles\.css(\\?v=[0-9a-f]+)?\"/href=\"styles.css?v=${CSS_HASH}\"/" "$f"
done

# site.js holds the global footer, cookie bar and analytics; bust its cache on every page too.
SITE_HASH=$(sha256sum site.js | cut -c1-8)
for f in "$SRC" "privacy.html" "timer.html" "404.html" "$DS"; do
  perl -pi -e "s/src=\"site\.js(\\?v=[0-9a-f]+)?\"/src=\"site.js?v=${SITE_HASH}\"/" "$f"
done

# components.js runs the carousel and the topic list.
COMP_HASH=$(sha256sum components.js | cut -c1-8)
for f in "$SRC" "$DS"; do
  perl -pi -e "s/src=\"components\.js(\\?v=[0-9a-f]+)?\"/src=\"components.js?v=${COMP_HASH}\"/" "$f"
done

echo "sync-design-system: done"
git diff --stat -- "$DS" "$SRC" privacy.html timer.html 404.html || true
