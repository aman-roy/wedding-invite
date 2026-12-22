#!/usr/bin/env bash
# Draw the link-preview image (public/og.jpg): the invitation card WhatsApp, iMessage and others
# show when the link is shared. Run it again whenever the names, date or places in lib/wedding.ts
# change, then deploy. Needs chromium (or CHROME=/path/to/chrome) and ImageMagick.
set -euo pipefail
cd "$(dirname "$0")/.."
CHROME="${CHROME:-$(command -v chromium || command -v chromium-browser || command -v google-chrome)}"

# the wording, read from lib/wedding.ts (node runs TypeScript directly)
QUERY="$(NODE_NO_WARNINGS=1 node --input-type=module -e '
  import { WEDDING } from "./lib/wedding.ts";
  const day = (iso, o) => new Date(iso).toLocaleDateString("en-GB", o);
  const first = WEDDING.events[0];
  const q = new URLSearchParams({
    h: WEDDING.hosts,
    a: WEDDING.couple[0],
    b: WEDDING.couple[1],
    l1: "invite you to their wedding",
    l2: day(WEDDING.countdown.at, { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }),
    l3: `${first.name} ${day(first.start, { day: "numeric", month: "long" })} · ${WEDDING.city}`,
  });
  console.log(q.toString());
')"

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
# drawn at twice the size and scaled down, for crisp lettering
"$CHROME" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=2 --window-size=1200,630 \
  --allow-file-access-from-files --virtual-time-budget=3000 --user-data-dir="$TMP/profile" \
  --screenshot="$TMP/og.png" "file://$PWD/scripts/og.html?$QUERY" >/dev/null 2>&1
magick "$TMP/og.png" -resize 1200x630 -strip -interlace Plane -quality 88 public/og.jpg
echo "wrote public/og.jpg ($(du -k public/og.jpg | cut -f1) KB)"
