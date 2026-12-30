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
M.ADULT={pick:(st,r)=>st===2&&r<0.09?"bar":st===3&&r<0.06?"nightshop":null,items:M.ITEMS};
/* no new doors on the ground the night spots own (rw_night_sim.js) */
if(window.RWN&&RWN.SITES)for(const s of RWN.SITES)M.AVOID.push({x:s.x,z:s.z,r:Math.hypot(s.w,s.d)/2+6});
const B={ceil:"#2a2420",trim:"#1b1d22",door:"#3a2a20",brass:"#c9a35a",sky:"#1d2733",glow:"#ffb86b",black:"#1b1d22",steel:"#6b6f77",pot:"#6d675f",leaf:"#2f4a22",linen:"#c9c0b0",wood:"#5a3b28",stone:"#3a3539",corn:"#d9a93a",rubber:"#2d3238"};
U.PAINTS.bar=["#5a2a2a","#2d3a46","#3f3330","#2f3f33"].map(w=>Object.assign({},B,{wall:w,floor:"#4a3426",panel:"#2b1d18",cush:"#7a2a33",accent:"#c9a35a"}));
U.PAINTS.nightshop=["#dfe6ee","#e6ecd8","#eee2d8","#e2e2ea"].map(w=>Object.assign({},B,{wall:w,ceil:"#f1f3f6",sky:"#121a24",floor:"#b9bcc0",panel:"#1f3146",cush:"#1f6fb2",accent:"#ffd34d",stone:"#d9d3c6",linen:"#efe9dc"}));
})();
