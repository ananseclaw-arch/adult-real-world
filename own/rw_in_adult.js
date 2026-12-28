/* rw_in_adult.js - stage 4, Adult Real World only. The bank, the corner shops and the two night clubs that were already walk-in get more in them;
   the bank counter keeps your savings; and nobody slips indoors while wanted. Loaded from rw_version.js, after rw_in_rooms.js.
   Nothing added here can be bumped into except furniture flat against a wall or in a corner, so robberies and club nights run as before. */
(function(){"use strict";
if(!window.RWINU||!window.RWK||!window.RWN||!RW.on("walkin"))return;
const I=RWINU,R=window.RWINR,G=["#c0392b","#e8a13a","#2e7d5b","#3567a8","#8c4a9e","#d8d2c0","#e0662e","#1f8a8a"];
const wrapF=(o,k,f)=>{const g=o[k];o[k]=function(...a){return f.call(this,g,a);};};

I.can.push(S=>S.cr&&S.cr.level>0?"Not while you are wanted. Lose them first.":null);

/* ---------- the bank and the shops: extra boxes [u0,u1,v0,v1,y0,y1,solid,material,colour] ---------- */
wrapF(RWK,"room",(g,a)=>{const p=a[0],o=g.apply(RWK,a),b=(...q)=>o.push(q),w=p.w/2,d=p.d,T=0.2;
 const plant=(u,v,y,s)=>{b(u-0.2*s,u+0.2*s,v-0.2*s,v+0.2*s,y,y+0.42*s,y<0.2?"low":0,"wood","#6d5037");b(u-0.3*s,u+0.3*s,v-0.3*s,v+0.3*s,y+0.42*s,y+0.8*s,0,"cloth","#2f6b38");b(u-0.18*s,u+0.18*s,v-0.18*s,v+0.18*s,y+0.8*s,y+1.12*s,0,"cloth","#3b8046");};
 if(p.kind==="bank"){const W=w-T-0.02,back=d-T-0.04;
  b(-4.4,-1.6,0.15,8.85,0.09,0.102,0,"cloth","#6d1f2a");for(const u of[-4.4,-1.68])b(u,u+0.08,0.15,8.85,0.1,0.108,0,"metal","#b98a2c");
  for(const s of[-1,1]){const u0=s<0?-W:W-0.05;b(u0,u0+0.05,0.4,11.4,0.09,1.15,0,"wood","#5b3f2a");b(u0,u0+0.05,0.4,11.4,1.15,1.24,0,"metal","#b98a2c");for(const v of[2.4,5.6,8.8]){b(u0,u0+0.05,v-0.34,v+0.34,1.15,p.h-0.6,0,"stone","#e7e1d3");b(u0+(s<0?0.04:-0.04),u0+0.05+(s<0?0.04:-0.04),v+0.75,v+2.05,1.9,3.1,0,"metal","#b98a2c");b(u0+(s<0?0.07:-0.07),u0+0.05+(s<0?0.07:-0.07),v+0.85,v+1.95,2.0,3.0,0,"cloth",s<0?"#31584a":"#2f4a6a");}}
  /* the two flat panels either side of the seal become framed pictures of the city: sky, sun, towers, the river */
  for(const c of[-7.9,-1.1]){b(c-1.1,c+1.1,11.5,11.52,2.5,4.4,0,"metal","#b98a2c");b(c-1.0,c+1.0,11.49,11.5,2.6,4.3,0,"cloth",c<-5?"#9cc4dd":"#e9b77e");b(c+0.35,c+0.65,11.485,11.49,3.75,4.05,0,"lamp","#fff0b8");
   [[-0.95,0.55],[-0.62,1.05],[-0.3,0.75],[0.02,1.25],[0.36,0.6],[0.7,0.9]].forEach(([u,h],i)=>{const col=(c<-5?["#3f5f78","#2c4358"]:["#7a4a4a","#54333f"])[i%2];b(c+u,c+u+0.28,11.47,11.485,2.95,2.95+h,0,"cloth",col);for(let y=3.05;y<2.9+h;y+=0.2)b(c+u+0.07,c+u+0.21,11.465,11.47,y,y+0.07,0,"lamp","#f5e3a8");});
   b(c-1.0,c+1.0,11.47,11.49,2.6,2.95,0,"cloth","#2f6b73");for(const[u,y]of[[-0.6,2.72],[0.1,2.82],[0.5,2.68]])b(c+u,c+u+0.4,11.465,11.47,y,y+0.025,0,"cloth","#8fc3c6");}
  /* the bank's seal behind the tellers, built in steps, and a clock over it */
  const disc=(cy,r,v0,v1,m,c)=>{for(let k=0;k<12;k++){const y0=cy-r+k*r/6,y1=y0+r/6,hw=r*Math.sqrt(Math.max(0,1-Math.pow((y0+y1-2*cy)/(2*r),2)));b(-4.5-hw,-4.5+hw,v0,v1,y0,y1,0,m,c);}};
  disc(3.3,1.05,11.55,11.6,"metal","#b98a2c");disc(3.3,0.85,11.52,11.55,"cloth","#1f3b2f");for(let k=0;k<3;k++)b(-4.95+k*0.36,-4.77+k*0.36,11.5,11.52,3.0,3.55,0,"metal","#e8cf7a");b(-5.05,-3.95,11.5,11.52,3.58,3.72,0,"metal","#e8cf7a");b(-5.05,-3.95,11.5,11.52,2.85,2.97,0,"metal","#e8cf7a");
  b(-4.95,-4.05,11.53,11.6,4.45,5.25,0,"metal","#22252a");b(-4.87,-4.13,11.51,11.53,4.53,5.17,0,"lamp","#f4f0e4");b(-4.52,-4.48,11.49,11.51,4.83,5.1,0,"metal","#16181b");b(-4.52,-4.28,11.49,11.51,4.83,4.87,0,"metal","#16181b");
  for(const u of[-8.6,2.8])plant(u,9.5,1.15,0.55);for(const u of[-W+0.45,W-0.45])plant(u,0.75,0.09,1.25);
  for(const v of[5.6,6.8]){b(W-0.55,W,v,v+0.9,0.09,1.75,"low","metal","#2a4a6e");b(W-0.57,W-0.55,v+0.15,v+0.75,1.05,1.5,0,"lampc","#9fe0ff");b(W-0.66,W-0.55,v+0.2,v+0.7,0.9,0.96,0,"metal","#c9ccd0");}
  for(const[u,v]of[[-3,4],[-3,7.4],[3.4,5.6]]){b(u-0.02,u+0.02,v-0.02,v+0.02,p.h-1.25,p.h-0.3,0,"metal","#b98a2c");b(u-0.55,u+0.55,v-0.55,v+0.55,p.h-1.33,p.h-1.25,0,"metal","#b98a2c");for(const[x,z]of[[-0.5,-0.5],[0.5,-0.5],[-0.5,0.5],[0.5,0.5],[0,0]])b(u+x-0.08,u+x+0.08,v+z-0.08,v+z+0.08,p.h-1.25,p.h-1.05,0,"lamp","#ffe9bf");}
 }
 if(p.kind==="shop"){const W=w-T-0.02;
  b(-0.9,0.9,0.14,1.0,0.09,0.102,0,"cloth","#3d4a3a");
  for(let j=0;j<4;j++){const y=0.45+j*0.46;b(-4.6,-0.55,8.02,8.13,y-0.04,y,0,"metal","#c9ccd0");for(let i=0;i<20;i++){const u=-4.5+i*0.2;b(u,u+0.11,8.03,8.12,y,y+0.3+((i+j)%3)*0.03,0,"goods",G[(i*3+j*5)%8]);}}
  for(const[u,c]of[[-W,"#e8731c"],[-W+0.62,"#c8302a"]]){b(u,u+0.56,0.45,1.25,0.09,0.55,"low","wood","#8a6748");for(let i=0;i<9;i++){const x=u+0.05+(i%3)*0.17,z=0.52+Math.floor(i/3)*0.23;b(x,x+0.14,z,z+0.18,0.55,0.69,0,"cloth",i%4===3?"#e8c02a":c);}}
  b(W-0.42,W,0.55,1.45,0.09,1.0,"low","metal","#2e3135");for(let j=0;j<3;j++)for(let i=0;i<3;i++)b(W-0.45,W-0.42,0.6+i*0.28,0.84+i*0.28,0.2+j*0.27,0.42+j*0.27,0,"goods",G[(i+j*3)%8]);
  for(const[v,c]of[[2.2,"#c0392b"],[3.9,"#2e7d5b"],[5.6,"#3567a8"]]){b(W-0.03,W,v,v+1.2,1.5,2.7,0,"cloth",c);b(W-0.05,W-0.03,v+0.15,v+1.05,1.7,2.0,0,"cloth","#f1ecdf");b(W-0.05,W-0.03,v+0.3,v+0.9,2.2,2.55,0,"cloth","#e8c02a");}
  for(let i=0;i<5;i++){const u=1.6+i*0.17;b(u,u+0.12,5.42,5.56,1.13,1.27+(i%2)*0.05,0,"goods",G[i]);}
  for(let i=0;i<4;i++)b(3.4+i*0.22,3.56+i*0.22,5.45,5.6,1.13,1.2,0,"goods",G[(i+2)%8]);
 }
 return o;});

/* ---------- the clubs: neon round the walls, framed posters, lights over the floor ---------- */
wrapF(RWN,"room",(g,a)=>{const p=a[0],o=g.apply(RWN,a);if(p.id!=="sunbird"&&p.id!=="depot")return o;const b=(...q)=>o.push(q),w=p.w/2,d=p.d,T=0.46,sb=p.id==="sunbird";
 const neon=sb?["#ffb03a","#ff6a3a"]:["#3fd8ff","#b05bff"];
 for(const s of[-1,1]){const u=s<0?-w+T:w-T-0.04;b(u,u+0.04,1,d-1,sb?3.55:4.1,sb?3.63:4.18,0,"lampw",neon[0]);b(u,u+0.04,1,d-1,sb?3.85:4.45,sb?3.89:4.49,0,"lampw",neon[1]);
  for(let v=3;v<d-4;v+=4.4){b(u+(s<0?0.01:-0.01),u+0.04+(s<0?0.01:-0.01),v,v+1.3,1.55,3.0,0,"metal","#141518");b(u+(s<0?0.04:-0.04),u+0.04+(s<0?0.04:-0.04),v+0.1,v+1.2,1.65,2.9,0,"cloth",G[Math.floor(v+(s<0?1:4))%8]);b(u+(s<0?0.07:-0.07),u+0.04+(s<0?0.07:-0.07),v+0.45,v+0.85,2.0,2.55,0,"lampc","#ffe7c0");}}
 if(!sb){for(const v of[9,14,19])b(-7,5,v-0.06,v+0.06,p.h-1.0,p.h-0.88,0,"metal","#8a9096");for(const v of[9,14,19])for(let u=-6,i=0;u<=4;u+=2,i++)b(u-0.13,u+0.13,v-0.13,v+0.13,p.h-1.22,p.h-1.0,0,"lampw",i%2?neon[0]:neon[1]);}
 return o;});

/* ---------- savings at the teller's window of the bank you can already walk into ---------- */
RWMO.acts.push((S,m)=>{if(!S.rin||!S.cr||S.area||S.mode!=="walk"||S.fall||S.cr.level||S.cr.over||S.cr.rob||S.cr.p.w!=="fist"||!R.bankSheet)return null;const p=(S.W.cr||[]).find(q=>q.kind==="bank");if(!p)return null;const s=p.at(p.stand[0],p.stand[1]);
 return Math.hypot(m.x-s[0],m.z-s[1])<2.2?{k:"bank",t:"Use the bank",i:RWHR.IC.cup,f:()=>R.bankSheet({S})}:null;});
})();
