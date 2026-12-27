import * as T from 'three';
import {mergeGeometries as merge} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import map from './map.json';
const $=i=>document.getElementById(i),rnd=Math.random,V=(x,y,z)=>new T.Vector3(x,y,z);
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
const maxPR=Math.min(devicePixelRatio,2);let pr=maxPR;
R.setPixelRatio(pr);R.setSize(innerWidth,innerHeight);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const S=new T.Scene();S.background=new T.Color(0xc98f78);S.fog=new T.Fog(0xc98f78,50,260);
const C=new T.PerspectiveCamera(60,innerWidth/innerHeight,.1,600);
const sun=new T.DirectionalLight(0xffc890,2.8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;
Object.assign(sun.shadow.camera,{left:-30,right:30,top:30,bottom:-30});S.add(new T.HemisphereLight(0xbfd4ff,0x6b4a35,1.1),sun,sun.target);
const tex=(c,n)=>{const v=document.createElement('canvas');v.width=v.height=256;const g=v.getContext('2d');g.fillStyle=c;g.fillRect(0,0,256,256);for(let i=0;i<9000;i++){g.fillStyle=rnd()<.5?'#0001':'#fff1';const s=1+rnd()*4;g.fillRect(rnd()*256,rnd()*256,s,s)}const t=new T.CanvasTexture(v);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(n,n);t.colorSpace=T.SRGBColorSpace;return t};
const M=(color,o)=>new T.MeshStandardMaterial({color,roughness:.8,...o});
const mesh=(g,m,p=S,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const Cap=(r,l)=>new T.CapsuleGeometry(r,l,6,14),Ball=r=>new T.SphereGeometry(r,24,18),Box=(x,y,z)=>new T.BoxGeometry(x,y,z);
mesh(new T.PlaneGeometry(1600,1600),M(0xffffff,{map:tex('#b59469',400)})).rotation.x=-Math.PI/2;
let B=map.b,roads=map.r;
if(!B.length){B=[];for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(i&&j){const x=i*18,z=j*18;B.push([[x-6,z-5],[x+6,z-5],[x+6,z+5],[x-6,z+5]])}const L=[-90,-60,-30,0,30,60,90];roads=[L.map(v=>[v,0]),L.map(v=>[0,v])]}
const walls=[[],[],[]];
B.forEach((p,i)=>{const g=new T.ExtrudeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z))),{depth:3.5+i*7%5,bevelEnabled:false});g.rotateX(-Math.PI/2);walls[i%3].push(g)});
[0xe8d5b0,0xcf9f7c,0xeee8dc].forEach((c,i)=>walls[i].length&&mesh(merge(walls[i]),M(c,{map:tex('#ddd',.25)})));
const rg=[];for(const l of roads)for(let i=1;i<l.length;i++){const[a,b]=[l[i-1],l[i]],x=b[0]-a[0],z=b[1]-a[1],g=new T.PlaneGeometry(Math.hypot(x,z)+1,5);g.rotateX(-Math.PI/2);g.rotateY(-Math.atan2(z,x));g.translate((a[0]+b[0])/2,.02+rnd()*.02,(a[1]+b[1])/2);rg.push(g)}
mesh(merge(rg),M(0x39373b));
const inside=(x,z)=>B.some(p=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>z)!=(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c});
const pts=roads.flat(),near=(o,d)=>pts.reduce((a,b)=>Math.abs(Math.hypot(b[0]-o[0],b[1]-o[1])-d)<Math.abs(Math.hypot(a[0]-o[0],a[1]-o[1])-d)?b:a);
const start=near([0,0],0),shop=near(start,60),A=V(start[0],0,start[1]),W=V(shop[0],0,shop[1]);
function human(){const g=new T.Group(),skin=M(0xc68863,{roughness:.6}),shirt=M(0x23405c,{map:tex('#ccc',3)}),pants=M(0x25262c),hair=M(0x17100c);
mesh(Cap(.25,.42),shirt,g,0,1.18,0).scale.z=.7;mesh(Cap(.07,.1),skin,g,0,1.64,0);mesh(Ball(.17),skin,g,0,1.82,0).scale.y=1.15;
mesh(new T.SphereGeometry(.183,24,12,0,7,0,1.5),hair,g,0,1.86,-.015).rotation.x=-.25;
for(const s of[-1,1]){mesh(Ball(.022),hair,g,s*.06,1.84,.157);mesh(Ball(.035),skin,g,s*.17,1.81,0)}mesh(Ball(.03),skin,g,0,1.79,.17);
const limb=(x,y,r,l,m,end,em)=>{const p=new T.Group();p.position.set(x,y,0);g.add(p);mesh(Cap(r,l),m,p,0,-l/2,0);const e=mesh(Ball(r),em,p,0,-l-r-.04,end);e.scale.z=end?1.8:1;return p};
const arms=[-1,1].map(s=>limb(s*.33,1.45,.075,.55,shirt,0,skin)),legs=[-1,1].map(s=>limb(s*.13,.86,.105,.65,pants,.07,hair));
for(const a of arms)for(let f=-1;f<2;f++)mesh(Cap(.014,.06),skin,a,f*.03,-.76,.02);
S.add(g);return{g,arms,legs}}
const H=human(),P=H.g.position;
const sword=new T.Group();mesh(new T.CylinderGeometry(.005,.05,1,4),M(0xdde6ff,{metalness:.9,roughness:.2}),sword,0,.6,0).scale.z=.3;mesh(Cap(.025,.2),M(0x5a3a1a),sword);mesh(Cap(.025,.2),M(0xc9a24a,{metalness:.8}),sword,0,.12,0).rotation.z=1.57;
const beacon=new T.Mesh(new T.CylinderGeometry(.8,.8,30,20,1,true),new T.MeshBasicMaterial({color:0xffd257,transparent:true,opacity:.25,depthWrite:false,side:2}));beacon.position.set(W.x,15,W.z);S.add(beacon);
const portal=new T.Group();mesh(new T.TorusGeometry(4,.3,12,64),M(0x7722ff,{emissive:0xaa33ff,emissiveIntensity:3}),portal);
const glow=new T.MeshBasicMaterial({color:0x6622cc,transparent:true,opacity:.6,side:2,depthWrite:false});portal.add(new T.Mesh(new T.CircleGeometry(4,64),glow));
const swirl=mesh(new T.TorusKnotGeometry(2,.05,128,8,3,7),new T.MeshBasicMaterial({color:0x66eeff}),portal);swirl.scale.z=.1;portal.position.set(A.x,13,A.z-12);S.add(portal);
const mon=new T.Group(),mg=new T.SphereGeometry(.85,48,32),mp=mg.attributes.position;
for(let i=0;i<mp.count;i++){const v=V().fromBufferAttribute(mp,i);v.multiplyScalar(1+.18*Math.sin(7*v.x)*Math.sin(8*v.y)*Math.sin(6*v.z));mp.setXYZ(i,v.x,v.y,v.z)}mg.computeVertexNormals();
const flesh=M(0x2b1140,{roughness:.3,metalness:.4,emissive:0x1a0030});mesh(mg,flesh,mon,0,1.5,0);
for(const x of[-.3,0,.3])mesh(Ball(x?.1:.18),M(0xffaa00,{emissive:0xff6600,emissiveIntensity:3}),mon,x,x?1.95:1.6,.82);
const tent=new T.TubeGeometry(new T.CatmullRomCurve3([V(0,0,0),V(.9,.4,0),V(1.5,-.3,0),V(1.6,-1.4,0)]),20,.11,10);
const legs=[0,1,2,3,4,5].map(i=>{const p=new T.Group();p.position.y=1.4;p.rotation.y=i*1.047+.5;mesh(tent,flesh,p);mon.add(p);return p});mon.visible=false;S.add(mon);
const K={};onkeydown=e=>K[e.code]=1;onkeyup=e=>K[e.code]=0;
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=()=>K[b.dataset.k]=1;b.onpointerup=b.onpointercancel=b.onpointerleave=()=>K[b.dataset.k]=0});
let yaw=0,look={},jx=0,jy=0;
R.domElement.onpointerdown=e=>look[e.pointerId]=e.clientX;
addEventListener('pointermove',e=>{if(e.pointerId in look){yaw-=(e.clientX-look[e.pointerId])*.007;look[e.pointerId]=e.clientX}});
addEventListener('pointerup',e=>delete look[e.pointerId]);addEventListener('pointercancel',e=>delete look[e.pointerId]);
const sk=$('stick');sk.onpointerdown=sk.onpointermove=e=>{if(!e.buttons)return;sk.setPointerCapture(e.pointerId);const r=sk.getBoundingClientRect(),c=v=>Math.max(-1,Math.min(1,v/45));jx=c(e.clientX-r.x-55);jy=c(r.y+55-e.clientY)};
sk.onpointerup=sk.onpointercancel=()=>jx=jy=0;
const room=new T.Group();room.position.set(A.x,200,A.z);S.add(room);
mesh(Box(6,3.2,6),M(0x8a7768,{side:1,map:tex('#ddd',3)}),room,0,1.6,0).castShadow=false;
mesh(Box(1.7,.08,.8),M(0x5b3a22),room,0,.9,-.8);for(const x of[-.75,.75])mesh(Cap(.04,.8),M(0x222222),room,x,.45,-.8);
const screen=M(0x111111,{emissive:0x3aa0ff});mesh(Box(.9,.55,.05),screen,room,0,1.3,-1);mesh(Box(.6,.03,.2),M(0x1a1a1a),room,0,.96,-.6);
const shots=[[4,'یک روز معمولی در درگهان. آرش غرق بازی کامپیوتری است.'],[3,'«نه! برق؟ درست همین الان؟!»'],[4,'گوشی هم کاملاً خاموشه… روشن نمی‌شه.'],[4,'صدای جیغ و تصادف از خیابان می‌آید!'],[5,'آسمان شکافته شده…'],[4,'یک دروازه درست بالای سرش باز شد. فرار کن!']];
let slot=0,st,t=0,vy=0,atk=0,dodge=0,hit=false,mhp=100,hurt=0,stam=100,auto=0,frames=0,ft=0;
const save=()=>slot&&localStorage.setItem('qp'+slot,JSON.stringify({...st,x:P.x,z:P.z}));
const spawn=(x,z)=>{mon.position.set(x,0,z);mon.visible=true;mhp=100+st.kills*40};
function begin(){st.stage=1;P.copy(A);H.legs.forEach(l=>l.rotation.x=0);R.toneMappingExposure=1;$('sub').textContent='';$('ctl').hidden=!('ontouchstart'in window);$('hud').hidden=false;spawn(A.x,A.z-14);save()}
function play(n,d){slot=n;st={stage:0,hp:100,kills:0,money:0,...JSON.parse(d||'{}')};t=0;$('menu').style.display='none';document.documentElement.requestFullscreen?.().catch(()=>{});
if(st.stage){const s=st.stage;begin();st.stage=s;P.set(st.x,0,st.z);spawn(P.x,P.z-25);save()}}
$('sub').onclick=()=>{if(slot&&!st.stage)begin()};
function menu(){$('slots').textContent='';for(const n of[1,2,3]){const d=localStorage.getItem('qp'+n),row=document.createElement('p');row.innerHTML=`<button>بازی ${n}: ${d?'ادامه':'شروع جدید'}</button> ${d?'<button>حذف</button>':''}`;const[a,b]=row.children;a.onclick=()=>play(n,d);if(b)b.onclick=()=>{if(confirm('این ذخیره حذف شود؟')){localStorage.removeItem('qp'+n);menu()}};$('slots').append(row)}}
menu();addEventListener('pagehide',()=>st?.stage&&save());
addEventListener('resize',()=>{C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)});
const clock=new T.Clock();
R.setAnimationLoop(()=>{const raw=clock.getDelta(),dt=Math.min(raw,.05),now=clock.elapsedTime;
frames++;ft+=raw;if(ft>2){const f=frames/ft;if(f<30&&pr>.6)pr-=.2;else if(f>55&&pr<maxPR)pr=Math.min(maxPR,pr+.1);if(f<22)sun.castShadow=false;R.setPixelRatio(pr);frames=ft=0}
swirl.rotation.z+=dt*2;glow.opacity=.5+.2*Math.sin(now*4);legs.forEach((l,i)=>{l.rotation.z=.25*Math.sin(now*9+i*2);l.rotation.x=.2*Math.cos(now*7+i)});
let focus=P;
if(!slot){H.g.position.copy(A);C.position.set(A.x+Math.sin(now*.1)*16,7,A.z+Math.cos(now*.1)*16);C.lookAt(portal.position.x,7,portal.position.z)}
else if(!st.stage){t+=dt;let i=0,s=t;while(i<6&&s>shots[i][0])s-=shots[i++][0];
if(i==6)begin();else{$('sub').textContent=shots[i][1]+' (برای رد کردن لمس کن)';R.toneMappingExposure=i&&i<4?.25:1;screen.emissiveIntensity=i?0:2;
if(i<4){P.set(A.x,199.75,A.z+.1);H.g.rotation.y=Math.PI;H.legs.forEach(l=>l.rotation.x=-1.5);C.position.set(A.x+2.3,202,A.z+1.8);C.lookAt(A.x,201,A.z-.4)}
else{P.copy(A);H.legs.forEach(l=>l.rotation.x=0);C.position.set(A.x+4,1.8,A.z+7);C.lookAt(A.x,8,A.z-10);if(i==5){mon.visible=true;mon.position.lerpVectors(portal.position,V(A.x,0,A.z-9),Math.min(1,s/3))}}}}
else{let ix=jx+(K.KeyD||0)-(K.KeyA||0),iy=jy+(K.KeyW||0)-(K.KeyS||0),len=Math.hypot(ix,iy);if(len>1){ix/=len;iy/=len;len=1}
const run=K.ShiftLeft&&stam>0&&len>.1;stam=Math.max(0,Math.min(100,stam+(run?-18:14)*dt));
if(K.KeyK&&dodge<=0&&stam>25){dodge=.6;stam-=25}dodge-=dt;
const rolling=dodge>.25,c=Math.cos(yaw),s=Math.sin(yaw);let mx=c*ix-s*iy,mz=-s*ix-c*iy;
if(len>.1)H.g.rotation.y=Math.atan2(mx,mz);if(rolling){mx=Math.sin(H.g.rotation.y);mz=Math.cos(H.g.rotation.y)}
const sp=(rolling?11:run?7.5:4)*dt;if(!inside(P.x+mx*sp,P.z))P.x+=mx*sp;if(!inside(P.x,P.z+mz*sp))P.z+=mz*sp;
if(K.Space&&P.y==0)vy=6;vy-=16*dt;P.y=Math.max(0,P.y+vy*dt);if(!P.y)vy=0;
const sw=Math.sin(now*(run?14:9))*(len>.1?run?1:.65:.03);H.legs.forEach((l,i)=>l.rotation.x=P.y?-.7+i:i?-sw:sw);H.arms.forEach((a,i)=>a.rotation.x=i?sw:-sw);
H.g.rotation.x=rolling?.7:0;
if(K.KeyJ&&atk<=0){atk=.5;hit=false}atk-=dt;if(atk>0)H.arms[1].rotation.x=-3+(.5-atk)*6;
if(st.stage==1){sword.position.set(W.x,1.2,W.z);sword.rotation.y+=dt*2;S.add(sword);if(P.distanceTo(W)<2){st.stage=2;save()}}
else if(sword.parent!=H.arms[1]){H.arms[1].add(sword);sword.position.set(0,-.74,.05);sword.rotation.set(1.57,0,0)}
beacon.visible=st.stage==1;
const d=Math.hypot(P.x-mon.position.x,P.z-mon.position.z);
if(mon.visible){mon.lookAt(P.x,0,P.z);if(d>1.6){mon.position.x+=(P.x-mon.position.x)/d*5*dt;mon.position.z+=(P.z-mon.position.z)/d*5*dt}
hurt-=dt;if(d<2.1&&hurt<=0&&!rolling&&P.y<1){hurt=1.2;st.hp-=12;const w=mesh(Ball(.02+rnd()*.03),M(0x6a0000,{roughness:.15}),H.g,rnd()*.36-.18,1+rnd()*.45,rnd()<.5?.18:-.18);w.name='wound';mesh(Cap(.012,.12),w.material,w,0,-.08,0)}
if(st.stage>1&&atk>0&&atk<.3&&!hit&&d<3){hit=true;mhp-=34;mon.position.x-=(P.x-mon.position.x)/d;mon.position.z-=(P.z-mon.position.z)/d;if(mhp<=0){mon.visible=false;st.kills++;st.money+=50;st.hp=100;H.g.children.filter(o=>o.name=='wound').forEach(o=>H.g.remove(o));save();setTimeout(()=>spawn(A.x,A.z-14),5000)}}}
mon.scale.setScalar(hit&&atk>.15?1.15:1);
if(st.hp<=0){st.hp=100;P.copy(A);spawn(A.x,A.z-30);save()}
auto+=dt;if(auto>3){auto=0;save()}
$('hp').style.width=st.hp+'%';$('sp').style.width=stam+'%';
$('goal').textContent=(st.stage==1?`مأموریت: فرار کن و شمشیر را در ستون نور پیدا کن (${Math.round(P.distanceTo(W))} متر)`:`مأموریت: موجود بُعدی را شکست بده (جان: ${mon.visible?mhp:0})`)+` | پول: ${st.money}`;
C.position.lerp(V(P.x+s*5.5,3.2+P.y*.5,P.z+c*5.5),Math.min(1,dt*10));C.lookAt(P.x,1.5+P.y*.5,P.z)}
sun.position.set(focus.x+20,35,focus.z+12);sun.target.position.set(focus.x,0,focus.z);R.render(S,C)});
