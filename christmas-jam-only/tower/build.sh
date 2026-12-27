#!/usr/bin/env bash
# Verse8 × VARCO jam edition of "One More Layer".
#   bash christmas-jam-only/tower/build.sh [output folder]
# Cuts the VARCO takes (cut.py), writes sounds.js from them and puts the game into the small Vite
# shell Verse8 builds with. The game's code and art are copied as they are; only sounds.js differs
# from the public edition. VARCO Sound may not be used commercially: this output goes to the Verse8
# jam entry and nowhere else (not main, not gh-pages, not itch.io).
# Needs Python 3 + NumPy, ffmpeg, Node, zip.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd); game="$here/../../prototype/bread-tower"; out=${1:-"$here/dist-verse8"}
test ! -e "$out" || { echo "already exists: $out"; exit 1; }
python3 "$here/cut.py"
mkdir -p "$out/public/assets/ui"
cp "$game/index.html" "$out/"
cp "$game"/{tower,stats,game}.js "$out/public/"
cp "$game"/assets/bread-*.png "$out/public/assets/"
cp -r "$game"/assets/{cat,customers,fonts,props,scene,sky,treats,ui} "$out/public/assets/"
node "$game/make-sounds.mjs" --sfx "$here/sfx" --music "$here/../VARCO/game/BGM_main_christmas_bakery.mp3" --loop 122.1892 --out "$out/public/sounds.js" > /dev/null
cat > "$out/package.json" <<'J'
{
  "name": "one-more-layer-jam",
  "private": true,
  "type": "module",
  "scripts": { "dev": "vite", "build": "vite build" },
  "devDependencies": { "vite": "^5.4.0" }
}
J
printf 'node_modules\ndist\n' > "$out/.gitignore"
(cd "$out" && zip -qr "../$(basename "$out").zip" . -x 'node_modules/*' 'dist/*')
ls -la "$out/../$(basename "$out").zip"; find "$out" -type f | wc -l
