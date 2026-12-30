/* rw_rooms_adult.js - the grown-up game's extra rooms behind the doors of rw_rooms_sim.js (job 1230-0905): a bar on some brick corners and a night shop
   on some concrete ones. Everyone in them is an adult; a drink is a drink and nothing more. Kept out of the children's download by adult_only/. */
(function(){"use strict";
if(!window.RWRM||!window.RWRMU||!RW.on("rooms"))return;
const M=RWRM,U=RWRMU;
M.TYPES.bar={name:"Bar",shell:"rm_hall",sub:"A quiet drink and a long chat",noun:["Bar","Tavern","Lounge","Taproom"],job:"Bartender",
 line:"Evening. What can I get you?",ans:[["A beer, please.","Coming up. Mind the foam."],["Just a lemonade.","Good choice. On the house."],["Bye!","Take care out there."]],
 items:[{id:"beer",name:"Glass of beer",kind:"buy",price:4,line:"Cold, with a head on it."},{id:"wine",name:"Glass of wine",kind:"buy",price:5,line:"Red, from somewhere sunny."},{id:"lemonade",name:"Lemonade",kind:"buy",price:2,line:"Fizzy and sharp."},{id:"stool",name:"Bar stool",kind:"sit",line:"You sit at the bar."},{id:"jukebox",name:"Jukebox",kind:"use",line:"A slow song starts. Someone sighs."},{id:"coaster",name:"Beer mat",kind:"take",line:"A cardboard mat with the bar's name."}]};
M.TYPES.nightshop={name:"Night Shop",shell:"rm_shop",sub:"Open when nothing else is",noun:["Night Shop","24 Hours","Late Store","All Night"],job:"Night clerk",
 line:"Long night. What do you need?",ans:[["Coffee.","Strong or stronger?"],["Just browsing.","Take your time. I'm not going anywhere."],["Bye!","Stay safe."]],
 items:[{id:"coffee_n",name:"Coffee to go",kind:"buy",price:2,line:"Hot and black."},{id:"crisps",name:"Crisps",kind:"buy",price:1,line:"Salt and vinegar."},{id:"batteries",name:"Batteries",kind:"buy",price:3,line:"Four, in a pack."},{id:"paper",name:"Free paper",kind:"take",line:"Yesterday's news, today."},{id:"fridge",name:"Drinks fridge",kind:"look",line:"Humming. Every can faces front."},{id:"microwave",name:"Microwave",kind:"use",line:"Ping. Something inside is very hot."}]};
for(const t of["bar","nightshop"])for(const it of M.TYPES[t].items)M.ITEMS.add(it.id);
/* which corners: about one brick front in eleven is a bar, one concrete front in sixteen a night shop */
M.ADULT={pick:(st,r)=>st===2&&r<0.09?"bar":st===3&&r<0.06?"nightshop":null,items:M.ITEMS,pay:dist=>Math.min(200,60+Math.round(dist/40)*20)};   // an errand pays like a small job here: 60 to 200
/* no new doors on the ground the night spots own (rw_night_sim.js) */
if(window.RWN&&RWN.SITES)for(const s of RWN.SITES)M.AVOID.push({x:s.x,z:s.z,r:Math.hypot(s.w,s.d)/2+6});
const B={ceil:"#2a2420",trim:"#1b1d22",door:"#3a2a20",brass:"#c9a35a",sky:"#1d2733",glow:"#ffb86b",black:"#1b1d22",steel:"#6b6f77",pot:"#6d675f",leaf:"#2f4a22",linen:"#c9c0b0",wood:"#5a3b28",stone:"#3a3539",corn:"#d9a93a",rubber:"#2d3238"};
U.PAINTS.bar=["#5a2a2a","#2d3a46","#3f3330","#2f3f33"].map(w=>Object.assign({},B,{wall:w,floor:"#4a3426",panel:"#2b1d18",cush:"#7a2a33",accent:"#c9a35a"}));
U.PAINTS.nightshop=["#dfe6ee","#e6ecd8","#eee2d8","#e2e2ea"].map(w=>Object.assign({},B,{wall:w,ceil:"#f1f3f6",sky:"#121a24",floor:"#b9bcc0",panel:"#1f3146",cush:"#1f6fb2",accent:"#ffd34d",stone:"#d9d3c6",linen:"#efe9dc"}));
/* the shapes of the grown-up things and how a bar and a night shop are dressed, with the shared solids of rw_rooms.js */
{const{SH,DRESS,DRESSED,WHERE,C,MIX,bottle,tin,chair,table,taps}=U;
 Object.assign(SH,{
  beer:L=>{L.cyl(0,0.08,0,0.045,0.16,"#e8a83a");L.cyl(0,0.18,0,0.047,0.04,C.wht);L.box(0.06,0.08,0,0.02,0.1,0.03,"#e8a83a");return 0.24;},
  wine:L=>{L.cyl(0,0.004,0,0.04,0.008,"glass");L.cyl(0,0.05,0,0.006,0.1,"glass");L.cyl(0,0.14,0,0.045,0.09,C.plum);L.cyl(0,0.21,0,0.045,0.05,"glass");return 0.26;},
  lemonade:L=>{L.cyl(0,0.07,0,0.04,0.14,"#f4e07a");L.cyl(0.02,0.14,0,0.004,0.16,C.grn,[0,0,0.3]);return 0.22;},
  jukebox:L=>{L.box(0,0.6,0,0.7,1.2,0.5,"#8a2a2a");L.sph(0,1.2,0,0.35,"#d8b84a",0.6);L.box(0,1.0,0.26,0.5,0.25,0.01,C.cyn);for(let i=0;i<3;i++)L.box(-0.2+i*0.2,0.55,0.26,0.12,0.2,0.01,MIX[i]);return 1.6;},
  coaster:L=>{L.cyl(0,0.006,0,0.05,0.012,"#d8c9a4");L.cyl(0,0.013,0,0.03,0.004,C.red);return 0.04;},
  coffee_n:L=>{L.cyl(0,0.07,0,0.04,0.14,C.wht);L.cyl(0,0.15,0,0.042,0.02,C.blk);L.box(0,0.08,0,0.085,0.04,0.085,"#b89a6a");return 0.2;},
  crisps:L=>{L.box(0,0.09,0,0.14,0.18,0.05,"#e8c23a");L.box(0,0.12,0.026,0.08,0.06,0.004,C.red);return 0.22;},
  batteries:L=>{for(let i=0;i<4;i++){L.cyl(-0.045+i*0.03,0.03,0,0.012,0.06,C.blk);L.cyl(-0.045+i*0.03,0.064,0,0.006,0.008,"#d8b84a");}return 0.1;},
  paper:L=>{for(let i=0;i<5;i++)L.box(0,0.004+i*0.008,0,0.3,0.008,0.4,i%2?C.wht:C.crm);return 0.08;},
  fridge:L=>{L.box(0,0.95,0,0.8,1.9,0.6,C.sil);L.box(0,0.95,0.31,0.7,1.7,0.02,"glass");for(let r=0;r<3;r++){L.box(0,0.3+r*0.5,0.05,0.7,0.02,0.5,C.sil);for(let i=0;i<4;i++)L.cyl(-0.24+i*0.16,0.37+r*0.5,0.15,0.04,0.12,MIX[(i+r)%8]);}return 2.0;},
  microwave:L=>{L.box(0,0.14,0,0.5,0.28,0.34,C.sil);L.plane(-0.06,0.14,0.171,0.28,0.2,C.blk);L.cyl(0.18,0.18,0.171,0.025,0.02,C.blk,[Math.PI/2,0,0]);L.cyl(0.18,0.09,0.171,0.025,0.02,C.blk,[Math.PI/2,0,0]);return 0.32;}});
 Object.assign(WHERE,{jukebox:"floor",fridge:"floor"});Object.assign(DRESSED,{bar:[0.33,0.33,0.38],nightshop:[0.55,0.55,0.62]});
 DRESS.bar=(A,G,L)=>{L.box(0,1.65,-3.52,3.8,1.5,0.02,"mirror");for(let r=0;r<2;r++){const y=1.5+r*0.5;L.box(0,y-0.01,-3.45,3.8,0.03,0.24,C.brn);for(let i=0;i<12;i++)bottle(L,-1.65+i*0.3,y,-3.45,MIX[(i*3+r)%8],0.26+(i%3)*0.03);}
  for(const x of[-1.0,0,1.0]){L.cyl(x,0.72,-1.8,0.17,0.06,C.plum);L.cyl(x,0.35,-1.8,0.03,0.7,C.blk);L.cyl(x,0.02,-1.8,0.18,0.04,C.blk);}
  taps(L,0,1.09,-2.9);for(let i=0;i<4;i++){const x=0.3+i*0.22;if(L.free(x,1.09,-2.75))L.cyl(x,1.17,-2.75,0.035,0.16,"glass");}if(L.free(1.3,1.09,-2.75))L.box(1.3,1.13,-2.75,0.3,0.08,0.3,C.blk);
  for(const[x,z]of[[-1.2,1.2],[1.2,0.4]]){table(L,x,z,0.4,C.brn);chair(L,x-0.7,z,Math.PI/2,C.plum);chair(L,x+0.7,z,-Math.PI/2,C.plum);}
  for(let i=0;i<5;i++){L.cyl(-3.5+i*1.75,3.2,0,0.004,0.6,C.blk);L.cone(-3.5+i*1.75,2.85,0,0.18,0.2,"#d8b84a");L.sph(-3.5+i*1.75,2.8,0,0.05,"#fff1c0");}};
 DRESS.nightshop=(A,G,L)=>{for(let r=0;r<3;r++){const y=0.4+r*0.6;for(let i=0;i<9;i++){const x=-3.4+i*0.36;if(!L.free(x,y,-2.75))continue;if(r===2)tin(L,x,y,-2.75,MIX[(i+r)%4]);else L.box(x,y+0.09,-2.75,0.2,0.18,0.06,MIX[(i*3+r)%8]);}}
  for(let r=0;r<3;r++){const y=0.35+r*0.6;for(let i=0;i<10;i++){const z=-2.3+i*0.42;if(!L.free(-3.56,y,z))continue;if(r)bottle(L,-3.56,y,z,MIX[(i+r*2)%8],0.24);else L.box(-3.56,y+0.1,z,0.16,0.2,0.22,MIX[(i+5)%8]);}}
  L.box(1.6,1.25,-1.3,0.4,0.32,0.3,C.blk);L.cyl(1.6,1.44,-1.3,0.1,0.06,C.sil);L.box(2.3,0.2,0.8,0.5,0.4,0.5,C.red);L.cyl(2.3,0.5,0.8,0.2,0.2,C.yel);};}
})();
