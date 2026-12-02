#!/usr/bin/env bash
# Renders scripts/cards/card.html with headless Chrome:
#   public/og-image.png       the site's social card, 1200x630
#   <out>/LinkedIn Banner.png the LinkedIn banner, 1584x396 (and an @2x copy)
# Usage: scripts/cards/render.sh [banner output dir]
set -euo pipefail
root="$(cd "$(dirname "$0")/../.." && pwd)"
out="${1:-$root/dist-cards}"
mkdir -p "$out"
tmp="$(mktemp -d)"
trap 'kill $server 2>/dev/null; rm -rf "$tmp"' EXIT

# The logo comes from the site's own source, so the cards never drift from it.
cp "$root/src/components/zen/monogramPath.ts" "$root/scripts/cards/monogram.js"

port=$((20000 + RANDOM % 20000))
(cd "$root" && python3 -m http.server "$port" --bind 127.0.0.1 >/dev/null 2>&1) & server=$!
sleep 1

shot() { # url width height scale file
  google-chrome --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$tmp/profile" \
    --window-size="$2,$3" --force-device-scale-factor="$4" --virtual-time-budget=4000 \
    --screenshot="$5" "http://127.0.0.1:$port/scripts/cards/card.html?card=$1" >/dev/null 2>&1
  echo "wrote $5"
}
shot og 1200 630 1 "$root/public/og-image.png"
shot banner 1584 396 1 "$out/LinkedIn Banner.png"
shot banner 1584 396 2 "$out/LinkedIn Banner@2x.png"
rm -f "$root/scripts/cards/monogram.js"
