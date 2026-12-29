import * as T from 'three';
const N=256,hash=(x,y)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y,p)=>{const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),w=g*g*(3-2*g),H=(a,b)=>hash(a%p,b%p);return(H(X,Y)*(1-u)+H(X+1,Y)*u)*(1-w)+(H(X,Y+1)*(1-u)+H(X+1,Y+1)*u)*w};
const fbm=(x,y)=>vn(x*8,y*8,8)*.5+vn(x*32,y*32,32)*.3+vn(x*128,y*128,128)*.2;
const height=f=>{const a=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++)a[y*N+x]=f(x/N,y/N);return(x,y)=>a[y*N+x]};
function tex(fn,srgb){const v=document.createElement('canvas');v.width=v.height=N;const g=v.getContext('2d'),d=g.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const c=fn(x,y);d.data.set([c[0],c[1],c[2],255],(y*N+x)*4)}g.putImageData(d,0,0);const t=new T.CanvasTexture(v);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
const normalOf=(h,k)=>tex((x,y)=>{const a=(h((x+N-1)%N,y)-h((x+1)%N,y))*k,b=(h(x,(y+1)%N)-h(x,(y+N-1)%N))*k,l=Math.hypot(a,b,1);return[127+127*a/l,127+127*b/l,127+127/l]});
const ph=height((x,y)=>x*4%1<.03||y*4%1<.03?0:.6+fbm(x,y)*.4);
export const pave={map:tex((x,y)=>{const v=55+ph(x,y)*90;return[v,v*.95,v*.88]},true),normal:normalOf(ph,3)};
export function looks({walls,roadM,facade}){const h=height(fbm),wet=(x,y)=>vn(x/N*4,y/N*4,4)<.4;
roadM.map=tex((x,y)=>{const v=(wet(x,y)?20:40)+h(x,y)*50;return[v,v,v*1.1]},true);roadM.normalMap=normalOf((x,y)=>wet(x,y)?0:h(x,y),3);roadM.roughnessMap=tex((x,y)=>{const r=wet(x,y)?12:205;return[r,r,r]});roadM.roughness=1;roadM.metalness=.15;
const d=facade.image.getContext('2d').getImageData(0,0,N,N).data,n=normalOf((x,y)=>d[(y*N+x)*4]/255,4);for(const w of walls){w.normalMap=n;w.vertexColors=true;w.roughness=.75}
walls[1].emissive.set(0xffffff);walls[1].emissiveIntensity=1.4;walls[1].emissiveMap=tex((x,y)=>x>82&&x<174&&y>72&&y<178&&!(x>124&&x<132)&&!(y>119&&y<127)?[255,185,95]:[0,0,0],true)}
export function makeSky(R,S){const m=new T.ShaderMaterial({side:1,depthWrite:false,fog:false,uniforms:{t:{value:0},k:{value:new T.Color(1,1,1)}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float t;uniform vec3 k;varying vec3 d;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 r=normalize(d);float y=max(r.y,0.),s=max(dot(r,normalize(vec3(40.,24.,25.))),0.);
vec3 c=mix(vec3(.85,.38,.22),vec3(.05,.08,.22),pow(y,.45))+vec3(7.,4.,1.8)*pow(s,900.)+vec3(.5,.22,.08)*pow(s,8.);
vec2 p=r.xz/(y+.15)*1.7+t*.01;float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.03;a*=.5;}
c=mix(c,vec3(.45,.24,.3),smoothstep(.45,.75,v)*smoothstep(0.,.2,r.y)*.85);gl_FragColor=vec4(c*k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});const sky=new T.Mesh(new T.SphereGeometry(500,32,16),m),e=new T.Scene();e.add(new T.Mesh(sky.geometry,m));
S.environment=new T.PMREMGenerator(R).fromScene(e,0,1,1000).texture;S.environmentIntensity=.8;S.add(sky);return sky}
export const brick=tex((x,y)=>{if(x>82&&x<174&&y>72&&y<178)return x%46<4?[200,190,170]:[30,45,60];const row=y>>4,o=x+(row%2)*16,m=o%32<2||y%16<2,v=m?170:110+hash(row,o>>5)*60;return m?[v,v,v]:[v,v*.55,v*.42]},true);
export const glass=tex((x,y)=>x%64<3||y%64<4?[25,35,45]:[60+y/6,105+y/6,135+y/5],true);
const soft=new T.MeshBasicMaterial({map:tex((x,y)=>[0,0,0]),transparent:true,depthWrite:false});
soft.alphaMap=tex((x,y)=>{const v=Math.max(0,1-Math.hypot(x-128,y-128)/128)*200;return[v,v,v]});
export const blob=()=>{const o=new T.Mesh(new T.PlaneGeometry(1.2,1.2),soft);o.rotation.x=-Math.PI/2;o.position.y=.07;o.userData.blob=1;return o};
export function particles(S){const M=500,p=new Float32Array(M*3).fill(-99),c=new Float32Array(M*3),v=[],col=new T.Color(),g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));
const o=new T.Points(g,new T.PointsMaterial({size:.08,vertexColors:true,transparent:true,depthWrite:false}));o.frustumCulled=false;S.add(o);let n=0;
return{emit(x,y,z,hex,k,s,grav=9){col.set(hex);while(k--){n=(n+1)%M;p.set([x,y,z],n*3);c.set([col.r,col.g,col.b],n*3);v[n]=[(Math.random()-.5)*s,Math.random()*s*.7,(Math.random()-.5)*s,grav?.8:3,grav]}},
update(dt){v.forEach((a,i)=>{if(a[3]<=0)return;a[3]-=dt;a[1]-=a[4]*dt;for(let j=0;j<3;j++)p[i*3+j]+=a[j]*dt;if(a[3]<=0)p[i*3+1]=-99});g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true}}}
