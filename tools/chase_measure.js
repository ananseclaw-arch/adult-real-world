/* chase_measure.js - how often a careful player gets away, by stars, on foot and by car. The same city and bots as test_crime.js.
   node tools/chase_measure.js [chases per level] [levels, e.g. 1,3,5]     CHASE2=1 turns the new police rules on (K.opt.chase2).
   A careful player: by car he keeps driving away from the cars behind him; on foot he runs until they lose him, then stands still out of sight. */
const T=require("./crime_run.js"),K=T.K,R=T.R,dt=T.dt,h=Math.hypot,idle={gas:0,brake:1,steer:0,mx:0,mz:0};
if(process.env.CHASE2)K.opt.chase2=1;
const N=+process.argv[2]||100,LV=(process.argv[3]||"1,2,3,4,5").split(",").map(Number),out={on:!!(K.opt&&K.opt.chase2),n:N,car:{},foot:{}};
function one(i,lv,foot){const S=T.fresh(500+i+lv*1000+(foot?7000:0)),C=S.C,q=R.pathAt(S.W.edges[(i*37+lv*11)%S.W.edges.length].path,20),p=R.nearestLanePoint(S.W,q.x,q.z,{noHwy:1});Object.assign(S.car,{x:p.x,z:p.z,yaw:p.yaw});for(let k=0;k<60;k++)T.tick(S,{gas:0,brake:1,steer:0});if(foot)T.out(S);
 C.heat=lv-0.01;K.addHeat(C,"punch");const T0=S.T;let end="",t=0,downs=0;while(t<900){let inp;if(S.mode==="drive")inp=T.flee(S,{hot:1});else inp=T.careful(S);/* careful: he hides only once nobody can see him and nobody is close */T.tick(S,inp);t+=dt;if(C.over){end=C.over.why;break;}if(!C.level){end="free";break;}}
 return{end:end||"stuck",t:S.T-T0,ko:C.stats.ko};}
const t0=Date.now();
for(const lv of LV)for(const foot of[0,1]){const s={free:0,bust:0,down:0,stuck:0,t:[]};for(let i=0;i<N;i++){const r=one(i,lv,foot);s[r.end]++;s.t.push(r.t);}s.t.sort((a,b)=>a-b);const r={free:s.free,bust:s.bust,down:s.down,stuck:s.stuck,mid:+s.t[N>>1].toFixed(0),max:+s.t[N-1].toFixed(0)};out[foot?"foot":"car"][lv]=r;console.log((foot?"foot":"car ")+" "+lv+" stars: "+JSON.stringify(r));}
out.secs=((Date.now()-t0)/1000)|0;console.log(JSON.stringify(out));
