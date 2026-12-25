# Later features: the switch, and where each one plugs in
Stage 2 (this app only): `crime` and `police`, see their rows.
`gps`, `money`, `bikes`, `night` and `interiors` are built and on (job 1224-2139): rules in `rw_more_sim.js`, drawing and screens in `rw_more.js`, prices and words in each app's `rw_pack.js`. The house picture is baked by `tools/realworld/build_house.js` (this app's own style: `own/house/house.bin`). The switches still at `0` have nothing behind them. Code asks `RW.on("police")`.

Two kinds of code:
- **Both apps get it:** write it in the shared engine (Learning Zone repo, `assets/realworld/`) behind `RW.on(...)`. Turn it on in each app's own `rw_version.js`.
- **Only this app gets it:** put the file in `own/` here (`own/art/` for pictures and models) and name it in `files:[...]`. It is loaded last, so it can use everything. It is never copied to the kids apps; `tools/check_split.sh` checks that.

Rows for the built switches are kept as a map of where they hook in.

| Switch | Who | Where it plugs in (`assets/realworld/`) |
|---|---|---|
| `money` | both | Earn: `RWQV.event`, case `"finish"` in `rw_quest_ui.js`. Spend: `RWUI.garage` (cars) and `PAGE.car` (paint). Save next to the jobs with `RW.save({cash:n})`. Prices go in `rw_pack.js` |
| `bikes` | both | New entries in `RW_CARS` and a lean in `carStep` (`rw_sim.js`); model in `loadModel` / `buildCarModel`, rider beside `setCarModel` (`rw.js`) |
| `night` | both | `lifeInit` / `lifeStep` / `wxAuto` in `rw_sim.js` already fade to dusk (`L.dusk` 0 to 1); the lamps and windows follow it in `rw_life.js`. Add a darker step and a "hold the time" setting there |
| `interiors` | both | A new `S.mode` next to `"drive"` and `"walk"`: `RW.getOut` / `RW.getIn` and `tick` in `rw.js`; walls from `W.addBox`; doors as new places in `RW_MAP.pois` |
| `cockpit` | both | A fourth view in the `rwCam` list (`rw_ui.js`) and in the camera part of `rw.js` that already knows `"hood"` |
| `dealership` | this app | Own file: a yard like the ones in `YARDS` (`rw_sim.js`), a sheet with `RWUI.openSheet`, stock from `RW_CAR_ORDER`. Needs `money` |
| `crime` | this app | **Built, on** (job 1224-2328). Weapons, fights, robberies, the gun shop, the bank. Rules `own/rw_crime_sim.js`, drawing and buttons `own/rw_crime.js`, words and prices `crime` in `own/rw_pack.js`, pictures of the officers `own/art/`. 0 = none of it runs |
| `police` | this app | **Built, on** (job 1224-2328). Stars, chases, roadblocks, arrest. Needs `crime`. 0 = weapons and robberies without police |

Kids Real World has its own list with only `gps`, `money`, `bikes`, `night`, `interiors` and `cockpit`. The three this-app-only names (`dealership`, `crime`, `police`) are not in it, on purpose.
