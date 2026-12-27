const fs=require('fs');
const P=p=>[Math.round((p.lon-56.07)*992000)/10,Math.round((26.96-p.lat)*1106000)/10];
(async()=>{for(const box of['26.50,55.20,27.03,56.40','26.93,56.03,26.99,56.11'])for(const url of['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter'])try{
const res=await fetch(url,{method:'POST',headers:{'User-Agent':'portal-build'},signal:AbortSignal.timeout(290000),body:new URLSearchParams({data:`[out:json][timeout:240][maxsize:536870912];(way[highway](${box});way[building](${box});way[natural=coastline](${box});node[name](26.93,56.03,26.99,56.11););out geom;`})});
const n=[],r=[],b=[],seg=new Map,c=[];
for(const e of(await res.json()).elements){if(e.type=='node'){n.push([...P(e),e.tags.name]);continue}if(!e.geometry)continue;const p=e.geometry.map(P),t=e.tags;if(t.name&&t.highway&&Math.abs(p[0][0])<4000&&Math.abs(p[0][1])<4000)n.push([...p[0],t.name]);if(t.highway)r.push([/resid|living|unclass|service|tertiary|foot|path/.test(t.highway)?1:0,...p.flat()]);else if(t.building)b.push(p.flat());else seg.set(''+p[0],p)}
if(r.length<50)continue;
while(seg.size){const[k,w]=seg.entries().next().value;seg.delete(k);const ring=[...w];let n;while(n=seg.get(''+ring.at(-1))){seg.delete(''+ring.at(-1));for(const q of n.slice(1))ring.push(q)}if(ring.length>3&&''+ring[0]==''+ring.at(-1))c.push(ring)}
fs.writeFileSync('src/map.json',JSON.stringify({r,b,c,n}));return console.log('OSM roads',r.length,'buildings',b.length,'coasts',c.length)}catch(x){console.log(x.message)}
console.log('::warning::OSM unavailable')})();
