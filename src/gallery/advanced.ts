// Original distance-field scenes inspired by common GPU fractal techniques.
// Kept self-contained so the studio remains dependency-free and deployable.
const makeShader = (mode: number) => `
uniform float cameraDistance, fogDensity, lightPower;
float mapScene(vec3 p){
  p.xy*=rot(t*.08); p.z+=t*.18;
  float scale=1.35+0.25*sin(t*.17);
  p*=scale;
  ${mode === 0 ? `
    vec3 q=fract(p/3.0+0.5)-0.5;
    float shell=length(max(abs(q)-vec3(.34),0.0))-.055;
    float warp=0.18*sin(q.x*9.0+t*.7)+0.12*sin(q.y*11.0-q.z*7.0);
    return (shell+warp*.22)/scale;` : mode === 1 ? `
    float g=abs(dot(sin(p*2.4),cos(p.yzx*2.4)))-0.16;
    float detail=0.12*sin(p.x*8.0+p.y*5.0+t)+0.08*sin(p.z*13.0-t*.8);
    return (g+detail)/scale;` : `
    vec3 q=fract(p/2.6+0.5)-0.5;
    q=abs(q)-0.18;
    float tube=length(max(q.xy,0.0))-0.12;
    tube=min(tube,length(max(q.yz,0.0))-0.12);
    tube=min(tube,length(max(q.xz,0.0))-0.12);
    return (tube+0.035*sin(p.x*6.0+p.z*4.0+t))/scale;`}
}
vec3 normalAt(vec3 p,float e){vec2 v=vec2(e,0.);return normalize(vec3(mapScene(p+v.xyy)-mapScene(p-v.xyy),mapScene(p+v.yxy)-mapScene(p-v.yxy),mapScene(p+v.yyx)-mapScene(p-v.yyx)));}
void main(){
 vec2 uv=coord(); vec3 ro=vec3(0.,0.,cameraDistance+2.2); vec3 rd=normalize(vec3(uv,-1.65));
 rd.xy*=rot(.12*sin(t*.23)); float d=0.; bool hit=false; vec3 p=ro;
 for(int i=0;i<72;i++){p=ro+rd*d;float s=mapScene(p);if(s<.003*(1.+d*.08)){hit=true;break;}d+=clamp(s*.72,.002,.16);if(d>14.)break;}
 vec3 back=bg+mix(c1,c2,.5+.5*rd.y)*.03; vec3 col=back;
 if(hit){vec3 n=normalAt(p,.006);vec3 l=normalize(vec3(-.5,.8,-.7));float dif=max(dot(n,l),0.);float rim=pow(1.-max(dot(n,-rd),0.),2.);float bands=.5+.5*sin(5.*length(p)+t*.35);vec3 mat=mix(c1,c2,bands);col=mat*(.16+dif*.8*lightPower)+rim*c2*.5;col=mix(back,col,exp(-fogDensity*d*.18));}
 gl_FragColor=vec4(col,1.);
}`;

export const advanced = [
  { name: "World Fractal", description: "Celdas recursivas con warp de dominio y profundidad", color: "#6d4aff", color2: "#2de2e6", shader: makeShader(0) },
  { name: "Gyroid Field", description: "Superficie triplemente periódica con pulsos volumétricos", color: "#ff4bb7", color2: "#55f5b4", shader: makeShader(1) },
  { name: "Truchet Pipes", description: "Tuberías fractales en mosaico con vuelo inmersivo", color: "#ff9b38", color2: "#6a6aff", shader: makeShader(2) },
];
