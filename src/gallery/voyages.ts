const shared = `
const float PI=3.14159265;
float glow(float d,float w){return 1./(1.+pow(d/w,2.));}
vec3 ink(float x){return mix(mix(c1,c2,.5+.5*cos(x)),.5+.5*cos(x+vec3(.2,2.1,4.3)),.32);}
vec2 polarFold(vec2 q,float n){float a=mod(atan(q.y,q.x)+PI/n,2.*PI/n)-PI/n;return length(q)*vec2(cos(a),sin(a));}
`;
const gate = `
vec3 paint(vec2 p){
 vec3 col=bg; float flow=t*.22;
 for(int i=0;i<16;i++){
  float j=float(i),z=j+1.-fract(flow),id=j+floor(flow);
  vec2 q=p*z*.27;q=rot(.12*id+.11*sin(t*.22))*q;
  float r=length(q);
  vec2 f=polarFold(q,9.+floor(k*3.));
  float ripple=.055*sin(15.*f.y+id*.8+t*.35);
  float shell=abs(f.x-1.04-ripple);
  float outer=abs(f.x-1.24-.02*cos(f.y*36.-t));
  float veins=abs(sin(34.*f.y+sin(f.x*13.+id)*2.));
  float eye=length((f-vec2(1.24,0.))*vec2(.7,1.));
  float filigree=glow(shell,.012)+.48*glow(outer,.008);
  filigree+=.14*glow(veins,.07)*smoothstep(.9,1.1,r)*(1.-smoothstep(1.27,1.38,r));
  vec3 tint=ink(id*.6+f.y*3.+r*.4);
  float fade=smoothstep(.4,1.6,z)*exp(-.18*z);
  col+=fade*(tint*filigree+vec3(.8,1.,1.)*glow(eye-.045,.009)*(.45+h*.35));
 }
 return col*1.8;
}`;
const cathedral = `
vec3 paint(vec2 p){
 vec3 col=bg;float flow=t*.18;
 for(int i=0;i<15;i++){
  float j=float(i),z=j+1.-fract(flow),id=j+floor(flow);
  vec2 q=p*z*.3;q.x+=.08*sin(id*.41+t*.15);
  vec2 f=polarFold(rot(.18*sin(t*.13+id*.3))*q,6.+floor(k*2.));
  float r=length(q),y=abs(f.y);
  float arch=abs(f.x-1.03-.09*cos(6.*y+id*.45));
  float ribs=abs(sin(28.*y+4.*sin(f.x*4.+id)));
  float edge=glow(arch,.012)+.24*glow(arch,.06);
  float lines=glow(ribs,.09)*smoothstep(.9,1.02,r)*(1.-smoothstep(1.25,1.4,r));
  float pearl=length((f-vec2(1.18,0.))*vec2(.72,1.));
  vec3 tint=ink(id*.36+y*5.);
  col+=(tint*(edge+.23*lines)+vec3(1.,.83,.6)*glow(pearl-.055,.012)*(.4+h*.3))*smoothstep(.4,1.8,z)*exp(-.18*z);
 }
 return col*1.8;
}`;
export const voyages = [
  {
    name: "Umbral de luz",
    description: "Vuelo entre portales de filigrana y destellos",
    color: "#5235ec",
    color2: "#20e5db",
    shader:
      shared + gate + "void main(){gl_FragColor=vec4(paint(coord()),1.);}",
  },
  {
    name: "Santuario infinito",
    description: "Travesía por una arquitectura de arcos luminosos",
    color: "#b72fc4",
    color2: "#4bdcff",
    shader:
      shared + cathedral + "void main(){gl_FragColor=vec4(paint(coord()),1.);}",
  },
];
