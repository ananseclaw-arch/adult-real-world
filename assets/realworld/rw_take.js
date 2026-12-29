/* rw_take.js - Adult Real World only (job 1229-1518): any vehicle in the city can be driven. The rules are in rw_take_sim.js, the words in rw_pack.js.
   The shared engine is not changed: this file is loaded last and puts itself round the engine's own functions (like rw_crime.js).
   How it works: his own car (S.bw.own: the car and its model) stays standing, solid, exactly where he got out. While he drives something else S.car is a new car object,
   and the traffic renderer draws it with the look it had. He gets out and walks away: it becomes a parked vehicle, and S.car is his own car again. Nothing about it is saved. */
(function(){"use strict";
const on=k=>window.RW_VER&&RW_VER.on[k];if(!window.RWTS||!window.RWK||!window.RWMO||!window.RW_PACK||!RW_PACK.take||!on("take")||!on("crime"))return;
const M=RWTS,K=RWK,W0=RW_PACK.take,O={v:1},$=id=>document.getElementById(id),hyp=Math.hypot,wrapF=(o,k,f)=>{const g=o[k];o[k]=function(...a){return f.call(this,g,a);};};window.RWTV=O;
const sv=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',IC={car:sv("M4 16v-3.500l2-5h12l2 5V16M3.500 16h17M6.500 16v2.500M17.500 16v2.500M7 13h.010M17 13h.010"),bike:sv("M5.500 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM18.500 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM5.500 16l4-5h5l4 5M14.500 11l-1.500-4h-2.500")};
const live=S=>S&&S.bw&&S.X&&S.cr,say=(S,t)=>RWUI.toast(S,t);
const isBike=k=>M.BIKES.includes(k);

/* ================= start and stop ================= */
wrapF(RWMO,"init",(g,a)=>{const S=a[0];g.apply(RWMO,a);if(!S.cr)return;S.bw={own:null,cur:null,left:[],bikes:[],cops:[],n:0,r:RWS.rng((Date.now()%1e6)|0),stat:{taken:0,left:0,drivers:0,seen:0},m0:null};});
wrapF(RWUI,"bind",(g,a)=>{const S=a[0],r=g.apply(RWUI,a);if(S.X&&S.bw){css();
  // the engine's own "put away" handler has just written down where the car is: his own car is what counts
  const keep=()=>{if(S.bw.cur&&(document.hidden||1))RW.savePlace();};S.on(window,"pagehide",keep);S.on(document,"visibilitychange",()=>{if(document.hidden)keep();});}return r;});
/* room for the vehicles he leaves behind */
if(window.RWR)wrapF(RWR,"traffic",(g,a)=>{const S=a[0];if(!S.bw)return g.apply(RWR,a);S.TR.n+=10;let r;try{r=g.apply(RWR,a);}finally{S.TR.n-=10;}S.bw.bikes=M.spots(S.W,S.M);for(const b of S.bw.bikes){b.y=0.06;solid(S,b);}return r;});
wrapF(RW,"stop",(g,a)=>{const S=RW.S;if(S&&S.bw){home(S,false);for(const b of S.bw.bikes)drop(S,b);}return g.apply(RW,a);});
let styled=0;function css(){if(styled++)return;const s=document.createElement("style");s.textContent="#rw.rw-tk .mo-seg [data-tab=paint]{display:none}";document.head.appendChild(s);}

/* ================= his own car waits ================= */
function solid(S,p){const k=M.spec(p.k);p.box=S.W.addBox(p.x,p.z,k.w/2,k.len/2,p.yaw,"parked");if(p.dv!=null)p.box.pk=p;return p;}
function unsolid(S,p){if(p.box){RWS.rmStatic(S.W,p.box);p.box=null;}}
const quietLamps=(m,off)=>{for(const s of(m.indS||[]).concat(m.hlS||[]))s.visible=!off;if(m.glb)m.glb.glows.forEach(s=>{if(off)s.visible=false;});if(m.rider&&off)m.rider.visible=false;};
/* a stand-in for the model the engine moves: nothing in it, because the traffic renderer draws the vehicle */
function stub(S,k){const T=THREE,g=new T.Group(),body=new T.Group(),K0=M.spec(k),e=()=>({emissive:{setRGB(){}},emissiveIntensity:0});g.add(body);S.scene.add(g);
 return{g,body,wheels:[],steers:[],glows:[],shadows:[],glb:null,tailMat:e(),tlens:e(),S:{len:K0.len,w:K0.w,xf:K0.wb/2,xr:-K0.wb/2,rad:0.33,radR:0.33,roof:K0.cam.h*0.55},id:K0.id,carId:K0.id,roll:0,pitch:0,rv:0,pv:0,lean:0,stub:1,_dp:[]};}
const fresh=S=>{S.pv=0;S.gs=0;S.dMx=null;S.cLiftT=null;S.indT=S.indH=0;S.stuckShown=false;try{RWUI.stuck(S,false);}catch(e){}};
/* back to his own car. leave: what he drove stays here as a parked vehicle; else it is gone. here: his own car comes to this spot */
function home(S,leave,here){const t=S.bw,c=S.car,q=t.cur;if(!q)return false;t.cur=null;t.cops=t.cops.filter(p=>p!==q.p);
 if(q.m){S.scene.remove(q.m.g);if(!leave)kill(S,q);}if(S.cm&&S.cm.stub)S.scene.remove(S.cm.g);
 const o=t.own;t.own=null;unsolid(S,o);S.car=o.car;S.cm=o.cm;S.cm.g.visible=true;quietLamps(S.cm,false);S.cm._dv=-1;S.cLift=o.lift;fresh(S);
 if(leave)leaveIt(S,q,c);if(here)Object.assign(S.car,{x:here.x,z:here.z,yaw:here.yaw,y:here.y||0,v:0,yawRate:0,steer:0,rev:false,pin:null,stuck:false,stuckT:0,guide:null,thin:false,sl:null});
 const rw=$("rw");if(rw)rw.classList.remove("rw-tk");return true;}
O.home=home;
function leaveIt(S,q,c){const t=S.bw,p={k:q.k,x:c.x,z:c.z,y:(c.y||0)+0.06,yaw:c.yaw,col:q.col,id:80000+(++t.n),lf:1,dv:Math.max(q.dv||0,c.dmg?Math.min(0.9,RWS.dmgLevel(c.dmg)*0.3):0),dz:q.dz||1,v:0,last:1};for(const o of t.left)o.last=0;
 p.y=(c.y||0)+(S.X.lift?S.X.lift(S,c.x,c.z):0);solid(S,p);t.left.push(p);t.stat.left++;
 if(isBike(q.k)){p.m=q.m;S.scene.add(p.m.g);stand(p);}else if(q.k==="cop"){Object.assign(p,{cop:1,st:"leave",len:4.7,w:1.86});t.cops.push(p);}else S.pk.push(p);}
function stand(p){const m=p.m;m.g.visible=true;m.g.position.set(p.x,p.y,p.z);m.g.rotation.set(0,p.yaw,0);m.body.rotation.set(0,0,0.16);quietLamps(m,true);}
function kill(S,p){const m=p.m;if(!m)return;p.m=null;S.scene.remove(m.g);if(window.RWL)RWL.drop(m);RW.dispose(m.g);}
/* a parked or left vehicle goes */
function drop(S,p){const t=S.bw;unsolid(S,p);kill(S,p);let i=S.pk?S.pk.indexOf(p):-1;if(i>=0)S.pk.splice(i,1);i=t.left.indexOf(p);if(i>=0)t.left.splice(i,1);i=t.cops.indexOf(p);if(i>=0)t.cops.splice(i,1);}

/* ================= the button ================= */
const busy=S=>{const C=S.cr,N=S.nt;return S.area||S.fall||S.switching||S.paused&&S.sheet||C.over||C.cuff||C.rob||C.job&&/^(in|drill|grab)$/.test(C.job.st)||S.Q&&S.Q.state!=="free"||S.dl&&S.dl.q.td||S.pool&&(S.pool.s||S.pool.lie)||S.ha
 ||N&&(N.fade||N.queue||N.dance||N.seat||N.talk||window.RWN&&N.s&&!RWN.canDrive(N.s));};
O.near=S=>{const t=S.bw,w=S.walk;return M.near({TR:S.TR,pk:S.pk,bikes:t.bikes.filter(b=>b.m),cops:S.cr.cars,left:t.left,x:w.x,z:w.z});};
RWMO.acts.push(S=>{if(!live(S)||S.mode!=="walk"||!S.pk||busy(S))return null;const t=S.bw,w=S.walk;
 // standing at the door of the car that is "his" now: that is what Get in is for
 const c=S.car,k=RWS.RW_CARS[c.id],d0=RWS.boxDist(c.x,c.z,c.yaw,k.len/2,k.w/2,w.x,w.z),b=O.near(S);if(!b||d0<b.d&&d0<2)return null;
 return{k:"tk"+(isBike(b.kind)?"b":""),t:W0.btn,i:isBike(b.kind)?IC.bike:IC.car,f:()=>go(S,b)};});
/* other places he can use while the vehicle he came in stands beside him: first it is left, so everything there is about his own car again */
RWMO.acts.forEach((f,i,L)=>{if(i===L.length-1)return;L[i]=(S,m)=>{const r=f(S,m);if(r&&S.bw&&S.bw.cur&&S.mode==="walk"){const h=r.f;r.f=()=>{home(S,true);return h();};}return r;};});

/* ================= getting in ================= */
function go(S,b){if(!live(S)||S.mode!=="walk"||busy(S))return false;const t=S.bw;home(S,true);
 const o=b.o,k=b.kind,sp=M.spec(k);if(b.src==="traffic"?!S.TR.cars.includes(o):b.src==="cop"?!S.cr.cars.includes(o):b.src==="left"?!t.left.includes(o):b.src==="bike"?!t.bikes.includes(o)||!o.m:!S.pk.includes(o))return false;
 const at={x:o.x,z:o.z,yaw:o.yaw},cr=S.cr,here=S.TR.cars.length,q={k,col:b.src==="traffic"?o.col+o.id:o.col||0,dv:o.dv||0,dz:o.dz||0,m:null,p:null};let who=0;
 // the police hear about it before the driver is on the street: he runs, he does not phone
 if(M.noticed(K,cr,k,at.x,at.z,t.r))t.stat.seen++;
 if(b.src==="traffic"){M.dropTraffic(S.TR,S.W,o);who=1;}else if(b.src==="cop")K.empty(cr,o,S.TR);else if(b.src==="bike"){q.m=o.m;o.m=null;unsolid(S,o);t.bikes.splice(t.bikes.indexOf(o),1);t.lost=(t.lost||[]);if(!o.lf)t.lost.push({k:o.k,x:o.x,z:o.z,yaw:o.yaw,y:0.06,n:o.n});}
 else if(b.src==="left"){if(o.m){q.m=o.m;o.m=null;S.scene.remove(q.m.g);}drop(S,o);}else drop(S,o);
 // his own car stays where it is
 const own=t.own={car:S.car,cm:S.cm,lift:S.cLift||0,k:null,x:S.car.x,z:S.car.z,yaw:S.car.yaw};own.car.v=0;own.car.guide=null;own.car.thin=false;own.car.sl=null;const ok=RWS.RW_CARS[own.car.id];own.box=S.W.addBox(own.x,own.z,ok.w/2,ok.len/2,own.yaw,"parked");
 own.cm.g.position.set(own.x,(own.car.y||0)+own.lift,own.z);quietLamps(own.cm,true);
 const c=RWS.newCar(M.idOf(k),at.x,at.z,at.yaw);c.y=RWS.heightAt(S.W,at.x,at.z);c.fuel=0.5+0.45*t.r();c.dirt=0.1+0.3*t.r();S.car=c;t.cur=q;t.stat.taken++;
 if(isBike(k)){S.cm=q.m;S.scene.add(q.m.g);quietLamps(q.m,false);S.cm._dv=-1;}else{S.cm=stub(S,k);q.p=k==="cop"?{cop:1,id:7,st:"leave",len:4.7,w:1.86,crew:0}:{id:0,type:k,col:q.col,w:sp.w,len:sp.len};if(k==="cop")t.cops.unshift(q.p);}
 S.cLift=S.X.lift(S,c.x,c.z);fresh(S);sync(S);
 if(who&&M.driver(K,window.RWF,cr,S.PD,S.W,at,sp.len,sp.w))t.stat.drivers++;
 S.walk.x=at.x;S.walk.z=at.z;const inn=RW.getIn();if(!inn){const d=M.door(S.W,at,sp.len,sp.w);if(d){S.walk.x=d[0];S.walk.z=d[1];}}
 const rw=$("rw");if(rw)rw.classList.add("rw-tk");RW.savePlace();return true;}
O.go=go;
/* what the renderer draws follows the car he drives */
function sync(S){const q=S.bw.cur,p=q&&q.p,c=S.car;if(!p)return;p.x=c.x;p.z=c.z;p.yaw=c.yaw;p.v=c.v;p.y=(c.y||0)+(q.k==="cop"?0:S.cLift||0);p.brake=c.brakeOn;p.dv=Math.max(q.dv,c.dmg?Math.min(0.9,RWS.dmgLevel(c.dmg)*0.3):0);p.dz=q.dz||1;S.cm._dv=c.dmg.ver;}
if(window.RWR)wrapF(RWR,"placeTraffic",(g,a)=>{const S=a[0],q=S.bw&&S.bw.cur;if(!q||!q.p)return g.apply(RWR,a);sync(S);if(q.k==="cop"||S.mode==="drive"&&S.camMode==="hood")return g.apply(RWR,a);S.TR.cars.push(q.p);try{return g.apply(RWR,a);}finally{S.TR.cars.pop();}});

/* ================= his own car, always ================= */
wrapF(RW,"getIn",(g,a)=>{const S=RW.S,t=S&&S.bw;if(t&&t.cur&&S.mode==="walk"&&!S.fall){const w=S.walk,o=t.own,d=hyp(w.x-o.x,w.z-o.z);if(d<=4.5&&d<hyp(w.x-S.car.x,w.z-S.car.z)){home(S,true);}}return g.apply(RW,a);});
wrapF(RW,"bringCar",(g,a)=>{const S=RW.S;if(S&&S.bw&&S.mode==="walk")home(S,true);return g.apply(RW,a);});
wrapF(RW,"teleport",(g,a)=>{const S=RW.S;if(S&&S.bw)home(S,S.mode==="walk");return g.apply(RW,a);});
wrapF(RW,"switchCar",(g,a)=>{const S=RW.S;if(S&&S.bw&&S.bw.cur){const c=S.car,td=S.dl&&S.dl.q.td;home(S,S.mode==="walk",S.mode==="walk"?null:{x:c.x,z:c.z,yaw:c.yaw,y:c.y});if(td&&!RWS.RW_CAR_ORDER.includes(td.id)&&!isBike(td.id))td.id=S.car.id;}return g.apply(RW,a);});
wrapF(RW,"repaint",(g,a)=>{const S=RW.S;return S&&S.bw&&S.bw.cur?Promise.resolve(false):g.apply(RW,a);});
wrapF(RWMO,"usePaint",(g,a)=>a[0].bw&&a[0].bw.cur?undefined:g.apply(RWMO,a));
wrapF(RWMO,"shop",(g,a)=>{if(a[0].bw&&a[0].bw.cur&&a[1]==="paint")a[1]="ride";return g.apply(RWMO,a);});
/* whatever is written down while he drives something else is about his own car */
const own=(o,k)=>{if(!o||!o[k])return;wrapF(o,k,function(g,a){const S=RW.S||a[0],t=S&&S.bw;if(!t||!t.cur)return g.apply(o,a);const c=S.car;S.car=t.own.car;try{return g.apply(o,a);}finally{S.car=c;}});};
own(RW,"savePlace");own(RWMO,"keep");if(window.RWQV)own(RWQV,"save");
/* jobs need his own car: nobody offers one while he sits in another */
if(window.RWQV&&window.RWQ){wrapF(RWQV,"step",(g,a)=>{const S=a[0],Q=S.Q,t=S.bw;if(t&&t.cur&&Q&&Q.state==="free"){Q.cool=Math.max(Q.cool||0,0.4);if(S.mode==="drive"&&Math.abs(S.car.v)<1.5&&S.frame%15===0){let n=0;for(const m of Object.values(S.W.q.marks))if(m&&m.p&&hyp(m.p.x-S.car.x,m.p.z-S.car.z)<7)n=m.p;if(n&&t.told!==n){t.told=n;say(S,W0.jobs);}}}return g.apply(RWQV,a);});
 wrapF(RWQ,"start",(g,a)=>{const S=RW.S;if(S&&S.bw&&S.bw.cur&&a[0]===S.Q){const c=S.car;home(S,S.mode==="walk",S.mode==="walk"?null:{x:c.x,z:c.z,yaw:c.yaw,y:c.y});}return g.apply(RWQ,a);});}

/* ================= traffic and time ================= */
wrapF(RWS,"trafficStep",(g,a)=>{const S=RW.S,t=S&&S.bw,TR=a[0];if(!t||TR!==S.TR||!t.own&&!t.left.length)return g.apply(RWS,a);const me=S.mode==="walk"?S.walk:S.car,L=TR.xo,X=(L||[]).slice();
 if(t.own)X.push(...M.block(t.own,RWS.RW_CARS[t.own.car.id],me));for(const p of t.left)X.push(...M.block(p,M.spec(p.k),me));TR.xo=X;try{return g.apply(RWS,a);}finally{TR.xo=L;}});
const V={v:null};function sees(S,x,z){const v=V.v||(V.v=new THREE.Vector3()),c=S.cam;v.set(x-c.position.x,0,z-c.position.z);const d=v.length();if(d<12)return true;const f=new THREE.Vector3();c.getWorldDirection(f);f.y=0;f.normalize();return v.dot(f)/d>(c.aspect>1?0.55:0.75);}
wrapF(RWMO,"frame",(g,a)=>{const S=a[0],dt=a[1];if(live(S)&&S.pk)try{frame(S,dt);}catch(e){if(S.errors.length<20)S.errors.push("tk "+(e&&e.stack||e));}return g.apply(RWMO,a);});
function frame(S,dt){const t=S.bw,q=t.cur,me=S.mode==="walk"?S.walk:S.car;
 if(q){const c=S.car,l=t.at;
  // the game itself put the car somewhere else (home after a night out): that was meant for his own
  if(l&&hyp(c.x-l[0],c.z-l[1])>25+Math.abs(c.v)*Math.max(dt,0.05)*4){home(S,false,{x:c.x,z:c.z,yaw:c.yaw,y:c.y});t.at=null;return;}t.at=[c.x,c.z];
  if(S.mode==="walk"&&!S.fall&&!S.switching&&(S.area||hyp(S.walk.x-c.x,S.walk.z-c.z)>M.WALK+(q.k==="bus"?4:0))){home(S,true);t.at=null;}
  else t.own.cm.g.visible=hyp(t.own.x-S.cam.position.x,t.own.z-S.cam.position.z)<(S.lo?260:420);}else t.at=null;
 if(!(dt>0)||S.frame%12)return;const d12=dt*12;for(const p of M.tidy(S.W,t.left,me,(x,z)=>sees(S,x,z),d12))drop(S,p);
 for(const p of t.left)if(p.m)p.m.g.visible=hyp(p.x-me.x,p.z-me.z)<(S.lo?110:200);
 // motorcycles at the kerb: a real model only when he is near; one that was taken is back when he is far away
 const far=S.lo?55:90;for(const b of t.bikes){const d=hyp(b.x-me.x,b.z-me.z);if(b.m&&d>far*1.35)kill(S,b);else if(!b.m&&!b.dead&&d<far&&!t.busy&&!S.switching){t.busy=1;RW.model(b.k).then(m=>{t.busy=0;if(!m)return;if(RW.S!==S||b.m||!t.bikes.includes(b)){RW.dispose(m.g);return;}b.m=m;b.y=(RWS.heightAt(S.W,b.x,b.z)||0)+(S.X.lift?S.X.lift(S,b.x,b.z):0);m.g.traverse(o=>{if(o.isMesh)o.castShadow=false;});S.scene.add(m.g);stand(b);},()=>{t.busy=0;b.dead=1;});}}
 if(t.lost)for(const b of t.lost.slice())if(hyp(b.x-me.x,b.z-me.z)>240&&!RWS.blockedAt(S.W,b.x,b.z,0.8)){t.lost.splice(t.lost.indexOf(b),1);solid(S,b);t.bikes.push(b);}}
/* somebody wants the bench test: counts for the harness */
O.info=S=>{const t=S.bw;if(!t)return null;const occ=new Set(S.TR.cars.map(c=>c.id));let ghost=0;for(const n of Object.values(S.W.nodes))if(n&&n.occ)for(const id of n.occ.keys())if(!occ.has(id))ghost++;let inP=0;const seen=new Set();for(const c of S.TR.cars)if(!seen.has(c.piece)){seen.add(c.piece);inP+=c.piece.cars.length;}
 return{cur:t.cur?t.cur.k:null,left:t.left.map(p=>p.k),bikes:t.bikes.length,bikesOn:t.bikes.filter(b=>b.m).length,cops:t.cops.length,own:t.own?{id:t.own.car.id,x:t.own.x,z:t.own.z}:null,stat:Object.assign({},t.stat),traffic:S.TR.cars.length,inPieces:inP,ghost,parked:S.W.statics.filter(o=>o.tag==="parked").length,pk:S.pk?S.pk.length:0,drivers:S.cr.A.filter(a=>a.drv).length,scene:S.scene.children.length};};
})();
