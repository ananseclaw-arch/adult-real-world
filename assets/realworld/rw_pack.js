/* rw_pack.js - Adult Real World: the jobs in the city and every word about them (job 1224-1927). Data only; the rules are in the shared rw_quest_sim.js.
   The routes and ids are the shared city's own, so the measured times (DRIVER in rw_quest_sim.js) fit. No story, no stickers, no collecting. */
(function(G){
"use strict";
const TASKS=[
 {id:"taxi1",type:"taxi",lvl:1,who:"adwoa",name:"Clock tower fare",line:"Clock tower, please.",thanks:"Thanks. Keep the change.",from:[70,-131],stages:[{k:"stop",at:[-300,133],to:"Clock tower"}]},
 {id:"taxi2",type:"taxi",lvl:2,who:"yaw",name:"Stadium fare",line:"Stadium. Kick-off is soon.",thanks:"Made it. Appreciate it.",from:[-110,-130],stages:[{k:"stop",at:[1201,-200],to:"Stadium"}]},
 {id:"taxi3",type:"taxi",lvl:3,who:"sena",name:"Across the bridge",line:"Other side of the Kora Bridge.",thanks:"Smooth drive. Thank you.",from:[620,725],stages:[{k:"stop",at:[-5,1050],to:"Over the bridge"}]},
 {id:"taxi4",type:"taxi",lvl:4,who:"ama",name:"Shared ride",line:"Two more to collect on the way.",thanks:"That was easy. Thanks.",from:[700,392],stages:[{k:"stop",at:[930,130],to:"Second passenger",fig:1,got:"Passenger on board"},{k:"stop",at:[600,-200],to:"Third passenger",fig:2,got:"Passenger on board"},{k:"stop",at:[5,-600],to:"Lake Park"}]},
 {id:"del1",type:"delivery",lvl:1,who:"tunde",name:"Lunch order",line:"One order for Fable Tower.",thanks:"Still hot. Good work.",from:[200,62],stages:[{k:"stop",at:[100,-131],to:"Fable Tower",fig:3,got:"Delivered"}]},
 {id:"del2",type:"delivery",lvl:2,who:"abena",name:"Two parcels",line:"Two parcels, two addresses.",thanks:"Both signed for.",from:[-200,200],stages:[{k:"stop",at:[-600,200],to:"First address",fig:4,got:"Delivered"},{k:"stop",at:[-700,389],to:"Second address",fig:5,got:"Delivered"}]},
 {id:"del3",type:"delivery",lvl:3,who:"tunde",name:"Dinner run",line:"Three orders. Keep them hot.",thanks:"No complaints. Nice.",clock:"soft",from:[200,62],stages:[{k:"stop",at:[330,-131],to:"First address",fig:1,got:"Delivered"},{k:"stop",at:[600,60],to:"Second address",fig:2,got:"Delivered"},{k:"stop",at:[480,390],to:"Third address",fig:4,got:"Delivered"}]},
 {id:"del4",type:"delivery",lvl:4,who:"abena",name:"Cross-town express",line:"Three drops, and a deadline.",thanks:"Fastest run this week.",clock:"hard",from:[-200,200],stages:[{k:"stop",at:[-480,-131],to:"First address",fig:3,got:"Delivered"},{k:"stop",at:[-600,520],to:"Second address",fig:5,got:"Delivered"},{k:"stop",at:[5,1050],to:"Over the bridge",fig:1,got:"Delivered"}]},
 {id:"res1",type:"rescue",lvl:2,who:"efua",name:"Clinic call",line:"Doctor to the clinic. Quickly.",thanks:"In time. Thank you.",from:[5,-600,Math.PI],stages:[{k:"stop",at:[310,-389],to:"Fable City Clinic",clinic:1}]},
 {id:"res2",type:"rescue",lvl:2,who:"kojo",name:"Vet run",line:"My cat needs the vet.",thanks:"She will be fine. Thanks.",from:[-1000,330],stages:[{k:"stop",at:[-690,131],to:"Animal Clinic",clinic:2}]},
 {id:"res3",type:"rescue",lvl:4,who:"efua",name:"Clinic call, wet road",line:"Clinic again. The road is wet.",thanks:"Safe hands. Thank you.",weather:"rain",from:[900,725],stages:[{k:"stop",at:[310,-389],to:"Fable City Clinic",clinic:1}]},
 {id:"park1",type:"parking",lvl:1,who:"yaw",name:"Forward bay",line:"Nose in, inside the lines.",thanks:"Clean.",from:[1201,-480,0],stages:[{k:"park",bay:"b1",to:"Marked bay"}]},
 {id:"park2",type:"parking",lvl:3,who:"adwoa",name:"Parallel park",line:"Between the cones. No contact.",thanks:"Tidy work.",from:[150,-389],stages:[{k:"park",bay:"b2",to:"Between the cones"}]},
 {id:"park3",type:"parking",lvl:4,who:"sena",name:"Reverse bay",line:"Reverse in between two vans.",thanks:"Not a scratch.",from:[930,725],stages:[{k:"park",bay:"b3",to:"Between the vans"}]},
 {id:"tt1",type:"trial",lvl:2,who:"kojo",name:"Park sprint",line:"Four gates past the park.",thanks:"Good pace.",clock:"hard",from:[-60,-519,Math.PI/2],stages:[{k:"gate",at:[110,-519,Math.PI/2]},{k:"gate",at:[300,-519,Math.PI/2]},{k:"gate",at:[401,-600,Math.PI]},{k:"gate",at:[401,-840,Math.PI]}]},
 {id:"tt2",type:"trial",lvl:3,who:"kojo",name:"Harbour sprint",line:"Six gates along the water.",thanks:"Quick and clean.",clock:"hard",from:[110,725,Math.PI/2],stages:[{k:"gate",at:[290,725,Math.PI/2]},{k:"gate",at:[470,725,Math.PI/2]},{k:"gate",at:[650,725,Math.PI/2]},{k:"gate",at:[830,725,Math.PI/2]},{k:"gate",at:[970,725,Math.PI/2]},{k:"gate",at:[1130,725,Math.PI/2]}]},
 {id:"tt3",type:"trial",lvl:4,who:"kojo",name:"Ring Road lap",line:"One full lap of the Ring Road.",thanks:"Full lap done.",clock:"hard",from:[5,-1080,Math.PI],stages:[0.05,0.17,0.3,0.42,0.55,0.67,0.8,0.93].map(u=>({k:"gate",ring:u}))}
];
/* nothing has to be earned yet: every paint and plate is open from the start */
const P=(id,name,val)=>({id,kind:"paint",name,val,need:{}}),N=id=>({id,kind:"plate",name:id,need:{}});
const REWARDS=[P("harbour","Harbour blue","#1f4f86"),P("night","Night teal","#0f4a52"),P("leaf","Racing green","#1f4d33"),P("plum","Dark plum","#4a2342"),P("graphite","Graphite","#3a3f46"),P("cloud","Pearl white","#eef0f2"),P("kente","Old gold","#b98a2c"),P("sunset","Copper","#a8532f"),
 N("FABLE 1"),N("KORA 7"),N("CITY 88")];
const text={
 book:"Jobs and car",tabs:{tasks:"Jobs",car:"My car"},
 types:{taxi:"Taxi",delivery:"Delivery",rescue:"Urgent",parking:"Parking",trial:"Time trial"},
 start:"Accept",notNow:"Not now",again:"Run it again",carryOn:"Done",tryAgain:"Try again",stopQ:"Drop this job?",stopSub:"You can take it again later.",keep:"Keep going",stop:"Drop it",stopGo:"Drop this job and go there?",
 slow:"Slow down to take this job",follow:"Show the way",goNow:"Jump there now",followOn:"Follow the arrow",
 pickup:{taxi:"Passenger on board",delivery:"Order on board",rescue:"Urgent. Traffic will give way.",parking:"Park inside the painted lines.",trial:"Get ready"},
 parcel:"Parcels on board",cone:"Contact. Try again or carry on.",good:"In position. Hold still.",go:"Go",gate:"Gate # of ~",done:"Job done",time:"Time",
 jump:"Airborne: # metres",wash:"Car washed",washFast:"Slow down for the wash",timeup:"Out of time",timeupSub:"Try the job again?",newThing:"New for your car",
 paint:"Paint",plate:"Number plate",own:"Factory colour",ownPlate:"Standard plate",washTip:"The car wash is free. Look for the W on the map.",metres:"m",of:" of ",close:"Close"};
const wash=["Car wash","Drive in and let go of Drive. It is free."];
/* words of the shared screens that read better for this version */
const ui={coach:["Hold Drive and turn the wheel.","Tap Map to pick a place to go.","Let go of Drive to slow down. Stop, then tap Get out to walk."],
 life:{goodstop:"Stopped for red",fixed:"Car repaired",park:"Parked",hole:"Pothole"}};
const names={"The Wise Lion":"The Lion","Wise Lion Park":"Lake Park","the Wise Lion":"the lion statue","Wise Lion":"Lion statue"};
/* money (job 1224-2139): only in the game. Fixed pay, fixed prices, no real payments, no random prizes. */
const money={unit:"",sign:"$",start:5000,star:150,pay:{taxi:450,delivery:400,rescue:600,parking:250,trial:500,other:300},
 free:["falcon","kente","cruiser"],ride:{sport:4200,shogun:9000,formula:16000,tide:18000,ember:20000},home:{plants:250,art:600,scope:700,gym:1200,arcade:1500,tank:1800,tub:3200,piano:4800},
 paints:[{id:"midnight",name:"Midnight blue",val:"#12233f",cost:500},{id:"bordeaux",name:"Bordeaux",val:"#5a1420",cost:500},{id:"forest",name:"Forest green",val:"#173a2a",cost:500},{id:"sand",name:"Desert sand",val:"#b59c78",cost:650},{id:"signal",name:"Signal orange",val:"#d9560f",cost:650},{id:"silver",name:"Liquid silver",val:"#a9afb5",cost:900}]};
const more={words:{home:"Home",homeLine:"Your house, through the gate on 6 East Avenue.",showroom:"Car dealership",showLine:"Cars and motorcycles on 6 East Avenue."},kinds:{showroom:"Car dealership"},slept:"Saved. Good morning."};
const rider={helmet:{cruiser:"#ddd3bd",sport:"#15171c"},suit:{cruiser:"#2a1d16",sport:"#17181c"},pants:{cruiser:"#26364d",sport:"#17181c"}};
/* guns, fights, robberies, police (job 1224-2328). Prices are in-game money only. Every name here is made up. */
const crime={price:{gun:{pistol:900,shotgun:2200,rifle:4800},ammo:{pistol:90,shotgun:120,rifle:220},snack:{snack:15}},
 places:{bank:["Fable City Bank","Kora Avenue. Have a look around before you plan anything."],arms:["Ridgeline Arms","Weapons and ammunition on Kora Avenue."],shop1:["Night Owl Market","Snacks and drinks on Kora Avenue."],shop2:["Corner Stop","Snacks and drinks on Fable Bay Boulevard."],shop3:["Palm Grocers","Snacks and drinks on 2 West Avenue."],shop4:["Harbour Mart","Snacks and drinks on Harbour Walk Drive."],station:["Police station","1 East Avenue."]},
 names:{fist:"Fists",pistol:"Sable 9",shotgun:"Brack 12",rifle:"Tarn 30"},about:{pistol:"Pistol. Light and accurate.",shotgun:"Shotgun. Strong up close.",rifle:"Rifle. Fast, long reach."},
 punch:"Punch",fire:"Fire",aim:"Aim",block:"Block",dodge:"Dodge",reload:"Reload",
 browse:"See what is for sale",snack:"Buy a snack, #",rob:"Empty the till",robBank:"Empty the counter",look:"Take a look",plan:"Plan the job",go:"Start the job",
 marks:["The guards and the queue","The vault door","The way out"],marked:"# of 3 seen",ready:"You have seen enough. Plan the job at the bank.",
 planT:"Plan the bank job",planS:"Pick two people to go in with you. They want their share of the take.",crew:{quick:["Fast crew","Vault open in about 16 seconds. They keep 30%."],cheap:["Cheap crew","Vault open in about 30 seconds. They keep 20%."]},hired:"Hired",hire:"Hire",
 planCar:"Your car is the way out. Park it facing the road, close to the door.",planGun:"You need a weapon first. Ridgeline Arms sells them.",planGo:"Walk up to the door with your weapon when you are ready.",later:"The bank is on alert. Try again later.",
 have:"Yours",ammo:"Ammunition",rounds:"# rounds",buy:"Buy",sure:"Buy for #?",short:"# more to go",full:"You cannot carry more",bought:"It is yours",
 drill:"Opening the vault",till:"Emptying the till",grab:"Bag # of 5",grabGo:"The vault is open. Fill the bags.",leave:"Leave before the police close in.",inGo:"Cover the room. The crew is opening the vault.",
 hidden:"Out of sight",close:"Police close by",clear:"You got away",clearLoot:"You got away with #",loot:"# if you get away",call:"Somebody is calling the police",alarm:"The alarm went off",blockade:"Roadblock ahead",brave:"The clerk fights back",safe:"Not here. This is the clinic.",empty:"No ammunition left",stopped:"You left the till",off:"The job is off",done:"Job done. # is yours.",
 bust:"Arrested",down:"You were knocked out",bustL:"Fine",downL:"Hospital bill",lost:"Takings lost",again:"Carry on",closed:"Closed",full100:"You are not hurt",first:"Hold Aim to steady a weapon. Tap the weapon to change it."};
/* my city (job 1225-0917): the land west of 6 West Avenue. In-game money only, no loans, nothing is lost while the game is closed. */
const town={cost:{cottage:800,row:1200,villa:3500,flats:4000,tower:15000,corner:1800,bakery:2000,cafe:2200,market:5000,cinema:7500,wood:100,garden:300,play:400,court:500,lake:1500,fountain:1200,arch:2500,clock:3000,dome:8000,wheel:12000},pay:{corner:40,bakery:45,cafe:50,market:110,cinema:160},back:0.7,
 words:{name:"West Gate",line:"Your own district on 6 West Avenue. Build it, then drive through it.",build:"Build",
  tabs:{road:"Roads",home:"Homes",shop:"Shops",park:"Parks",mark:"Sights"},
  item:{road:"Road",lamp:"Street lights",tree:"Street trees",cottage:"Cottage",row:"Town houses",flats:"Apartments",villa:"Pool villa",tower:"Condo tower",corner:"Corner shop",bakery:"Bakery",cafe:"Cafe",market:"Market hall",cinema:"Cinema",wood:"Trees",garden:"Garden",play:"Playground",court:"Ball court",lake:"Lake",fountain:"Fountain",clock:"Clock tower",arch:"Arch",dome:"Observatory",wheel:"Ferris wheel"},
  backQ:"Everything goes. You get # back, 70% of what it cost."}};
const PK={v:1,town,crime,TASKS,CHAPTERS:[],LAND:{},OPENS:[],STARS:[],STAR_AIR:[],REWARDS,MILES:[],text,wash,ui,names,money,more,rider,faces:0};
G.RW_PACK=PK;if(typeof module!=="undefined")module.exports=PK;
})(typeof window!=="undefined"?window:globalThis);
