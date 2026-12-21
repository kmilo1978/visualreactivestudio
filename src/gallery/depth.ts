const shared = `
float glow(float d,float w){return 1./(1.+d*d/(w*w));}
vec3 palette(float x){return mix(mix(c1,c2,.5+.5*cos(x)),.5+.5*cos(vec3(0.,2.,4.)+x),.4);}
`;
const scenes = [
  `
 vec3 col=bg;vec2 p=coord();float r=max(.02,length(p)),a=atan(p.y,p.x);
 float z=2.2/r-t*.42, angle=a+.38*sin(z*.8+t*.2);
 for(int j=0;j<5;j++){
 float f=float(j),depth=z+f*.2,phase=angle*(18.+f*9.)+sin(depth*1.8+t*.25+f)*3.;
 vec2 q=vec2(phase/6.283,depth*1.7+f*.21);vec2 cell=floor(q),v=fract(q)-.5;
 float dotshape=length(v*vec2(1.,.82))-.13-.03*sin(t+cell.y);
 float grid=glow(dotshape,.045)*smoothstep(.08,.35,r);
 col+=palette(depth*.45+cell.x*.2+f)*grid*(.1+.08*f+.12*h);
 }return col;`,
  `
 vec2 p=coord();vec3 col=bg;float r=max(.03,length(p)),a=atan(p.y,p.x);
 float depth=1.7/r-t*.35;
 for(int j=0;j<8;j++){
 float z=float(j),a2=a+sin(depth*.8+z*.7+t*.3)*.55;
 float lattice=abs(sin(a2*(8.+z*2.)+sin(depth*1.5-z)*2.));
 float hoops=abs(sin(depth*(2.+z*.1)+z));
 float structure=min(lattice*.5,hoops);
 col+=palette(z*.65+depth*.25+a2)*glow(structure,.025)*(.08+.04*z)*smoothstep(.08,.4,r);
 }return col;`,
  `
 vec2 p=coord();vec3 col=bg;float r=max(.015,length(p)),a=atan(p.y,p.x);
 float depth=1.45/r-t*.33;
 for(int j=0;j<9;j++){
 float z=float(j),angle=a+sin(depth*.6+z+t*.24)*.3;
 vec2 q=vec2(angle*(12.+z*3.)/6.283,depth*1.2+z*.17);
 vec2 v=fract(q)-.5;
 float rib=abs(v.x+.22*sin(v.y*6.283+t+z));
 float bead=length(v*vec2(1.,2.))-.12;
 col+=palette(z*.51+depth*.34)*(.24*glow(rib,.035)+glow(bead,.055))*(.1+.08*h)*smoothstep(.08,.4,r);
 }return col;`,
];
export const depth = scenes.map((body, i) => ({
  name: ["Tunel de esporas", "Catedral caleidoscopica", "Abismo de cristales"][
    i
  ],
  description: [
    "Puntos de luz en espiral hacia el infinito",
    "Estructura simetrica con arcos en profundidad",
    "Cristales repetidos en un corredor fractal",
  ][i],
  color: "#22e8cb",
  color2: "#bf38ed",
  shader:
    shared +
    `vec3 paint(){${body}} void main(){gl_FragColor=vec4(paint(),1.);}`,
}));
