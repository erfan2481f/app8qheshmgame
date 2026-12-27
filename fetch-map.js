const fs=require('fs');let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647,N=15,G=64,P={},r=[],b=[],n=[],R=v=>Math.round(v*10)/10;
for(let i=-N;i<=N;i++){P[i]={};for(let j=-N;j<=N;j++){const m=i||j?9:0;P[i][j]=[i*G+(rnd()-.5)*2*m,j*G+(rnd()-.5)*2*m]}}
for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++){
if(i<N)r.push([j%5?1:0,...P[i][j],...P[i+1][j]].map(R));if(j<N)r.push([i%5?1:0,...P[i][j],...P[i][j+1]].map(R));
if(i==N||j==N||rnd()<.08)continue;const d=Math.hypot(i,j),A=P[i][j],B=P[i+1][j],C=P[i+1][j+1],D=P[i][j+1];
const q=(u,v)=>[0,1].map(k=>(A[k]*(1-u)+B[k]*u)*(1-v)+(D[k]*(1-u)+C[k]*u)*v);
for(const a of[.13,.53])for(const c of[.13,.53]){const e=a+.34,f=c+.34,tower=d<5&&rnd()<.6;
const uv=tower?[[a+.07,c],[e-.07,c],[e,c+.07],[e,f-.07],[e-.07,f],[a+.07,f],[a,f-.07],[a,c+.07]]:rnd()<.3?[[a,c],[e,c],[e,c+.17],[a+.17,c+.17],[a+.17,f],[a,f]]:[[a,c],[e,c],[e,f],[a,f]];
const h=3.2*(tower?6+(rnd()*14|0):1+(rnd()*(d<9?4:2)|0));b.push([...uv.flatMap(p=>q(...p)),h].map(R))}}
['مرکز خرید نیلگون','داروخانه مهر','نانوایی سپیده','کافه باران','بیمارستان امید','پلیس مرکزی','آتش‌نشانی','کتابفروشی آفتاب','ایستگاه مترو','هتل ساحل','بازار کهنه','اسلحه‌فروشی رستم'].forEach((name,k)=>n.push([...P[(k%4)-2][(k/4|0)-1],name]));
const c=[Array.from({length:72},(_,k)=>{const t=k/72*6.283,d=1400+rnd()*120;return[R(Math.cos(t)*d),R(Math.sin(t)*d)]})];
fs.writeFileSync('src/map.json',JSON.stringify({r,b,c,n,gen:1}));console.log('city',r.length,b.length);
