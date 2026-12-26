// Shared GLSL. Every shader plate defines `vec3 render(vec2 uv)`; uv.y spans -0.5..0.5 and uK is 0 (before) or 1 (after).
export const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D;
uniform vec2 uRes; uniform float uT, uK; uniform int uAA, uFrame; uniform sampler2D uBuf;
out vec4 outColor;
#define PI 3.14159265
#define sat(x) clamp(x,0.,1.)
#define ON (uK>.5)
`;

export const COMMON = `
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
  mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}return s;}
float fbm(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*noise(p);p=p*2.03+vec3(3.1,1.7,5.3);p.xz=mat2(.8,.6,-.6,.8)*p.xz;a*=.5;}return s;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float box2(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float sdBox(vec3 p,vec3 b){vec3 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,max(d.y,d.z)),0.);}
float sdCap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*sat(dot(q,d)/dot(d,d)))-r;}
float sdCyl(vec3 p,float h,float r){vec2 d=abs(vec2(length(p.xz),p.y))-vec2(r,h);return min(max(d.x,d.y),0.)+length(max(d,0.));}
float sdTor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
float sdEll(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float seg2(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*sat(dot(q,d)/dot(d,d)));}
vec3 ray(vec2 uv,vec3 ro,vec3 ta,float f){vec3 w=normalize(ta-ro),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);return normalize(uv.x*u+uv.y*v+f*w);}
float Dggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
float Vsm(float nv,float nl,float a){float k=a*.5;return .25/((nv*(1.-k)+k)*(nl*(1.-k)+k));}
vec3 fres(vec3 f0,float c){return f0+(1.-f0)*pow(1.-sat(c),5.);}
vec3 brdf(vec3 n,vec3 v,vec3 l,vec3 alb,float ro,float me){vec3 h=normalize(l+v);float nl=sat(dot(n,l)),nv=max(dot(n,v),.001),a=ro*ro;
 vec3 f0=mix(vec3(.04),alb,me),F=fres(f0,dot(v,h));return nl*(alb*(1.-me)*(1.-F)/PI+F*Dggx(sat(dot(n,h)),max(a,.002))*Vsm(nv,nl,a));}
// photographic studio: two softboxes and a graded cyclorama, edges widen with roughness r
vec3 studio(vec3 d,float r){float e=mix(.04,1.3,r);vec3 c=mix(vec3(.16,.13,.11),vec3(.62,.56,.5),smoothstep(-.5-r,.9+r,d.y));
 if(d.y>.02){vec2 q=d.xz/d.y;float b=smoothstep(e,-e,box2(q-vec2(-.9,.35),vec2(.75,.55)));c+=vec3(1.,.93,.82)*5.*b/(1.+2.2*r*r);}
 float s=smoothstep(e*.5,-e*.5,abs(d.y-.25)-.55)*smoothstep(e*.6,-e*.6,abs(d.x-.82)-.09);return c+vec3(.72,.86,1.)*2.4*s/(1.+1.5*r);}
vec3 hsv(float h,float s,float v){return v*mix(vec3(1),sat(abs(fract(h+vec3(0,2./3.,1./3.))*6.-3.)-1.),s);}
vec3 toLin(vec3 c){return pow(max(c,0.),vec3(2.2));}
vec3 toSrgb(vec3 c){return pow(max(c,0.),vec3(1./2.2));}
vec3 aces(vec3 x){return sat((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14));}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec4 buf(vec2 uv){return texture(uBuf,uv*vec2(uRes.y/uRes.x,1.)+.5);}
`;

export const MARCH = `
vec2 map(vec3 p);
vec2 march(vec3 ro,vec3 rd,float tm){float t=.02;vec2 h=vec2(0);for(int i=0;i<180;i++){h=map(ro+rd*t);if(h.x<.0005*t||t>tm)break;t+=h.x*STEP;}return t>tm?vec2(-1):vec2(t,h.y);}
vec3 nrm(vec3 p){vec3 n=vec3(0);for(int i=0;i<4;i++){vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=e*map(p+.0008*e).x;}return normalize(n);}
float shadow(vec3 p,vec3 l,float k){float r=1.,t=.02;for(int i=0;i<60;i++){float h=map(p+l*t).x;r=min(r,k*h/t);t+=clamp(h,.01,.25);if(r<.002||t>9.)break;}r=sat(r);return r*r*(3.-2.*r);}
float occ(vec3 p,vec3 n){float o=0.,s=1.;for(int i=0;i<6;i++){float h=.015+.11*float(i);o+=(h-map(p+n*h).x)*s;s*=.78;}return sat(1.-1.1*o);}
`;

export const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

export function assemble(d, pass) {
  const body = pass === 'pre' ? d.pre : d.glsl;
  const src = HEAD + `#define STEP ${(d.step ?? 1).toFixed(2)}\n` + COMMON + (/vec2 map\(/.test(body) ? MARCH : '') + body;
  // pre pass: scene-linear HDR + depth in alpha, `vec4 scene(vec2 uv)`; one jittered sample per frame when accumulating
  if (pass === 'pre') return src + `
void main(){vec4 c=vec4(0);for(int j=0;j<uAA;j++)for(int i=0;i<uAA;i++){
 vec2 s=${d.accum ? 'h22(gl_FragCoord.xy+float(uFrame)*17.31)' : '(vec2(i,j)+.5)/float(uAA)'};
 c+=scene((gl_FragCoord.xy-.5+s-.5*uRes)/uRes.y);}outColor=c/float(uAA*uAA);}`;
  return src + `
void main(){vec3 c=vec3(0);for(int j=0;j<uAA;j++)for(int i=0;i<uAA;i++){
 vec2 s=(vec2(i,j)+.5)/float(uAA);
 vec3 r=render((gl_FragCoord.xy-.5+s-.5*uRes)/uRes.y);
 c+=${d.raw ? 'sat(r)' : 'toSrgb(aces(r))'};}outColor=vec4(c/float(uAA*uAA),1);}`;
}
