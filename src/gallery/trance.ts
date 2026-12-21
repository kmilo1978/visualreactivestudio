// Every scene samples absolute time. The tapered lines retain their energy
// when a distant ornament becomes narrower than one display pixel.
const prelude = `
const float PI=3.14159265;
const float TAU=6.28318531;
float ink(float d,float w){
 float a=max(w,.65*fwidth(d));
 float x=d/a;
 return (w/a)/(1.+x*x);
}
vec3 silk(float u){
 vec3 tint=mix(c1,c2,.5+.5*cos(TAU*u));
 vec3 opal=.53+.47*cos(TAU*(vec3(.01,.34,.66)+u));
 return mix(tint,opal,.24);
}
vec2 leaf(vec2 p,float n){
 float a=abs(mod(atan(p.y,p.x+.000001)+PI/n,TAU/n)-PI/n);
 return length(p)*vec2(cos(a),sin(a));
}
float jewel(vec2 p,float r){
 float q=length(p)/r;
 return .9/(1.+q*q*8.)+.44*ink(q-1.,.104);
}
void main(){
 vec2 p=coord();
 float r=length(p)+.00001;
 float a=atan(p.y,p.x+.000001);
 float detail=clamp(k,.1,3.);
 float treble=min(h,1.8);
 vec3 col=bg;
`;

export const trance: {name:string,description:string,color:string,color2:string,shader:string}[] = [
  {
    name: "El loto de las horas",
    description: "Corolas de seda y rocío que se abren unas dentro de otras",
    color: "#ea448b", color2: "#ffc868",
    shader: prelude + `
 float drift=t*.13+.065*m;
 for(int i=0;i<10;i++){
  float j=float(i),f=j-fract(drift);
  float id=j+floor(drift);
  float z=exp(.49*f-1.);
  float turn=cos(PI*id);
  float n=8.+2.*floor(detail*1.6);
  vec2 q=leaf(rot(turn*t*.056+PI*id/n)*p*z,n);
  float x=q.x;
  float y=q.y;
  float u=clamp((x-.43)/.82,0.,1.);
  float arch=sin(PI*u);
  float width=(.21+.016*cos(t*.45+id)+.04*b)*arch*(.72+.52*u);
  float edge=y-width;
  float rib=y/max(width,.004);
  float veins=ink(sin((u-.145*rib*rib)*(32.+detail*25.)),.12);
  float mask=smoothstep(.43,.49,x)*(1.-smoothstep(1.21,1.25,x));
  float enamel=(1.-smoothstep(-.007,.007,edge))*mask;
  vec3 hue=silk(.13*id+.23*u+.053*rib);
  vec3 bloom=hue*(enamel*(.087+.21*veins+.19*pow(arch,4.))
    +mask*(.67*ink(edge,.004)+.3*ink(edge+.018,.002)+.23*ink(y,.003)));
  bloom+=vec3(1.,.82,.54)*jewel(vec2(x-1.18,y),.022)*(1.+treble);
  bloom+=silk(.13*id+.45)*ink(length(q)-.51,.003)*.34;
  col+=bloom*smoothstep(-1.,.1,f)*(1.-smoothstep(6.,9.,f));
 }
 col+=.37*silk(t*.02)*exp(-24.*r);
 gl_FragColor=vec4(col,1.);
}`,
  },
  {
    name: "La cripta del cielo",
    description: "Un descenso por bóvedas de estrellas entrelazadas y teselas de lapislázuli",
    color: "#2851ed", color2: "#ffb951",
    shader: prelude + `
 float scroll=.39*t;
 // Two concentric square cylinders, with mosaics in perspective on each face.
 for(int i=0;i<3;i++){
  float j=float(i);
  vec2 q=leaf(rot(.08*t+j*PI/8.+.08*m)*p,4.);
  float depth=(1.+.48*j)/max(q.x,.015);
  float u=q.y/max(q.x,.015);
  float v=depth+scroll+j*.47;
  vec2 tile=vec2(u*3.,v*1.5);
  vec2 cell=fract(tile)-.5;
  vec2 blade=leaf(cell,8.);
  float star=blade.x+blade.y*.89-.381;
  float crossStar=blade.x-blade.y*.66-.295;
  float rosette=length(cell)-.212;
  float beats=pow(.5+.5*cos(v*PI/3.-t*.74),8.);
  float lines=ink(star,.012)+.61*ink(crossStar,.009)+.58*ink(rosette,.009);
  float seams=ink(abs(cell.y)-.49,.013)+ink(abs(cell.x)-.49,.013);
  float frame=ink(fract(v*.5)-.45,.016);
  vec3 stone=silk(.2*j+.15*v+.08*detail*cos(8.*u));
  vec3 ornament=stone*(.49*lines+.15*seams+.06);
  ornament+=mix(c2,vec3(1.),.32)*(.63*frame+jewel(cell,.085)*(.43+beats+treble*.32));
  ornament+=c1*(.6+.3*b)*ink(1.-u,.017);
  col+=ornament*exp(-depth*.085)/(1.+.67*j);
 }
 col+=silk(.12)*.4*exp(-7.*r);
 gl_FragColor=vec4(col,1.);
}`,
  },
  {
    name: "El sueño de Indra",
    description: "Cadenas infinitas de perlas en una espiral de inversiones circulares",
    color: "#11d3bf", color2: "#a84afa",
    shader: prelude + `
 float v=log(r)+.16*sin(a*6.-t*.16)*(.55+.2*b);
 vec2 uv=vec2(v-t*.16,a*6./TAU+v*.52+t*.04);
 vec2 q=fract(uv)-.5;
 float gain=1.;
 float luster=0.;
 for(int i=0;i<8;i++){
  float j=float(i);
  float radius=length(q);
  float d=radius-.414;
  float gem=ink(d,.013)+.43*ink(d+.043,.005);
  vec3 tint=silk(.21*j+.13*v+.037*t+.023*m);
  float facet=.5+.5*cos((10.+floor(3.*detail))*atan(q.y,q.x+.000001)+t*.42+j);
  col+=gain*tint*(.52*gem+(.035+.15*facet)*exp(-16.*abs(d)));
  luster+=gain*jewel(q-vec2(.054,.112),.054);
  q=abs(q)-vec2(.31,.29);
  float s=.084/max(.003,dot(q,q));
  q=rot(.27+.095*sin(t*.18+j))*q*s;
  q=fract(q+.5)-.5;
  gain*=.746;
 }
 col+=vec3(.78,.96,1.)*luster*(.68+.31*treble);
 col=mix(bg+.12*c2,col,smoothstep(.015,.21,r));
 gl_FragColor=vec4(col,1.);
}`,
  },
  {
    name: "El corazón del éter",
    description: "Esferas caladas con filigranas de una flor de la vida en rotación",
    color: "#ff7541", color2: "#32cfff",
    shader: prelude + `
 float clock=t*.099;
 for(int i=0;i<8;i++){
  float j=float(i),f=j-fract(clock),id=j+floor(clock);
  float radius=exp(.394-.42*f);
  vec2 xy=p/radius;
  float z=sqrt(max(.00001,1.-dot(xy,xy)));
  vec3 pos=vec3(xy,z);
  pos.xz=rot(.11*t+id*.72)*pos.xz;
  pos.yz=rot(.54*cos(id+t*.19)+.09*m)*pos.yz;
  vec2 u=pos.xy*(3.5+1.55*detail+.19*b);
  // Nearest point of a triangular lattice.
  vec2 span=vec2(1.,1.732051);
  vec2 l=mod(u+span*.5,span)-span*.5;
  vec2 d=mod(u,span)-span*.5;
  vec2 q=leaf(dot(l,l)<dot(d,d)?l:d,6.);
  float flower=length(q-vec2(1.,0.))-1.;
  float inner=length(q-vec2(.5,0.))-.5;
  float rim=length(xy)-1.;
  float metal=ink(flower,.014)+ink(inner,.012)*.59;
  vec3 hue=silk(.188*id+.13*pos.z);
  float lit=pow(max(0.,dot(pos,normalize(vec3(.3,.5,1.)))),9.);
  float mask=(1.-smoothstep(-.048,.0,rim))*smoothstep(-1.,.08,f)*(1.-smoothstep(5.,7.,f));
  col+=mask*(hue*(.036+metal*(.34+.42*lit))+vec3(.93,.85,.7)*jewel(q,.045)*(.37+treble*.19));
  col+=hue*.77*ink(rim,.006)*smoothstep(-1.,.08,f)*(1.-smoothstep(5.,7.,f));
 }
 gl_FragColor=vec4(col,1.);
}`,
  },
  {
    name: "Río de la consciencia",
    description: "Una corriente de cintas de luz se curva hasta perderse en el vacío",
    color: "#873bfa", color2: "#ff4284",
    shader: prelude + `
 vec3 sum=vec3(0.);
 float flow=t*.62+.18*m;
 float n=5.+floor(2.*detail);
 for(int i=0;i<28;i++){
  float j=float(i),z=(j+1.-fract(flow))*.43;
  float s=(j+floor(flow))*.43;
  vec2 q=p*z+.52*vec2(sin(s*.73+.12*t),cos(s*.57))-.32*vec2(sin(flow*.31),cos(flow*.25));
  float az=atan(q.y,q.x+.000001);
  float winding=az*n+s*1.21+.19*t;
  float radius=1.43+.32*cos(winding)+.13*sin(2.*winding-s*.4)+.09*b;
  float delta=length(q)-radius;
  vec3 hue=silk(.073*s+.17*cos(winding)+.034*t);
  float wire=.54*ink(delta,.021)+.29*ink(delta-.094,.011);
  float lace=ink(sin(3.*winding-s*.55),.12)*exp(-7.*abs(delta));
  float shimmer=pow(max(0.,cos(winding+s*.27)),16.);
  vec3 mist=hue*(wire+.096*exp(-5.*abs(delta))+.29*lace);
  mist+=vec3(.85,.68,1.)*shimmer*ink(delta,.042)*(.76+treble*.34);
  sum+=mist*smoothstep(0.,1.15,z)*(1.-smoothstep(8.,12.,z))*.83;
 }
 col+=sum+.062*c1*exp(-3.*r);
 gl_FragColor=vec4(col,1.);
}`,
  },
];
