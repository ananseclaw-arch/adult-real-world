/* rw_guard_adult.js - Adult Real World only (job 1226-1724): what security costs, which rooms they wait outside of, and how they keep a hothead at arm's length.
   They are unarmed: they stand in the way, nothing else. They are never in the list of people the fights and the police work with, and never change the stars. */
(function(){"use strict";
if(!window.RWGU||!window.RWG)return;const O=RWGU,W=RW_PACK.guard,hyp=Math.hypot;
RWG.inside.push((c,x,z)=>{for(const p of c.W.cr||[])if(p.inside&&p.inside(x,z))return p.kind==="bank"||p.kind==="station"?2:1;if(c.W.nt&&c.W.nt.site&&c.W.nt.site(x,z))return 2;if(window.RWB&&RWB.SITE&&RWB.SITE.inHall&&RWB.SITE.inHall(x,z))return 1;return 0;});
/* so much for each of them for a day. More people the same day: only the difference */
O.hook.fee=function(S,n){const q=S.gd,w=S.mo.w,c=O.price(S,n);if(!w)return true;if(w.c<c)return false;if(c){w.c-=c;q.paid=n;RW.save({m:w,gd:RWG.dump(q)});RWUI.note(S,W.paid.replace("#",RWMO.money(c)),true);}return true;};
/* somebody wants to hit him: the nearest of them steps between. Officers are left alone */
O.hook.ctx=function(S,c){const C=S.cr;if(!C)return;c.others=C.A.filter(a=>Math.abs(a.x-c.me.x)<30&&Math.abs(a.z-c.me.z)<30);for(const a of S.gd.a)a.front=0;if(!c.walk||S.gd.mode!=="foot")return;let t=null,b=9;for(const a of c.others)if(a.role==="civ"&&a.st==="fight"&&a.hp>0){const d=hyp(a.x-c.me.x,a.z-c.me.z);if(d<b){b=d;t=a;}}if(!t)return;c.threat=t;let g=null,e=9;for(const a of S.gd.a)if(a.st==="on"){const d=hyp(a.x-t.x,a.z-t.z);if(d<e){e=d;g=a;}}if(g)g.front=1;else c.threat=null;};
O.hook.after=function(S,c,dt){const C=S.cr;if(!C||!c.walk||S.gd.mode!=="foot"||S.gd.posts)return;const me=S.walk;for(const a of C.A){if(a.role!=="civ"||a.st!=="fight"||a.hp<=0)continue;if(!S.gd.a.some(q=>q.st==="on"&&hyp(q.x-me.x,q.z-me.z)<2.6))continue;const dx=a.x-me.x,dz=a.z-me.z,d=hyp(dx,dz)||0.01;if(d<2.6)a.wind=0;if(d<2.25){const m=Math.min(2.25-d,2.4*dt),x=a.x+dx/d*m,z=a.z+dz/d*m;const o=RWS.pushOut(S.W,x,z,0.3);a.x=x+o.px;a.z=z+o.pz;a.cool=Math.max(a.cool||0,0.3);}}};
})();
