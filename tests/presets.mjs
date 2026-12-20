import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
try {
const {initial,fresh,schema}=await server.ssrLoadModule('/src/project.ts')
mkdirSync('presets',{recursive:true})
for(const [title,id,color,color2,bassGain,midGain,trebleGain] of [
 ['Catedral azul','prism-cathedral','#2359ff','#53fff0',1.2,.75,1.25],
 ['Flor de cobre','opal-bloom','#eb2974','#ffa561',.65,1.2,.85],
 ['Forja orbital','orbital-foundry','#653bff','#ff4bb7',1.3,.65,1.15],
 ['Circuito polar','crystal-circuit','#0848bd','#41c6af',.75,1.4,.5]
]){
const p=schema.parse({...initial(),title,layers:[{...fresh(id),color,color2,bassGain,midGain,trebleGain,brightness:id==='crystal-circuit'?.67:1}]})
writeFileSync('presets/'+id+'.json',JSON.stringify(p,null,2))
}
}finally{await server.close()}
