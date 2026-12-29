#!/usr/bin/env bash
# The two apps must stay apart.   tools/check_split.sh KIDS_FOLDER [KIDS_FOLDER ...]     (Learning Zone and/or Grand Fable GP app)
#  - none of this app's own files, names or storage keys is in a kids download    - none of the kids' story is in this one
#  - every shared engine file is byte for byte the same in both
set -uo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"; bad=0; say(){ echo "FAIL $*"; bad=1; }
WORDS='adult real|adult-real|arw_v1|"arw-|police|wanted|weapon|\bguns?\b|robber|night ?club|girlfriend|dealership|alcohol|rw_take|RWTV|RWTS|t_taxi|carjack|hijack|\bsteal|stolen'
for K in "$@"; do
  for f in "$HERE"/own/*.js; do n="$(basename "$f")"; k="$K/assets/realworld/$n"
    if [ -f "$k" ]; then cmp -s "$f" "$k" && say "$K has this app's $n"; case "$n" in rw_version.js|rw_pack.js|rw_track_words.js|rw_hero_pack.js|rw_jet_map.js) ;; *) say "$K has a file called $n";; esac; fi; done
  T=("$K/race3d.js" "$K/sw.js" "$K/manifest.webmanifest"); [ -f "$K/app-shim.js" ] && T+=("$K/app-shim.js" "$K/index.html")
  for f in "$K"/assets/realworld/*.js "$K"/assets/realworld/districts/*.js "${T[@]}"; do h="$(sed -E "s/No fail state, no sirens, no police, no damage//;s/clear straight wanted \[min//;s/No weapons, no damage//" "$f" | grep -oiE "$WORDS" | sort | uniq -c | tr '\n' ' ')"; [ -z "$h" ] || say "$f: $h"; done
  h="$(find "$K/assets/realworld" -type f | grep -iE "$WORDS")"; [ -z "$h" ] || say "file names: $h"
  grep -lE "adult-real-world|Adult Real World|arw_v1" "$K"/*.html "$K"/*.js "$K"/*.webmanifest 2>/dev/null | while read -r f; do echo "FAIL $f mentions this app"; done | grep . && bad=1
  while read -r f; do case "$f" in ./rw_version.js|./rw_pack.js|./rw_track_words.js|./rw_story.js|./house/house.bin|./rooms/roof.bin|./rw_hero_pack.js|./rw_hero_kids.js|./rw_kidhall.js|./rw_jet_map.js|./heroes/*) continue;; esac; cmp -s "$K/assets/realworld/$f" "$HERE/assets/realworld/$f" || say "shared file differs: $f"; done < <(cd "$K/assets/realworld" && find . -type f ! -name .DS_Store)
  cmp -s "$K/race3d.js" "$HERE/race3d.js" || say "race3d.js differs"
done
for K in "$@"; do cmp -s "$K/assets/realworld/house/house.bin" "$HERE/own/house/house.bin" && say "$K has this app's house"; done
for f in rw_hero_kids.js rw_kidhall.js heroes/kb1.bin; do [ -f "$HERE/assets/realworld/$f" ] && say "the kids' $f is in this app"; done
[ -f "$HERE/assets/realworld/rw_story.js" ] && say "the kids' story file is in this app"
h="$(grep -liE 'ananse|biscuit|sticker"|golden star' "$HERE"/assets/realworld/rw_{version,pack}.js "$HERE"/manifest.webmanifest)"; [ -z "$h" ] || say "kids' story words in $h"
grep -nE '"(gfgp_v1|plz_v1)"' "$HERE"/{app-shim.js,index.html,sw.js,race3d.js} "$HERE"/assets/realworld/*.js && say "a kids storage key is used here"
[ $bad = 0 ] && echo "split check OK"; exit $bad
