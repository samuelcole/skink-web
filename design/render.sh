#!/bin/sh
# Redraws the share image and the iPhone home-screen icon. Needs a Mac (for
# Georgia and sips) with Chrome.
#   sh design/render.sh
set -eu
cd "$(dirname "$0")/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
shoot() { # <page> <width,height> <png>
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless \
    --user-data-dir="$(mktemp -d "$tmp/profile.XXXX")" --hide-scrollbars --window-size="$2" \
    --screenshot="$3" "file://$1" 2>/dev/null
}

shoot "$PWD/design/share-image.html" 1200,630 "$tmp/share.png"
sips -s format jpeg -s formatOptions 85 "$tmp/share.png" --out app/opengraph-image.jpg >/dev/null

# iOS rounds the corners itself, so the green fills the square.
printf '<body style="margin:0;background:#125443"><img src="file://%s/public/mark.svg" style="display:block;width:720px">' "$PWD" > "$tmp/icon.html"
shoot "$tmp/icon.html" 720,720 "$tmp/icon.png"
sips -z 180 180 "$tmp/icon.png" --out app/apple-icon.png >/dev/null
