/* rw_track_words.js - the race track: words and prices of Adult Real World (job 1225-1516). */
(function(G){
G.RW_TRACK={
 ui:{name:"Race track",line:"By the stadium, on 6 East Avenue.",key:"race track racing grand fable gp cars stadium circuit",sign:"RACE TRACK",sign2:"Grand Fable GP",enter:"Enter a race",
  title:"Race track",sub:"Pick a circuit and a car. You come back to this same spot.",track:"Circuit",laps:"Laps",lap:["1 lap","2 laps","3 laps"],pace:"Rivals",paces:["Easy","Normal","Hard"],car:"Your car",yours:"You drove this",lent:"Track car",bikeNote:"Bikes don't race here. Pick a car.",
  start:"Pay # and race",practice:"Practice run, no prize",poor:"The entry fee is #. You can still do a practice run.",prizes:"Prize money",pl:["1st","2nd","3rd","4th to 6th"],full:"# more races at full prize money today",fullOne:"1 more race at full prize money today",halfNow:"Full prize money is used up for today. Reduced until tomorrow.",best:"Best place: #",newT:"Not raced yet",
  load:["Leaving the city","Getting the cars ready","Building the circuit","Back to the city"],dl:"First time only. After this it works offline.",
  pause:"Race paused",keep:"Keep racing",quit:"Back to the city",quitSub:"You lose the entry fee and there is no prize.",paused2:"The race waited for you.",
  won:"Prize money #",noPrize:"No prize money",again:"Race again",back:"Back to the city",
  note:"# at ~. You won ^.",note0:"# at ~. No prize money.",quitNote:"You pulled out. The entry fee is gone.",quitNote0:"You ended the practice run.",broke:"The race was cut short.",fail:"The race could not open. Check the connection and try again.",
  feeBack:"Your entry fee of # is back.",wait:"Still loading",ord:["1st","2nd","3rd","4th","5th","6th"],
  block:{heat:"The track won't let you in while the police are after you. Lose them first.",date:"Finish your date first.",test:"Finish the test drive first.",job:"Finish the job you are in the middle of first."}},
 rules:{fee:200,prize:[900,500,250,0],least:0,step:10,laps:[0.6,1,1.4],pace:{gentle:0.5,normal:1,hard:1.75},full:5,half:5,rest:0.25,lend:1}};
if(typeof module!=="undefined")module.exports=G.RW_TRACK;
})(typeof window!=="undefined"?window:globalThis);
