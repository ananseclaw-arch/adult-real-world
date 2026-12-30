/* rw_dancer_sim.js - Adult Real World only (job 1230): the rules that are Kira's alone, on top of the girlfriend story in rw_night_sim.js.
   No drawing here (rw_dancer.js does that), so tools/test_dancer.js plays this exact code in Node.
   Hers alone: the show (forty minutes on, twenty off, each hour from 9 pm to 3 am), a tip from the floor, where she stands between sets, where she waits when
   he picks her up (his own front door: when she is with him she stays at his house), how she takes a police chase (thrilled or cross, by how much she trusts him),
   and what she says on the ride. Everything else about her is the same as for the other three women: trust, dates, presents, the fade at the end of the evening. */
(function(G){"use strict";
const node=typeof module!=="undefined",N=G.RWN||(node?require("./rw_night_sim.js"):null),X=G.RW_NIGHT||(node?require("./rw_night_words.js"):null),M=G.RWM||(node?require("./rw_more_sim.js"):null);
if(!N||!X||!X.women.kira||!M||!M.HOME)return;   // the switch is off: she is not in the list, nothing here runs
const ID="kira",K=X.women[ID],W=X.dancer,HM=M.HOME,hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,wrapF=(o,k,f)=>{const g=o[k];o[k]=function(...a){return f.call(this,g,a);};},emit=(s,e)=>{if(s.ev.length<40)s.ev.push(e);};
const D={v:1,ID,K,W};
/* where she sleeps and sits once she lives with him (the clock runs past midnight) */
N.SLOT[ID]=[[5,13,"bed"],[13,14,"kitchen"],[17,18.5,"pool"],[18.5,20.5,"sofa"],[27,29,"sofa"]];
/* the show: "on" on stage, "break" at the end of the bar, "off" when the lounge is not hers */
D.show=function(tod){const h=((tod%24)+24)%24;if(!N.inHours([K.when[0]],h))return"off";return(h%1)*60<40?"on":"break";};
D.ON=40;   // minutes of each hour on stage
/* the stage of The Sunbird (u along the street, v into the room; the stage is the raised box behind the floor), and the end of the bar.
   Her own podium (job 1231): a round-cornered block on the stage, left of the DJ's desk and clear of the speaker stack, RISE above the stage, so she is seen from head
   to foot over the floor; nothing of the stage stands in front of it. The podium is added to the room's own boxes, so it blocks walking and is drawn like the stage. */
D.STAGE=[-2.75,20.0];D.BAR=[-9.3,15.7];D.BOOTH=[10.6,17.2];D.RISE=0.6;D.PODIUM=[-3.4,-2.1,19.3,20.7];
D.at=function(W_,sh,vip){const p=W_.nt&&W_.nt.sunbird;if(!p)return null;const q=sh==="on"?D.STAGE:vip?D.BOOTH:D.BAR,a=p.at(q[0],q[1]);return[a[0],a[1],sh==="on"?-Math.PI/2:vip?-Math.PI/2:Math.PI/2,sh==="on"?p.djy+D.RISE:0];};   // on stage she faces the floor (forward is (sin yaw, cos yaw); the floor lies at smaller v, that is world -x)
wrapF(N,"spot",(g,a)=>{const[W_,id,at]=a;if(id!==ID||at!=="sunbird")return g.apply(N,a);const q=D.at(W_,"on");return q?q.slice(0,3):g.apply(N,a);});
wrapF(N,"room",(g,a)=>{const p=a[0],o=g.apply(N,a);if(p.id==="sunbird"&&p.djy!=null){const[u0,u1,v0,v1]=D.PODIUM,y=p.djy+D.RISE;o.push([u0,u1,v0,v1,p.djy,y,"low","wood","#8a5a2c"],[u0-0.03,u1+0.03,v0-0.03,v1+0.03,y,y+0.04,0,"metal","#c79a3a"]);}return o;});
/* two or three dance moves that change through the set: a new one every BEATS beats, never the same one twice running */
D.MOVES=["fdA","fdC","fdD"];D.BEATS=24;
D.move=function(beat){return D.MOVES[Math.floor(Math.max(0,beat)/D.BEATS)%D.MOVES.length];};
/* the seat beside him, per car, in the car's frame: [where her feet go (height), how far to the side, is there a seat, how far back]. In a closed car her head stays
   under the roof (a sitting head is HEAD above the feet); in the open roadster she sits in the model's own passenger seat, head and hair above the windscreen and the
   door line but behind the screen (rw_breeze.js has the measurements); a one-seat racing car has no place, so nobody is drawn beside him */
D.ROOF={falcon:1.095,arrow:1.067,shogun:1.3,rally:1.43,kumasi:1.292,kei:1.53,ridge:1.9,kente:1.23,viper:1.05,razor:1.059,aurora:1.251,monster:2.76,trophy:2.02,semi:3.56,suv:1.8};
D.OPEN={breeze:[0.08,0.30,-0.30],retro:[-0.1,0.36,-0.12]};D.ONE=["formula","ember","tide","zest","comet"];D.HEAD=1.27;
D.seat=id=>D.ONE.includes(id)?[0,0,0,0]:id in D.OPEN?[D.OPEN[id][0],D.OPEN[id][1],1,D.OPEN[id][2]]:[(D.ROOF[id]||1.4)-0.1-D.HEAD,id==="semi"||id==="monster"?0.5:0.36,1,-0.12];
D.closed=id=>!(M.BIKE_ORDER||[]).includes(id)&&!(id in D.OPEN)&&!!D.seat(id)[2];   // a car with a roof: she rides unseen, the tip names the roadster. Not a motorcycle, not a one-seater
/* she is picked up from his own front door, never from a house of her own on the strip */
D.DOOR=[HM.x+HM.door.u-1.7,HM.z+HM.door.v+0.9,-Math.PI/2];
wrapF(N,"home",(g,a)=>a[0]===ID?D.DOOR.slice():g.apply(N,a));
/* a tip from the floor while she is on stage. The first two of a night count for something once she knows him; the rest is just money in the jar */
D.tip=function(s){const w=s.W[ID];if(D.show(s.tod)!=="on")return{no:"off"};if(!N.pay(s,W.price.tip))return{no:"short"};s.st.tips=(s.st.tips||0)+1;const day=Math.floor(s.abs/24);w._tip=w._tip&&w._tip.d===day?w._tip:{d:day,n:0};w._tip.n++;
 let n=0;if(w.st!=="new"&&w.st!=="ex"&&w._tip.n<=2){n=N.trust(s,ID,1.5,"tip");w.last=s.abs;}emit(s,{k:"tip",id:ID,i:(w._tip.n-1)%W.tipSays.length});return{ok:1,i:(w._tip.n-1)%W.tipSays.length,n};};
/* a police chase while she is in the car: thrilled when she trusts him, cross when she does not. She stays in the car either way and is never a target */
D.FUN=55;
wrapF(N,"incident",(g,a)=>{const[s,id,k,scale]=a;if(id!==ID||k!=="police")return g.apply(N,a);const w=s.W[ID];if(!w||w.st==="ex"||w.st==="new")return false;if(w.tr<D.FUN)return g.apply(N,a);
 w._i=w._i||{};if(s.abs-(w._i.police||-9)<0.4)return false;w._i.police=s.abs;if(s.date&&s.date.id===ID){s.date.sc+=1;s.date.log.push("policeFun");}emit(s,{k:"line",id:ID,line:"policeFun"});N.trust(s,ID,1.2*(scale||1),"policeFun");return true;});
/* what she says on the ride. t = seconds into the ride. Each line of a kind once a ride, in order; sirens and bumps at once, the rest with a pause between */
D.chat=function(s,ctx,t){const w=s.W[ID],c=w._c||(w._c={t:-99,said:{}});const quick=ctx==="chaseOn"||ctx==="chaseOff"||ctx==="crash";if(t-c.t<(quick?1.5:22))return null;const key=ctx==="chaseOn"?w.tr>=D.FUN?"chaseFun":"chaseMad":ctx,L=W.ride[key];if(!L)return null;const n=c.said[key]||0;if(n>=L.length)return null;c.said[key]=n+1;c.t=t;return L[n];};
D.rideStart=function(s){s.W[ID]._c={t:-99,said:{}};};
/* the save: one more count, read back like the others */
wrapF(N,"make",(g,a)=>{const s=g.apply(N,a),j=a[0]&&a[0].save;if(s.st.tips==null)s.st.tips=0;if(j&&j.st&&typeof j.st.tips==="number"&&isFinite(j.st.tips))s.st.tips=Math.floor(clamp(j.st.tips,0,1e6));return s;});
G.RWDN=D;if(node)module.exports=D;
})(typeof window!=="undefined"?window:globalThis);
