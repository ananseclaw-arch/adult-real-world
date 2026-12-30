/* rw_breeze.js - Adult Real World only (job 1231): the Breeze Roadster, an open-top car. In his garage from the start (put on money.free here, so old saves get it too),
   seventh in the car list, its model fetched only when it is picked. With the top down whoever sits in it is seen: he is drawn in the driver's seat with the city's own
   figure (the model's built-in helmeted driver is hidden), and rw_dancer.js seats Kira beside him. Numbers from assets/cars3d/fleet.json and race3d.js.
   The rules part runs in Node too (tools/test_dancer.js); the drawing part only on the page. The shared engine is not changed. */
(function(G){"use strict";
const node=typeof module!=="undefined",R=G.RWS||(node?require("./rw_sim.js"):null);if(!R||!R.RW_CARS||R.RW_CARS.breeze)return;
const ID="breeze",B={v:1,ID};
/* top and launch like the other sports cars; len, w and wheelbase from fleet.json (xf 1.25, xr -1.22). open: no roof, the people in it are drawn */
R.RW_CARS[ID]={id:ID,name:"Breeze Roadster",kind:"Open-top roadster",top:248,a0:6.8,len:4.11,w:1.87,wb:2.47,grip:1.0,roll:1.0,cam:{h:2.5,d:7.0,look:1.0},open:1};
if(!R.RW_CAR_ORDER.includes(ID))R.RW_CAR_ORDER.push(ID);
/* his from the start, also in an old save: put on the free list here, not in rw_pack.js, so the shared engine's own tests (which read the pack without this file) still see a pack of cars they know */
const PK=G.RW_PACK||(node?require("./rw_pack.js"):null);if(PK&&PK.money&&Array.isArray(PK.money.free)&&!PK.money.free.includes(ID))PK.money.free.push(ID);
/* the two seats, in the car's own frame (x to the driver's side, z forward): where the feet of a sitting person go. The model's own driver sits at x 0.30, z -0.30,
   its seat cushion at 0.51, the windscreen top at 1.24, the door line at 0.90 */
B.SEAT={driver:[0.30,0.08,-0.30],passenger:[-0.30,0.08,-0.30]};B.SCREEN=1.24;B.DOOR=0.90;
B.isOpen=id=>!!(R.RW_CARS[id]&&R.RW_CARS[id].open);
G.RWBZ=B;if(node){module.exports=B;return;}
/* ================= the page: the picture in the garage, the driver ================= */
const wrapF=(o,k,f)=>{const g=o[k];o[k]=function(...a){return f.call(this,g,a);};};
const ready=()=>{if(!G.RWMO||B._pg)return;B._pg=1;
 wrapF(RWMO,"pic",(g,a)=>a[0]===ID?GP_RW.dir+"art/breeze.webp":g.apply(RWMO,a));
 /* a parked roadster is empty: the model's own driver is hidden wherever the car is shown */
 wrapF(RW,"model",(g,a)=>g.apply(RW,a).then(m=>{if(m&&a[0]===ID)drv(m).forEach(o=>o.visible=false);return m;}));};
const drv=m=>{if(!m.bzDrv){m.bzDrv=[];m.g.traverse(o=>{if(o.isMesh&&o.material&&/^(suit|helmet)$/.test(o.material.name||""))m.bzDrv.push(o);});}return m.bzDrv;};
/* every frame while he drives an open car: he sits in the driver's seat, drawn like the people of the city (rw_people.js), in the sitting pose of the clubs (rw_night_draw.js) */
const him=S=>{const look=RWP.ME;let i=RWP.PED.indexOf(look);if(i<0){RWP.PED.push(look);i=RWP.PED.length-1;}const e=B.him;if(e&&e.look===look){e.m=i;return e;}return B.him={id:9901,look,m:i,x:0,z:0,yaw:0,v:0,real:0,st:"idle",act:"idle",sit:0,size:1,tint:0,dodge:0,nt:1,bz:1};};
const hook=()=>{if(!G.RWP||B._hk)return;B._hk=1;
 wrapF(RWP,"frame",(g,a)=>{const S=a[0],c=S.car,m=S.cm;if(!m||m.id!==ID||!RWP.A)return g.apply(RWP,a);
  const show=S.mode==="drive"&&!!S.fk&&!!G.RWND&&S.camMode!=="hood"&&!(S.mo&&S.mo.hide);drv(m).forEach(o=>o.visible=S.mode==="drive"&&!show);if(!show)return g.apply(RWP,a);
  const q=B.SEAT.driver,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),e=him(S);e.x=c.x+Math.cos(c.yaw)*q[0]+fx*q[2];e.z=c.z-Math.sin(c.yaw)*q[0]+fz*q[2];e.yaw=c.yaw;e.v=0;e.real=0;e.st="idle";e.act="idle";
  const L=S.PD.list;L.push(e);try{g.apply(RWP,a);}finally{const i=L.indexOf(e);if(i>=0)L.splice(i,1);}
  const an=S.fk.an.get(e);if(an)RWND.play(S,an,"msitT",S.t,Math.max(a[1]||0,0),{sit:1,y:q[1]+(S.cLift||0)});});};
if(G.RWMO)ready();else{const t=setInterval(()=>{if(G.RWMO&&G.RWP){ready();hook();clearInterval(t);}},200);}
if(G.RWP)hook();
})(typeof window!=="undefined"?window:globalThis);
