// test_adult.js: what only this version has. node tools/test_adult.js   (run tools/build.sh first)
const A=__dirname+"/../",D=A+"assets/realworld/",fs=require("fs"),V=require(D+"rw_version.js"),PK=require(D+"rw_pack.js"),M=require(D+"rw_map.js"),R=require(D+"rw_sim.js"),Q=require(D+"rw_quest_sim.js");
let n=0,bad=0;const ok=(c,t,v)=>{n++;if(!c){bad++;console.log("FAIL "+t+(v===undefined?"":" :: "+JSON.stringify(v).slice(0,300)));}};
ok(V.id==="adult"&&V.name==="Adult Real World","name");ok(V.def.dh===1&&V.def.real===true,"starts with help Some and real speeds");ok(V.leave===0&&V.resume===1,"no way out to a menu; the place is remembered");
ok(["gps","money","bikes","night","interiors","crime","police","clubs","partner","town","dealership","track","hero","first","guards","home","walkin","rooms","drift","jet","take","chase2","dancer"].every(k=>V.on[k]===1)&&["cockpit"].every(k=>V.on[k]===0)&&Object.keys(V.on).length===24,"stages 1 to 4 are on, the later ones are off",V.on);ok(V.fall===1,"only here a rider can come off a bike");
const W=R.world(M,{wash:1});Q.world(W);const q=Q.init(W);
ok(Q.TASKS.length===17&&Q.avail(q).length===17,"17 jobs, all open from the start");ok(!W.q.stars.length&&!W.q.chap.length&&!Q.stickers({done:{},ch:0,stars:"",places:[],gd:0}).filter(s=>s.type==="chapter"||s.type==="star").length,"no stars, no chapters");
ok(Q.next(q)===null&&Q.chapter(q)==null,"the story never asks for anything");
ok(Q.REWARDS.every(r=>q.have.has(r.id)),"every paint and plate is open");
const words=JSON.stringify([PK.TASKS,PK.text,PK.wash,PK.ui,Object.values(PK.names),PK.REWARDS]);const kid=words.match(/ananse|biscuit|puppy|kitten|sticker|golden star|adventure|surprise|well done|web|friend|kind driver|chapter|wise/gi);ok(!kid,"no kid words",kid);
// take a job, drop it, take another, save it, load it
const t=Q.TASKS[0].id;ok(Q.start(q,t)&&q.state==="active","a job starts");ok(!Q.start(q,"del1"),"only one job at a time");ok(Q.cancel(q)&&q.state==="free"&&!q.prog.done[t],"a dropped job is not done");
q.prog.done={taxi1:3,park2:1};q.prog.paint={falcon:"graphite"};q.prog.plate="KORA 7";const L=Q.load(JSON.parse(JSON.stringify(Q.dump(q))));ok(L.done.taxi1===3&&L.done.park2===1&&L.paint.falcon==="graphite"&&L.plate==="KORA 7","jobs, paint and plate survive a save",L);
for(const j of[null,5,"x",[],{done:{pup1:3,nope:9,taxi1:"3"},stars:7,places:{},paint:{falcon:"kid"},plate:"BISCUIT",ch:99}]){let P=null;try{P=Q.load(j);}catch(e){}ok(P&&!P.done.pup1&&!P.done.nope&&!P.paint.falcon&&!P.plate,"a broken save still opens",[j,P]);}
const html=fs.readFileSync(A+"index.html","utf8")+fs.readFileSync(A+"app-shim.js","utf8")+fs.readFileSync(A+"manifest.webmanifest","utf8")+fs.readFileSync(A+"sw.js","utf8");ok(!/gfgp|plz_v1|learning-zone-|grand-fable-gp/.test(html),"the shell never names the other apps' storage");
ok(!fs.existsSync(D+"rw_story.js"),"no story file");
console.log(bad?bad+" FAILED of "+n:"ALL OK "+n);process.exit(bad?1:0);
