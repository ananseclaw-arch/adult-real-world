/* rw_version.js - the settings of this version of the city: Adult Real World (job 1224-1927). tools/build.sh puts it into assets/realworld/ on top of the shared engine.
   def   = driving settings of a new player (dh: 2 Full, 1 Some, 0 Off). A saved choice always wins.
   tasks = parts of the job system that are on.
   on    = features. 1 = on, 0 = not built yet; code asks RW.on("police"). Where each one plugs in: SWITCHES.md.
   fall  = 1: a hard crash on a motorcycle throws the rider off (he gets up again). Without it the bike just stops upright.
   files = extra code only this version has, loaded last. Put it in own/, never in the shared engine.
   drift = drifting (fast + a quick turn, job 1229-0928), tyre marks, score, and the drift lot on 6 East Avenue. 0 = grip only and the lot is grass.
   track = the race track (job 1225-1516): the four rw_track files, always at the end of files. 0 = the corner by the stadium stays empty and the racing game is never opened from the city.
   crime = weapons, fights and robberies; police = the wanted level and the chases. police needs crime. Both 0 = the city of stage 1.
   hero  = characters (job 1226-1724): who you play, goals, the Me button. first = the first steps for a new player. guards = security guards. Each 0 = as before it.
   take  = any vehicle in the city can be driven (job 1229-1518). Needs crime. 0 = only his own, and no motorcycles at the kerb.
   leave = 0: there is no menu behind the city, so the top left button is Pause. resume = 1: remember the place when the app is put away.
   clearPins = 1: job pins on the map step aside for the P, G and W pins (every job is open here from the start, so the map is fuller).
   chase2 = police fights he can win (job 1230): waves with a gap, shooting from the car, tyres and engines, swap, repaint, safe house, jet pack at a cost, the helicopter light, "You got away". Needs police. 0 = the chases of job 1229.
   dancer = the fourth woman (job 1230): the headliner of the show at The Sunbird, picking her up from his house, the ride beside him. rw_dancer_words.js goes before rw_night_sim.js so she is in the list the story is built from; rw_dancer_sim.js right after it. Needs partner. 0 = three women, as before.
   rw_breeze.js (job 1231, no switch): the Breeze Roadster, an open-top car in his garage from the start, loaded first so the car list is complete before the save is read. */
(function(G){
const V={id:"adult",name:"Adult Real World",def:{dh:1,wheel:true,real:true},tasks:{tasks:1,adv:0,explore:1,places:0,driver:0,rewards:1,wash:1,stickers:0},
 fall:1,
 on:{gps:1,money:1,bikes:1,night:1,interiors:1,town:1,dealership:1,police:1,crime:1,cockpit:0,track:1,clubs:1,partner:1,hero:1,first:1,guards:1,home:1,walkin:1,rooms:1,drift:1,jet:1,take:1,chase2:1,dancer:1},files:["rw_breeze.js","rw_crime_sim.js","rw_crime.js","rw_night_words.js","rw_dancer_words.js","rw_night_sim.js","rw_dancer_sim.js","rw_night_draw.js","rw_night.js","rw_deal_words.js","rw_deal_sim.js","rw_deal_draw.js","rw_deal.js","rw_hero_sim.js","rw_act_hoops.js","rw_act_beat.js","rw_hero_adult.js","rw_hero_draw.js","rw_hero.js","rw_first.js","rw_guard_sim.js","rw_guard.js","rw_guard_adult.js","rw_home_sim.js","rw_home.js","rw_home_rooms.js","rw_home_pool.js","rw_in_sim.js","rw_in.js","rw_in_rooms.js","rw_rooms_sim.js","rw_rooms.js","rw_in_adult.js","rw_rooms_adult.js","rw_track_words.js","rw_track_sim.js","rw_track_draw.js","rw_track.js","rw_drift_sim.js","rw_drift.js","rw_jet_map.js","rw_jet_sim.js","rw_jet.js","rw_jet_adult.js","rw_take_sim.js","rw_take.js","rw_chase2.js","rw_dancer.js"],leave:0,resume:1,clearPins:1};
G.RW_VER=V;if(typeof module!=="undefined")module.exports=V;
})(typeof window!=="undefined"?window:globalThis);
