// The noise and star functions are shared, but each scene has its own projection.
const sky = `
float seed(vec2 v){
 vec3 x=fract(v.xyx*vec3(.1031,.103,.0973));
 x+=dot(x,x.yzx+33.33);
 return fract((x.x+x.y)*x.z);
}
float cloud(vec2 v){
 vec2 a=floor(v),f=fract(v); f=f*f*(3.-2.*f);
 return mix(mix(seed(a),seed(a+vec2(1,0)),f.x),mix(seed(a+vec2(0,1)),seed(a+1.),f.x),f.y);
}
float turbulence(vec2 v){
 float s=0.,w=.5;
 for(int i=0;i<6;i++){
   s+=w*cloud(v);v=mat2(1.66,-1.22,1.22,1.66)*v+5.31;w*=.5;
 }
 return s;
}
float sq(float x){return x*x;}
float halo(float x,float s){return 1./(1.+sq(x/s));}
vec3 vault(vec2 p){
 vec3 col=bg+vec3(.004,.007,.016);
 for(int i=1;i<=3;i++){
   float z=float(i);
   vec2 v=p*(12.+z*12.)+vec2(.025*t*z,z);
   vec2 id=floor(v);float l=seed(id);
   vec2 d=fract(v)-.2-.6*vec2(seed(id+31.),seed(id-29.));
   float r=length(d);
   float w=max(.029,z*13./min(sizePx.x,sizePx.y));
   float point=exp(-sq(r/w))+.11*halo(r,.11);
   if(l>.998)point+=.33*halo(d.x,.015)*halo(d.y,.135)+.33*halo(d.y,.015)*halo(d.x,.135);
   col+=mix(vec3(.65,.84,1.),vec3(1.,.8,.55),seed(id+3.))*point
    *smoothstep(.82-.06*k,1.,l)*(.48+.19*sin(t*.72+123.*l)+.24*h)/z;
 }
 return col;
}
`

export const cosmos: {name:string,description:string,color:string,color2:string,shader:string}[] = [
  {
    name:'La orilla de la luna',
    description:'Una luna de piedra sobre el mar. Los agudos encienden las crestas de las olas.',
    color:'#77dfff', color2:'#ae80ff',
    shader:sky+`
void main(){
 vec2 p=coord();float y=p.y+.112;
 float moonX=.13*sin(.057*t);
 vec2 q=vec2(p.x-moonX,y-.433);
 float r=length(q);
 vec3 tint=mix(c1,c2,.35+.27*sin(.13*t));
 vec3 col=vault(p)+tint*(.23*halo(r,.49)+.15*halo(y,.143));
 float ridge=.12*turbulence(vec2(5.*p.x,33.))+.07*abs(p.x);
 if(y>0.){
   if(r<.338){
     vec2 xy=q/.338;
     vec3 n=vec3(xy,sqrt(max(0.,1.-dot(xy,xy))));
     float relief=turbulence(5.*n.xy+n.z*2.+t*.009);
     float sun=max(dot(n,normalize(vec3(-.85,.42,.28))),0.);
     vec3 rock=mix(c2*.19,c1*.26+.055,relief);
     col=rock*(.32+sun*3.)+vec3(.83,.95,1.)*pow(sun,.6)*(.39+.29*relief);
     col+=tint*.43*pow(1.-n.z,4.);
   }
   col+=c1*.44*halo(r-.338,.003);
   col+=tint*.068*pow(turbulence(vec2(p.x+t*.013,y*6.)*2.),1.6);
   if(y<ridge)col=mix(bg,tint*.14,y/ridge*.42);
   col+=mix(c2,c1,.35)*.35*halo(y,.025);
 }else{
   float depth=1./(.055-y);
   vec2 plane=vec2(p.x*depth*.81,depth*5.);
   float wave=turbulence(plane*vec2(1.,2.)+vec2(t*.09,t*.49));
   float fine=cloud(plane*vec2(6.,13.)-t*.67);
   float smear=abs(p.x-moonX+(wave-.5)*(.28-y)+.067*(fine-.5));
   float ray=exp(-sq(smear/(.192-.17*y)));
   float shimmer=smoothstep(.49,.79,wave+.18*(fine-.5));
   col=bg+.031*tint+.14*c2*wave*wave+.16*tint*halo(y,.18);
   col+=mix(tint,vec3(.82,.96,1.),shimmer)*ray*(.09+.93*shimmer+.26*h*shimmer)*exp(y*.8);
   col+=c1*pow(fine,7.)*.13*wave;
 }
 gl_FragColor=vec4(col,1.);
}`,
  },
  {
    name:'El peso del silencio',
    description:'Un disco de acreción se curva sobre una sombra central. Los graves alimentan su corona.',
    color:'#ffb766',color2:'#ad4bff',
    shader:sky+`
vec3 disc(vec2 p,float side){
 float r=length(p);float theta=atan(p.y,p.x+.00001);
 float phase=theta+.22*t/(.1+r*r);
 vec2 polar=vec2(cos(phase),sin(phase))*r;
 float dust=turbulence(polar*vec2(7.,7.)+r*9.);
 float threads=cloud(vec2(109.*r+2.*dust,phase*.6));
 float density=smoothstep(.34,.48,r)*exp(-max(r-.46,0.)*2.7);
 vec3 tint=mix(c1,c2,smoothstep(.38,1.09,r));
 float intensity=(.12+1.06*dust*dust+.36*threads*threads)*(1.-.38*cos(theta));
 return density*(tint*intensity+vec3(1.,.88,.69)*halo(r-.46,.061)*dust)*side;
}
void main(){
 vec2 p=rot(.198+.039*sin(.092*t))*coord();
 float r=length(p);
 vec2 warped=p*(1.-.123/(r*r+.002));
 vec3 col=vault(warped)+c2*.09*halo(r-.39,.33);
 float lens=abs(p.y)-sqrt(max(.0,.194-.91*p.x*p.x));
 vec2 bent=vec2(p.x,lens*3.8+.46);
 if(r>.345){
   col+=disc(bent,(p.y>0.?.87:.36)*(1.-smoothstep(.26,.47,abs(p.x))));
   col+=c1*(.21+.17*b)*halo(r-.352,.049);
 }else col=bg*.24;
 col+=(c1+.34)*halo(r-.348,.0038)*(.79+.4*b);
 vec2 direct=vec2(p.x,(p.y+.041-.028*cos(p.x*2.8))/(.117+.019*m));
 col+=disc(direct,1.12)*smoothstep(-.047,.04,-p.y+abs(p.x)*.17);
 col+=c1*halo(p.y+.05,.004)*halo(p.x,.84)*smoothstep(.35,.48,r)*.53;
 gl_FragColor=vec4(col,1.);
}`,
  },
  {
    name:'Jardín de polvo',
    description:'Filamentos de una nebulosa se abren alrededor de un vivero de estrellas.',
    color:'#3deabf',color2:'#ff7149',
    shader:sky+`
void main(){
 vec2 uv=coord();
 vec2 p=rot(.43+t*.018)*uv*vec2(.83,1.21);
 vec3 col=vault(uv);
 vec2 drift=vec2(cos(t*.051),sin(t*.067));
 vec2 flow=vec2(turbulence(p*1.49+drift*.45),turbulence(p*1.63-.39*drift+31.))-.5;
 p+=flow*(.94+.044*m);
 float r=length(p);
 float cloudA=turbulence(p*3.6+flow*1.1+t*.017);
 float cloudB=turbulence(p*7.4+flow*2.4+cloudA*2.3-t*.021);
 float edge=r-.61+.28*(cloudA-.5)+.12*(cloudB-.5);
 vec3 tint=mix(c1,c2,smoothstep(-.29,.23,p.y+.38*p.x+flow.y));
 float mist=halo(edge,.31);
 float wisps=pow(max(0.,1.-abs(2.*cloudB-1.)),5.);
 col+=tint*mist*(.09+.36*cloudA+.24*wisps);
 col+=mix(tint,vec3(.98,.93,.74),.44)*(.31+.35*cloudB)*halo(edge,.036);
 col+=c2*halo(edge+.094,.009)*cloudB*.45;
 col*=.41+.59*smoothstep(.19,.68,cloudA+.55*halo(edge,.15));
 col+=vec3(.47,.54,.94)*halo(r,.34)*.23;
 col+=vault(uv*1.23)*(.35+.84*mist);
 vec2 s=uv-vec2(-.28,.116);
 col+=vec3(1.,.89,.7)*(.72+.24*h)*(halo(length(s),.023)+.34*halo(s.y,.003)*halo(s.x,.11)+.22*halo(s.x,.003)*halo(s.y,.07));
 gl_FragColor=vec4(col,1.);
}`,
  },
  {
    name:'Los anillos del sueño',
    description:'Una cordillera en penumbra desliza sus cumbres frente a un gigante anillado.',
    color:'#ff967e',color2:'#9375ff',
    shader:sky+`
void main(){
 vec2 p=coord();
 vec2 q=rot(.345+.018*sin(t*.09))*(p-vec2(.08,.195));
 float r=length(q),radius=.403;
 vec3 col=vault(p)+c2*.19*halo(r,.72);
 col+=c1*.26*halo(p.y+.19,.33);
 if(r<radius){
   vec2 a=q/radius;vec3 n=vec3(a,sqrt(max(0.,1.-dot(a,a))));
   float cloudBands=turbulence(vec2(n.x+.018*t,n.y*16.+.39*cloud(n.xy*7.)));
   float light=max(0.,dot(n,normalize(vec3(-.88,.38,.12))));
   col=mix(.061*c2,.18*c1,cloudBands)*(.53+light*1.64)+c1*light*.48;
   col+=mix(c2,c1,light)*pow(1.-n.z,2.)*.4;
   col*=1.-.41*halo(n.y+.229*n.z-.114*n.x,.056);
 }
 float band=length(vec2(q.x,q.y*4.59));
 if((q.y<0.||r>radius)&&band>.505&&band<1.10){
   float grit=cloud(vec2(band*(186.+k*67.),.2));
   float gap=1.-smoothstep(.006,.013,abs(band-.807));
   float alpha=(.24+.48*grit+.16*cos(band*68.))*(1.-gap)*smoothstep(.505,.57,band)*(1.-smoothstep(.963,1.10,band));
   col=mix(col,mix(c1,c2,.38)+vec3(.21,.155,.12),alpha);
 }
 col+=c1*.33*halo(p.y+.216,.109);
 for(int i=0;i<7;i++){
   float j=float(i);
   float x=p.x*(2.36-j*.22)+.006*t*(1.+j)+23.*j;
   float slope=.22*abs(p.x)+(.59+.06*k)*turbulence(vec2(x,17.+j));
   float y=slope-.593-j*.097;
   vec3 rock=mix(c1*.23+c2*.22,c2*.036,j/6.);
   if(p.y<y)col=rock*(.51+.42*exp((p.y-y)*8.))+.16*c1*halo(y-p.y,.005)*(1.-j/6.);
 }
 gl_FragColor=vec4(col,1.);
}`,
  },
  {
    name:'El último amanecer',
    description:'Órbita baja sobre continentes oscuros. Las ciudades se apagan al paso de la luz.',
    color:'#4faaff',color2:'#ff9757',
    shader:sky+`
void main(){
 vec2 p=coord();
 float R=2.93;
 vec2 q=p+vec2(0.,R-.076);
 float d=length(q)-R;
 float sx=.46*sin(t*.041);
 vec2 delta=p-vec2(sx,sqrt(R*R-sx*sx)-R+.076+.056*sin(t*.075));
 float r=length(delta);
 float day=halo(delta.x,.39);
 vec3 col=vault(p);
 if(d<=0.){
   float z=sqrt(max(0.,R*R-dot(q,q)));
   vec2 ground=vec2(atan(q.x,q.y)*R,z)+vec2(t*.017,0.);
   float land=turbulence(ground*2.6);
   float cloudCover=turbulence(ground*vec2(3.3,5.8)+land*1.5+t*.013);
   float city=cloud(ground*46.)*cloud(ground*92.);
   float coast=halo(land-.52,.069);
   float night=smoothstep(.44,.75,city)*coast;
   col=bg+.057*c1*land+vec3(1.,.55,.24)*night*(1.+h*.64);
   col+=mix(c1,vec3(.85,.92,1.),day)*smoothstep(.42,.86,cloudCover)*(.11+.34*exp(d*4.));
   col+=c1*.38*exp(d*9.)+c2*.64*day*exp(d*21.);
 }else{
   col+=c1*(.22*exp(-d*6.)+.48*exp(-d*43.));
   col+=(c2+.11)*(.47*halo(r,.24)+.26*halo(r,.51));
   col+=vec3(1.,.94,.84)*halo(r,.043)*(1.29+.35*b);
 }
 col+=mix(c1,c2,day)*halo(d,.011)*.68;
 col+=vec3(1.,.77,.56)*halo(delta.y,.006)*halo(delta.x,.53)*.57;
 gl_FragColor=vec4(col,1.);
}`,
  },
]
