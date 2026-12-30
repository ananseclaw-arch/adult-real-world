# Later features: the switch, and where each one plugs in
Stage 2 (this app only): `crime` and `police`; stage 3 (this app only): `clubs` and `partner`. See their rows.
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
| `dealership` | this app | Stage 4 (job 1225-0917). `rw_deal_sim.js` (rules, no drawing), `rw_deal_words.js`, `rw_deal_draw.js` (the place), `rw_deal.js` (cars, people, talks, test drives, office), pictures in `own/deal/`. Needs `money`, `gps` and the drawing pen of `town`. Save: `P.rw.dl`. 0 = the plot on 6 West Avenue stays empty grass |
| `town` | both | Stage 4, shared files `rw_town_sim.js`, `rw_town_art.js`, `rw_town.js`, pictures in `town/`. Names, prices and words: `town` in each app's `rw_pack.js`. Save: `P.rw.tw`. 0 = the land west of 6 West Avenue stays empty |
| `crime` | this app | **Built, on** (job 1224-2328). Weapons, fights, robberies, the gun shop, the bank. Rules `own/rw_crime_sim.js`, drawing and buttons `own/rw_crime.js`, words and prices `crime` in `own/rw_pack.js`, pictures of the officers `own/art/`. 0 = none of it runs |
| `police` | this app | **Built, on** (job 1224-2328). Stars, chases, roadblocks, arrest. Needs `crime`. 0 = weapons and robberies without police |
| `clubs` | this app | **Built, on** (job 1225-0349). Two night clubs, a restaurant, a cinema, the beach and the lookout; drinks, taxi, dance game, own music. Rules `own/rw_night_sim.js`, rooms, light and music `own/rw_night_draw.js`, buttons `own/rw_night.js`, words and prices `own/rw_night_words.js`. 0 = none of stage 3 runs |
| `partner` | this app | **Built, on** (job 1225-0349). The phone, the three women, dates, trust, moving in, the ending. Needs `clubs`. 0 = clubs without the story |
| `jet` | both | **Built, on** (job 1229-1518). The jet pack in the three dots menu, on foot. How it flies `rw_jet_sim.js` (tested by `test_gp_rwjet.js`), button, pack and camera `rw_jet.js`, roof heights `rw_jet_map.js` (each app its own: measured by `tools/jet_bake.js`, packed by `tools/jet_map.js`; measure again when a building is added to the city). Rules of this app only: `own/rw_jet_adult.js`. 0 = no button |
| `take` | this app | **Built, on** (job 1229-1518). Next to any car, taxi, bus, motorcycle or police car the action button gets him in. Rules `own/rw_take_sim.js` (tested by `tools/test_take.js`), wiring `own/rw_take.js`, words `take` in `own/rw_pack.js`, what the police make of it: `take` and `takecop` in `own/rw_crime_sim.js`. Needs `crime`. Nothing is saved: a new start is always in his own car. 0 = only his own vehicles |
| `chase2` | this app | **Built, on** (job 1230). Police fights he can win: officers go down and stay down, waves with a gap, shooting from the car, police tyres and engines, ways out (hide, swap cars, repaint, his house, alleys, the jet pack with a helicopter from four stars), the countdown and "You got away". Rules in `own/rw_crime_sim.js` behind `K.opt.chase2` (measured by `tools/chase_measure.js`, tested by `tools/test_chase2.js`), screen and wiring `own/rw_chase2.js`, the jet pack side in `own/rw_jet_adult.js`. Needs `crime`, `police`. Save: one more number in `cr.st.best`. 0 = the old chase, as before |
| `dancer` | this app | **Built, on** (job 1230). The fourth woman: a headliner at the lounge in the club district, 27, her own money. Rules `own/rw_dancer_sim.js` (tested by `tools/test_dancer.js`), words `own/rw_dancer_words.js`, the lounge, the show, the phone and the ride `own/rw_dancer.js`. Needs `clubs`, `partner`, `interiors`. Save: `P.rw.nt.w.w4` like the other three. 0 = three women, as before |

Kids Real World has its own list with only `gps`, `money`, `bikes`, `night`, `interiors`, `town` and `cockpit`. The eight this-app-only names (`dealership`, `crime`, `police`, `clubs`, `partner`, `take`, `chase2`, `dancer`) are not in it, on purpose.
