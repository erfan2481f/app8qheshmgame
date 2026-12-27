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
import {pave,looks,makeSky,blob,particles} from './gfx.js';
import {AfterimagePass} from 'three/examples/jsm/postprocessing/AfterimagePass.js';
(async()=>{
const $=i=>document.getElementById(i),rnd=Math.random,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),dist=(a,b,c,d)=>Math.hypot(a-c,b-d);
const R=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'}),maxPR=Math.min(devicePixelRatio,2);let pr=maxPR,bloom=true;
R.setPixelRatio(pr);R.setSize(innerWidth,innerHeight);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;document.body.prepend(R.domElement);
const canvas=(w,f)=>{const v=document.createElement('canvas');v.width=v.height=w;f(v.getContext('2d'));const t=new T.CanvasTexture(v);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
const noise=(g,w,c)=>{g.fillStyle=c;g.fillRect(0,0,w,w);for(let i=0;i<w*30;i++){g.fillStyle=rnd()<.5?'#0001':'#fff1';const s=1+rnd()*4;g.fillRect(rnd()*w,rnd()*w,s,s)}};
const S=new T.Scene();S.background=canvas(256,g=>{const l=g.createLinearGradient(0,0,0,256);l.addColorStop(0,'#27305c');l.addColorStop(.55,'#c9807a');l.addColorStop(1,'#f0b98a');g.fillStyle=l;g.fillRect(0,0,256,256)});S.fog=new T.Fog(0xc99484,60,280);
const C=new T.PerspectiveCamera(58,innerWidth/innerHeight,.1,700);
const fx=new EffectComposer(R);fx.addPass(new RenderPass(S,C));const blur=new AfterimagePass(0);fx.addPass(blur);fx.addPass(new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.6,.5,.9));fx.addPass(new OutputPass());
const sun=new T.DirectionalLight(0xffc890,3);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;
Object.assign(sun.shadow.camera,{left:-35,right:35,top:35,bottom:-35});S.add(new T.HemisphereLight(0xbfd4ff,0x7a5538,.5),sun,sun.target);
const M=(color,o)=>new T.MeshStandardMaterial({color,roughness:.85,...o});
const mesh=(g,m,p=S,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const sand=pave.map,asphalt=canvas(256,g=>noise(g,256,'#46434a'));
const facade=canvas(256,g=>{noise(g,256,'#e6dccb');g.fillStyle='#6b4a32';g.fillRect(72,62,112,126);g.fillStyle='#23384a';g.fillRect(82,72,92,106);g.fillStyle='#c9b79c';g.fillRect(125,72,6,106);g.fillRect(82,120,92,6);g.fillRect(62,188,132,10);g.fillStyle='#0002';g.fillRect(0,0,256,12)});
const walls=[0xffffff,0xf2c9a4,0xcfe0d8].map(c=>M(c,{map:facade,side:2})),roofM=M(0xa89880,{side:2}),roadM=M(0xffffff,{map:asphalt,polygonOffset:true,polygonOffsetFactor:-2});looks({walls,roadM,facade});const sky=makeSky(R,S),spark=particles(S);
const pin=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[d,e]=p[j];if((b>z)!=(e>z)&&x<(d-a)*(z-b)/(e-b)+a)c=!c}return c};
const all=map.c||[],rings=[[0,0],[0,2000],[3000,3000]].some(([x,z])=>all.some(r=>pin(x,z,r)))?all:[];
if(rings.length){sand.repeat.set(1/6,1/6);pave.normal.repeat.set(1/6,1/6);const land=M(0xffffff,{map:sand,side:2,normalMap:pave.normal});for(const r of rings){const g=new T.ShapeGeometry(new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z))));g.rotateX(-Math.PI/2);mesh(g,land).castShadow=false}}else{sand.repeat.set(30000,30000);mesh(new T.PlaneGeometry(2e5,2e5),M(0xffffff,{map:sand})).rotation.x=-Math.PI/2}
const sea=mesh(new T.PlaneGeometry(1500,1500),M(0x1a6f86,{roughness:.15,metalness:.4}));sea.rotation.x=-Math.PI/2;sea.visible=!!rings.length;
let rd=map.r;if(!rd.length){rd=[];for(const v of[-60,0,60])rd.push([1,-120,v,0,v,120,v],[1,v,-120,v,0,v,120])}
const CH=200,cid=(x,z)=>[Math.floor(x/CH),Math.floor(z/CH)],grid={},cell=k=>grid[k]||(grid[k]={r:[],b:[]});
for(const[res,...p]of rd)for(let i=2;i<p.length;i+=2){const s=[p[i-2],p[i-1],p[i],p[i+1],res];cell(cid((s[0]+s[2])/2,(s[1]+s[3])/2)).r.push(s)}
for(const p of map.b){const q=[];for(let i=0;i+1<p.length;i+=2)q.push([p[i],p[i+1]]);if(p.length%2)q.h=p[p.length-1];cell(cid(...q[0])).b.push(q)}
const around=(x,z)=>{const[a,b]=cid(x,z),o=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)o.push(''+[a+i,b+j]);return o};
const segD=(x,z,s)=>{const dx=s[2]-s[0],dz=s[3]-s[1],t=Math.max(0,Math.min(1,((x-s[0])*dx+(z-s[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-s[0]-dx*t,z-s[1]-dz*t)};
const signTx={};function build(k){const g=new T.Group(),c=cell(k),[a,b]=k.split(',').map(Number),near=around((a+.5)*CH,(b+.5)*CH).flatMap(q=>grid[q]?.r||[]),polys=[...c.b],placed=[],roads=[],roofs=[],W=[0,1,2].map(()=>({p:[],u:[],i:[],c:[]}));
for(const s of c.r){const dx=s[2]-s[0],dz=s[3]-s[1],L=Math.hypot(dx,dz),w=s[4]?6:9;if(!L)continue;const q=new T.PlaneGeometry(L+1,w);{const U=q.attributes.uv;for(let i=0;i<4;i++)U.setXY(i,U.getX(i)*L/8,U.getY(i)*w/8)}q.rotateX(-Math.PI/2);q.rotateY(-Math.atan2(dz,dx));q.translate((s[0]+s[2])/2,.03+rnd()*.02,(s[1]+s[3])/2);roads.push(q);
if(s[4]&&!map.gen)for(let t=7;t<L;t+=11)for(const side of[-1,1]){const ux=dx/L,uz=dz/L,x=s[0]+ux*t-uz*side*8,z=s[1]+uz*t+ux*side*8;if(near.some(o=>segD(x,z,o)<6.3)||placed.some(o=>dist(x,z,...o)<9)||c.b.some(o=>dist(x,z,...o[0])<13))continue;placed.push([x,z]);polys.push([[-4,-3.6],[4,-3.6],[4,3.6],[-4,3.6]].map(([m,n])=>[x+ux*m-uz*n,z+uz*m+ux*n]))}}
polys.forEach(p=>{const n=Math.abs(Math.round(p[0][0]*7+p[0][1]*3)),h=p.h||(n%4?3.2:6.4),w=W[n%3];p.h=h;p.forEach((q,i)=>{const e=p[(i+1)%p.length],L=dist(...q,...e)/3.2,v=w.p.length/3;w.p.push(q[0],0,q[1],e[0],0,e[1],e[0],h,e[1],q[0],h,q[1]);w.u.push(0,0,L,0,L,h/3.2,0,h/3.2);w.c.push(.4,.4,.4,.4,.4,.4,1,1,1,1,1,1);w.i.push(v,v+1,v+2,v,v+2,v+3)});
const r=new T.ShapeGeometry(new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z))));r.rotateX(-Math.PI/2);r.translate(0,h,0);roofs.push(r);
if(n%9==0){const t=new T.BoxGeometry(1.4,3,1.4);t.translate((p[0][0]+p[2%p.length][0])/2,h+1.5,(p[0][1]+p[2%p.length][1])/2);roofs.push(t)}});
for(const[x,z,name]of map.n||[])if(''+cid(x,z)==k){const tx=signTx[name]||=canvas(256,q=>{q.fillStyle='#0b5c3b';q.fillRect(0,80,256,96);q.strokeStyle='#fff';q.lineWidth=5;q.strokeRect(5,85,246,86);q.fillStyle='#fff';q.font='bold 30px Tahoma';q.textAlign='center';q.direction='rtl';q.fillText(name,128,139,230)});mesh(new T.PlaneGeometry(3.4,3.4),new T.MeshStandardMaterial({map:tx,transparent:true,side:2}),g,x+3.5,3,z+3.5);mesh(new T.CylinderGeometry(.07,.07,2.6),roofM,g,x+3.5,1.3,z+3.5)}
W.forEach((w,i)=>{if(!w.i.length)return;const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(w.p,3));q.setAttribute('uv',new T.Float32BufferAttribute(w.u,2));q.setAttribute('color',new T.Float32BufferAttribute(w.c,3));q.setIndex(w.i);q.computeVertexNormals();mesh(q,walls[i],g)});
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
g.add(blob());const mx=new T.AnimationMixer(m),acts={};for(const c of clips||gl?.animations||[])acts[c.name.toLowerCase()]=mx.clipAction(c);
let cur;const a={g,bones,mx,play(n){const x=acts[n];if(x&&x!==cur){x.reset().fadeIn(.2).play();cur?.fadeOut(.2);cur=x}}};a.play('idle');S.add(g);return a}
const mod=new Map,spin=(b,axis,ang)=>{if(!b)return;mod.has(b)||mod.set(b,b.quaternion.clone());const p=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.premultiply(p.clone().invert().multiply(new T.Quaternion().setFromAxisAngle(axis,ang)).multiply(p))};
const stick=(a,name,o,x,y,z)=>{const b=a.bones[name];if(!b){o.position.set(x,y+(name=='Head'?1.6:1),z);a.g.add(o);return o}b.updateWorldMatrix(true,false);const s=b.getWorldScale(V()).x;o.scale.setScalar(1/s);o.position.set(x/s,y/s,z/s);b.add(o);return o};
const hero=actor(soldier,1.85,true),P=hero.g.position;P.copy(A);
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
let ac;const out=()=>{if(!ac.bus){const c=ac.createDynamicsCompressor(),rv=ac.createConvolver(),w=ac.createGain(),b=ac.createBuffer(2,ac.sampleRate,ac.sampleRate);for(let n=0;n<2;n++){const a=b.getChannelData(n);for(let i=0;i<a.length;i++)a[i]=(rnd()*2-1)*(1-i/a.length)**3}rv.buffer=b;w.gain.value=.25;ac.bus=ac.createGain();ac.bus.connect(c);ac.bus.connect(rv);rv.connect(w).connect(c);c.connect(ac.destination)}return ac.bus};const tone=(f,d,type='sine',v=.2,to=f)=>{if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(out());o.start();o.stop(t+d)};
const hiss=(d,f,v)=>{if(!ac)return;const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(rnd()*2-1)*(1-i/a.length);const s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;q.frequency.value=f;g.gain.value=v;s.connect(q).connect(g).connect(out());s.start()};
const horn=M(0x180828,{metalness:.8,roughness:.25,emissive:0x2c0050}),skin=new T.MeshPhysicalMaterial({color:0x221038,metalness:.7,roughness:.25,iridescence:1,emissive:0x1c0035}),eye=M(0xffaa00,{emissive:0xff5500,emissiveIntensity:5});
const tube=new T.TubeGeometry(new T.CatmullRomCurve3([V(),V(.4,.3),V(.8,.1),V(1,-.5)]),20,.045,8);
function beast(sc){const a=actor(xbot,1.95);a.g.traverse(o=>{if(o.isMesh&&!o.userData.blob)o.material=skin});for(const s of[-1,1]){const h=new T.Mesh(new T.ConeGeometry(.05,.45,12),horn);h.rotation.z=-s*.6;stick(a,'Head',h,s*.12,.24,0);stick(a,'Head',new T.Mesh(new T.SphereGeometry(.028),eye),s*.045,.08,.12)}
a.t=[0,1,2,3].map(i=>{const t=new T.Mesh(tube,horn);t.rotation.y=1.57+(i-1.5)*.55;return stick(a,'Spine2',t,0,0,-.1)});a.g.scale.setScalar(sc);a.sc=sc;a.cool=1;a.swing=0;return a}
const K={};onkeydown=e=>{K[e.code]=1;if(e.code=='Escape')pauseMenu();if(e.code=='KeyE')$('talk').hidden||$('talk').onclick()};onkeyup=e=>K[e.code]=0;
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=()=>K[b.dataset.k]=1;b.onpointerup=b.onpointercancel=b.onpointerleave=()=>K[b.dataset.k]=0});
let yaw=0,look={},jx=0,jy=0;
R.domElement.onpointerdown=e=>look[e.pointerId]=e.clientX;addEventListener('pointermove',e=>{if(e.pointerId in look){yaw-=(e.clientX-look[e.pointerId])*.007;look[e.pointerId]=e.clientX}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>delete look[e.pointerId]);
const sk=$('stick');sk.onpointerdown=sk.onpointermove=e=>{if(!e.buttons)return;sk.setPointerCapture(e.pointerId);const r=sk.getBoundingClientRect(),c=v=>Math.max(-1,Math.min(1,v/45));jx=c(e.clientX-r.x-55);jy=c(r.y+55-e.clientY)};sk.onpointerup=sk.onpointercancel=()=>jx=jy=0;
let gcd=0,slot=0,st,t=0,shot=-1,paused=false,vy=0,atk=0,combo=0,since=9,dodge=0,hitDone=false,stam=100,foes=[],wounds=[],next=0,auto=0,frames=0,ft=0,step=0,beat=0;
const save=()=>{const old=localStorage.getItem('qp'+slot);if(old)localStorage.setItem('qpb'+slot,old);if(slot&&st.stage)localStorage.setItem('qp'+slot,JSON.stringify({...st,x:P.x,z:P.z}))};
function panel(title,items){paused=true;const p=$('panel');p.hidden=false;p.style.display='flex';p.innerHTML='<h1>'+title+'</h1>';for(const[l,f]of items){const b=document.createElement('button');b.textContent=l;b.onclick=f;p.append(b)}}
const close=()=>{paused=false;$('panel').style.display='none'};
function pauseMenu(){if(st?.stage)panel('توقف',[['ادامه',close],[`سختی: ${['آسان','معمولی','سخت'][st.df??1]}`,()=>{st.df=((st.df??1)+1)%3;save();pauseMenu()}],['ذخیره و خروج به منو',()=>{save();location.reload()}]])}
function shop(){const buy=(c,f)=>()=>{if(st.money>=c){st.money-=c;f();tone(700,.2,'triangle',.2,1200);save()}shop()};panel('فروشنده — پول: '+st.money,[[`تیز کردن شمشیر (۱۰۰) — قدرت ${st.dmg}`,buy(100,()=>st.dmg+=10)],[`زره بهتر (۱۵۰) — جان ${st.max}`,buy(150,()=>st.max+=25)],['تقویت تفنگ (۲۰۰)',buy(200,()=>st.gun=(st.gun||0)+8)],['۱۰ تیر کمان (۶۰)',buy(60,()=>st.arrows+=10)],['کیت درمان (۵۰)',buy(50,()=>st.med=(st.med||0)+1)],['۳۰ تیر (۸۰)',buy(80,()=>st.ammo+=30)],['درمان (۴۰)',buy(40,()=>{st.hp=st.max;heal()})],['خروج',close]])}
$('talk').onclick=()=>{const c=nearCar();ride?leave():c?enter(c):near<0?shop():quest(near)};$('pause').onclick=pauseMenu;
const heal=()=>{wounds.forEach(w=>w.removeFromParent());wounds=[]};
function begin(){st.stage=st.stage||1;document.body.className='';$('sub').textContent='';P.copy(A);R.toneMappingExposure=1;phone.visible=false;$('hud').hidden=$('pause').hidden=bag.hidden=mini.hidden=false;$('ctl').hidden=!('ontouchstart'in window);flee=10;if(st.stage>1){stick(hero,'RightHand',sword,0,.08,0);sword.rotation.set(1.57,0,0)}if(st.stage==1){const b=beast(1);b.hp=1e9;b.g.position.set(A.x,0,A.z-14);foes=[b];tone(90,1.4,'sawtooth',.4,40)}}
function play(n,d){slot=n;ac=ac||new AudioContext();const old=JSON.parse(d||'{}');st={stage:0,hp:100,max:100,dmg:34,kills:0,money:0,ammo:30,...old,v:3};$('menu').style.display='none';document.documentElement.requestFullscreen?.().catch(()=>{});t=0;
if(st.stage){begin();if(old.v==3)P.set(st.x,0,st.z);next=3}else document.body.className='cine'}
$('sub').onclick=()=>{if(slot&&!st.stage)begin()};
function menu(){$('slots').textContent='';for(const n of[1,2,3]){let d=localStorage.getItem('qp'+n);try{JSON.parse(d)}catch{d=localStorage.getItem('qpb'+n)}const row=document.createElement('p');row.innerHTML=`<button>بازی ${n}: ${d?'ادامه':'شروع جدید'}</button> ${d?'<button>حذف</button>':''}`;const[a,b]=row.children;a.onclick=()=>play(n,d);if(b)b.onclick=()=>{if(confirm('این ذخیره حذف شود؟')){localStorage.removeItem('qp'+n);localStorage.removeItem('qpb'+n);menu()}};$('slots').append(row)}}
menu();addEventListener('visibilitychange',()=>{if(document.hidden){if(st)save();ac?.suspend()}else ac?.resume()});addEventListener('pagehide',()=>st&&save());addEventListener('resize',()=>{C.aspect=innerWidth/innerHeight;C.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);fx.setSize(innerWidth,innerHeight)});
const mon=canvas(128,g=>{}),sg=mon.image.getContext('2d');screen.emissiveMap=mon;screen.emissive.set(0xffffff);
const keys=()=>{for(let i=0;i<22;i++)setTimeout(()=>{hiss(.03,3500,.3);i%5||tone(500+i*30,.1,'square',.05,900)},i*200+rnd()*90)};
const scream=f=>{tone(f,.8,'sawtooth',.08,f*1.6);setTimeout(()=>tone(f*1.5,.9,'sawtooth',.06,f*.7),350)};
const crash=()=>{hiss(1.5,700,.9);tone(90,.9,'square',.4,25);setTimeout(()=>{hiss(.7,6000,.5);scream(900)},150);setTimeout(()=>scream(650),900)};
const shots=[[5,'یک روز معمولی. کیان، نگهبان شهر نیلگون، از شیفت برگشته و نشسته پای بازی.',[2.6,202.2,2.4],[1.6,201.7,1.4],[0,201,-.5],keys],[5,'کیان: «فقط همین مرحله رو رد کنم…»',[.9,201.8,.9],[.45,201.55,.5],[0,201.2,-1],keys],[4,'کیان: «نه! برق؟ درست همین الان؟!»',[-.6,201.3,-.95],[-.35,201.25,-.7],[0,201.15,.2],()=>{tone(600,1.3,'sawtooth',.2,22);hiss(.06,7000,.7)}],[4,'گوشی هم خاموش شده… روشن نمی‌شود.',[1.3,201.9,-.8],[.8,201.6,-.6],[0,201,0]],[4,'صدای تصادف و جیغ از خیابان!',[-2,201.5,2],[0,201.4,2.5],[0,201,0],crash],[5,'آسمان شکافته شد…',[3,1,7],[7,2,10],[0,11,-14],()=>tone(40,6,'sawtooth',.25,240)],[6,'مردم وحشت‌زده فرار می‌کنند!',[-8,2.5,0],[-4,1.6,9],[0,1.5,-7],crash],[4,'یک دروازه درست بالای سرش باز شد…',[3,2,6],[1.2,2.2,3.5],[0,4,-9],()=>tone(90,1.6,'sawtooth',.45,38)],[3.5,'کیان: «باید فرار کنم!»',[.35,1.75,-1.3],[.15,1.72,-.9],[0,1.66,0]]];
const road=(x,z)=>{let o=[x,z],e=1e9;for(const k of around(x,z))for(const q of grid[k]?.r||[]){const f=dist(q[0],q[1],x,z);if(f<e){e=f;o=q}}return V(o[0],0,o[1])};
const CHS=[['فصل ۱: شب دروازه‌ها','محله‌ی آفتاب','نگهبان خاکستر','کیان: «شهر داره سقوط می‌کنه. اول باید محله رو نجات بدم.»'],['فصل ۲: بازار خاموش','بازار کهنه','غول سنگی','فروشنده: «زیر بازار یه چیزی می‌تپه. این تبر رو بگیر.»'],['فصل ۳: بیمارستان امید','بیمارستان','ملکه‌ی مه','دکتر: «آسمون داره بیدار می‌شه. این رگبار رو ببر.»'],['فصل ۴: برج‌های شیشه‌ای','مرکز شهر','شکارچی بُعد','کیان: «سیگنال دروازه از برج‌ها میاد. این نیزه به کارم میاد.»'],['فصل ۵: قلب دروازه','ساحل','فرمانروای دروازه‌ها','کیان: «زره نگهبان‌ها رو پوشیدم. امشب تمومش می‌کنم.»']];
const MS=CHS.flatMap(([,place,boss,line],c)=>[['kill',4+2*c,`${place} را پاک کن`,line],['go',70+30*c,`خودت را به ${place} برسان`,'کیان: «یکی اونجا کمک می‌خواد.»'],['core',3,'هسته‌های دروازه را جمع کن','فروشنده: «هسته‌ها به موجودها جون می‌دن.»'],['kill',8+3*c,'جلوی حمله‌ی بزرگ بایست','کیان: «از همه طرف دارن میان!»'],['boss',1,`باس: ${boss}`,`کیان: «${boss}… بیا جلو.»`]]);
let goal=null,items=[],msT=-1,subT=0,qd=0,armored=0,cardT;
const ch=()=>(st.m||0)/5|0,WPN=[['شمشیر',1,2.4],['تبر',1.8,2.5],['نیزه',1.3,3.6]];
const steel=M(0xaab4c8,{metalness:.9,roughness:.3}),wood=M(0x4a2e18),parts=[[...sword.children]];
const axe=mesh(new T.CylinderGeometry(.22,.22,.035,24,1,false,0,Math.PI),steel,sword,0,.75,0);axe.rotation.x=Math.PI/2;parts.push([axe,mesh(new T.CylinderGeometry(.025,.025,.95,8),wood,sword,0,.38,0)]);
parts.push([mesh(new T.CylinderGeometry(.022,.022,1.7,8),wood,sword,0,.45,0),mesh(new T.ConeGeometry(.07,.35,8),steel,sword,0,1.45,0)]);
const setWeapon=i=>parts.forEach((q,k)=>q.forEach(o=>o.visible=k==i));setWeapon(0);
const wear=()=>{if(armored)return;armored=1;for(const n of['LeftArm','RightArm'])stick(hero,n,mesh(new T.SphereGeometry(.11,16,10,0,7,0,1.6),steel),0,0,0);const q=mesh(new T.SphereGeometry(.17,24,16),steel);const o=stick(hero,'Spine2',q,0,0,.05);o.scale.z*=.6};
const zap=(a,b,color)=>{const l=new T.Line(new T.BufferGeometry().setFromPoints([a,b]),new T.LineBasicMaterial({color}));S.add(l);setTimeout(()=>{S.remove(l);l.geometry.dispose()},90)};
const jm=M(0x2a1450,{emissive:0x5522aa,roughness:.2,metalness:.6});
const jelly=()=>{const g=new T.Group();mesh(new T.SphereGeometry(.55,24,16,0,7,0,1.7),jm,g);mesh(new T.SphereGeometry(.2),eye,g,0,0,.3);const t=[0,1,2,3,4,5].map(i=>{const q=mesh(tube,horn,g,0,-.1,0);q.rotation.set(0,i*1.047,-.9);return q});S.add(g);return{g,t,bones:{},mx:{update(){}},play(){},sc:1,fly:1,cool:2,swing:0}};
const card=document.body.appendChild(document.createElement('div'));card.style.cssText='position:fixed;top:24%;width:100%;text-align:center;font-size:32px;text-shadow:0 0 20px #a3f;pointer-events:none';
const banner=x=>{card.textContent=x;clearTimeout(cardT);cardT=setTimeout(()=>card.textContent='',5000)};
const say=x=>{$('sub').textContent=x;subT=6};
const spawn=(n,size,hp)=>{for(let i=0;i<n;i++){const z=size||[1,1,.75,1.45][rnd()*4|0],f=!size&&ch()>=1&&rnd()<.3?jelly():beast(z),r=rnd()*6.28;f.hp=hp||z*(90+(st.m||0)*7);if(!size&&!f.fly)kind(f);f.g.position.set(P.x+Math.sin(r)*17,0,P.z+Math.cos(r)*17);foes.push(f)}next=3;tone(70,1.6,'sawtooth',.4,35)};
const done=()=>{st.m++;st.c=0;st.money+=150;tone(520,.6,'triangle',.25,1040);next=6;if(!MS[st.m]){leave();fin=24;paused=true;document.body.className='cine';mood(0);foes.forEach(f=>S.remove(f.g));foes=[]}save()};
function chapter(dt){if(subT>0&&(subT-=dt)<=0)$('sub').textContent='';st.m||=0;st.c||=0;const m=MS[st.m];if(!m){goal=null;beacon.visible=false;portal.scale.setScalar(.01);if(!foes.length&&(next-=dt)<0)spawn(3);return}
const[type,n,,line]=m,free=!foes.length&&(next-=dt)<0;
if(msT!=st.m){msT=st.m;say(line);if(st.m%5==0){banner(CHS[ch()][0]);st.open=[];leave();cine=TALK[ch()].length*4;paused=true;document.body.className='cine';tone(65,6,'sawtooth',.12,130);const r=hero.g.rotation.y;seller.g.position.set(P.x+Math.sin(r)*2.2,0,P.z+Math.cos(r)*2.2);seller.g.lookAt(P.x,0,P.z)}setWeapon(st.w||0);tint(st.fit||0);mood(ch());if(ch()>=4)wear();items.forEach(o=>S.remove(o));items=[];goal=null;if(type=='go')goal=road(A.x+n*Math.cos(st.m),A.z+n*Math.sin(st.m));if(type=='core'){st.c=0;for(let i=0;i<3;i++){const p=road(A.x+Math.cos(i*2.1)*55,A.z+Math.sin(i*2.1)*55);items.push(mesh(new T.OctahedronGeometry(.45),M(0x44eeff,{emissive:0x22aaff,emissiveIntensity:4}),S,p.x,1,p.z))}}}
for(const o of items){o.rotation.y+=dt*2;if(o.visible&&dist(P.x,P.z,o.position.x,o.position.z)<2){o.visible=false;st.c++;tone(800,.4,'sine',.3,1600)}}
if(type=='core')goal=items.find(o=>o.visible)?.position||null;
if(type=='go'&&dist(P.x,P.z,goal.x,goal.z)<4||type!='go'&&st.c>=n)done();else if(free)type=='boss'?(spawn(1,2.4,500+st.m*50),dress(foes[foes.length-1],ch())):spawn(type=='kill'?Math.min(3,n-st.c):2);
beacon.visible=!!goal;if(goal)beacon.position.set(goal.x,15,goal.z)}
const objective=()=>{const m=MS[st.m||0];if(!m)return 'بخش اول تمام شد';const boss=m[0]=='boss'&&foes[0];return `مأموریت ${(st.m||0)+1}/${MS.length}: ${m[2]} `+(goal?`(${Math.round(dist(P.x,P.z,goal.x,goal.z))} متر)`:boss?`(جان باس: ${foes[0].hp|0})`:`(${st.c||0}/${m[1]})`)};
let cine=0,mt=0,beatN=0,near=-1;
const music=(dt,mode)=>{if((mt-=dt)>0)return;const n=beatN++,N=[55,65.4,73.4,82.4,98];mt=mode==2?.16:mode?.22:.45;
if(mode){if(n%4==0)tone(60,.2,'sine',.45,35);if(n%4==2)hiss(.08,3500,.25);if(n%2==0)tone(N[(n>>3)%5]*(mode==2&&n%8>5?3:2),.18,'sawtooth',.06)}else{if(n%8==0)tone(N[(n>>3)*2%5]*2,3,'triangle',.07);if(n%3==0)tone(N[n*7%5]*8,.9,'sine',.025)}};
const gold=M(0xffc94a,{metalness:.9,roughness:.3,emissive:0x664400});
const chests=Array.from({length:24},(_,i)=>{const r=30+i*18,p=road(A.x+Math.cos(i*2.4)*r,A.z+Math.sin(i*2.4)*r),g=new T.Group();g.position.set(p.x+2,0,p.z+2);mesh(new T.BoxGeometry(.8,.4,.5),wood,g,0,.2,0);mesh(new T.CylinderGeometry(.25,.25,.8,16,1,false,0,Math.PI),wood,g,0,.4,0).rotation.z=Math.PI/2;mesh(new T.BoxGeometry(.12,.16,.06),gold,g,0,.35,.27);S.add(g);return g});
const SQ=[['پیرمرد: «سه تا از اون جونورها توی کوچه‌مون‌ان.»',0],['مادر: «بچه‌م زخمی شده. یه کیت درمان داری؟»',1],['نانوا: «جلوی نانوایی پر از موجوده، کمک کن.»',0],['پرستار: «دو تا کیت درمان برای مجروح‌ها لازم دارم.»',2]];
const givers=SQ.map((q,i)=>{const r=70+i*45,p=road(A.x+Math.cos(i*1.7+1)*r,A.z+Math.sin(i*1.7+1)*r),a=civ(p.x+2,p.z);a.mark=mesh(new T.OctahedronGeometry(.25),gold,S,p.x+2,2.4,p.z);return a});
const reward=i=>{st.side.push(i);st.money+=250;st.ammo+=20;say('مأموریت فرعی تمام شد: ۲۵۰ پول و ۲۰ تیر');save()};
const quest=i=>{const[text,need]=SQ[i];st.side||=[];if(st.side.includes(i))return say('«ممنون، کیان.»');if(need){if((st.med||0)>=need){st.med-=need;reward(i)}else say(text)}else{say(text);if(!(st.sk>0)){st.sq=i;st.sk=3;spawn(3,1)}}};
const backpack=()=>{if(!st?.stage)return;const n=1+(ch()>=1)+(ch()>=3);panel(`کوله: پول ${st.money} و تیر ${st.ammo}`,[[`کیت درمان (${st.med||0})`,()=>{if(st.med>0&&st.hp<st.max){st.med--;st.hp=Math.min(st.max,st.hp+50);heal();tone(500,.4,'sine',.2,900)}backpack()}],...WPN.slice(0,n).map(([name],i)=>[(st.w||0)==i?name+' ✓':name,()=>{st.w=i;setWeapon(i);backpack()}]),...OUT.slice(0,1+(ch()>=1)+(ch()>=3)).map(([name],i)=>[(st.fit||0)==i?name+' ✓':name,()=>{st.fit=i;tint(i);backpack()}]),['بستن',close]])};
const bag=document.body.appendChild(document.createElement('button'));bag.textContent='کوله';bag.style.cssText='position:fixed;left:90px;top:12px';bag.hidden=true;bag.onclick=backpack;
const extras=()=>{st.open||=[];st.med||=0;st.arrows??=20;st.side||=[];chests.forEach((c,i)=>{c.visible=!st.open.includes(i);if(c.visible&&dist(P.x,P.z,c.position.x,c.position.z)<1.8){st.open.push(i);const[text,give]=[['۱۵ گلوله',()=>st.ammo+=15],['۸ تیر کمان',()=>st.arrows+=8],['۸۰ پول',()=>st.money+=80],['یک کیت درمان',()=>st.med++],['تیغه‌ی کمیاب، قدرت بیشتر',()=>st.dmg+=4],['صفحه‌ی زره، جان بیشتر',()=>st.max+=10]][rnd()*6|0];give();say('جعبه: '+text);tone(900,.3,'triangle',.2,1500)}});
givers.forEach((q,i)=>{q.mark.visible=!st.side.includes(i);q.mark.rotation.y+=.04});near=givers.findIndex(q=>dist(P.x,P.z,q.g.position.x,q.g.position.z)<3);
$('talk').hidden=near<0&&dist(P.x,P.z,seller.g.position.x,seller.g.position.z)>3.5;$('talk').textContent=near<0?'خرید':'صحبت';if(ride||nearCar()){$('talk').hidden=false;$('talk').textContent=ride?'پیاده شو':'سوار شو'}seller.g.lookAt(P.x,0,P.z);for(const q of[seller,...givers])q.g.visible=dist(P.x,P.z,q.g.position.x,q.g.position.z)<70;if(foes.length&&rnd()<.006)tone(60+rnd()*50,.8,'sawtooth',.12,32)};
let bcd=0;const waves=[],arrows=[];
const TALK=[[['سارا','کیان! این موجودها از آسمون می‌ریزن پایین.'],['کیان','دیدم. پشت سرم بمون.'],['سارا','تو بجنگ، من وسایل جور می‌کنم.']],[['سارا','هسته‌ی دوم زیر بازاره.'],['کیان','کمان رو هم برداشتم. بریم.'],['سارا','غول سنگی نگهبانشه. وقتی زمین لرزید بپر.']],[['سارا','مجروح‌ها توی بیمارستان گیر افتادن.'],['کیان','می‌رم دنبالشون.'],['سارا','ملکه‌ی مه بچه‌هاش رو صدا می‌زنه، مراقب باش.']],[['کیان','سیگنال اصلی از برج‌هاست.'],['سارا','شکارچی خیلی سریعه. جاخالی بده.'],['کیان','این بار خودش شکار می‌شه.']],[['سارا','اگه برنگشتی چی؟'],['کیان','برمی‌گردم. یه شهر منتظره.'],['سارا','پس برو و دروازه رو ببند.']]];
const OUT=[['لباس نگهبان',0xffffff],['لباس شب',0x4a5878],['لباس طلایی',0xffd27a]];
const tint=i=>hero.g.traverse(o=>{if(o.isSkinnedMesh)o.material.color.set(OUT[i][1])});
const bow=new T.Group();mesh(new T.TorusGeometry(.45,.018,8,32,2.83),wood,bow).rotation.z=-1.41;mesh(new T.CylinderGeometry(.004,.004,.89,4),steel,bow,.07,0,0);stick(hero,'LeftHand',bow,0,.08,0);bow.visible=false;
const rock=M(0x6d6459,{flatShading:true,roughness:1}),wingM=M(0x220a30,{side:2,emissive:0x441166});
const dress=(f,k)=>{f.boss=k;f.sp=5;const mm=skin.clone();mm.color.set([0x333333,0x6b6258,0x9fc8ff,0x5a0a12,0x6a4a10][k]);mm.emissive.set([0x661800,0x111111,0x224488,0x440000,0x442200][k]);f.g.traverse(o=>{if(o.material==skin)o.material=mm});
const add=(b,geo,m,x=0,y=0,z=0)=>{const o=stick(f,b,new T.Mesh(geo,m),x*2.4,y*2.4,z*2.4);o.scale.multiplyScalar(2.4);return o};
if(k==0)for(let i=0;i<8;i++)add('Head',new T.ConeGeometry(.03,.28,8),horn,Math.cos(i*.785)*.13,.24,Math.sin(i*.785)*.13);
if(k==1)for(const n of['Spine1','Spine2','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftUpLeg','RightUpLeg'])add(n,new T.IcosahedronGeometry(.15),rock);
if(k==2)for(let i=0;i<10;i++)add('Hips',tube,horn).rotation.set(0,i*.628,-1.1);
if(k==3)for(const n of['LeftForeArm','RightForeArm'])add(n,new T.ConeGeometry(.045,1,4),steel,0,.4,0);
if(k==4){const w=new T.Shape();w.moveTo(0,0);w.quadraticCurveTo(.5,1,1.4,.8);w.quadraticCurveTo(.9,.45,1.2,0);w.quadraticCurveTo(.5,.2,0,-.3);for(const d of[-1,1]){const o=add('Spine2',new T.ShapeGeometry(w),wingM,d*.08,0,-.12);o.scale.x*=d;o.rotation.y=d*.35}add('Head',new T.TorusGeometry(.2,.02,8,40),eye,0,.42,0).rotation.x=1.57}};
const special=(f,d)=>{f.sp=6;const k=f.boss,q=f.g.position;
if(k==1||k==4){const m=new T.Mesh(new T.TorusGeometry(1,.1,8,64),new T.MeshBasicMaterial({color:0xff7722}));m.rotation.x=1.57;m.position.set(q.x,q.y+.3,q.z);S.add(m);waves.push({m,r:1,hit:0});say('موج ضربه! بپر')}
if(k==2||k==4)for(const x of[-3,3]){const j=jelly();j.hp=70;j.g.position.set(q.x+x,2,q.z);foes.push(j)}
if((k==0||k==3)&&d>4){const from=V(q.x,1,q.z),u=(d-2.5)/d;q.x+=(P.x-q.x)*u;q.z+=(P.z-q.z)*u;zap(from,V(q.x,1,q.z),0xff3300)}tone(70,1,'sawtooth',.4,30)};
const flying=dt=>{bcd-=dt;if(K.KeyF&&bcd<=0&&ch()>=1&&st.arrows>0){let f,d=45;for(const o of foes){const e=dist(P.x,P.z,o.g.position.x,o.g.position.z);if(e<d){d=e;f=o}}
if(f){bcd=.9;st.arrows--;hero.g.rotation.y=Math.atan2(f.g.position.x-P.x,f.g.position.z-P.z);const m=new T.Group();mesh(new T.CylinderGeometry(.015,.015,.8,6),wood,m).rotation.x=1.57;mesh(new T.ConeGeometry(.04,.12,8),steel,m,0,0,.45).rotation.x=1.57;m.position.set(P.x,P.y+1.4,P.z);S.add(m);arrows.push({m,f});tone(300,.15,'triangle',.3,90)}}
bow.visible=bcd>.2;
for(const a of[...arrows]){const q=a.f.g.position,t=V(q.x,a.f.fly?q.y:q.y+1.2*a.f.sc,q.z),l=a.m.position.distanceTo(t),gone=!foes.includes(a.f);a.m.lookAt(t);if(l<.9||gone){if(!gone){a.f.hp-=90;spark.emit(t.x,t.y,t.z,0xaa22ff,30,4)}S.remove(a.m);arrows.splice(arrows.indexOf(a),1)}else a.m.translateZ(Math.min(l,40*dt))}
for(const w of[...waves]){w.r+=dt*11;w.m.scale.set(w.r,w.r,1);if(!w.hit&&P.y<w.m.position.y+.1&&Math.abs(dist(P.x,P.z,w.m.position.x,w.m.position.z)-w.r)<.8){w.hit=1;st.hp-=18;hiss(.3,400,.8)}if(w.r>13){S.remove(w.m);waves.splice(waves.indexOf(w),1)}}};
let climb=0,mud=0;
const roofAt=(x,z)=>{for(const q of around(x,z))for(const p of loaded[q]?.userData.p||[])if(pin(x,z,p))return p.h;return 0};
const free=(x,z)=>roofAt(x,z)<=P.y+.45&&!(rings.length&&!rings.some(r=>pin(x,z,r)));
const mini=document.body.appendChild(document.createElement('canvas'));mini.id='mini';mini.width=mini.height=120;mini.style.cssText='position:fixed;left:12px;top:60px;border-radius:50%;background:#0009;pointer-events:none';mini.hidden=true;const pen=mini.getContext('2d');
const radar=()=>{const c=Math.cos(yaw),s=Math.sin(yaw),pt=(x,z)=>{const dx=(x-P.x)*.4,dz=(z-P.z)*.4;return[60+dx*c-dz*s,60+dx*s+dz*c]},dot=(o,color,r=3,keep)=>{let[a,b]=pt(o.x,o.z);const d=Math.hypot(a-60,b-60);if(d>54){if(!keep)return;a=60+(a-60)*54/d;b=60+(b-60)*54/d}pen.fillStyle=color;pen.beginPath();pen.arc(a,b,r,0,7);pen.fill()};
pen.clearRect(0,0,120,120);pen.strokeStyle='#999';pen.lineWidth=2;pen.beginPath();for(const k of around(P.x,P.z))for(const q of grid[k]?.r||[]){pen.moveTo(...pt(q[0],q[1]));pen.lineTo(...pt(q[2],q[3]))}pen.stroke();
for(const f of foes)dot(f.g.position,'#f44');for(const o of chests)o.visible&&dot(o.position,'#fa3',2);givers.forEach((q,i)=>st.side?.includes(i)||dot(q.g.position,'#4f9'));dot(seller.g.position,'#3cf');const t=st.stage==1?WP:goal;t&&dot(t,'#ff0',5,1);dot(P,'#fff',4)};
const rp=new Float32Array(3000);for(let i=0;i<500;i++){const x=rnd()*30-15,y=rnd()*14,z=rnd()*30-15;rp.set([x,y,z,x,y-.5,z],i*6)}
const drops=new T.BufferGeometry();drops.setAttribute('position',new T.BufferAttribute(rp,3));const rain=new T.LineSegments(drops,new T.LineBasicMaterial({color:0x9fb6d8,transparent:true,opacity:.45}));rain.frustumCulled=false;rain.visible=false;S.add(rain);
const brown=new T.Color(0x5a3c24),suit=[];hero.g.traverse(o=>{o.isSkinnedMesh&&suit.push(o.material)});
const weather=(dt,rolling)=>{const wet=ch()%2==1&&ch()<5;rain.visible=wet;if(wet){for(let i=0;i<500;i++){let y=rp[i*6+1]-22*dt;if(y<0)y+=14;rp[i*6+1]=y;rp[i*6+4]=y-.5}drops.attributes.position.needsUpdate=true;rain.position.set(P.x,P.y,P.z);if(rnd()<dt*3)hiss(.7,1400,.05);if(rnd()<dt*.05)tone(48,2.5,'sawtooth',.25,24)}
mud=Math.max(0,Math.min(.65,mud+(rolling?dt*(wet?.8:.3):-dt*(wet?.05:.01))));for(const m of suit){m.color.set(OUT[st.fit||0][1]).lerp(brown,mud);m.roughness=wet?.3:.85}};
let ride=null,spd=0,fin=0,rev=0;
const MOOD=[[0xc99484,0xffc890,3,0xffffff],[0x8a7f96,0xd8c8ff,2.2,0x9a96c8],[0x9fb0b8,0xdfefff,1.8,0xb8ccd0],[0x5a4a6a,0xff9a70,2,0x8a6aa0],[0x3a2440,0xff5a40,2.4,0x8a3a50]];
const mood=i=>{const[fog,light,power,tone_]=MOOD[i]||MOOD[0];S.fog.color.set(fog);sun.color.set(light);sun.intensity=power;sky.material.uniforms.k.value.set(tone_)};
const paint=(color,glow)=>{const m=skin.clone();m.color.set(color);m.emissive.set(glow);return m},spitM=paint(0x1c5c2a,0x0c3a12),boomM=paint(0x7a1c0a,0x661100);
const kind=f=>{const r=rnd();if(r>.32)return;const m=r<.18?spitM:boomM;if(r<.18)f.range=9;else f.boom=1;f.g.traverse(o=>{if(o.material==skin)o.material=m})};
const glass=M(0x0b1622,{metalness:.9,roughness:.05}),tyre=M(0x111111),lamp=M(0xfff2b0,{emissive:0xffdd88,emissiveIntensity:3});
const shape=(pts,depth,bevel)=>{const q=new T.Shape();q.moveTo(...pts[0]);for(const p of pts.slice(1))p.length>2?q.quadraticCurveTo(...p):q.lineTo(...p);const g=new T.ExtrudeGeometry(q,{depth,bevelEnabled:!!bevel,bevelThickness:bevel,bevelSize:bevel,bevelSegments:4,curveSegments:16});g.translate(0,0,-depth/2);g.rotateY(-Math.PI/2);return g};
const cars=[0x9b1c1c,0x1c4f9b,0xd8d8d8,0x222226,0xd99a12,0x1f7a4a].map((color,i)=>{const r=20+i*45,p=road(A.x+Math.cos(i*1.05+.5)*r,A.z+Math.sin(i*1.05+.5)*r),g=new T.Group();
mesh(shape([[-2.1,.45],[2.1,.45],[2.3,.9,1.9,1],[.9,1.1],[.4,1.65,-.3,1.65],[-1.2,1.65,-1.6,1.15],[-2.3,1.05,-2.1,.45]],1.6,.12),M(color,{metalness:.7,roughness:.22}),g);
mesh(shape([[-1.45,1.15],[.8,1.15],[.35,1.58,-.3,1.58],[-1.1,1.58,-1.45,1.15]],1.88,0),glass,g);
for(const x of[-.92,.92])for(const z of[-1.35,1.35]){mesh(new T.TorusGeometry(.3,.14,12,24),tyre,g,x,.45,z).rotation.y=1.57;mesh(new T.CylinderGeometry(.18,.18,.2,16),steel,g,x,.45,z).rotation.z=1.57}
for(const x of[-.55,.55])mesh(new T.SphereGeometry(.11,12,8),lamp,g,x,.82,2.22);g.position.set(p.x+2,0,p.z-2);S.add(g);return g});
const nearCar=()=>cars.find(c=>dist(P.x,P.z,c.position.x,c.position.z)<3.5);
const enter=c=>{ride=c;spd=0;climb=0;P.y=0;hero.g.visible=false;tone(70,.6,'sawtooth',.2,140)};
const leave=()=>{if(!ride)return;const h=ride.rotation.y;for(const d of[1,-1]){const x=ride.position.x+Math.cos(h)*2.2*d,z=ride.position.z-Math.sin(h)*2.2*d;if(free(x,z)){P.x=x;P.z=z;break}}ride=null;spd=0;hero.g.visible=true};
const drive=(dt,ix,iy)=>{if(!ride)return;spd=Math.max(-6,Math.min(19,(spd+iy*14*dt)*(1-dt*.6)));const h=ride.rotation.y-ix*dt*1.9*Math.sign(spd)*Math.min(1,Math.abs(spd)/5),q=ride.position,d=Math.sign(spd)*2.2,x=q.x+Math.sin(h)*spd*dt,z=q.z+Math.cos(h)*spd*dt;ride.rotation.y=h;
if(free(x+Math.sin(h)*d,z+Math.cos(h)*d)){q.x=x;q.z=z}else{if(Math.abs(spd)>6)hiss(.4,900,.8);spd*=-.3}P.copy(q);yaw=h+Math.PI;
for(const f of foes){f.hitT-=dt;if(Math.abs(spd)>5&&!(f.hitT>0)&&dist(q.x,q.z,f.g.position.x,f.g.position.z)<2.6){f.hitT=1;f.hp-=Math.abs(spd)*7;spd*=.75;hiss(.3,500,.9);spark.emit(f.g.position.x,f.g.position.y+1,f.g.position.z,0xaa22ff,40,6)}}
if((rev-=dt)<0){rev=.09;tone(45+Math.abs(spd)*7,.12,'sawtooth',.05)}};
const CREDITS=['دروازه‌ها بسته شدند','آسمان نیلگون بعد از پنج شب آرام شد','مردم به خانه برگشتند','کیان و سارا شهر را از نو می‌سازند','ممنون که بازی کردی','پایان'];
const clock=new T.Clock();
R.setAnimationLoop(()=>{const raw=clock.getDelta(),dt=paused?0:Math.min(raw,.05),now=clock.elapsedTime;
frames++;ft+=raw;if(ft>2){const f=frames/ft;if(f<30&&pr>.7)pr-=.2;else if(f>55&&pr<maxPR)pr=Math.min(maxPR,pr+.1);if(f<26)bloom=false;if(f<21)sun.castShadow=false;R.setPixelRatio(pr);fx.setPixelRatio(pr);frames=ft=0}
dust.rotation.z+=dt*1.5;glow.opacity=.5+.2*Math.sin(now*4);gem.rotation.y+=dt*2;
const ry=hero.g.rotation.y,right=V(Math.cos(ry),0,-Math.sin(ry)),up=V(0,1,0);
mod.forEach((q,b)=>b.quaternion.copy(q));mod.clear();
for(const a of[hero,seller,...crowd,...givers,...foes])a.mx.update(dt);
if(flee>0){flee-=dt;crowd.forEach((c,i)=>{c.g.visible=flee>0;c.play('run');c.g.rotation.y=(i-2.5)*.35;c.g.position.x+=Math.sin(c.g.rotation.y)*dt*3.4;c.g.position.z+=Math.cos(c.g.rotation.y)*dt*3.4})}else crowd.forEach(c=>c.g.visible=false);
sword.visible=!!st&&st.stage>0;phone.visible=false;
if(!slot){stream(A.x,A.z);sword.visible=false;C.position.set(A.x+Math.sin(now*.08)*7,5,A.z+Math.cos(now*.08)*7);C.lookAt(portal.position.x,6,portal.position.z)}
else if(!st.stage){stream(A.x,A.z);sword.visible=false;t+=dt;let i=0,s=t;while(i<shots.length&&s>shots[i][0])s-=shots[i++][0];
if(i==shots.length)begin();else{const[d,text,a,b,l,f]=shots[i],k=s/d,e=k*k*(3-2*k),inside=a[1]>100;if(i!=shot){shot=i;f?.();if(i==6)flee=12}
$('sub').textContent=text+' (لمس: رد کردن)';R.toneMappingExposure=inside&&i>1?.45:1;screen.emissiveIntensity=i<2?1.5:0;
if(i<2){sg.fillStyle='#10243a';sg.fillRect(0,0,128,128);sg.fillStyle='#3f6';sg.fillRect(58+Math.sin(now*3)*30,90,10,14);sg.fillStyle='#f44';for(let n=0;n<5;n++)sg.fillRect((n*29+now*20)%128,(n*37+now*35)%80,9,9);sg.fillStyle='#fe5';sg.fillRect(62+Math.sin(now*3)*30,(90-now*160%90),2,8);mon.needsUpdate=true}
C.position.set(A.x+a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e,A.z+a[2]+(b[2]-a[2])*e);C.lookAt(A.x+l[0],l[1],A.z+l[2]);
if(inside){P.set(A.x,199.55,A.z+.2);hero.g.rotation.y=Math.PI;const X=V(-1,0,0);hero.g.updateMatrixWorld(true);for(const n of['Left','Right']){spin(hero.bones[n+'UpLeg'],X,-1.5);spin(hero.bones[n+'Leg'],X,1.5);spin(hero.bones[n+'Arm'],X,i==3&&n=='Right'?-.9:-.5);spin(hero.bones[n+'ForeArm'],X,i>1?-.9:-1+Math.sin(now*18+(n=='Left'?3:0))*.08)}spin(hero.bones.Head,V(0,1,0),i==4?Math.sin(s*1.5)*.9:0);phone.visible=i==3}
else{P.copy(A);hero.g.rotation.y=Math.PI;portal.scale.setScalar(i==5?Math.max(.05,e):1)}}}
else if(fin>0){fin-=raw;const w=now*.12;C.position.set(P.x+Math.sin(w)*40,45+(24-fin),P.z+Math.cos(w)*40);C.lookAt(P.x,4,P.z);portal.scale.setScalar(Math.max(.01,(fin-16)/8));card.textContent=CREDITS[Math.max(0,Math.min(5,(24-fin)/4|0))];if(fin<=0){paused=false;card.textContent='';document.body.className=''}}
else if(cine>0){cine-=raw;const L=TALK[ch()],[who,text]=L[Math.max(0,Math.min(L.length-1,(L.length*4-cine)/4|0))],me=who=='کیان',a=me?hero:seller,o=me?seller:hero,p=a.g.position,w=o.g.position;
$('sub').textContent=who+': «'+text+'»';const x=w.x-p.x,z=w.z-p.z,l=Math.hypot(x,z)||1;C.position.set(p.x+x/l*1.5-z/l*.6,1.75,p.z+z/l*1.5+x/l*.6);C.lookAt(p.x,1.6,p.z);
a.g.updateMatrixWorld(true);spin(a.bones.RightForeArm,V(Math.cos(a.g.rotation.y),0,-Math.sin(a.g.rotation.y)),-.9+Math.sin(now*5)*.3);
if(cine<=0){paused=false;document.body.className='';$('sub').textContent='';seller.g.position.set(SH.x+3,0,SH.z)}}
else if(!paused){portal.scale.setScalar(1);since+=dt;
let ix=jx+(K.KeyD||0)-(K.KeyA||0),iy=jy+(K.KeyW||0)-(K.KeyS||0),len=Math.hypot(ix,iy);if(len>1){ix/=len;iy/=len;len=1}
const run=K.ShiftLeft&&stam>0&&len>.1;blur.uniforms.damp.value=run?.6:0;stam=Math.max(0,Math.min(100,stam+(run?-16:14)*dt));
if(K.KeyK&&dodge<=0&&stam>25){dodge=.65;stam-=25;hiss(.25,700,.3)}dodge-=dt;const rolling=dodge>.25,c=Math.cos(yaw),s=Math.sin(yaw);
let mx=c*ix-s*iy,mz=-s*ix-c*iy;if(len>.1){const want=Math.atan2(mx,mz);let d=want-ry;d=Math.atan2(Math.sin(d),Math.cos(d));hero.g.rotation.y+=d*Math.min(1,dt*14)}
if(rolling){mx=Math.sin(ry);mz=Math.cos(ry)}const sp=(rolling?10:run?7.5:len<.6?2:4.2)*dt;
if(!climb&&!ride&&free(P.x+mx*sp,P.z))P.x+=mx*sp;if(!climb&&!ride&&free(P.x,P.z+mz*sp))P.z+=mz*sp;drive(dt,ix,iy);
const ground=roofAt(P.x,P.z);if(climb){P.y+=4.5*dt;if(P.y>=climb){P.x+=Math.sin(ry)*1.3;P.z+=Math.cos(ry)*1.3;P.y=climb;climb=0;vy=0}}else{if(K.Space&&!ride&&P.y<=ground+.02){const h=roofAt(P.x+Math.sin(ry)*1.2,P.z+Math.cos(ry)*1.2);if(h>ground+.45&&h-ground<=7){climb=h;hiss(.4,300,.4)}else{vy=6;hiss(.15,500,.3)}}vy-=16*dt;P.y+=vy*dt;if(P.y<=ground){P.y=ground;vy=0}}
hero.play(len<.1?'idle':run||len>.6?'run':'walk');if(len>.1&&!vy&&!climb&&!ride&&(step-=dt)<0){step=run?.28:.42;run&&spark.emit(P.x,.1,P.z,0x8d857a,10,1.5);hiss(.09,450,.25)}
if(K.KeyJ&&!ride&&atk<=0&&st.stage>1){combo=since<.9?(combo+1)%3:0;atk=combo==2?.65:.42;hitDone=false;since=0;hiss(.22,2500,.35)}atk-=dt;
hero.g.updateMatrixWorld(true);const full=combo==2?.65:.42,k=1-atk/full;
if(atk>0){if(combo==0){spin(hero.bones.RightArm,right,-2.9+k*2.6)}else{spin(hero.bones.RightArm,right,-1.45);spin(hero.bones.RightArm,up,combo==1?1.6-k*3.2:0);spin(hero.bones.Spine1,up,combo==1?.6-k*1.2:0);if(combo==2)hero.g.children[0].rotation.y=Math.PI+k*6.283}}
if(combo!=2||atk<=0)hero.g.children[0].rotation.y=soldier?Math.PI:0;hero.g.rotation.x=rolling?.6:0;if(climb){spin(hero.bones.RightArm,right,-2.7+Math.sin(now*12)*.4);spin(hero.bones.LeftArm,right,-2.7-Math.sin(now*12)*.4)}radar();weather(dt,rolling);
stream(P.x,P.z);
gcd-=dt;if(K.KeyL&&gcd<=0&&st.ammo>0&&st.stage>1){gcd=ch()>=2?.11:.3;st.ammo--;hiss(.14,2800,.8);tone(150,.12,'square',.25,45);let f,d=35;for(const o of foes){const e=dist(P.x,P.z,o.g.position.x,o.g.position.z);if(e<d){d=e;f=o}}
if(f){const q=f.g.position;hero.g.rotation.y=Math.atan2(q.x-P.x,q.z-P.z);f.hp-=(ch()>=2?24:35)+(st.gun||0);const line=new T.Line(new T.BufferGeometry().setFromPoints([V(P.x,P.y+1.4,P.z),V(q.x,q.y+1.3,q.z)]),new T.LineBasicMaterial({color:0xffee88}));S.add(line);setTimeout(()=>{S.remove(line);line.geometry.dispose()},70)}}
if(K.KeyQ&&!qd&&st.stage>1){st.w=((st.w||0)+1)%(1+(ch()>=1)+(ch()>=3));setWeapon(st.w);say('سلاح: '+WPN[st.w][0])}qd=K.KeyQ;
if(st.stage==1){sword.position.set(WP.x,1.2,WP.z);sword.rotation.y+=dt*2;if(dist(P.x,P.z,WP.x,WP.z)<2){st.stage=2;stick(hero,'RightHand',sword,0,.08,0);sword.rotation.set(1.57,0,0);foes.forEach(f=>f.hp=90);tone(400,.6,'triangle',.3,900);save()}}
beacon.visible=st.stage==1;
for(const f of[...foes]){const q=f.g.position,d=dist(P.x,P.z,q.x,q.z),sc=f.sc;if(f.boom&&d<2.2){foes.splice(foes.indexOf(f),1);S.remove(f.g);if(!rolling)st.hp-=22*(ride?.35:1);spark.emit(q.x,q.y+1,q.z,0xff5500,90,9);hiss(.8,300,.9);tone(60,.6,'square',.4,20);continue}f.g.lookAt(P.x,f.g.position.y,P.z);
if(f.fly)q.y=roofAt(q.x,q.z)+2+Math.sin(now*2)*.3;else q.y+=(roofAt(q.x,q.z)-q.y)*Math.min(1,dt*6);if(d>(f.fly?4.5:f.range?8:1.5*sc)){const v=(sc<1?6.2:sc>1?3.8:4.6)*dt/d;q.x+=(P.x-q.x)*v;q.z+=(P.z-q.z)*v;f.play('run')}else f.play('idle');
f.t.forEach((o,i)=>o.rotation.z=.35*Math.sin(now*5+i*2));if(f.boss>=0&&(f.sp-=dt)<0)special(f,d);f.cool-=dt;f.swing-=dt;
if(d<(f.fly?7:f.range||2.2*sc)&&f.cool<=0){f.cool=1.5;f.swing=.5;tone(130,.35,'sawtooth',.25,50)}
if(f.swing>0){f.g.updateMatrixWorld(true);spin(f.bones.RightArm,V(Math.cos(f.g.rotation.y),0,-Math.sin(f.g.rotation.y)),-2.8+(.5-f.swing)*5);
if(f.swing<.25&&!f.landed){f.landed=1;if(d<(f.fly?8:f.range?10:2.4*sc)&&!rolling&&(f.fly||Math.abs(P.y-f.g.position.y)<1.3)){st.hp-=(sc>1?22:10)*(ch()>=4?.55:1)*[.5,1,1.6][st.df??1]*(ride?.35:1);(f.fly||f.range)&&zap(V(q.x,q.y+1.6,q.z),V(P.x,P.y+1.2,P.z),f.range?0x44ff66:0xcc66ff);spark.emit(P.x,1.2,P.z,0x900000,20,3);hiss(.2,1200,.5);const w=stick(hero,'Spine2',new T.Mesh(new T.SphereGeometry(.035),M(0x5c0000,{roughness:.1})),rnd()*.24-.12,rnd()*.3-.15,rnd()<.5?.13:-.13);wounds.push(w)}}}else f.landed=0;
const hitAt=atk>0&&k>.4&&!hitDone;if(hitAt&&d<WPN[st.w||0][2]+sc+(f.fly?2.5:0)){f.hp-=st.dmg*WPN[st.w||0][1]*(combo==2?2:1);spark.emit(q.x,q.y+1.3,q.z,0xaa22ff,35,5);q.x-=(P.x-q.x)/d*.8;q.z-=(P.z-q.z)/d*.8;tone(180,.18,'square',.25,40)}
if(f.hp<=0){S.remove(f.g);foes.splice(foes.indexOf(f),1);st.kills++;st.arrows=(st.arrows||0)+1;if(st.sk>0&&!--st.sk)reward(st.sq);if(MS[st.m]?.[0]=='kill'||MS[st.m]?.[0]=='boss'&&sc>2)st.c++;st.money+=sc>1?300:50;st.ammo+=ch()>=2?8:3;next=5;tone(200,1,'sawtooth',.3,30);save()}}
if(atk>0&&k>.4)hitDone=true;
if(st.stage>1)chapter(dt);
if(st.hp<=0){waves.forEach(w=>S.remove(w.m));waves.length=0;say('کیان از پا افتاد… دوباره بلند شو.');climb=0;leave();st.hp=st.max;heal();P.copy(A);foes.forEach(f=>S.remove(f.g));foes=[];next=4;if(st.stage==1)st.stage=1,begin()}
music(dt,foes.some(f=>f.sc>2)?2:foes.some(f=>dist(P.x,P.z,f.g.position.x,f.g.position.z)<25)?1:0);
if((auto+=dt)>3){auto=0;save()}
extras();flying(dt);
$('hp').style.width=Math.max(0,st.hp/st.max*100)+'%';$('sp').style.width=stam+'%';
$('goal').textContent=(st.stage==1?`فرار کن و شمشیر را در ستون نور پیدا کن (${Math.round(dist(P.x,P.z,WP.x,WP.z))} متر)`:objective())+` | پول: ${st.money} | تیر: ${st.ammo} | کمان: ${st.arrows??20}`;
let cd=ride?8:5;for(let u=.8;u<=cd+.4;u+=.4)if(roofAt(P.x+s*u,P.z+c*u)>P.y+2.4){cd=Math.max(1,u-.5);break}C.position.lerp(V(P.x+s*cd,2.9+P.y,P.z+c*cd),Math.min(1,dt*12));C.lookAt(P.x,1.5+P.y,P.z)}
const F=slot&&st.stage?P:A;sea.position.set(F.x,-.6,F.z);sky.position.copy(C.position);sky.material.uniforms.t.value=now;spark.update(dt);rnd()<.35&&spark.emit(F.x+rnd()*30-15,.2,F.z+rnd()*30-15,0xff7722,1,.8,0);sun.position.set(F.x+40,24,F.z+25);sun.target.position.set(F.x,0,F.z);bloom?fx.render():R.render(S,C)});
globalThis.G={t:()=>{enter(cars[0]);drive(.05,1,1);leave();pauseMenu();backpack();close();quest(0);quest(1);quest(3);shop();close()},play,K,set:o=>Object.assign(st,o),kill:()=>foes.forEach(f=>f.hp=0)};
})();
