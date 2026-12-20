// Independent analytical scenes. All animation is a function of absolute time.
const shared = `
const float tau=6.2831853;
vec3 pigment(float f){
 vec3 prism=.5+.5*cos(tau*(vec3(.04,.36,.64)+f));
 return mix(mix(c1,c2,.5+.5*cos(f*tau)),prism,.39);
}
float light(float d,float width){float q=d/width;return 1./(1.+q*q);}
vec2 fold(vec2 v,float n){float a=mod(atan(v.y,v.x+.000001)+3.141593/n,tau/n)-3.141593/n;return length(v)*vec2(cos(a),sin(a));}
`;
const scenes = [
  `// Cathedral of filigree gates, each one sliding past an independent focal plane.
vec3 paint(vec2 uv){
 vec3 outc=bg;
 float flight=t*.64;
 for(int i=0;i<14;i++){
 float j=float(i),z=j+1.-fract(flight),id=j+floor(flight);
 vec2 q=uv*z*.35+.24*vec2(sin(id*.65),cos(id*.47));
 q=rot(id*.19+t*.16+m*.21)*q;
 float n=8.+floor(k*4.);
 vec2 f=fold(q,n);
 float y=abs(f.y);
 float arch=.98+.09*cos(15.*y+t*.9)+.12*b;
 float rim=abs(f.x-arch);
 float cable=abs(f.x-1.19-.08*sin(24.*y-id));
 float lens=length((f-vec2(1.19,0.))*vec2(.62,1.));
 float r=length(q);
 float lattice=light(min(abs(fract(f.x*12.)-.5),abs(fract(y*20.)-.5)),.035);
 vec3 ink=pigment(id*.073+r*.19-.05*t);
 float core=light(rim,.009)+light(cable,.006)+light(lens-.069,.008);
 float mask=smoothstep(.85,1.04,r)*(1.-smoothstep(1.37,1.72,r));
 float dust=light(y,.004)*smoothstep(1.11,1.24,r)*(1.-smoothstep(2.,4.,r));
 outc+=(ink*(core+mask*lattice*.32+light(rim,.065)*.19+dust*.75)+vec3(1.,.84,.63)*light(lens,.019)*(2.+h))*smoothstep(.15,1.,z)*exp(-.18*z);
 }
 return outc;
}`,
  `// Thin-film petals with raised veins and independently phased whorls.
vec3 paint(vec2 p){
 float r=length(p);vec3 col=bg+.07*pigment(r)*exp(-r*r);
 for(int i=0;i<10;i++){
 float j=float(i),size=1.54*pow(.82,j)*(1.+.075*sin(t+j*.82));
 vec2 f=fold(rot(.3*j+.31*sin(t*.56+j*.44)+m*.25)*p/size,6.+floor(k*3.)+mod(j,3.));
 float y=f.y+.065*sin(7.*f.x-j+t*.33);
 vec2 v=vec2((f.x-.64)*2.35,y*(5.4+.6*cos(j)));
 float d=dot(v,v)+.42*abs(v.y);
 float cap=sqrt(max(.0,1.-d));
 float ridge=sin(23.*cap+11.*v.x+t+j);
 float edge=light(1.-d,.033);
 float vein=light(y+.012*sin(22.*f.x-t),.006);
 vec3 normal=normalize(vec3(v.x,v.y,cap+.001));
 vec3 film=pigment(.38*cap+j*.116+.18*ridge+.07*t);
 float gleam=pow(max(0.,dot(normal,normalize(vec3(.3,.45,1.)))),21.);
 vec3 body=film*(.14+.22*cap+.11*ridge)+vec3(.8,.92,1.)*gleam*(.6+h)+c2*.5*vein;
 col=mix(col,body,.93*(1.-smoothstep(.95,1.,d)));
 col+=pigment(.08*j+t*.04)*(.72*edge+.095*light(1.-d,.17));
 }
 return col+vec3(1.,.78,.45)*light(r,.034+.04*b);
}`,
  `// Ray-marched metallic chambers and suspended gyroscopic shells.
float mapWorld(vec3 p){
 p.z+=t*.65;
 p.xy=rot(.36*p.z+.23*sin(t*.3))*p.xy;
 p.z=mod(p.z+1.5,3.)-1.5;
 vec2 f=fold(p.xy,6.+floor(3.*k));
 vec3 u=vec3(f.x-1.38,f.y,p.z);
 u.yz=rot(t*.41+m*.5)*u.yz;
 float ring=length(vec2(length(u.xy)-.39-.055*b,u.z))-.049;
 float cell=length(u)-.19;
 float rim=length(vec2(length(p.xy)-1.83,p.z))-.076;
 float rod=length(f-vec2(1.9,0.))-.043;
 return min(min(cell,ring),min(rim,rod));
}
vec3 paint(vec2 uv){
 vec3 rd=normalize(vec3(uv,1.32)),ro=vec3(.16*sin(t*.37),.13*cos(t*.51),.1);
 float d=0.,aura=0.; vec3 pos=ro;bool hit=false;
 for(int i=0;i<64;i++){
 pos=ro+d*rd;float ds=mapWorld(pos);
 aura+=.0014/(.015+abs(ds));if(ds<.0025){hit=true;break;}
 d+=ds*.79;if(d>19.)break;
 }
 vec3 col=bg+pigment(.08*d+t*.05)*aura*.21;
 if(hit){
 vec2 e=vec2(.002,0.);
 vec3 n=normalize(vec3(mapWorld(pos+e.xyy),mapWorld(pos+e.yxy),mapWorld(pos+e.yyx))-mapWorld(pos));
 vec3 ref=reflect(rd,n);
 float fres=pow(1.-abs(dot(n,rd)),3.);
 float spec=pow(abs(sin(7.*ref.z+4.*ref.x+t*.67)),18.);
 float stripe=pow(.5+.5*cos(44.*pos.z+12.*length(pos.xy)+t*4.),8.);
 col+=exp(-.095*d)*(pigment(.27*ref.y+.09*d+.04*t)*(.26+fres+stripe*.69)+vec3(.8,.93,1.)*spec*(.59+.32*h));
 }
 return col;
}`,
  `// Recursive prismatic circuit with a sixfold branching domain.
vec3 paint(vec2 uv){
 vec3 col=bg;
 vec2 p=fold(rot(.08*t)*uv,6.);
 float r=length(p);
 p=vec2(log(r+.026)*.71-.34*t,atan(p.y,p.x+.001)*1.7);
 p.x=mod(p.x,2.)-1.;
 vec2 q=p;
 for(int i=0;i<9;i++){
 float j=float(i);
 q=abs(q)-vec2(.49+.065*sin(t*.62+j),.27+.031*m);
 q=rot(.77+.24*sin(.23*t+j*.73)+.09*b)*q;
 q*=1.36+.13*k;
 float d=abs(length(q)-.255);
 float edge=abs(max(abs(q.x),abs(q.y))-.323);
 vec3 ink=pigment(j*.093+.17*r+.11*t);
 float glow=light(d,.012)+.26*light(edge,.02);
 float nodes=light(length(abs(q)-vec2(.19,.17)),.016);
 col+=ink*(glow*.52+.08*light(d,.071))*(.6+.4*cos(j+t+r*4.))+vec3(.98,.87,.67)*nodes*(1.+h);
 }
 return col*smoothstep(.01,.105,r)+c2*.1*light(r,.09);
}`,
];
export function immersive(i: number) {
  return (
    shared +
    scenes[i] +
    `
void main(){vec3 c=paint(coord()*1.13);gl_FragColor=vec4(c*(1.+.14*h),1.);}`
  );
}
