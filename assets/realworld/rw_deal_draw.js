/* rw_deal_draw.js - Adult Real World only (job 1225-0917): how the car business looks. Drawn with the pen of the city builder (rw_town_art.js): our own shapes, no outside models or pictures. */
(function(){"use strict";
const B=window.RWB,A=window.RWTA;if(!B||!A)return;const D=B.SITE,W={v:1},PI=Math.PI,G0=0.045;window.RWBD=W;const T=()=>window.RW_DEAL.ui;
const kill=(S,G)=>{if(!G)return;S.scene.remove(G);G.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.userData.own){if(o.material.map)o.material.map.dispose();o.material.dispose();}});};
/* a picture with words on it, one side */
function words(S,G,t,w,h,at,yaw,o){o=o||{};const c=document.createElement("canvas"),k=o.k||110;c.width=Math.round(w*k);c.height=Math.round(h*k);const x=c.getContext("2d");if(o.bg){x.fillStyle=o.bg;x.fillRect(0,0,c.width,c.height);}x.fillStyle=o.fg||"#fff";x.textAlign="center";x.textBaseline="middle";const L=t.split("|"),fs=Math.round(c.height*(o.fs||0.62)/L.length);x.font="600 "+fs+"px 'Avenir Next','Helvetica Neue',Arial,sans-serif";L.forEach((s,i)=>x.fillText(s,c.width/2,c.height*(i+0.5)/L.length+fs*0.04,c.width*0.9));const m=new THREE.CanvasTexture(c);m.anisotropy=8;
 const q=new THREE.MeshBasicMaterial({map:m,transparent:!o.bg,depthWrite:!!o.bg,color:o.dim||0xb8b4ac});q.userData.lin=1;const M=new THREE.Mesh(new THREE.PlaneGeometry(w,h),q);M.userData.own=1;const p=D.at(at[0],at[2]);M.position.set(p[0],at[1],p[1]);M.rotation.y=yaw==null?PI/2:yaw;M.renderOrder=o.bg?0:4;G.add(M);(G.userData.lit||(G.userData.lit=[])).push([q,o.dim||0xb8b4ac]);return M;}
W.draw=function(S,s){const G=new THREE.Group();G.name="rwDeal";const Bt=A.batches(),p=A.pen(Bt,[D.x,D.z],1),own=s.own,has=k=>B.has(s,k),n=own?B.bays(s):4,wh=[0.42,0.42,0.40];
 // ground: asphalt, painted places, a green edge
 {const a=Bt("asph"),L=D.lot,q=[[L[0],L[1]],[L[2],L[1]],[L[2],L[3]],[L[0],L[3]]],o=a.p.length/3;p.flat("asph",L[0],L[1],L[2],L[3],G0,[1,1,1]);if(a.r){const c=a.p.length/3-o;for(let i=0;i<c;i++)a.r.push(9,9);}const uv=a.u;for(let i=0;i<(a.p.length/3-o);i++){uv[(o+i)*2]=q[i][0]/6;uv[(o+i)*2+1]=q[i][1]/6;}}
 for(let i=0;i<n;i++){const[u,v]=D.bay(i),f=v>20?-1:1,b=v-3.0,e=v+3.0;for(const x of[-2.7,2.6])p.flat("mark",u+x,b,u+x+0.1,e,G0+0.012,wh);p.flat("mark",u-2.7,f<0?b:e-0.1,u+2.7,f<0?b+0.1:e,G0+0.012,wh);}
 for(const s2 of[-1,1])for(let v=8;v<35;v+=3)p.flat("mark",s2*4.6-0.06,v,s2*4.6+0.06,v+1.6,G0+0.012,wh);
 const box=(u0,v0,u1,v1)=>{p.box(u0,0,v0,u1,0.32,v1,"#77736a");p.box(u0+0.15,0.3,v0+0.15,u1-0.15,0.75,v1-0.15,"#2c4a25");};
 box(-33.6,35.4,-8.6,36.6);box(8.6,35.4,33.6,36.6);box(-34,-13.8,-33,36.6);box(33,-13.8,34,36.6);box(-34,-14,34,-13);
 // the hall: floor, back wall, glass, roof
 const dk="#24282c",wood="#7a5a3e";p.box(-14.4,0,-12.4,14.4,0.1,2.4,"#a29d93");p.flat("trim",-13.8,-11.8,13.8,1.9,0.112,"#b9b4a9");
 p.box(-14.2,0.1,-12.2,14.2,5.2,-11.9,"#c8c2b5");p.box(-14.2,0.1,-11.9,-5,5.0,-11.82,wood);for(let i=0;i<18;i++)p.box(-14.1+i*0.5,0.1,-11.84,-14.02+i*0.5,5,-11.78,"#5e4430");
 for(const u of[-14,-9.33,-4.67,-2,2,4.67,9.33,14])p.box(u-0.07,0.1,1.93,u+0.07,5.2,2.07,dk);for(const u of[-14,14])for(const v of[-12,-7.3,-2.6])p.box(u-0.07,0.1,v-0.07,u+0.07,5.2,v+0.07,dk);
 p.box(-14,2.62,1.95,14,2.72,2.05,dk);
 const gl=[0.30,0.36,0.38];for(const[a,b]of[[-14,-9.33],[-9.33,-4.67],[-4.67,-2],[2,4.67],[4.67,9.33],[9.33,14]])p.face("glaz",[[a,0.1,2],[b,0.1,2],[b,5.2,2],[a,5.2,2]],[0,0,1],gl);p.face("glaz",[[-2,2.72,2],[2,2.72,2],[2,5.2,2],[-2,5.2,2]],[0,0,1],gl);for(const u of[-14,14])p.face("glaz",[[u,0.1,-12],[u,0.1,2],[u,5.2,2],[u,5.2,-12]],[Math.sign(u),0,0],gl);
 p.box(-15,5.2,-12.8,15,5.95,4.6,"#2b2f33");p.box(-15.05,5.35,4.6,15.05,5.8,4.68,"#ff8c00",has("sign")?"glow":0);p.box(-14.6,5.95,-12.4,14.6,6.1,4.2,"#6d6a63");for(const[u,v]of[[-8,-7],[6,-5]])p.box(u-1.4,6.1,v-1,u+1.4,7.2,v+1,"#8d8f8e");
 for(const v of[-9,-5,-1])for(const u of[-10,-5,0,5,10])p.box(u-0.9,5.12,v-0.14,u+0.9,5.19,v+0.14,"#fff0d6","glow",1);
 p.box(-6.2,5.95,4.3,6.2,7.1,4.62,"#2b2f33");
 // desk, chairs, plants, a sofa for people who wait
 p.box(6.6,0.1,-8.4,10.4,0.84,-7.2,wood);p.box(6.45,0.84,-8.5,10.55,0.9,-7.1,"#d9d4c8");p.box(8.9,0.9,-8,9.6,1.35,-7.94,"#15181b");p.box(9.2,0.9,-8.02,9.3,1.0,-7.9,"#15181b");p.box(7.2,0.9,-7.9,7.7,0.93,-7.5,"#efece3");for(const[u,v]of[[8.5,-9.3],[7.6,-6.2],[9.4,-6.2]]){p.post(u,v,0.05,0.1,0.55,"#2b2f33",6);p.box(u-0.28,0.52,v-0.28,u+0.28,0.62,v+0.28,"#3a4a5c");p.box(u-0.28,0.62,v<-7?v-0.3:v+0.22,u+0.28,1.15,v<-7?v-0.22:v+0.3,"#3a4a5c");}
 p.box(10.6,0.1,-1.8,13.2,0.5,-0.8,"#4a545e");p.box(10.6,0.5,-0.95,13.2,0.95,-0.7,"#4a545e");for(const[u,v]of[[-13.1,1.1],[13.1,-11.1],[3.2,-11.2]]){p.round(u,v,[[0.24,0.1],[0.34,0.6]],10,"#b5b0a5");p.round(u,v,[[0.1,0.6],[0.55,1.2],[0.4,1.8],[0,2.15]],8,"#35522b");}
 if(has("cafe")){p.box(4.4,0.1,-11.7,6.2,1.0,-11,wood);p.box(4.3,1.0,-11.75,6.3,1.06,-10.95,"#d9d4c8");p.box(4.7,1.06,-11.6,5.3,1.6,-11.15,"#9b2f26");p.box(4.78,1.12,-11.14,5.22,1.4,-11.12,"#15181b");for(let i=0;i<3;i++)p.round(5.6+i*0.18,-11.3,[[0.05,1.06],[0.06,1.18]],8,"#f1ede4");}
 if(has("hall")||!own)for(const i of[0,1]){const q=D.in(i);p.round(q[0],q[1],[[3.05,0.112],[3.05,0.17]],36,"#3b3f43");p.round(q[0],q[1],[[3.05,0.17],[0,0.171]],36,"#55595c");}
 else{for(const u of[-11,-7.5]){p.box(u-1.2,0.1,-7,u+1.2,0.5,-5.8,"#4a545e");p.box(u-1.2,0.5,-7.2,u+1.2,0.95,-6.9,"#4a545e");}p.box(-10,0.1,-4.8,-8.4,0.45,-4,"#5e4430");}
 // the workshop
 if(has("shop")){const q=D.shop;p.box(q[0],0,q[1],q[2],4.6,q[3],"#8f9496");p.box(q[0]-0.15,4.6,q[1]-0.15,q[2]+0.15,4.85,q[3]+0.15,"#2b2f33");for(const u of[-27.4,-20.2]){p.box(u-2.3,0.05,q[3],u+2.3,3.5,q[3]+0.06,"#3b4046");for(let y=0.3;y<3.4;y+=0.4)p.box(u-2.25,y,q[3]+0.06,u+2.25,y+0.05,q[3]+0.09,"#565c62");p.box(u-1.2,3.75,q[3],u+1.2,3.95,q[3]+0.12,"#ffe2b0","glow");}p.box(-24.4,0,q[3]+0.1,-23.2,1.1,q[3]+0.8,"#a8372a");for(const u of[-31.2,-16.2])for(let i=0;i<3;i++)p.round(u<-20?-30.4:-17.1,q[3]+0.6,[[0.34,i*0.24],[0.38,0.12+i*0.24],[0.34,0.23+i*0.24]],12,"#1a1c1e");}
 // lamp posts; with the lights there are bulbs on wires over the cars
 const P=[[-33,34],[33,34],[-33,4],[33,4]];for(const[u,v]of P){p.post(u,v,0.11,0,6.6,"#2b2f33",8,0.08);p.box(u-0.5,6.5,v-0.16,u+0.5,6.62,v+0.16,"#2b2f33");p.box(u-0.42,6.45,v-0.12,u+0.42,6.5,v+0.12,"#ffe9c8","glow",1);}
 if(has("lights")){const line=(a,b)=>{const N=20;let q=null;for(let i=0;i<=N;i++){const t=i/N,c=[a[0]+(b[0]-a[0])*t,6.3-Math.sin(PI*t)*1.1,a[1]+(b[1]-a[1])*t];if(q)p.bar(q,c,0.03,"#1a1c1e");q=c;if(i%1===0&&i&&i<N){p.round(c[0],c[2],[[0,c[1]-0.22],[0.07,c[1]-0.14],[0.04,c[1]-0.03]],6,"#ffd9a0","glow");}}};line(P[0],P[1]);line(P[2],P[3]);line(P[0],P[2]);line(P[1],P[3]);line(P[0],[-15,4.4]);line(P[1],[15,4.4]);}
 // the sign at the road
 const tall=has("sign"),h=tall?9.4:3.0;p.box(-7.75,0,33.1,-7.45,h,33.35,dk);p.box(-7.75,0,35.85,-7.45,h,36.1,dk);p.box(-7.82,tall?6.4:1.3,32.7,-7.38,h+0.1,36.5,"#20262c");if(tall)p.box(-7.84,6.15,32.7,-7.36,6.4,36.5,"#ff8c00","glow");
 A.flush(S,Bt,G,true);
 const nm=own?window.RW_DEAL.name:T().sale;words(S,G,window.RW_DEAL.name,10.4,0.95,[0,6.52,4.7],PI/2,{fs:0.82});{const y=tall?7.95:2.2,hh=tall?2.7:1.5,t=own?"Westside|Motors":T().sale;for(const s2 of[-1,1])words(S,G,t,3.6,hh,[-7.6+s2*0.24,y,34.6],s2>0?PI:0,{bg:"#20262c",fs:own?0.78:0.42});}
 if(!own)words(S,G,nm,5,1.3,[7.5,3.6,2.12],PI/2,{bg:"#a8372a",fs:0.62});
 // warm light inside after dark
 const g=new THREE.MeshBasicMaterial({color:0xffc98a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});g.userData.lin=1;g.userData.rwp=1;const wall=new THREE.Mesh(new THREE.PlaneGeometry(28,4.9),g),fl=new THREE.Mesh(new THREE.PlaneGeometry(28,14).rotateX(-PI/2),g);{const a=D.at(0,-11.7),b=D.at(0,-5);wall.position.set(a[0],2.6,a[1]);wall.rotation.y=PI/2;fl.position.set(b[0],0.19,b[1]);fl.rotation.y=PI/2;}wall.userData.own=1;G.add(wall,fl);G.userData.warm=g;
 // pools of light on the ground
 {const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),r=x.createRadialGradient(64,64,4,64,64,64);r.addColorStop(0,"#ffffff");r.addColorStop(0.45,"#8a8a8a");r.addColorStop(1,"#000000");x.fillStyle=r;x.fillRect(0,0,128,128);const t=new THREE.CanvasTexture(c),m=new THREE.MeshBasicMaterial({map:t,color:0xffd2a0,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});m.userData.lin=1;m.userData.rwp=1;const L=P.map(q=>[q[0],q[1],9]);if(has("lights"))L.push([-17,26,13],[17,26,13],[-19,12,12],[19,12,12],[0,20,11]);for(const[u,v,r2]of L){const q=new THREE.Mesh(new THREE.PlaneGeometry(r2*2,r2*2).rotateX(-PI/2),m),a=D.at(u,v);q.position.set(a[0],0.075,a[1]);q.renderOrder=2;G.add(q);}G.children[G.children.length-1].userData.own=1;G.userData.pool=m;}
 S.scene.add(G);return G;};
W.kill=kill;W.night=function(S,G){const L=S.life;if(!G||!L)return;const d=Math.max(L.dusk||0,L.night||0);G.userData.warm.opacity=0.7*d;G.userData.pool.opacity=0.34*d;for(const[m,c]of G.userData.lit||[])m.color.setHex(c).multiplyScalar(0.55+0.6*d);};
})();
