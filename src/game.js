import * as T from 'three';
import {mergeGeometries as merge} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import map from './map.json';
import assets from './assets.json';
import {hassan} from './hassan.js';
(async()=>{
const $=i=>document.getElementById(i),rnd=Math.random,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'}),maxPR=Math.min(devicePixelRatio,2);let pr=maxPR,bloom=true;
R.setPixelRatio(pr);R.setSize(innerWidth,innerHeight);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const canvas=(w,f)=>{const v=document.createElement('canvas');v.width=v.height=w;f(v.getContext('2d'));const t=new T.CanvasTexture(v);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const noise=(g,w,c)=>{g.fillStyle=c;g.fillRect(0,0,w,w);for(let i=0;i<w*30;i++){g.fillStyle=rnd()<.5?'#0001':'#fff1';const s=1+rnd()*4;g.fillRect(rnd()*w,rnd()*w,s,s)}};
const S=new T.Scene();S.background=canvas(256,g=>{const l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,'#27305c');l.addColorStop(.55,'#c9807a');l.addColorStop(1,'#f0b98a');g.fillStyle=l;g.fillRect(0,0,256,256)});S.fog=new T.Fog(0xc99484,60,280);
const C=new T.PerspectiveCamera(58,innerWidth/innerHeight,.1,700);
const fx=new EffectComposer(R);fx.addPass(new RenderPass(S,C));fx.addPass(new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.6,.5,.9));fx.addPass(new OutputPass());
const sun=new T.DirectionalLight(0xffc890,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35});S.add(new T.HemisphereLight(0xbfd4ff,0x7a5538,1.2),sun,sun.target);
const M=(color,o)=>new T.MeshStandardMaterial({color,roughness:.85,...o});
const mesh=(g,m,p=S,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const sand=canvas(256,g=>noise(g,256,'#b59469')),asphalt=canvas(256,g=>noise(g,256,'#46434a'));
const facade=canvas(256,g=>{noise(g,256,'#e6dccb');g.fillStyle='#6b4a32';g.fillRect(72,62,112,126);g.fillStyle='#23384a';g.fillRect(82,72,92,106);g.fillStyle='#c9b79c';g.fillRect(125,72,6,106);g.fillRect(82,120,92,6);g.fillRect(62,188,132,10);g.fillStyle='#0002';g.fillRect(0,0,256,12)});
const walls=[0xffffff,0xf2c9a4,0xcfe0d8].map(c=>M(c,{map:facade,side:2})),roofM=M(0xa89880,{side:2}),roadM=M(0xffffff,{map:asphalt,polygonOffset:true,polygonOffsetFactor:-2});
const pin=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>z)!=(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
const all=map.c||[],rings=[[0,0],[0,2000],[3000,3000]].some(([x,z])=>all.some(r=>pin(x,z,r)))?all:[];
if(rings.length){sand.repeat.set(1/6,1/6);const land=M(0xffffff,{map:sand,side:2});for(const r of rings){const g=new T.ShapeGeometry(new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z))));g.rotateX(-Math.PI/2);mesh(g,land).castShadow=false}}else{sand.repeat.set(30000,30000);mesh(new T.PlaneGeometry(2e5,2e5),M(0xffffff,{map:sand})).rotation.x=-Math.PI/2}
const sea=mesh(new T.PlaneGeometry(1500,1500),M(0x1a6f86,{roughness:.15,metalness:.4}));sea.rotation.x=-Math.PI/2;sea.visible=!!rings.length;
let rd=map.r;if(!rd.length){rd=[];for(const v of[-60,0,60])rd.push([1,-120,v,0,v,120,v],[1,v,-120,v,0,v,120])}
const CH=200,cid=(x,z)=>[Math.floor(x/CH),Math.floor(z/CH)],grid={},cell=k=>grid[k]||(grid[k]={r:[],b:[]});
for(const[res,...p]of rd)for(let i=2;i<p.length;i+=2){const s=[p[i-2],p[i-1],p[i],p[i+1],res];cell(cid((s[0]+s[2])/2,(s[1]+s[3])/2)).r.push(s)}
for(const p of map.b){const q=[];for(let i=0;i<p.length;i+=2)q.push([p[i],p[i+1]]);cell(cid(...q[0])).b.push(q)}
const around=(x,z)=>{const[a,b]=cid(x,z),o=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)o.push(''+[a+i,b+j]);return o};
const segD=(x,z,s)=>{const dx=s[2]-s[0],dz=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t)};
function build(k){const g=new T.Group(),c=cell(k),[a,b]=k.split(',').map(Number),near=around((a+.5)*CH,(b+.5)*CH).flatMap(q=>grid[q]?.r||[]),polys=[...c.b],placed=[],roads=[],roofs=[],W=[0,1,2].map(()=>({p:[],u:[],i:[]}));
for(const s of c.r){const dx=s[2]-s[0],dz=s[3]-s[1],L=Math.hypot(dx,dz),w=s[4]?6:9;if(!L)continue;const q=new T.PlaneGeometry(L+1,w);q.rotateX(-Math.PI/2);q.rotateY(-Math.atan2(dz,dx));q.translate((s[0]+s[2])/2,.03+rnd()*.02,(s[1]+s[3])/2);roads.push(q);
if(s[4])for(let t=7;t<L;t+=11)for(const side of[-1,1]){const ux=dx/L,uz=dz/L,x=s[0]+ux*t-uz*side*8,z=s[1]+uz*t+ux*side*8;if(near.some(o=>segD(x,z,o)<6.3)||placed.some(o=>dist(x,z,...o)<9)||c.b.some(o=>dist(x,z,...o[0])<13))continue;placed.push([x,z]);polys.push([[-4,-3.6],[4,-3.6],[4,3.6],[-4,3.6]].map(([m,n])=>[x+ux*m-uz*n,z+uz*m+ux*n]))}}
polys.forEach(p=>{const n=Math.abs(Math.round(p[0][0]*7+p[0][1]*3)),h=n%4?3.2:6.4,w=W[n%3];p.forEach((q,i)=>{const e=p[(i+1)%p.length],L=dist(...q,...e)/3.2,v=w.p.length/3;w.p.push(q[0],0,q[1],e[0],0,e[1],e[0],h,e[1],q[0],h,q[1]);w.u.push(0,0,L,0,L,h/3.2,0,h/3.2);w.i.push(v,v+1,v+2,v,v+2,v+3)});
const r=new T.ShapeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z))));r.rotateX(-Math.PI/2);r.translate(0,h,0);roofs.push(r);
if(n%9==0){const t=new T.BoxGeometry(1.4,3,1.4);t.translate((p[0][0]+p[2%p.length][0])/2,h+1.5,(p[0][1]+p[2%p.length][1])/2);roofs.push(t)}});
for(const[x,z,name]of map.n||[])if(''+cid(x,z)==k){const tx=canvas(256,q=>{q.fillStyle='#0b5c3b';q.fillRect(0,80,256,96);q.strokeStyle='#fff';q.lineWidth=5;q.strokeRect(5,85,246,86);q.fillStyle='#fff';q.font='bold 30px Tahoma';q.textAlign='center';q.direction='rtl';q.fillText(name,128,139,230)});mesh(new T.PlaneGeometry(3.4,3.4),new T.MeshStandardMaterial({map:tx,transparent:true,side:2}),g,x+3.5,3,z+3.5);mesh(new T.CylinderGeometry(.07,.07,2.6),roofM,g,x+3.5,1.3,z+3.5)}
W.forEach((w,i)=>{if(!w.i.length)return;const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(w.p,3));q.setAttribute('uv',new T.Float32BufferAttribute(w.u,2));q.setIndex(w.i);q.computeVertexNormals();mesh(q,walls[i],g)});
if(roofs.length)mesh(merge(roofs),roofM,g);if(roads.length)mesh(merge(roads),roadM,g).castShadow=false;g.userData.p=polys;S.add(g);return g}
const loaded={};let at='';
function stream(x,z){const k=''+cid(x,z);if(k==at)return;at=k;const want=around(x,z);for(const q in loaded)if(!want.includes(q)){S.remove(loaded[q]);loaded[q].children.forEach(m=>m.geometry.dispose());delete loaded[q]}for(const q of want)loaded[q]||(loaded[q]=build(q))}
const blocked=(x,z)=>around(x,z).some(q=>loaded[q]?.userData.p.some(p=>pin(x,z,p)))||(rings.length&&!rings.some(r=>pin(x,z,r)));
let st0=null,best=1e18;for(const k in grid)for(const s of grid[k].r)if(s[4]&&s[0]*s[0]+s[1]*s[1]<best){best=s[0]*s[0]+s[1]*s[1];st0=s}
st0=st0||[0,0];const A=V(st0[0],0,st0[1]);
const spot=d=>{let o=[A.x+d,A.z],e=1e9;for(const k of around(A.x,A.z))for(const s of grid[k]?.r||[]){const f=Math.abs(dist(s[0],s[1],A.x,A.z)-d);if(f<e){e=f;o=s}}return V(o[0],0,o[1])};
const WP=spot(60),SH=spot(18);
const load=async n=>{try{if(!assets[n])return null;return await new GLTFLoader().parseAsync(Uint8Array.from(atob(assets[n]),c=>c.charCodeAt(0)).buffer,'')}catch(e){console.warn(e);return null}};
const[soldier,xbot,michelle]=await Promise.all(['Soldier','Xbot','Michelle'].map(load));
const walkClips=(soldier?.animations||[]).map(c=>new T.AnimationClip(c.name,c.duration,c.tracks.filter(t=>t.name.endsWith('quaternion')&&!t.name.includes('Hips'))));
function actor(gl,h,flip,clips){const g=new T.Group(),m=gl?clone(gl.scene):new T.Mesh(new T.CapsuleGeometry(.3,1.1,8,16),M(0x446688));g.add(m);if(!gl)m.position.y=.85;else if(flip)m.rotation.y=Math.PI;
const bones={};m.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false}if(o.isBone)bones[o.name.replace(/^mixamorig:?/,'')]=o});
if(bones.Head){g.updateMatrixWorld(true);const y=bones.Head.getWorldPosition(V()).y;if(y>0)m.scale.multiplyScalar((h-.2)/y)}
const mx=new T.AnimationMixer(m),acts={};for(const c of clips||gl?.animations||[])acts[c.name.toLowerCase()]=mx.clipAction(c);
let cur;const a={g,bones,mx,play(n){const x=acts[n];if(x&&x!==cur){x.reset().fadeIn(.2).play();cur?.fadeOut(.2);cur=x}}};a.play('idle');S.add(g);return a}
const mod=new Map,spin=(b,axis,ang)=>{if(!b)return;mod.has(b)||mod.set(b,b.quaternion.clone());const p=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.premultiply(p.clone().invert().multiply(new T.Quaternion().setFromAxisAngle(axis,ang)).multiply(p))};
const stick=(a,name,o,x,y,z)=>{const b=a.bones[name];if(!b){o.position.set(x,y+(name=='Head'?1.6:1),z);a.g.add(o);return o}b.updateWorldMatrix(true,false);const s=b.getWorldScale(V()).x;o.scale.setScalar(1/s);o.position.set(x/s,y/s,z/s);b.add(o);return o};
const hero=actor(xbot,1.82,false),P=hero.g.position;P.copy(A);hassan(hero,stick);
const sword=new T.Group();mesh(new T.CylinderGeometry(.004,.05,1,4),M(0xdde6ff,{metalness:.95,roughness:.15,emissive:0x223355}),sword,0,.62,0).scale.z=.25;mesh(new T.CapsuleGeometry(.025,.2),M(0x3a2412),sword);mesh(new T.CapsuleGeometry(.025,.22),M(0xc9a24a,{metalness:.8}),sword,0,.12,0).rotation.z=1.57;S.add(sword);
const phone=stick(hero,'RightHand',new T.Mesh(new T.BoxGeometry(.08,.16,.012),M(0x050505,{roughness:.1})),0,.1,.03);
const beacon=mesh(new T.CylinderGeometry(.8,.8,30,20,1,true),new T.MeshBasicMaterial({color:0xffd257,transparent:true,opacity:.25,depthWrite:false,side:2}),S,WP.x,15,WP.z);beacon.castShadow=false;
const portal=new T.Group();mesh(new T.TorusGeometry(4,.25,12,80),M(0x7722ff,{emissive:0xaa33ff,emissiveIntensity:4}),portal);
const glow=new T.MeshBasicMaterial({color:0x5511bb,transparent:true,opacity:.6,side:2,depthWrite:false});portal.add(new T.Mesh(new T.CircleGeometry(4,64),glow));
const pts=[];for(let i=0;i<700;i++){const a=rnd()*6.28,r=1+rnd()*4.5;pts.push(V(Math.cos(a)*r,Math.sin(a)*r,(rnd()-.5)*1.5))}const dust=new T.Points(new T.BufferGeometry().setFromPoints(pts),new T.PointsMaterial({color:0x88eeff,size:.14,blending:2,depthWrite:false}));portal.add(dust);portal.position.set(A.x,13,A.z-14);S.add(portal);
const civ=(x,z)=>{const a=actor(michelle,1.7,false,michelle?walkClips:null);a.g.position.set(x,0,z);return a};
const crowd=[0,1,2,3,4,5].map(i=>civ(A.x+(i%3-1)*3,A.z-8-i));let flee=0;
const seller=civ(SH.x+3,SH.z);const gem=mesh(new T.OctahedronGeometry(.25),M(0x22ff99,{emissive:0x11cc77,emissiveIntensity:3}),S,SH.x+3,2.5,SH.z);
const room=new T.Group();room.position.set(A.x,200,A.z);S.add(room);
mesh(new T.BoxGeometry(6,3.2,6),M(0x8a7768,{side:1}),room,0,1.6,0).castShadow=false;mesh(new T.BoxGeometry(1.7,.07,.8),M(0x5b3a22),room,0,.8,-.8);for(const x of[-.75,.75])mesh(new T.CapsuleGeometry(.04,.75),M(0x222222),room,x,.4,-.8);
const screen=M(0x111111,{emissive:0x3aa0ff});mesh(new T.BoxGeometry(.9,.52,.04),screen,room,0,1.2,-1.05);mesh(new T.BoxGeometry(.6,.03,.2),M(0x1a1a1a),room,0,.85,-.55);mesh(new T.CylinderGeometry(.25,.25,.08,20),M(0x551122),room,0,.45,.2);
let ac;const tone=(f,d,type='sine',v=.2,to=f)=>{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start();o.stop(t+d)};
const hiss=(d,f,v)=>{if(!ac)return;const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(rnd()*2-1)*(1-i/a.length);const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(ac.destination);s.start()};
const horn=M(0x180828,{metalness:.8,roughness:.25,emissive:0x2c0050}),skin=new T.MeshPhysicalMaterial({color:0x221038,metalness:.7,roughness:.25,iridescence:1,emissive:0x1c0035}),eye=M(0xffaa00,{emissive:0xff5500,emissiveIntensity:5});
const tube=new T.TubeGeometry(new T.CatmullRomCurve3([V(),V(.4,.3),V(.8,.1),V(1,-.5)]),20,.045,8);
function beast(sc){const a=actor(xbot,1.95);a.g.traverse(o=>{if(o.isMesh)o.material=skin});for(const s of[-1,1]){const h=new T.Mesh(new T.ConeGeometry(.05,.45,12),horn);h.rotation.z=-s*.6;stick(a,'Head',h,s*.12,.24,0);stick(a,'Head',new T.Mesh(new T.SphereGeometry(.028),eye),s*.045,.08,.12)}
a.t=[0,1,2,3].map(i=>{const t=new T.Mesh(tube,horn);t.rotation.y=1.57+(i-1.5)*.55;return stick(a,'Spine2',t,0,0,-.1)});a.g.scale.setScalar(sc);a.sc=sc;a.cool=1;a.swing=0;return a}
const K={};onkeydown=e=>{K[e.code]=1;if(e.code=='Escape')pauseMenu();if(e.code=='KeyE')$('talk').hidden||shop()};onkeyup=e=>K[e.code]=0;
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=()=>K[b.dataset.k]=1;b.onpointerup=b.onpointercancel=b.onpointerleave=()=>K[b.dataset.k]=0});
let yaw=0,look={},jx=0,jy=0;
R.domElement.onpointerdown=e=>look[e.pointerId]=e.clientX;addEventListener('pointermove',e=>{if(e.pointerId in look){yaw-=(e.clientX-look[e.pointerId])*.007;look[e.pointerId]=e.clientX}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>delete look[e.pointerId]);
const sk=$('stick');sk.onpointerdown=sk.onpointermove=e=>{if(!e.buttons)return;sk.setPointerCapture(e.pointerId);const r=sk.getBoundingClientRect(),c=v=>Math.max(-1,Math.min(1,v/45));jx=c(e.clientX-r.x-55);jy=c(r.y+55-e.clientY)};sk.onpointerup=sk.onpointercancel=()=>jx=jy=0;
let slot=0,st,t=0,shot=-1,paused=false,vy=0,atk=0,combo=0,since=9,dodge=0,hitDone=false,stam=100,foes=[],wounds=[],next=0,auto=0,frames=0,ft=0,step=0,beat=0;
const save=()=>{if(slot&&st.stage)localStorage.setItem('qp'+slot,JSON.stringify({...st,x:P.x,z:P.z}))};
function panel(title,items){paused=true;const p=$('panel');p.hidden=false;p.style.display='flex';p.innerHTML='<h1>'+title+'</h1>';for(const[l,f]of items){const b=document.createElement('button');b.textContent=l;b.onclick=f;p.append(b)}}
const close=()=>{paused=false;$('panel').style.display='none'};
function pauseMenu(){if(st?.stage)panel('توقف',[['ادامه',close],['ذخیره و خروج به منو',()=>{save();location.reload()}]])}
function shop(){const buy=(c,f)=>()=>{if(st.money>=c){st.money-=c;f();tone(700,.2,'triangle',.2,1200);save()}shop()};panel('فروشنده — پول: '+st.money,[[`تیز کردن شمشیر (۱۰۰) — قدرت ${st.dmg}`,buy(100,()=>st.dmg+=10)],[`زره بهتر (۱۵۰) — جان ${st.max}`,buy(150,()=>st.max+=25)],['درمان (۴۰)',buy(40,()=>{st.hp=st.max;heal()})],['خروج',close]])}
$('talk').onclick=shop;$('pause').onclick=pauseMenu;
const heal=()=>{wounds.forEach(w=>w.removeFromParent());wounds=[]};
function begin(){st.stage=st.stage||1;document.body.className='';$('sub').textContent='';P.copy(A);R.toneMappingExposure=1;phone.visible=false;$('hud').hidden=$('pause').hidden=false;$('ctl').hidden=!('ontouchstart'in window);flee=10;if(st.stage>1){stick(hero,'RightHand',sword,0,.08,0);sword.rotation.set(1.57,0,0)}if(st.stage==1){const b=beast(1);b.hp=1e9;b.g.position.set(A.x,0,A.z-14);foes=[b];tone(90,1.4,'sawtooth',.4,40)}}
function play(n,d){slot=n;ac=ac||new AudioContext();const old=JSON.parse(d||'{}');st={stage:0,hp:100,max:100,dmg:34,kills:0,money:0,...old,v:2};$('menu').style.display='none';document.documentElement.requestFullscreen?.().catch(()=>{});t=0;
if(st.stage){begin();if(old.v==2)P.set(st.x,0,st.z);next=3}else document.body.className='cine'}
$('sub').onclick=()=>{if(slot&&!st.stage)begin()};
function menu(){$('slots').textContent='';for(const n of[1,2,3]){const d=localStorage.getItem('qp'+n),row=document.createElement('p');row.innerHTML=`<button>بازی ${n}: ${d?'ادامه':'شروع جدید'}</button> ${d?'<button>حذف</button>':''}`;const[a,b]=row.children;a.onclick=()=>play(n,d);if(b)b.onclick=()=>{if(confirm('این ذخیره حذف شود؟')){localStorage.removeItem('qp'+n);menu()}};$('slots').append(row)}}
menu();addEventListener('pagehide',()=>st&&save());addEventListener('resize',()=>{C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);fx.setSize(innerWidth,innerHeight)});
const mon=canvas(128,g=>{}),sg=mon.image.getContext('2d');screen.emissiveMap=mon;screen.emissive.set(0xffffff);
const keys=()=>{for(let i=0;i<22;i++)setTimeout(()=>{hiss(.03,3500,.3);i%5||tone(500+i*30,.1,'square',.05,900)},i*200+rnd()*90)};
const scream=f=>{tone(f,.8,'sawtooth',.08,f*1.6);setTimeout(()=>tone(f*1.5,.9,'sawtooth',.06,f*.7),350)};
const crash=()=>{hiss(1.5,700,.9);tone(90,.9,'square',.4,25);setTimeout(()=>{hiss(.7,6000,.5);scream(900)},150);setTimeout(()=>scream(650),900)};
const shots=[[5,'یک روز معمولی. حسان غرق بازی کامپیوتری است.',[2.6,202.2,2.4],[1.6,201.7,1.4],[0,201,-.5],keys],[5,'حسان: «فقط همین مرحله رو رد کنم…»',[.9,201.8,.9],[.45,201.55,.5],[0,201.2,-1],keys],[4,'حسان: «نه! برق؟ درست همین الان؟!»',[-.6,201.3,-.95],[-.35,201.25,-.7],[0,201.15,.2],()=>{tone(600,1.3,'sawtooth',.2,22);hiss(.06,7000,.7)}],[4,'گوشی هم خاموش شده… روشن نمی‌شود.',[1.3,201.9,-.8],[.8,201.6,-.6],[0,201,0]],[4,'صدای تصادف و جیغ از خیابان!',[-2,201.5,2],[0,201.4,2.5],[0,201,0],crash],[5,'آسمان شکافته شد…',[3,1,7],[7,2,10],[0,11,-14],()=>tone(40,6,'sawtooth',.25,240)],[6,'مردم وحشت‌زده فرار می‌کنند!',[-8,2.5,0],[-4,1.6,9],[0,1.5,-7],crash],[4,'یک دروازه درست بالای سرش باز شد…',[3,2,6],[1.2,2.2,3.5],[0,4,-9],()=>tone(90,1.6,'sawtooth',.45,38)],[3.5,'حسان: «باید فرار کنم!»',[.35,1.75,-1.3],[.15,1.72,-.9],[0,1.66,0]]];
const road=(x,z)=>{let o=[x,z],e=1e9;for(const k of around(x,z))for(const q of grid[k]?.r||[]){const f=dist(q[0],q[1],x,z);if(f<e){e=f;o=q}}return V(o[0],0,o[1])};
const MS=[['kill',5,'محله را از موجودات پاک کن','حسان: «این‌ها دیگه چی‌ان؟ اول باید محله امن بشه.»'],['go',70,'به کمک همسایه برو','همسایه: «کمک! چند نفر توی کوچه‌ی پایینی گیر افتادن!»'],['core',3,'سه هسته‌ی دروازه را جمع کن','فروشنده: «موجودات از این هسته‌ها جون می‌گیرن.»'],['kill',10,'در برابر حمله‌ی بزرگ دوام بیاور','حسان: «دارن از همه طرف میان!»'],['go',170,'خودت را به دروازه‌ی بزرگ برسان','فروشنده: «هسته‌ها مسیر دروازه‌ی اصلی رو نشون می‌دن.»'],['boss',1,'نگهبان دروازه را شکست بده','حسان: «تا اینو نزنم دروازه بسته نمی‌شه.»']];
let goal=null,items=[],msT=-1,subT=0;
const say=x=>{$('sub').textContent=x;subT=6};
const spawn=(n,size,hp)=>{for(let i=0;i<n;i++){const z=size||[1,1,.75,1.45][rnd()*4|0],f=beast(z),r=rnd()*6.28;f.hp=hp||z*(90+(st.m||0)*15);f.g.position.set(P.x+Math.sin(r)*17,0,P.z+Math.cos(r)*17);foes.push(f)}next=3;tone(70,1.6,'sawtooth',.4,35)};
const done=()=>{st.m++;st.c=0;st.money+=150;tone(520,.6,'triangle',.25,1040);next=6;MS[st.m]||say('دروازه بسته شد… اما آسمان دوردست هنوز شکافته است. (پایان بخش اول)');save()};
function chapter(dt){if(subT>0&&(subT-=dt)<=0)$('sub').textContent='';st.m||=0;st.c||=0;const m=MS[st.m];if(!m){goal=null;beacon.visible=false;portal.scale.setScalar(.01);if(!foes.length&&(next-=dt)<0)spawn(3);return}
const[type,n,,line]=m,free=!foes.length&&(next-=dt)<0;
if(msT!=st.m){msT=st.m;say(line);items.forEach(o=>S.remove(o));items=[];goal=null;if(type=='go')goal=road(A.x+n*Math.cos(st.m),A.z+n*Math.sin(st.m));if(type=='core'){st.c=0;for(let i=0;i<3;i++){const p=road(A.x+Math.cos(i*2.1)*55,A.z+Math.sin(i*2.1)*55);items.push(mesh(new T.OctahedronGeometry(.45),M(0x44eeff,{emissive:0x22aaff,emissiveIntensity:4}),S,p.x,1,p.z))}}}
for(const o of items){o.rotation.y+=dt*2;if(o.visible&&dist(P.x,P.z,o.position.x,o.position.z)<2){o.visible=false;st.c++;tone(800,.4,'sine',.3,1600)}}
if(type=='core')goal=items.find(o=>o.visible)?.position||null;
if(type=='go'&&dist(P.x,P.z,goal.x,goal.z)<4||type!='go'&&st.c>=n)done();else if(free)type=='boss'?spawn(1,2.4,600):spawn(type=='kill'?Math.min(3,n-st.c):2);
beacon.visible=!!goal;if(goal)beacon.position.set(goal.x,15,goal.z)}
const objective=()=>{const m=MS[st.m||0];if(!m)return 'بخش اول تمام شد';const boss=m[0]=='boss'&&foes[0];return `مأموریت ${(st.m||0)+1}/${MS.length}: ${m[2]} `+(goal?`(${Math.round(dist(P.x,P.z,goal.x,goal.z))} متر)`:boss?`(جان باس: ${foes[0].hp|0})`:`(${st.c||0}/${m[1]})`)};
const clock=new T.Clock();
R.setAnimationLoop(()=>{const raw=clock.getDelta(),dt=paused?0:Math.min(raw,.05),now=clock.elapsedTime;
frames++;ft+=raw;if(ft>2){const f=frames/ft;if(f<30&&pr>.7)pr-=.2;else if(f>55&&pr<maxPR)pr=Math.min(maxPR,pr+.1);if(f<26)bloom=false;if(f<21)sun.castShadow=false;R.setPixelRatio(pr);fx.setPixelRatio(pr);frames=ft=0}
dust.rotation.z+=dt*1.5;glow.opacity=.5+.2*Math.sin(now*4);gem.rotation.y+=dt*2;
const ry=hero.g.rotation.y,right=V(Math.cos(ry),0,-Math.sin(ry)),up=V(0,1,0);
mod.forEach((q,b)=>b.quaternion.copy(q));mod.clear();
for(const a of[hero,seller,...crowd,...foes])a.mx.update(dt);
if(flee>0){flee-=dt;crowd.forEach((c,i)=>{c.g.visible=flee>0;c.play('run');c.g.rotation.y=(i-2.5)*.35;c.g.position.x+=Math.sin(c.g.rotation.y)*dt*3.4;c.g.position.z+=Math.cos(c.g.rotation.y)*dt*3.4})}else crowd.forEach(c=>c.g.visible=false);
sword.visible=!!st&&st.stage>0;phone.visible=false;
if(!slot){stream(A.x,A.z);sword.visible=false;C.position.set(A.x+Math.sin(now*.08)*20,9,A.z+Math.cos(now*.08)*20);C.lookAt(portal.position.x,6,portal.position.z)}
else if(!st.stage){stream(A.x,A.z);sword.visible=false;t+=dt;let i=0,s=t;while(i<shots.length&&s>shots[i][0])s-=shots[i++][0];
if(i==shots.length)begin();else{const[d,text,a,b,l,f]=shots[i],k=s/d,e=k*k*(3-2*k),inside=a[1]>100;if(i!=shot){shot=i;f?.();if(i==6)flee=12}
$('sub').textContent=text+' (لمس: رد کردن)';R.toneMappingExposure=inside&&i>1?.45:1;screen.emissiveIntensity=i<2?1.5:0;
if(i<2){sg.fillStyle='#10243a';sg.fillRect(0,0,128,128);sg.fillStyle='#3f6';sg.fillRect(58+Math.sin(now*3)*30,90,10,14);sg.fillStyle='#f44';for(let n=0;n<5;n++)sg.fillRect((n*29+now*20)%128,(n*37+now*35)%80,9,9);sg.fillStyle='#fe5';sg.fillRect(62+Math.sin(now*3)*30,(90-now*160%90),2,8);mon.needsUpdate=true}
C.position.set(A.x+a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,A.z+a[2]+(b[2]-a[2])*e);C.lookAt(A.x+l[0],l[1],A.z+l[2]);
if(inside){P.set(A.x,199.55,A.z+.2);hero.g.rotation.y=Math.PI;const X=V(-1,0,0);hero.g.updateMatrixWorld(true);for(const n of['Left','Right']){spin(hero.bones[n+'UpLeg'],X,-1.5);spin(hero.bones[n+'Leg'],X,1.5);spin(hero.bones[n+'Arm'],X,i==3&&n=='Right'?-.9:-.5);spin(hero.bones[n+'ForeArm'],X,i>1?-.9:-1+Math.sin(now*18+(n=='Left'?3:0))*.08)}spin(hero.bones.Head,V(0,1,0),i==4?Math.sin(s*1.5)*.9:0);phone.visible=i==3}
else{P.copy(A);hero.g.rotation.y=Math.PI;portal.scale.setScalar(i==5?Math.max(.05,e):1)}}}
else if(!paused){portal.scale.setScalar(1);since+=dt;
let ix=jx+(K.KeyD||0)-(K.KeyA||0),iy=jy+(K.KeyW||0)-(K.KeyS||0),len=Math.hypot(ix,iy);if(len>1){ix/=len;iy/=len;len=1}
const run=K.ShiftLeft&&stam>0&&len>.1;stam=Math.max(0,Math.min(100,stam+(run?-16:14)*dt));
if(K.KeyK&&dodge<=0&&stam>25){dodge=.65;stam-=25;hiss(.25,700,.3)}dodge-=dt;const rolling=dodge>.25,c=Math.cos(yaw),s=Math.sin(yaw);
let mx=c*ix-s*iy,mz=-s*ix-c*iy;if(len>.1){const want=Math.atan2(mx,mz);let d=want-ry;d=Math.atan2(Math.sin(d),Math.cos(d));hero.g.rotation.y+=d*Math.min(1,dt*14)}
if(rolling){mx=Math.sin(ry);mz=Math.cos(ry)}const sp=(rolling?10:run?7.5:len<.6?2:4.2)*dt;
if(!blocked(P.x+mx*sp,P.z))P.x+=mx*sp;if(!blocked(P.x,P.z+mz*sp))P.z+=mz*sp;
if(K.Space&&P.y==0){vy=6;hiss(.15,500,.3)}vy-=16*dt;P.y=Math.max(0,P.y+vy*dt);if(!P.y)vy=0;
hero.play(len<.1?'idle':run||len>.6?'run':'walk');if(len>.1&&!P.y&&(step-=dt)<0){step=run?.28:.42;hiss(.09,450,.25)}
if(K.KeyJ&&atk<=0&&st.stage>1){combo=since<.9?(combo+1)%3:0;atk=combo==2?.65:.42;hitDone=false;since=0;hiss(.22,2500,.35)}atk-=dt;
hero.g.updateMatrixWorld(true);const full=combo==2?.65:.42,k=1-atk/full;
if(atk>0){if(combo==0){spin(hero.bones.RightArm,right,-2.9+k*2.6)}else{spin(hero.bones.RightArm,right,-1.45);spin(hero.bones.RightArm,up,combo==1?1.6-k*3.2:0);spin(hero.bones.Spine1,up,combo==1?.6-k*1.2:0);if(combo==2)hero.g.children[0].rotation.y=k*6.283}}
if(combo!=2||atk<=0)hero.g.children[0].rotation.y=0;hero.g.rotation.x=rolling?.6:0;
stream(P.x,P.z);
if(st.stage==1){sword.position.set(WP.x,1.2,WP.z);sword.rotation.y+=dt*2;if(dist(P.x,P.z,WP.x,WP.z)<2){st.stage=2;stick(hero,'RightHand',sword,0,.08,0);sword.rotation.set(1.57,0,0);foes.forEach(f=>f.hp=90);tone(400,.6,'triangle',.3,900);save()}}
beacon.visible=st.stage==1;
for(const f of[...foes]){const q=f.g.position,d=dist(P.x,P.z,q.x,q.z),sc=f.sc;f.g.lookAt(P.x,0,P.z);
if(d>1.5*sc){const v=(sc<1?6.2:sc>1?3.8:4.6)*dt/d;q.x+=(P.x-q.x)*v;q.z+=(P.z-q.z)*v;f.play('run')}else f.play('idle');
f.t.forEach((o,i)=>o.rotation.z=.35*Math.sin(now*5+i*2));f.cool-=dt;f.swing-=dt;
if(d<2.2*sc&&f.cool<=0){f.cool=1.5;f.swing=.5;tone(130,.35,'sawtooth',.25,50)}
if(f.swing>0){f.g.updateMatrixWorld(true);spin(f.bones.RightArm,V(Math.cos(f.g.rotation.y),0,-Math.sin(f.g.rotation.y)),-2.8+(.5-f.swing)*5);
if(f.swing<.25&&!f.landed){f.landed=1;if(d<2.4*sc&&!rolling&&P.y<1){st.hp-=sc>1?22:10;hiss(.2,1200,.5);const w=stick(hero,'Spine2',new T.Mesh(new T.SphereGeometry(.035),M(0x5c0000,{roughness:.1})),rnd()*.24-.12,rnd()*.3-.15,rnd()<.5?.13:-.13);wounds.push(w)}}}else f.landed=0;
const hitAt=atk>0&&k>.4&&!hitDone;if(hitAt&&d<2.4+sc){f.hp-=st.dmg*(combo==2?2:1);q.x-=(P.x-q.x)/d*.8;q.z-=(P.z-q.z)/d*.8;tone(180,.18,'square',.25,40);
if(f.hp<=0){S.remove(f.g);foes.splice(foes.indexOf(f),1);st.kills++;if(MS[st.m]?.[0]=='kill'||MS[st.m]?.[0]=='boss'&&sc>2)st.c++;st.money+=sc>1?300:50;next=5;tone(200,1,'sawtooth',.3,30);save()}}}
if(atk>0&&k>.4)hitDone=true;
if(st.stage>1)chapter(dt);
if(st.hp<=0){st.hp=st.max;heal();P.copy(A);foes.forEach(f=>S.remove(f.g));foes=[];next=4;if(st.stage==1)st.stage=1,begin()}
if((beat-=dt)<0){const fight=foes.some(f=>dist(P.x,P.z,f.g.position.x,f.g.position.z)<25);beat=fight?.4:2.4;fight?tone(70,.25,'sine',.35,35):tone([110,131,98,147][Math.random()*4|0],2.2,'triangle',.05)}
if((auto+=dt)>3){auto=0;save()}
$('talk').hidden=dist(P.x,P.z,seller.g.position.x,seller.g.position.z)>3.5;seller.g.lookAt(P.x,0,P.z);
$('hp').style.width=Math.max(0,st.hp/st.max*100)+'%';$('sp').style.width=stam+'%';
$('goal').textContent=(st.stage==1?`فرار کن و شمشیر را در ستون نور پیدا کن (${Math.round(dist(P.x,P.z,WP.x,WP.z))} متر)`:objective())+` | پول: ${st.money}`;
C.position.lerp(V(P.x+s*5,2.9+P.y*.5,P.z+c*5),Math.min(1,dt*10));C.lookAt(P.x,1.5+P.y*.5,P.z)}
const F=slot&&st.stage?P:A;sea.position.set(F.x,-.6,F.z);sun.position.set(F.x+25,35,F.z+15);sun.target.position.set(F.x,0,F.z);bloom?fx.render():R.render(S,C)});
})();
