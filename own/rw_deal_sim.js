/* rw_deal_sim.js - Adult Real World only (job 1225-0917): the rules of the car business on 6 West Avenue. No drawing, no words for the screen (rw_deal_words.js).
   Everything is in-game money from the one wallet of the game. Nothing is ever paid that is not there: no loans, no debt, no interest, and nothing happens while the game is closed.
   s = the business: own, day, h (hour), stock, order, staff, up, rep (0-100), t (today's book), hist (closed days), cust (people here now, never saved).
   All chances come from s.rnd, so the tests can play the same days again. */
(function(G){"use strict";
const R=G.RWS||(typeof require!=="undefined"?require("./rw_sim.js"):null),B={v:1};
const cl=(v,a,b)=>v<a?a:v>b?b:v,r50=v=>Math.max(50,Math.round(v/50)*50),int=v=>Math.round(v);
/* ---------- what can be sold. body = the shape of the city's traffic, car = one of the game's own cars (these stand inside and can really be driven) ---------- */
B.MODEL={hatch:{body:"hatch",cost:2100,val:2650},sedan:{body:"sedan",cost:3400,val:4250},van:{body:"van",cost:4300,val:5400},suv:{body:"suv",cost:5500,val:6900},
 kente:{car:"kente",cost:6400,val:8100},falcon:{car:"falcon",cost:7200,val:9200},shogun:{car:"shogun",cost:9000,val:11400}};
B.KINDS=Object.keys(B.MODEL);B.USED={cost:0.5,val:0.6,fault:0.45};
B.PRICE=12000;B.OPEN=9;B.CLOSE=18;B.LATE=21;B.RUN=80;B.CHECK=120;B.TRADE=0.8;B.BAYS=[4,6,10];B.SLOW=6;
B.UP={bays2:{cost:3500},bays3:{cost:7500,need:"bays2"},shop:{cost:4000},cafe:{cost:2200},sign:{cost:4500},lights:{cost:3000},hall:{cost:9000}};
B.STAFF={dayo:{job:"sell",wage:120,sell:0.86,cut:0.06},marta:{job:"sell",wage:170,sell:0.78,cut:0.02},rafi:{job:"fix",wage:130,need:"shop"}};
/* how people buy. pat = how often they talk about the price, f = what the car is worth to them, step = how fast they come up */
B.STYLE={calm:{pat:4,f:1.0,step:0.45},hurry:{pat:2,f:1.05,step:0.7},careful:{pat:5,f:0.96,step:0.33},proud:{pat:3,f:1.02,step:0.5}};
const has=(s,k)=>s.up.includes(k),shut=s=>has(s,"lights")?B.LATE:B.CLOSE;B.has=has;B.shut=shut;B.isOpen=s=>s.own&&s.h>=B.OPEN&&s.h<shut(s);
B.bays=s=>B.BAYS[has(s,"bays3")?2:has(s,"bays2")?1:0];B.hallN=s=>has(s,"hall")?2:0;const inside=m=>!!B.MODEL[m].car;B.inside=inside;
B.free=(s,m)=>{const a=inside(m),n=q=>q.filter(c=>inside(c.m)===a).length;return(a?B.hallN(s):B.bays(s))-n(s.stock)-n(s.order);};
const book=()=>({sold:0,in:0,for:0,wage:0,run:0,fix:0,back:0,spent:0,here:0,left:0,ord:0});B.book=book;
/* what the business earned: only the cars that were sold count, not the ones that still stand there */
B.net=t=>t.in-t.for-t.wage-t.run-t.fix-t.back;
const NAMES=[["Amara","f"],["Bjorn","m"],["Celia","f"],["Dmitri","m"],["Esi","f"],["Farid","m"],["Greta","f"],["Hugo","m"],["Ines","f"],["Jonas","m"],["Kwabena","m"],["Leila","f"],["Mateo","m"],["Noor","f"],["Osei","m"],["Petra","f"],["Rosa","f"],["Samir","m"],["Tariq","m"],["Uma","f"],["Vera","f"],["Yusuf","m"]];B.NAMES=NAMES;

B.make=function(o){o=o||{};const s={v:1,own:0,day:1,h:o.h==null?10:o.h,stock:[],order:[],staff:[],up:[],rep:50,t:book(),hist:[],back:[],n:1,sold:0,made:0,cust:[],ev:[],next:0.4,wallet:o.wallet||{c:0},rnd:R.rng(o.seed||1),near:0};if(o.save)B.load(s,o.save);return s;};
const say=(s,k,o)=>{s.ev.push(Object.assign({k},o));if(s.ev.length>60)s.ev.shift();};
const pay=(s,n)=>{n=int(n);if(!(n>=0)||s.wallet.c<n)return false;s.wallet.c-=n;return true;};
/* a bill that is due: what is there is paid, the rest is never owed */
const bill=(s,n)=>{const p=Math.min(s.wallet.c,int(n));s.wallet.c-=p;return p;};
/* ---------- a car ---------- */
B.worth=c=>{const m=B.MODEL[c.m];return r50(m.val*(c.u?B.USED.val:1)*(c.tidy?1.12:1)*(1-0.008*Math.min(30,c.d))*(c.dent?0.93:1));};
B.cost=(m,u)=>r50(B.MODEL[m].cost*(u?B.USED.cost/0.8:1));
B.dayPrice=c=>r50(B.worth(c)*1.08);
const slot=(s,m)=>{const a=inside(m),n=a?B.hallN(s):B.bays(s),t=new Set(s.stock.filter(c=>inside(c.m)===a).map(c=>c.b));for(let i=0;i<n;i++)if(!t.has(i))return i;return-1;};
function put(s,m,u,paid,col){const b=slot(s,m);if(b<0)return null;const c={id:s.n++,m,u:u?1:0,col:col==null?Math.floor(s.rnd()*40):col,d:0,paid,p:0,f:u&&s.rnd()<B.USED.fault?1:0,ck:u?0:1,tidy:0,dent:0,b};c.p=B.dayPrice(c);s.stock.push(c);return c;}
B.car=(s,id)=>s.stock.find(c=>c.id===id)||null;
B.buy=function(s){if(s.own)return"have";if(!pay(s,B.PRICE))return"short";s.own=1;s.day=1;s.t=book();s.next=0.25;put(s,"hatch",0,B.cost("hatch",0));put(s,"sedan",1,B.cost("sedan",1));say(s,"own");return"ok";};
B.canOrder=(s,m,u)=>!s.own?"own":inside(m)&&(!has(s,"hall")||u)?"hall":B.free(s,m)<1?"full":s.wallet.c<B.cost(m,u)?"short":"ok";
B.order=function(s,m,u){const r=B.canOrder(s,m,u);if(r!=="ok")return r;const c=B.cost(m,u);if(!pay(s,c))return"short";s.t.ord+=c;s.order.push({m,u:u?1:0,paid:c,w:u?1.2:null,day:s.day+(s.h>=B.CLOSE||s.h>=shut(s)?1:0)});return"ok";};
B.setPrice=function(s,id,p){const c=B.car(s,id);if(!c||!(p>0)||busyCar(s,id))return"busy";c.p=cl(r50(p),r50(B.worth(c)*0.6),r50(B.worth(c)*1.6));return"ok";};
const busyCar=(s,id)=>s.cust.some(k=>k.car===id&&(k.st==="deal"||k.st==="drive"));B.busyCar=busyCar;
/* the trade buys everything, at once, for less */
B.trade=function(s,id){const c=B.car(s,id);if(!c||busyCar(s,id))return"busy";const p=r50(B.worth(c)*(c.f?0.9:1)*B.TRADE);s.wallet.c+=p;s.t.in+=p;s.t.for+=c.paid;gone(s,c);say(s,"trade",{m:c.m,p});return"ok";};
B.tradeFor=c=>r50(B.worth(c)*(c.f&&c.ck?0.9:1)*B.TRADE);
/* have a used car looked at: does it have a fault? With a workshop and a mechanic this happens by itself */
B.check=function(s,id){const c=B.car(s,id);if(!c||c.ck||busyCar(s,id))return"busy";if(!pay(s,B.CHECK))return"short";s.t.fix+=B.CHECK;c.ck=1;return c.f?"fault":"fine";};
B.fixCost=c=>r50(B.MODEL[c.m].val*0.05);
B.repair=function(s,id){const c=B.car(s,id);if(!c||!(c.f&&c.ck||c.dent)||busyCar(s,id))return"busy";const n=B.fixCost(c);if(!pay(s,n))return"short";s.t.fix+=n;c.f=0;c.dent=0;return"ok";};
function gone(s,c){s.stock.splice(s.stock.indexOf(c),1);for(const k of s.cust)if(k.car===c.id&&k.st!=="deal"&&k.st!=="drive")k.car=0;}
B.canUp=(s,k)=>has(s,k)?"have":B.UP[k].need&&!has(s,B.UP[k].need)?"need":s.wallet.c<B.UP[k].cost?"short":"ok";
B.upgrade=function(s,k){const r=B.canUp(s,k);if(r!=="ok")return r;if(!pay(s,B.UP[k].cost))return"short";s.up.push(k);s.t.spent+=B.UP[k].cost;return"ok";};
B.hire=function(s,k){const w=B.STAFF[k];if(!w||s.staff.includes(k))return"have";if(w.need&&!has(s,w.need))return"need";if(s.wallet.c<w.wage)return"short";s.staff.push(k);return"ok";};
B.fire=function(s,k){const i=s.staff.indexOf(k);if(i<0)return"no";/* today is paid */const w=B.STAFF[k].wage;s.t.wage+=bill(s,B.isOpen(s)?w/2:0);s.staff.splice(i,1);return"ok";};
B.team=(s,j)=>s.staff.filter(k=>B.STAFF[k].job===j);

/* ================= customers ================= */
B.perDay=s=>2.6+s.rep/50+(has(s,"sign")?1.2:0)+(has(s,"hall")?0.5:0);
const gap=s=>{const h=shut(s)-B.OPEN,n=B.perDay(s)*(h/9);return Math.max(0.35,h/n*(0.5+s.rnd()));};
function arrive(s){const r=s.rnd(),hall=s.stock.some(c=>inside(c.m)),L=hall&&r<0.2?["kente","falcon","shogun"]:null,want=L?L[Math.floor(s.rnd()*3)]:r<0.45?"hatch":r<0.72?"sedan":r<0.87?"suv":"van",nm=NAMES[Math.floor(s.rnd()*NAMES.length)],st=["calm","hurry","careful","proud"][Math.floor(s.rnd()*4)],S=B.STYLE[st];
 const k={id:s.n++,name:nm[0],sex:nm[1],who:Math.floor(s.rnd()*6),want,st:"look",style:st,pat:S.pat+(has(s,"cafe")?1:0),f:S.f+(s.rnd()-0.5)*0.12+(s.rep-50)*0.0008,wait:0,car:0,limit:0,offer:0,drove:0,told:0,last:0};s.t.here++;choose(s,k);if(!k.car){leave(s,k,s.stock.length?"kind":"none");return null;}s.cust.push(k);say(s,"come",{id:k.id});return k;}
/* which one do they walk to? the kind they came for, the better price first; something else only if it is close enough in money */
function choose(s,k){const base=B.MODEL[k.want].val,L=s.stock.filter(c=>!s.cust.some(q=>q!==k&&q.car===c.id)&&!busyCar(s,c.id)).map(c=>{const w=B.worth(c),same=c.m===k.want?1:inside(c.m)===inside(k.want)?0.62:0,near=Math.exp(-Math.abs(Math.log(B.MODEL[c.m].val/base))*1.6),deal=c.p/w;return{c,q:same*near*(deal>k.f*1.32?0:1.6-deal)};}).filter(o=>o.q>0.12).sort((a,b)=>b.q-a.q);const o=L[0];if(!o){k.car=0;return;}k.car=o.c.id;k.limit=r50(B.worth(o.c)*(k.f-(o.c.m===k.want?0:0.06)));}
function leave(s,k,why){const i=s.cust.indexOf(k);if(i>=0)s.cust.splice(i,1);s.t.left++;if(why==="angry")s.rep=cl(s.rep-1.5,0,100);else if(why==="wait")s.rep=cl(s.rep-0.5,0,100);say(s,"left",{id:k.id,name:k.name,why,m:k.want});k.st="gone";}
B.cust=(s,id)=>s.cust.find(k=>k.id===id)||null;
/* start to talk: the first number is theirs. A fair price is often simply taken */
B.talk=function(s,id){const k=B.cust(s,id);if(!k)return null;if(k.st==="look"){const c=B.car(s,k.car);if(!c)return null;k.st="deal";k.yes=c.p<=k.limit*0.94&&s.rnd()<0.65?1:0;k.offer=k.yes?c.p:Math.min(c.p,r50(k.limit*(0.8+s.rnd()*0.08)));}return k;};
/* you name a price. "yes" they take it, "up" they come up, "last" this is their last number, "angry" they walk out */
B.ask=function(s,id,p){const k=B.cust(s,id);if(!k||k.st!=="deal")return"no";const c=B.car(s,k.car);p=int(p);if(p<=k.offer)return"yes";
 if(p<=k.limit*0.97||p<=k.limit&&s.rnd()<0.7){k.offer=p;k.yes=1;return"yes";}
 if(k.last){leave(s,k,"angry");return"angry";}
 k.pat-=p>k.limit*1.16?2:1;k.offer=Math.min(p,Math.max(k.offer,r50(k.offer+(Math.min(k.limit,p)-k.offer)*B.STYLE[k.style].step*(0.8+s.rnd()*0.4))));if(k.pat<=0){k.last=1;return"last";}return"up";};
/* the test drive. score 0-1 (1 = smooth) for a car you drive yourself; without a score they take it round the block alone */
B.drive=function(s,id,score,dent){const k=B.cust(s,id),c=k&&B.car(s,k.car);if(!k||!c||k.st!=="deal"||k.drove)return"no";k.drove=1;k.yes=0;if(dent){c.dent=1;k.limit=r50(k.limit*0.9);s.rep=cl(s.rep-1,0,100);return"dent";}
 if(c.f&&s.rnd()<0.55){c.ck=1;k.told=1;k.limit=r50(k.limit*0.9);k.offer=Math.min(k.offer,r50(k.limit*0.9));return"fault";}
 const g=score==null?0.02+s.rnd()*0.04:-0.03+cl(score,0,1)*0.12;k.limit=r50(k.limit*(1+g));if(k.last){k.last=0;k.pat=1;}return g>=0.02?"good":"flat";};
/* you know about a fault and say so */
B.tell=function(s,id){const k=B.cust(s,id),c=k&&B.car(s,k.car);if(!c||k.st!=="deal"||!c.f||!c.ck||k.told)return"no";k.told=1;k.yes=0;k.limit=r50(k.limit*0.95);k.offer=Math.min(k.offer,k.limit);k.pat++;s.rep=cl(s.rep+1,0,100);return"ok";};
B.sell=function(s,id,p){const k=B.cust(s,id),c=k&&B.car(s,k.car);if(!c||k.st!=="deal"||p>k.offer)return null;return sale(s,k,c,k.offer,"you");};
function sale(s,k,c,p,by){const w=B.worth(c),q=p/w;s.wallet.c+=p;s.t.in+=p;s.t.for+=c.paid;s.t.sold++;s.sold++;s.rep=cl(s.rep+(q<=1.0?2:q<=1.08?1.2:q<=1.14?0.2:-2),0,100);
 // a fault nobody spoke about comes back
 if(c.f&&!k.told&&s.rnd()<0.75)s.back.push({day:s.day+1+Math.floor(s.rnd()*2),m:c.m,n:r50(p*0.18),name:k.name});
 const o={m:c.m,p,paid:c.paid,by,name:k.name,id:k.id,car:c};k.st="gone";s.cust.splice(s.cust.indexOf(k),1);gone(s,c);say(s,"sold",o);return o;}
B.no=function(s,id){const k=B.cust(s,id);if(!k)return;leave(s,k,"no");};
/* you look away from the talk: they wait a little */
B.pause=function(s,id){const k=B.cust(s,id);if(k&&k.st==="deal"){k.st="deal";k.wait=0;}};
/* one of the team sells: never for less than the car cost */
function teamSell(s,k){const c=B.car(s,k.car),L=B.team(s,"sell"),w=B.STAFF[L[Math.floor(s.rnd()*L.length)]];if(!c||!w)return leave(s,k,"wait");const top=Math.min(c.p,k.limit),p=r50(top*(1-w.cut*(0.6+s.rnd()*0.8)));if(p<c.paid||s.rnd()>w.sell*(c.p>k.limit*1.12?0.6:1)){leave(s,k,"dear");return;}if(c.f&&c.ck)k.told=1;k.st="deal";sale(s,k,c,k.told&&c.f?r50(p*0.95):p,"team");}

/* ================= time ================= */
B.step=function(s,dh,o){o=o||{};if(!s.own){s.h=(s.h+dh)%24;return;}s.near=o.near?1:0;let left=cl(dh,0,48);while(left>1e-9){const d=Math.min(0.05,left);left-=d;tick(s,d);}};
function tick(s,d){const h0=s.h,open0=B.isOpen(s);s.h+=d;if(s.h>=24)s.h-=24;const pass=t=>h0<t&&s.h>=t;
 for(const q of s.order.slice())if(q.w!=null&&s.h>=8&&s.h<22){q.w-=d;if(q.w<=0)land(s,q);}
 if(pass(B.OPEN)){if(s.next>2.5)s.next=0.2+s.rnd()*0.6;for(const q of s.order.slice())if(q.w==null&&q.day<=s.day)land(s,q);const F=B.team(s,"fix").length;if(F){const c=s.stock.find(c=>c.dent||c.f&&c.ck)||s.stock.find(c=>c.u&&!c.tidy)||s.stock.find(c=>!c.ck);if(c){c.ck=1;c.f=0;c.dent=0;if(c.u&&!c.tidy){const was=c.p/B.worth(c);c.tidy=1;c.p=r50(B.worth(c)*was);}say(s,"tidy",{m:c.m});}}
  for(const b of s.back.slice())if(b.day<=s.day){s.back.splice(s.back.indexOf(b),1);const p=bill(s,b.n);s.t.back+=p;s.rep=cl(s.rep-6,0,100);say(s,"back",{m:b.m,p,name:b.name});}}
 if(open0&&B.isOpen(s)){s.next-=d;if(s.next<=0){s.next=gap(s);if(s.cust.length<3)arrive(s);}
  for(const k of s.cust.slice()){if(k.st!=="look")continue;k.wait+=d;const T=B.team(s,"sell").length;if(T&&k.wait>(s.near?1.1:0.35))teamSell(s,k);else if(k.wait>(s.near?2.2:1.5))leave(s,k,"wait");}}
 if(open0&&!B.isOpen(s))close(s);}
function land(s,q){s.order.splice(s.order.indexOf(q),1);const c=put(s,q.m,q.u,q.paid);if(c)say(s,"car",{m:q.m});else{/* no room: the money comes back */s.wallet.c+=q.paid;}}
function close(s){for(const k of s.cust.slice())if(k.st==="look")leave(s,k,"shut");
 for(const k of s.staff.slice()){const w=B.STAFF[k].wage;if(s.wallet.c>=w){s.wallet.c-=w;s.t.wage+=w;}else{const p=bill(s,w);s.t.wage+=p;s.staff.splice(s.staff.indexOf(k),1);say(s,"quit",{who:k});}}
 s.t.run+=bill(s,B.RUN+(has(s,"hall")?40:0)+(has(s,"lights")?20:0));const t=s.t,n=B.net(t);s.made+=n;s.hist.push(Object.assign({day:s.day,net:n},t));if(s.hist.length>14)s.hist.shift();say(s,"day",{day:s.day,net:n,t});
 for(const c of s.stock)c.d++;s.t=book();s.day++;}
/* hours until something happens: the next customer, or the doors open */
B.until=s=>{if(!B.isOpen(s))return((B.OPEN+0.05-s.h)%24+24)%24+Math.max(0,Math.min(s.next,2.5));return Math.min(s.next+0.03,shut(s)-s.h+0.02);};

/* the one thing that would help most, as a key + facts */
B.tip=function(s){const old=s.stock.filter(c=>c.d>=B.SLOW).sort((a,b)=>b.d-a.d)[0],high=s.stock.filter(c=>c.p>B.worth(c)*1.2)[0],h=s.hist[s.hist.length-1];if(!s.stock.length&&!s.order.length)return{k:s.wallet.c<B.cost("hatch",1)?"broke":"empty"};const bad=s.stock.find(c=>c.f&&c.ck);if(bad)return{k:"fault",m:bad.m};if(high)return{k:"high",m:high.m};if(old)return{k:"old",m:old.m,d:old.d};const un=s.stock.find(c=>c.u&&!c.ck);if(un)return{k:"check",m:un.m};if(s.rep<35)return{k:"rep"};if(h&&h.left>=4&&h.sold<=1&&!B.team(s,"sell").length)return{k:"alone"};if(B.free(s,"hatch")>=2)return{k:"room",n:B.free(s,"hatch")};return{k:"ok"};};

/* ================= save ================= */
B.dump=s=>({v:1,own:s.own,day:s.day,h:+s.h.toFixed(3),stock:s.stock.map(c=>[c.id,c.m,c.u,c.col,c.d,c.paid,c.p,c.f,c.ck,c.tidy,c.dent,c.b]),order:s.order.map(q=>[q.m,q.u,q.paid,q.w==null?null:+q.w.toFixed(3),q.day]),staff:s.staff.slice(),up:s.up.slice(),rep:+s.rep.toFixed(2),t:Object.assign({},s.t),hist:s.hist.map(h=>Object.assign({},h)),back:s.back.map(b=>Object.assign({},b)),n:s.n,sold:s.sold,made:s.made,next:+s.next.toFixed(3)});
const num=(v,d,a,b)=>typeof v==="number"&&isFinite(v)?cl(v,a==null?-1e12:a,b==null?1e12:b):d,A=v=>Array.isArray(v)?v:[],bk=q=>{const b=book();for(const k in b)b[k]=int(num(q&&q[k],0,0));return b;};
/* a broken save loses the broken part only */
B.load=function(s,p){if(!p||typeof p!=="object")return s;s.own=p.own?1:0;s.day=int(num(p.day,1,1));s.h=num(p.h,s.h,0,23.999);s.up=[...new Set(A(p.up).filter(k=>B.UP[k]))];s.staff=[...new Set(A(p.staff).filter(k=>B.STAFF[k]&&(!B.STAFF[k].need||has(s,B.STAFF[k].need))))];s.rep=num(p.rep,50,0,100);s.t=bk(p.t);s.hist=A(p.hist).slice(-14).map((h,i)=>Object.assign({day:int(num(h&&h.day,i+1,1)),net:int(num(h&&h.net,0))},bk(h)));s.back=A(p.back).filter(b=>b&&B.MODEL[b.m]).map(b=>({day:int(num(b.day,s.day)),m:b.m,n:int(num(b.n,0,0)),name:String(b.name||"").slice(0,20)}));s.n=int(num(p.n,1,1));s.sold=int(num(p.sold,0,0));s.made=int(num(p.made,0));s.next=num(p.next,0.4,0,12);s.stock=[];
 for(const q of A(p.stock)){if(!Array.isArray(q)||!B.MODEL[q[1]])continue;const a=inside(q[1]),mx=a?B.hallN(s):B.bays(s);let b=int(num(q[11],0,0));if(b>=mx||s.stock.some(c=>c.b===b&&inside(c.m)===a))b=slot(s,q[1]);if(b<0||b>=mx)continue;const c={id:int(num(q[0],0,0))||s.n++,m:q[1],u:q[2]?1:0,col:int(num(q[3],0,0,999)),d:int(num(q[4],0,0)),paid:int(num(q[5],B.cost(q[1],q[2]),0)),p:0,f:q[7]?1:0,ck:q[8]?1:0,tidy:q[9]?1:0,dent:q[10]?1:0,b};c.p=int(num(q[6],B.dayPrice(c),50));s.stock.push(c);s.n=Math.max(s.n,c.id+1);}
 s.order=A(p.order).filter(q=>Array.isArray(q)&&B.MODEL[q[0]]).map(q=>({m:q[0],u:q[1]?1:0,paid:int(num(q[2],0,0)),w:q[3]==null?null:num(q[3],1,0,48),day:int(num(q[4],s.day))}));s.cust=[];return s;};

/* ================= the place: west side of 6 West Avenue. u to the right when you look from the building to the street, v towards the street ================= */
const O=[-1245,-195],HW=[14,-12,2],D={x:O[0],z:O[1],lot:[-34,-14,34,36.9],hall:[-14,-12,14,2],shop:[-31,-12,-16.5,1],door:2,desk:[8.5,-7.5],office:[6.2,-5.2]};B.SITE=D;
D.at=(u,v)=>[O[0]+v,O[1]-u];D.uv=(x,z)=>[O[1]-z,x-O[0]];D.yaw=Math.PI/2;/* the way the building looks: +x */
D.bay=i=>[[-11,26.5],[11,26.5],[-17,26.5],[17,26.5],[-23,26.5],[23,26.5],[-17,11.5],[17,11.5],[-23,11.5],[23,11.5]][i];D.in=i=>[[-8,-4.6],[-1.5,-6.4]][i];
D.spot=c=>{const q=inside(c.m)?D.in(c.b):D.bay(c.b),p=D.at(q[0],q[1]);return{u:q[0],v:q[1],x:p[0],z:p[1],yaw:D.yaw};};
/* where a person stands to look at a car */
D.look=c=>{const q=D.spot(c);return inside(c.m)?[q.u+(c.b?2.2:-0.2),q.v+3.4]:[q.u+(c.b&1?-0.6:0.6),q.v+(q.v>20?-4.2:4.0)];};
D.inside=(x,z,m)=>{const[u,v]=D.uv(x,z);m=m||0;return u>D.lot[0]-m&&u<D.lot[2]+m&&v>D.lot[1]-m&&v<D.lot[3]+m;};D.inHall=(x,z)=>{const[u,v]=D.uv(x,z);return u>-14&&u<14&&v>-12&&v<2;};
B.plots=function(W){const keep=(x,z,m)=>D.inside(x,z,m+0.5)||(()=>{const[u,v]=D.uv(x,z);return Math.abs(u)<7+m&&v>30&&v<42;})();for(const o of W.statics.slice())if(o.t===1&&(o.tag==="tree"||o.tag==="pole"||o.tag==="prop")&&keep(o.x,o.z,0.3)&&!W.sigHeads.some(h=>h.px===o.x&&h.pz===o.z))R.rmStatic(W,o);W.furn=W.furn.filter(f=>f.far||!keep(f.x,f.z,0.3));W.reserve.push(keep);
 const wall=(u0,v0,u1,v1,t)=>{const a=D.at((u0+u1)/2,(v0+v1)/2);return W.addBox(a[0],a[1],Math.max(t||0.15,Math.abs(v1-v0)/2),Math.max(t||0.15,Math.abs(u1-u0)/2),0,"dl");};
 wall(-14,-12,14,-12);wall(-14,-12,-14,2);wall(14,-12,14,2);wall(-14,2,-D.door,2);wall(D.door,2,14,2);wall(6.6,-8.4,10.4,-7.2,0.5);wall(10.6,-1.8,13.2,-0.8,0.4);
 for(const s of[-1,1]){const a=D.at(s*33,34);W.addCirc(a[0],a[1],0.25,"dl");const b=D.at(s*33,4);W.addCirc(b[0],b[1],0.25,"dl");}{const a=D.at(-7.6,34.6);W.addBox(a[0],a[1],0.3,1.7,0,"dl");}
 const y0=W.yard;W.yard=(x,z)=>{const y=y0&&y0(x,z);if(y)return y;if(x<-1207.9&&x>-1262&&z>-232&&z<-158&&D.inside(x,z,0))return D.inHall(x,z)?"walk":"road";return null;};W.dl={shop:null,wall};};
/* the workshop is only there once it is bought */
B.shopWalls=function(W,on){const d=W.dl;if(!d||!!d.shop===!!on)return;if(on){const q=D.shop,a=D.at((q[0]+q[2])/2,(q[1]+q[3])/2);d.shop=W.addBox(a[0],a[1],(q[3]-q[1])/2,(q[2]-q[0])/2,0,"dl");}else{R.rmStatic(W,d.shop);d.shop=null;}};
G.RWB=B;if(typeof module!=="undefined")module.exports=B;
})(typeof window!=="undefined"?window:globalThis);
