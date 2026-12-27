const fs=require('fs');
const q=a=>`(way(${a})[building];way(${a})[highway];);out geom;`;
(async()=>{for(const s of ['node[place][name~"درگهان|Dargahan"](26.5,55.1,27.1,56.5)->.c;'+q('around.c:700'),q('around:700,26.968,56.077')])try{
const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',headers:{'User-Agent':'qeshm-portal-build'},body:new URLSearchParams({data:'[out:json][timeout:60];'+s}),signal:AbortSignal.timeout(90000)});
const e=(await r.json()).elements.filter(e=>e.geometry);if(e.length<20)continue;
const all=e.flatMap(e=>e.geometry),a=all.reduce((s,p)=>s+p.lat,0)/all.length,o=all.reduce((s,p)=>s+p.lon,0)/all.length;
const f=w=>w.geometry.map(p=>[+((p.lon-o)*111320*Math.cos(a*Math.PI/180)).toFixed(1),+((a-p.lat)*110540).toFixed(1)]);
const m={b:e.filter(w=>w.tags.building).map(f),r:e.filter(w=>w.tags.highway).map(f)};if(!m.r.length)continue;
fs.writeFileSync('src/map.json',JSON.stringify(m));return console.log('OSM map',m.b.length,m.r.length)}catch(x){console.log(x.message)}
console.log('::warning::OSM unavailable, using placeholder town')})();
