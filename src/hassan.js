import * as T from 'three';
import {mergeGeometries as merge} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import face from './face.json';
export function hassan(a,stick){const C=h=>new T.Color(h),skin=C(face.skin),shirt=C(0xf1ede0),shorts=C(0x1d2740),shoe=C(0x222222),v=new T.Vector3();
a.g.updateMatrixWorld(true);
a.g.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry=o.geometry.clone(),P=g.attributes.position,I=g.attributes.skinIndex,W=g.attributes.skinWeight,col=[];
for(let i=0;i<P.count;i++){let k=0;for(let j=1;j<4;j++)if(W.getComponent(i,j)>W.getComponent(i,k))k=j;const x=I.getComponent(i,k),b=o.skeleton.bones[x],n=b.name,inv=o.skeleton.boneInverses[x];
v.fromBufferAttribute(P,i).applyMatrix4(o.bindMatrix).applyMatrix4(inv);const len=b.children[0]?.position.length()||1;let c=skin;
if(/Head/.test(n)){v.set(0,0,0).applyMatrix4(inv.clone().invert()).applyMatrix4(o.bindMatrixInverse);P.setXYZ(i,v.x,v.y,v.z)}
else if(/Spine/.test(n)||(/Shoulder/.test(n)&&v.y<len*.45))c=shirt;else if(/Hips/.test(n)||(/UpLeg/.test(n)&&v.y<len*.72))c=shorts;else if(/Foot|Toe/.test(n))c=shoe;
col.push(c.r,c.g,c.b)}
g.setAttribute('color',new T.Float32BufferAttribute(col,3));o.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.7})});
const head=new T.Group(),G=new T.SphereGeometry(1,96,80),p=G.attributes.position,uv=G.attributes.uv,q=(x,w)=>Math.exp(-((x/w)**2));
for(let i=0;i<p.count;i++){const nx=p.getX(i),ny=p.getY(i),nz=p.getZ(i),x=nx*.075*(ny<0?1-.28*ny*ny:1),y=ny*(ny>0?.115:.138);let z=nz*.092;
if(nz>0)z+=.022*q(x,.012)*q(y+.04,.016)+.008*q(x,.009)*q(y+.012,.028)-.006*q(Math.abs(x)-.031,.014)*q(y,.011)+.004*q(y-.021,.01)+.004*q(x,.022)*q(y+.074,.008)+.008*q(x,.03)*q(y+.11,.018);
p.setXYZ(i,x,y,z);uv.setXY(i,(x*4650+360)/720,1-(520-y*4650)/1120)}
G.computeVertexNormals();const tx=new T.TextureLoader().load(face.img);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
const put=(geo,m)=>{const o=new T.Mesh(geo,m);o.castShadow=true;head.add(o);return o};
put(G,new T.MeshStandardMaterial({map:tx,roughness:.62}));
const sm=new T.MeshStandardMaterial({color:skin,roughness:.65});for(const s of[-1,1]){const e=put(new T.SphereGeometry(1,16,12),sm);e.scale.set(.011,.029,.018);e.position.set(s*.075,-.012,-.008)}
const hm=new T.MeshStandardMaterial({color:0x0e0b0a,roughness:.45}),cap=new T.SphereGeometry(1,48,32,0,6.284,0,1.95),c=cap.attributes.position,hair=[];
for(let i=0;i<c.count;i++){let x=c.getX(i)*.081,y=c.getY(i)*.092+.033,z=c.getZ(i)*.098-.008;if(z>.035&&y<.074)y=.074;if(y<-.005)y=-.005;c.setXYZ(i,x,y,z)}cap.computeVertexNormals();put(cap,hm);
for(let i=0;i<650;i++){const t=Math.random()*6.283,f=Math.random()*1.05,s=new T.Vector3(.08*Math.sin(f)*Math.cos(t),.033+.092*Math.cos(f),-.008+.094*Math.sin(f)*Math.sin(t));if(s.z>.04&&s.y<.075)continue;const up=s.y>.085?.032:.008,w=(Math.random()-.5)*.025;
hair.push(new T.TubeGeometry(new T.CatmullRomCurve3([s,s.clone().add(new T.Vector3(w,up,s.z>.02?.008:-.01)),s.clone().add(new T.Vector3(-w,up*.8,-.035))]),6,.0022,3))}
put(merge(hair),hm);stick(a,'Head',head,0,.08,.012)}
