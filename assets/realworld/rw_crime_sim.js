/* rw_crime_sim.js - Adult Real World only (job 1224-2328): the rules of guns, fights, robberies and police. No drawing here (rw_crime.js does that), so
   tools/test_crime.js runs this exact code in Node: 100 chases, money, saves.
   Limits that are part of the rules, not of the look: every character is an adult; people go down, there is no gore; near a clinic nothing can be drawn or started. */
(function(G){"use strict";
const node=typeof module!=="undefined",R=node&&!G.RWS?require("./rw_sim.js"):G.RWS,Q=()=>G.RWQ||(node?require("./rw_quest_sim.js"):null);
const hyp=Math.hypot,TAU=Math.PI*2,clamp=(v,a,b)=>v<a?a:v>b?b:v,wrap=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI;};
const K={v:1,opt:{chase2:0}};   // opt.chase2: the police rules of job 1230 (rw_crime.js sets it from the switch; tests set it by hand)

/* ================= numbers ================= */
const WPN=K.WPN={
 fist:{id:"fist",dmg:22,range:1.55,cool:0.42},
 pistol:{id:"pistol",dmg:34,range:55,cool:0.26,mag:12,rel:1.25,spread:0.018,pack:36,start:36},
 shotgun:{id:"shotgun",dmg:13,pel:8,range:24,cool:0.85,mag:6,rel:2.1,spread:0.075,pack:18,start:18},
 rifle:{id:"rifle",dmg:27,range:85,cool:0.12,auto:1,mag:30,rel:1.9,spread:0.026,pack:90,start:90}};
const ORDER=K.ORDER=["fist","pistol","shotgun","rifle"];
const MAXRES={pistol:240,shotgun:96,rifle:360};
const CARS=[0,1,2,3,4,5];                         // police cars after you, by stars
const SEARCH=[0,14,20,27,34,42];                  // seconds out of sight until they give up
K.SEARCH=SEARCH;
K.OFFICERS=[0,2,4,5,7,8];                          // officers on foot at the same time
/* chase2 (job 1230, K.opt.chase2): the police come in waves. A wave is as many cars as he has stars; when every car of it is out and no officer is
   standing, there is a gap before the next one. Cars are slower than him at few stars, and a helicopter light hunts him from four. */
const C2=()=>!!K.opt.chase2,GAP=K.GAP=[0,22,18,14,11,9],SPEED2=[0,0.75,0.85,0.95,1.0,1.03],ADD2=[0,2,3,3,4,4],FLOOR2=[0,10,11,12,13,13],BOX2=[0,22,18,15,14,14],TIRED=[0,24,28,32,36,40],SEARCH2=[0,12,16,22,28,32],CARS2=K.CARS2=[0,1,2,3,3,4],HELI={from:4,v:34,see:20,lose:3.5,stay:75,away:50};K.HELI=HELI;K.SEARCH2=SEARCH2;
K.search=C=>(C2()?SEARCH2:SEARCH)[C.level];   // seconds out of sight until they give up, under the rules that are on
const FINE={part:0.1,min:200,max:2500},BILL={part:0.05,min:100,max:600};
const CREW=K.CREW={quick:{id:"quick",fee:2500,drill:16,cut:0.3},cheap:{id:"cheap",fee:900,drill:30,cut:0.2}};
const VAULT={bags:5,each:[4200,6200]};
const COOL={shop:480,bank:1500};                  // seconds of play before the same place has money again

/* ================= places ================= */
/* e = street piece, s = metres along it, sd = side. Behind the pavement, on empty plazas. */
const PLACES=K.PLACES=[
 {id:"bank",kind:"bank",e:12,s:67,sd:1,w:20,d:17,h:6.2},
 {id:"arms",kind:"arms",e:13,s:107,sd:-1,w:12,d:10,h:4},
 {id:"shop1",kind:"shop",e:9,s:94,sd:-1,w:10,d:9,h:3.8},
 {id:"shop2",kind:"shop",e:54,s:107,sd:1,w:10,d:9,h:3.8},
 {id:"shop3",kind:"shop",e:119,s:68,sd:-1,w:10,d:9,h:3.8},
 {id:"shop4",kind:"shop",e:66,s:97.4,sd:1,w:10,d:9,h:3.8},
 {id:"station",kind:"station",e:139,s:67,sd:-1,w:20,d:14,h:7.5}];
/* rooms as boxes: [u0,u1,v0,v1,y0,y1, solid, material, colour]. u = to the right along the front, v = into the building, front at v 0. solid: "cr" wall, "low" counter you see over, "glass", 0 nothing */
const T=0.2;
K.room=function(p){const o=[],a=p.w/2,d=p.d,h=p.h,b=(...q)=>o.push(q);
 if(p.kind==="station"){b(-a,a,0.6,d,0,h,"cr","ext","#7d8794");return o;}
 const g=p.kind==="bank"?1.5:1.1,wall=p.kind==="bank"?"#cfc7b6":p.kind==="arms"?"#4a4d50":["#b9705a","#7f8f86","#c2a06a","#5d7f93"][+p.id.slice(-1)-1||0],inn=p.kind==="arms"?"#8a7a64":p.kind==="bank"?"#d9d2c3":"#e4e0d6";
 // outside walls (two skins: brick outside, paint inside), front glass left and right of an open doorway
 for(const[u0,u1,v0,v1]of[[-a,-a+T,0,d],[a-T,a,0,d],[-a+T,a-T,d-T,d]])b(u0,u1,v0,v1,0,h,"cr","ext",wall);
 b(-a+T,-g,0,0.12,0,0.5,"glass","ext",wall);b(g,a-T,0,0.12,0,0.5,0,"ext",wall);o[o.length-1][6]="glass";
 b(-a+T,a-T,0,T,2.75,h,0,"ext",wall);b(-a,a,0,d,h-0.22,h,0,"roof","#6b6a66");
 b(-a+T,-g,0.03,0.09,0.5,2.75,0,"glass","#9fc0cc");b(g,a-T,0.03,0.09,0.5,2.75,0,"glass","#9fc0cc");
 for(const u of[-g-0.08,g])b(u,u+0.08,-0.02,0.16,0,2.75,0,"metal","#24272c");for(let u=-a+T;u<a-T-1;u+=(a-g-T)/2)if(Math.abs(u)>g+0.4)b(u,u+0.06,0,0.12,0.5,2.75,0,"metal","#24272c");
 b(-a+T,a-T,T,d-T,h-0.30,h-0.24,0,"ceil","#e9e6de");b(-a+T,a-T,0.02,d-T,0.05,0.09,0,p.kind==="arms"?"wood":p.kind==="bank"?"stone":"tile",p.kind==="arms"?"#6f5139":p.kind==="bank"?"#cbbfa8":"#c9c6bf");
 b(-a+T,-a+T+0.02,T,d-T,0.09,h-0.3,0,"in",inn);b(a-T-0.02,a-T,T,d-T,0.09,h-0.3,0,"in",inn);b(-a+T,a-T,d-T-0.02,d-T,0.09,h-0.3,0,"in",inn);
 const lamp=(u,v,w,l)=>b(u-w/2,u+w/2,v-l/2,v+l/2,h-0.34,h-0.30,0,"lamp","#fff3dc");
 if(p.kind==="shop"){p.till=[2.9,5.7];p.staff=[[2.9,7.1]];p.stand=[2.9,4.5];
  b(1.5,4.4,5.4,6.05,0.09,1.08,"low","wood","#8a6748");b(1.45,4.45,5.35,6.1,1.08,1.13,0,"stone","#2e3135");b(2.6,3.05,5.5,5.85,1.13,1.42,0,"metal","#2a2d33");b(2.64,3.01,5.48,5.5,1.2,1.38,0,"lampc","#7fd3a4");
  for(const[u,v0,v1]of[[-3.0,2.2,6.8],[-0.7,3.1,6.8]]){b(u-0.32,u+0.32,v0,v1,0.09,0.25,"low","metal","#54585e");b(u-0.03,u+0.03,v0,v1,0.25,1.75,0,"metal","#c9ccd0");for(const y of[0.25,0.75,1.25])b(u-0.32,u+0.32,v0,v1,y,y+0.03,0,"metal","#d9dbde");}
  b(-4.75,-0.4,8.15,8.75,0.09,2.35,"low","metal","#30343a");b(-4.65,-0.5,8.13,8.15,0.35,2.2,0,"lampc","#bfe3ee");b(1.6,4.7,8.45,8.78,0.09,2.2,"low","wood","#7a5b40");
  lamp(-2,3,3.4,0.3);lamp(-2,6.4,3.4,0.3);lamp(2.8,4.6,2.4,0.3);}
 if(p.kind==="arms"){p.till=[0,6.6];p.staff=[[0,8.2]];p.stand=[0,5.3];
  b(-5.2,3.9,6.2,6.95,0.09,0.98,"low","wood","#4f3a29");b(-5.2,3.9,6.18,6.97,0.98,1.02,0,"stone","#22252a");b(-5.75,-5.2,2.2,6.2,0.09,0.98,"low","wood","#4f3a29");
  b(-5.4,5.4,9.62,9.78,1.15,2.85,0,"in","#b9ad97");b(4.2,5.6,1.2,2.4,0.09,0.7,"low","wood","#5d6144");b(4.3,5.3,1.4,2.3,0.7,1.2,0,"wood","#6b6f4e");
  lamp(-2.6,4,2.6,0.25);lamp(2.6,4,2.6,0.25);lamp(-2.6,8.6,3.2,0.25);lamp(2.6,8.6,3.2,0.25);}
 if(p.kind==="bank"){p.till=[-3,9.3];p.staff=[[-5.4,10.6],[-0.8,10.6]];p.stand=[-3,8];p.guards=[[-8.2,3.2],[2.6,7.4]];p.vault=[6.6,10.3];p.cash=[6.6,14.4];p.marks=[[-7.2,4.6],[6.6,9.9],[0,-3.4]];
  for(const u of[-8.8,-4.6,4.6,8.8])b(u-0.38,u+0.38,-1.1,-0.35,0,h-0.4,"cr","ext","#e2dac9");b(-a,a,-1.3,0,h-0.6,h,0,"ext","#e2dac9");
  b(-8.8,3.0,9.0,9.7,0.09,1.1,"low","wood","#5b3f2a");b(-8.85,3.05,8.95,9.75,1.1,1.15,0,"stone","#e7e1d3");for(let u=-8.4;u<3;u+=1.9)b(u,u+1.5,9.3,9.34,1.15,2.1,0,"glass","#9fc0cc");
  // the vault: a room in the back corner; its door is a thing of its own (removed when it is open)
  b(-9.8,5.5,11.6,11.9,0.09,h-0.3,"cr","in","#c4bba8");b(7.7,9.8,11.6,11.9,0.09,h-0.3,"cr","in","#c4bba8");b(5.5,7.7,11.6,11.9,2.6,h-0.3,0,"in","#c4bba8");b(3.6,3.9,11.9,16.8,0.09,h-0.3,"cr","in","#a9adb0");
  for(const[u0,u1,v0,v1]of[[4.0,4.6,12.4,16.6],[9.1,9.7,12.4,16.6]]){b(u0,u1,v0,v1,0.09,2.2,"low","metal","#6b7076");}b(5.6,7.6,14.9,15.9,0.09,0.95,"low","metal","#4c5157");
  for(const[u,v]of[[-6,4.6],[-6,6.9],[0.4,4.6],[0.4,6.9]])b(u-0.09,u+0.09,v-0.09,v+0.09,0.09,1.0,"low","metal","#b98a2c");for(const v of[4.6,6.9])b(-5.9,0.3,v-0.03,v+0.03,0.88,0.95,0,"cloth","#6d1f2a");
  b(6.2,8.9,3.0,3.9,0.09,0.5,"low","cloth","#3b4e63");b(6.2,8.9,3.8,3.95,0.5,1.0,0,"cloth","#3b4e63");
  lamp(-5,3.5,4,0.5);lamp(1,3.5,4,0.5);lamp(-5,7.2,4,0.5);lamp(1,7.2,4,0.5);lamp(6.8,6,2.2,0.5);lamp(6.7,14,1.6,0.4);}
 return o;};
/* world place: where the front door is, which way is in */
K.site=function(W,p){const E=W.edges[p.e],q=R.pathAt(E.path,p.s),nx=-q.dz*p.sd,nz=q.dx*p.sd,o=E.hw+E.sw+(p.kind==="bank"?1.4:0.15),P=Object.assign({},p,{E:p.e,ox:q.x+nx*o,oz:q.z+nz*o,nx,nz,yaw:Math.atan2(nx,nz)});P.tx=nz;P.tz=-nx;
 P.at=(u,v)=>[P.ox+P.tx*u+P.nx*v,P.oz+P.tz*u+P.nz*v];P.uv=(x,z)=>{const dx=x-P.ox,dz=z-P.oz;return[dx*P.tx+dz*P.tz,dx*P.nx+dz*P.nz];};P.inside=(x,z)=>{const[u,v]=P.uv(x,z);return Math.abs(u)<P.w/2&&v>-0.1&&v<P.d;};P.road=[q.x+nx*(E.hw-1.9),q.z+nz*(E.hw-1.9)];P.name=E.name;return P;};
/* called while the city is made (RWS.LOTS): walls you bump into, the front kept clear of trees and lamps */
K.plots=function(W){W.cr=[];for(const p0 of PLACES){const p=K.site(W,p0),inP=(x,z,m)=>{const[u,v]=p.uv(x,z);return Math.abs(u)<p.w/2+1+m&&v>-0.4-m-(p.kind==="bank"?1.4:0)&&v<p.d+1+m;},mouth=(x,z,m)=>{const[u,v]=p.uv(x,z);return Math.abs(u)<2.4+m&&v>-9&&v<1;},keep=(x,z,m)=>inP(x,z,m)||mouth(x,z,m);
  for(const o of W.statics.slice())if(o.t===1&&(o.tag==="tree"||o.tag==="pole"||o.tag==="prop")&&keep(o.x,o.z,0.3)&&!W.sigHeads.some(h=>h.px===o.x&&h.pz===o.z))R.rmStatic(W,o);
  W.furn=W.furn.filter(f=>f.far||!keep(f.x,f.z,0.3));W.reserve.push(inP);p.boxes=K.room(p);
  for(const q of p.boxes)if(q[6]){const c=p.at((q[0]+q[1])/2,(q[2]+q[3])/2);W.addBox(c[0],c[1],Math.max(0.06,(q[1]-q[0])/2),Math.max(0.06,(q[3]-q[2])/2),p.yaw,"cr_"+q[6]);}
  if(p.kind==="bank"){p.door=null;K.vault(W,p,false);}W.cr.push(p);}};
/* the vault door: shut = solid */
K.vault=function(W,p,open){if(open){if(p.door){R.rmStatic(W,p.door);p.door=null;}}else if(!p.door){const c=p.at(6.6,11.75);p.door=W.addBox(c[0],c[1],1.1,0.2,p.yaw,"cr_cr");}};

/* ================= seeing and hitting: a straight line against the walls ================= */
let QS=5e8;const SEE=t=>t==="bld"||t==="lm"||t==="b"||t==="cr_cr"||t==="wall",ANY=()=>true;
/* can he see an officer or a police car right now? (then the screen does not say "Out of sight") */
K.inView=(C,W,me)=>C.cars.some(c=>hyp(c.x-me.x,c.z-me.z)<80&&sees(W,c.x,c.z,me.x,me.z))||C.A.some(a=>a.role==="cop"&&a.hp>0&&hyp(a.x-me.x,a.z-me.z)<80&&sees(W,a.x,a.z,me.x,me.z));
const line=K.line=function(W,ax,az,bx,bz,r,f){const dx=bx-ax,dz=bz-az,L=hyp(dx,dz);if(L<0.01)return 1;const n=Math.ceil(L/60);let best=1;
 for(let i=0;i<n&&best===1;i++){const x0=ax+dx*i/n,z0=az+dz*i/n,x1=ax+dx*(i+1)/n,z1=az+dz*(i+1)/n;for(const o of W.sh.query(Math.min(x0,x1)-r,Math.min(z0,z1)-r,Math.max(x0,x1)+r,Math.max(z0,z1)+r,[],++QS)){if(!f(o.tag))continue;
   if(o.t===1){const t=clamp(((o.x-ax)*dx+(o.z-az)*dz)/(L*L),0,1),d=hyp(ax+dx*t-o.x,az+dz*t-o.z);if(d<o.r+r)best=Math.min(best,Math.max(0,t-Math.sqrt((o.r+r)*(o.r+r)-d*d)/L));continue;}
   const lx=(ax-o.cx)*o.c-(az-o.cz)*o.s,lz=(ax-o.cx)*o.s+(az-o.cz)*o.c,vx=dx*o.c-dz*o.s,vz=dx*o.s+dz*o.c,hx=o.hx+r,hz=o.hz+r;let t0=0,t1=1,hit=true;
   for(const[p,v,h]of[[lx,vx,hx],[lz,vz,hz]]){if(Math.abs(v)<1e-9){if(Math.abs(p)>h){hit=false;break;}}else{let a=(-h-p)/v,b=(h-p)/v;if(a>b){const q=a;a=b;b=q;}t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1){hit=false;break;}}}
   if(hit&&t0<best)best=t0;}}
 return best;};
const sees=K.sees=(W,ax,az,bx,bz)=>line(W,ax,az,bx,bz,0,SEE)>=1,free=(W,ax,az,bx,bz,r)=>line(W,ax,az,bx,bz,r,ANY)>=1;

/* ================= the state ================= */
K.make=function(W,o){o=o||{};const C={W,r:R.rng(o.seed||7),t:0,A:[],cars:[],ev:[],id:900000,heat:0,level:0,pol:"none",seenT:0,hideT:0,last:null,pend:[],loot:0,rob:null,trail:[],bustT:0,over:null,wallet:o.wallet||{c:0},
  p:{hp:100,w:"fist",own:["fist"],mag:{},res:{},cool:0,rel:0,atk:0,combo:0,comboT:0,blk:0,dodge:0,dx:0,dz:0,hurt:-99,fired:-99,aim:0,ay:0,tgt:null,swing:null},inp:{},stats:{shots:0,hits:0,ko:0,busts:0,wake:0,escapes:0,robs:0,jobs:0,spawn:0,back:0,blocks:0,best:0,tyres:0,waves:0},
  cool:{},job:{st:"none",marks:[0,0,0],crew:null,bags:0,t:0},spawnT:0,blockT:14,base:null,tac:0,safe:o.safe||[],wave:0,gapT:0,gapOn:0,heli:null,air:0,cover:0,home:0};
 if(o.save)K.load(C,o.save);return C;};
const emit=(C,e)=>{if(C.ev.length<60)C.ev.push(e);};
/* what is kept on the device. Every field is checked when it is read back. */
K.dump=function(C){const p=C.p,j=C.job;return{v:1,hp:Math.round(p.hp),w:p.w,own:p.own.slice(),mag:Object.assign({},p.mag),res:Object.assign({},p.res),lv:C.level,loot:C.loot,cool:Object.fromEntries(Object.entries(C.cool).map(([k,v])=>[k,Math.max(0,Math.round(v-C.t))]).filter(q=>q[1]>0)),job:{st:j.st==="ready"?"ready":j.st==="none"?"none":"scout",marks:j.marks.slice(),crew:j.st==="ready"?j.crew:null},st:{busts:C.stats.busts,robs:C.stats.robs,jobs:C.stats.jobs,escapes:C.stats.escapes,best:C.stats.best}};};   // best: the most stars he ever got away with (an older build reads past it)
const int=(v,a,b,d)=>typeof v==="number"&&isFinite(v)?clamp(Math.floor(v),a,b):d;
K.load=function(C,s){if(!s||typeof s!=="object"||Array.isArray(s))return C;const p=C.p;p.hp=int(s.hp,1,100,100);p.own=["fist"].concat(ORDER.filter(k=>k!=="fist"&&Array.isArray(s.own)&&s.own.includes(k)));for(const k of p.own)if(WPN[k].mag){p.mag[k]=int((s.mag||{})[k],0,WPN[k].mag,0);p.res[k]=int((s.res||{})[k],0,MAXRES[k],0);}p.w=p.own.includes(s.w)?s.w:"fist";
 C.loot=int(s.loot,0,200000,0);for(const q of PLACES){const v=int((s.cool||{})[q.id],0,7200,0);if(v)C.cool[q.id]=C.t+v;}const j=s.job||{};C.job.marks=[0,1,2].map(i=>int((j.marks||[])[i],0,1,0));C.job.st=j.st==="ready"&&CREW[j.crew]?"ready":C.job.marks.some(Boolean)||j.st==="scout"?"scout":"none";C.job.crew=C.job.st==="ready"?j.crew:null;
 for(const k in C.stats)if(s.st&&s.st[k])C.stats[k]=int(s.st[k],0,1e6,0);const lv=int(s.lv,0,5,0);if(lv){C.heat=lv+0.01;C.level=lv;C.pol="search";C.hideT=0;C.fresh=1;}else if(C.loot){C.wallet.c+=C.loot;C.loot=0;}return C;};
const safeAt=K.safeAt=(C,x,z)=>C.safe.some(s=>hyp(x-s[0],z-s[1])<s[2]);

/* ================= crime and stars ================= */
/* [the least number of stars it is worth, what it adds on top, the most it can ever lead to]. Bad driving alone never brings the tactical team. */
const CRIME=K.CRIME={punch:[1,0.2],ko:[1.4,0.4],fire:[1.3,0.1],shoot:[2.2,0.4],drop:[2.4,0.6],hitrun:[1.5,0.5],cophit:[2.3,0.4],copshot:[3,0.5],copdown:[3.4,0.6],ram:[2,0.2,3.9],rob:[2.3,0.5],bank:[4.2,0.3],crash:[0,0.42,3.9],wreck:[0,0.25,3.9],speed:[0,0.16,2.9],red:[0,0.12,1.9],take:[1,0.3,1.9],takecop:[2.2,0.4,2.9]};
const addHeat=K.addHeat=function(C,k){const c=CRIME[k];if(!c)return;C.heat=Math.max(C.heat,Math.min(c[2]||5.9,Math.max(C.heat+c[1],c[0])));const l=C.heat<1?0:Math.min(5,Math.floor(C.heat));if(l>C.level){const was=C.level;C.level=l;if(!was){C.pol="chase";C.seenT=C.t;C.hideT=0;C.spawnT=Math.max(C.spawnT,3+C.r()*3);C.last=C.me?{x:C.me.x,z:C.me.z}:null;}emit(C,{k:"stars",n:l,was});}};
/* something happened: an officer who sees it reacts at once; otherwise somebody has to phone it in */
const crime=K.crime=function(C,k,x,z){if(C.over)return;const cop=C.A.some(a=>a.role==="cop"&&a.hp>0&&hyp(a.x-x,a.z-z)<60&&sees(C.W,a.x,a.z,x,z))||C.cars.some(c=>!c.dead&&hyp(c.x-x,c.z-z)<70&&sees(C.W,c.x,c.z,x,z));
 if(cop||C.level>0&&CRIME[k][0]>=2){addHeat(C,k);if(cop){C.pol=C.level?"chase":C.pol;C.hideT=0;}return;}
 if(!CRIME[k][0]){if(C.level){addHeat(C,k);return;}C.heat=Math.min(5.9,C.heat+CRIME[k][1]);if(C.heat>=1&&!C.level)addHeat(C,"red");return;}      // driving: it adds up
 const wit=C.A.filter(a=>a.role==="civ"&&a.hp>0&&a.st!=="fight"&&hyp(a.x-x,a.z-z)<45);const w=wit.find(a=>a.st==="call")||wit[Math.floor(C.r()*wit.length)];
 const old=C.pend.find(q=>q.k===k&&q.by===(w&&w.id));if(old)return;if(w){if(w.st!=="call"){w.st="call";w.t=0;w.src={x,z};}C.pend.push({k,by:w.id,t:5.5+C.r()*2});emit(C,{k:"call",x:w.x,z:w.z});}
 else if(k!=="punch"&&k!=="ko"&&(C.near||0)>0)C.pend.push({k,by:0,t:9+C.r()*4});};
function clearHeat(C){C.came=false;C.heat=0;C.level=0;C.pol="none";C.pend.length=0;C.hideT=0;C.bustT=0;C.wave=0;C.gapT=0;C.gapOn=0;if(C.heli)C.heli.off=1;for(const c of C.cars)c.st="leave",c.bt=C.t;for(const a of C.A)if(a.role==="cop")a.st="leave";}
/* chase2: the search is over, he got away */
function escape(C){const L=C.loot;C.stats.escapes++;C.lastLv=C.level;if(C2()&&C.level>C.stats.best)C.stats.best=C.level;if(L){C.wallet.c+=L;C.wallet.t=(C.wallet.t||0)+L;C.loot=0;}const lv=C.level;clearHeat(C);C.dirty=1;if(C.job.st==="run")K.jobDone(C,L);emit(C,{k:"clear",loot:L,lv,best:C.stats.best});}
/* chase2: ways out while they are looking for him and nobody has him in sight right now */
K.swap=function(C){if(!C2()||C.over||C.level<1||C.pol!=="search")return false;C.hideT+=SEARCH[C.level]*0.5;C.last=C.last||(C.me?{x:C.me.x,z:C.me.z}:null);emit(C,{k:"swap"});return true;};       // another car: they look for the old one
K.paint=function(C){if(!C2()||C.over||C.level<1||C.pol!=="search")return false;emit(C,{k:"paint"});escape(C);return true;};                                                                  // a new colour: the search ends

/* ================= people of the city who are drawn into it ================= */
const TRAIT=p=>{const h=Math.abs(Math.sin((p.id||1)*12.9898)*43758.5453)%1;return h<0.17?"fight":h<0.42?"call":h<0.68?"hide":"run";};K.trait=TRAIT;
function take(C,PD,p){const i=PD.list.indexOf(p);if(i<0)return null;if(G.RWF||node)(G.RWF||require("./rw_folk.js")).drop(PD,p);const a=Object.assign(p,{role:"civ",hp:60,max:60,st0:p.st,st:"flee",t:0,v:0,real:0,sit:0,act:"idle",dodge:0,bench:null,mate:0,goal:null,link:null,cross:null,trait:TRAIT(p),cool:0,down:0,lie:0,off:0,src:{x:p.x,z:p.z}});C.A.push(a);return a;}
function giveBack(C,PD,a){const i=C.A.indexOf(a);if(i>=0)C.A.splice(i,1);a.st="walk";a.act="idle";a.lie=0;a.dodge=0;a.hands=0;a.fist=0;a.stuck=0;a.think=20;a.v=0;a.cross=a.link=null;PD.list.push(a);C.stats.back++;}
/* for rw_take_sim.js: somebody who has just got out of his car joins the ones who hurry away; is an officer watching this place; more stars; the crew leaves a police car */
K.join=take;K.heat=addHeat;K.cops=(C,x,z)=>C.A.some(a=>a.role==="cop"&&a.hp>0&&hyp(a.x-x,a.z-z)<60&&sees(C.W,a.x,a.z,x,z))||C.cars.some(c=>!c.dead&&hyp(c.x-x,c.z-z)<70&&sees(C.W,c.x,c.z,x,z));
K.empty=function(C,c,TR){const i=C.cars.indexOf(c);if(i<0)return false;let n=0;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);for(;n<2&&c.crew>0;n++){const m=n?-1.5:1.5;officer(C,c.x+k*m,c.z-s*m,c.yaw,c);c.crew--;}C.cars.splice(i,1);if(TR&&TR.yield===c)TR.yield=null;return n;};
/* noise or a threat at (x,z): everybody within r reacts in his own way */
const scare=K.scare=function(C,PD,x,z,r,hard){let n=0;if(!PD)return;const cap=16;for(const p of PD.list.slice()){if(C.A.filter(a=>a.role==="civ").length>=cap)break;const d=hyp(p.x-x,p.z-z);if(d>r||p.role)continue;if(d>12&&!hard&&!sees(C.W,p.x,p.z,x,z))continue;const a=take(C,PD,p);if(!a)continue;n++;a.src={x,z};a.st=a.trait==="fight"&&!hard&&d<9?"fight":a.trait==="call"?"call":a.trait==="hide"?"hide":"flee";}
 for(const a of C.A)if((a.role==="civ")&&a.hp>0&&hyp(a.x-x,a.z-z)<r){a.src={x,z};a.t=Math.min(a.t,2);if(a.st==="hands"&&hard)a.st="flee";}return n;};
const mk=(C,role,who,x,z,yaw,o)=>{const a=Object.assign({id:++C.id,role,who,x,z,yaw,v:0,real:0,yr:0,hp:60,max:60,st:"idle",t:0,act:"idle",sit:0,size:1,tint:0,dodge:0,cool:0,down:0,lie:0,off:0,ph:0,hands:0},o);C.A.push(a);return a;};

/* ---------- walking: straight if the way is clear, else the clearest direction ---------- */
function go(C,a,x,z,sp,dt,stop){const W=C.W,dx=x-a.x,dz=z-a.z,d=hyp(dx,dz);let v=d<(stop||0.3)?0:sp;if(v>0){a.offT=(a.offT||0)-dt;if(a.offT<=0){a.offT=0.14;const want=Math.atan2(dx,dz);let best=0,bc=1e9;for(const o of[0,0.35,-0.35,0.75,-0.75,1.2,-1.2,1.75,-1.75,2.4,-2.4]){let c=Math.abs(o)+Math.abs(o-a.off)*0.25;const s=Math.sin(want+o),k=Math.cos(want+o);for(const m of[0.6,1.3,2.1])if(m<d+0.4&&R.blockedAt(W,a.x+s*m,a.z+k*m,0.33))c+=3.4-m;if(R.surfaceAt(W,a.x+s*2,a.z+k*2)==="water")c+=6;if(c<bc){bc=c;best=o;}}a.off=best;}
  const y=Math.atan2(dx,dz)+a.off;turn(a,y,dt,7);const e=Math.abs(wrap(y-a.yaw));if(e>1.2)v*=0.3;else if(e>0.4)v=Math.min(v,1.2+d*0.5);}
 a.v+=clamp(v-a.v,-9*dt,6*dt);const x0=a.x,z0=a.z;let nx=a.x+Math.sin(a.yaw)*a.v*dt,nz=a.z+Math.cos(a.yaw)*a.v*dt;const o=R.pushOut(W,nx,nz,0.3);nx+=o.px;nz+=o.pz;if(R.surfaceAt(W,nx,nz)==="water"){nx=x0;nz=z0;a.off+=1.2;}a.x=nx;a.z=nz;a.real=hyp(nx-x0,nz-z0)/Math.max(dt,1e-4);a.stk=a.v>1&&a.real<0.35?(a.stk||0)+dt:Math.max(0,(a.stk||0)-dt*2);return d;}
function turn(a,y,dt,m){const e=wrap(y-a.yaw);a.yaw=wrap(a.yaw+clamp(e,-m*dt,m*dt));return e;}
const stop=(a,dt)=>{a.v=Math.max(0,a.v-9*dt);a.real=a.v;if(a.v>0.05){a.x+=Math.sin(a.yaw)*a.v*dt;a.z+=Math.cos(a.yaw)*a.v*dt;}};
/* to somebody who may be inside a building: straight if possible, else along his own footsteps */
function chaseTo(C,a,t,sp,dt,stopAt){const W=C.W;a.lkT=(a.lkT||0)-dt;if(a.lkT<=0){a.lkT=0.25;a.via=null;if(!free(W,a.x,a.z,t.x,t.z,0.3)){for(let i=C.trail.length-1;i>=0;i--){const q=C.trail[i];if(hyp(q[0]-a.x,q[1]-a.z)<45&&free(W,a.x,a.z,q[0],q[1],0.3)){a.via=q;break;}}}}
 const g=a.via&&hyp(a.via[0]-a.x,a.via[1]-a.z)>0.6?a.via:null;if(g)go(C,a,g[0],g[1],sp,dt,0.2);else go(C,a,t.x,t.z,sp,dt,stopAt);return hyp(t.x-a.x,t.z-a.z);}

/* ================= getting hurt ================= */
/* somebody is hit. kind: "fist" | "gun" | "car" */
const hurt=K.hurt=function(C,a,n,kind,fx,fz,PD){if(a.hp<=0||a.down>0&&kind==="fist")return false;if(!a.role)a=take(C,PD,a)||a;if(!a.role)return false;a.hp-=n;a.hitT=C.t;a.src={x:fx,z:fz};a.hands=0;emit(C,{k:"hit",x:a.x,z:a.z,kind,role:a.role,out:a.hp<=0});
 const cop=a.role==="cop"||a.role==="guard";if(a.hp<=0){a.hp=0;a.down=1e9;a.downAt=C.t;a.v=0;a.act="idle";if(a.role!=="crew")C.stats.ko++;C.pend=C.pend.filter(q=>q.by!==a.id);}
 else if(kind==="car"||kind==="fist"&&n>=30||kind==="gun"&&n>30&&C.r()<0.3){a.down=2.6+C.r()*1.2;a.downAt=C.t;a.v=0;}
 if(a.role==="crew")return true;const k=kind==="fist"?(cop?"cophit":a.hp<=0?"ko":"punch"):kind==="car"?(cop?"cophit":"hitrun"):cop?(a.hp<=0?"copdown":"copshot"):a.hp<=0?"drop":"shoot";
 if(a.role==="civ"&&a.hp>0){a.st=kind==="fist"&&(a.trait==="fight"||C.r()<0.22)?"fight":"flee";a.t=0;}if((a.role==="clerk"||a.role==="teller")&&a.hp>0)a.st=a.brave?"fight":"scared";
 if(PD)scare(C,PD,a.x,a.z,kind==="gun"?40:14,kind==="gun");crime(C,k,a.x,a.z);return true;};
/* the player is hit */
const ouch=K.ouch=function(C,n,fx,fz,gun){const p=C.p;if(C.over||C.t<(C.grace||0))return false;if(p.dodge>0){emit(C,{k:"miss"});return false;}if(p.blk&&!gun){n*=0.18;emit(C,{k:"block"});}p.hp=Math.max(0,p.hp-n);p.hurt=C.t;p.hx=fx;p.hz=fz;emit(C,{k:"ouch",n,x:fx,z:fz});if(p.hp<=0)end(C,"down");return true;};
/* the two ways it can go wrong. The drawing fades out, then calls wake(). */
function end(C,why){if(C.over)return;const w=C.wallet,q=why==="bust"?FINE:BILL,cost=Math.min(w.c,clamp(Math.round(w.c*q.part),q.min,q.max));C.over={why,t:0,cost,loot:C.loot};w.c-=cost;C.loot=0;C.rob=null;if(C.job.st!=="none"&&C.job.st!=="scout"&&C.job.st!=="ready")K.jobOff(C,true);if(why==="bust")C.stats.busts++;else C.stats.wake++;C.dirty=1;emit(C,{k:"over",why,cost,loot:C.over.loot});}
K.end=end;
K.wake=function(C){const o=C.over;C.over=null;C.p.hp=100;C.p.blk=C.p.aim=C.p.dodge=0;C.p.w="fist";C.inp={};C.grace=C.t+4;C.A=C.A.filter(a=>a.home);C.cars.length=0;C.trail.length=0;clearHeat(C);C.dirty=1;return o;};

/* ================= the player's own moves ================= */
/* everybody who could be hit right now */
function* targets(C,PD){for(const a of C.A)if(a.hp>0&&a.role!=="crew"&&!a.gone)yield a;if(PD)for(const p of PD.list)yield p;}
/* help with aiming: the nearest one to where you look. cone in radians; people who are after you come first */
const aimAt=K.aimAt=function(C,PD,x,z,yaw,range,cone){let b=null,bs=1e9;for(const a of targets(C,PD)){const dx=a.x-x,dz=a.z-z,d=hyp(dx,dz);if(d>range||d<0.3||a.down>0)continue;const e=Math.abs(wrap(Math.atan2(dx,dz)-yaw));if(e>cone&&!(d<3&&e<cone*2))continue;const hot=a.role==="cop"||a.role==="guard"||a.st==="fight",s=e*2.2+d/range*0.8-(hot?0.55:0)+(a.st==="hands"?0.3:0);if(s<bs&&sees(C.W,x,z,a.x,a.z)){bs=s;b=a;}}
 for(const c of C.cars)if(!c.dead){const d=hyp(c.x-x,c.z-z);if(d<range){const e=Math.abs(wrap(Math.atan2(c.x-x,c.z-z)-yaw)),s=e*2.2+d/range*0.8+0.35;if(e<cone&&s<bs&&sees(C.W,x,z,c.x,c.z)){bs=s;b=c;}}}return b;};
K.give=function(C,id){const w=WPN[id],p=C.p;if(!w||!w.mag||p.own.includes(id))return false;p.own=ORDER.filter(k=>k===id||p.own.includes(k));p.mag[id]=w.mag;p.res[id]=w.start;p.w=id;C.dirty=1;return true;};
K.ammo=function(C,id){const w=WPN[id],p=C.p;if(!w||!w.mag||!p.own.includes(id)||p.res[id]>=MAXRES[id])return false;p.res[id]=Math.min(MAXRES[id],p.res[id]+w.pack);C.dirty=1;return true;};
/* buying: price list from rw_pack.js. "ok" | "short" | "have" | "full" | "no" */
K.buy=function(C,cfg,kind,id){const c=(cfg[kind]||{})[id],w=C.wallet,p=C.p;if(typeof c!=="number"||c<0||!isFinite(c))return"no";if(kind==="gun"&&p.own.includes(id))return"have";if(kind==="ammo"&&!p.own.includes(id))return"no";if(kind==="ammo"&&p.res[id]>=MAXRES[id])return"full";if(kind==="snack"&&p.hp>=100)return"full";if(w.c<c)return"short";
 if(kind==="gun")K.give(C,id);else if(kind==="ammo")K.ammo(C,id);else if(kind==="snack")p.hp=Math.min(100,p.hp+40);else return"no";w.c-=c;C.dirty=1;return"ok";};
K.draw=function(C,id){const p=C.p;if(!p.own.includes(id))return false;p.w=id;p.rel=0;p.aim=0;return true;};
K.next=function(C){const p=C.p,i=p.own.indexOf(p.w);return K.draw(C,p.own[(i+1)%p.own.length]);};
K.reload=function(C){const p=C.p,w=WPN[p.w];if(!w.mag||p.rel>0||p.mag[p.w]>=w.mag||!(p.res[p.w]>0))return false;p.rel=w.rel;emit(C,{k:"reload",w:p.w});return true;};
K.dodge=function(C,dx,dz){const p=C.p;if(p.dodge>0||p.dcool>0||C.over)return false;const l=hyp(dx,dz);if(l<0.1)return false;p.dodge=0.34;p.dcool=0.85;p.dx=dx/l;p.dz=dz/l;emit(C,{k:"dodge"});return true;};
function shoot(C,me,PD){const p=C.p,w=WPN[p.w];p.cool=w.cool;p.mag[p.w]--;p.fired=C.t;C.stats.shots++;C.dirty=1;let any=false;const n=w.pel||1,L=[];
 for(let i=0;i<n;i++){let y=p.ay;const t=p.tgt;let dT=0;if(t){dT=hyp(t.x-me.x,t.z-me.z);const e=wrap(Math.atan2(t.x-me.x,t.z-me.z)-p.ay);if(Math.abs(e)<(p.touch?0.30:0.10))y=p.ay+e;}
  y+=(C.r()+C.r()-1)*w.spread*(p.aim?1:2.1);const s=Math.sin(y),c=Math.cos(y);let far=w.range*line(C.W,me.x,me.z,me.x+s*w.range,me.z+c*w.range,0,SEE),hit=null;
  for(const a of targets(C,PD)){const dx=a.x-me.x,dz=a.z-me.z,al=dx*s+dz*c,la=Math.abs(dx*c-dz*s);if(al>0.2&&al<far&&la<(a.down>0?0.2:0.36)){far=al;hit=a;}}
  for(const k of C.cars){const d=line({sh:{query:()=>[{t:0,cx:k.x,cz:k.z,hx:k.w/2,hz:k.len/2,c:Math.cos(k.yaw),s:Math.sin(k.yaw),tag:"b"}]}},me.x,me.z,me.x+s*far,me.z+c*far,0,ANY);if(d<1){far*=d;hit=k;}}
  L.push([me.x+s*far,me.z+c*far,hit?1:0]);if(hit){any=true;const fall=n>1?clamp(1.25-far/w.range,0.25,1):1;if(hit.cop){if(C2())carHit(C,hit,w.dmg*fall);else hit.hp-=w.dmg*0.5*fall;if(!hit.dead&&hit.hp<=0)wreck(C,hit);crime(C,"copshot",hit.x,hit.z);}else hurt(C,hit,w.dmg*fall,"gun",me.x,me.z,PD);}}
 if(any)C.stats.hits++;emit(C,{k:"shot",w:p.w,x:me.x,z:me.z,y:p.ay,L,me:1});if(PD)scare(C,PD,me.x,me.z,48,true);crime(C,"fire",me.x,me.z);for(const a of C.A)if((a.role==="clerk"||a.role==="teller")&&a.hp>0&&hyp(a.x-me.x,a.z-me.z)<18)a.st="scared";}
/* chase2: a shot into a police car takes a tyre or the engine. Two flat tyres: it crawls and the crew gets out. No engine: it stops where it is. */
function carHit(C,c,dmg){if(c.dead)return;if((c.tyres||0)<2&&C.r()<0.45){c.tyres=(c.tyres||0)+1;C.stats.tyres++;if(c.tyres>=2){c.flat=1;c.path=null;}emit(C,{k:"tyre",x:c.x,z:c.z,n:c.tyres});return;}c.hp-=dmg*0.9;}
/* chase2: shooting from the car. The thumb only has to hold the button: the nearest officer or police car in any direction is the target. */
function driveFire(C,me,dt,PD){const p=C.p,i=C.inp,w=WPN[p.w],gun=!!w.mag;p.cool=Math.max(0,p.cool-dt);p.touch=!!i.touch;p.aim=0;p.blk=0;p.swing=null;
 if(p.rel>0){p.rel-=dt;if(p.rel<=0){const n=Math.min(w.mag-p.mag[p.w],p.res[p.w]);p.mag[p.w]+=n;p.res[p.w]-=n;p.rel=0;C.dirty=1;}}
 if(!gun){p.tgt=null;p.held=!!i.fire;return;}let b=null,bs=1e9;const R0=Math.min(w.range,48);for(const a of C.A){if(a.role!=="cop"||a.hp<=0||a.down>0)continue;const d=hyp(a.x-me.x,a.z-me.z);if(d<R0&&d<bs&&sees(C.W,me.x,me.z,a.x,a.z)){bs=d;b=a;}}
 for(const c of C.cars){if(c.dead)continue;const d=hyp(c.x-me.x,c.z-me.z)+6;if(d<R0&&d<bs&&sees(C.W,me.x,me.z,c.x,c.z)){bs=d;b=c;}}p.tgt=b;p.ay=b?Math.atan2(b.x-me.x,b.z-me.z):(i.yaw==null?me.yaw:i.yaw);
 if(i.fire&&b&&p.cool<=0&&p.rel<=0&&(w.auto||!p.held||C.t-(p.fired==null?-9:p.fired)>0.5)&&!C.isSafe){   // a held thumb keeps firing: one hand is on the wheel
if(p.mag[p.w]>0){const touch=p.touch;p.touch=true;shoot(C,me,PD);p.touch=touch;}else if(!K.reload(C)&&!p.held)emit(C,{k:"empty"});}if(p.mag[p.w]<=0&&p.rel<=0&&p.cool<=0)K.reload(C);p.held=!!i.fire;}
function player(C,me,dt,PD,TR){const p=C.p,i=C.inp,W=C.W,w=WPN[p.w];p.cool=Math.max(0,p.cool-dt);p.dcool=Math.max(0,(p.dcool||0)-dt);p.touch=!!i.touch;const safe=safeAt(C,me.x,me.z);C.isSafe=safe;
 if(p.rel>0){p.rel-=dt;if(p.rel<=0){const n=Math.min(w.mag-p.mag[p.w],p.res[p.w]);p.mag[p.w]+=n;p.res[p.w]-=n;p.rel=0;C.dirty=1;}}
 if(p.dodge>0){p.dodge-=dt;const s=6.8*dt,nx=me.x+p.dx*s,nz=me.z+p.dz*s,o=R.pushOut(W,nx,nz,0.32);if(R.surfaceAt(W,nx+o.px,nz+o.pz)!=="water"){me.x=nx+o.px;me.z=nz+o.pz;}}
 const gun=!!w.mag;p.aim=gun&&i.aim&&!safe?1:0;p.blk=!gun&&i.block&&!safe&&!p.swing?1:0;p.ay=p.aim||gun&&i.fire?(i.yaw==null?me.yaw:i.yaw):me.yaw;
 p.tgt=gun&&(p.aim||i.fire)?aimAt(C,PD,me.x,me.z,p.ay,w.range*0.9,p.touch?0.42:0.14):null;
 if(i.fire&&safe){if(!C.told||C.t-C.told>4){C.told=C.t;emit(C,{k:"safe"});}}
 else if(gun){if(i.fire&&p.cool<=0&&p.rel<=0&&(w.auto||!p.held)){if(p.mag[p.w]>0)shoot(C,me,PD);else if(!K.reload(C)&&!p.held)emit(C,{k:"empty"});}if(p.mag[p.w]<=0&&p.rel<=0&&p.cool<=0)K.reload(C);
  // people at the end of the barrel put their hands up
  if(p.aim&&p.tgt&&!p.tgt.cop){const a=p.tgt.role?p.tgt:take(C,PD,p.tgt);if(a&&hyp(a.x-me.x,a.z-me.z)<9&&(a.role==="civ"&&a.trait!=="fight"||a.role==="clerk"||a.role==="teller")&&a.st!=="hands"){a.st="hands";a.t=0;p.tgt=a;crime(C,"punch",a.x,a.z);}}}
 else{// fists: a tap swings; the third one in a row is the heavy one
  p.comboT-=dt;if(p.comboT<=0)p.combo=0;if(i.fire&&!p.held&&p.cool<=0&&!p.blk){p.cool=w.cool;p.combo=p.combo%3+1;p.comboT=1.1;p.swing={t:0,done:0,n:p.combo};const t=aimAt(C,PD,me.x,me.z,me.yaw,2.4,1.5);if(t&&!t.cop){me.yaw=Math.atan2(t.x-me.x,t.z-me.z);p.lunge=t;}else p.lunge=null;emit(C,{k:"swing",n:p.combo});}
  if(p.swing){const s=p.swing;s.t+=dt;const t=p.lunge;if(t&&t.hp!==0&&s.t<0.16){const d=hyp(t.x-me.x,t.z-me.z);if(d>1.0){const m=Math.min(d-0.95,5*dt),nx=me.x+(t.x-me.x)/d*m,nz=me.z+(t.z-me.z)/d*m;if(!R.blockedAt(W,nx,nz,0.3)){me.x=nx;me.z=nz;}}}
   if(!s.done&&s.t>0.13){s.done=1;const a=aimAt(C,PD,me.x,me.z,me.yaw,w.range,0.95);if(a&&!a.cop)hurt(C,a,s.n===3?34:w.dmg,"fist",me.x,me.z,PD);}if(s.t>0.36)p.swing=null;}}
 p.held=!!i.fire;}

/* ================= what the others do ================= */
function civ(C,a,me,dt,PD){a.t+=dt;const s=a.src||me,d=hyp(a.x-s.x,a.z-s.z),dm=hyp(a.x-me.x,a.z-me.z);
 if(a.st==="fight"){a.act="idle";if(C.p.w!=="fist"&&(C.p.aim||C.t-C.p.fired<4)){a.st="flee";a.t=0;return;}if(dm>16||a.t>26||C.mode!=="walk"){a.st="flee";a.t=6;return;}brawl(C,a,me,dt,8);return;}
 if(a.st==="hands"){a.hands=1;stop(a,dt);turn(a,Math.atan2(me.x-a.x,me.z-a.z),dt,5);if(C.p.tgt!==a||!C.p.aim){a.hT=(a.hT||0)+dt;if(a.hT>1.6){a.hT=0;a.hands=0;a.st="flee";a.t=0;}}else a.hT=0;return;}
 a.hands=0;if(a.st==="call"){if(dm<11&&a.t<9){a.act="idle";flee(C,a,me,dt);return;}stop(a,dt);a.phone=1;turn(a,Math.atan2(me.x-a.x,me.z-a.z)+0.5,dt,3);if(a.t>16&&!C.pend.some(q=>q.by===a.id)){a.phone=0;a.st="flee";a.t=9;}return;}a.phone=0;
 if(a.st==="hide"){if(!a.spot){a.spot=[a.x,a.z];let b=null,bs=1e9;for(let k=0;k<14;k++){const y=k/14*TAU,m=5+(k%3)*5,x=a.x+Math.sin(y)*m,z=a.z+Math.cos(y)*m;if(R.blockedAt(C.W,x,z,0.5)||R.surfaceAt(C.W,x,z)==="water"||sees(C.W,s.x,s.z,x,z))continue;const c=m+(hyp(x-s.x,z-s.z)<9?14:0);if(c<bs){bs=c;b=[x,z];}}if(!b){a.st="flee";return;}a.spot=b;}
   if(go(C,a,a.spot[0],a.spot[1],4.1,dt,0.5)<0.7||a.stk>1.5){stop(a,dt);turn(a,Math.atan2(s.x-a.x,s.z-a.z),dt,3);}if(a.t>17){a.spot=null;a.st="flee";a.t=9;}return;}
 flee(C,a,s,dt);if(a.t>13||d>58){if(PD&&dm>9){const E=R.nearestEdge(C.W,a.x,a.z);if(a.side&&(E.d<22||dm>40)){giveBack(C,PD,a);return;}a.gone=dm>30||a.t>40;}}}
function flee(C,a,s,dt){let dx=a.x-s.x,dz=a.z-s.z,l=hyp(dx,dz)||1;const y=Math.atan2(dx,dz)+Math.sin((a.id%7)*1.7)*0.5;go(C,a,a.x+Math.sin(y)*8,a.z+Math.cos(y)*8,3.5+(a.id%5)*0.2,dt);}
/* fists against the player: come close, wind up where he can see it, swing */
function brawl(C,a,me,dt,n){const d=hyp(me.x-a.x,me.z-a.z);a.cool-=dt;if(a.wind>0){a.wind-=dt;stop(a,dt);turn(a,Math.atan2(me.x-a.x,me.z-a.z),dt,5);if(a.wind<=0){a.swing=C.t;if(d<1.75)ouch(C,n,a.x,a.z,false);else emit(C,{k:"miss"});a.cool=0.9+C.r()*0.9;}return;}
 a.fist=1;if(d>1.25)chaseTo(C,a,me,d>5?4.1:2.6,dt,1.1);else{stop(a,dt);turn(a,Math.atan2(me.x-a.x,me.z-a.z),dt,6);if(a.cool<=0)a.wind=0.42;}}
function staff(C,a,me,dt){a.t+=dt;const p=C.place(a.at),d=hyp(a.x-me.x,a.z-me.z);if(a.st==="fight"){if(C.p.aim||d>14||C.mode!=="walk"){a.st="scared";return;}brawl(C,a,me,dt,9);return;}
 if(a.st==="hands"){a.hands=1;stop(a,dt);turn(a,Math.atan2(me.x-a.x,me.z-a.z),dt,4);if(d>9||!C.p.aim&&!C.rob){a.hT=(a.hT||0)+dt;if(a.hT>4){a.hands=0;a.st="scared";a.t=0;a.hT=0;}}else a.hT=0;return;}
 if(a.st==="scared"){a.hands=1;stop(a,dt);if(a.t>25&&d>12&&!C.level){a.st="idle";a.hands=0;}return;}
 a.hands=0;const h=a.home,k=hyp(h[0]-a.x,h[1]-a.z);if(k>0.4)go(C,a,h[0],h[1],1.4,dt,0.3);else{stop(a,dt);a.act=d<5&&p&&p.inside(me.x,me.z)?"talk":"idle";turn(a,d<9?Math.atan2(me.x-a.x,me.z-a.z):a.face,dt,2.5);}}
let TOK=0;
function fire(C,a,me,dt,o){a.cool-=dt;if(a.cool>0||TOK>=(C2()?2:3)||C.air)return;const d=hyp(me.x-a.x,me.z-a.z);if(d>o.range||!sees(C.W,a.x,a.z,me.x,me.z))return;TOK++;a.cool=o.every*(0.8+C.r()*0.5);a.fired=C.t;const v=C.mode==="walk"?C.meV||0:Math.abs(me.v||0),ch=o.acc*(1-d/(o.range*1.35))*(v>3?0.55:1)*(C.mode==="walk"?1:v>9?0.28:0.6),hit=C.r()<ch;emit(C,{k:"shot",w:a.gun,x:a.x,z:a.z,y:a.yaw,L:[[me.x+(hit?0:(C.r()-0.5)*2.4),me.z+(hit?0:(C.r()-0.5)*2.4),0]]});if(hit)ouch(C,o.dmg*(C.mode==="walk"?1:0.45),a.x,a.z,true);}
/* giving up: fists, no fresh shot, standing still. Then nobody shoots; they come and arrest him. */
const gaveUp=C=>(C.quiet||0)>0.8;
const armed=C=>C.t-C.p.fired<25||C.p.w!=="fist"&&C.p.aim;
function guard(C,a,me,dt){a.t+=dt;const p=C.place(a.at),hot=C.rob&&C.rob.id===a.at||C.job.st==="in"||C.job.st==="drill"||C.job.st==="grab"||C.t-(a.hitT||-99)<20||armed(C)&&p.inside(me.x,me.z);a.gunUp=0;
 if(!hot||hyp(me.x-a.x,me.z-a.z)>45){const h=a.home;if(hyp(h[0]-a.x,h[1]-a.z)>0.6)go(C,a,h[0],h[1],1.6,dt,0.4);else{stop(a,dt);turn(a,a.face+Math.sin(C.t*0.3+a.id)*0.7,dt,1.2);}return;}
 const d=hyp(me.x-a.x,me.z-a.z);if(C.p.w==="fist"&&C.t-C.p.fired>25&&C.mode==="walk"&&C.job.st==="none"){brawl(C,a,me,dt,11);return;}a.gunUp=1;turn(a,Math.atan2(me.x-a.x,me.z-a.z),dt,6);if(d>14)chaseTo(C,a,me,3.2,dt,12);else stop(a,dt);if(a.t>1)fire(C,a,me,dt,{range:32,every:1.3,acc:0.42,dmg:6});}
function crew(C,a,me,dt){a.t+=dt;const j=C.job,p=C.place("bank");let g=null;if(j.st==="in"||j.st==="drill")g=a.n?p.at(p.vault[0]-1.3,p.vault[1]-0.2):p.at(-2,5.6);else if(j.st==="grab")g=a.n?p.at(5.2,14):p.at(2.6,9.6);
 const foe=C.A.find(q=>(q.role==="cop"||q.role==="guard")&&q.hp>0&&hyp(q.x-a.x,q.z-a.z)<34&&sees(C.W,a.x,a.z,q.x,q.z));a.gunUp=0;
 if(j.st==="drill"&&a.n&&hyp(g[0]-a.x,g[1]-a.z)<1){stop(a,dt);turn(a,p.yaw,dt,5);a.work=1;return;}a.work=0;
 if(foe){a.gunUp=1;turn(a,Math.atan2(foe.x-a.x,foe.z-a.z),dt,6);stop(a,dt);a.cool-=dt;if(a.cool<=0){a.cool=1.1+C.r()*0.8;const hit=C.r()<0.33;emit(C,{k:"shot",w:"pistol",x:a.x,z:a.z,y:a.yaw,L:[[foe.x,foe.z,hit?1:0]]});if(hit){foe.hp-=22;foe.hitT=C.t;if(foe.hp<=0){foe.hp=0;foe.down=1e9;foe.downAt=C.t;}}}if(g===null||hyp(me.x-a.x,me.z-a.z)<18)return;}
 if(g){if(hyp(g[0]-a.x,g[1]-a.z)>0.7)chaseTo(C,a,{x:g[0],z:g[1]},3.2,dt,0.5);else{stop(a,dt);if(!a.n)turn(a,p.yaw+Math.PI,dt,3);}return;}
 if(C.mode==="drive"){if(hyp(me.x-a.x,me.z-a.z)<14)a.gone=1;else chaseTo(C,a,me,4.6,dt,2);if(a.t>90)a.gone=1;return;}chaseTo(C,a,me,hyp(me.x-a.x,me.z-a.z)>6?4.5:2,dt,2.6);}

/* ================= police ================= */
function copGo(C,a,me,dt){a.t+=dt;const d=hyp(me.x-a.x,me.z-a.z),W=C.W;a.gunUp=0;a.see=false;if(a.st==="leave"||C.level<1){a.hands=0;const c=C.cars.find(c=>c.id===a.car&&!c.dead);if(c){if(go(C,a,c.x,c.z,2.6,dt,1.6)<2.2){a.gone=1;c.crew++;}}else go(C,a,a.x+Math.sin(a.id)*9,a.z+Math.cos(a.id)*9,1.5,dt);a.lt=(a.lt||0)+dt;if(a.lt>18||d>90)a.gone=1;return;}
 a.lt=0;const c2=C2();if(c2&&C.mode==="walk"&&C.pol==="chase"&&d>10){a.runT=(a.runT||0)+dt;if(a.runT>TIRED[C.level]){a.st="leave";emit(C,{k:"tired"});return;}}   // chase2: a long run after him and he is spent; he goes back to the car
 const sight=(d<14||Math.abs(wrap(Math.atan2(me.x-a.x,me.z-a.z)-a.yaw))<1.15)&&d<(C.mode==="drive"?c2?60:75:c2?50:62)&&sees(W,a.x,a.z,me.x,me.z);if(sight){a.see=true;if(!(a.breath<0&&d>20)&&!(c2&&C.mode==="walk"&&d>32&&!(a.breath>0)))C.nowSeen=true;}   // out of breath and far behind: he has lost him
 // he drives off: back into the car
 if(C.mode==="drive"&&(Math.abs(me.v)>5&&d>9||d>45)){const c=C.cars.find(c=>c.id===a.car&&!c.dead&&hyp(c.x-a.x,c.z-a.z)<60);if(c){if(go(C,a,c.x,c.z,4.6,dt,1.7)<2.4){a.gone=1;c.crew++;}return;}if(d>85){a.gone=1;return;}}
 if(d>105||a.stk>7&&d>25){a.gone=1;return;}
 const t=C.pol==="chase"?me:a.goal||(a.goal=spot(C,a)),run=C.mode==="walk"&&(C.meV||0)>2.5,shootOk=!gaveUp(C)&&(C.level>=3||C.level===2&&armed(C));
 if(C.pol!=="chase"){if(go(C,a,t.x,t.z,3.4,dt,1)<1.4||a.stk>1.5||a.t>12){a.goal=null;a.t=0;}return;}a.goal=null;
 if(shootOk&&sight&&d<(a.tac?44:34)&&d>(C.mode==="walk"?4:2)){a.gunUp=1;turn(a,Math.atan2(me.x-a.x,me.z-a.z),dt,6);if(d>17)chaseTo(C,a,me,2.4,dt,14);else stop(a,dt);fire(C,a,me,dt,a.tac?{range:44,every:0.9,acc:c2&&run?0.25:0.5,dmg:7}:{range:34,every:1.25,acc:c2&&run?0.24:0.42,dmg:6});if(d>7||C.level>=4)return;}
 if(C.p.w==="fist"&&C.t-C.p.fired>20&&C.t-(a.hitT||-99)<6&&C.mode==="walk"&&!C.air){brawl(C,a,me,dt,8);if(d<1.7)C.cuff=Math.max(C.cuff||0,0.4);return;}
 /* a sprint, then out of breath: he can be outrun, and he can be caught */if(run&&d<40)a.breath=(a.breath==null?9+(a.id%4):a.breath)-dt;else a.breath=Math.min(12,(a.breath==null?12:a.breath)+dt*0.8);if(a.breath<-9)a.breath=5;
 if(C.air){if(d>6)chaseTo(C,a,me,3.4,dt,5);else stop(a,dt);return;}   // he is up in the air: they keep under him, nobody reaches him
 chaseTo(C,a,me,a.breath<0?3.1:d>1.3?5.15:3,dt,C.mode==="walk"?0.8:1.9);const reach=C.mode==="walk"?1.7:3.1;if(d<reach+(C.mode==="drive"?0.6:0)||C.quiet>5&&d<7&&sight)C.cuff=1;}
/* somewhere to look: near the place he was last seen */
function spot(C,a){const l=C.last||a,y=C.r()*TAU,m=8+C.r()*(24+C.hideT*1.4);return{x:l.x+Math.sin(y)*m,z:l.z+Math.cos(y)*m};}
function wreck(C,c){c.dead=1;c.st="dead";c.v=0;c.bt=C.t;emit(C,{k:"wreck",x:c.x,z:c.z});}
const SPEC={len:4.7,w:1.86};
function newCar(C,x,z,yaw,st){const c={id:++C.id,cop:1,type:"sedan",x,z,yaw,v:0,len:SPEC.len,w:SPEC.w,hp:220,st:st||"go",crew:2,piece:{i:0,cls:"street",kind:0},off:0,offV:0,dv:0,dz:0,t:0,stk:0,born:C.t,tac:C.level>=4&&C.r()<0.6,y:0};C.cars.push(c);C.stats.spawn++;return c;}
/* a police car comes round a corner somewhere, never out of thin air in front of him */
function dispatch(C,me){const W=C.W,L=W.lh.query(me.x-230,me.z-230,me.x+230,me.z+230,[],++QS),c2=C2();for(let k=0;k<40&&L.length;k++){const p=L[Math.floor(C.r()*L.length)],d=hyp(p.x-me.x,p.z-me.z);if(p.L.closed||d<(k<28||c2?95:70)||d>230||C.cars.some(c=>hyp(c.x-p.x,c.z-p.z)<16))continue;if(d<150&&sees(W,me.x,me.z,p.x,p.z)&&(k<34||c2))continue;if(R.blockedAt(W,p.x,p.z,1.2))continue;const q=R.pathAt(p.L.path,p.s);return newCar(C,p.x,p.z,Math.atan2(q.dx,q.dz));}return null;}   // chase2: never where he can see it, never near him
function block(C,me){const W=C.W,f=[Math.sin(me.yaw),Math.cos(me.yaw)];for(const m of[150,190,120,230]){const p=R.nearestLanePoint(W,me.x+f[0]*m,me.z+f[1]*m,{yaw:me.yaw});if(!p||p.d>26||p.L.cls==="hwy")continue;const E=W.edges[p.L.e],q=R.nearestEdge(W,p.x,p.z);if(!q.E||q.E!==E)continue;const d=hyp(p.x-me.x,p.z-me.z);if(d<95||p.s<8||p.L.path.len-p.s<8)continue;const pa=R.pathAt(p.L.path,p.s),off=E.med+(p.L.i+0.5)*3.7,cx=p.x+pa.dz*off,cz=p.z-pa.dx*off;   // middle of the road
   const y=Math.atan2(pa.dx,pa.dz)+Math.PI/2,sp=E.hw>5?3.1:2.6,o=[];for(const s of[-1,1]){const x=cx-pa.dz*s*sp,z=cz+pa.dx*s*sp;if(R.blockedAt(W,x,z,1.0)||C.cars.some(c=>hyp(c.x-x,c.z-z)<6))break;o.push([x,z]);}if(o.length<2)continue;
   o.forEach((q,i)=>{const c=newCar(C,q[0],q[1],y+(i?0.25:-0.2),"block");c.crew=1;c.bt=C.t;const a=officer(C,q[0]+pa.dx*2.6,q[1]+pa.dz*2.6,y+Math.PI/2,c);a.post=1;});C.stats.blocks++;emit(C,{k:"roadblock",x:cx,z:cz});return true;}return false;}
function officer(C,x,z,yaw,c){const tac=c.tac,a=mk(C,"cop",tac?"c3":(C.nc=(C.nc||0)+1)%2?"c1":"c2",x,z,yaw,{hp:tac?110:80,max:tac?110:80,gun:tac?"rifle":"pistol",tac,car:c.id,st:"go",cool:0.8+C.r()});const o=R.pushOut(C.W,a.x,a.z,0.35);a.x+=o.px;a.z+=o.pz;return a;}
const speedOf=(C,me)=>C.mode==="drive"?Math.abs(me.v):0;
const room=C=>C.A.reduce((n,a)=>n+(a.role==="cop"&&a.hp>0?1:0),0)<K.OFFICERS[C.level];
function getOut(C,c){const s=Math.sin(c.yaw),k=Math.cos(c.yaw);for(let i=0;i<2&&c.crew>0&&room(C);i++){const m=i?-1.5:1.5;officer(C,c.x+k*m,c.z-s*m,c.yaw,c);c.crew--;}}
function copCar(C,c,me,dt,TR){const W=C.W;c.t+=dt;c.hitT=Math.max(0,(c.hitT||0)-dt);if(c.dead){c.v=0;if(C.t-c.bt>45&&hyp(c.x-me.x,c.z-me.z)>45)c.gone=1;return;}const d=hyp(me.x-c.x,me.z-c.z),pv=speedOf(C,me);
 if(c.st==="leave"||C.level<1){c.st="leave";if(!c.away){const y=C.r()*TAU;c.away={x:c.x+Math.sin(y)*260,z:c.z+Math.cos(y)*260};c.path=null;}drive(C,c,c.away,11,dt,TR,true);if(d>130||C.t-c.bt>25&&(d>70||!sees(W,c.x,c.z,me.x,me.z))||C.t-c.bt>70)c.gone=1;return;}
 const sight=d<(C.mode==="drive"?C2()?75:95:C2()?30:62)&&sees(W,c.x,c.z,me.x,me.z);if(sight)C.nowSeen=true;
 if(c.st==="block"){c.v=0;if(C.t-c.bt>40||d>260){c.st="go";c.crew=Math.max(c.crew,1);}return;}
 if(d>330){c.gone=1;return;}
 if(c.st==="park"){c.v=Math.max(0,c.v-12*dt);if(c.crew>0&&d<20&&c.t>4&&pv<4&&C.pol==="chase"){c.t=0;getOut(C,c);}if(c.crew>=2&&(pv>5||d>40)&&c.t>1.5&&!c.flat){c.st="go";c.path=null;}if(c.t>35&&!C.A.some(a=>a.car===c.id)&&!c.flat){c.crew=2;c.st="go";}if(d>75&&!C.A.some(a=>a.car===c.id&&hyp(a.x-c.x,a.z-c.z)<60)&&!c.flat){c.crew=2;c.st="go";c.path=null;}return;}
 if(c.flat){// chase2: two flat tyres. It crawls to the kerb and the crew gets out there
  if(c.crew>0&&(d<30||c.t>6)&&room(C)){c.st="park";c.t=0;getOut(C,c);return;}drive(C,c,me,4,dt,TR,true);return;}
 if(C.pol==="chase"){const lead=clamp(d/30,0,1.2)*pv,t={x:me.x+Math.sin(me.yaw)*lead,z:me.z+Math.cos(me.yaw)*lead};
  if(pv<3.2&&d<(C.mode==="walk"?17:11)&&(sight||d<8)&&c.crew>0&&room(C)){// out they come
   c.st="park";c.t=0;getOut(C,c);return;}
  if(C2()){/* on foot he is never run down: the car slows as it comes, and it stays on the road when he is off it (alleys, parks, paths) */
   let g=d<9&&pv<4?me:t,vm=clamp(pv*SPEED2[C.level]+ADD2[C.level],FLOOR2[C.level],d>60?72:62);if(C.level<=3&&pv<4&&d<10)vm=0;   /* up to three stars they pull up short of him and the crew gets out, they do not pin him */if(C.mode==="walk"){vm=Math.min(vm,clamp(d*0.4,3,16));if(d<28&&c.crew>0&&Math.abs(c.v)<9&&room(C)){c.st="park";c.t=0;getOut(C,c);return;}   /* near a man on foot the car stops and the crew runs: a car does not trail him down the pavement */
   const ln=c.lnT>C.t-0.5?c.ln:(c.lnT=C.t,c.ln=R.nearestLanePoint(W,me.x,me.z,{}));if(ln&&ln.d>8){g={x:ln.x,z:ln.z};if(hyp(ln.x-c.x,ln.z-c.z)<7&&c.crew>0&&room(C)){c.st="park";c.t=0;getOut(C,c);return;}}}
   drive(C,c,g,vm,dt,TR);return;}
  drive(C,c,d<9&&pv<4?me:t,clamp(pv*1.12+6,13,d>60?72:64)/* 160 and 143 mph: quicker than before, still slower than he can go (job 1229-1518) */,dt,TR);}
 else{if(!c.goal||hyp(c.goal.x-c.x,c.goal.z-c.z)<14||c.t>14){const l=C.last||me,y=C.r()*TAU,m=20+C.r()*(50+C.hideT*3);const q=R.nearestLanePoint(W,l.x+Math.sin(y)*m,l.z+Math.cos(y)*m,{});c.goal=q?{x:q.x,z:q.z}:l;c.path=null;c.t=0;}drive(C,c,c.goal,14,dt,TR);}}
/* a simple car: it follows the streets, goes straight for him when the way is clear, and is never left standing against a wall */
function drive(C,c,t,vmax,dt,TR,calm){const W=C.W,dT=hyp(t.x-c.x,t.z-c.z);c.thT=(c.thT||0)-dt;if(c.thT<=0){c.thT=0.3;c.direct=dT<(calm?0:55)&&free(W,c.x,c.z,t.x,t.z,1.05);}
 let gx=t.x,gz=t.z,far=null;if(!c.direct){if(!c.path||hyp(c.px-t.x,c.pz-t.z)>26||C.t-c.pt>9){const r=Q().path(W,c.x,c.z,t.x,t.z,{hwy:1,yaw:c.yaw});c.path=r&&r.right.length>1?R.makePath(r.right):null;c.ps=0;c.px=t.x;c.pz=t.z;c.pt=C.t;}
  if(c.path){let b=c.ps,bd=1e9;for(let s=c.ps;s<c.ps+22&&s<=c.path.len;s+=1.5){const q=R.pathAt(c.path,s),d=hyp(q.x-c.x,q.z-c.z);if(d<bd){bd=d;b=s;}}c.ps=b;const la=R.pathAt(c.path,Math.min(c.path.len,b+4.5+c.v*0.42));gx=la.x;gz=la.z;const fr=R.pathAt(c.path,Math.min(c.path.len,b+9+c.v*1.25));far=[fr.x,fr.z];if(c.path.len-b<3&&!c.direct){gx=t.x;gz=t.z;}}}
 let v=vmax;const e=wrap(Math.atan2(gx-c.x,gz-c.z)-c.yaw),e2=far?Math.abs(wrap(Math.atan2(far[0]-c.x,far[1]-c.z)-c.yaw)):Math.abs(e);v=Math.min(v,6+Math.max(34,vmax-6)*Math.max(0,1-e2/0.95));if(Math.abs(e)>1.0)v=Math.min(v,5.5);
 // whoever is in front: other cars
 let blk=null;const s=Math.sin(c.yaw),k=Math.cos(c.yaw);for(const L of[TR?TR.cars:[],C.cars])for(const o of L){if(o===c)continue;const dx=o.x-c.x,dz=o.z-c.z;if(Math.abs(dx)>24||Math.abs(dz)>24)continue;const al=dx*s+dz*k,la=dx*k-dz*s;if(al>0&&al<5+c.v*0.75&&Math.abs(la)<2.1)if(!blk||al<blk[0])blk=[al,la,o];}
 let st=e;if(blk){st+=(blk[1]>0?-1:1)*0.42*(1-blk[0]/(6+c.v*0.75));if(blk[0]<7)v=Math.min(v,Math.max(3.5,Math.abs(blk[2].v||0)+1));}
 if(c.revT>0){c.revT-=dt;c.v+=clamp(-4.5-c.v,-14*dt,14*dt);c.yaw=wrap(c.yaw-clamp(e*2,-0.9,0.9)*dt);}
 else{c.v+=clamp(v-c.v,-13*dt,(calm?2.6:12)*dt);c.yaw=wrap(c.yaw+clamp(st*3.4,-1,1)*Math.min(1.5,Math.abs(c.v)/4.4,11/Math.max(3,Math.abs(c.v)))*dt);}
 let nx=c.x+Math.sin(c.yaw)*c.v*dt,nz=c.z+Math.cos(c.yaw)*c.v*dt,px=0,pz=0;for(const m of[1.4,-1.4]){const o=R.pushOut(W,nx+Math.sin(c.yaw)*m+px,nz+Math.cos(c.yaw)*m+pz,0.93);px+=o.px;pz+=o.pz;}
 if(px||pz){const l=hyp(px,pz),into=-(Math.sin(c.yaw)*px+Math.cos(c.yaw)*pz)/l*Math.sign(c.v||1);if(into>0)c.v*=1-into*Math.min(1,dt*18);nx+=px;nz+=pz;}
 // cars do not go through each other (gently: the slower one is not thrown away)
 for(const L of[TR?TR.cars:[],C.cars])for(const o of L){if(o===c||Math.abs(o.x-nx)>6||Math.abs(o.z-nz)>6)continue;const dd=hyp(o.x-nx,o.z-nz),mn=2.3;if(dd<mn&&dd>0.01&&(c.gh||0)<1.4){const m=(mn-dd)*Math.min(1,dt*6);nx+=(nx-o.x)/dd*m;nz+=(nz-o.z)/dd*m;c.v*=1-dt*2;c.gh=(c.gh||0)+dt*2;if(o.vdes&&o.hitT!==undefined)o.hitT=Math.max(o.hitT||0,1);}}
 c.gh=Math.max(0,(c.gh||0)-dt*0.5);const mv=hyp(nx-c.x,nz-c.z)/Math.max(dt,1e-4);if(R.surfaceAt(W,nx,nz)!=="water"){c.x=nx;c.z=nz;}else{c.v=-3;c.path=null;}c.y=R.heightAt(W,c.x,c.z);
 if(mv<0.6&&vmax>4){c.stk+=dt;if(c.stk>2.4&&c.crew>0&&C.level>0&&C.pol==="chase"&&hyp(C.me.x-c.x,C.me.z-c.z)<30&&speedOf(C,C.me)<4&&room(C)){c.st="park";c.t=0;getOut(C,c);}if(c.stk>1.2&&!(c.revT>0)&&c.n2!==1){c.revT=1.1;c.n2=1;c.path=null;}if(c.stk>3.2){c.n2=0;const p=R.nearestLanePoint(W,c.x,c.z,{});const m=C.me;if(p&&(!sees(W,m.x,m.z,c.x,c.z)||hyp(m.x-c.x,m.z-c.z)>50||c.stk>7)){c.x=p.x;c.z=p.z;c.yaw=p.yaw;c.v=0;c.path=null;c.stk=0;}}}else if(mv>2){c.stk=0;c.n2=0;}}
function police(C,me,dt,TR){C.nowSeen=false;C.cuff=0;TOK=0;C.quiet=C.p.w==="fist"&&C.t-C.p.fired>4&&!C.p.swing&&(C.mode==="walk"?(C.meV||0)<0.4:Math.abs(me.v)<1)?(C.quiet||0)+dt:0;for(const a of C.A)if(a.role==="cop"&&a.hp>0&&!(a.down>0)&&C.t-(a.fired||-9)<0.8)TOK++;
 for(const c of C.cars)copCar(C,c,me,dt,TR);for(const a of C.A)if(a.role==="cop"){if(a.hp<=0||a.down>0)continue;copGo(C,a,me,dt);}
 if(C.level>0){const drv=C.mode==="drive",c2=C2();
  if(c2){if(C.home&&!C.air)C.nowSeen=false;heli(C,me,dt);}   // his own house: walls all round, nobody looks over them
  if(C.nowSeen){C.came=true;C.seenT=C.t;C.last={x:me.x,z:me.z};if(C.pol!=="chase"){C.pol="chase";emit(C,{k:"spotted"});}C.hideT=0;}
  else if(C.t-C.seenT>1.6||C.pol==="search"){if(C.pol==="chase"){C.pol="search";C.hideT=0;emit(C,{k:"lost"});}if(C.pol==="search"){C.came=C.came||C.cars.some(c=>hyp(c.x-(C.last||me).x,c.z-(C.last||me).z)<70);C.hideT+=c2?(C.air?0:dt*(C.home?1.6:C.came?1:0.6)):dt*(C.came?1:0.45);if(C.hideT>K.search(C)){escape(C);return;}}}
  // more cars while there are fewer than the stars ask for
  C.spawnT-=dt;const n=C.cars.filter(c=>!c.dead&&c.st!=="block"&&!c.flat).length;
  if(c2){// in waves: when the wave is out and nobody stands, a gap
   const up=C.A.some(a=>a.role==="cop"&&a.hp>0&&!(a.down>0)&&a.st!=="leave");if(C.gapOn){C.gapT-=dt;if(C.gapT<=0){C.gapOn=0;C.wave=0;}}
   else if(!n&&!up&&C.wave>0){C.gapOn=1;C.gapT=GAP[C.level];emit(C,{k:"wave",t:C.gapT});}
   if(C.spawnT<=0&&n<CARS2[C.level]&&!C.gapOn&&C.wave<CARS2[C.level]){const c=dispatch(C,me);if(c){C.wave++;if(C.wave===1)C.stats.waves++;C.spawnT=2.5+C.r()*4;}else C.spawnT=1;}}
  else if(C.spawnT<=0&&n<CARS[C.level]){C.spawnT=dispatch(C,me)?2.5+C.r()*4:1;}
  C.blockT-=dt;if(C.level>=4&&drv&&Math.abs(me.v)>9&&C.pol==="chase"&&C.blockT<=0){C.blockT=block(C,me)?28:4;}
  // caught: an officer next to him while he stands still, sits in a stopped car, or is too slow to get away
  if(!C.box||hyp(me.x-C.box.x,me.z-C.box.z)>9||!drv)C.box={x:me.x,z:me.z,t:0};else if(C.pol==="chase"&&C.cars.some(c=>!c.dead&&hyp(c.x-me.x,c.z-me.z)<13)||C.cuff)C.box.t+=dt;const boxed=drv&&C.box.t>(c2?BOX2[C.level]:11);   // hemmed in: rocking to and fro does not help for ever
  if(boxed)C.cuff=1;if(C.air)C.cuff=0;const slow=drv?boxed||Math.abs(me.v)<2.2:true;if(C.cuff&&slow&&!(C.p.dodge>0)&&!C.p.swing){C.bustT+=dt*(drv?c2?0.32:0.62:(C.meV||0)>3.4?0.55:1);if(C.bustT>1.5)end(C,"bust");}else C.bustT=Math.max(0,C.bustT-dt*1.2);}
 else{C.bustT=0;C.heat=Math.max(0,C.heat-dt*0.012);}
 // traffic makes way for the nearest siren
 if(TR){const y=TR.yield;if(!y||y.cr){let b=null,bd=1e9;if(C.level>0)for(const c of C.cars)if(!c.dead&&c.v>5){const d=hyp(c.x-me.x,c.z-me.z);if(d<bd){bd=d;b=c;}}TR.yield=b?Object.assign(b,{cr:1}):null;}
  for(const c of C.cars)if(Math.abs(c.v)<4)for(const o of TR.cars){const dx=c.x-o.x,dz=c.z-o.z;if(Math.abs(dx)>16||Math.abs(dz)>16)continue;const al=dx*Math.sin(o.yaw)+dz*Math.cos(o.yaw),la=dx*Math.cos(o.yaw)-dz*Math.sin(o.yaw);if(al>0&&al<5+o.v*1.3&&Math.abs(la)<2.4)o.hitT=Math.max(o.hitT||0,0.25);}}}

/* chase2: the helicopter, from four stars. It is only a light: it flies to where he was last seen, keeps over him while it has him, and loses him
   under a roof or a bridge (C.cover), or when he is far ahead of it. While it has him the police know where he is. */
function heli(C,me,dt){let h=C.heli;if(C.level<HELI.from&&!h)return;if(!h){const y=C.r()*TAU,l=C.last||me;h=C.heli={x:l.x+Math.sin(y)*260,z:l.z+Math.cos(y)*260,has:0,lostT:0,off:0,t:0};emit(C,{k:"heli"});}
 h.t+=dt;if(!h.off&&h.t>HELI.stay){h.off=1;h.t=0;emit(C,{k:"heliOff"});}   // fuel: it goes, and another comes later
 if(h.off||C.level<1){const dx=h.x-me.x,dz=h.z-me.z,l=hyp(dx,dz)||1;h.x+=dx/l*HELI.v*dt;h.z+=dz/l*HELI.v*dt;if(l>600&&(C.level<1||h.t>HELI.away))C.heli=null;return;}
 const g=h.has||C.pol==="chase"?me:(C.last||me),dx=g.x-h.x,dz=g.z-h.z,d=hyp(dx,dz),st=Math.min(d,HELI.v*dt*(h.has?1:0.85));if(d>0.5){h.x+=dx/d*st;h.z+=dz/d*st;}
 const over=hyp(h.x-me.x,h.z-me.z)<HELI.see;if(over&&!C.cover){h.has=1;h.lostT=0;C.nowSeen=true;}else{h.lostT+=dt;if(h.lostT>HELI.lose)h.has=0;}}
K.heliAt=C=>C.heli&&!C.heli.off?C.heli:null;

/* ================= robbing a shop, and the bank job ================= */
K.canRob=function(C,id){return !(C.cool[id]>C.t);};
/* the till: he has to stay at the counter while it is emptied */
K.robStart=function(C,p){if(C.rob||C.over||!K.canRob(C,p.id)||p.kind==="arms"||C.isSafe)return false;const s=C.A.find(a=>a.at===p.id&&(a.role==="clerk"||a.role==="teller")&&a.hp>0);if(s&&s.st!=="fight"){if(s.brave&&C.p.w==="fist"){s.st="fight";s.t=0;emit(C,{k:"brave"});crime(C,"punch",s.x,s.z);return false;}s.st="hands";s.t=0;}
 C.rob={id:p.id,t:0,T:p.kind==="bank"?7:C.p.w==="fist"?8:5.5,sum:p.kind==="bank"?1800+Math.round(C.r()*12)*100:350+Math.round(C.r()*11)*50,alarm:p.kind==="bank"?1:4+C.r()*2};emit(C,{k:"robstart"});return true;};
function robStep(C,me,dt){const r=C.rob;if(!r)return;const p=C.place(r.id),t=p.at(p.till[0],p.till[1]);if(C.mode!=="walk"||hyp(me.x-t[0],me.z-t[1])>4.6||!p.inside(me.x,me.z)){C.rob=null;C.cool[r.id]=C.t+60;emit(C,{k:"robstop"});if(r.t>2)addHeat(C,"rob");return;}r.t+=dt;if(!r.rang&&r.t>r.alarm){r.rang=1;addHeat(C,p.kind==="bank"?"bank":"rob");emit(C,{k:"alarm"});C.last={x:me.x,z:me.z};}
 if(r.t>=r.T){C.rob=null;C.loot+=r.sum;C.cool[r.id]=C.t+COOL[p.kind==="bank"?"bank":"shop"];C.stats.robs++;C.dirty=1;if(!r.rang)addHeat(C,p.kind==="bank"?"bank":"rob");emit(C,{k:"robbed",sum:r.sum});}}
/* scouting: three things to look at in and around the bank, without being in trouble */
K.scout=function(C,i){const j=C.job;if(j.st!=="none"&&j.st!=="scout"||j.marks[i]||C.level)return false;j.marks[i]=1;j.st="scout";C.dirty=1;emit(C,{k:"mark",n:j.marks.filter(Boolean).length});return true;};
K.scouted=C=>C.job.marks.every(Boolean);
K.hire=function(C,id){const c=CREW[id],j=C.job;if(!c||!K.scouted(C)||j.st==="in"||j.st==="drill"||j.st==="grab"||j.st==="run"||j.crew===id&&j.st==="ready")return"no";if(!K.canRob(C,"bank"))return"later";if(C.wallet.c<c.fee)return"short";C.wallet.c-=c.fee;j.crew=id;j.st="ready";C.dirty=1;return"ok";};
K.jobStart=function(C,me){const j=C.job,p=C.place("bank");if(j.st!=="ready"||C.level||C.over||C.p.own.length<2)return false;j.st="in";j.t=0;j.bags=0;j.sum=0;if(C.p.w==="fist")K.draw(C,C.p.own[C.p.own.length-1]);for(let i=0;i<2;i++){const q=p.at(-1.4+i*2.8,-3);mk(C,"crew",i?"m03":"m14",q[0],q[1],p.yaw,{hp:200,max:200,gun:"pistol",n:i,mask:1});}
 for(const a of C.A)if(a.at==="bank"&&a.role==="teller")a.st="hands";emit(C,{k:"job",st:"in"});C.dirty=1;return true;};
function jobStep(C,me,dt){const j=C.job;if(j.st==="none"||j.st==="scout"||j.st==="ready")return;j.t+=dt;const p=C.place("bank"),v=p.at(p.vault[0],p.vault[1]),far=hyp(me.x-p.ox,me.z-p.oz);
 if(j.st==="in"){const w=C.A.find(a=>a.role==="crew"&&a.n===1&&a.hp>0);if(j.t>9&&!j.rang||C.p.fired>C.t-0.2&&!j.rang){j.rang=1;addHeat(C,"bank");emit(C,{k:"alarm"});}if(w&&hyp(w.x-v[0],w.z-v[1])<2.6||j.t>25){j.st="drill";j.d=0;emit(C,{k:"job",st:"drill"});}if(far>70)K.jobOff(C);}
 else if(j.st==="drill"){if(!j.rang&&j.t>9){j.rang=1;addHeat(C,"bank");emit(C,{k:"alarm"});}j.d+=dt;if(j.d>=CREW[j.crew].drill){j.st="grab";K.vault(C.W,p,true);emit(C,{k:"job",st:"grab"});}if(far>70)K.jobOff(C);}
 else if(j.st==="grab"){const c=p.at(p.cash[0],p.cash[1]);if(j.bags<VAULT.bags&&hyp(me.x-c[0],me.z-c[1])<2.4&&C.mode==="walk"){j.g=(j.g||0)+dt;if(j.g>1.5){j.g=0;j.bags++;const s=VAULT.each[0]+Math.round(C.r()*(VAULT.each[1]-VAULT.each[0])/100)*100;j.sum+=s;C.loot+=Math.round(s*(1-CREW[j.crew].cut));emit(C,{k:"bag",n:j.bags,sum:s});C.dirty=1;}}if(j.bags>0&&far>24){j.st="run";emit(C,{k:"job",st:"run"});}else if(far>70)K.jobOff(C);}
 else if(j.st==="run"&&C.level<1&&C.loot===0)K.jobDone(C,0);}
K.jobOff=function(C,lost){const j=C.job;j.st="scout";j.crew=null;j.rang=0;j.g=0;for(const a of C.A)if(a.role==="crew"&&!lost)a.t=80;C.cool.bank=C.t+120;C.shut=C.t+30;C.dirty=1;if(!lost)emit(C,{k:"job",st:"off"});};
K.jobDone=function(C,L){const j=C.job;j.st="none";j.marks=[0,0,0];j.crew=null;j.rang=0;C.cool.bank=C.t+COOL.bank;C.shut=C.t+60;C.stats.jobs++;C.dirty=1;emit(C,{k:"job",st:"done",sum:L});};

/* the people who work there are there while he is near */
function staffing(C,me){for(const p of C.W.cr||[]){const d=hyp(me.x-p.ox,me.z-p.oz),L=C.A.filter(a=>a.at===p.id);if(d<75&&!p.on&&!(p.shut>C.t)){p.on=1;(p.staff||[]).forEach((s,i)=>{const q=p.at(s[0],s[1]),shop=+p.id.slice(-1)||0;mk(C,p.kind==="bank"?"teller":"clerk",p.kind==="arms"?"m15":p.kind==="bank"?(i?"b05":"g01"):["f11","m18","f06","m04"][shop-1]||"m18",q[0],q[1],p.yaw+Math.PI,{at:p.id,home:q,face:p.yaw+Math.PI,brave:p.kind==="arms"||p.id==="shop3",hp:p.kind==="arms"?160:60,max:60});});
   (p.guards||[]).forEach(s=>{const q=p.at(s[0],s[1]);mk(C,"guard","gd",q[0],q[1],p.yaw+Math.PI,{at:p.id,home:q,face:p.yaw+Math.PI,hp:90,max:90,gun:"pistol"});});}
  else if(d>95&&p.on){p.on=0;for(const a of L)a.gone=1;if(L.some(a=>a.hp<=0))p.shut=C.t+30;if(p.kind==="bank"&&!["in","drill","grab"].includes(C.job.st))K.vault(C.W,p,false);}}}

/* ================= one step ================= */
/* x: mode, walk, car (with id), TR, PD, dt */
K.step=function(C,x,dt){if(dt<=0)return;const W=C.W,PD=x.PD,TR=x.TR,me=x.mode==="walk"?x.walk:x.car;C.t+=dt;C.mode=x.mode;C.me=me;C.place=C.place||(id=>W.cr.find(p=>p.id===id));const p=C.p;
 if(C._m!==x.mode||C._x==null){C._x=me.x;C._z=me.z;C._m=x.mode;}C.meV=hyp(me.x-C._x,me.z-C._z)/dt;if(C.meV>60)C.meV=0;C._x=me.x;C._z=me.z;
 if(C.fresh){C.fresh=0;C.last={x:me.x,z:me.z};C.seenT=C.t;}C.air=C2()&&!!x.air;C.cover=C2()&&!!x.cover;C.home=C2()&&!!x.home;
 const q=C.trail[C.trail.length-1];if(!q||hyp(q[0]-me.x,q[1]-me.z)>1.1){C.trail.push([me.x,me.z]);if(C.trail.length>70)C.trail.shift();}
 if(PD){C.near=0;for(const a of PD.list)if(hyp(a.x-me.x,a.z-me.z)<70)C.near++;}
 if(C.over){C.over.t+=dt;}
 else{if(x.mode==="walk")player(C,me,dt,PD,TR);else if(C2())driveFire(C,me,dt,PD);else{p.aim=p.blk=0;p.tgt=null;p.swing=null;}
  if(C.t-p.hurt>7&&p.hp<100)p.hp=Math.min(100,p.hp+dt*(C.level?2.5:6));
  staffing(C,me);robStep(C,me,dt);jobStep(C,me,dt);police(C,me,dt,TR);}
 for(const a of C.A){if(a.down>0){a.down-=dt;a.v=0;a.real=0;a.lie=Math.min(1,a.lie+dt*4);if(a.hp>0&&a.down<=0.9)a.lie=Math.min(a.lie,Math.max(0,a.down)/0.9);const d=hyp(a.x-me.x,a.z-me.z);if(a.hp<=0&&(C.t-a.downAt>40&&d>14||C.t-a.downAt>12&&d>70||d>150||C.t-a.downAt>100))a.gone=1;if(a.hp<=0||a.down>0)continue;a.down=0;a.lie=0;}
  if(C.over)continue;if(a.role==="civ")civ(C,a,me,dt,PD);else if(a.role==="clerk"||a.role==="teller")staff(C,a,me,dt);else if(a.role==="guard")guard(C,a,me,dt);else if(a.role==="crew")crew(C,a,me,dt);
  if(!isFinite(a.x+a.z)){a.gone=1;continue;}
  // nobody stands inside anybody, or inside a car
  if(x.mode==="walk"){const dx=a.x-me.x,dz=a.z-me.z,d=hyp(dx,dz);if(d<0.62&&d>0.001){const m=(0.62-d)*0.6;a.x+=dx/d*m;a.z+=dz/d*m;const nx=me.x-dx/d*m*0.5,nz=me.z-dz/d*m*0.5;if(!R.blockedAt(W,nx,nz,0.3)){me.x=nx;me.z=nz;}}}
  for(const o of C.A)if(o.id>a.id&&!(o.down>0)){const dx=a.x-o.x,dz=a.z-o.z,d=hyp(dx,dz);if(d<0.6&&d>0.001){const m=(0.6-d)*Math.min(1,dt*6)/2;a.x+=dx/d*m;a.z+=dz/d*m;o.x-=dx/d*m;o.z-=dz/d*m;}}}
 // cars and people on the road
 const spec=x.car&&(R.RW_CARS[x.car.id]||R.RW_CARS.suv);for(const a of C.A){if(a.down>0||!spec)continue;const c=x.car;if(Math.abs(c.x-a.x)<6&&Math.abs(c.z-a.z)<6){const d=R.boxDist(c.x,c.z,c.yaw,spec.len/2,spec.w/2,a.x,a.z);if(d<0.32){const v=Math.abs(c.v);if(x.mode==="drive"&&v>4.2&&a.role!=="crew"){hurt(C,a,v>11?70:28,"car",c.x,c.z,PD);const s=Math.sin(c.yaw)*Math.sign(c.v),k=Math.cos(c.yaw)*Math.sign(c.v);a.x+=s*0.6;a.z+=k*0.6;}else push(a,c,spec.len,spec.w,0.34);}}
  }
 // somebody on the pavement or the crossing is really hit
 if(PD&&spec&&x.mode==="drive"&&Math.abs(x.car.v)>6)for(const p of PD.list.slice()){const c=x.car;if(Math.abs(c.x-p.x)>5||Math.abs(c.z-p.z)>5)continue;if(R.boxDist(c.x,c.z,c.yaw,spec.len/2,spec.w/2,p.x,p.z)<0.33)hurt(C,p,Math.abs(c.v)>11?70:28,"car",c.x,c.z,PD);}
 for(const a of C.A)if(!(a.down>0))for(const c of C.cars)if(Math.abs(c.x-a.x)<6&&Math.abs(c.z-a.z)<6&&R.boxDist(c.x,c.z,c.yaw,c.len/2,c.w/2,a.x,a.z)<0.3)push(a,c,c.len,c.w,0.32);
 if(x.mode==="walk"&&!C.air)for(const c of C.cars)if(R.boxDist(c.x,c.z,c.yaw,c.len/2,c.w/2,me.x,me.z)<0.34){push(me,c,c.len,c.w,0.36);if(Math.abs(c.v)>(C2()?9:5))ouch(C,Math.abs(c.v)*1.4*dt*8,c.x,c.z,true);c.v*=0.8;}
 for(let i=C.A.length-1;i>=0;i--)if(C.A[i].gone)C.A.splice(i,1);for(let i=C.cars.length-1;i>=0;i--)if(C.cars[i].gone){const c=C.cars[i];if(TR&&TR.yield===c)TR.yield=null;C.cars.splice(i,1);}
 for(const q of C.pend.slice()){if(q.by){const a=C.A.find(a=>a.id===q.by);if(!a||a.hp<=0){C.pend.splice(C.pend.indexOf(q),1);continue;}if(a.st!=="call"||!a.phone)continue;}q.t-=dt;if(q.t<=0){C.pend.splice(C.pend.indexOf(q),1);C.last={x:me.x,z:me.z};addHeat(C,q.k);}}};
function push(a,c,len,w,r){const s=Math.sin(c.yaw),k=Math.cos(c.yaw),dx=a.x-c.x,dz=a.z-c.z,lf=dx*s+dz*k,ll=dx*k-dz*s,g=[Math.abs(lf)-len/2,Math.abs(ll)-w/2];if(g[1]>g[0]){const n=(Math.sign(ll)||1)*(w/2+r+0.01);a.x=c.x+k*n+s*lf;a.z=c.z-s*n+k*lf;}else{const n=(Math.sign(lf)||1)*(len/2+r+0.01);a.x=c.x+k*ll+s*n;a.z=c.z-s*ll+k*n;}}
/* driving: what the city already reports (crashes, speeding, red lights) */
K.city=function(C,e,x){if(C.over||x.mode!=="drive")return;const near=(C.near||0)>0||C.level>0;if(e.cop)return;if((e.k==="traffic"||e.k==="crash")&&C2()&&C.level>0){if(C.t-(C.scrT==null?-99:C.scrT)<8)return;C.scrT=C.t;}   // chase2: in a chase a scrape counts once in a while, not every second
 if(e.k==="traffic"&&(e.lv||0)>=1)crime(C,"crash",e.x,e.z);else if(e.k==="crash"&&e.lv>=2&&near)crime(C,"wreck",e.x,e.z);else if(e.k==="speed")crime(C,"speed",x.car.x,x.car.z);else if(e.k==="red")crime(C,"red",x.car.x,x.car.z);};
/* his car against the police cars: the city's own bump rules */
K.bump=function(C,car,dt){if(!C.cars.length)return;const hp=C.cars.map(c=>c.hitN||0),v=Math.abs(car.v),E=C.W.ev||(C.W.ev=[]),n0=E.length;R.carVsTraffic(C.W,car,{cars:C.cars,hits:0},dt);for(let i=n0;i<E.length;i++)E[i].cop=1;C.cars.forEach((c,i)=>{if((c.hitN||0)>hp[i]&&!c.dead){c.offV=0;c.v*=0.4;if(v>7){c.hp-=v*3.2;if(c.hp<=0)wreck(C,c);if(!C2()||C.t-(C.ramT==null?-99:C.ramT)>8){C.ramT=C.t;crime(C,"ram",c.x,c.z);}}}});};
K.stars=C=>C.level;
G.RWK=K;if(node)module.exports=K;
})(typeof window!=="undefined"?window:globalThis);
