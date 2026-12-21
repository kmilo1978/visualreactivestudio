export function art(i: number) {
  return `
uniform sampler2D artwork;
float seedAt(vec2 q){return fract(sin(dot(q,vec2(51.238,83.047)))*12739.43);}
void main(){
 vec2 p=rot(angle)*(gl_FragCoord.xy-.5*res)/res.y;
 float fit=max(1.,(res.x/res.y)/1.77778);
 vec2 uv=p/vec2(1.77778,1.)/fit/max(.03,zoom)*(1.+b)/(1.+.105*b)+.5;
 vec3 base=texture2D(artwork,uv).rgb;
 float strength=dot(base,vec3(.22,.71,.07));
 vec3 col=base*.75;
 ${
   i === 54
     ? `
 for(int j=0;j<4;j++){
 float z=float(j)+1.;
 vec2 q=p*(3.+z*2.5)+vec2(.09*sin(t*.47+z+p.y*3.),-t*(.24+.056*z));
 float seed=seedAt(floor(q));
 vec2 delta=fract(q)-.5-.31*vec2(sin(seed*782.+t*.6),cos(seed*557.));
 float d=length(delta);
 float flash=pow(.5+.5*sin(t*2.+seed*61.),3.);
 float glow=exp(-d*31.)+.5*exp(-d*d*2600.);
 col+=mix(c1,c2,seed)*glow*flash*(.32+h)*step(.94-.24*k,seed);
 }
 float ring=length(p-vec2(.01,-.055));
 col+=base*strength*.24*pow(.5+.5*cos(ring*33.-3.*t-m*3.),5.);
 `
     : `
 float r=length(p);
 float a=atan(p.y,p.x+.00001);
 for(int j=0;j<4;j++){
 float z=float(j);float d=abs(r-.132-z*.104-.018*b);
 float phase=(a+(mod(z,2.)-.5)*t*.25+m*.12)*(12.+6.*z);
 float pearls=pow(.5+.5*cos(phase),12.);
 col+=mix(c1,c2,.5+.5*sin(z+t))*exp(-d*135.)*(.08+pearls*(.55+h)*k);
 }
 float rays=pow(.5+.5*sin(42.*a+sin(t)*r*12.-t),6.);
 col+=c2*rays*exp(-r*5.)*(.26+h*.24);
 col+=base*.25*strength*pow(.5+.5*cos(48.*r-t*3.+m),3.);
 `
 }
 gl_FragColor=vec4(col*(1.+.09*h),1.);
}`;
}
