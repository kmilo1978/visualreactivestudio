export const common = `
uniform vec3 c1,c2,bg;
uniform vec2 res;
uniform float t,b,m,h,k,zoom,angle;
mat2 rot(float f){return mat2(cos(f),sin(f),-sin(f),cos(f));}
`;
export const quad = `void main(){gl_Position=vec4(position.xy,0.,1.);}`;
export const screen =
  common +
  `
uniform sampler2D src;
uniform vec2 sizePx;
vec2 coord(){return rot(angle)*(gl_FragCoord.xy*2.-sizePx)/min(sizePx.x,sizePx.y)/zoom;}
`;
export const finish =
  screen +
  `
uniform float brightness,stars,kaleido,echo,kaleidoSegments,kaleidoDepth,kaleidoRotation;
void main(){
 vec2 uv=gl_FragCoord.xy/res;
 vec3 col=texture2D(src,uv).rgb;
 if(kaleido>.001){
   vec2 aspect=vec2(res.x/res.y,1.), p=(uv-.5)*aspect;
   float radius=length(p), a=atan(p.y,p.x)+kaleidoRotation;
   float sector=6.2831853/kaleidoSegments;
   a=abs(mod(a+sector*.5,sector)-sector*.5);
   // Two nested folds create a corridor-like kaleidoscope instead of a flat mirror.
   float inner=fract(radius*(1.0+3.0*kaleidoDepth));
   float folded=abs(inner*2.0-1.0);
   vec2 q=vec2(cos(a),sin(a))*mix(radius,folded*.72,kaleidoDepth)/aspect+.5;
   vec3 layer=texture2D(src,q).rgb;
   vec3 depthLayer=texture2D(src,fract(q*.5+.25+vec2(folded*.08))).rgb;
   col=mix(col,mix(layer,depthLayer,.35*kaleidoDepth),kaleido);
 }
 if(echo>.001){
   vec2 q=(uv-.5)*.94+.5;
   col=mix(col,texture2D(src,q).rgb,echo*.35);
 }
 vec3 glow=vec3(0.);
 for(int i=1;i<=5;i++){
 float level=float(i);
 glow+=textureLod(src,uv,level).rgb*.165;
 }
 col+=glow*glow*1.45+glow*.32;
 if(stars>.5){
 vec2 q=(uv-.5)*res/min(res.x,res.y);
 for(int i=1;i<=3;i++){
 float j=float(i);
 vec2 cell=(q+vec2(t*.004*j,0.))*j*31.;
 vec2 id=floor(cell);
 float f=fract(sin(dot(id,vec2(78.123,32.547)))*3341.);
 float d=length(fract(cell)-.23-.54*vec2(f,fract(f*91.)));
 col+=mix(c1,c2,f)*exp(-d*27.)*step(.88,f)*(.72+.53*sin(41.*f+t*j))*(1.+h);
 }
 col+=.084*mix(c1,c2,uv.x)*exp(-3.*dot(q,q));
 }
 gl_FragColor=vec4(col*brightness,1.);
}`;

// A finite history gives each requested time the same state, including random seeks.
export function iterate(n: number) {
  return `
 uniform int frame;
 void main(){
 vec2 uv=gl_FragCoord.xy/sizePx;
 vec2 p=coord();float j=float(frame);
 ${
   n === 38
     ? `
 if(frame==0){
 float v=step(.5,cos(p.x*29.+t)*cos(p.y*26.-t)+.31*sin(30.*length(p)));
 gl_FragColor=vec4(1.-v,v,0,1);return;
 }
 vec2 d=1./sizePx;
 vec2 x=texture2D(src,uv).rg;
 vec2 lap=texture2D(src,uv+vec2(d.x,0)).rg+texture2D(src,uv-vec2(d.x,0)).rg+texture2D(src,uv+vec2(0,d.y)).rg+texture2D(src,uv-vec2(0,d.y)).rg-4.*x;
 float f=.047+.013*m;
 float r=x.x*x.y*x.y;
 x+=vec2(.2,.09)*lap+vec2(f*(1.-x.x)-r,r-(f+.063)*x.y);
 gl_FragColor=frame==22?vec4(mix(bg,mix(c1,c2,x.x),x.y*2.),1.):vec4(x,0.,1.);
 `
     : n === 39
       ? `
 // Semi-Lagrangian dye advection through a time-dependent divergence-free flow.
 vec2 v=vec2(cos(p.y*4.+t+j*.08),sin(p.x*5.+t+j*.08));
 vec3 dye=frame==0?bg:texture2D(src,uv-v*.012*(1.+b)).rgb*.966;
 dye+=mix(c1,c2,.5+.5*sin(p.y*5.))*.39*exp(-19.*abs(p.x+.36*sin(t+p.y*6.)));
 gl_FragColor=vec4(dye,1.);
 `
       : `
 vec2 q=rot(.08+.032*cos(t))*(uv-.5)*.911+.5;
 vec3 echo=frame==0?bg:texture2D(src,q).rgb*.907;
 echo+=mix(c1,c2,.5+.5*sin(j*.5+t))*exp(-88.*abs(length(p-.21*cos(t+p.yx))-.29));
 gl_FragColor=vec4(echo,1.);
 `
 }
 }`;
}
