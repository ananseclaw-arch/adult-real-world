/* rw_dancer_words.js - Adult Real World only (job 1230): the fourth woman of the girlfriend story, and every word of hers and of the show.
   Data only. The rules are in rw_dancer_sim.js; the lounge, the show, the phone and the ride are in rw_dancer.js. Switch: dancer (rw_version.js).
   Loaded right after rw_night_words.js and before rw_night_sim.js, so she is in the list the story is built from, with the same rules as the other three.
   She is 27, the headliner of the show at The Sunbird, with her own money and her own mind. Her costumes cover her. Nothing about her is for sale but the show,
   drinks, dinners and presents, like the others. She can say no to everything. */
(function(G){"use strict";
const node=typeof module!=="undefined",X=G.RW_NIGHT||(node?require("./rw_night_words.js"):null);if(!X||X.women.kira)return;
if(!node&&!(G.RW_VER&&G.RW_VER.on&&G.RW_VER.on.dancer))return;   // the switch is off: three women, as before
X.women.kira={name:"Kira",age:27,job:"Headliner at The Sunbird",who:"w4",place:"sunbird",when:[[21,27]],sleep:[5,13],work:[14,17],home:{x:1200,z:-560,sd:1},
 bio:"Runs the Thursday show at The Sunbird: the band, the lights, the feathers. Twenty-seven. Pays for her own gold.",find:"On stage at The Sunbird from 9 pm. Between sets she stands at the end of the bar.",
 likes:{club:3,drive:3,dinner:2,beach:1,cinema:-1},gifts:{flowers:3,scarf:2,record:2,book:1,plant:0,watch:-1},film:"night",dish:"grill",temper:1,speed:0.3,drink:0.8,
 meet:[
  {she:"You are standing in my spot. The bartender keeps it for me between sets.",o:[["Then I owe you a drink for the trespass.",3,"Careful. I say yes to drinks."],["Sorry. Big night?",1,"Two more sets. Then my feet file a complaint."],["I was here first.",-3,"The stage says otherwise. Move along."]]},
  {she:"People think the feathers are the hard part. The hard part is the stairs in those shoes.",o:[["You make it look easy.",3,"That is the whole job. Thank you for noticing."],["How many stairs?",2,"Eleven. I have named them."],["Why not take the shoes off?",-1,"Why not take the question back?"]]},
  {she:"I run the Thursday show. Booked the band, wrote the lights. Nobody tells me what goes on that stage.",o:[["Who taught you all that?",3,"Nobody. That is the point of me."],["So you are the boss around here.",2,"Of the stage. The bar is a democracy."],["That is a lot of work for a dance.",-2,"It is a lot of work for a show. There is a difference."]]}],
 yes:"Here. My number. Text me after the show, not during.",no:"I have a set in ten minutes. Enjoy it from where you are.",
 topics:[
  {she:"What do you do when a room is against you?",o:[["Slow down. Make them wait.",3,"Yes. Make them lean in. You have done this."],["Talk louder.",0,"Louder is not bigger. But it is honest."],["Leave.",-1,"Then you never had the room."]]},
  {she:"I bought the stage lights myself. Cash. The owner still thinks they came with the building.",o:[["Does he know what he has in you?",3,"He is starting to. I send invoices."],["You should ask for a raise.",1,"I set my own fee, thank you."],["That is a strange thing to spend on.",-2,"It is my money. It can be as strange as it likes."]]},
  {she:"My grandmother sewed the first costume. Four thousand sequins. She counted.",o:[["Do you still have it?",3,"In a box, with her glasses on top."],["Does it still fit?",1,"It is a museum piece. I have others."],["Four thousand? She must have been bored.",-2,"She was busy. Bored people do not count."]]},
  {she:"Drive me somewhere nobody knows my name and I will tell you the long version of it.",o:[["Where?",3,"Anywhere with a bad road and a good view."],["Is Kira not the whole name?",2,"It is the stage name and the real one. I grew into it."],["Everybody knows your name.",0,"That is the problem I just described."]]},
  {she:"People buy tickets to look at me. Very few of them see me.",o:[["What would I see if I looked properly?",3,"Somebody who is tired on Mondays and very happy on Thursdays."],["I am looking now.",1,"That is not the same thing. But it is a start."],["It is a show. That is the deal.",-1,"The show is the deal. I am not the show."]]},
  {she:"I do not drink on work nights. People find that disappointing.",o:[["I like that you know what you want.",3,"I always have. It saves everyone time."],["More for me, then.",1,"Ha. Pace yourself. I am watching."],["Not even one?",-2,"Not even one. You heard me the first time."]]}],
 texts:[
  {she:"Set went long. The crowd would not let me go.",o:[["Did you leave them wanting more?",3,"Always. Rule one."],["Good problem.",2,"The best one."],["Come over then.",-2,"Rule two: no."]]},
  {she:"New routine. Feathers or no feathers?",o:[["Whatever makes you laugh on stage.",3,"That is actually the best answer I have had."],["Feathers. Always feathers.",2,"Correct answer."],["Does it matter?",-1,"To the four thousand sequins it does."]]},
  {she:"Day off. I slept until one and I regret nothing.",o:[["You earned it.",2,"I did. And I am saying so."],["What now?",1,"Toast. Then more nothing."],["Lazy.",-2,"Say that to my shoes."]]},
  {she:"There is a drive I want to do. Coast road, windows down, loud.",o:[["Say when.",3,"After the show. Be awake."],["I know that road.",2,"Then you know why."],["I do not do loud.",-1,"Then I will drive."]]}],
 calls:[["I am backstage. You can hear the band from here. That is the good one, the brass.",2],["Five minutes before I go on. Talk to me about anything but the show.",2],["I am in the car park with a cold tea. Glamorous, I know.",1]],
 at:{dinner:"Order the thing you cannot pronounce. I will judge the kitchen on it.",drive:"Faster. No, I mean it. Faster.",club:"My night off and you bring me to work. I love it, actually.",cinema:"If I fall asleep it is the film's fault.",beach:"No heels. Look at me, walking like a person."},
 rate:{good:"That was a proper night. I am keeping it.",ok:"Not bad. You can do better and I think you will.",bad:"I am going to call a cab. Do not make a scene."},
 lines:{speedy:"Yes. This. Keep it there.",crash:"Was that the car or the plan?",police:"Sirens. You kept that quiet. Drive, then, if you are going to drive.",policeFun:"Sirens! Oh, this is a story for the dressing room. Go.",gun:"Not near me. Put it away.",drunk:"You are drunk and I am not. Guess who is deciding tonight.",late:"I waited by your door like a parcel. Never again.",asleep:"It is the middle of my night. Go to sleep.",working:"I am on in ten minutes. Later.",mad:"Not tonight. I am not in the mood to be charmed.",soon:"Let me miss you first. It works better.",newto:"We have talked twice. Buy me a dinner before you buy me a sunset.",dislike:"Not my kind of night. Offer me something else.",wild:"Somewhere without that, please.",spam:"Three messages before I answered one. Breathe.",gun2:"I do not get into cars the police are chasing. Call me when it is quiet.",sorry:["Alright. Said and done. Do not make a habit of it.","Pretty words. Show me instead."],kiss:"About time.",nokiss:"Not tonight. Walk me to the door.",in:"Yes. Make me tea and do not talk about the show.",notin:"Not tonight. I have an early rehearsal and a long memory.",steady:"Yes. And I am not sharing the stage, or you.",nosteady:"Ask me when you have seen my Thursday show three times.",move:"My costumes need a room of their own. Yes.",nomove:"I like my own key a while longer.",heard:"Somebody saw you out with somebody else. I do not do understudies.",leave:"I am going. You will see me on stage and nowhere else.",again:"One coffee. In daylight. Then we see.",never:"No. I meant it. Enjoy the show from the back.",neglect:"I live here too. Say something to me that is not about dinner.",end:"I came home tonight and the lights were on and you had waited up. That is my favourite show now."},
 homeSays:{morning:"Coffee. Then I stretch. Then you may speak.",out:"",evening:"Sit. I am trying a new walk for the opening.",night:"The late show is cancelled. Come to bed.",cook:"I cook like I dance: fast, with music on."}};
/* the show and the ride: words that are hers alone */
X.dancer={price:{tip:20},
 ui:{tip:"Tip her, #",tipped:"She saw that",show:"Kira is on stage",breakT:"Kira is between sets",vipCome:"She is coming over to your table",pickup:"Pick her up",waits:"Kira is waiting by your front door",walks:"She is coming to the car",seat:"Kira is in the passenger seat",bike:"Kira is on the back",home:"Take her home",homeCap:"Kira is home. Thank you for the ride.",atYours:"Kira, at your front door",lounge:"The show at The Sunbird",card:"27. Headliner at The Sunbird. Runs the Thursday show.",
  found:"Ask her at the bar between sets. Do not shout at the stage.",openTip:"The Breeze Roadster is in your garage. With the top down you can see her beside you."},
 tipSays:["She blows a kiss to the back of the room.","A nod from the stage. She saw that.","She points at you mid-turn and keeps going.","The band plays a sting. That one was for you."],
 /* what she says on the ride, by what is going on. Each is said once a ride, in order */
 ride:{start:["Right. Show me how you drive.","Seatbelt on. I have a show tomorrow.","Music first. Then conversation."],
  fast:["Faster. No, I mean it.","This is the good part.","You drive like the band plays. Loud."],
  slow:["We are being overtaken by a bicycle.","Is this the scenic speed?","I could walk this. In heels."],
  beach:["Sea. I can smell it from here.","Pull over for one minute. I want to see the water."],
  club:["Look at that queue. That is my queue.","You brought me to work. I love it, actually."],
  bridge:["I always hold my breath on this bridge. Do not ask.","Look at the river. Then look at the road, please."],
  hwy:["Now we are talking.","This is where the car earns its keep."],
  view:["This is the view. You did say view.","Nobody knows my name up here. Good."],
  chaseFun:["Sirens. Oh, this is a story for the dressing room.","Do not slow down for me. Go.","Lose them at the bridge. I have seen it done."],
  chaseMad:["Sirens. You did not say anything about sirens.","If I end up in a cell I am wearing your jacket.","Get me out of this car the moment it is quiet."],
  chaseOff:["They lost us. I am going to pretend I was calm the whole time.","Gone. Right. Breathe."],
  crash:["Was that the car or the plan?","My grandmother drove better, and she could not see."],
  home:["Home. Thank you for the ride, driver.","Walk me to the door. It is a long two metres."]}};
})(typeof window!=="undefined"?window:globalThis);
