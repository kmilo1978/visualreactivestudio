/**
 * Architectural études for a single reflective plane. A reflected ray starts
 * exactly on the lake, so the first march terminates there instead of tracing
 * a second full scene on every pixel. No stochastic time or feedback.
 */
type View = {
  name: string; description: string; color: string; color2: string
  camera: string; sun: string; distance: string
}

const world = `
float hash21(vec2 p) {
  vec3 x=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  x+=dot(x,x.yzx+33.33);
  return fract((x.x+x.y)*x.z);
}
float noise21(vec2 p){
  vec2 s=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash21(s), hash21(s+vec2(1,0)),f.x),
    mix(hash21(s+vec2(0,1)),hash21(s+1.),f.x),f.y);
}
float box3(vec3 p,vec3 r){
  vec3 q=abs(p)-r;
  return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.);
}
vec2 joinS(vec2 a,vec2 v){ return a.x<v.x?a:v; }
vec2 stone(float d){return vec2(d,0.);}
vec2 gold(float d){return vec2(d,1.);}
vec2 lamp(float d){return vec2(d,2.);}
float rep(float x,float s){return x-s*floor(x/s+.5);}
`

const lighting = `
vec3 normalAt(vec3 p,float eps){
  vec2 d=vec2(1,-1)*eps;
  return normalize(d.xyy*mapS(p+d.xyy).x+d.yyx*mapS(p+d.yyx).x+
                   d.yxy*mapS(p+d.yxy).x+d.xxx*mapS(p+d.xxx).x+vec3(.000001));
}
vec3 sky(vec3 v){
  float y=max(.0,v.y);
  float delta=length(v-sun.xyz);
  float haze=exp(-4.8*y);
  vec3 fog=mix(c1,c2,.42+.38*exp(-delta*2.3));
  vec3 col=mix(bg+.09*c1,fog*.73,haze);
  vec2 p=v.xy*vec2(3.,9.)+v.z*1.72;
  float clouds=noise21(p+vec2(t*.013,0.))+.52*noise21(p*2.7-t*.021)+.18*noise21(p*(4.+k*3.));
  col*=.76+.24*clouds;
  col+=c2*(.42*exp(-delta*4.)+.32*exp(-delta*12.));
  col+=mix(c2,vec3(1.),.74)*(1.-smoothstep(sun.w,sun.w+.002,delta));
  vec2 st=v.xy*176.;
  float star=hash21(floor(st));
  col+=smoothstep(.989,1.,star)*exp(-length(fract(st)-.5)*8.)*smoothstep(.07,.32,y)*(.68+.4*h);
  return col;
}
vec3 surface(vec3 p,vec3 v,float id,float dist){
  vec3 n=normalAt(p,.0015+.00015*dist);
  vec3 r=reflect(v,n);
  float fres=pow(clamp(1.+dot(n,v),0.,1.),3.);
  float occ=.26+.74*clamp(mapS(p+n*.32).x/.32,0.,1.);
  float light=max(dot(n,normalize(sun.xyz+vec3(.42,.76,.03))),0.);
  vec2 uv=vec2(p.x-p.z,p.y);
  float grain=noise21(uv*91.);
  float marble=noise21(uv*2.)+.34*noise21(uv*9.);
  float spec=pow(max(dot(r,sun.xyz),0.),32.);
  vec3 a=(c1*.16+bg*.39+c2*(.05+.52*light))*(.46+.32*marble+.22*grain);
  a+=sky(r)*(.08+fres*.34)+c2*spec*.49;
  if(id>.5)a=mix(c1,c2,.55+.32*n.y)*(.14+.82*light)+sky(r)*(.25+.5*fres)+c2*spec;
  if(id>1.5)return (c2+.32)*(.8+.41*h);
  return a*occ;
}
void main(){
  vec2 q=coord()*(1.+b*.73);
  vec3 forward=normalize(look-eye);
  vec3 right=normalize(cross(forward,vec3(0,1,0)));
  vec3 v=normalize(forward*2.05+right*q.x+cross(right,forward)*q.y);
  vec3 origin=eye;
  float dist=.035, total=0., halo=0., hit=-1.;
  float water=0., ripple=0.;
  for(int i=0;i<86;i++){
    vec3 p=origin+v*dist;
    vec2 obj=mapS(p);
    float eps=.001+.00032*dist;
    if(obj.y>1.5)halo+=.007/(.04+obj.x*obj.x*14.);
    if(obj.x<eps){hit=obj.y;break;}
    if(v.y<-.0001&&water<.5&&p.y+v.y*obj.x<0.){
      dist-=p.y/v.y;
      origin+=v*dist;
      total=dist;
      water=1.;
      vec2 uv=origin.xz*vec2(1.3,9.);
      ripple=(noise21(uv+vec2(.12,-.38)*t)-.5)+.49*(noise21(uv*3.+t*.54)-.5);
      v.y=abs(v.y+ripple*(.04+.019*m));
      v.x+=.009*ripple;
      v=normalize(v);
      dist=.005;
    } else dist+=obj.x*.91;
    if(dist+total>65.)break;
  }
  vec3 col=sky(v);
  if(hit>=0.){
    vec3 p=origin+v*dist;
    float fog=1.-exp(-.022*max(0.,dist+total-5.)*(1.+1.5*exp(-max(p.y,0.))));
    col=mix(surface(p,v,hit,dist),col,fog);
  }
  col+=c2*min(.52,halo)*(.74+.32*h);
  if(water>.5)col=mix(bg+.052*c1,col,.38+.4*exp(-2.9*v.y)+.15*ripple);
  col*=1.-.32*smoothstep(.33,1.42,length(q*.74));
  col+=(hash21(gl_FragCoord.xy)-.5)*.019;
  gl_FragColor=vec4(max(col,0.),1.);
}
`

const views: View[] = [
  {
    name:'Luna partida',description:'Suspensión de porcelana y luz sobre una laguna azul',color:'#407cd0',color2:'#ffbf89',
    camera:`vec3 eye=vec3(.95*sin(.13*t),1.32,7.8), look=vec3(0,1.94,0);`,
    sun:'-.45,.18,-1.,.095',
    distance:`
      p.y-=2.32+.13*sin(.36*t)+.18*b;
      p.xy=rot(.22+.19*sin(t*.19))*p.xy;
      p.yz=rot(-.23+.15*cos(t*.17))*p.yz;
      float level=.33-.055*k;
      float slice=floor(p.y/level+.5);
      p.x+=.14*sin(slice*.87+t*.49);
      float d=length(p)-(1.55+.07*m);
      float gap=abs(p.y-level*slice)-level*(.33-.1*b);
      vec2 hull=gold(max(d,gap)-.015);
      return joinS(hull,lamp(length(p)-1.08));`
  },
  {
    name:'Patio del alba',description:'Un claustro de piedra atraviesa la niebla al amanecer',color:'#75468f',color2:'#ff984b',
    camera:`vec3 eye=vec3(.62*cos(t*.13),1.23,6.6-mod(t*.34,4.)), look=vec3(0,2.,-4.);`,
    sun:'0.,.119,-1.,.069',
    distance:`
      float spacing=4.8-.8*clamp(k,0.,2.);
      p.z=rep(p.z,spacing);
      float hole=length(vec2(p.x,max(0.,p.y-2.22)))-2.12;
      float arch=max(-hole,box3(p-vec3(0,2.68,0),vec3(5.5,2.97,.42)));
      vec2 scene=stone(arch-.028);
      vec3 pillar=vec3(abs(p.x)-2.56,p.y,p.z);
      scene=joinS(scene,gold(length(pillar.xz)-.34));
      scene=joinS(scene,stone(box3(pillar,vec3(.55,.34,.69))));
      float edge=max(abs(hole-.08)-.014,abs(abs(p.z)-.465)-.012);
      scene=joinS(scene,lamp(edge));
      return joinS(scene,gold(box3(vec3(abs(p.x)-1.95,p.y,p.z),vec3(.026,.11,2.5))));`
  },
  {
    name:'Ciudad de sal',description:'Torres de basalto emergen en un fiordo de cobre',color:'#156680',color2:'#ff9357',
    camera:`vec3 eye=vec3(.77*sin(t*.086),2.16+.65*cos(t*.14),6.-.63*t), look=eye+vec3(.04,-.077,-1.);`,
    sun:'-.093,.16,-1.,.113',
    distance:`
      vec2 cell=floor(p.xz/1.64+.5);
      vec2 w=p.xz-cell*1.64;
      float seed=hash21(cell);
      float height=(.38+pow(seed,2.)*(4.+k*1.72)+.21*cos(t*.49+cell.y))*smoothstep(.9,2.6,abs(cell.x));
      float d=box3(vec3(w.x,p.y,w.y),vec3(.64,height,.64))-.022;
      vec2 tower=abs(cell.x)<1.5?stone(2.):stone(d);
      if(seed>.48&&abs(cell.x)>1.5)
        tower=joinS(tower,lamp(box3(vec3(w.x,p.y-height+.14,w.y),vec3(.67,.018,.67))));
      return joinS(tower,stone(min(.84-abs(w.x),.84-abs(w.y))+.18));`
  },
  {
    name:'Escalera al cielo',description:'Peldaños ingrávidos ascienden alrededor de una estrella cautiva',color:'#317b98',color2:'#f9d79b',
    camera:`vec3 eye=vec3(1.7*sin(t*.11),1.07,9.5), look=vec3(0,2.9,0);`,
    sun:'.39,.20,-1.,.06',
    distance:`
      float stepH=.29-.04*k;
      float level=clamp(floor(p.y/stepH+.5),0.,25.);
      vec2 scene=lamp(length(p-vec3(0,2.58+.28*cos(.37*t),0))-.64-.13*b);
      for(int i=-1;i<=1;i++){
        float j=level+float(i);
        vec2 w=rot(.36*j+.24*t)*p.xz-vec2(1.56,0.);
        vec3 u=vec3(w.x,p.y-j*stepH,w.y);
        scene=joinS(scene,gold(box3(u,vec3(.69,.072,.385))-.019));
      }
      float limit=max(stepH*1.31,max(-p.y,p.y-25.*stepH));
      scene.x=min(scene.x,max(limit,length(p.xz)-2.36));
      return scene;`
  },
  {
    name:'El silencio',description:'Dos monolitos facetados flotan a los lados de una grieta solar',color:'#764cbb',color2:'#f78aa8',
    camera:`vec3 eye=vec3(1.47*cos(t*.127),1.35,8.8), look=vec3(0,2.12,0);`,
    sun:'0.,.137,-1.,.128',
    distance:`
      p.y-=2.28+.17*sin(.33*t);
      p.xz=rot(.21*t)*p.xz;
      vec3 u=abs(p);
      u.y-=.19+.21*b+.076*sin(.53*t);
      float oct=(u.x+u.y+u.z-1.94)*.57735;
      vec2 scene=stone(max(oct,-u.y)-.018);
      scene=joinS(scene,lamp(max(oct-.012,abs(u.y-.079)-.014)));
      scene=joinS(scene,lamp(length(p)-.32-.08*m));
      vec3 q=p;
      q.xy=rot(.59+.15*sin(t*.1))*q.xy;
      q.yz=rot(.44+.14*cos(t*.13))*q.yz;
      return joinS(scene,gold(length(vec2(length(q.xz)-2.51,q.y))-.032));`
  }
]

export const sanctuary = views.map(({camera,sun,distance,...info})=>({
  ...info,
  shader: world + `
    vec4 sun=vec4(${sun});
    vec2 mapS(vec3 p){${distance}}
  ` + lighting.replace('vec3 forward=',camera+' sun.xyz=normalize(sun.xyz); vec3 forward=')
}))
