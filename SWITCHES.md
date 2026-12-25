# Later features: the switch, and where each one plugs in
`gps`, `money`, `bikes`, `night` and `interiors` are built and on (job 1224-2139): rules in `rw_more_sim.js`, drawing and screens in `rw_more.js`, prices and words in each app's `rw_pack.js`. The house picture is baked by `tools/realworld/build_house.js` (this app's own style: `own/house/house.bin`). The switches still at `0` have nothing behind them. Code asks `RW.on("police")`.

Two kinds of code:
- **Both apps get it:** write it in the shared engine (Learning Zone repo, `assets/realworld/`) behind `RW.on(...)`. Turn it on in each app's own `rw_version.js`.
- **Only this app gets it:** put the file in `own/` here (`own/art/` for pictures and models) and name it in `files:[...]`. It is loaded last, so it can use everything. It is never copied to the kids apps; `tools/check_split.sh` checks that.

Rows for the five built switches are kept as a map of where they hook in.

| Switch | Who | Where it plugs in (`assets/realworld/`) |
|---|---|---|
| `money` | both | Earn: `RWQV.event`, case `"finish"` in `rw_quest_ui.js`. Spend: `RWUI.garage` (cars) and `PAGE.car` (paint). Save next to the jobs with `RW.save({cash:n})`. Prices go in `rw_pack.js` |
| `bikes` | both | New entries in `RW_CARS` and a lean in `carStep` (`rw_sim.js`); model in `loadModel` / `buildCarModel`, rider beside `setCarModel` (`rw.js`) |
| `night` | both | `lifeInit` / `lifeStep` / `wxAuto` in `rw_sim.js` already fade to dusk (`L.dusk` 0 to 1); the lamps and windows follow it in `rw_life.js`. Add a darker step and a "hold the time" setting there |
| `interiors` | both | A new `S.mode` next to `"drive"` and `"walk"`: `RW.getOut` / `RW.getIn` and `tick` in `rw.js`; walls from `W.addBox`; doors as new places in `RW_MAP.pois` |
| `cockpit` | both | A fourth view in the `rwCam` list (`rw_ui.js`) and in the camera part of `rw.js` that already knows `"hood"` |
| `dealership` | this app | Own file: a yard like the ones in `YARDS` (`rw_sim.js`), a sheet with `RWUI.openSheet`, stock from `RW_CAR_ORDER`. Needs `money` |
| `police` | this app | Own file: the engine already reports crashes, speeding and red lights with `emit(W,{k:"crash"\|"speed"\|"red"})`, read in `RWL.event`; police cars join `S.TR.cars` |

Kids Real World has its own list with only `gps`, `money`, `bikes`, `night`, `interiors` and `cockpit`. The two this-app-only names are not in it, on purpose.
