import * as T from "three";
import { quad } from "./passes";

export const transitions = [
  "Corte",
  "Fundido",
  "Zoom",
  "Flash",
  "Deslizar",
  "Glitch",
  "Negro",
  "Iris",
  "Neblina",
  "Vórtice",
  "Prisma",
  "Enfoque",
  "Marea",
  "Aurora",
] as const;
export type Transition = (typeof transitions)[number];
export function progress(elapsed: number, duration: number, mode: Transition) {
  if (mode === "Corte" || duration <= 0) return 1;
  const x = Math.min(1, Math.max(0, elapsed / duration));
  return x * x * (3 - 2 * x);
}
const shader = `
uniform sampler2D beforeTex,afterTex;
uniform float phase;
uniform vec2 size;
uniform int style;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float hash(vec2 p){vec3 v=fract(vec3(p.xyx)*.1031);v+=dot(v,v.yzx+33.33);return fract((v.x+v.y)*v.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
vec2 fold(vec2 uv){return 1.-abs(mod(uv,2.)-1.);}
vec3 take(sampler2D img,vec2 uv,float blur,float split){
 vec2 axis=normalize(uv-.5+vec2(.00001));
 vec3 rgb=texture2DLodEXT(img,fold(uv),blur).rgb;
 if(split>0.){rgb.r=texture2DLodEXT(img,fold(uv+axis*split),blur).r;rgb.b=texture2DLodEXT(img,fold(uv-axis*split),blur).b;}
 return rgb;
}
void main(){
 vec2 uv=gl_FragCoord.xy/size,aspect=size/min(size.x,size.y),v=(uv-.5)*aspect;
 float p=phase,s=sin(p*3.14159265),r=length(v),a=atan(v.y,v.x+.000001);
 float fade=p,soft=0.,split=0.;vec3 glow=vec3(0.);
 vec2 x=uv,y=uv;
 if(style==2){x=.5+(uv-.5)*(1.-.66*p);y=.5+(uv-.5)*(1.+.84*(1.-p));soft=2.*s;split=.006*s;}
 if(style==3)glow=vec3(1.,.88,.7)*pow(s,6.);
 if(style==4){x.x+=p;y.x-=1.-p;fade=smoothstep(-.05,.05,p*1.1+uv.x-1.05);}
 if(style==5){float q=hash(vec2(floor(uv.y*52.),floor(p*24.)));x.x+=s*.18*(q-.5);y.x-=s*.21*(q-.5);split=.025*s*q;}
 if(style==7){float d=(length(aspect)*.5+.22)*p-r-.11;fade=smoothstep(-.1,.1,d);glow=vec3(.45,.74,1.)*s*exp(-abs(d)*43.);y=.5+(uv-.5)*(1.+.3*s);}
 if(style==8){float n=.58*noise(v*3.)+.29*noise(v*7.)+.13*noise(v*16.);fade=smoothstep(-.18,.18,p*1.4-.2-n);soft=3.7*s;}
 if(style==9){float w=1.9*exp(-1.7*r);x=.5+(rot(p*w)*v)/aspect;y=.5+(rot((p-1.)*w)*v)/aspect;split=.006*s;soft=1.4*s;}
 if(style==10){float q=cos(6.*a+3.*p);vec2 dir=vec2(cos(a),sin(a));x+=dir*.1*q*s;y-=dir*.1*q*s;split=.022*s;glow=vec3(.3,.12,.5)*pow(abs(q),9.)*s;}
 if(style==11){soft=5.4*s*s;x=.5+(uv-.5)*(1.-p*.14);y=.5+(uv-.5)*(1.+.14*(1.-p));}
 if(style==12){float d=r-1.6*p;vec2 wave=.038*s*cos(d*26.)*exp(-abs(d)*4.)*v/(r+.01);x+=wave;y-=wave;split=.003*s;}
 if(style==13){float d=uv.x+.12*sin(uv.y*4.+p*3.)+.04*sin(uv.y*13.-p*4.)+.3-1.6*p;fade=1.-smoothstep(-.12,.12,d);glow=s*exp(-abs(d)*18.)*mix(vec3(.65,.23,.9),vec3(.06,.8,.73),uv.y);}
 vec3 A=take(beforeTex,x,soft,split),B=take(afterTex,y,soft,split);
 vec3 color=sqrt(mix(A*A,B*B,fade))+glow;
 if(style==6)color*=1.-s;
 gl_FragColor=vec4(color,1.);
}`.replaceAll("texture2DLodEXT", "textureLod");
export class Mixer {
  private make() {
    return new T.WebGLRenderTarget(1, 1, {
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: T.LinearMipmapLinearFilter,
    });
  }
  from = this.make();
  to = this.make();
  private u = {
    beforeTex: { value: this.from.texture },
    afterTex: { value: this.to.texture },
    size: { value: new T.Vector2() },
    style: { value: 0 },
    phase: { value: 0 },
  };
  private pass = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms: this.u,
      vertexShader: quad,
      fragmentShader: shader,
    }),
  );
  resize(w: number, h: number) {
    this.from.setSize(w, h);
    this.to.setSize(w, h);
    this.u.size.value.set(w, h);
  }
  draw(gpu: T.WebGLRenderer, cam: T.Camera, mode: Transition, amount: number) {
    this.pass.frustumCulled = false;
    this.u.phase.value = amount;
    this.u.style.value = transitions.indexOf(mode);
    gpu.setRenderTarget(null);
    gpu.render(this.pass, cam);
    return gpu.domElement;
  }
  dispose() {
    this.from.dispose();
    this.to.dispose();
    this.pass.geometry.dispose();
    this.pass.material.dispose();
  }
}
