# Adult Real World
Open city to drive and walk in. Opens straight into the city.

- `own/` : what only this app has. `rw_version.js` = settings and switches, `rw_pack.js` = jobs and words. Later features: `SWITCHES.md`.
- `index.html`, `app-shim.js`, `sw.js`, `manifest.webmanifest`, `icon-*.png`, `open.webp` : this app's own page.
- `race3d.js`, `assets/`, `vendor/` : **copied** from the shared engine. Never edit them here.

**A fix in the engine:** change it in the Learning Zone repo, then `tools/build.sh <that repo>`, `node tools/test_adult.js`, commit here.
`BOT=<Learning Zone repo>/tools/realworld/quest_bot.js node tools/test_crime.js 100` tests weapons, robberies and police with 100 chases.
`tools/check_split.sh <kids folder>...` proves the two apps stay apart and share the same engine files.

Storage: one key, `arw_v1`. Cache names start with `arw-`. Both differ from every other app on the same address.
