import {createServer} from 'vite'
import {chromium} from 'playwright'
const server=await createServer({server:{host:'127.0.0.1',port:5298}});await server.listen()
const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage();const errors=[]
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await page.goto(server.resolvedUrls.local[0])
const result=await page.evaluate(async()=>{
const {Gallery}=await import('/src/gallery/index.ts')
const g=new Gallery();await g.ready
const p={speed:1,intensity:1,scale:1,rotation:0,complexity:1,brightness:1,color:'#643fe5',color2:'#21dfc7',background:'#060518',cameraDistance:2.7,cameraYaw:0,cameraPitch:0,fogDensity:1,lightPower:1}
const a={low:.3,mid:.2,high:.2,beat:0,volume:.2}
const draw=x=>g.render('viaje-19',320,180,1,{...p,...x},a).toDataURL()
const baseline=draw({}),yaw=draw({cameraYaw:1}),fog=draw({fogDensity:4}),light=draw({lightPower:0})
g.dispose();return [baseline!==yaw,baseline!==fog,baseline!==light]
})
if(errors.length||result.includes(false))throw Error(JSON.stringify({errors,result}))
console.log('Camera, fog and light alter rendered pixels')
}finally{await browser.close();await server.close()}
