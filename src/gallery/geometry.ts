import * as T from "three";
import { hilbert3D } from "three/examples/jsm/utils/GeometryUtils.js";
import { ParametricGeometry } from "three/examples/jsm/geometries/ParametricGeometry.js";

const { sin, cos, PI } = Math;
const tau = 2 * PI;
export function shape(n: number) {
  const path = (f: (t: number) => number[], radius: number, closed = false) =>
    new T.TubeGeometry(
      new T.CatmullRomCurve3(
        Array.from(
          { length: 501 },
          (_, i) => new T.Vector3(...f((tau * i) / (closed ? 501 : 500))),
        ),
        closed,
      ),
      1000,
      radius,
      24,
      closed,
    );
  switch (n) {
    case 0:
      return new T.TorusKnotGeometry(0.93, 0.285, 750, 72, 2, 3);
    case 1:
      return new T.TorusGeometry(1.13, 0.53, 96, 240);
    case 2:
      return new T.TubeGeometry(
        new T.CatmullRomCurve3(hilbert3D(new T.Vector3(), 1.95, 2)),
        4096,
        0.046,
        8,
      );
    case 3: {
      const dots = new T.InstancedBufferGeometry();
      const base = new T.IcosahedronGeometry(0.074, 1);
      dots.setAttribute("position", base.attributes.position);
      dots.setAttribute("normal", base.attributes.normal);
      dots.setAttribute("uv", base.attributes.uv);
      const centers = new Float32Array(720 * 3);
      for (let i = 0; i < 720; i++) {
        const y = (2 * (i + 0.5)) / 720 - 1,
          r = Math.sqrt(1 - y * y),
          t = i * 2.399963;
        centers.set([r * cos(t) * 1.43, 1.43 * y, r * sin(t) * 1.43], i * 3);
      }
      dots.instanceCount = 720;
      dots.setAttribute(
        "centerPos",
        new T.InstancedBufferAttribute(centers, 3),
      );
      return dots;
    }
    case 4:
      return path(
        (t) => [
          1.32 * cos(t) + 0.39 * cos(13 * t),
          1.32 * sin(t) + 0.39 * sin(13 * t),
          0.2 * sin(24 * t),
        ],
        0.037,
        true,
      );
    case 5:
      return new T.IcosahedronGeometry(1.38, 2);
    case 6:
      return new ParametricGeometry(
        (u, v, out) => {
          const t = u * tau,
            w = (v - 0.5) * 1.25,
            r = 1.16 + w * cos(t / 2);
          out.set(r * cos(t), r * sin(t), w * sin(t / 2));
        },
        300,
        48,
      );
    case 7:
      return path(
        (t) => [1.35 * sin(3 * t + 0.34), 1.18 * sin(4 * t), sin(5 * t)],
        0.068,
        true,
      );
    case 8: {
      const radius = (a: number, m: number) =>
        Math.pow(
          Math.pow(Math.abs(cos((a * m) / 4)), 1.6) +
            Math.pow(Math.abs(sin((a * m) / 4)), 1.6),
          -3,
        );
      return new ParametricGeometry(
        (u, v, out) => {
          const a = u * tau,
            b = (v - 0.5) * PI,
            r = radius(a, 7),
            s = radius(b, 8);
          out.set(
            1.54 * r * s * cos(a) * cos(b),
            1.54 * s * sin(b),
            1.54 * r * s * sin(a) * cos(b),
          );
        },
        256,
        144,
      );
    }
    default:
      return path(
        (t) => [0.26 * t * cos(8 * t), 0.26 * t * sin(8 * t), 0.37 * (t - PI)],
        0.068,
      );
  }
}

export const meshVertex = `
varying vec2 U;
varying vec3 N,V;
#ifdef SPHERE
attribute vec3 centerPos;
#endif
void main(){
 vec3 p=position;
 #ifdef SPHERE
 p+=centerPos;
 #endif
 #ifdef MORPH
 p=mix(p,normalize(p)*1.4,.5+.5*sin(t*2.));
 p*=1.+(.13+.14*m)*cos(p.x*3.+t)*cos(p.y*4.-t);
 #endif
 p+=normal*(.011+.029*m)*sin(uv.x*90.+t*4.)*k;
 vec4 eye=modelViewMatrix*vec4(p,1.);
 N=normalMatrix*normal;
 U=uv;
 V=-eye.xyz;
 gl_Position=projectionMatrix*eye;
}
`;
export const meshFragment = `
varying vec2 U;
varying vec3 N,V;
void main(){
 vec3 n=normalize(N),v=normalize(V);
 float rim=1.-abs(dot(n,v));
 vec3 r=reflect(-v,n);
 float stripe=U.y*6.283185+U.x*31.416+t*.7+k*sin(U.x*37.7+t)*.48;
 float f=.5+.5*cos(stripe+1.9*r.z);
 vec3 pigment=mix(c1,c2,.5+.5*sin(9.*U.x+1.8*r.y+t+stripe*.36));
 vec3 col=pigment*(.09+.44*f*f+1.1*pow(rim,2.));
 col+=mix(c2,c1,f)*pow(.5+.5*cos(stripe*4.),20.)*.68;
 col+=pow(.5+.5*cos(stripe*24.),8.)*pigment*.41;
 col+=vec3(1.,.34,.71)*pow(.5+.5*cos(stripe*2.+r.x*2.),26.)*.68;
 col+=vec3(1.)*pow(abs(r.y*.82+r.x*.57),54.)*1.6;
 col+=pigment*pow(.5+.5*sin(U.x*188.5-6.*t),14.)*.28;
 #ifdef GLASS
 col=mix(pigment*.14,pigment*1.8,rim*rim)+pow(.5+.5*sin(18.*r.y+r.x*4.+t),10.)*mix(c1,c2,f)+.72*pow(abs(r.z),16.);
 #endif
 gl_FragColor=vec4(col*(.83+.46*h),1.);
}`;
