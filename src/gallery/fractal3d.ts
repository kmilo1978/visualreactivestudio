// Original distance-estimated solids with deterministic camera and lighting.
const common = `
uniform float cameraDistance, cameraYaw, cameraPitch, fogDensity, lightPower;
vec3 trap;
float scene(vec3 p){
  vec3 z=p; float dr=1., r=0.; trap=vec3(1e4);
  for(int i=0;i<7;i++){
    r=length(z); trap=min(trap,abs(z));
    if(r>8.)break;
    float power=7.+clamp(k,0.,2.)*.7;
    float theta=acos(clamp(z.z/max(r,.00001),-1.,1.));
    float phi=atan(z.y,z.x);
    dr=pow(max(r,.00001),power-1.)*power*dr+1.;
    float zr=pow(r,power);
    theta*=power;phi*=power;
    z=zr*vec3(sin(theta)*cos(phi),sin(theta)*sin(phi),cos(theta))+p;
  }
  return .5*log(max(r,.00001))*r/max(dr,.00001);
}
vec3 norm(vec3 p,float e){
  vec2 q=vec2(e,0.);
  return normalize(vec3(scene(p+q.xyy)-scene(p-q.xyy),scene(p+q.yxy)-scene(p-q.yxy),scene(p+q.yyx)-scene(p-q.yyx))+1e-8);
}
void main(){
 vec2 uv=coord();float yaw=cameraYaw+t*.18;float pitch=clamp(cameraPitch+.10*sin(t*.13),-1.3,1.3);
 float dist=max(1.5,cameraDistance*(.9+.08*cos(t*.2))-.025*b);
 vec3 eye=dist*vec3(sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch));
 vec3 fw=normalize(-eye),right=normalize(cross(fw,vec3(0.,1.,0.))),up=cross(right,fw);
 vec3 ray=normalize(fw*1.8+uv.x*right+uv.y*up);
 float d=0.;bool hit=false;vec3 pos=eye;
 for(int i=0;i<72;i++){
  pos=eye+ray*d;float stepd=scene(pos);
  if(stepd<.0015){hit=true;break;} d+=max(.001,stepd*.72);if(d>12.)break;
 }
 vec3 background=bg+mix(c1,c2,.5+.5*ray.y)*.035;
 vec3 col=background;
 if(hit){
  vec3 n=norm(pos,.0015);scene(pos);vec3 orb=trap;
  vec3 light=normalize(vec3(1.,1.5,2.));
  float diffuse=max(dot(n,light),0.);
  float shadow=1.,sd=.015;
  for(int j=0;j<9;j++){float h=scene(pos+n*.006+light*sd);shadow=min(shadow,12.*h/sd);sd+=clamp(h,.025,.25);if(sd>4.)break;}
  float ao=0.;
  for(int j=1;j<=3;j++){float h=.04*float(j);ao+=(h-scene(pos+n*h))/float(j);}
  ao=clamp(1.-ao*2.2,.22,1.);
  float spec=pow(max(dot(reflect(ray,n),light),0.),32.);
  float rim=pow(1.-max(dot(-ray,n),0.),3.);
  float band=.5+.5*cos(12.*orb.x+5.*orb.y+t*.15);
  vec3 material=mix(c1,c2,band);
  col=material*(.15+ao*.32+diffuse*clamp(shadow,0.,1.)*lightPower)+spec*vec3(.9,.95,1.)*(.5+h*.3)+rim*c2*.55;
  col=mix(background,col,exp(-fogDensity*d*.16));
 }
 gl_FragColor=vec4(col,1.);
}`;
export const fractal3d = [
  {
    name: "Mandelbulbo profundo",
    description: "Fractal volumétrico con sombras, niebla y cámara orbital",
    color: "#643fe5",
    color2: "#21dfc7",
    shader: common,
  },
];
