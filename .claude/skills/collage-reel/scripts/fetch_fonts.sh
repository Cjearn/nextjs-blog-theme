#!/usr/bin/env bash
# Download the open-licence (OFL / Apache) display fonts the renderer prefers.
# Without them it falls back to DejaVu / Liberation, which work but look plainer.
set -u
DIR="$(cd "$(dirname "$0")/.." && pwd)/fonts"
mkdir -p "$DIR"
BASE="https://raw.githubusercontent.com/google/fonts/main"
for f in \
  "ofl/anton/Anton-Regular.ttf" \
  "ofl/bebasneue/BebasNeue-Regular.ttf" \
  "ofl/abrilfatface/AbrilFatface-Regular.ttf" \
  "ofl/archivoblack/ArchivoBlack-Regular.ttf" \
  "apache/specialelite/SpecialElite-Regular.ttf"; do
  out="$DIR/$(basename "$f")"
  [ -s "$out" ] && continue
  if curl -fsSL "$BASE/$f" -o "$out"; then echo "ok  $(basename "$f")"; else rm -f "$out"; echo "failed $(basename "$f") (fallback fonts will be used)"; fi
done
