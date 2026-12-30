/* test_chase2.js: police fights he can win (job 1230), in Node with the exact game code. node tools/test_chase2.js [chases per star level]   (run tools/build.sh first)
   The rules sit in rw_crime_sim.js behind K.opt.chase2; this turns them on. test_crime.js keeps testing the old rules with the switch off. */
const T=require("./crime_run.js"),{K,R}=T,fs=require("fs"),PK=require("../assets/realworld/rw_pack.js"),V=require("../assets/realworld/rw_version.js"),dt=T.dt,h=Math.hypot;let n=0,bad=0;
const ok=(c,t,v)=>{n++;if(!c){bad++;console.log("FAIL "+t+(v===undefined?"":" :: "+JSON.stringify(v).slice(0,300)));}},J=o=>JSON.parse(JSON.stringify(o)),idle={mx:0,mz:0},brake={gas:0,brake:1,steer:0};
const run=(S,sec,f)=>{for(let i=0;i<sec/dt;i++)T.tick(S,(f&&f(i))||idle);};
K.opt.chase2=1;
/* a police car and an officer, shaped like the ones the rules make */
const mkCar=(C,x,z,yaw,o)=>{const c=Object.assign({id:++C.id,cop:1,type:"sedan",x,z,yaw,v:0,len:4.7,w:1.86,hp:220,st:"go",crew:2,piece:{i:0,cls:"street",kind:0},off:0,offV:0,dv:0,dz:0,t:0,stk:0,born:C.t,tac:0,y:0},o);C.cars.push(c);return c;};
const mkCop=(C,x,z,yaw,car)=>{const a={id:++C.id,role:"cop",who:"c1",x,z,yaw,v:0,real:0,yr:0,hp:80,max:80,st:"go",t:0,act:"idle",sit:0,size:1,tint:0,dodge:0,cool:0.8,down:0,lie:0,off:0,ph:0,hands:0,gun:"pistol",tac:0,car:car?car.id:0};C.A.push(a);return a;};
/* a quiet road: the walker on the lane, looking along it */
function road(S,i){const W=S.W,q=R.pathAt(W.edges[i].path,30),p=R.nearestLanePoint(W,q.x,q.z,{noHwy:1}),yaw=p.yaw;S.mode="walk";S.walk=R.newWalker(p.x,p.z,yaw);S.C._x=null;S.folk=0;S.PD.list.length=0;return{x:p.x,z:p.z,yaw,fx:Math.sin(yaw),fz:Math.cos(yaw)};}
const stars=(C,lv)=>{C.heat=lv-0.01;K.addHeat(C,"punch");};
const src=fs.readFileSync(__dirname+"/../own/rw_chase2.js","utf8"),simSrc=fs.readFileSync(__dirname+"/../own/rw_crime_sim.js","utf8");

{// ---------- the switch, the files, the words ----------
 ok(V.on.chase2===1&&V.on.police===1&&V.on.crime===1,"chase2 is on, and what it needs",V.on);const F=V.files,i=k=>F.indexOf(k);ok(i("rw_chase2.js")>i("rw_crime.js")&&i("rw_chase2.js")>i("rw_jet_adult.js")&&i("rw_chase2.js")>i("rw_take.js"),"rw_chase2.js is loaded after the files it wraps",F.slice(-6));
 ok(/on\("chase2"\)/.test(src)&&/K\.opt\.chase2=1/.test(src),"the page asks the switch and turns the rules on");ok(/You got away/.test(src)&&/Stay hidden/.test(src),"the words on the screen");
 const said=(src+simSrc).match(/"[^"\n]*"/g).join(" ");ok(!/blood|gore|corpse|kill|dead body|execut/i.test(said),"no gore in anything said on the screen");ok(!/[A-Z][a-z]+ [A-Z][a-z]+ (Street|Road|Ave)\b/.test(src),"no real-looking addresses");
 ok(K.GAP.length===6&&K.GAP[1]>K.GAP[5]&&K.GAP[5]>=8,"the gap between waves is longer at few stars and never under 8 s",K.GAP);ok(K.SEARCH2.every((v,i)=>i===0||v<=K.SEARCH[i]),"out of sight they give up no later than before",K.SEARCH2);
 ok(K.HELI.from===4&&K.HELI.stay>30&&K.HELI.away>20,"the helicopter: from four stars, and it has to go and refuel",K.HELI);}
{// ---------- the old rules are still there when the switch is off ----------
 K.opt.chase2=0;const S=T.fresh(21),C=S.C;stars(C,3);ok(K.search(C)===K.SEARCH[3],"switch off: the old search time");ok(!K.swap(C)&&!K.paint(C),"switch off: no swap, no repaint way out");K.opt.chase2=1;ok(K.search(C)===K.SEARCH2[3],"switch on: the new one");}
{// ---------- officers go down and stay down; no spawning in view ----------
 const S=T.fresh(22),C=S.C,r=road(S,8);const c=mkCar(C,r.x+r.fx*20,r.z+r.fz*20,r.yaw,{st:"park",crew:0}),a=mkCop(C,r.x+r.fx*8,r.z+r.fz*8,r.yaw+Math.PI,c);stars(C,3);C.pol="chase";
 K.hurt(C,a,200,"gun",r.x,r.z,null);ok(a.hp===0&&a.down>1e8&&a.v===0,"an officer who is hit hard goes down",[a.hp,a.down]);run(S,30);ok(a.hp===0&&(a.down>1e8||!C.A.includes(a)),"and stays down for the fight",[a.hp,a.down,C.A.includes(a)]);ok(a.lie===1||!C.A.includes(a),"lying, not standing",a.lie);
 // every car that comes: far away and out of sight
 const S2=T.fresh(23),C2=S2.C;road(S2,12);stars(C2,5);let seen=new Set(C2.cars.map(c=>c.id)),near=0,inView=0,born=0;for(let i=0;i<60/dt;i++){T.tick(S2,T.careful(S2));const me=S2.walk;for(const c of C2.cars)if(!seen.has(c.id)){seen.add(c.id);born++;const d=h(c.x-me.x,c.z-me.z);if(d<94)near++;if(d<150&&K.sees(S2.W,me.x,me.z,c.x,c.z))inView++;}if(C2.over)break;}
 ok(born>=3,"cars do come at five stars",born);ok(near===0&&inView===0,"never next to him, never where he can see it",[near,inView]);}
{// ---------- waves: a gap once the wave is out ----------
 const S=T.fresh(24),C=S.C;road(S,20);stars(C,3);C.pol="chase";let waves=0,gapAt=-1,gapLen=0,maxCars=0;for(let i=0;i<120/dt;i++){T.tick(S,idle);C.p.hp=100;C.bustT=0;C.cuff=0;C.hideT=0;const live=C.cars.filter(c=>!c.dead&&c.st!=="block").length;maxCars=Math.max(maxCars,live);
  if(C.wave>=K.OFFICERS&&0){}if(C.wave===3&&!C.gapOn){for(const c of C.cars)if(!c.dead){c.dead=1;c.st="dead";c.v=0;c.bt=C.t;}for(const a of C.A)if(a.role==="cop"){a.hp=0;a.down=1e9;a.downAt=C.t;}}
  if(C.gapOn){if(gapAt<0){gapAt=i*dt;waves++;}gapLen+=dt;}else if(gapAt>=0&&waves===1&&C.wave>0){waves=2;break;}}
 ok(maxCars<=3,"three stars: never more than three cars at once",maxCars);ok(gapAt>0,"when the wave is down there is a gap",gapAt);ok(gapLen>=K.GAP[3]-0.5&&gapLen<=K.GAP[3]+1,"the gap is as long as the table says",[gapLen,K.GAP[3]]);ok(waves===2,"then the next wave comes",[waves,C.wave]);ok(C.stats.waves>=1,"waves are counted",C.stats.waves);}
{// ---------- a police car can be shot to a stop: tyres or the engine ----------
 const S=T.fresh(25),C=S.C,r=road(S,30);K.give(C,"rifle");C.p.res.rifle=300;const c=mkCar(C,r.x+r.fx*14,r.z+r.fz*14,r.yaw,{st:"park",crew:0});stars(C,3);C.pol="chase";C.grace=1e9;let t=0,tyre=0;
 while(t<40&&!c.flat&&!c.dead){C.inp={aim:1,fire:1,touch:1,yaw:Math.atan2(c.x-S.walk.x,c.z-S.walk.z)};T.tick(S,idle);t+=dt;C.cars.forEach(q=>{if(q!==c){q.gone=1;}});for(const e of S.log.splice(0))if(e[1]==="tyre")tyre++;}
 ok(c.flat||c.dead,"it stops: two flat tyres or no engine",[c.tyres,c.hp,t]);ok(tyre===(c.tyres||0),"each tyre is told",[tyre,c.tyres]);ok(C.stats.tyres===(c.tyres||0),"and counted");
 if(c.flat){C.cars.length=0;C.cars.push(c);c.crew=2;c.st="go";run(S,8,()=>{C.p.hp=100;C.bustT=0;return idle;});ok(Math.abs(c.v)<=4.2&&C.A.some(a=>a.role==="cop"),"flat: it crawls and the crew gets out",[c.v,c.st,C.A.filter(a=>a.role==="cop").length]);}}
{// ---------- shooting from the car: the thumb holds the button, the nearest officer or police car is the target, nobody else ----------
 const S=T.fresh(26),C=S.C;S.mode="drive";const q=R.pathAt(S.W.edges[16].path,40),p=R.nearestLanePoint(S.W,q.x,q.z,{noHwy:1});Object.assign(S.car,{x:p.x,z:p.z,yaw:p.yaw,v:0});K.give(C,"pistol");C.p.res.pistol=200;stars(C,2);C.pol="chase";C.grace=1e9;
 const c=mkCar(C,p.x+Math.sin(p.yaw)*25+Math.cos(p.yaw)*4,p.z+Math.cos(p.yaw)*25-Math.sin(p.yaw)*4,p.yaw,{st:"park",crew:0});const civ={id:5555,role:"civ",m:0,x:p.x+Math.sin(p.yaw)*12,z:p.z+Math.cos(p.yaw)*12,yaw:0,hp:60,max:60,st:"hide",t:0,v:0,trait:"run",lie:0,down:0,off:0,src:{x:0,z:0},spot:[p.x,p.z],link:null};C.A.push(civ);
 const sh0=C.stats.shots;for(let i=0;i<3/dt;i++){C.inp={fire:1,touch:1,yaw:p.yaw};T.tick(S,brake);C.cars.forEach(x=>{if(x!==c)x.gone=1;});}
 ok(C.stats.shots>sh0+3,"he fires from the car",C.stats.shots-sh0);ok(C.p.tgt===c,"at the police car",C.p.tgt&&C.p.tgt.id);ok(civ.hp===60,"the passer-by in front is not hit",civ.hp);ok((c.tyres||0)>0||c.hp<220,"and the car takes it",[c.tyres,c.hp]);
 C.inp={fire:0};run(S,1,()=>brake);C.cars.length=0;C.inp={fire:1,touch:1,yaw:p.yaw};const sh1=C.stats.shots;run(S,1,()=>brake);ok(C.stats.shots===sh1,"nothing to shoot at: no shot",C.stats.shots-sh1);
 K.opt.chase2=0;C.cars.push(c);C.inp={fire:1,touch:1,yaw:p.yaw};const sh2=C.stats.shots;run(S,1,()=>brake);ok(C.stats.shots===sh2,"switch off: no shooting from the car");K.opt.chase2=1;}
{// ---------- on foot he is not run down; the car stops short and the crew gets out ----------
 const S=T.fresh(27),C=S.C,r=road(S,40);stars(C,2);C.pol="chase";C.last={x:r.x,z:r.z};const c=mkCar(C,r.x-r.fx*45,r.z-r.fz*45,r.yaw);c.v=14;let minHp=100,maxVnear=0;for(let i=0;i<14/dt;i++){T.tick(S,idle);C.cars.forEach(x=>{if(x!==c)x.gone=1;});minHp=Math.min(minHp,C.p.hp);const d=h(c.x-S.walk.x,c.z-S.walk.z);if(d<12)maxVnear=Math.max(maxVnear,Math.abs(c.v));if(C.over)break;}
 ok(minHp>=95,"standing in the road he is not knocked down by the police car",minHp);ok(maxVnear<9,"near him it is slow",maxVnear);ok(C.A.some(a=>a.role==="cop")||C.over,"the crew gets out to arrest him",[C.A.filter(a=>a.role==="cop").length,C.over&&C.over.why]);}
{// ---------- in the air: nobody reaches him, and the search does not run ----------
 for(const air of[1,0]){const S=T.fresh(28),C=S.C,r=road(S,44);stars(C,2);C.pol="chase";const c=mkCar(C,r.x+r.fx*30,r.z+r.fz*30,r.yaw,{st:"park",crew:0});mkCop(C,r.x+0.6,r.z,r.yaw,c);mkCop(C,r.x-0.6,r.z,r.yaw,c);
  const X0=T.tick;let t=0;while(t<6&&!C.over){const W=S.W;W.ev=W.ev||[];R.walkerStep(W,S.walk,idle,dt,{cars:[]});K.step(C,{mode:"walk",walk:S.walk,car:S.car,TR:S.TR,PD:S.PD,air},dt);t+=dt;}
  if(air)ok(!C.over&&C.bustT===0&&C.p.hp===100,"in the air with officers under him: no arrest, no shot",[C.over&&C.over.why,C.bustT,C.p.hp]);else ok(C.over&&C.over.why==="bust","on the ground with officers next to him: arrested",C.over&&C.over.why);}
 const S=T.fresh(29),C=S.C;road(S,44);stars(C,2);C.pol="search";C.last={x:S.walk.x,z:S.walk.z};C.cars.length=0;for(let i=0;i<4/dt;i++)K.step(C,{mode:"walk",walk:S.walk,car:S.car,TR:S.TR,PD:S.PD,air:1},dt);ok(C.hideT===0&&C.level===2,"flying: they do not give up while he is up",[C.hideT,C.level]);
 for(let i=0;i<4/dt;i++)K.step(C,{mode:"walk",walk:S.walk,car:S.car,TR:S.TR,PD:S.PD},dt);ok(C.hideT>2,"down again: the clock runs",C.hideT);}
{// ---------- the helicopter: from four stars, a light that loses him under a roof ----------
 const S=T.fresh(30),C=S.C,r=road(S,50);stars(C,3);C.pol="search";C.last={x:r.x,z:r.z};run(S,3,()=>{C.cars.length=0;return idle;});ok(!C.heli,"three stars: no helicopter");stars(C,4);let t=0;while(t<40&&!C.heli){K.step(C,{mode:"walk",walk:S.walk,car:S.car,TR:S.TR,PD:S.PD},dt);C.cars.length=0;C.A=C.A.filter(a=>a.role!=="cop");t+=dt;}
 ok(!!C.heli,"four stars: it comes",t);const hl=C.heli;ok(h(hl.x-r.x,hl.z-r.z)>150,"from far away",h(hl.x-r.x,hl.z-r.z));hl.x=r.x;hl.z=r.z;K.step(C,{mode:"walk",walk:S.walk,car:S.car,TR:S.TR,PD:S.PD},dt);ok(hl.has&&C.pol==="chase","over him in the open: it has him and the police know",[hl.has,C.pol]);
 t=0;while(t<8&&hl.has){K.step(C,{mode:"walk",walk:S.walk,car:S.car,TR:S.TR,PD:S.PD,cover:1},dt);C.cars.length=0;C.A=C.A.filter(a=>a.role!=="cop");t+=dt;}ok(!hl.has&&C.pol==="search"&&t>K.HELI.lose&&t<K.HELI.lose+1,"under a roof it loses him in a few seconds",[hl.has,C.pol,t]);
 ok(K.heliAt(C)===hl,"the page can draw it");t=0;while(t<120&&K.heliAt(C)){K.step(C,{mode:"walk",walk:S.walk,car:S.car,TR:S.TR,PD:S.PD,cover:1},dt);C.cars.length=0;C.A=C.A.filter(a=>a.role!=="cop");C.hideT=0;t+=dt;}ok(t<K.HELI.stay+2,"it goes to refuel",t);}
{// ---------- ways out: another car, a new colour, his own house ----------
 const S=T.fresh(31),C=S.C;road(S,60);stars(C,3);C.pol="chase";ok(!K.swap(C)&&!K.paint(C),"while they see him, neither helps");C.pol="search";C.hideT=1;ok(K.swap(C)&&C.hideT>K.SEARCH2[3]*0.5,"out of sight, another car gets him half way",C.hideT);
 C.loot=700;const w0=C.wallet.c;ok(K.paint(C)&&C.level===0&&C.wallet.c===w0+700&&C.stats.best===3,"out of sight, a new colour ends it, the takings are his, the best escape is kept",[C.level,C.wallet.c-w0,C.stats.best]);ok(S.C.ev.some(e=>e.k==="clear"&&e.lv===3&&e.best===3),"the page is told with the stars he had",C.ev.filter(e=>e.k==="clear"));
 const S2=T.fresh(32),C2=S2.C,r=road(S2,60);stars(C2,2);C2.pol="search";C2.last={x:r.x,z:r.z};const c=mkCar(C2,r.x+r.fx*20,r.z+r.fz*20,r.yaw+Math.PI,{st:"park",crew:0});for(let i=0;i<3/dt;i++)K.step(C2,{mode:"walk",walk:S2.walk,car:S2.car,TR:S2.TR,PD:S2.PD,home:1},dt);
 ok(C2.pol==="search"&&C2.hideT>4,"at home, with a police car on the street, nobody sees him and the clock runs quicker",[C2.pol,C2.hideT]);for(let i=0;i<3/dt;i++)K.step(C2,{mode:"walk",walk:S2.walk,car:S2.car,TR:S2.TR,PD:S2.PD},dt);ok(C2.pol==="chase","outside his gate the same car sees him",C2.pol);}
{// ---------- scrapes in a chase: not a star every second ----------
 const S=T.fresh(33),C=S.C;stars(C,1);C.pol="chase";const x={mode:"drive",car:S.car};const h0=C.heat;for(let i=0;i<6;i++)K.city(C,{k:"traffic",lv:1,x:0,z:0},x);ok(C.heat-h0<=0.45,"six scrapes in a moment count once",[C.heat,h0]);C.t+=9;K.city(C,{k:"traffic",lv:1,x:0,z:0},x);ok(C.heat-h0>0.45,"a later one counts again",C.heat-h0);}
{// ---------- the save: the same shape, one more number; an older build reads past it, a broken one is checked ----------
 const S=T.fresh(34),C=S.C;C.stats.best=4;const d=K.dump(C);ok(Object.keys(d).sort().join()==="cool,hp,job,loot,lv,mag,own,res,st,v,w","no new top-level field: an older build opens it",Object.keys(d));ok(d.st.best===4&&Object.values(d.st).every(v=>typeof v==="number"),"best escape is a plain number in st",d.st);
 ok(K.make(S.W,{save:J(d)}).stats.best===4,"it comes back");ok(K.make(S.W,{save:Object.assign(J(d),{st:{busts:1}})}).stats.best===0,"an old save without it: zero");ok(K.make(S.W,{save:Object.assign(J(d),{st:{best:"x"}})}).stats.best===0&&K.make(S.W,{save:Object.assign(J(d),{st:{best:99}})}).stats.best===99,"a wrong value is dropped",0);}

/* ---------- the chases: a careful player, by car and on foot. Targets: about 9 of 10 at one star, 7 of 10 at three, 4 of 10 at five ---------- */
const N=+process.argv[2]||30,t0=Date.now(),out={};let stuck=0,nan=0;
function one(i,lv,foot){const S=T.fresh(500+i+lv*1000+(foot?7000:0)),C=S.C,q=R.pathAt(S.W.edges[(i*37+lv*11)%S.W.edges.length].path,20),p=R.nearestLanePoint(S.W,q.x,q.z,{noHwy:1});Object.assign(S.car,{x:p.x,z:p.z,yaw:p.yaw});for(let k=0;k<60;k++)T.tick(S,brake);if(foot)T.out(S);
 stars(C,lv);const w0=C.wallet.c;C.loot=300;let end="",t=0;while(t<900){T.tick(S,S.mode==="drive"?T.flee(S,{hot:1}):T.careful(S));t+=dt;if(!isFinite(C.p.hp+S.car.x+C.cars.reduce((a,c)=>a+c.x+c.z,0)))nan++;if(C.over){end=C.over.why;break;}if(!C.level){end="free";break;}}
 if(!end)stuck++;ok(end==="free"?C.wallet.c===w0+300:end?C.wallet.c===w0-C.over.cost&&C.loot===0:false,"chase "+lv+(foot?"f":"c")+i+" ends properly and the money is right",[end,w0,C.wallet.c]);if(C.over)K.wake(C);return end;}
for(const lv of[1,3,5]){const s={free:0,bust:0,down:0,n:0};for(const foot of[0,1])for(let i=0;i<N;i++){const e=one(i,lv,foot);if(e)s[e]++;s.n++;}out[lv]=s;}
const f=lv=>out[lv].free/out[lv].n;ok(!stuck,"no chase goes on for ever",stuck);ok(!nan,"no broken numbers",nan);
ok(f(1)>=0.75&&f(1)<1,"one star: about nine in ten get away, not all",out[1]);ok(f(3)>=0.5&&f(3)<=0.9,"three stars: about seven in ten",out[3]);ok(f(5)>=0.2&&f(5)<=0.65,"five stars: about four in ten",out[5]);ok(f(1)>f(3)&&f(3)>f(5),"more stars, harder",[f(1),f(3),f(5)]);
console.log(N*2+" chases a level: "+[1,3,5].map(lv=>lv+" stars "+Math.round(f(lv)*100)+"% away "+JSON.stringify(out[lv])).join(" | ")+", "+((Date.now()-t0)/1000).toFixed(0)+" s to run");
console.log(bad?bad+" FAILED of "+n:"ALL OK "+n);process.exit(bad?1:0);
