/* rw_night_sim.js - Adult Real World only (job 1225-0349): the rules of the clubs and of the girlfriend story. No drawing here (rw_night.js does that), so
   tools/test_night.js plays this exact code in Node from the first hello to the last day.
   Limits that are part of the rules: everybody is an adult; nothing can be bought from a person; an evening ends with a fade to the next morning; she can always say no. */
(function(G){"use strict";
const node=typeof module!=="undefined",R=node&&!G.RWS?require("./rw_sim.js"):G.RWS,X=G.RW_NIGHT||(node?require("./rw_night_words.js"):null);
const hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,TAU=Math.PI*2,wrap=a=>{a=(a+Math.PI)%TAU;return(a<0?a+TAU:a)-Math.PI;};
const N={v:1},IDS=N.IDS=Object.keys(X.women);

/* ================= places: the Kora strip, east side of 6 East Avenue ================= */
/* x0 = the front wall, z = the middle. u = along the street (+u = north), v = into the building. open = hours, may run past midnight. */
const SITES=N.SITES=[{id:"sunbird",kind:"club",x:1222,z:330,w:26,d:22,h:6.2,open:[20,28],door:0},{id:"dinner",kind:"rest",x:1222,z:455,w:16,d:14,h:4.4,open:[12,24],door:0},
 {id:"cinema",kind:"cine",x:1222,z:585,w:20,d:22,h:8.2,open:[14,25],door:0},{id:"depot",kind:"club",x:1222,z:680,w:26,d:26,h:7.4,open:[20,28],door:-8.5}];
const BEACH=N.BEACH={x0:1226,x1:1372,z0:744,z1:779.2,road:[1202,738]},VIEW=N.VIEW={x:3.7,z:1012,see:[20,966]};
const site=N.site=p=>{const P=Object.assign({},p,{ox:p.x,oz:p.z,nx:1,nz:0,tx:0,tz:-1,yaw:Math.PI/2});P.at=(u,v)=>[P.ox+v,P.oz-u];P.uv=(x,z)=>[P.oz-z,x-P.ox];P.inside=(x,z)=>{const[u,v]=P.uv(x,z);return Math.abs(u)<P.w/2&&v>0.1&&v<P.d;};P.road=[1201.9,p.z-p.door];P.gate=P.at(P.door,-1.6);P.step=P.at(P.door,2.2);return P;};
/* boxes of a room: [u0,u1,v0,v1,y0,y1, solid ("cr" wall, "low" furniture, 0 nothing), material, colour] */
const T0=0.22,FL=0.09;
N.room=function(p){const o=[],a=p.w/2,d=p.d,h=p.h,D=p.door,b=(...q)=>o.push(q),sb=p.id==="sunbird",dp=p.id==="depot",club=sb||dp,g=club?1.25:p.id==="cinema"?1.7:1.1;p.g=g;
 const wall=sb?"#a4583a":dp?"#4a4b4d":p.id==="cinema"?"#e4d3ae":"#c9b592",inn=sb?"#6b3a28":dp?"#55565a":p.id==="cinema"?"#9a4a48":"#d9c7a4";
 for(const[u0,u1,v0,v1]of[[-a,-a+T0,0,d],[a-T0,a,0,d],[-a+T0,a-T0,d-T0,d]])b(u0,u1,v0,v1,0,h,"cr","ext",wall);
 const front=(u0,u1)=>{if(club)b(u0,u1,0,T0,0,h,"cr","ext",wall);else{b(u0,u1,0,0.12,0,0.45,"glass","ext",wall);b(u0,u1,0.03,0.09,0.45,3.0,0,"glass","#9fc0cc");b(u0,u1,0,T0,3.0,h,0,"ext",wall);for(let u=u0+1.8;u<u1-0.6;u+=1.8)b(u-0.04,u+0.04,0,0.13,0.45,3.0,0,"metal","#2a2422");}};
 front(-a+T0,D-g);front(D+g,a-T0);b(D-g,D+g,0,T0,club?2.7:3.0,h,0,"ext",wall);b(-a,a,0,d,h-0.2,h,0,"roof","#5e5a56");for(const u of[D-g-0.1,D+g])b(u,u+0.1,-0.04,T0+0.02,0,club?2.7:3.0,0,"metal",sb?"#b98a2c":"#22252a");
 b(-a+T0,a-T0,T0,d-T0,0.04,FL,0,sb?"wood":dp?"conc":p.id==="cinema"?"carpet":"tile",sb?"#5a3822":dp?"#5c5d60":p.id==="cinema"?"#7d3438":"#b9a88a");
 b(-a+T0,a-T0,T0,d-T0,h-0.34,h-0.28,0,"in",sb?"#2c1a14":dp?"#2a2b2e":p.id==="cinema"?"#6a3a38":"#efe6d2");
 for(const u of[-a+T0,a-T0-0.02])b(u,u+0.02,T0,d-T0,FL,h-0.34,0,"in",inn);b(-a+T0,a-T0,d-T0-0.02,d-T0,FL,h-0.34,0,"in",inn);if(club){b(-a+T0,D-g,T0,T0+0.02,FL,h-0.34,0,"in",inn);b(D+g,a-T0,T0,T0+0.02,FL,h-0.34,0,"in",inn);}
 const sofa=(u,v,w,l,f,c)=>{b(u-w/2,u+w/2,v-l/2,v+l/2,FL,0.48,"low","cloth",c);const t=0.22;if(f==="n")b(u-w/2,u-w/2+t,v-l/2,v+l/2,0.48,0.98,0,"cloth",c);if(f==="s")b(u+w/2-t,u+w/2,v-l/2,v+l/2,0.48,0.98,0,"cloth",c);if(f==="e")b(u-w/2,u+w/2,v+l/2-t,v+l/2,0.48,0.98,0,"cloth",c);},
  tbl=(u,v,r,y,c)=>{b(u-0.05,u+0.05,v-0.05,v+0.05,FL,y,0,"metal","#2b2622");b(u-r,u+r,v-r,v+r,y,y+0.05,0,"wood",c);b(u-r*0.55,u+r*0.55,v-r*0.55,v+r*0.55,FL,y,"low","none","#000");};
 const bottles=(u0,u1,v0,v1,Y)=>{const along=v1-v0>u1-u0,L=along?v1-v0:u1-u0,C=["#7a3d16","#24543a","#c9a33a","#8d2a22","#d8d2c0","#2c4a6a"];for(const y of Y)for(let i=0;i<Math.floor(L/0.17);i++){const q=i*0.17+0.05,hh=0.2+((i*7+y*10)%3)*0.04,c=C[(i*5+Math.round(y*3))%6];if(along)b(u0,u0+0.08,v0+q,v0+q+0.08,y,y+hh,0,"bottle",c);else b(u0+q,u0+q+0.08,v0,v0+0.08,y,y+hh,0,"bottle",c);}};
 if(sb){// ---------- The Sunbird: wood, brass, a round sun behind the DJ ----------
  b(-4.6,4.6,4.3,4.5,FL,2.9,"cr","wood","#5c3820");p.floor=[-5,5,8,16];p.dj=[0,19.6];p.djy=0.45;b(-3.4,3.4,17.6,21.2,FL,0.45,"low","wood","#4a2c1a");b(-1.5,1.5,18.0,18.75,0.45,1.42,"low","wood","#8a5a2c");b(-1.55,1.55,17.95,18.8,1.42,1.47,0,"metal","#b98a2c");for(const u of[-0.95,0.3])b(u,u+0.62,18.1,18.62,1.47,1.53,0,"metal","#16181b");
  for(const s of[-1,1]){b(s*4.4-0.5,s*4.4+0.5,18.2,19.2,FL,2.3,"low","spk","#17181a");b(s*4.4-0.36,s*4.4+0.36,18.16,18.2,0.35,1.05,0,"in","#2d2e31");b(s*4.4-0.36,s*4.4+0.36,18.16,18.2,1.2,1.9,0,"in","#2d2e31");}
  p.bar={stand:[-9.6,10],v:[6,15],u:-10.6,face:-1};b(-10.9,-10.2,6,15,FL,1.08,"low","wood","#8a5a2c");b(-10.98,-10.1,5.9,15.1,1.08,1.14,0,"metal","#c79a3a");b(-12.78,-12.4,6,15,FL,2.8,"low","wood","#4a2c1a");for(const y of[1.25,1.75,2.25])b(-12.4,-12.1,6.1,14.9,y-0.04,y,0,"lampw","#ffb45a");bottles(-12.34,-12.2,6.2,14.8,[1.25,1.75,2.25]);p.keep=[[-11.6,8.6],[-11.6,12.6]];for(let v=6.9;v<15;v+=1.45){b(-9.72,-9.42,v-0.15,v+0.15,0.68,0.76,0,"cloth","#8d3b22");b(-9.6,-9.54,v-0.03,v+0.03,FL,0.68,0,"metal","#b98a2c");}
  p.vip={u0:7.4,u1:12.6,v0:13.6,v1:21.4,gate:[7.4,15.2],sit:[11.2,18.2],by:[11.2,17.2]};for(const[v0,v1]of[[13.6,14.4],[16,21.6]]){b(7.34,7.46,v0,v1,0.86,0.93,"low","cloth","#7a1f24");for(const v of[v0,v1])b(7.32,7.48,v-0.08,v+0.08,FL,1.02,0,"metal","#c79a3a");}b(7.4,12.6,13.54,13.66,FL,1.3,"low","wood","#5c3820");
  sofa(12.2,18.2,0.95,4.2,"n","#1f5a55");o.pop();b(12.45,12.68,16.1,20.3,0.48,1.05,0,"cloth","#1f5a55");sofa(10,21.1,3.2,0.9,"e","#1f5a55");tbl(10.2,18.2,0.55,0.5,"#8a5a2c");
  for(const v of[6.4,9.4])  {b(11.9,12.7,v-1.1,v+1.1,FL,0.48,"low","cloth","#8d3b22");b(12.5,12.7,v-1.1,v+1.1,0.48,1.05,0,"cloth","#8d3b22");tbl(10.9,v,0.42,0.72,"#5c3820");}
  for(const[u,v]of[[-6.9,17.2],[-9.4,18.6],[6.6,6.4]])tbl(u,v,0.36,1.05,"#8a5a2c");
  p.spots=[[-6.9,16.3,"s"],[-6.0,17.4,"w"],[-9.4,17.7,"s"],[-8.5,18.9,"w"],[6.6,5.5,"s"],[7.4,6.7,"w"],[-9.5,7.4,"b"],[-9.5,14.0,"b"],[9.4,14.8,"t"],[8.9,15.7,"t"]];
  p.lamps=[[-9.8,7.5,3,"g0"],[-9.8,10.5,3,"g0"],[-9.8,13.5,3,"g0"],[10.6,18,2.7,"g0"],[10.9,6.4,2.4,"g0"],[10.9,9.4,2.4,"g0"],[0,2.4,3,"g0"],[-9,18.2,2.6,"g0"],[-3.6,9.6,5.4,"g1"],[3.6,14.4,5.4,"g1"],[3.6,9.6,5.4,"g2"],[-3.6,14.4,5.4,"g2"],[0,20.6,3.2,"g3"]];
  for(const q of p.lamps)if(q[3]==="g0")b(q[0]-0.2,q[0]+0.2,q[1]-0.2,q[1]+0.2,q[2]-0.25,q[2],0,"lampw","#ffcf87");}
 if(dp){// ---------- Depot 9: an old tram depot, steel and concrete ----------
  b(-12.7,-6.4,4.6,4.85,FL,3.4,"cr","conc","#66676a");p.floor=[-6.2,4.2,8,19];p.dj=[-1,23.2];p.djy=0.6;b(-4.4,2.4,20.8,25.2,FL,0.6,"low","metal","#2f3135");b(-2.6,0.6,21.3,22.1,0.6,1.52,"low","metal","#1c1e21");b(-2.7,0.7,21.2,22.2,1.52,1.57,0,"metal","#7d8288");for(const u of[-2.1,-1.25,-0.4])b(u,u+0.6,21.4,21.95,1.57,1.64,0,"metal","#101214");
  for(const s of[-6.2,4.2]){b(s-0.6,s+0.6,21.4,22.5,FL,3.2,"low","spk","#121315");for(const y of[0.3,1.25,2.2])b(s-0.45,s+0.45,21.36,21.4,y,y+0.8,0,"in","#28292c");}
  p.bar={stand:[8.7,9],v:[4.5,13.5],u:9.6,face:1};b(9.2,9.95,4.5,13.5,FL,1.08,"low","metal","#53575c");b(9.1,10.05,4.4,13.6,1.08,1.14,0,"metal","#8b9197");b(12.3,12.76,4.5,13.5,FL,2.9,"low","metal","#2f3135");for(const y of[1.3,1.85,2.4])b(12.02,12.3,4.6,13.4,y-0.04,y,0,"lampc","#bfe3ff");bottles(12.1,12.3,4.7,13.3,[1.3,1.85,2.4]);p.keep=[[11.1,7],[11.1,11]];for(let v=5.4;v<13.4;v+=1.6){b(8.5,8.8,v-0.15,v+0.15,0.7,0.76,0,"metal","#8b9197");b(8.62,8.68,v-0.03,v+0.03,FL,0.7,0,"metal","#2f3135");}
  p.vip={u0:6.4,u1:12.6,v0:16,v1:25.4,gate:[6.4,18],sit:[11.1,21],by:[11.1,20]};for(const[v0,v1]of[[16,17.1],[18.9,25.6]]){b(6.34,6.46,v0,v1,FL,1.25,"low","mesh","#8b9197");b(6.3,6.5,v0,v1,1.25,1.31,0,"metal","#8b9197");}b(6.4,12.6,15.94,16.06,FL,1.25,"low","mesh","#8b9197");b(6.4,12.6,15.9,16.1,1.25,1.31,0,"metal","#8b9197");b(11.7,12.7,18.6,23.4,FL,0.46,"low","cloth","#2b2d31");b(12.45,12.7,18.6,23.4,0.46,1.0,0,"cloth","#2b2d31");sofa(9.4,24.9,3.4,0.95,"e","#2b2d31");tbl(10.1,21,0.55,0.48,"#53575c");
  // the last tram: a cream and red body with lit windows, used as the quiet corner
  b(-12.6,-10.2,14.6,25.2,0.55,1.35,"cr","metal","#9c2b25");b(-12.6,-10.2,14.6,25.2,2.35,2.95,0,"metal","#d9cfb4");b(-12.7,-10.1,14.5,25.3,2.95,3.1,0,"metal","#54575b");b(-12.6,-10.2,14.7,25.1,FL,0.55,0,"metal","#202225");for(let v=14.6;v<25.3;v+=1.75)b(-12.6,-10.2,v,v+0.16,1.35,2.35,0,"metal","#d9cfb4");b(-12.3,-10.4,14.9,24.9,1.35,2.35,0,"lampw","#d08a3c");
  p.desk={u:-10.4,v:9.9};b(-10.0,-9.3,9.0,10.8,FL,0.95,"low","metal","#2f3135");b(-10.05,-9.25,8.95,10.85,0.95,1.05,0,"metal","#16181b");for(let i=0;i<9;i++)b(-9.86,-9.42,9.12+i*0.18,9.2+i*0.18,1.05,1.075,0,i%3?"lampc":"lampw",i%3?"#4fb6d8":"#ff9b4a");
  for(const[u,v]of[[-8.6,17],[5.4,6.4]])tbl(u,v,0.36,1.05,"#53575c");for(let u=-9;u<11;u+=5)b(u-0.12,u+0.12,T0,d-T0,h-0.95,h-0.5,0,"metal","#36393d");b(-9.4,-8.6,9.5,9.7,2.7,2.78,0,"lampc","#cfe6ff");for(const v of[4.85,13,20.4])b(-12.7,12.7,v-0.09,v+0.09,h-1.25,h-0.95,0,"metal","#2b2e32");
  p.spots=[[-8.6,16.1,"s"],[-7.7,17.2,"w"],[5.4,5.5,"s"],[6.2,6.6,"w"],[8.6,6.0,"b"],[8.6,12.0,"b"],[8.2,18.2,"t"],[7.8,19.1,"t"],[-9.6,21,"t"],[-9.0,20.2,"t"]];
  p.lamps=[[9.5,6,3.2,"g0"],[9.5,9,3.2,"g0"],[9.5,12,3.2,"g0"],[-8.5,2.4,3,"g0"],[10.2,21,3,"g0"],[-9.2,20,2.6,"g0"],[-9.0,9.6,2.7,"g0"],[-3.8,10.4,6,"g1"],[1.8,16.4,6,"g1"],[1.8,10.4,6,"g2"],[-3.8,16.4,6,"g2"],[-1,24.6,3.6,"g3"],[-1,18,4.6,"g3"]];}
 if(p.id==="dinner"){// ---------- the restaurant ----------
  p.tables=[[-5.6,3.2],[-5.6,6.4],[5.6,3.2],[5.6,6.4],[-2.0,7.0],[2.0,7.0]];p.ours=[5.6,3.2];for(const[u,v]of p.tables){b(u-0.45,u+0.45,v-0.45,v+0.45,0.72,0.76,"low","cloth","#f3ecdc");b(u-0.42,u+0.42,v-0.42,v+0.42,FL,0.72,0,"cloth","#e7dcc4");b(u-0.04,u+0.04,v-0.04,v+0.04,0.76,0.92,0,"lampw","#ffc977");for(const s of[-1,1]){b(u+s*0.92-0.22,u+s*0.92+0.22,v-0.22,v+0.22,FL,0.47,0,"wood","#6d4326");b(u+s*1.12-0.04,u+s*1.12+0.04,v-0.22,v+0.22,0.47,0.98,0,"wood","#6d4326");for(const w of[-0.2,0.2]){b(u+s*w-0.1,u+s*w+0.1,v-0.12,v+0.12,0.76,0.775,0,"goods","#fbf8f0");}}}
  b(-5.4,5.4,10.2,10.7,FL,1.1,"low","wood","#7a4d2b");b(-5.5,5.5,10.1,10.8,1.1,1.16,0,"stone","#e7e1d3");b(-6.5,6.5,13.2,13.75,FL,2.2,"low","metal","#8b9197");b(-5.4,5.4,10.35,10.45,2.3,2.36,0,"metal","#b98a2c");for(let u=-4.5;u<5;u+=1.5)b(u-0.13,u+0.13,10.27,10.53,2.0,2.3,0,"lampw","#ffd08a");p.keep=[[-2.4,11.7],[2.6,11.7]];for(const u of[-7.75,7.7])for(const v of[4.8,8.4])b(u,u+0.05,v-0.7,v+0.7,1.3,2.5,0,"goods",v<6?"#c46a2b":"#2f6b5a");
  p.lamps=[[-5.6,3.2,2.6,"g0"],[-5.6,6.4,2.6,"g0"],[5.6,3.2,2.6,"g0"],[5.6,6.4,2.6,"g0"],[0,7,2.8,"g0"],[-3,11.6,3,"g0"],[3,11.6,3,"g0"]];for(const q of p.lamps.slice(0,5))b(q[0]-0.22,q[0]+0.22,q[1]-0.22,q[1]+0.22,q[2]-0.2,q[2],0,"lampw","#ffdf9e");}
 if(p.id==="cinema"){// ---------- the cinema: foyer, then the hall ----------
  b(-9.7,-1.2,7.2,7.45,FL,h-0.34,"cr","in","#9a4a48");b(1.2,9.7,7.2,7.45,FL,h-0.34,"cr","in","#9a4a48");b(-1.2,1.2,7.2,7.45,2.6,h-0.34,0,"in","#9a4a48");b(-8.6,-4.0,5.0,5.7,FL,1.08,"low","wood","#7a4d2b");b(-8.7,-3.9,4.9,5.8,1.08,1.14,0,"stone","#e7e1d3");b(-8.4,-4.2,7.05,7.18,1.5,2.7,0,"lampw","#f2c069");b(-7.9,-6.9,5.1,5.6,1.14,1.9,0,"lampw","#ffd98a");p.keep=[[-6,6.4]];p.wait=[4.4,3.6];b(5.6,8.8,2.2,3.0,FL,0.46,"low","cloth","#8d2a30");for(const[i,c]of[[0,"#1f4d5a"],[1,"#b98a2c"],[2,"#3d5a3a"],[3,"#9c3a2a"]])b(2.0+i*1.8,3.4+i*1.8,7.12,7.18,1.0,3.0,0,"goods",c);
  p.rows=[];for(let r=0;r<5;r++){const v=10.2+r*1.7;for(const s of[-1,1]){b(Math.min(s*1.2,s*8.4),Math.max(s*1.2,s*8.4),v-0.62,v-0.28,FL,1.02,"low","cloth","#7a1f28");b(Math.min(s*1.2,s*8.4),Math.max(s*1.2,s*8.4),v-0.28,v+0.22,FL,0.46,0,"cloth","#8d2a30");}p.rows.push(v);}p.seat=[2.2,10.2];p.seat2=[3.0,10.2];p.scr=[-7.6,7.6,1.9,7.0];b(-7.8,7.8,21.55,21.75,1.75,7.15,0,"in","#0c0c0d");
  p.lamps=[[0,3.4,4.4,"g0"],[-6,5.2,3.2,"g0"],[6,3.4,3.6,"g0"],[-9,12,2.4,"g0"],[9,12,2.4,"g0"],[-9,17,2.4,"g0"],[9,17,2.4,"g0"],[0,20.8,4.4,"g3"]];for(const q of p.lamps.slice(0,3))b(q[0]-0.35,q[0]+0.35,q[1]-0.35,q[1]+0.35,q[2]-0.12,q[2],0,"lampw","#ffe0a6");for(const s of[-9.66,9.56])for(const v of[12,17])b(s,s+0.1,v-0.08,v+0.08,2.1,2.6,0,"lampw","#ffb86a");}
 return o;};
/* called while the city is made (RWS.LOTS) */
N.plots=function(W){W.nt={};const L=SITES.map(site);
 const near=(x,z,m)=>L.some(p=>x>1203.6&&x<p.x+p.d+3+m&&Math.abs(z-p.z)<p.w/2+4+m),bea=(x,z,m)=>x>BEACH.x0-m&&x<BEACH.x1+m&&z>BEACH.z0-m&&z<800,keep=(x,z,m)=>near(x,z,m)||bea(x,z,m);
 for(const o of W.statics.slice()){const x=o.t===1?o.x:o.cx,z=o.t===1?o.z:o.cz;if(o.t===1&&(o.tag==="tree"||o.tag==="pole"||o.tag==="prop")&&keep(x,z,0.3)&&!W.sigHeads.some(h=>h.px===x&&h.pz===z))R.rmStatic(W,o);if(o.tag==="rail"&&z>775&&z<785&&x>BEACH.x0-6&&x<BEACH.x1+6)R.rmStatic(W,o);}
 W.addBox((BEACH.x0+BEACH.x1)/2,780.3,(BEACH.x1-BEACH.x0)/2+8,0.25,0,"lm");                 // the water's edge: he does not walk into the river
 W.furn=W.furn.filter(f=>f.far||!keep(f.x,f.z,0.3));W.reserve.push(keep);
 for(const p of L){W.nt[p.id]=p;p.boxes=N.room(p);p.shut=null;for(const q of p.boxes)if(q[6]){const c=p.at((q[0]+q[1])/2,(q[2]+q[3])/2);W.addBox(c[0],c[1],Math.max(0.06,(q[1]-q[0])/2),Math.max(0.06,(q[3]-q[2])/2),p.yaw,"cr_"+q[6]);}N.door(W,p,false);if(p.vip)N.rope(W,p,false);}
 // planters and the queue rope in front of the clubs
 W.nt.plant=[];for(const p of L)for(const s of[-1,1]){const c=p.at(s*(p.w/2-1.6),-1.5);W.nt.plant.push(c);W.addBox(c[0],c[1],0.7,0.5,p.yaw,"cr_low");}
 for(const[x,z,k]of[[1214,304,1],[1214,357,1.1],[1213,436,.9],[1213,474,1],[1214,566,1],[1214,604,1.1],[1214,656,1],[1214,705,1.05],[1240,738,1.2],[1262,734,1],[1290,736,1.25],[1318,733,1.05],[1346,737,1.2]]){W.furn.push({k:'tree',x,z,yaw:x*z,d:'midtown',s:k,lot:1});W.addCirc(x,z,0.45,'tree');}
 W.nt.chairs=[];for(let i=0;i<9;i++){const x=BEACH.x0+14+i*14,z=751+(i%3)*3.6;W.nt.chairs.push([x,z]);W.addCirc(x+0.9,z,0.12,"cr_low");}
 const y0=W.yard;W.yard=(x,z)=>{const y=y0&&y0(x,z);if(y)return y;if(x>1207.9&&x<1258)for(const p of L)if(Math.abs(z-p.z)<p.w/2+4&&x<p.x+p.d+0.5)return"walk";return null;};
 W.nt.sites=L;W.nt.site=(x,z)=>x>1200&&x<1252?L.find(p=>p.inside(x,z))||null:null;W.nt.beach=(x,z)=>x>BEACH.x0&&x<BEACH.x1&&z>BEACH.z0&&z<782;};
/* a door is a wall until he may go in; the rope round the VIP tables too */
N.door=function(W,p,open){if(open){if(p.shut){R.rmStatic(W,p.shut);p.shut=null;}}else if(!p.shut){const c=p.at(p.door,0.12);p.shut=W.addBox(c[0],c[1],p.g+0.05,0.12,p.yaw,"cr_cr");}};
N.rope=function(W,p,open){if(open){if(p.rope){R.rmStatic(W,p.rope);p.rope=null;}}else if(!p.rope){const v=p.vip,c=p.at(v.gate[0],v.gate[1]);p.rope=W.addBox(c[0],c[1],0.06,0.95,p.yaw,"cr_low");}};
const inH=(L,h)=>{h=((h%24)+24)%24;return L.some(q=>h>=q[0]&&h<q[1]||h+24>=q[0]&&h+24<q[1]);};N.inHours=inH;
N.isOpen=(id,tod)=>{const p=SITES.find(q=>q.id===id);return!p||inH([p.open],tod);};

/* ================= the state ================= */
const WOM=()=>({st:"new",tr:0,mad:0,ask:0,sum:0,tp:0,tx:0,ch:0,cl:0,lt:-99,lc:-99,lg:-99,ls:-99,ld:-99,nt:0,dates:0,since:0,last:0,viol:0,sec:0,exAt:0,out:0,had:{}});
N.make=function(o){o=o||{};const s={v:1,abs:o.tod==null?10:o.tod,tod:o.tod==null?10:o.tod,al:0,W:{},her:"",date:null,bag:{},pass:null,vip:null,good:0,day:null,end:0,ev:[],r:R.rng(o.seed||5),wallet:o.wallet||{c:0},st:{dates:0,dances:0,best:0,gifts:0,ex:0,drinks:0,taxis:0,days:0}};for(const id of IDS)s.W[id]=WOM();s.day=Math.floor(s.abs/24);if(o.save)N.load(s,o.save);return s;};
const emit=(s,e)=>{if(s.ev.length<40)s.ev.push(e);};
/* how far trust can go at each step: nobody is sure after two dinners */
const CAP={met:30,num:46,dating:80,together:93,home:100};
const add=N.trust=function(s,id,n,why){const w=s.W[id],k=X.women[id];if(!w||w.st==="new"||!n)return 0;if(n<0)n*=k.temper;const a=w.tr,cap=CAP[w.st]||100;if(n>0)n*=0.8;w.tr=n>0?Math.max(a,Math.min(cap,a+n)):clamp(a+n,0,100);if(n<=-6)w.mad=Math.min(3,w.mad+1);emit(s,{k:"trust",id,n:Math.round((w.tr-a)*10)/10,why});if(n<0&&w.tr<=0&&(w.st==="dating"||w.st==="together"||w.st==="home"))N.leave(s,id,"leave");else if(w.mad>=3&&w.tr<45&&(w.st==="together"||w.st==="home"||w.st==="dating"))N.leave(s,id,"leave");return w.tr-a;};
/* the end of it, from her side or his. violent = there is no way back */
N.leave=function(s,id,line){const w=s.W[id];if(w.st==="ex")return;const was=w.st;w.st="ex";w.exAt=s.abs;w.mad=0;s.st.ex++;if(w.viol>=2)w.sec=9;if(s.her===id)s.her="";if(s.date&&s.date.id===id)s.date=null;s.good=0;emit(s,{k:"left",id,line,was});};
N.breakUp=function(s,id){const w=s.W[id];if(!w||!["dating","together","home"].includes(w.st))return false;const was=w.st;w.st="ex";w.exAt=s.abs;w.mad=0;s.st.ex++;s.good=0;if(s.her===id)s.her="";if(s.date&&s.date.id===id)s.date=null;emit(s,{k:"broke",id,was});return true;};

/* ================= where she is ================= */
const known=w=>w.st!=="new"&&w.st!=="met";
const offDay=(s,id)=>known(s.W[id])&&(Math.floor(s.abs/24)+IDS.indexOf(id))%3===0;     // every third day is a day off
const SLOT=N.SLOT={zola:[[4,5,"kitchen"],[5,12,"bed"],[12,14,"kitchen"],[14,17,"sofa"],[17,19.5,"pool"],[19.5,20,"sofa"]],nadia:[[5.5,7,"kitchen"],[7,10.9,"garden"],[17,18.5,"pool"],[18.5,20,"kitchen"],[20,22.5,"sofa"],[22.5,29.5,"bed"]],imani:[[7,8.5,"kitchen"],[16.5,18,"garden"],[18,19.5,"kitchen"],[19.5,24,"sofa"],[24,31,"bed"]]};
N.where=function(s,id){const w=s.W[id],k=X.women[id],h=s.tod;if(s.date&&s.date.id===id&&s.date.st!=="pick")return{k:"date"};if(inH([k.sleep],h))return w.st==="home"?{k:"home",slot:"bed"}:{k:"sleep"};if(inH([k.work],h)&&!offDay(s,id))return k.place==="depot"&&id==="zola"?{k:"place",at:"depot",work:1}:{k:"work"};
 if(w.st==="home"){const q=SLOT[id].find(q=>inH([[q[0],q[1]]],h));return{k:"home",slot:q?q[2]:"sofa"};}
 if(w.mad>0&&s.abs-w.ld<5)return{k:"free"};   // she walked out a moment ago: she is not strolling about here
 if(inH(k.when,h)&&(id!=="zola"||!offDay(s,id)))return{k:"place",at:k.place};return{k:"free"};};
/* where she stands in the world when she is out somewhere */
N.spot=function(W,id,at){if(at==="depot"){const p=W.nt.depot;return p.at(p.desk.u,p.desk.v).concat(-Math.PI/2+Math.PI);}if(at==="cinema"){const p=W.nt.cinema,q=p.at(p.wait[0],p.wait[1]);return q.concat(-Math.PI/2);}return[1262,770,0];};
N.home=id=>{const h=X.women[id].home;return[1206.3,h.z,-Math.PI/2];};

/* ================= time ================= */
N.pass=function(s,h){// h hours go by, however that happens (playing, sleeping, a date)
 if(!(h>0))return;let left=h;while(left>0){const d=Math.min(1,left);left-=d;s.abs+=d;s.al=Math.max(0,s.al-d*17);for(const id of IDS){const w=s.W[id];if(w.mad>0)w.mad=Math.max(0,w.mad-d/(20*X.women[id].temper));if(["num","dating"].includes(w.st)&&s.abs-w.last>40)w.tr=Math.max(8,w.tr-d*0.12);}
  const day=Math.floor(s.abs/24);if(day!==s.day){s.day=day;dayEnd(s);}}
 if(s.date&&s.date.st==="pick"&&s.abs>s.date.by){const id=s.date.id;s.date=null;emit(s,{k:"line",id,line:"late"});add(s,id,-9,"late");}
 if(s.pass&&s.abs>s.pass.until)s.pass=null;if(s.vip&&s.abs>s.vip.until)s.vip=null;};
function dayEnd(s){const id=s.her;s.st.days++;if(!id)return;const w=s.W[id];if(w.st!=="together"&&w.st!=="home")return;const quiet=s.abs-w.last;if(quiet>30){add(s,id,w.st==="home"?-5:-3,"neglect");if(s.her&&quiet>48){emit(s,{k:"line",id,line:"neglect"});}s.good=Math.max(0,s.good-1);}else if(w.st==="home"&&w.tr>=90&&w.mad<0.5){s.good++;if(s.good>=N.GOOD&&!s.end){s.end=1;emit(s,{k:"end",id});}}}
N.GOOD=7;
/* every frame. tod = the clock on the wall; if it stands still, the hours still go by */
N.step=function(s,dt,tod){let d=((tod-s.tod)%24+24)%24;if(d>23.5)d=0;if(d<1e-6&&dt>0)d=dt/60*1.1;s.tod=tod;N.pass(s,d);};

/* ================= meeting, talking ================= */
const touch=(s,id)=>{s.W[id].last=s.abs;};
/* the next thing she says face to face; null = nothing new for now */
N.next=function(s,id){const w=s.W[id],k=X.women[id];if(w.st==="ex")return null;if(w.st==="new"||w.st==="met"&&w.ask<3)return{t:"meet",i:w.ask,q:k.meet[w.ask]};if(w.nt>=3&&s.abs-w.lt<3&&!s.date)return null;return{t:"topics",i:w.tp%k.topics.length,q:k.topics[w.tp%k.topics.length]};};
N.answer=function(s,id,o){const w=s.W[id],n=N.next(s,id);if(!n)return null;const a=n.q.o[o];if(!a)return null;if(w.st==="new"){w.st="met";w.tr=10;}if(n.t==="meet"){w.ask++;w.sum+=a[1];}else{if(s.abs-w.lt>=3)w.nt=0;w.tp++;w.nt++;}w.lt=s.abs;touch(s,id);add(s,id,a[1]*(n.t==="meet"?1.6:1.5),"talk");if(s.date&&s.date.id===id){s.date.sc+=a[1];s.date.q=(s.date.q||0)+1;}return{score:a[1],reply:a[2]};};
N.askNumber=function(s,id){const w=s.W[id];if(w.st!=="met"||w.ask<3)return null;if(w.sum>=3){w.st="num";w.tr=Math.max(w.tr,14+w.sum*2);touch(s,id);emit(s,{k:"num",id});return"yes";}w.ask=0;w.sum=0;w.tr=Math.max(5,w.tr-3);w.ls=s.abs;return"no";};   // he may try again another time

/* ================= phone ================= */
const barred=(s,id)=>{const w=s.W[id],q=N.where(s,id).k;return w.st==="ex"?"never":w.mad>=1?"mad":q==="sleep"?"asleep":null;};
N.textQ=function(s,id){const w=s.W[id];if(!known(w)||w.st==="ex")return null;const b=barred(s,id);if(b)return{no:b};if(w.tx>0&&s.abs-w.ls<2.5)return{no:"spam"};return{q:X.women[id].texts[(w.tx||0)%4]};};
N.text=function(s,id,o){const w=s.W[id],t=N.textQ(s,id);if(!t)return null;if(t.no){if(t.no==="spam"||t.no==="asleep")add(s,id,-1.5,t.no);return{line:t.no};}const a=t.q.o[o];if(!a)return null;w.tx++;w.ls=s.abs;touch(s,id);add(s,id,a[1]*1.2,"text");return{score:a[1],reply:a[2]};};
N.call=function(s,id){const w=s.W[id];if(!known(w))return null;const b=barred(s,id);if(b){if(b==="asleep")add(s,id,-3,b);return{line:b};}if(N.where(s,id).work||N.where(s,id).k==="work")return{line:"working"};if(s.abs-w.lc<10)return{line:"spam"};const c=X.women[id].calls[w.cl%3];w.cl++;w.lc=s.abs;touch(s,id);add(s,id,c[1],"call");return{score:c[1],reply:c[0]};};
N.sorry=function(s,id){const w=s.W[id];if(!known(w)||w.st==="ex")return null;if(w.mad<=0)return{ok:1,i:0};if(s.abs-(w.so||-99)<8)return{ok:0,i:1};w.so=s.abs;touch(s,id);const ok=w.mad<2;w.mad=Math.max(0,w.mad-1.2);if(ok)add(s,id,2,"sorry");return{ok:ok?1:0,i:ok?0:1};};

/* ================= presents ================= */
N.buyGift=function(s,g){const q=X.gifts[g];if(!q||s.wallet.c<q[2])return"short";s.wallet.c-=q[2];s.bag[g]=Math.min(9,(s.bag[g]||0)+1);return"ok";};
N.give=function(s,id,g){const w=s.W[id],k=X.women[id];if(!s.bag[g]||w.st==="ex"||w.st==="new")return null;if(s.abs-w.lg<20)return{line:"one"};let v=k.gifts[g]||0;s.bag[g]--;if(!s.bag[g])delete s.bag[g];if(w.had[g]&&v>0)v=Math.max(0,v-1.5*w.had[g]);w.had[g]=(w.had[g]||0)+1;w.lg=s.abs;touch(s,id);s.st.gifts++;add(s,id,v*2,"gift");if(s.date&&s.date.id===id)s.date.sc+=v;return{score:v,i:v<0?0:v<1?1:v<2.5?2:3};};

/* ================= dates ================= */
const DK=N.DK=["dinner","drive","club","cinema","beach"],DOPEN={dinner:"dinner",club:"sunbird",cinema:"cinema"},DAY={beach:[[7,20.5]]};
N.can=(kind,tod)=>DOPEN[kind]?N.isOpen(DOPEN[kind],tod)&&N.isOpen(DOPEN[kind],tod+1.5):DAY[kind]?inH(DAY[kind],tod):true;
/* he asks; the answer is yes (null) or the reason it is not */
N.refuse=function(s,id,kind,x){x=x||{};const w=s.W[id],k=X.women[id],q=N.where(s,id);if(!known(w)||!DK.includes(kind))return"newto";if(s.date)return"busy";const b=barred(s,id);if(b)return b;if(x.stars)return"gun2";if(q.k==="work"||q.work)return"working";if(!N.can(kind,s.tod))return"shut";if(s.al>=50)return"drunk";if(s.abs-w.ld<9)return"soon";if((k.likes[kind]||0)<0&&w.tr<65)return"dislike";if((kind==="club"||kind==="drive")&&w.tr<24&&w.dates<1)return"newto";if(w.tr<12)return"newto";return null;};
N.invite=function(s,id,kind,x){const no=N.refuse(s,id,kind,x);if(no){if(no==="asleep")add(s,id,-1.5,"asleep");return{no};}const w=s.W[id];w.out=0;touch(s,id);const homey=w.st==="home"&&N.where(s,id).k==="home";s.date={id,kind,st:homey?"ride":"pick",by:s.abs+7,sc:X.women[id].likes[kind]*1.2,q:0,did:{},log:[]};emit(s,{k:"date",id,kind});return{ok:1,home:homey};};
N.pick=function(s){const d=s.date;if(!d||d.st!=="pick")return false;d.st="ride";touch(s,d.id);emit(s,{k:"picked",id:d.id});return true;};
N.arrive=function(s){const d=s.date;if(!d||d.st!=="ride")return false;d.st="there";emit(s,{k:"there",id:d.id});return true;};
/* something happens while she is with him */
const HURT={speedy:[2,1.5],crash:[4,3],police:[9,6],gun:[10,8],wild:[14,10],drunk:[8,5],lost:[5,3]};
N.incident=function(s,id,k,scale){const h=HURT[k],w=s.W[id];if(!h||!w||w.st==="ex"||w.st==="new")return false;w._i=w._i||{};if(s.abs-(w._i[k]||-9)<(k==="speedy"||k==="crash"?0.12:0.4))return false;w._i[k]=s.abs;const f=k==="speedy"?X.women[id].speed:k==="drunk"?X.women[id].drink:1;if(s.date&&s.date.id===id){s.date.sc-=h[1]*f*(scale||1);s.date.log.push(k);}emit(s,{k:"line",id,line:k==="wild"?"gun":k==="lost"?"late":k});if(k==="wild")w.viol++;add(s,id,-h[0]*f*(scale||1),k);if(s.W[id].viol>=2&&w.st!=="ex"){N.leave(s,id,"leave");return true;}if(s.date&&s.date.id===id&&s.date.sc<-9)N.walkOut(s);return true;};
N.walkOut=function(s){const d=s.date;if(!d)return;s.W[d.id].ld=s.abs;s.W[d.id].dates++;s.date=null;emit(s,{k:"walkout",id:d.id});add(s,d.id,-6,"bad date");};
/* what they do there. v: the film, the dish, how well they danced (0..3) */
N.doing=function(s,k,v){const d=s.date;if(!d||d.did[k])return null;const w=X.women[d.id];d.did[k]=v==null?1:v;let n=0;if(k==="film")n=v===w.film?3:v==="loud"?-1.5:0.5;else if(k==="dish")n=v===w.dish?2:0.5;else if(k==="dance")n=[-0.5,1,2.5,3.5][v]||0;else if(k==="walk"||k==="view")n=1.5;d.sc+=n;add(s,d.id,n*0.8,k);touch(s,d.id);return n;};
N.ready=s=>{const d=s.date;if(!d||d.st!=="there")return false;const n={dinner:3,drive:2,club:0,cinema:1,beach:2}[d.kind];return d.q>=n&&!!d.did[{dinner:"dish",drive:"view",club:"danced",cinema:"film",beach:"walk"}[d.kind]];};
/* the end of the evening */
N.bye=function(s,how){const d=s.date;if(!d)return null;const id=d.id,w=s.W[id];let r={how,rate:d.sc>=6?"good":d.sc>=0?"ok":"bad"};
 if(how==="kiss"){r.yes=w.st==="together"||w.st==="home"||w.tr+d.sc*1.5>=38&&w.dates>=1&&s.al<50;add(s,id,r.yes?3:-2,"kiss");r.line=r.yes?"kiss":"nokiss";}
 if(how==="in"){r.yes=w.mad<1&&s.al<50&&(w.st==="together"||w.st==="home"||w.tr+d.sc>=52&&w.dates>=2);if(!r.yes)add(s,id,-2,"in");else add(s,id,3,"in");r.line=r.yes?"in":"notin";if(!r.yes)return Object.assign(r,{stay:1});}
 if(s.date!==d)return r;w.dates++;s.st.dates++;w.ld=s.abs;if(w.st==="num")w.st="dating";add(s,id,clamp(d.sc*0.9,-10,9),"date");s.date=null;touch(s,id);
 if(s.her&&s.her!==id&&s.W[s.her].st!=="ex"){const o=s.W[s.her];o.out++;if(s.r()<0.45*o.out||r.yes&&how==="in"){const q=s.her;emit(s,{k:"line",id:q,line:"heard"});N.leave(s,q,"heard");}}
 emit(s,{k:"dated",id,rate:r.rate});return r;};
N.busted=function(s){if(s.date&&s.date.st!=="pick"){const id=s.date.id;s.date=null;add(s,id,-12,"police");s.W[id].ld=s.abs;emit(s,{k:"line",id,line:"police"});}};
/* the serious questions */
N.steady=function(s,id){const w=s.W[id];if(w.st!=="dating")return null;touch(s,id);if(barred(s,id))return{yes:0,line:barred(s,id)};if(w.tr>=60&&w.dates>=3){if(s.her&&s.her!==id){const q=s.her;N.leave(s,q,"heard");}w.st="together";w.since=s.abs;s.her=id;emit(s,{k:"steady",id});return{yes:1,line:"steady"};}add(s,id,-1,"rushed");return{yes:0,line:"nosteady"};};
N.move=function(s,id){const w=s.W[id];if(w.st!=="together")return null;touch(s,id);if(barred(s,id))return{yes:0,line:barred(s,id)};if(w.tr>=80&&w.dates>=5&&s.abs-w.since>=24){w.st="home";w.homeAt=s.abs;emit(s,{k:"moved",id});return{yes:1,line:"move"};}add(s,id,-1,"rushed");return{yes:0,line:"nomove"};};
/* once, after some days, she may give it another try. Not after violence, not after a second end */
N.again=function(s,id){const w=s.W[id];if(w.st!=="ex")return null;if(w.sec>=1||s.abs-w.exAt<72)return{yes:0,line:"never"};w.sec=1;w.st="num";w.tr=22;w.mad=0;w.ld=-99;w.out=0;w.since=0;touch(s,id);emit(s,{k:"again",id});return{yes:1,line:"again"};};
/* at home: cook, sit together. One of each every eight hours counts */
N.homeDo=function(s,id,k){const w=s.W[id];if(w.st!=="home")return null;w._h=w._h||{};touch(s,id);if(s.abs-(w._h[k]||-99)<8)return{n:0};w._h[k]=s.abs;const n=w.mad>=1?0.5:k==="cook"?3:2;add(s,id,n,k);return{n};};

/* ================= clubs: door, drinks, taxi ================= */
const PRICE=X.price;N.LIMIT=20;                         // over this he does not drive
N.drunk=s=>s.al<8?0:s.al<25?1:s.al<50?2:s.al<75?3:4;
N.canDrive=s=>s.al<=N.LIMIT;
/* the bouncer: null = come in, else why not. x: {stars, gun} */
N.bounce=(s,p,x)=>!inH([p.open],s.tod)?"shut":x&&x.stars?"stars":x&&x.gun?"gunD":s.al>=60?"drunkD":null;
N.pay=function(s,n){if(s.wallet.c<n)return false;s.wallet.c-=n;return true;};
N.enter=function(s,p,how,x){if(N.has(s,p))return"ok";const no=N.bounce(s,p,x);if(no)return no;const c=how==="skip"?PRICE.skip:how==="vip"?PRICE.vip:PRICE.door;if(!N.pay(s,c))return"short";s.pass={id:p.id,until:s.abs+9};if(how==="vip")s.vip={id:p.id,until:s.abs+9};emit(s,{k:"in",at:p.id});return"ok";};
N.has=(s,p)=>!!(s.pass&&s.pass.id===p.id);N.hasVip=(s,p)=>!!(s.vip&&s.vip.id===p.id);
const ALC={water:-9,soda:0,beer:13,wine:15,cocktail:20,whisky:25};
N.drink=function(s,k){const q=X.bar[k];if(!q)return"no";if(ALC[k]>0&&s.al>=85)return"drunkD";if(!N.pay(s,q[2]))return"short";s.al=clamp(s.al+ALC[k],0,100);if(ALC[k]>0)s.st.drinks++;return"ok";};
N.taxi=function(s){if(!N.pay(s,PRICE.taxi)){if(s.wallet.c>0&&s.al<=N.LIMIT)return"short";}s.st.taxis++;return"ok";};   // nobody is stranded drunk: with no money the driver takes him anyway

/* ================= the dance: moves come towards the ring on the beat ================= */
N.track=function(seed,bars){const r=R.rng(seed||1),L=[];let last=0;for(let b=0;b<(bars||8);b++)for(let q=0;q<4;q++){if(b===0&&q<2)continue;const hard=b/(bars||8);if(q%2&&r()>0.45+hard*0.4)continue;let m=Math.floor(r()*3);if(m===last&&r()<0.5)m=(m+1)%3;last=m;L.push({b:4+b*4+q,m});if(hard>0.45&&q===3&&r()<0.4)L.push({b:4+b*4+q+0.5,m:(m+1)%3});}return L;};
N.WIN=[0.10,0.20];                                      // seconds for "perfect" and "good"
N.judge=function(D,beat,m,spb){let b=null,bd=9;for(const n of D.L){if(n.hit!=null)continue;const d=Math.abs(n.b-beat)*spb;if(d<bd){bd=d;b=n;}}if(!b||bd>N.WIN[1]*1.4)return{r:-1};if(b.m!==m||bd>N.WIN[1]){b.hit=0;D.run=0;return{r:0,n:b};}const r=bd<=N.WIN[0]?2:1;b.hit=r;D.run=(D.run||0)+1;D.top=Math.max(D.top||0,D.run);return{r,n:b};};
N.miss=function(D,beat,spb){for(const n of D.L)if(n.hit==null&&(beat-n.b)*spb>N.WIN[1]*1.05){n.hit=0;D.run=0;}};
N.danced=function(s,D){const n=D.L.length,hit=D.L.filter(q=>q.hit>0).length,pf=D.L.filter(q=>q.hit===2).length,k=(hit+pf*0.35)/(n*1.2),v=k<0.35?0:k<0.62?1:k<0.88?2:3;s.st.dances++;s.st.best=Math.max(s.st.best,v);if(s.date&&s.date.kind==="club"&&s.date.st==="there"){N.doing(s,"dance",v);s.date.did.danced=1;}return{v,hit,n,pf};};

/* ================= the save: every field is checked when it comes back ================= */
const num=(v,a,b,d)=>typeof v==="number"&&isFinite(v)?clamp(v,a,b):d,r2=v=>Math.round(v*100)/100,STS=["new","met","num","dating","together","home","ex"];
N.dump=function(s){const W={};for(const id of IDS){const w=s.W[id];if(w.st==="new"&&!w.ask)continue;W[id]={st:w.st,tr:r2(w.tr),mad:r2(w.mad),ask:w.ask,sum:w.sum,tp:w.tp,tx:w.tx,cl:w.cl,nt:w.nt,dates:w.dates,viol:w.viol,sec:w.sec,out:w.out,had:Object.fromEntries(Object.keys(X.gifts).filter(g=>w.had[g]).map(g=>[g,w.had[g]])),t:["lt","lc","lg","ls","ld","last","since","exAt"].map(k=>r2(Math.max(-999,w[k]-s.abs)))};}
 const d=s.date;return{v:1,abs:r2(s.abs),al:Math.round(s.al),W,her:s.her,good:s.good,end:s.end,bag:Object.fromEntries(Object.keys(X.gifts).filter(g=>s.bag[g]).map(g=>[g,s.bag[g]])),pass:s.pass?[s.pass.id,r2(s.pass.until-s.abs),s.vip&&s.vip.id===s.pass.id?1:0]:null,date:d?{id:d.id,kind:d.kind,st:d.st==="pick"?"pick":"ride",by:r2(d.by-s.abs),sc:r2(d.sc),q:d.st==="there"?d.q:0,did:Object.assign({},d.did)}:null,st:Object.assign({},s.st)};};
N.load=function(s,j){if(!j||typeof j!=="object"||Array.isArray(j))return s;s.abs=num(j.abs,0,1e7,s.abs);s.abs=Math.floor(s.abs/24)*24+s.tod;s.day=Math.floor(s.abs/24);s.al=num(j.al,0,100,0);s.good=Math.floor(num(j.good,0,99,0));s.end=j.end?1:0;for(const g in X.gifts){const n=Math.floor(num((j.bag||{})[g],0,9,0));if(n)s.bag[g]=n;}for(const k in s.st)s.st[k]=Math.floor(num((j.st||{})[k],0,1e6,0));
 const JW=j.W&&typeof j.W==="object"?j.W:{};for(const id of IDS){const a=JW[id],w=s.W[id];if(!a||typeof a!=="object"||!STS.includes(a.st))continue;w.st=a.st;w.tr=num(a.tr,0,100,10);w.mad=num(a.mad,0,3,0);w.ask=Math.floor(num(a.ask,0,3,0));w.sum=num(a.sum,-9,9,0);for(const k of["tp","tx","cl","nt","dates"])w[k]=Math.floor(num(a[k],0,1e5,0));w.viol=Math.floor(num(a.viol,0,9,0));w.sec=Math.floor(num(a.sec,0,9,0));w.out=Math.floor(num(a.out,0,99,0));for(const g in X.gifts){const n=Math.floor(num((a.had||{})[g],0,99,0));if(n)w.had[g]=n;}["lt","lc","lg","ls","ld","last","since","exAt"].forEach((k,i)=>w[k]=s.abs+num((Array.isArray(a.t)?a.t:[])[i],-9999,0,-99));}
 // only one can be the girlfriend; she is the one who says so herself
 const t=IDS.filter(id=>["together","home"].includes(s.W[id].st));for(const id of t.slice(1))s.W[id].st="dating";s.her=t[0]||"";
 if(Array.isArray(j.pass)&&SITES.some(p=>p.id===j.pass[0]&&p.kind==="club")){const u=s.abs+num(j.pass[1],0,9,0);s.pass={id:j.pass[0],until:u};if(j.pass[2])s.vip={id:j.pass[0],until:u};}
 const d=j.date;if(d&&typeof d==="object"&&s.W[d.id]&&known(s.W[d.id])&&s.W[d.id].st!=="ex"&&DK.includes(d.kind))s.date={id:d.id,kind:d.kind,st:d.st==="pick"?"pick":"ride",by:s.abs+num(d.by,0,7,3),sc:num(d.sc,-9,30,0),q:Math.floor(num(d.q,0,9,0)),did:{},log:[]},Object.keys(d.did&&typeof d.did==="object"?d.did:{}).forEach(k=>{if(["film","dish","dance","danced","walk","view"].includes(k))s.date.did[k]=typeof d.did[k]==="number"?d.did[k]:1;});return s;};
N.level=w=>w.tr<15?0:w.tr<38?1:w.tr<60?2:w.tr<85?3:4;
G.RWN=N;if(node)module.exports=N;
})(typeof window!=="undefined"?window:globalThis);
