/* rw_chase2.js - Adult Real World only (job 1230): police fights he can win. The rules are in rw_crime_sim.js behind K.opt.chase2; this file turns
   that on, draws what is new (the fire button in the car, the countdown, the helicopter light, the "You got away" card) and tells the rules what
   it can see: is he under a roof, in the air, on his own plot. Loaded after rw_crime.js, rw_jet_adult.js and rw_take.js. Switch: RW_VER.on.chase2. */
(function(){"use strict";
const on=k=>window.RW_VER&&RW_VER.on[k];if(!window.RWK||!window.RWCR||!window.RWMO||!on("crime")||!on("police")||!on("chase2"))return;
const K=RWK,D={v:1},$=id=>document.getElementById(id),hyp=Math.hypot,cl=(v,a,b)=>v<a?a:v>b?b:v,wrapF=(o,k,f)=>{const g=o[k];o[k]=function(...a){return f.call(this,g,a);};};window.RWC2=D;K.opt.chase2=1;
const T=D.T={lost:"They lost you. Stay hidden",close:"Police close by",secs:"# s",away:"You got away",stars:"# stars",star1:"1 star",best:"Your best escape so far",wave:"They are regrouping. Run",tired:"They are out of breath. Keep going",heliOff:"The helicopter is going to refuel",tyre:"Tyre out",flat:"Their car is done",engine:"Engine out",
 swap:"They are looking for the other car",paint:"New colour. They have lost you",home:"Safe house. Stay in until they give up",heli:"Helicopter. Get under a roof",jet:"They can see the jet pack. The search does not end while you fly",fire:"Fire",ways:"Break line of sight and hide. Swap cars. Repaint. Go home."};
const live=S=>S&&S.cr&&S.X&&!S.crOff,money=n=>RWMO.money(n),toast=(S,t)=>{try{RWUI.toast(S,t);}catch(e){RWUI.note(S,t);}},note=(S,t,g)=>RWUI.note(S,t,g);
const STAR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.600l2.900 6 6.500.900-4.700 4.600 1.100 6.500L12 17.500l-5.800 3.100 1.100-6.500L2.600 9.500l6.500-.900z" fill="currentColor"/></svg>';

/* ================= what the rules cannot see for themselves ================= */
const BR=window.RW_MAP&&RW_MAP.koraBridge;
function cover(S,me){if(S.jet&&S.jet.q&&S.jet.q.roof)return 1;if(S.nt&&S.nt.room)return 1;const W=S.W;if(W.home&&W.home.rooms&&W.home.rooms(me.x,me.z))return 1;for(const p of W.cr||[])if(p.kind!=="station"&&p.inside(me.x,me.z))return 1;
 if(BR&&Math.abs(me.x-BR.x)<BR.hw&&me.z>BR.z0&&me.z<BR.z1&&(me.y==null?RWS.heightAt(W,me.x,me.z):me.y)<BR.h-1.5)return 1;return 0;}
wrapF(K,"step",(g,a)=>{const S=RW.S,C=a[0],x=a[1];if(S&&S.cr===C&&live(S)&&x){const me=x.mode==="walk"?x.walk:x.car;x.air=!!(window.RWJD&&RWJD.up(S));x.cover=cover(S,me);x.home=!!(S.W.home&&S.W.home.lot(me.x,me.z));
  const Q=S.c2;if(Q){if(x.home&&C.level>0&&C.pol==="search"&&!Q.homeSaid){Q.homeSaid=1;toast(S,T.home);}if(!C.level)Q.homeSaid=0;
   // another car while they look for him: they look for the old one
   const key=S.bw&&S.bw.cur?S.bw.cur:"own:"+S.car.id;if(x.mode==="drive"){if(Q.carKey!==undefined&&Q.carKey!==key&&C.level>0&&C.pol==="search")K.swap(C);Q.carKey=key;}}}
 return g.apply(K,a);});
wrapF(RWMO,"usePaint",(g,a)=>{const r=g.apply(RWMO,a),S=a[0];if(a[2]&&S&&S.cr&&live(S))K.paint(S.cr);return r;});

/* ================= start ================= */
wrapF(RWMO,"init",(g,a)=>{g.apply(RWMO,a);const S=a[0];if(!S.cr)return;S.c2={k:{},best:S.cr.stats.best||0,win:0};});
/* what happens, before rw_crime.js takes the events away */
function peek(S){const C=S.cr,Q=S.c2;for(const e of C.ev){if(e.c2)continue;e.c2=1;   /* seen once, whoever empties the list later */
  if(e.k==="clear"&&e.lv){Q.win={lv:e.lv,loot:e.loot,best:e.lv>Q.best,t:0};Q.best=Math.max(Q.best,e.lv);}
  else if(e.k==="lost")toast(S,T.lost);else if(e.k==="wave")toast(S,T.wave);else if(e.k==="tyre")note(S,e.n>=2?T.flat:T.tyre,true);else if(e.k==="wreck"&&C.level)note(S,T.engine,true);else if(e.k==="swap")toast(S,T.swap);else if(e.k==="paint")toast(S,T.paint);else if(e.k==="heli")toast(S,T.heli);else if(e.k==="heliOff")toast(S,T.heliOff);else if(e.k==="tired"&&C.t-(Q.tiredT||-99)>20){Q.tiredT=C.t;toast(S,T.tired);}}}

/* ================= the helicopter: a light on the ground and a blinking dot high up ================= */
function heliMake(S){const T3=THREE,Q=S.c2,cv=document.createElement("canvas");cv.width=cv.height=128;const x=cv.getContext("2d"),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(255,246,214,.95)");g.addColorStop(0.55,"rgba(255,236,180,.45)");g.addColorStop(1,"rgba(255,230,160,0)");x.fillStyle=g;x.fillRect(0,0,128,128);const tx=new T3.CanvasTexture(cv);
 const lm=new T3.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,blending:T3.AdditiveBlending,opacity:0.9});lm.toneMapped=false;lm.userData.lin=1;const disc=new T3.Mesh(new T3.PlaneGeometry(1,1).rotateX(-Math.PI/2),lm);disc.renderOrder=5;disc.visible=false;S.scene.add(disc);
 const dm=new T3.SpriteMaterial({color:0xff3b30,transparent:true,depthWrite:false});dm.toneMapped=false;dm.userData.lin=1;const dot=new T3.Sprite(dm);dot.scale.set(2.2,2.2,1);dot.visible=false;S.scene.add(dot);
 const bm=new T3.MeshBasicMaterial({color:0x14171c});bm.userData.lin=1;const body=new T3.Mesh(new T3.BoxGeometry(2.6,1.2,7),bm);body.visible=false;S.scene.add(body);Q.heli={disc,dot,body,ph:0};}
function heliStep(S,dt){const Q=S.c2,C=S.cr,h=K.heliAt(C);if(!Q.heli){if(!h)return;heliMake(S);}const H=Q.heli;H.disc.visible=H.dot.visible=H.body.visible=!!h;if(!h)return;
 const me=RWMO.me(S),y=RWS.heightAt(S.W,h.x,h.z);H.ph+=dt;const r=h.has?9:13;H.disc.position.set(h.x,y+0.12,h.z);H.disc.scale.set(r*2,1,r*2);H.disc.material.opacity=(h.has?0.95:0.55)*(0.55+0.45*Math.max(S.life?S.life.night:0,0.3));
 const by=y+78+Math.sin(H.ph*0.7)*2,ang=Math.atan2(me.x-h.x,me.z-h.z);H.body.position.set(h.x-Math.sin(ang)*12,by,h.z-Math.cos(ang)*12);H.body.rotation.set(0,ang,0);H.dot.position.set(H.body.position.x,by+1.2,H.body.position.z);H.dot.visible=(H.ph*2.4%1)<0.5;
 const d=hyp(h.x-me.x,h.z-me.z);if(S.frame%4===0&&typeof GPA==="object"&&GPA.ctx&&GPA.ctx.state==="running"&&!S.paused&&d<260)GPA.noise(0.07,0.06*Math.pow(1-d/260,1.5),150);}

/* ================= each frame ================= */
wrapF(RWMO,"frame",(g,a)=>{const[S,dt]=a;if(live(S)&&S.c2)peek(S);g.apply(RWMO,a);if(!live(S)||!S.c2)return;const Q=S.c2;if(!Q.ui){Q.ui=1;ui(S);}winStep(S,dt);if(!S.crS||!S.crS.rooms)return;heliStep(S,dt);hud(S,dt);});
/* the "You got away" card: three seconds, whatever else the page is doing (a room, a fade, the map) */
function winStep(S,dt){const Q=S.c2,k=Q.k;if(Q.win){Q.win.t+=dt;if(Q.win.t>3.2||Q.win.t>0.2&&(S.sheet||S.mapOn)){Q.win=null;$("c2Win").classList.remove("on");}else if(!k.win){const w=Q.win;k.win=1;$("c2Win").innerHTML='<h2>'+T.away+'</h2><div>'+[1,2,3,4,5].map(i=>'<i'+(i<=w.lv?' class="on"':"")+'>'+STAR+'</i>').join("")+'</div><p>'+(w.lv===1?T.star1:T.stars.replace("#",w.lv))+(w.loot?' · +'+money(w.loot):"")+'</p>'+(w.best?'<small>'+T.best+'</small>':"");$("c2Win").classList.add("on");}}else k.win=0;}
function hud(S,dt){const Q=S.c2,C=S.cr,k=Q.k,rw=$("rw"),set=(id,v,f)=>{if(k[id]!==v){k[id]=v;f(v);}};
 if(S.frame%6)return;const srch=C.level>0&&C.pol==="search"&&!C.over,left=srch?Math.max(0,Math.ceil(K.SEARCH[C.level]-C.hideT)):-1;
 set("cd",srch?left+(S.crS.nr?"c":"h"):"",v=>{const e=$("crStar");if(!e)return;const s=e.children[1];if(!v)return;s.innerHTML=(S.crS.nr?T.close:T.lost)+'<span class="c2cd">'+T.secs.replace("#",left)+'</span>';});
 const gun=!!K.WPN[C.p.w].mag||C.p.own.length>1,drv=S.mode==="drive"&&gun&&!S.sheet&&!S.mapOn&&!C.over&&!(S.nt&&S.nt.fade);set("fb",drv?1:0,v=>$("c2F").classList.toggle("on",!!v));
 if(drv){const p=C.p,w=K.WPN[p.w];set("am",w.mag?p.mag[p.w]+"/"+p.res[p.w]:"",v=>{$("c2F").lastChild.textContent=v;});set("tg",p.tgt?1:0,v=>$("c2F").classList.toggle("hot",!!v));}}

/* ================= the fire button in the car ================= */
function ui(S){const rw=$("rw"),I=S.crI,C=S.cr;css();rw.classList.add("c2");rw.insertAdjacentHTML("beforeend",'<button id="c2F" aria-label="'+T.fire+'"><span></span><b></b></button><div id="c2Win" role="status" aria-live="polite"></div>');
 const b=$("c2F");b.firstChild.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM12 2.500v5M12 16.500v5M2.500 12h5M16.500 12h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
 S.on(b,"touchstart",ev=>{if(ev.cancelable)ev.preventDefault();},{passive:false});S.on(b,"contextmenu",ev=>ev.preventDefault());let pid=null;
 S.on(b,"pointerdown",ev=>{ev.preventDefault();GPA.init();I.touch=ev.pointerType==="touch";pid=ev.pointerId;try{b.setPointerCapture(ev.pointerId);}catch(e){}const p=C.p;if(!K.WPN[p.w].mag){const g=p.own.filter(k=>K.WPN[k].mag).pop();if(g)K.draw(C,g);}I.fire=1;I.latch=1;b.classList.add("dn");});
 for(const t of["pointerup","pointercancel","lostpointercapture"])S.on(b,t,ev=>{if(pid!==ev.pointerId)return;pid=null;I.fire=0;b.classList.remove("dn");});
 S.on(window,"keydown",ev=>{if(S.mode!=="drive"||S.sheet||S.mapOn||S.paused||/INPUT|TEXTAREA/.test((ev.target||{}).tagName||""))return;if(ev.key.toLowerCase()==="j"){I.keys.j=1;if(!ev.repeat)I.latch=1;I.touch=false;}});}
D.info=function(S){S=S||RW.S;const C=S&&S.cr;if(!C||!S.c2)return null;const h=K.heliAt(C);return{on:1,wave:C.wave,gapOn:C.gapOn,gapT:+C.gapT.toFixed(1),heli:h&&{x:Math.round(h.x),z:Math.round(h.z),has:h.has},air:C.air,cover:C.cover,home:C.home,best:C.stats.best,tyres:C.stats.tyres,waves:C.stats.waves,fire:$("c2F")&&$("c2F").classList.contains("on"),win:!!S.c2.win,tgt:C.p.tgt?(C.p.tgt.cop?"car":"officer"):""};};

/* the rw-drive rule hides .walk-only things; the fire button is its own thing and sits left of the speed dial, above the pedals */
let cssDone=0;function css(){if(cssDone)return;cssDone=1;const s=document.createElement("style"),F="system-ui,-apple-system,Helvetica";s.textContent=`
#c2F{position:absolute;z-index:3;right:calc(146px + var(--sr));bottom:calc(166px + var(--sb));width:72px;height:72px;display:none;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0;border:0;border-radius:50%;background:rgba(20,23,31,.82);color:#fff;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.22);font:600 13px/1.1 ${F};font-variant-numeric:tabular-nums;touch-action:none;pointer-events:auto;-webkit-user-select:none;user-select:none}
#c2F.on{display:flex}#c2F:not(.on){display:none!important}#rw:not(.rw-drive) #c2F,#rw:has(#rwSheet.on) #c2F,#rw:has(#rwMap.on) #c2F,#rw:has(#crOver.on) #c2F{display:none!important}#c2F svg{width:30px;height:30px;display:block}#c2F.hot{box-shadow:inset 0 0 0 2.5px #ff8c00}#c2F.on.hot svg{color:#ff8c00}#c2F.dn{background:#ff8c00;color:#1a0f00}
.c2cd{display:block;margin-top:2px;font-size:17px;font-variant-numeric:tabular-nums}
#c2Win{position:absolute;z-index:6;left:50%;top:calc(236px + var(--st));transform:translate(-50%,-8px);width:min(300px,calc(100vw - 32px));padding:16px 18px 14px;border-radius:18px;background:rgba(20,23,31,.94);color:#fff;text-align:center;opacity:0;visibility:hidden;transition:opacity .25s,transform .25s,visibility 0s .25s;pointer-events:none;font:600 16px/1.3 ${F}}#c2Win.on{opacity:1;visibility:visible;transform:translate(-50%,0);transition:opacity .25s,transform .25s}
#c2Win h2{margin:0 0 8px;font:700 26px/1.1 ${F}}#c2Win div{display:flex;justify-content:center;gap:4px}#c2Win i{display:block;width:28px;height:28px;color:rgba(255,255,255,.2)}#c2Win i.on{color:#ffb340}#c2Win i svg{width:100%;height:100%}#c2Win p{margin:8px 0 0;color:#ffc37a}#c2Win small{display:block;margin-top:6px;font:500 14px/1.3 ${F};color:#aeb4c0}
@media (min-width:700px) and (min-height:501px){#c2F{right:calc(282px + var(--sr));bottom:calc(24px + var(--sb));width:84px;height:84px;font-size:14px}#c2F svg{width:34px;height:34px}#c2Win{top:calc(250px + var(--st))}}
@media (max-height:500px){#c2F{right:calc(150px + var(--sr));bottom:calc(170px + var(--sb));width:64px;height:64px;font-size:12px}#c2F svg{width:26px;height:26px}#c2Win{top:calc(130px + var(--st));padding:10px 14px}#c2Win h2{font-size:22px;margin-bottom:4px}}
@media (prefers-reduced-motion:reduce){#c2Win{transition:none}}
`;document.head.appendChild(s);}
/* the small map: the helicopter */
if(window.RWQV)wrapF(RWQV,"mini",(g,a)=>{g.apply(RWQV,a);const[S,x,o]=a;if(!live(S)||!S.cr.level)return;const h=K.heliAt(S.cr);if(!h)return;const{px,pz,K:mk,sc,R,c,yaw}=o,an=yaw+Math.PI,cs=Math.cos(an),sn=Math.sin(an);let dx=h.x-px,dz=h.z-pz;const d=hyp(dx,dz),L=R*0.88;if(d>L){dx*=L/d;dz*=L/d;}const u=dx*mk*sc,w=dz*mk*sc,qx=c+u*cs-w*sn,qz=c+u*sn+w*cs;
 x.save();x.setTransform(1,0,0,1,0,0);x.strokeStyle="#fff";x.fillStyle=h.has?"#ffb340":"rgba(255,255,255,.5)";x.lineWidth=2;x.beginPath();x.arc(qx,qz,6,0,7);x.fill();x.stroke();x.beginPath();x.moveTo(qx-9,qz);x.lineTo(qx+9,qz);x.moveTo(qx,qz-9);x.lineTo(qx,qz+9);x.stroke();x.restore();});
})();
