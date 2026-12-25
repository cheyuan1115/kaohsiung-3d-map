const fs=require('fs'),vm=require('vm'),c={};vm.createContext(c)
const fl=['streets.js','projects.js','zoning.js','huwei.js','jiufen.js','zhengzi.js','anping.js','barclay.js','east.js','west.js']
for(const f of fl)try{vm.runInContext(fs.readFileSync(f,'utf8'),c)}catch(e){console.log(f,e.message)}
const P=vm.runInContext('projects',c),h=JSON.parse(fs.readFileSync('../nd/proj.json','utf8'))
console.log(P.length,JSON.stringify(vm.runInContext('areaStart',c)),vm.runInContext('blockNames.length+","+zones.length',c))
const m=new Map(P.map(p=>[p[0],p]))
for(const p of h){if(m.has(p.name))console.log('DUP',p.name,JSON.stringify(m.get(p.name)).slice(0,500))
 for(const q of P)if(Math.hypot(q[4][0][1]-p.parts[0][1],q[4][0][2]-p.parts[0][2])<18)console.log('near',p.name,q[0])}
