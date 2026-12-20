import * as T from "three";
export function cloud() {
  const coords = new Float32Array(40000 * 3);
  let x = 0.1,
    y = 0,
    z = 1;
  for (let i = 0; i < 40000; i++) {
    const step = 0.005;
    [x, y, z] = [
      x + 10 * (y - x) * step,
      y + (x * (28 - z) - y) * step,
      z + (x * y - (8 * z) / 3) * step,
    ];
    coords.set([x * 0.061, y * 0.061, (z - 26) * 0.061], i * 3);
  }
  return new T.BufferGeometry().setAttribute(
    "position",
    new T.BufferAttribute(coords, 3),
  );
}

const motion = [
  "float d=sqrt(x)*2.; float a=floor(y*4.)*1.571+d*3.+z*.77+t*.43; p=vec3(cos(a)*d,sin(a)*d,(y-.5)*.34+(z-.5)*d*.26); p.y*=.53;",
  "float u=fract(x+t*.43); p=dir*(.07+u*u*2.8)*(1.+b*.2); size*=1.-u*.68;",
  "p=vec3(x,y,z)*4.-2.; p+=.41*sin(p.yzx*4.+t)+.23*cos(p.zxy*5.-t); p.y*=.65;",
  "float a=x*27.+t*2.+z*.4; float d=.3+x+sin(7.*x+t)*.16+y*.18; p=vec3(cos(a)*d,x*3.6-1.8,sin(a)*d);",
  "float u=fract(t*(.35+z*.32)+y); p=vec3(6.*x-3.+.3*u,2.-4.*u,z*4.-2.); size*=4.;",
  "p=dir*(1.29+.12*sin(dir.x*13.+t*2.)*cos(dir.y*14.-t)+m*.24);",
  "float u=fract(z+t*.3); p=vec3(x*8.-4.,y*6.-3.,u*10.-5.); size*=u*1.7;",
  "p=vec3(x,y,z)*4.-2.+.39*sin(t+dir*3.); size*=5.*pow(.5+.5*cos(x*30.+t*2.),6.);",
  "p=position*(1.+.06*cos(x*10.+t));",
  "p=vec3(x*6.-3.,.41*sin(x*14.+t*2.+z*4.)+.27*cos(z*8.+t),z*5.-2.); p.y+=p.z*.24;",
];
export function pointsVertex(index: number) {
  return `
 varying vec3 tint;
 float hash(float a){return fract(sin(a)*43758.5453);}
 void main(){
 float i=float(gl_VertexID)+1.;
 float x=hash(i),y=hash(i*2.73),z=hash(i*8.97);
 float dxy=sqrt(4.*y*(1.-y));
 vec3 dir=vec3(cos(z*6.283)*dxy,sin(z*6.283)*dxy,2.*y-1.);
 float size=.5+z;
 vec3 p;
 ${motion[index]}
 vec4 eye=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*eye;
 gl_PointSize=clamp((2.+h*1.3)*size*res.y/660.*5./max(.15,-eye.z),1.,32.);
 tint=mix(c1,c2,.5+.5*cos(p.x*2.+p.z*1.5+t))*(.27+.6*y)*step(.08,size);
 }`;
}
export const pointsFragment = `
 varying vec3 tint;
 void main(){
 vec2 q=gl_PointCoord*2.-1.;
 #ifdef RAIN
 q.x=(q.x-.075*q.y)*5.;
 #endif
 gl_FragColor=vec4(tint*max(0.,1.-dot(q,q)),1.);
 }`;
