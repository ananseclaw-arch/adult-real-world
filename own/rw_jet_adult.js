/* rw_jet_adult.js - Adult Real World only (job 1229-1518): what the jet pack may not do here. Weapons stay away while it is on his back, nobody on the ground
   reaches him up there, and it does not lift off while the police are after him. The pack itself is shared: rw_jet.js. */
(function(){"use strict";
if(!window.RWJD||!window.RWK||!window.RWCR)return;
const O=RWJD,K=RWK,wrapF=(o,k,f)=>{const g=o[k];o[k]=function(...a){return f.call(this,g,a);};},T={police:"Not while the police are after you",busy:"Not now"};
O.no.push(S=>{const C=S.cr;if(!C)return"";if(C.level>0&&!K.opt.chase2)return T.police;/* chase2: he may fly; the rules make him pay for it (rw_crime_sim.js, C.air) */if(C.over||C.rob||S.nt&&(S.nt.fade||S.nt.queue||S.nt.dance||S.nt.seat||S.nt.talk))return T.busy;return"";});
const none=()=>({fire:false,aim:false,block:false,yaw:0,touch:false});
wrapF(K,"step",(g,a)=>{const S=window.RW&&RW.S,C=a[0];if(!S||S.cr!==C||!O.on(S)){if(S&&S.jet)S.jet.gw=null;return g.apply(K,a);}
 const j=S.jet;if(C.p&&C.p.w!=="fist"){K.draw(C,"fist");C.dirty=1;}C.inp=Object.assign(none(),{yaw:S.cy||0});const up=O.up(S);if(!up){j.gw=null;return g.apply(K,a);}
 if(!j.gw)j.gw=Object.assign({},S.walk,{v:0});const x=Object.assign({},a[1],K.opt.chase2?{air:1}:{walk:j.gw});   // the ground sees him where he took off, and there is nobody there to hit. chase2: they see him up there and follow, and cannot reach him (C.air)
 if(K.opt.chase2&&C.level>0&&!j.c2said){j.c2said=1;try{RWUI.toast(S,"They can see the jet pack. The search does not end while you fly");}catch(e){}}if(!C.level)j.c2said=0;
 const hp=C.p&&C.p.hp;g.call(K,C,x,a[2]);if(C.p&&hp!=null&&C.p.hp<hp&&!C.over)C.p.hp=hp;});
O.hide.push((S,on)=>{if(on&&S.crI){S.crI.fire=S.crI.aim=S.crI.m0=S.crI.m2=S.crI.latch=0;}});
const s=document.createElement("style");s.textContent="#rw.rw-jet #crPad{display:none}";document.head.appendChild(s);
})();
