/* rw_version.js - the settings of this version of the city: Adult Real World (job 1224-1927). tools/build.sh puts it into assets/realworld/ on top of the shared engine.
   def   = driving settings of a new player (dh: 2 Full, 1 Some, 0 Off). A saved choice always wins.
   tasks = parts of the job system that are on.
   on    = later features. 0 = off. None of them is built yet; code asks RW.on("police"). Where each one plugs in: SWITCHES.md.
   files = extra code only this version has, loaded last. Put it in own/, never in the shared engine.
   leave = 0: there is no menu behind the city, so the top left button is Pause. resume = 1: remember the place when the app is put away.
   clearPins = 1: job pins on the map step aside for the P, G and W pins (every job is open here from the start, so the map is fuller). */
(function(G){
const V={id:"adult",name:"Adult Real World",def:{dh:1,wheel:true,real:true},tasks:{tasks:1,adv:0,explore:1,places:0,driver:0,rewards:1,wash:1,stickers:0},
 on:{money:0,dealership:0,police:0,bikes:0,night:0,interiors:0,cockpit:0},files:[],leave:0,resume:1,clearPins:1};
G.RW_VER=V;if(typeof module!=="undefined")module.exports=V;
})(typeof window!=="undefined"?window:globalThis);
