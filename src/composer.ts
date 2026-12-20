import {Gallery,effects} from './gallery'
import type {Sound,Features} from './sound'
import {Media} from './media'
import type {Layer,Project} from './project'
import type {Milk} from './milk'
export class Composer{
 gallery=new Gallery()
 media=new Media()
 milk?:Milk
 scratch=document.createElement('canvas')
 async initMilk(){if(!this.milk)this.milk=new (await import('./milk')).Milk()}
 dispose(){this.gallery.dispose();this.media.dispose();this.milk?.dispose()}
 draw(canvas:HTMLCanvasElement,t:number,p:Project,s:Sound){
 const a=s.frame(t)
 const w=canvas.width,h=canvas.height,c=canvas.getContext('2d')!
 c.fillStyle='#000';c.fillRect(0,0,w,h)
 const first=p.layers.findIndex(l=>l.kind==='FX')
 const cues=p.marks.filter(m=>m.id&&m.t<=t)
 const cue=cues.at(-1)
 const keys=p.marks.filter(m=>m.value!=null)
 const left=keys.filter(m=>m.t<=t).at(-1),right=keys.find(m=>m.t>t)
 p.layers.forEach((l,i)=>{
 if(l.hidden)return
 if(i!==first){this.layer(c,l,t,a);return}
 const v=left&&right?left.value!+(right.value!-left.value!)*(t-left.t)/(right.t-left.t):left?.value??right?.value??l.intensity
 const auto=Math.floor(t*(s.bpm||120)/960)
 const id=p.auto?effects[(auto*7+Math.max(0,effects.findIndex(e=>e.id===l.id)))%effects.length].id:cue?.id||l.id
 const k=cue&&!p.auto&&cue.transition!=='Corte'?Math.min(1,(t-cue.t)*1.6):1
 c.save()
 if(k<1&&cue){
 this.layer(c,{...l,id:cues.at(-2)?.id||l.id,intensity:v},t,a)
 if(cue.transition==='Zoom') {c.translate(w/2,h/2);c.scale(2-k,2-k);c.translate(-w/2,-h/2)}
 if(cue.transition==='Deslizar')c.translate((1-k)*w,0)
 if(cue.transition==='Glitch')c.translate(Math.sin(t*177)*w*.15*(1-k),0)}
 this.layer(c,{...l,id,intensity:v,opacity:l.opacity*k},t,a)
 if(k<1&&['Flash','Negro'].includes(cue!.transition)){
 c.fillStyle=cue!.transition==='Flash'?'white':'black';c.globalAlpha=Math.sin(Math.PI*k);c.fillRect(0,0,w,h)}
 c.restore()
 })
 return a
 }
 layer(c:CanvasRenderingContext2D,l:Layer,t:number,a:Features){
 const {width:w,height:h}=c.canvas
 const amp=l.band===6?a.beat:l.band<0?a.volume:a.bands[l.band]||0
 const f=l.band<0?a:{low:amp,mid:amp,high:amp,beat:amp,volume:amp}
 c.save();c.globalAlpha=l.opacity;c.globalCompositeOperation=l.blend
 c.translate(w*l.x,h*l.y)
 if(l.glow){c.shadowBlur=l.glow*h*.03;c.shadowColor=l.color}
 if(l.saturation!==1||l.contrast!==1||l.exposure!==1)c.filter='saturate('+l.saturation+') contrast('+l.contrast+') brightness('+l.exposure+')'
 if(l.kind==='FX'){
 const r=1+l.pixel*12
 const src=l.id==='milk'?this.milk?.render(w,h,t,f):this.gallery.render(l.id,Math.ceil(w/r),Math.ceil(h/r),t,l,f)
 if(src){
 c.imageSmoothingEnabled=!l.pixel
 c.drawImage(src,-w/2,-h/2,w,h)
 if(l.shift){
 c.globalCompositeOperation='screen';c.globalAlpha*=.5;c.filter='hue-rotate(135deg)';c.drawImage(src,-w/2+l.shift*w*.03,-h/2,w,h)}
 }
 }else{
 c.rotate(l.rotation)
 const scale=l.scale*(1+amp*l.intensity*.32)
 c.scale(scale,scale)
 if(l.kind==='Texto'){
 c.font='bold '+h*.09+'px '+l.font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=l.color
 if(l.outline){c.strokeStyle=l.color2;c.lineWidth=h*.006*l.outline;c.strokeText(l.name,0,0,w*.95)}
 c.fillText(l.name,0,0,w*.95)
 }else{
 const src=this.media.render(l.asset!,t) as HTMLCanvasElement|HTMLVideoElement|HTMLImageElement|undefined
 if(src){
 const x='videoWidth' in src?src.videoWidth:src.width,y='videoHeight' in src?src.videoHeight:src.height
 const r=Math.min(w/x,h/y);if(Number.isFinite(r))c.drawImage(src,-x*r/2,-y*r/2,x*r,y*r)}
 }}
 c.restore()
 if(l.vignette){const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)*.5);g.addColorStop(0,'transparent');g.addColorStop(1,'rgba(0,0,0,'+l.vignette+')');c.fillStyle=g;c.fillRect(0,0,w,h)}
 if(l.grain){c.fillStyle='rgba(255,255,255,.17)';for(let i=0;i<3000*l.grain;i++)c.fillRect(Math.abs(Math.sin(i*341+t))*w,Math.abs(Math.cos(i*67+t))*h,1,1)}
 }
}
