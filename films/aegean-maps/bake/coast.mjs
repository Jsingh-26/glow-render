// writes Natural Earth 10m land rings (lon,lat) to JSON for bake.py. No borders are used anywhere.
import {createRequire} from 'module'; import fs from 'fs'; const R=createRequire(process.argv[2]+'/x.js');
const {feature}=R('topojson-client'); const t=JSON.parse(fs.readFileSync(process.argv[2]+'/node_modules/world-atlas/land-10m.json'));
const f=feature(t,t.objects.land); const polys=[]; for(const g of (f.features||[f])){const c=g.geometry; const P=c.type==='Polygon'?[c.coordinates]:c.coordinates; for(const p of P)polys.push(p.map(r=>r.map(q=>[+q[0].toFixed(4),+q[1].toFixed(4)])));}
fs.writeFileSync(process.argv[3],JSON.stringify(polys)); console.log(polys.length);
