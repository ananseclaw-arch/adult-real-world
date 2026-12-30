/* dancer_pic.js: Kira's picture for the phone and the talk cards (job 1230), drawn here, no download. node tools/dancer_pic.js   -> own/art/w4.webp (224 x 224, like w1 to w3)
   Needs the Playwright that is installed next to the repo (a canvas in headless Chromium writes the WebP). Run tools/build.sh or copy the file to assets/realworld/art/ afterwards. */
const {chromium}=require("playwright"),fs=require("fs"),path=require("path"),out=path.join(__dirname,"..","own","art","w4.webp");
(async()=>{const br=await chromium.launch();const page=await br.newPage();
 const url=await page.evaluate(()=>{const c=document.createElement("canvas");c.width=c.height=224;const g=c.getContext("2d"),W=224;
  // a plum curtain with a warm spotlight
  const bg=g.createRadialGradient(112,70,10,112,112,170);bg.addColorStop(0,"#5a2a4a");bg.addColorStop(0.55,"#2a1230");bg.addColorStop(1,"#120812");g.fillStyle=bg;g.fillRect(0,0,W,W);
  for(let i=0;i<36;i++){const x=(i*61)%W,y=(i*97)%W;g.fillStyle="rgba(255,205,120,"+(0.06+(i%5)*0.03)+")";g.beginPath();g.arc(x,y,1.2+(i%3),0,7);g.fill();}
  const sp=g.createRadialGradient(112,60,4,112,60,120);sp.addColorStop(0,"rgba(255,230,170,0.55)");sp.addColorStop(1,"rgba(255,230,170,0)");g.fillStyle=sp;g.fillRect(0,0,W,W);
  // the feather fan behind her
  g.save();g.translate(112,150);for(let i=-5;i<=5;i++){g.save();g.rotate(i*0.26);g.fillStyle=i%2?"#d8a94a":"#f0c86a";g.beginPath();g.ellipse(0,-78,9,46,0,0,7);g.fill();g.restore();}g.restore();
  // shoulders and a sequin dress, head, hair
  g.fillStyle="#b46d47";g.beginPath();g.ellipse(112,178,46,34,0,0,7);g.fill();
  const dr=g.createLinearGradient(66,150,158,224);dr.addColorStop(0,"#ffd877");dr.addColorStop(0.5,"#c9922e");dr.addColorStop(1,"#f3c25a");g.fillStyle=dr;g.beginPath();g.moveTo(66,224);g.lineTo(80,158);g.quadraticCurveTo(112,146,144,158);g.lineTo(158,224);g.closePath();g.fill();
  for(let i=0;i<70;i++){const x=78+(i*37)%70,y=160+(i*53)%64;if(x>80+(y-158)*0.2&&x<144-(y-158)*0.2||y>190){g.fillStyle="rgba(255,255,230,"+(0.35+(i%4)*0.15)+")";g.fillRect(x,y,2,2);}}
  g.fillStyle="#b46d47";g.beginPath();g.ellipse(112,104,30,36,0,0,7);g.fill();g.fillStyle="#1d0f12";g.beginPath();g.ellipse(112,88,36,30,0,Math.PI,0);g.fill();g.beginPath();g.ellipse(80,118,10,30,0.3,0,7);g.fill();g.beginPath();g.ellipse(146,122,11,34,-0.2,0,7);g.fill();
  // a gold hair piece, lips, eyes
  g.fillStyle="#f6d47a";g.beginPath();g.moveTo(132,66);g.lineTo(146,58);g.lineTo(144,74);g.closePath();g.fill();g.fillStyle="#9b2b3a";g.beginPath();g.ellipse(112,122,7,3,0,0,7);g.fill();g.fillStyle="#1d0f12";g.beginPath();g.ellipse(100,104,3.2,2.2,0,0,7);g.ellipse(124,104,3.2,2.2,0,0,7);g.fill();
  return c.toDataURL("image/webp",0.9);});
 const b=Buffer.from(url.split(",")[1],"base64");if(b.slice(0,4).toString()!=="RIFF")throw new Error("not a WebP");fs.writeFileSync(out,b);console.log(out,b.length+" bytes");await br.close();})().catch(e=>{console.error(e);process.exit(1);});
