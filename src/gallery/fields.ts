import { art } from "./art";
import { immersive } from "./immersive";
const fractals = [
  `vec3 z=p;float dr=1.;float r=0.;
 for(int i=0;i<7;i++){
 r=max(.0001,length(z));if(r>2.)break;
 float a=acos(clamp(z.y/r,-1.,1.)),f=atan(z.z,z.x),power=7.+.56*sin(t*.4)+m;
 dr=pow(r,power-1.)*power*dr+1.;r=pow(r,power);
 z=r*vec3(sin(a*power)*cos(f*power),cos(a*power),sin(a*power)*sin(f*power))+p;
 }
 return .5*log(max(r,.0001))*r/dr;`,
  `vec3 z=p*2.;float d=1.;
 for(int i=0;i<9;i++){
 z=clamp(z,-1.,1.)*2.-z;
 float s=(-1.87+.14*sin(t*.5)+.08*m)/clamp(dot(z,z),.25,1.);
 z=s*z+p*2.;d=d*abs(s)+1.;
 }return .42*length(z)/d;`,
  `float d=max(max(abs(p.x),abs(p.y)),abs(p.z))-1.;float s=1.;
 for(int i=0;i<5;i++){
 vec3 a=mod(p*s,2.)-1.;s*=3.;
 vec3 r=abs(1.-3.*abs(a));
 d=max(d,(min(max(r.x,r.y),min(max(r.x,r.z),max(r.z,r.y)))-1.)/s);
 }return d;`,
  `for(int i=0;i<8;i++){
 if(p.x+p.y<0.)p.xy=-p.yx;
 if(p.x+p.z<0.)p.xz=-p.zx;
 if(p.y+p.z<0.)p.yz=-p.zy;
 p=p*2.-1.;
 }return (length(p)-1.6)/256.;`,
];
const march = (code: string) => `
float de(vec3 p){
 p.xz=rot(.42+t*.24)*p.xz;p.yz=rot(.34+.14*sin(t*.6))*p.yz;
 ${code}
}
vec3 paint(vec2 q){
 vec3 eye=vec3(0,0,4.),dir=normalize(vec3(q,-2.33));
 float travel=1.8,steps=0.;
 for(int i=0;i<64;i++){
 float dist=de(eye+dir*travel);
 if(dist<.002||travel>7.)break;
 travel+=dist;steps++;
 }
 if(travel>7.)return bg;
 vec3 p=eye+dir*travel;
 vec2 e=vec2(.003,0.);
 vec3 n=normalize(vec3(de(p+e.xyy)-de(p-e.xyy),de(p+e.yxy)-de(p-e.yxy),de(p+e.yyx)-de(p-e.yyx))+1.e-7);
 return palette(.8*length(p)+.22*n.y)*(.29+.91*max(0.,dot(n,normalize(vec3(1,2,1))))+pow(1.-abs(dot(n,dir)),2.))*exp(-steps*.021);
}`;
const plane = [
  ...[false, true].map(
    (julia) => `
 vec2 z=${julia ? "p*1.53" : "vec2(0.)"},c=${julia ? "vec2(-.73,.18)+.085*vec2(cos(t),sin(t))" : "vec2(-.744,.138)+p*1.72*exp(-3.7*(1.-cos(t*.32)))"};
 float j=0.;
 for(int i=0;i<156;i++){
 z=vec2(z.x*z.x-z.y*z.y,2.*z.x*z.y)+c;
 if(dot(z,z)>64.)break;
 j++;if(j>=60.+46.*k)return bg;
 }
 float v=j-log2(max(1.,log2(length(z))));
 return palette(.064*v-t*.16)*(.43+.26*cos(v*1.2)+.036*v);`,
  ),
  "",
  "",
  "",
  "",
  `vec2 q=rot(t*.28)*p/r; q*=exp(fract(log(r)-t*.41));float glow=0.;
 for(int i=0;i<7;i++){q=abs(q*1.82)-1.;glow+=.003/(.012+abs(q.x*q.y));}
 return palette(r+glow)*glow*(.58+.42*cos(6.283*(log(r)-t*.41)));`,
  `vec3 col=bg;
 for(int i=0;i<12;i++){float u=fract(float(i)/12.+t*.18);vec2 z=rot(u*3.)*p;
 float d=abs(max(abs(z.x),abs(z.y))-u*u*1.64);
 col+=palette(u)*.012*u/(d+.005);}
 return col;`,
  `vec2 z=p;float s=1.;
 for(int i=0;i<8;i++){z=mod(z+1.,2.)-1.;float v=(1.38+.13*sin(t))/max(dot(z,z),.0001);z*=v;s*=v;}
 return palette(.13*log(s))*exp(-170.*length(z)/s);`,
  `vec2 z=p;vec3 col=bg;
 for(int i=0;i<6;i++){z=rot(t*.14+.62)*abs(z*1.87)-.83;col+=palette(float(i)*.26)*.018/(.015+abs(length(z)-.43));}return col;`,
  `vec2 q=p;for(int i=1;i<8;i++) q+=.38*sin(q.yx*float(i)+t*.79)/float(i);
 float l=sin(q.y*8.+q.x*4.);return mix(palette(q.x)*.41,vec3(1.),pow(.5+.5*l,13.))*(.64+.36*cos(q.x*15.));`,
  `if(r> .89)return bg;
 float z=sqrt(.89*.89-r*r);float l=sin(33.*z+3.*sin(a*4.+t)+t);
 return palette(l*.35+z)*(.26+pow(r/.89,5.)+pow(.5+.5*l,6.));`,
  `float d=4.;for(int i=0;i<12;i++){float v=float(i);
 vec2 q=p-vec2(sin(v*4.1+t*.26),cos(v*3.+t*.5));d-=.12/(.01+dot(q,q));}
 return palette(.15*d)*smoothstep(2.,3.,3.-d)+vec3(.8,.28,.05)*exp(-abs(d)*3.)+.38*palette(.32*log(1.+abs(d)));`,
  `float f=sin(6.*p.x+t)+cos(7.*p.y-t)+sin(8.*length(p+.4*cos(t+p.yx)));
 return palette(.21*f)*(.57+.37*sin(3.*f+t));`,
  `vec3 col=bg;for(int i=0;i<9;i++){float u=float(i);
 float d=abs(p.y-.53*sin(p.x*2.+u*.37+t)-.24*cos(p.x*5.-t+u*.58));
 col+=palette(u*.1)*.009/(.006+d);}return col;`,
  `vec2 q=p;q.y+=.25*sin(q.x*4.+t)+.32*cos(4.*r-t);
 return palette(q.x*.28+q.y)*(.12+.83*pow(.5+.5*cos(q.y*179.),5.))*exp(-abs(q.y));`,
  `vec3 col=bg;for(int i=0;i<27;i++){float f=float(i)*.025;
 float y=p.y+.27*sin(p.x*2.+t*.62+f)+.17*sin(p.x*5.-t*.39+f*3.)+.03*cos(81.*p.x+f*4.+t);
 col+=palette(f+p.x*.18)*exp(-abs(y-f*.45)*6.)*.049*step(0.,y+.04);}
 return col;`,
  `float v=0.;for(int i=1;i<7;i++){float f=float(i);v+=.015/(.01+abs(r-.62-.12*sin(a*f+t*f)-.06*cos(a*13.-t)));}return palette(v*.11+a*.32)*v;`,
  "",
  "",
  `vec2 q=vec2(a*1.91+t*.46,1./r-t*.9);vec2 g=abs(fract(q)-.5);
 return palette(q.y*.17)*.023/(.009+min(g.x,g.y))*smoothstep(.02,.4,r);`,
  `vec2 q=p;for(int i=0;i<5;i++)q=rot(.79+.19*cos(t*.7))*abs(q*1.46)-.48;
 return palette(q.x+.11*t)*.04/(.026+abs(q.x*q.y));`,
  `vec2 q=abs(mod(p*2.+1.,2.)-1.);
 return palette(q.x+q.y)*pow(.5+.5*cos(17.*length(q-.52*sin(t))),4.);`,
  `float d=sin(6.*a+11.*log(r)-t*3.);return palette(.4*d+r)*(.54+.44*d);`,
  `float d=cos(36.*r-4.*t+3.*cos(a*5.+t));return palette(r)*(.5+.5*d);`,
  `vec3 d=vec3(length(p+.09),r,length(p-.09));return (.5+.5*cos(38.*d-3.*t+sin(a*6.)))*(.44+palette(a*.159));`,
  `float u=fract(sin(floor(p.y*42.)+floor(t*12.))*1375.13);vec2 q=p+vec2(pow(u,6.)*.63,0.);
 return palette(q.y+u*.27)*(.11+step(abs(length(q)-.57),.18)+pow(u,18.));`,
  "",
  `float v=a*.159+sin(r*8.-t)*.25+t*.16;return (.5+.5*cos(6.28*(v+vec3(0.,.33,.67))))*.04/(.025+abs(r-.64+.05*cos(a*8.+t)));`,
  `vec2 q=p;vec3 col=bg;
 for(int i=0;i<15;i++){q=abs(q)/max(dot(q,q),.06)-vec2(1.22,.89+.15*sin(t*.29));col+=palette(float(i)*.08)*.003/(.008+abs(q.x+q.y));}
 return col;`,
];
export function field(n: number) {
  if (n >= 54) return art(n);
  if (n >= 50) return immersive(n - 50);
  const i = n < 20 ? n - 10 : n - 20;
  return `
 vec3 palette(float f){return mix(c1,c2,.5+.5*cos(6.283*f+.41*t));}
 ${i >= 2 && i <= 5 ? march(fractals[i - 2]) : "vec3 paint(vec2 p){float r=max(.001,length(p)),a=atan(p.y,p.x+.00001);" + plane[i] + "}"}
 void main(){gl_FragColor=vec4(paint(coord()*(1.15-.15*k))*(1.+.39*h),1.);}
 `;
}
