/* Adult Real World - app shell (job 1224-1927).
   The shared files (race3d.js + assets/, copied by tools/build.sh) expect a few things from the page they run in. This file provides them.
   Storage: names that start with "arw_" (one save per player, see rw_login.js). Cache names start with "arw-". The other apps on the same address use other names, and this app never reads theirs. */
"use strict";
window.RW_NAME="Adult Real World";
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
function arNew(){return{v:1,name:"",xp:0,race:{},trophies:[],gpUp:{}};}
let P=arNew();   // filled when a player signs in
const LG=window.LG=RWLG.make({pre:"arw",title:"Adult Real World",fresh:arNew,pinNeeded:false,look:"dark",toast:t=>toast(t),words:{}});
LG.onFull=()=>toast("This device is full. Your game could not be saved.");
function save(){LG.save(P);}
const app=$("app");
let arT=0;
function toast(msg){let t=$("arToast");if(!t){t=document.createElement("div");t.id="arToast";t.setAttribute("role","status");document.body.appendChild(t);}t.textContent=msg;t.classList.add("show");clearTimeout(arT);arT=setTimeout(()=>t.classList.remove("show"),3200);}
/* parts of the other host pages that this app does not have */
function sfx(){}function say(){}function sayAndThen(text,cb){if(typeof cb==="function")setTimeout(cb,0);}
function startEngine(){}function stopEngine(){}function syncProgress(){}function markTodayPlanDone(){}function awardTrophy(){}
function clearTimers(){}function closeOverlay(){}function showAnanseCorner(){}function ananseSVG(){return"";}
function defocus(){document.body.classList.remove("learningworld");}
function kdWebgl(){try{const c=document.createElement("canvas");return!!(c.getContext("webgl2")||c.getContext("webgl"));}catch(e){return false;}}
function loadThree(){return new Promise((res,rej)=>{if(window.THREE)return res();const s=document.createElement("script");s.src="vendor/three.r128.min.js";
  const to=setTimeout(()=>rej(new Error("timeout")),20000);s.onload=()=>{clearTimeout(to);res();};s.onerror=()=>{clearTimeout(to);s.remove();rej(new Error("load"));};document.head.appendChild(s);});}
/* there is no menu: every way out of the city leads to this page, with one button back in */
function arStop(text){defocus();app.innerHTML='<div class="ar-stop"><h1>Adult Real World</h1><p>'+esc(text)+'</p><button id="arGo">Try again</button></div>';$("arGo").onclick=()=>location.reload();}
function renderHome(){arStop("The city could not open. Check the connection and try again.");}
function arOpen(){
  if(!kdWebgl())return arStop("This device cannot show 3D graphics in this browser.");
  for(const f of["renderCircuits","renderRace","renderProfiles","renderRace2D","startRace2D"])window[f]=renderHome;   // the menus in the shared file are not part of this app
  arReady=1;arCity();}
/* the player list shows at once, the city file loads behind it. The city starts when both are there. */
let arIn=0,arReady=0;
function arCity(){if(arIn&&arReady){arReady=0;arSound();gpRealWorld();}}
function arLogin(){arGrown(()=>LG.open(p=>{P=p;arIn=1;arCity();}));}
/* grown-ups only (job 1230): the first time this device opens the app, before the player list. Built from the pieces of rw_login.js (its classes, its hold-for-two-seconds button).
   Remembered once per device under arw_adult; no save is read or touched, so a player who was here before sees it once and then his list as before. */
const AR_ADULT="arw_adult";
function arGrown(ok){let had=false;try{had=localStorage.getItem(AR_ADULT)==="1";}catch(e){had=true;}if(had)return ok();
  const root=document.createElement("div");root.id="lg";root.className="lg lg-dark";
  root.innerHTML='<div class="lg-in lg-one"><div class="lg-card" role="dialog" aria-labelledby="arAgeH"><h1 id="arAgeH">Grown-ups only</h1><p>Adult Real World is a game for adults: fights, police chases, night clubs and relationships. It is for players aged 18 and over.</p><p>Hold the button for two seconds to confirm that you are 18 or older.</p><div class="lg-row"><button class="lg-btn sec" id="arNo">I am under 18</button><button class="lg-btn lg-hold" id="arYes"><span>I am 18 or older</span></button></div></div></div>';
  document.body.appendChild(root);const B=root.querySelector("#arYes");let held=0;
  const done=()=>{B.classList.remove("on");try{localStorage.setItem(AR_ADULT,"1");}catch(e){}root.remove();ok();};
  const down=e=>{e.preventDefault();clearTimeout(held);B.classList.add("on");held=setTimeout(done,2000);},up=()=>{clearTimeout(held);B.classList.remove("on");};
  B.addEventListener("pointerdown",down);for(const t of["pointerup","pointercancel","pointerleave"])B.addEventListener(t,up);B.addEventListener("contextmenu",e=>e.preventDefault());
  B.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&!e.repeat)down(e);});B.addEventListener("keyup",up);
  root.querySelector("#arNo").onclick=()=>{root.remove();arStop("This game is for grown-ups. Come back when you are 18.");};}
/* phones allow sound only after a touch: the first one switches it on */
function arSound(){const ev=["pointerdown","touchend","click","keydown"],f=()=>{const c=GPA.ctx;if(c&&c.state!=="running"&&c.resume)c.resume().catch(()=>{});if(c&&c.state==="running")ev.forEach(t=>document.removeEventListener(t,f,true));};ev.forEach(t=>document.addEventListener(t,f,true));}
