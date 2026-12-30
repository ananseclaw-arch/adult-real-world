/* rw_dancer.js - Adult Real World only (job 1230): Kira in the city. The show on the stage of The Sunbird, a tip from the floor, her break at the end of the bar
   (or at his table when he has the VIP booth), the wait by his own front door when he picks her up, the walk to the passenger door, the seat beside him in any car
   (the back of a motorcycle), what she says on the ride, and "Take her home". Rules: rw_dancer_sim.js. Words: rw_dancer_words.js. Loaded last.
   Job 1231: on her own podium she is lit by a follow spot, in a gold sequin costume with a feather fan and a head plume (the sequins are a shader on her clothes,
   the feathers are meshes that follow her hips and head), the camera steps to his side while he watches the show, and in the open roadster (rw_breeze.js) she sits
   in the passenger seat where he can see her, turning her head to him now and then. A closed car gets one tip that names the roadster.
   Switch: dancer (rw_version.js). The shared engine is not changed; rw_night.js is not changed either: this file wraps what it exports. */
(function(){"use strict";
const on=k=>window.RW_VER&&RW_VER.on[k];if(!on("dancer")||!on("partner")||!window.RWDN||!window.RWNT||!window.RWN||!window.RW_NIGHT||!RW_NIGHT.women.kira)return;
const N=RWN,D=RWDN,X=RW_NIGHT,K=X.women.kira,W=X.dancer,T=W.ui,O=RWNT,B=window.RWBZ,ID="kira",$=id=>document.getElementById(id),hyp=Math.hypot,HM=RWM.HOME,E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const wrapF=(o,k,f)=>{const g=o[k];o[k]=function(...a){return f.call(this,g,a);};},aw=a=>RWS.angWrap(a),live=S=>S&&S.nt&&S.nt.s&&S.nt.w&&S.nt.w[ID],note=(S,t,g)=>RWUI.note(S,t,g),money=n=>RWMO.money(n),cl=(v,a,b)=>v<a?a:v>b?b:v;
const say=(S,t,ms)=>{const Q=S.nt;if(Q.say.some(q=>q[1]===t))return;Q.say.push([ID,t,ms||Math.min(7000,2600+t.length*45)]);};
const sv=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const IC={tip:sv("M12 3v18M8 7.500c0-1.500 1.800-2.500 4-2.500s4 1 4 2.500-1.800 2.500-4 2.500-4 1-4 2.500 1.800 2.500 4 2.500 4-1 4-2.500"),home:sv("M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6")};
const NB=22,PEL=0,HEAD=5;
/* ================= her model: the third woman's body with her own colour; her own picture on the phone ================= */
if(!RWP.PED.includes(K.who))RWP.PED.push(K.who);
wrapF(RWP,"load",(g,a)=>g.apply(RWP,a).then(ok=>{const A=RWP.A;if(A&&A.by&&A.by.w3&&!A.by[K.who])A.by[K.who]=Object.assign({},A.by.w3,{id:K.who});return ok;}));
wrapF(RWMO,"init",(g,a)=>{g.apply(RWMO,a);const S=a[0];if(!live(S))return;const w=S.nt.w[ID];w.p.tint=0.92;w.p.size=1.0;S.dn={t:0,k:{},ride:0,ck:0,la:0};});
/* ================= the map: "her place" is his own front door ================= */
wrapF(RWMO,"list",(g,a)=>{const L=g.apply(RWMO,a),S=a[0];if(S.nt&&L&&!L._dn){const p=L.find(q=>q.id==="nt_h_"+ID);if(p){L._dn=1;p.x=1204;p.z=HM.z;p.name=T.atYours;p.key=(T.atYours+" "+K.name).toLowerCase();}}return L;});
/* ================= every frame, after the night page has moved everybody ================= */
wrapF(RWMO,"frame",(g,a)=>{g.apply(RWMO,a);const S=a[0],dt=Math.max(0,a[1]||0);if(!live(S)||!S.dn)return;try{step(S,dt);}catch(e){S.errors&&S.errors.push("dancer "+(e&&e.stack||e));}});
const onStage=(S,w)=>!!(w.shown&&w.k==="placesunbird"&&S.nt.room===S.W.nt.sunbird&&D.show(S.nt.s.tod)==="on"&&!(S.nt.talk&&S.nt.talk.id===ID));
function step(S,dt){const Q=S.nt,s=Q.s,w=Q.w[ID],p=w.p,me=RWMO.me(S),P=S.W.nt.sunbird,R=S.dn;R.t+=dt;R.stage=0;
 /* the show: on her podium, or between sets at the bar or at his booth */
 if(w.shown&&w.k==="placesunbird"&&!(Q.talk&&Q.talk.id===ID)&&P){const sh=D.show(s.tod),uv=P.uv(me.x,me.z),V=P.vip,inV=S.mode==="walk"&&N.hasVip(s,P)&&uv[0]>V.u0&&uv[1]>V.v0,q=D.at(S.W,sh,inV);
  const d=hyp(q[0]-p.x,q[1]-p.z);if(d>0.25&&sh!=="on"&&R.sh===sh){const st=Math.min(d,1.5*dt);p.x+=(q[0]-p.x)/d*st;p.z+=(q[1]-p.z)/d*st;p.st="walk";p.real=dt>0?1.5:0;p.yaw+=aw(Math.atan2(q[0]-p.x,q[1]-p.z)-p.yaw)*Math.min(1,dt*8);w.clip=null;}
  else{if(d>0.25){p.x=q[0];p.z=q[1];}p.st="idle";p.real=0;const near=hyp(p.x-me.x,p.z-me.z);if(sh==="on"){w.clip=[D.move(Q.bt),Q.bt,0.5,{y:q[3]}];p.yaw+=aw(q[2]-p.yaw)*Math.min(1,dt*5);R.stage=1;R.sy=q[3];}
   else{w.clip=near<4.2&&S.mode==="walk"?null:["fdrink",null,0.9];p.yaw+=aw((near<4.2&&S.mode==="walk"?Math.atan2(me.x-p.x,me.z-p.z):q[2])-p.yaw)*Math.min(1,dt*5);}}
  if(R.sh!==sh){if(R.sh&&Q.room===P)note(S,sh==="on"?T.show:T.breakT,true);R.sh=sh;}if(inV&&!R.vipSaid&&sh==="break"){R.vipSaid=1;note(S,T.vipCome,true);}if(!inV)R.vipSaid=0;}
 else R.sh=null;
 /* the pick-up: she waits by his door, then walks to the passenger door */
 if(w.walkTo&&w.shown&&!w.ride){const c=S.car,go=S.mode==="drive"&&Math.abs(c.v)<1.5&&hyp(c.x-p.x,c.z-p.z)<16;if(!go){w.walkTo=null;}else{const q=w.walkTo,d=hyp(q[0]-p.x,q[1]-p.z);if(d>0.05){const st=Math.min(d,1.6*dt);p.x+=(q[0]-p.x)/d*st;p.z+=(q[1]-p.z)/d*st;p.st="walk";p.real=dt>0?1.6:0;p.yaw+=aw(Math.atan2(q[0]-p.x,q[1]-p.z)-p.yaw)*Math.min(1,dt*8);}if(!R.walkSaid){R.walkSaid=1;note(S,T.walks,true);}}}
 else R.walkSaid=0;
 const d=s.date,withHer=d&&d.id===ID&&d.st!=="pick";
 if(d&&d.id===ID&&d.st==="pick"){if(!R.waitSaid){R.waitSaid=1;R.pickT=0;note(S,T.waits,true);}R.pickT+=dt;
  /* on his way in a car with a roof: one tip names the roadster. Never more than that; a motorcycle or the roadster itself gets nothing */
  if(!R.openSaid&&R.pickT>4&&S.mode==="drive"&&D.closed(S.car.id)&&B&&RWMO.has(S,B.ID)){R.openSaid=1;note(S,T.openTip,true);}}
 else{R.waitSaid=0;R.openSaid=0;}
 /* the ride: what she sees and says */
 if(withHer&&w.ride&&S.mode==="drive"){if(!R.ride){R.ride=1;R.rt=0;R.lv=0;D.rideStart(s);const bike=(RWS.BIKES||[]).includes(S.car.id);note(S,bike?T.bike:T.seat,true);}R.rt+=dt;const t=R.rt,c=S.car,C=S.cr,v=Math.abs(c.v)*2.237;
  let line=null;const lv=C?C.level:0;if(lv>R.lv&&lv>0)line=D.chat(s,"chaseOn",t);else if(lv===0&&R.lv>0)line=D.chat(s,"chaseOff",t);R.lv=lv;
  if(!line&&R.bump>0){R.bump=0;line=D.chat(s,"crash",t);}
  if(!line&&t>2&&(S.frame%30===0)){const W_=S.W;let ctx=null;if(t<6)ctx="start";else if(Math.abs(c.x)<12&&c.z>745&&c.z<995)ctx="bridge";else if(W_.nt.beach(c.x,c.z)||c.x>1222&&c.x<1380&&c.z>700&&c.z<800)ctx="beach";else if(hyp(c.x-N.VIEW.see[0],c.z-N.VIEW.see[1])<70)ctx="view";else if(W_.nt.sites.some(q=>q.kind==="club"&&hyp(c.x-q.gate[0],c.z-q.gate[1])<45))ctx="club";else if(v>95)ctx="fast";else if(v>55&&onHwy(S,c))ctx="hwy";else if(v<12&&t>30)ctx="slow";if(ctx)line=D.chat(s,ctx,t);}
  if(line)say(S,line);}
 else if(R.ride){R.ride=0;}
 actsStep(S);
}
const onHwy=(S,c)=>{const q=RWS.nearestEdge&&RWS.nearestEdge(S.W,c.x,c.z);return!!(q&&q.E&&q.E.cls==="hwy");};
/* a bump while she rides: the life events already tell her (rw_night.js); this only remembers it for a word on the ride */
wrapF(RWL,"event",(g,a)=>{const S=a[0],e=a[1];if(live(S)&&S.dn&&S.dn.ride&&(e.k==="crash"||e.k==="traffic")&&(e.lv||0)>=1)S.dn.bump=1;return g.apply(RWL,a);});
/* ================= she gets in: the walk to the passenger door first ================= */
/* the passenger side is his right: forward is (sin yaw, cos yaw), right is (-cos yaw, sin yaw) */
const doorOf=c=>{const bike=(RWS.BIKES||[]).includes(c.id),r=bike?0.9:1.35;return[c.x-Math.cos(c.yaw)*r-Math.sin(c.yaw)*0.2,c.z+Math.sin(c.yaw)*r-Math.cos(c.yaw)*0.2];};
wrapF(N,"pick",(g,a)=>{const s=a[0],d=s.date,S=window.RW&&RW.S;if(!d||d.id!==ID||!S||!live(S)||S.mode!=="drive")return g.apply(N,a);const w=S.nt.w[ID],q=doorOf(S.car);if(hyp(w.p.x-q[0],w.p.z-q[1])>0.5){w.walkTo=q;return false;}w.walkTo=null;return g.apply(N,a);});
/* ================= the seat beside him (D.seat in rw_dancer_sim.js), the costume, the feathers, her eyes on the ride ================= */
wrapF(RWP,"frame",(g,a)=>{const S=a[0],dt=Math.max(0,a[1]||0),w=live(S)&&S.nt.w[ID];if(!w)return g.apply(RWP,a);
 const rideOn=w.ride&&S.mode==="drive"&&!w.shown;let seat=null;const c=S.car,bike=rideOn&&(RWS.BIKES||[]).includes(c.id);
 if(rideOn){seat=D.seat(c.id);if(!bike&&!seat[2])seat=null;}
 if(seat){const p=w.p,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),lx=-Math.cos(c.yaw),lz=Math.sin(c.yaw),lat=bike?0:seat[1],lon=bike?-0.55:seat[3];
  p.x=c.x+lx*lat+fx*lon;p.z=c.z+lz*lat+fz*lon;p.yaw=c.yaw;p.st="idle";p.real=0;p.v=0;w.fig=null;w.clip=["fsitT",null,0.6,{sit:1,y:bike?0.5:seat[0]}];w.shown=1;}
 try{return g.apply(RWP,a);}finally{if(seat)w.shown=0;try{after(S,w,dt,!!seat&&!bike);}catch(e){S.errors&&S.errors.push("dancer draw "+(e&&e.stack||e));}}});
/* after her pose is written: the sequins on her clothes, the glow of the spotlight, the feathers on the podium, her head turned to him in the open car */
function after(S,w,dt,seated){const F=S.fk,R=S.dn;if(!F||!R)return;const by=F.by[K.who];if(by&&!by.kira)costume(by);
 const stage=!!(R.stage&&w.shown),lounge=w.shown&&w.k==="placesunbird";SEQ.value=lounge?1:0;if(by)by.sw.uGlow.value+=((stage?0.7:0)-by.sw.uGlow.value)*Math.min(1,dt*4);
 const an=F.an.get(w.p);
 if(seated&&an&&B&&B.isOpen(S.car.id)){const ph=R.rt%9,want=ph>5.5&&ph<8?0.62:0;R.la+=(want-R.la)*Math.min(1,dt*3);if(Math.abs(R.la)>0.01)turnHead(S,an,R.la);}else R.la=0;
 feathers(S,w,an,stage,dt);}
/* the head bone is a leaf of the skeleton: its row in the pose picture can be turned on its own, about its joint, in her own frame (x left, z forward) */
function turnHead(S,an,ang){const F=S.fk.data,m=an.m,r=an.row*NB*12+HEAD*12,bp=m.bp,px=bp[HEAD*3],py=bp[HEAD*3+1],pz=bp[HEAD*3+2],A=F[r],Bq=F[r+1],C=F[r+2],D1=F[r+4],E=F[r+5],G=F[r+6],H=F[r+8],I=F[r+9],J=F[r+10];
 const gx=A*px+Bq*py+C*pz+F[r+3],gy=D1*px+E*py+G*pz+F[r+7],gz=H*px+I*py+J*pz+F[r+11],c=Math.cos(ang),s=Math.sin(ang);
 const a2=c*A+s*H,b2=c*Bq+s*I,c2=c*C+s*J,h2=-s*A+c*H,i2=-s*Bq+c*I,j2=-s*C+c*J;
 F[r]=a2;F[r+1]=b2;F[r+2]=c2;F[r+3]=gx-(a2*px+b2*py+c2*pz);F[r+7]=gy-(D1*px+E*py+G*pz);F[r+8]=h2;F[r+9]=i2;F[r+10]=j2;F[r+11]=gz-(h2*px+i2*py+j2*pz);}
/* where a bone's joint is right now, in her own frame, read back from the pose picture; and the way that bone faces (its forward, as a yaw) */
function joint(S,an,b,o){const F=S.fk.data,bp=an.m.bp,r=an.row*NB*12+b*12,px=bp[b*3],py=bp[b*3+1],pz=bp[b*3+2];o.x=F[r]*px+F[r+1]*py+F[r+2]*pz+F[r+3];o.y=F[r+4]*px+F[r+5]*py+F[r+6]*pz+F[r+7];o.z=F[r+8]*px+F[r+9]*py+F[r+10]*pz+F[r+11];o.yaw=Math.atan2(F[r+2],F[r+10]);return o;}
/* ---------- the costume: gold sequins where her clothes are (the tinted part of her picture), twinkling with the beat; plum between the sequins ---------- */
const SEQ={value:0};
const SEQ_GLSL="{if(uSeq>0.5&&vPk.y>0.5){vec3 nn=abs(normalize(vWN));vec3 r=vPr*72.0;vec2 q=nn.y>0.6?r.xz:nn.x>nn.z?r.zy:r.xy;vec2 g=floor(q);float h=fract(sin(dot(g,vec2(12.9898,78.233)))*43758.5453),h2=fract(h*91.7+uNt*0.21);vec2 f=fract(q)-0.5;float disc=1.0-smoothstep(0.30,0.47,length(f));vec3 gold=vec3(0.98,0.74,0.26),plum=vec3(0.36,0.06,0.17);vec3 c=mix(plum,gold,0.72+0.28*h)*(0.85+0.45*h);float tw=pow(h2,16.0)*2.2;diffuseColor.rgb=mix(plum*0.9,c+vec3(tw),disc);}}";
function costume(by){by.kira=1;const mat=by.mesh[0].material,prev=mat.onBeforeCompile,pk=mat.customProgramCacheKey;
 mat.onBeforeCompile=s=>{if(prev)prev(s);s.uniforms.uSeq=SEQ;s.fragmentShader=s.fragmentShader.replace("uniform float uSwim,uGlow;","uniform float uSwim,uGlow,uSeq;").replace("diffuseColor.rgb*=1.0+uGlow;}","diffuseColor.rgb*=1.0+uGlow;}"+SEQ_GLSL);};
 mat.customProgramCacheKey=()=>(pk?pk.call(mat):"")+"kira";mat.needsUpdate=true;}
/* ---------- the feathers: a fan at her hips and a plume on her head, gold with plum tips, like the sequins. Meshes that follow her bones; only on the podium ---------- */
let FE=null;
function featherTex(){const c=document.createElement("canvas");c.width=64;c.height=256;const x=c.getContext("2d");x.clearRect(0,0,64,256);
 for(let y=0;y<256;y++){const t=y/256,hw=Math.sin(Math.PI*Math.pow(t,0.7))*26+2,a=1-Math.pow(Math.max(0,(t-0.55)/0.45),2)*0.7;const g=x.createLinearGradient(32-hw,0,32+hw,0);g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(0.18,"rgba(255,255,255,"+(a*0.85).toFixed(2)+")");g.addColorStop(0.5,"rgba(255,255,255,"+a.toFixed(2)+")");g.addColorStop(0.82,"rgba(255,255,255,"+(a*0.85).toFixed(2)+")");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(32-hw,y,hw*2,1);}
 x.globalCompositeOperation="destination-out";x.fillStyle="rgba(0,0,0,0.5)";for(let i=0;i<70;i++){const y=20+i*3.3,hw=Math.sin(Math.PI*Math.pow(y/256,0.7))*26+2;x.fillRect(32-hw,y,hw*2-(i%3)*4,1);}
 x.globalCompositeOperation="source-over";x.fillStyle="rgba(120,70,20,0.9)";x.fillRect(30,0,4,250);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;}
function feathersBuild(S){const T=THREE,tex=featherTex(),G=new T.Group(),mk=col=>new T.MeshBasicMaterial({map:tex,color:new T.Color(col).convertSRGBToLinear(),transparent:true,alphaTest:0.25,side:T.DoubleSide,depthWrite:false,fog:false}),gold=mk("#f0c050"),plum=mk("#b0305a"),tip=mk("#7a1838");
 const geo=new T.PlaneGeometry(0.19,0.66).translate(0,0.33,0),fan=new T.Group(),head=new T.Group();
 for(let i=-4;i<=4;i++){const a=i*0.21,m=new T.Mesh(geo,i%2?plum:gold);m.rotation.z=-a;m.position.set(Math.sin(a)*0.05,0.04,0);m.scale.setScalar(1-Math.abs(i)*0.06);fan.add(m);const e=new T.Mesh(new T.PlaneGeometry(0.19,0.2).translate(0,0.56,0.004),tip);e.rotation.z=-a;e.position.copy(m.position);e.scale.copy(m.scale);fan.add(e);}
 fan.rotation.x=0.35;fan.position.set(0,0.1,-0.11);G.add(fan);
 for(let i=-1;i<=1;i++){const m=new T.Mesh(geo,i?gold:plum);m.scale.setScalar(0.55-Math.abs(i)*0.08);m.rotation.z=-i*0.42;m.rotation.x=-0.35;head.add(m);}head.position.set(0,0.11,-0.03);G.add(head);
 G.renderOrder=8;G.visible=false;S.scene.add(G);return FE={G,fan,head,v:new T.Vector3(),m:new T.Matrix4(),q:new T.Quaternion(),e:new T.Euler(),s:new T.Vector3(),j:{x:0,y:0,z:0,yaw:0},S};}
function feathers(S,w,an,stage,dt){if(FE&&FE.S!==S){FE=null;}if(!stage||!an||!an.vis){if(FE)FE.G.visible=false;return;}const f=FE||feathersBuild(S),T=THREE;
 f.m.compose(f.v.set(w.p.x,an.y,w.p.z),f.q.setFromEuler(f.e.set(0,w.p.yaw,0)),f.s.setScalar(an.sc||1));f.G.visible=true;f.G.matrixAutoUpdate=false;f.G.matrix.identity();f.G.matrixWorld.identity();
 const hip=joint(S,an,PEL,f.j);f.fan.position.set(hip.x,hip.y+0.1,hip.z-0.11);f.fan.rotation.set(0.35,hip.yaw,0,"YXZ");f.fan.updateMatrix();
 const hd=joint(S,an,HEAD,f.j);f.head.position.set(hd.x,hd.y+0.11,hd.z-0.03);f.head.rotation.set(0,hd.yaw,0);f.head.updateMatrix();
 f.G.matrix.copy(f.m);f.G.matrixWorld.copy(f.m);}   // the group's matrix is hers; the fan and the plume update under it as usual
/* ================= the follow spot: the sixth of the club's moving lights stands still on her podium while she is on ================= */
if(window.RWND)wrapF(RWND,"lights",(g,a)=>{g.apply(RWND,a);try{spot(a[0],a[1],a[2]);}catch(e){a[0].errors&&a[0].errors.push("dancer spot "+(e&&e.stack||e));}});
function spot(S,Q,p){const R=S.dn,w=live(S)&&S.nt.w[ID];if(!w||!R||!R.stage||!p||p.id!=="sunbird")return;const r=Q.rooms&&Q.rooms.sunbird,U=RWND.U,O=Q.O;if(!r||!r.beam||!O||!Q.dn||!Q.dv||!U.uNs.value)return;
 const i=5,A=r.beam.geometry.attributes.aC.array,x=w.p.x,z=w.p.z,fy=RWS.heightAt(S.W,x,z)+(R.sy||0),c=r.p.at(0,12),dx0=c[0]-x,dz0=c[1]-z,l0=hyp(dx0,dz0)||1,fx=x+dx0/l0*1.5,fz=z+dz0/l0*1.5,y0=r.p.h-0.5;
 const dx=x-fx,dy=fy-y0,dz=z-fz,L=hyp(dx,dy,dz);O.position.set(fx,y0,fz);O.quaternion.setFromUnitVectors(Q.dn,Q.dv.set(dx/L,dy/L,dz/L));O.scale.set(0.95,L,0.95);O.updateMatrix();r.beam.setMatrixAt(i,O.matrix);
 const on=S.rm?0.7:1;A[i*3]=1.0*on;A[i*3+1]=0.9*on;A[i*3+2]=0.72*on;r.beam.instanceMatrix.needsUpdate=r.beam.geometry.attributes.aC.needsUpdate=true;r.beam.visible=true;
 U.uNs.value[i].set(x,z,1.25,2.6);U.uNc.value[i].set(1.0,0.9,0.72);}
/* ================= the camera while he watches the show: a step to his side and a little up, eyes on her, so he does not stand in his own picture ================= */
wrapF(RWMO,"cam",(g,a)=>{const[S,dt]=a,R=S.dn,c=S.cam;if(R&&R.co)c.position.sub(R.co);const r=g.apply(RWMO,a);if(!R)return r;
 const w=live(S)&&S.nt.w[ID],Q=S.nt,P=S.W.nt.sunbird;let want=0,p=null;
 if(r===true&&w&&S.mode==="walk"&&Q.room===P&&!Q.talk&&!Q.seat&&!Q.dance&&onStage(S,w)){p=w.p;const m=S.walk,dx=p.x-m.x,dz=p.z-m.z,d=hyp(dx,dz);if(d>1.5&&d<16&&Math.abs(aw(Math.atan2(dx,dz)-m.yaw))<1.05)want=1;}
 R.ck=R.ck==null?0:R.ck+((want-R.ck)*Math.min(1,dt*(want?2.2:3)));const k=R.ck;if(k<0.002||!p){R.co=null;return r;}
 const T=THREE,rx=-Math.cos(S.cy),rz=Math.sin(S.cy),m=S.walk,side=(p.x-m.x)*rx+(p.z-m.z)*rz>0?-1:1,co=R.co||(R.co=new T.Vector3());co.set(rx*side*1.15*k,0.4*k,rz*side*1.15*k);c.position.add(co);
 const sN=Math.sin(S.cy),kN=Math.cos(S.cy),lk=R.lk||(R.lk=new T.Vector3()),hy=RWS.heightAt(S.W,p.x,p.z)+(R.sy||0)+0.95,u=k*0.85;lk.set(c.position.x+sN*20,c.position.y-2.2,c.position.z+kN*20);lk.x+=(p.x-lk.x)*u;lk.y+=(hy-lk.y)*u;lk.z+=(p.z-lk.z)*u;c.lookAt(lk);return r;});
/* ================= what he can do: tip the show, take her home. The night page draws its own row of actions (#ntActs); these are added to it ================= */
function acts(S){const Q=S.nt,s=Q.s,w=Q.w[ID],P=S.W.nt.sunbird,d=s.date,L=[];if(S.sheet||S.mapOn||S.fall||Q.fade||Q.dance||Q.talk||S.cr&&S.cr.over)return L;
 if(S.mode==="walk"&&Q.room===P&&w.shown&&w.k==="placesunbird"&&D.show(s.tod)==="on"&&!Q.seat){const uv=P.uv(S.walk.x,S.walk.z);if(Math.abs(uv[0])<6&&uv[1]>12&&uv[1]<17.6)L.push({k:"tip",t:T.tip.replace("#",money(W.price.tip)),i:IC.tip,f:()=>{const r=D.tip(s);if(r.no==="short")return note(S,X.ui.dear.replace("#",money(W.price.tip-s.wallet.c)));if(r.no)return;Q.dirty=1;if(GPA.ctx&&GPA.ctx.state==="running")GPA.noise(0.06,0.12,3200);say(S,W.tipSays[r.i],3200);}});}
 if(S.mode==="drive"&&d&&d.id===ID&&d.st!=="pick"&&w.ride&&Math.abs(S.car.v)<1.5&&!(S.cr&&S.cr.level>0))L.push({k:"dhome",t:T.home,i:IC.home,f:()=>takeHome(S)});
 return L;}
function actsStep(S){const R=S.dn,e=$("ntActs");if(!e||S.frame%6)return;const L=acts(S),key=L.map(q=>q.k).join("|"),mine=e.querySelectorAll("[data-dn]");R.acts=L;
 if(key!==R.ak||mine.length!==L.length){R.ak=key;mine.forEach(b=>b.remove());for(const q of L)e.insertAdjacentHTML("beforeend",'<button data-dn="'+q.k+'" class="ac">'+q.i+'<b>'+E(q.t)+'</b></button>');e.querySelectorAll("[data-dn]").forEach(b=>b.onclick=ev=>{ev.stopPropagation();const q=(R.acts||[]).find(z=>z.k===b.dataset.dn);if(q)q.f();});}
 if(L.length)$("rw").classList.add("nt-act");else if(!e.querySelector("[data-a]"))$("rw").classList.remove("nt-act");}
function takeHome(S){const Q=S.nt,s=Q.s;if(!s.date||s.date.id!==ID||Q.fade)return;const r=N.bye(s,"night");if(!r)return;const f=$("rwFade"),c=$("ntCap");Q.fade=1;S.paused=true;f.classList.add("on","mo-slow");c.textContent=T.homeCap;c.classList.add("on");say(S,W.ride.home[0]);
 Q.ft=setTimeout(()=>{if(RW.S!==S)return;Q.w[ID].shown=0;Q.w[ID].ride=0;Q.dirty=1;O.save(S);Q.ft=setTimeout(()=>{if(RW.S!==S)return;S.paused=false;S.last=null;Q.fade=0;c.classList.remove("on");f.classList.remove("on","mo-slow");note(S,K.name+": "+K.rate[r.rate],r.rate!=="bad");},1500);},900);}
D.info=S=>live(S)?{show:D.show(S.nt.s.tod),ride:S.dn&&S.dn.ride,k:S.nt.w[ID].k,shown:S.nt.w[ID].shown,walkTo:!!S.nt.w[ID].walkTo,stage:!!(S.dn&&S.dn.stage),move:S.nt.w[ID].clip&&S.nt.w[ID].clip[0],cam:S.dn?+(S.dn.ck||0).toFixed(2):0,look:S.dn?+(S.dn.la||0).toFixed(2):0,seq:SEQ.value,feathers:!!(FE&&FE.G.visible)}:null;
})();
