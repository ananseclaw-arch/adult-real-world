/* rw_take_sim.js - Adult Real World only (job 1229-1518): the rules for driving any vehicle in the city. No drawing, runs in Node (tools/test_take.js).
   What it knows: which vehicle he stands next to, how each of them drives, how a car leaves the traffic without leaving anything behind, who gets out and
   where, how many left vehicles there may be, and what the police make of it. Wiring and drawing: rw_take.js. Switch: take (rw_version.js). */
(function(G){"use strict";
const node=typeof module!=="undefined",R=G.RWS||(node&&require("./rw_sim.js")),hyp=Math.hypot,T={v:1};
/* kind = the shape the city already draws. max = the fastest it goes, in mph (the engine gives every car 15 % more than its "top"); the same speed rules as his own cars, up to that. Never in the garage list. */
const S0=(id,name,o)=>Object.assign({id,name,top:o.max/1.15,kind:"",grip:0.97,roll:1.2,cam:{h:2.7,d:7.2,look:1.1}},o);
T.SPEC={sedan:S0("t_sedan","sedan",{max:150,a0:5.6,len:4.6,w:1.8,wb:2.7}),suv:S0("t_suv","SUV",{max:140,a0:5.2,len:4.7,w:1.86,wb:2.8,grip:0.94,roll:1.6,cam:{h:3.1,d:7.8,look:1.4}}),
 hatch:S0("t_hatch","small car",{max:138,a0:5.4,len:4.0,w:1.75,wb:2.5,grip:0.98}),taxi:S0("t_taxi","taxi",{max:150,a0:5.6,len:4.6,w:1.8,wb:2.7}),
 van:S0("t_van","van",{max:118,a0:4.2,len:5.0,w:1.95,wb:3.1,grip:0.9,roll:1.9,cam:{h:3.4,d:8.4,look:1.6}}),bus:S0("t_bus","bus",{max:92,a0:3.0,len:10.5,w:2.5,wb:6.0,grip:0.85,roll:2.2,cam:{h:5.2,d:15,look:2.2}}),
 cop:S0("t_cop","police car",{max:168,a0:6.6,len:4.7,w:1.86,wb:2.75,grip:1.02,roll:1.0})};
for(const k in T.SPEC)R.RW_CARS[T.SPEC[k].id]=T.SPEC[k];
T.BIKES=["cruiser","sport"];T.MAX=6;T.REACH=3.2;T.SLOW=5.4;T.FAR=120;T.WALK=6;
T.idOf=k=>T.SPEC[k]?T.SPEC[k].id:k;T.spec=k=>T.SPEC[k]||R.RW_CARS[k];T.name=k=>T.SPEC[k]?T.SPEC[k].name:"motorcycle";
/* a car in the traffic: the shape it is drawn with */
T.kindOf=c=>c.type==="sedan"&&c.id%3===1?"suv":c.type;

/* what he stands next to: {src:"traffic"|"parked"|"left"|"bike"|"cop", o, kind, d}. x: {TR,pk,bikes,cops,left,x,z} */
T.near=function(x){let b=null;const see=(src,o,kind,k)=>{if(Math.abs(o.x-x.x)>10||Math.abs(o.z-x.z)>10)return;const d=R.boxDist(o.x,o.z,o.yaw,k.len/2,k.w/2,x.x,x.z);if(d<=T.REACH&&(!b||d<b.d))b={src,o,kind,d};};
 for(const c of(x.TR?x.TR.cars:[]))if(c.v<=T.SLOW&&c.piece&&T.SPEC[T.kindOf(c)])see("traffic",c,T.kindOf(c),c);
 for(const p of x.pk||[])if(!p.lf&&!(p.id>=90000)&&T.SPEC[p.k])see("parked",p,p.k,T.SPEC[p.k]);   // 90000 and up belong to the car business
 for(const p of x.left||[])see("left",p,p.k,T.spec(p.k));for(const p of x.bikes||[])see("bike",p,p.k,T.spec(p.k));
 for(const c of x.cops||[])if(!c.dead&&Math.abs(c.v)<=T.SLOW)see("cop",c,"cop",T.SPEC.cop);return b;};

/* a car leaves the traffic: its street, its turn at the crossing and the list all forget it (the engine's own way of doing it) */
T.dropTraffic=function(TR,W,c){const i=TR.cars.indexOf(c);if(i<0)return false;const a=c.piece&&c.piece.cars,j=a?a.indexOf(c):-1;if(j>=0)a.splice(j,1);if(c.res){W.nodes[c.res.node].occ.delete(c.id);c.res=null;}if(TR.yield===c)TR.yield=null;TR.cars.splice(i,1);return true;};
/* where somebody gets out: the driver's door, then the other side, then behind. Off the road side first when both are free */
T.door=function(W,o,len,w){const s=Math.sin(o.yaw),k=Math.cos(o.yaw),L=[];for(const m of[1,-1])L.push([o.x+k*m*(w/2+0.65)+s*len*0.12,o.z-s*m*(w/2+0.65)+k*len*0.12]);L.push([o.x-s*(len/2+0.8),o.z-k*(len/2+0.8)]);
 const ok=L.filter(p=>!R.blockedAt(W,p[0],p[1],0.33)&&R.surfaceAt(W,p[0],p[1])!=="water");return ok.find((p,i)=>i<2&&R.surfaceAt(W,p[0],p[1])==="walk")||ok[0]||null;};
/* the driver: one of the city's own people, on his feet, who hurries away and then walks on like everybody else */
T.driver=function(K,F,C,PD,W,o,len,w){if(!PD||!PD.list||PD.folk!==1&&!PD.folk)return null;const p=T.door(W,o,len,w);if(!p)return null;const r=PD.r,M=PD.avail||[...Array(F.MODELS).keys()],m=M[Math.floor(r()*M.length)];
 const q={id:PD.id++,m,kind:m%6,x:p[0],z:p[1],yaw:Math.atan2(p[0]-o.x,p[1]-o.z),v:0,yr:0,sp:1.3,size:0.965+r()*0.06,tint:r(),st:"walk",t:0,s:0,lat:0,dodge:0,dx:0,dz:0,wave:0,ph:r()*6,moving:false,side:null,dir:1,sit:0,act:"idle",off:0,offT:0,think:20,stuck:0};
 const L=W.sideH?W.sideH.query(p[0]-30,p[1]-30,p[0]+30,p[1]+30,[],++F.qs):[];let bd=1e9;for(const sd of L)for(let s=0;s<=sd.path.len;s+=4){const u=R.pathAt(sd.path,s),d=hyp(u.x-p[0],u.z-p[1]);if(d<bd){bd=d;q.side=sd;q.s=s;}}
 if(q.side){q.path=R.makePath(q.side.path.pts);q.end=null;q.k=1;}
 const D=C.A.filter(a=>a.drv&&!a.gone);if(D.length>5)D[0].gone=1;   // never a crowd of them
 PD.list.push(q);const a=K.join(C,PD,q);if(!a){PD.list.splice(PD.list.indexOf(q),1);return null;}a.st="flee";a.t=0;a.src={x:o.x,z:o.z};a.trait="run";a.drv=1;return a;};

/* somebody saw it: an officer always, others now and then. Nobody about = nothing. The rest is the police's own business */
T.noticed=function(K,C,kind,x,z,r){if(!C||C.over)return false;const key=kind==="cop"?"takecop":"take",n0=C.pend.length,h0=C.heat;if(kind!=="cop"&&!K.cops(C,x,z)&&r()>0.3)return false;K.crime(C,key,x,z);if(kind==="cop"&&C.heat<K.CRIME.takecop[0])K.heat(C,"takecop");return C.pend.length>n0||C.heat>h0;};

/* left vehicles. L = the list, me = where he is, view(x,z) = can he see that place now. Returns the ones that go */
T.tidy=function(W,L,me,view,dt){const gone=[];for(const p of L){const d=hyp(p.x-me.x,p.z-me.z);p.age=(p.age||0)+dt;p.un=d>30&&!(d<260&&view(p.x,p.z))?(p.un||0)+dt:0;if(p.lane==null){const q=R.nearestLanePoint(W,p.x,p.z,{});p.lane=q&&q.d<3.4?1:0;}
  if(d>600||p.un>20&&(p.lane||d>T.FAR&&p.un>90))gone.push(p);}
 let n=L.length-gone.length;while(n>T.MAX){const c=L.filter(p=>!gone.includes(p)&&!p.last).sort((a,b)=>(b.un>0)-(a.un>0)||b.age-a.age)[0];if(!c)break;gone.push(c);n--;}return gone;};
/* what the traffic has to stop for: only what he could see it drive through */
T.block=(o,k,me)=>{const d=hyp(o.x-me.x,o.z-me.z);if(d>150)return[];const e={r:k.w/2+0.9,back:Math.min(2.4,k.len/2),m:2};if(k.len<7)return[Object.assign({x:o.x,z:o.z},e)];const s=Math.sin(o.yaw),c=Math.cos(o.yaw);return[-3.6,0,3.6].map(m=>Object.assign({x:o.x+s*m,z:o.z+c*m},e));};

/* ten motorcycles at the kerb: on the pavement, along the street, away from doors, crossings, job places and his house */
T.spots=function(W,M){const out=[],r=R.rng(1518),E=W.edges,keep=[];for(const m of(W.q&&W.q.marks?Object.values(W.q.marks):[]))if(m&&m.p)keep.push([m.p.x,m.p.z,14]);for(const p of W.cr||[])keep.push([p.road[0],p.road[1],16]);for(const p of(M&&M.pois)||[])keep.push([p.x,p.z,12]);
 const at=M&&M.spawn?[M.spawn.x,M.spawn.z]:[0,0];for(let k=0;k<4000&&out.length<10;k++){const e=E[Math.floor(r()*E.length)];if(e.cls==="hwy"||!(e.sw>=2.4)||e.path.len<70)continue;const q=R.pathAt(e.path,32+r()*(e.path.len-64)),sd=r()<0.5?-1:1,o=sd*(e.hw+0.75),x=q.x-q.dz*o,z=q.z+q.dx*o;
  if(out.length<4&&hyp(x-at[0],z-at[1])>330)continue;if(R.surfaceAt(W,x,z)!=="walk"||Math.abs(R.heightAt(W,x,z))>0.02||[-1.1,0,1.1].some(m=>R.blockedAt(W,x+q.dx*m,z+q.dz*m,0.6)))continue;const n=R.nearestEdge(W,x,z);if(!n.E||n.d<n.E.hw+0.5)continue;
  if(W.home&&W.home.lot(x,z)||keep.some(p=>hyp(x-p[0],z-p[1])<p[2])||out.some(p=>hyp(x-p.x,z-p.z)<90))continue;out.push({k:T.BIKES[out.length%2],x,z,yaw:Math.atan2(q.dx*-sd,q.dz*-sd),n:out.length});}return out;};
G.RWTS=T;if(node)module.exports=T;
})(typeof window!=="undefined"?window:globalThis);
