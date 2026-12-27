/* rw_hero_pack.js - the four characters of Adult Real World: who they are, what they are good at, their six goals, and every word (job 1226-1724).
   Loaded right after rw_pack.js and adds to it. Data only; the rules are in the shared rw_hero_sim.js. Every name, team and company is made up. */
(function(G){
"use strict";
const PK=typeof module!=="undefined"&&typeof require!=="undefined"?require("./rw_pack.js"):G.RW_PACK;
const PAY=[500,800,1200,1800,2600,4000],PLACE={star:[1073,-131],founder:[205,-150],rapper:[392,725],owner:[5,-60]};
const HEROES=[
 {id:"star",name:"Pro Hoops Star",line:"Number 12 of the Fable City Weavers",does:"Shoot against the clock",looks:["as1","as2"],act:"hoops",col:"#d9632b",start:{car:"shogun",money:8000,f:["gym"]},
  perk:{pay:{types:["star2","star4","star6"],k:1.25},run:1.1},perkT:"Arena pay +25%, faster on foot",place:{site:{k:"court",x:1073,z:-140.5,t:0},name:"Weavers Arena",line:"Home of the Fable City Weavers."}},
 {id:"founder",name:"Ultra-Rich Founder",line:"Built a company, bought the tower",does:"Pitch to investors",looks:["ab1","ab2"],act:"pitch",col:"#2f6fb0",start:{car:"formula",money:60000,f:["art","scope"]},
  perk:{town:1.25},perkT:"Shops in West Gate earn 25% more",place:{site:{k:"office",x:215,z:-150,t:3},name:"Fable Tower office",line:"Top floor, corner room."}},
 {id:"rapper",name:"Rapper",line:"The harbour knows every beat",does:"Headline the show",looks:["ac1","ac2"],act:"beat",col:"#8a4fc0",start:{car:"kente",money:6000,f:["piano"]},
  perk:{pay:{types:["rapper2","rapper4","rapper6"],k:1.25}},perkT:"Show pay +25%",place:{site:{k:"stage",x:392,z:737,t:2},name:"Harbour Stage",line:"Open air, next to the big wheel."}},
 {id:"owner",name:"Entrepreneur",line:"One stall today, a street tomorrow",does:"Run and grow a shop",looks:["ab3","ac3"],act:"shop",col:"#2f7a45",start:{car:"tide",money:12000,f:["plants"]},
  perk:{off:0.1},perkT:"10% off cars and furniture",place:{site:{k:"stall",x:14,z:-60,t:3},name:"Market stall",line:"Downtown, on the busy corner."}}];
const S=(at,to,got,fig)=>Object.assign({k:"stop",at,to,got},fig!=null?{fig}:{}),A=(act,need,level)=>({k:"act",act,need,level});
const G6=(hero,who,rows)=>rows.forEach((r,i)=>{const h=HEROES.find(q=>q.id===hero),t={id:hero+(i+1),type:hero+(i+1),hero,n:i+1,lvl:1+(i>>1),who,from:PLACE[hero]};Object.assign(t,r);t.stages=r.stages.map(s=>s==="home"?S(PLACE[hero],h.place.name,"Arrived"):s.k==="act"?Object.assign(s,{at:PLACE[hero],to:h.place.name}):s);PK.TASKS.push(t);PK.money.pay[t.type]=PAY[i];PK.text.types[t.type]=h.name;PK.text.pickup[t.type]=r.go||"On the way";});
G6("star","kojo",[
 {name:"Meet the coach",line:"New season. Come to the arena.",thanks:"Number 12 is yours. Wear it well.",stages:["home"]},
 {name:"Shoot-around",line:"Ten balls, a running clock.",thanks:"Good hands today.",stages:[A("hoops",[3,5,7],4)]},
 {name:"Charity visit",line:"The clinic asked for you by name.",thanks:"You made their week.",stages:[S([310,-389],"Fable City Clinic","Signed and smiling",1),"home"]},
 {name:"Play-off training",line:"Same clock, longer shots.",thanks:"You are ready.",stages:[A("hoops",[4,6,8],5)]},
 {name:"Game day",line:"Two teammates, one press call, on time.",thanks:"Everybody in place.",clock:"soft",stages:[S([700,-390],"First teammate","On board",0),S([930,130],"Second teammate","On board",1),"home"]},
 {name:"The final",line:"Sold out. Last quarter.",thanks:"Champions of Fable City.",stages:[A("hoops",[5,7,9],6)]}]);
G6("founder","efua",[
 {name:"The corner office",line:"Your floor in Fable Tower is ready.",thanks:"Not a bad view.",stages:["home"]},
 {name:"Seed round",line:"Three investors, five questions.",thanks:"They are in.",stages:[A("pitch",[40,60,80],1)]},
 {name:"Three meetings",line:"Bank, builder, city hall. Before lunch.",thanks:"All three said yes.",clock:"soft",stages:[S([-5,150],"The bank","Terms agreed",3),S([-300,133],"The builder","Plans signed",0),S([-110,-130],"City hall","Permit stamped",2)]},
 {name:"Growth round",line:"Harder questions this time.",thanks:"The company just doubled.",stages:[A("pitch",[50,70,85],2)]},
 {name:"Site tour",line:"Show the board what you are building.",thanks:"They want to go faster.",stages:[S([-600,200],"West site","Impressive",1),S([620,725],"Harbour site","Very impressive",4),"home"]},
 {name:"Going public",line:"The whole city is listening.",thanks:"The biggest day in Fable Tower.",stages:[A("pitch",[60,80,92],3)]}]);
G6("rapper","tunde",[
 {name:"The stage is booked",line:"Come and see where you will play.",thanks:"This is your stage now.",stages:["home"]},
 {name:"Sound check",line:"Hit every beat and we are good.",thanks:"Clean. Very clean.",stages:[A("beat",[50,70,85],4)]},
 {name:"Studio run",line:"Pick up the masters, then back here.",thanks:"That is the record.",clock:"soft",stages:[S([200,725],"The studio","Masters on board",0),"home"]},
 {name:"Friday night",line:"Faster set, bigger crowd.",thanks:"They knew every bar.",stages:[A("beat",[55,75,88],5)]},
 {name:"Press day",line:"Radio first, then the photo shoot.",thanks:"You are on every wall.",stages:[S([-5,1050],"Radio station","Interview done",4),S([620,725],"Photo shoot","That is the cover",5),"home"]},
 {name:"Headline show",line:"Your name at the top. Go.",thanks:"Nobody wanted to go home.",stages:[A("beat",[60,80,92],6)]}]);
G6("owner","adwoa",[
 {name:"The empty stall",line:"Good corner. It only needs you.",thanks:"The keys are yours.",stages:["home"]},
 {name:"Opening days",line:"Choose your stock and your price.",thanks:"A real first week.",stages:[A("shop",[50,90,125],1)]},
 {name:"Supplier run",line:"Flour and fruit, before opening time.",thanks:"Fresh and on time.",clock:"soft",stages:[S([200,62],"The bakery","Flour on board",3),S([-200,200],"Fruit market","Fruit on board",4),"home"]},
 {name:"A second shelf",line:"More goods, more people.",thanks:"There is a queue outside.",stages:[A("shop",[80,130,175],2)]},
 {name:"Big order",line:"Three offices want lunch from you.",thanks:"They ordered again for next week.",stages:[S([100,-131],"Fable Tower","Delivered",2),S([-110,-130],"City hall","Delivered",1),S([-300,133],"Clock tower offices","Delivered",0)]},
 {name:"Market day",line:"The whole city comes shopping.",thanks:"Time to look at a bigger place.",stages:[A("shop",[120,190,250],3)]}]);
PK.HEROES=HEROES;
const N=(h,plate)=>PK.REWARDS.push({id:plate,kind:"plate",name:plate,need:{h:h+"6"}});N("star","WEAVER 12");N("founder","FOUNDER");N("rapper","ENCORE");N("owner","OPEN 24");
PK.REWARDS.push({id:"weaver",kind:"paint",name:"Weaver orange",val:"#c9531f",need:{h:"star6"}},{id:"tower",kind:"paint",name:"Tower blue",val:"#234f86",need:{h:"founder6"}},{id:"stage",kind:"paint",name:"Stage violet",val:"#5b2f86",need:{h:"rapper6"}},{id:"market",kind:"paint",name:"Market green",val:"#24563a",need:{h:"owner6"}});
PK.text.need=Object.assign({h:"Finish all six goals"},PK.text.need);
PK.hero={start:"Who do you want to be?",sub:"You can change this at any time.",look:"Choose your look",lookSub:"Tap a person to see them.",others:"More people",go:"Go",next:"Next",skip:"Skip",back:"Back",notNow:"Not now",done:"Done",me:"Me",change:"Change",character:"Character",nobody:"Choose a character",looks:"Look",again:"First steps again",sw:"Switch player",goals:"Career",goal:"Goal # of 6",all:"All six goals done",play:"Again",good:"Edge",starts:"Starts with",
 swap:"Change to #?",swapS:"Money, cars and home stay yours. Each career keeps its place.",stop:"This drops the job you are on.",act:"Start: ",walk:"Stop or walk closer",ok:"Done",more:"Not quite. Try again?",tryAgain:"Try again",leave:"Leave it for now",
 drive:"Arrows or wheel?",driveS:"You can change this at any time.",arrows:"Arrows",wheel:"Wheel",
 steps:["Hold Drive","Steer around a corner","Let go, then hold Reverse","Open the map, then close it"],stepsDone:"That is all you need",first:"Your first goal",firstS:"The arrow on the road shows the way.",
 acts:{hoops:"Shoot-around",pitch:"Pitch to investors",beat:"Go on stage",shop:"Open the shop"}};
PK.guard={t:"Security",btn:"Security",call:"Call security",away:"Send them off",n:"How many?",door:"At doors",out:"Wait outside",inn:"Come in",fee:"# a day",come:"Security is on the way",bye:"Off duty",s:"Unarmed. They walk with you, keep people back and follow your car.",broke:"You cannot pay the guards today",paid:"Security: #",cost:150};
if(typeof module!=="undefined")module.exports=PK;
})(typeof window!=="undefined"?window:globalThis);
