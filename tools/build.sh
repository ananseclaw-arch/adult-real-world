#!/usr/bin/env bash
# Put the shared city engine into Adult Real World.
#   tools/build.sh [ENGINE]     ENGINE = the Learning Zone repo (one source of truth for roads, cars, physics, people, traffic). Default: ../gp-src
# 1. copies the shared files the city needs (never the kids' settings, story or tasks)  2. puts own/ on top  3. stamps the app version.
# Do not edit race3d.js or assets/ here: they are overwritten. Edit the engine repo, or own/ for what only this app has.
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"; SRC="$(cd "${1:-$HERE/../gp-src}" && pwd)"
[ -f "$SRC/race3d.js" ] && [ -f "$HERE/own/rw_version.js" ] || { echo "engine or own/ not found"; exit 1; }
KIDS="rw_version.js rw_pack.js rw_story.js rw_hero_pack.js rw_hero_kids.js rw_kidhall.js rw_jet_map.js heroes"          # each app has its own of these (or none)
for f in "$SRC"/race3d.js "$SRC"/assets/realworld/rw*.js "$HERE"/own/*.js; do node --check "$f"; done
cp "$SRC/race3d.js" "$HERE/race3d.js"
A="$HERE/assets"; mkdir -p "$A/realworld" "$A/cars3d/show" "$A/vendor" "$A/music"
EX=(); for f in $KIDS; do EX+=(--exclude "/$f"); done
rsync -a --delete --delete-excluded --exclude .DS_Store "${EX[@]}" "$SRC/assets/realworld/" "$A/realworld/"
rsync -a "$HERE/own/" "$A/realworld/"
rsync -a --delete --exclude .DS_Store "$SRC/assets/music/" "$A/music/"
rm -rf "$A/vendor" "$A/cars3d"; mkdir -p "$A/vendor" "$A/cars3d/show"
cp "$SRC"/assets/vendor/{GLTFLoader.r128.js,meshopt_decoder.js} "$A/vendor/"
CARS="$(node -e 'console.log(require(process.argv[1]).RW_CAR_ORDER.join(" "))' "$SRC/assets/realworld/rw_sim.js")"
for c in $CARS; do cp "$SRC/assets/cars3d/$c.glb" "$A/cars3d/"; cp "$SRC/assets/cars3d/show/$c.webp" "$A/cars3d/show/"; done
cp "$SRC"/assets/cars3d/{traffic.glb,shadows.webp,fleet.json} "$A/cars3d/"
cp "$SRC/assets/cars3d/breeze.glb" "$A/cars3d/"   # the open-top roadster of this app (own/rw_breeze.js); its garage picture is own/art/breeze.webp
# the race track (rw_track.js): what a race needs on top of the city, fetched by the phone only when the player goes there
mkdir -p "$A/world" "$A/tracks/posters"
node "$SRC/tools/realworld/track_files.js" | while read -r f; do cp "$SRC/$f" "$HERE/$f"; done
REV="$(git -C "$SRC" rev-parse --short HEAD)$(git -C "$SRC" diff --quiet HEAD -- race3d.js assets || echo -dirty)"
OWN="$(cat "$HERE"/own/*.js "$HERE"/index.html "$HERE"/app-shim.js | shasum | cut -c1-7)"
sed -i '' -E "s/^const VERSION = \"[^\"]*\";/const VERSION = \"$REV-$OWN\";/" "$HERE/sw.js"
printf 'shared engine %s, own files %s\n' "$REV" "$OWN" > "$HERE/BUILD.txt"
"$HERE/tools/check_split.sh" "$SRC"
echo "built $(cat "$HERE/BUILD.txt") $(du -sh "$HERE/assets" | cut -f1)"
