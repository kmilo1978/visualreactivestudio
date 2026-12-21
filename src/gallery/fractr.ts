// Mandelbox distance estimator translated and adapted from Fractr.
// Copyright (c) 2026 Christopher Quadflieg, MIT. See THIRD_PARTY_NOTICES.md.
const shader = `
uniform float cameraDistance, cameraYaw, cameraPitch, fogDensity, lightPower;
vec3 orbit;
float scene(vec3 pos){
 vec3 z=pos;float dr=1.;orbit=vec3(100.);
 for(int i=0;i<6;i++){
  if(length(z)>100.)break;
  z=clamp(z,-1.,1.)*2.-z;
  float r2=dot(z,z);
  float factor=r2<.25?4.:(r2<1.?1./r2:1.);
  dr*=factor;z*=factor;
  z=z*(-1.5)+pos;dr=dr*1.5+1.;
  orbit=min(orbit,abs(z));
 }
 return length(z)/abs(dr);
}
vec3 normalAt(vec3 p,float e){
 vec2 v=vec2(e,0.);
 return normalize(vec3(scene(p+v.xyy)-scene(p-v.xyy),scene(p+v.yxy)-scene(p-v.yxy),scene(p+v.yyx)-scene(p-v.yyx))+1e-8);
}
void main(){
 vec2 uv=coord();
 // A bounded orbit through the Mandelbox interior. Time is independent of audio.
 float travel=t*.035;
 vec3 eye=vec3(.35*sin(travel*.7),.25*cos(travel*.43),1.85-1.20*(.5-.5*cos(travel))+(cameraDistance-2.7)*.24);
 vec3 center=vec3(.18*sin(travel*.37),.08*cos(travel*.51),-.25);
 vec3 fw=normalize(center-eye);
 fw.xz=rot(cameraYaw)*fw.xz;fw.yz=rot(cameraPitch)*fw.yz;
 vec3 right=normalize(cross(fw,vec3(0.,1.,0.)));
 vec3 up=cross(right,fw);
 vec3 rd=normalize(fw*1.45+uv.x*right+uv.y*up);
 float d=0.;bool hit=false;vec3 pos=eye;
 for(int i=0;i<48;i++){
  pos=eye+rd*d;float surface=scene(pos);
  if(surface<.0035*(1.+d*.13)){hit=true;break;}
  d+=clamp(surface*.72,.001, .20);if(d>10.)break;
 }
 vec3 background=bg+mix(c1,c2,.5+.5*rd.y)*.025;
 vec3 col=background;
 if(hit){
  float epsilon=.004*(1.+d*.12);
  vec3 n=normalAt(pos,epsilon);scene(pos);vec3 tr=orbit;
  vec3 lamp=normalize(vec3(.6,1.,-.5));
  float diffuse=max(dot(n,lamp),0.);
  float ao=clamp(scene(pos+n*.035)/.035,0.,1.);
  float rim=pow(1.-max(dot(n,-rd),0.),2.);
  float hue=.5+.5*cos(4.*log(1.+length(tr))+pos.z*.45+t*.08);
  vec3 material=mix(c1,c2,hue);
  float spec=pow(max(dot(reflect(rd,n),lamp),0.),24.);
  col=material*(.18+.35*ao+diffuse*.6*lightPower)+rim*c2*.35+spec*.45;
  col=mix(background,col,exp(-fogDensity*d*.13));
 }
 gl_FragColor=vec4(col,1.);
}`;
export const fractr = [
  {
    name: "Viaje Mandelbox 3D",
    description: "Recorrido de cámara por un Mandelbox calculado en 3D",
    color: "#6347e7",
    color2: "#35d8c6",
    shader,
  },
];
