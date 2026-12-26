export default {
  'global-illumination': {
    accum: 700,
    // Path tracer: a reading alcove, one window light. Before = direct light only; after = up to six bounces.
    pre: `
uint sd;float rn(){sd=sd*747796405u+2891336453u;uint w=((sd>>((sd>>28u)+4u))^sd)*277803737u;w=(w>>22u)^w;return float(w)/4294967295.;}
struct Hit{float t;vec3 n;vec3 a;float e;};
void bx(vec3 ro,vec3 rd,vec3 c,vec3 b,float ang,vec3 a,inout Hit h){vec3 o=ro-c,d=rd;mat2 r=rot(ang);o.xz=r*o.xz;d.xz=r*d.xz;vec3 m=1./d,k=abs(m)*b,t1=-m*o-k,t2=-m*o+k;float n=max(max(t1.x,t1.y),t1.z),f=min(min(t2.x,t2.y),t2.z);
 if(n>f||f<0.||n<1e-3||n>h.t)return;vec3 s=-sign(d)*step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz);s.xz=s.xz*r;h.t=n;h.n=s;h.a=a;h.e=0.;}
void sp(vec3 ro,vec3 rd,vec3 c,float r,vec3 a,inout Hit h){vec3 o=ro-c;float b=dot(o,rd),d=b*b-dot(o,o)+r*r;if(d<0.)return;float t=-b-sqrt(d);if(t<1e-3||t>h.t)return;h.t=t;h.n=(o+rd*t)/r;h.a=a;h.e=0.;}
Hit hit(vec3 ro,vec3 rd){Hit h;h.t=1e4;h.e=0.;h.a=vec3(.8);h.n=vec3(0,1,0);
 float t=-ro.y/rd.y;if(t>1e-3&&t<h.t){h.t=t;h.n=vec3(0,1,0);vec3 p=ro+rd*t;h.a=vec3(.62,.5,.38)*(mod(floor(p.x*2.5+.5),2.)>.5?.92:1.);}
 t=(2.4-ro.y)/rd.y;if(t>1e-3&&t<h.t){h.t=t;h.n=vec3(0,-1,0);h.a=vec3(.82,.79,.73);}
 t=(-1.5-ro.z)/rd.z;if(t>1e-3&&t<h.t){h.t=t;h.n=vec3(0,0,1);h.a=vec3(.82,.79,.73);}
 t=(-1.6-ro.x)/rd.x;if(t>1e-3&&t<h.t){h.t=t;h.n=vec3(1,0,0);h.a=vec3(.74,.1,.06);}
 t=(1.6-ro.x)/rd.x;if(t>1e-3&&t<h.t){vec3 p=ro+rd*t;h.t=t;h.n=vec3(-1,0,0);h.a=vec3(.08,.36,.3);if(abs(p.y-1.4)<.55&&abs(p.z+.25)<.5){h.e=1.;}}
 bx(ro,rd,vec3(-.62,.55,-.75),vec3(.36,.55,.36),.35,vec3(.82,.79,.73),h);bx(ro,rd,vec3(.42,.2,-.55),vec3(.42,.2,.32),-.3,vec3(.82,.79,.73),h);
 bx(ro,rd,vec3(.36,.45,-.55),vec3(.3,.05,.21),-.15,vec3(.75,.42,.08),h);bx(ro,rd,vec3(.4,.55,-.56),vec3(.27,.05,.2),-.5,vec3(.12,.2,.4),h);
 sp(ro,rd,vec3(-.62,1.35,-.75),.25,vec3(.85,.82,.76),h);sp(ro,rd,vec3(-.05,.22,.25),.22,vec3(.85,.82,.76),h);return h;}
vec3 cosd(vec3 n){float a=rn()*6.2832,z=rn()*2.-1.;return normalize(n+vec3(sqrt(1.-z*z)*vec2(cos(a),sin(a)),z)*.999);}
vec4 scene(vec2 uv){sd=uint(gl_FragCoord.x)*1973u+uint(gl_FragCoord.y)*9277u+uint(uFrame)*26699u+7u;rn();vec3 ro=vec3(0,1.2,4.55),rd=ray(uv,ro,vec3(0,1.13,0),1.72);vec3 T=vec3(1),L=vec3(0);const vec3 E=vec3(15.,12.6,9.6);
 for(int b=0;b<6;b++){Hit h=hit(ro,rd);if(h.t>1e3)break;if(h.e>.5){if(b==0)L+=vec3(4.);break;}vec3 p=ro+rd*h.t;T*=h.a;
  vec3 q=vec3(1.599,1.4+(rn()*2.-1.)*.55,-.25+(rn()*2.-1.)*.5),d=q-p;float r2=dot(d,d);d/=sqrt(r2);float c=dot(h.n,d),cl=d.x;
  if(c>0.&&cl>0.){Hit s=hit(p+h.n*1e-3,d);if(s.t*s.t>r2*.97)L+=min(T*E*c*cl*1.1/(r2*PI),vec3(12.));}
  if(!ON)break;ro=p+h.n*1e-3;rd=cosd(h.n);}
 return vec4(L,1);}`,
    glsl: `vec3 render(vec2 uv){return buf(uv).rgb*1.05;}`,
  },

  'ambient-occlusion': {
    glsl: `
float bk(vec3 p,vec3 c,vec3 b,float a){p-=c;p.xz=rot(a)*p.xz;return sdBox(p,b-.02)-.02;}
vec2 map(vec3 p){float d=p.y;d=min(d,bk(p,vec3(-.55,.16,0),vec3(.62,.16,.42),.2));d=min(d,bk(p,vec3(-.5,.45,.02),vec3(.55,.12,.38),-.12));d=min(d,bk(p,vec3(-.58,.71,0),vec3(.5,.13,.36),.35));
 d=min(d,sdCyl(p-vec3(.72,.4,.1),.4,.4)-.02);d=max(d,-(sdCyl(p-vec3(.72,.6,.1),.5,.33)));d=min(d,length(p-vec3(-.55,1.14,0))-.3);d=min(d,length(p-vec3(.35,.2,.75))-.2);d=min(d,length(p-vec3(.72,.42,.1))-.3);
 d=min(d,sdTor(p-vec3(-.35,.09,.85),.24,.09));d=min(d,p.z+1.1);for(int i=0;i<3;i++)d=min(d,sdBox(p-vec3(1.6,.15*float(i)+.1,-.5-.22*float(i)),vec3(.55,.15*float(i)+.1,.32))-.01);return vec2(d,1.);}
vec3 render(vec2 uv){vec3 ro=vec3(.9,2.1,4.),rd=ray(uv,ro,vec3(.1,.5,0),1.75);vec2 h=march(ro,rd,14.);vec3 p=ro+rd*h.x,n=nrm(p);float a=1.;
 if(ON){a=0.;for(int i=0;i<40;i++){float z=1.-(float(i)+.5)/40.,ph=float(i)*2.39996+6.28*h21(gl_FragCoord.xy)*0.+1.;vec3 d=vec3(sqrt(1.-z*z)*vec2(cos(ph),sin(ph)),z);vec3 u=normalize(cross(n,abs(n.y)<.9?vec3(0,1,0):vec3(1,0,0)));d=d.x*u+d.y*cross(n,u)+d.z*n;
   float v=1.,t=.03;for(int j=0;j<9;j++){float q=map(p+n*.006+d*t).x;v=min(v,sat(q/t*3.2));t+=max(q,.03);if(t>1.6)break;}a+=v*z*2./40.;}a=pow(sat(a),1.15);}
 return vec3(.84,.77,.68)*(.52+.07*n.y+.03*n.x)*a*1.15;}`,
  },

  'area-soft-shadows': {
    glsl: `
float queen(vec3 p){float y=p.y,r=.34*smoothstep(.0,.06,y)*step(y,2.);r=mix(.42,.2,smoothstep(.0,.42,y));r-=.075*smoothstep(.3,.9,y);r+=.09*smoothstep(1.02,1.5,y);r+=.06*exp(-pow((y-.3)*16.,2.))+.1*exp(-pow((y-1.02)*18.,2.))+.05*exp(-pow((y-.12)*20.,2.));
 float d=max(length(p.xz)-r,abs(y-.76)-.76);d=max(d,-(length(p-vec3(0,1.6,0))-.2));float a=atan(p.z,p.x);d+=.022*smoothstep(1.36,1.5,y)*(.5+.5*cos(a*9.));d=min(d,length(p-vec3(0,1.55,0))-.1);return d*.62;}
vec2 map(vec3 p){float q=queen(p);return p.y<q?vec2(p.y,0.):vec2(q,1.);}
float sh(vec3 p,vec3 l,float m){float t=.02;for(int i=0;i<48;i++){float h=map(p+l*t).x;if(h<.0012)return 0.;t+=max(h,.006);if(t>m||p.y+l.y*t>1.7)break;}return 1.;}
vec3 render(vec2 uv){vec3 ro=vec3(.6,1.75,4.3),rd=ray(uv,ro,vec3(.38,.62,0),1.7);vec2 h=march(ro,rd,16.);vec3 bg=vec3(.5,.38,.27);if(h.x<0.)return bg*.8;vec3 p=ro+rd*h.x,n=nrm(p),L=vec3(-2.3,2.7,.9);
 float s=0.;int N=ON?36:1;float j=6.28*h21(gl_FragCoord.xy+fract(uv*917.));for(int i=0;i<N;i++){float r=sqrt((float(i)+.5)/float(N)),a=float(i)*2.39996+j;vec3 q=L+(ON?.62*r*vec3(cos(a)*.5,sin(a)*.8,cos(a)*.86):vec3(0));vec3 d=q-p;float m=length(d);d/=m;s+=sh(p+n*.006,d,m)*sat(dot(n,d));}s/=float(N);
 vec3 a;if(h.y<.5){vec2 c=floor(p.xz*1.25+vec2(.5,.3));a=mix(vec3(.62,.47,.3),vec3(.2,.1,.055),mod(c.x+c.y,2.));}else a=vec3(.78,.68,.52);
 float o=occ(p,n);vec3 c=a*(vec3(1.75,1.5,1.2)*s+vec3(.15,.17,.22)*mix(.6,1.,o));if(h.y>.5)c+=brdf(n,-rd,normalize(L-p),vec3(.05),.28,0.)*sign(s)*1.2;return mix(c,bg*.8,smoothstep(5.,14.,h.x));}`,
  },

  'volumetric-lighting': {
    glsl: `
float win(vec2 q){float w=0.;for(int i=0;i<3;i++){vec2 c=q-vec2(-1.7+1.7*float(i),1.95);float d=min(box2(c,vec2(.42,.62)),length(c-vec2(0,.62))-.42);float m=smoothstep(.012,-.012,d);m*=smoothstep(.02,.035,abs(c.x))*smoothstep(.02,.035,abs(fract(c.y*2.2+.1)-.5)*.45);w+=m;}return w;}
const vec3 L=vec3(-.62,.55,-.58);
float lit(vec3 p){vec3 l=normalize(L);float t=(-2.2-p.z)/l.z;vec3 q=p+l*t;return t>0.?win(q.xy):0.;}
float shelf(vec2 p,out float id){vec2 c=vec2(floor(p.x*9.),floor(p.y*2.));id=h21(c);float h=.62+.3*h21(c+7.);vec2 f=vec2(fract(p.x*9.),fract(p.y*2.));return step(.06,f.x)*step(f.y,h);}
vec3 render(vec2 uv){vec3 ro=vec3(1.35,1.15,4.3),rd=ray(uv,ro,vec3(-.35,1.35,-1.),1.15);float t=1e3;vec3 n=vec3(0),a=vec3(0);float e=0.;
 float q=-ro.y/rd.y;if(q>0.&&q<t){t=q;n=vec3(0,1,0);vec3 p=ro+rd*t;a=mix(vec3(.3,.17,.09),vec3(.2,.1,.05),noise(vec2(p.x*7.,p.z*.7)))*(.6+.4*smoothstep(.0,.04,abs(fract(p.x*2.)-.5)));}
 q=(3.5-ro.y)/rd.y;if(q>0.&&q<t){t=q;n=vec3(0,-1,0);a=vec3(.2,.13,.08);vec3 p=ro+rd*t;a*=.5+.5*step(.12,abs(fract(p.z*.6)-.5));}
 q=(-2.2-ro.z)/rd.z;if(q>0.&&q<t){t=q;n=vec3(0,0,1);vec3 p=ro+rd*t;a=vec3(.42,.33,.25)*(.9+.2*noise(p.xy*6.));e=win(p.xy);}
 q=((rd.x<0.?-2.9:2.4)-ro.x)/rd.x;if(q>0.&&q<t){t=q;n=vec3(-sign(rd.x),0,0);vec3 p=ro+rd*t;float id,b=shelf(p.zy,id);a=mix(vec3(.07,.04,.025),mix(vec3(.32,.12,.08),id<.5?vec3(.12,.2,.19):vec3(.45,.32,.17),fract(id*7.)),b);e=0.;}
 vec3 p=ro+rd*t;vec3 c=a*(vec3(.085,.085,.11)+vec3(5.,3.7,2.2)*lit(p+n*.01)*sat(dot(n,normalize(L)))+vec3(.35,.24,.14)*exp(-.3*length(p-vec3(.4,0.,.3))));if(p.z<-2.19)c+=e*vec3(3.2,2.9,2.3);
 if(ON){float v=0.,j=h21(gl_FragCoord.xy+fract(uv*773.));const int N=72;for(int i=0;i<N;i++){float s=(float(i)+j)/float(N)*t;vec3 x=ro+rd*s;v+=lit(x)*(.55+.9*fbm(x*1.6,3))*exp(-.05*s);}v*=t/float(N);
  float mu=dot(rd,normalize(L)),g=.45;float ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5)*.08;c=c*exp(-t*.045)+vec3(5.2,3.7,2.1)*v*ph*1.5+vec3(.03,.026,.022);}
 return c*1.25;}`,
  },

  'image-based-lighting': {
    glsl: `
vec3 sun=normalize(vec3(-.8,.16,-.75));
vec3 env(vec3 d,float r){float y=d.y,w=mix(.02,.9,r);vec3 c=mix(vec3(1.5,.62,.28),vec3(.12,.2,.42),smoothstep(-.02-w*.4,.5+w,y));c=mix(c,vec3(.11,.075,.06),smoothstep(w*.6,-w*.6-.01,y));
 float m=dot(d,sun);c+=vec3(14.,6.,2.2)*exp((m-1.)*mix(420.,3.,sqrt(r)))*mix(1.6,.17,sqrt(r));c+=vec3(1.4,.5,.25)*exp((m-1.)*6.)*(1.-.5*r);
 float az=atan(d.x,d.z);float ridge=.07+.05*sin(az*5.)+.03*sin(az*13.+1.);if(r<.5)c=mix(c,vec3(.09,.06,.08),smoothstep(.02+w,-.0-w*.3,y-ridge)*smoothstep(-.08,.0,y)*(1.-r*2.));return c;}
vec2 map(vec3 p){vec2 h=vec2(p.y,0.);float a=length(p-vec3(-.78,.6,0))-.6,b=length(p-vec3(.62,.6,-.15))-.6;float c=sdBox((p-vec3(.0,.24,.95)),vec3(.2))-.04;if(a<h.x)h=vec2(a,1.);if(b<h.x)h=vec2(b,2.);if(c<h.x)h=vec2(c,3.);return h;}
vec3 render(vec2 uv){vec3 ro=vec3(.1,1.15,4.4),rd=ray(uv,ro,vec3(-.05,.62,0),1.75);vec2 h=march(ro,rd,30.);if(h.x<0.)return env(rd,.03);vec3 p=ro+rd*h.x,n=nrm(p),v=-rd;float o=occ(p,n);
 vec3 a=vec3(.42,.36,.3);float r=.75,m=0.;if(h.y<.5){a*=.8+.35*fbm(p.xz*5.,4);a=mix(a,vec3(.25),.0);}else if(h.y<1.5){a=vec3(.95);r=.03;m=1.;}else if(h.y<2.5){a=vec3(.86,.82,.76);r=.65;}else{a=vec3(.75,.12,.05);r=.22;}
 vec3 l=normalize(vec3(-.5,.9,.6));if(!ON){float s=shadow(p+n*.004,l,20.);vec3 c=a*(.34+.75*sat(dot(n,l))*s);if(h.y>.5)c+=pow(sat(dot(n,normalize(l+v))),mix(200.,12.,r))*.8*s;return h.y<.5?mix(c,env(normalize(vec3(rd.x,.02,rd.z)),.1),smoothstep(6.,26.,h.x)):c;}
 float s=shadow(p+n*.004,sun,5.);vec3 F=fres(mix(vec3(.04),a,m),dot(n,v));vec3 R=reflect(rd,n);vec3 sp=env(R,r);if(R.y<0.&&h.y>.5){sp=mix(sp,vec3(.42,.36,.3)*(env(vec3(0,1,0),1.)*.75+vec3(2.6,1.2,.5)*.12),.75);}
 vec3 c=a*(1.-m)*env(n,1.)*.95*o+sp*(m>.5?a:F*(1.-r*.7))*mix(o,1.,.4)+a*(1.-m)*vec3(5.,2.3,.95)*sat(dot(n,sun))*s*.7;return h.y<.5?mix(c,env(normalize(vec3(rd.x,.02,rd.z)),.1),smoothstep(6.,26.,h.x)):c;}`,
  },

  'three-point-lighting': {
    glsl: `
vec2 map(vec3 p){vec3 q=vec3(abs(p.x),p.yz);float d=sdEll(p-vec3(0,1.62,.0),vec3(.33,.42,.38));d=smin(d,sdEll(p-vec3(0,1.38,.12),vec3(.22,.24,.24)),.12);d=smin(d,sdCap(p,vec3(0,1.7,.33),vec3(0,1.5,.395),.03),.12);d=smin(d,sdEll(p-vec3(0,1.33,.3),vec3(.07,.02,.03)),.09);
 d=smax(d,-(sdEll(q-vec3(.135,1.6,.41),vec3(.09,.05,.07))),.12);d=smin(d,sdEll(q-vec3(.33,1.55,-.02),vec3(.035,.09,.06)),.03);
 d=smin(d,sdCap(p,vec3(0,1.3,-.05),vec3(0,.95,-.08),.155),.09);d=smin(d,sdEll(p-vec3(0,.62,-.1),vec3(.68,.36,.34)),.18);d=smin(d,sdEll(p-vec3(0,1.78,-.1),vec3(.35,.34,.38)),.05);d=max(d,-(p.y-.42));d=min(d,sdCyl(p-vec3(0,.2,-.1),.22,.3)-.01);return vec2(d*.85,1.);}
vec3 render(vec2 uv){vec3 ro=vec3(.55,1.45,4.1),rd=ray(uv,ro,vec3(0,1.22,0),2.15);float vg=length(uv-vec2(.15,.05));vec3 bg=ON?mix(vec3(.055,.06,.075),vec3(.018,.018,.022),vg):vec3(.12);vec2 h=march(ro,rd,9.);if(h.x<0.)return bg;vec3 p=ro+rd*h.x,n=nrm(p),v=-rd;float o=occ(p,n);vec3 a=vec3(.76,.7,.62);
 if(!ON){return a*(.12+1.05*sat(dot(n,v)));}
 vec3 k=normalize(vec3(-.95,.75,.85)),f=normalize(vec3(1.,.15,.8)),r=normalize(vec3(.75,.55,-1.));
 vec3 c=a*(vec3(1.45,1.22,.95)*sat(dot(n,k))*shadow(p+n*.005,k,9.)+vec3(.13,.17,.25)*sat(dot(n,f)*.6+.4)*o+vec3(.02));float s=shadow(p+n*.01,r,12.);c+=(a*sat(dot(n,r))*1.6+pow(1.-sat(dot(n,v)),3.)*sat(dot(n,r)+.35)*2.4)*vec3(.6,.78,1.1)*s;return c+brdf(n,v,k,vec3(.05),.42,0.)*2.;}`,
  },

  chiaroscuro: {
    glsl: `
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float pear(vec3 p){return smin(length(p-vec3(0,.22,0))-.23,length(p-vec3(.02,.47,0))-.12,.2);}
float jug(vec3 p){float y=p.y,r=.25+.2*sin(y*2.3+.25);r=mix(r,.16,smoothstep(.95,1.2,y));r+=.07*smoothstep(1.3,1.48,y);float d=max(length(p.xz)-r,abs(y-.74)-.74);d=max(d,-(length(p.xz)-r+.035)*step(1.2,y)-step(y,1.2)*9.);vec3 q=p-vec3(-.42,.98,0);q=q.xzy;float hd=max(sdTor(q,.26,.04),p.x+.18);return min(d,hd)*.7;}
vec2 map(vec3 p){vec2 h=vec2(p.y-.02*sin(p.x*3.+p.z*2.),0.);h=U(h,vec2(jug(p-vec3(-.6,0,-.25)),1.));vec3 q=p-vec3(.22,0,.2);h=U(h,vec2(pear(q),2.));q=p-vec3(.72,.23,.05);q.xy=rot(-1.25)*q.xy;q.y+=.22;h=U(h,vec2(pear(q),2.));h=U(h,vec2(length(p-vec3(-.05,.19,.62))-.19,3.));h=U(h,vec2(length(p-vec3(1.1,.18,.45))-.18,3.));
 h=U(h,vec2(sdCap(p,vec3(.24,.58,.2),vec3(.3,.7,.17),.013),4.));return h;}
vec3 render(vec2 uv){vec3 ro=vec3(.25,1.05,4.1),rd=ray(uv,ro,vec3(.18,.55,0),1.95),v;vec2 h=march(ro,rd,12.);vec3 lp=vec3(-2.1,2.3,1.35);v=-rd;
 vec3 wall=vec3(.3,.23,.17);if(h.x<0.)return ON?wall*.05*smoothstep(1.,.0,length(uv-vec2(-.5,.35)))+vec3(.006,.004,.003):wall*.95;
 vec3 p=ro+rd*h.x,n=nrm(p),a;float r=.5;if(h.y<.5){a=mix(vec3(.4,.28,.17),vec3(.28,.17,.09),fbm(p.xz*vec2(2.,20.),4));}else if(h.y<1.5){a=mix(vec3(.17,.23,.19),vec3(.42,.26,.13),smoothstep(.62,.48,p.y+.05*sin(p.x*20.)));r=.22;}
 else if(h.y<2.5){a=mix(vec3(.66,.52,.12),vec3(.62,.25,.07),smoothstep(.35,.75,fbm(p*4.,3)));r=.4;}else if(h.y<3.5){a=mix(vec3(.5,.045,.03),vec3(.62,.35,.08),smoothstep(.55,.8,fbm(p*vec3(9.,2.,9.),3)));r=.25;}else a=vec3(.15,.08,.03);
 float o=occ(p,n);vec3 d=lp-p;float m=length(d);vec3 l=d/m;
 if(!ON){vec3 c=a*(.85*o+.35+.25*sat(dot(n,l)));return h.y<.5?mix(c,wall*.95,smoothstep(4.5,9.,h.x)):c;}
 float s=shadow(p+n*.005,l,14.);vec3 E=vec3(17.,12.,7.)*s/(m*m);vec3 c=a*(E*sat(dot(n,l))/1.6+vec3(.012,.01,.012)*o)+brdf(n,v,l,vec3(.05),r,0.)*E*1.3;c*=h.y<.5?smoothstep(8.5,3.6,h.x):1.;return c*1.1;}`,
  },

  'gobo-lighting': {
    glsl: `
float leaf(vec2 p,vec2 o,float a){p=rot(a)*(p-o);float f=0.;for(int i=0;i<13;i++){float t=float(i)/13.;vec2 b=vec2(0,-.55+t*1.1);for(int s=-1;s<2;s+=2){vec2 e=b+vec2(float(s)*(.42*sin(t*2.6+.35)),.2);vec2 d=e-b;float k=sat(dot(p-b,d)/dot(d,d));float w=.032*(1.-k)*smoothstep(0.,.12,k)+.004;f=max(f,smoothstep(.028,-.006,length(p-b-d*k)-w));}}return max(f,smoothstep(.02,-.0,seg2(p,vec2(0,-.8),vec2(0,.55))-.008));}
float gobo(vec2 q){float w=0.;vec2 g=q;vec2 c=vec2(fract(g.x*.95)-.5,fract(g.y*.72)-.5);w=smoothstep(.03,-.02,box2(c,vec2(.43,.44)));w*=smoothstep(1.62,1.52,abs(q.x))*smoothstep(1.5,1.4,abs(q.y));return w*(1.-.92*leaf(q,vec2(.62,.25),.7))*(1.-.92*leaf(q,vec2(-.72,.62),-.9))*(1.-.92*leaf(q,vec2(.2,-.78),1.9));}
vec2 map(vec3 p){vec2 h=vec2(p.y,0.);float w=p.z+1.;if(w<h.x)h=vec2(w,1.);vec3 q=p-vec3(.62,0,-.35);float y=q.y;float r=.17+.16*sin(y*3.1+.15);r=mix(r,.09,smoothstep(.75,.95,y));float v=max(length(q.xz)-r,abs(y-.52)-.52)*.7;if(v<h.x)h=vec2(v,2.);
 q=p-vec3(-.62,.32,-.35);float b=sdBox(q,vec3(.42,.05,.32))-.015;for(int i=0;i<4;i++){vec2 s=vec2(i&1,i>>1)*2.-1.;b=min(b,sdCap(q,vec3(s.x*.34,-.02,s.y*.24),vec3(s.x*.39,-.32,s.y*.29),.026));}if(b<h.x)h=vec2(b,3.);
 float bk=sdBox(p-vec3(-.66,.42,-.35),vec3(.24,.03,.17))-.008;if(bk<h.x)h=vec2(bk,4.);return h;}
vec3 render(vec2 uv){vec3 ro=vec3(0,1.05,4.),rd=ray(uv,ro,vec3(0,.9,-.6),1.55);vec2 h=march(ro,rd,12.);vec3 p=ro+rd*h.x,n=nrm(p);float o=occ(p,n);vec3 a=vec3(.72,.55,.42);if(h.y<.5)a=vec3(.42,.27,.17)*(.8+.4*noise(vec2(p.x*2.,p.z*18.)));else if(h.y>3.5)a=vec3(.2,.33,.33);else if(h.y>2.5)a=vec3(.35,.18,.09);else if(h.y>1.5)a=vec3(.78,.72,.62);
 vec3 l=normalize(vec3(-.85,.62,1.15));float s=shadow(p+n*.005,l,16.);if(!ON)return a*(vec3(.85,.78,.68)*sat(dot(n,l))*s+vec3(.42,.42,.45)*o);
 vec3 u=normalize(cross(l,vec3(0,1,0))),w=cross(u,l);vec3 q=p-vec3(0,.98,-.8);float g=gobo(vec2(dot(q,u),dot(q,w)));return a*(vec3(4.,2.7,1.45)*g*s*sat(dot(n,l))+vec3(.15,.16,.23)*o);}`,
  },

  'photometric-ies-profiles': {
    glsl: `
// candela distribution: cut-off, batwing lobes and the ripple a real reflector leaves
float ies(float c,int k){float a=acos(sat(c));if(k==0)return smoothstep(.62,.34,a)*(.55+.45*cos(a*17.))+.35*exp(-a*a*60.)+.05*smoothstep(1.2,.6,a);if(k==1)return smoothstep(.36,.2,a)*1.5+.32*smoothstep(.75,.5,a)*(.6+.4*sin(a*42.))+.03*smoothstep(1.3,.6,a);return exp(-pow((a-.52)*5.,2.))*1.05+.4*exp(-a*a*14.)+.05*smoothstep(1.3,.6,a);}
vec3 render(vec2 uv){vec2 p=uv*2.6+vec2(0,.12);float brick=0.;vec2 b=p*vec2(3.2,8.5);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);float j=smoothstep(.0,.05,f.x)*smoothstep(1.,.95,f.x)*smoothstep(.0,.13,f.y)*smoothstep(1.,.87,f.y);vec2 id=floor(b);
 vec3 a=mix(vec3(.3,.25,.21),mix(vec3(.5,.27,.18),vec3(.36,.19,.13),h21(id)),j);a*=.75+.5*fbm(p*14.,4);float hb=fbm(p*vec2(20.,26.),3)-.5+(j-1.)*.6;
 vec3 c=a*vec3(.035,.037,.05);float fl=p.y+1.05;if(fl<0.){float z=1./(1.-fl*1.6);a=vec3(.2,.13,.09)*(.8+.4*noise(vec2(p.x*z*3.,1./z*30.)));}
 for(int i=0;i<3;i++){vec3 L=vec3(-1.15+1.15*float(i),1.02,.34);vec3 P=fl<0.?vec3(p.x*(1.+fl*.4),-1.05,-fl*1.5):vec3(p,0.);vec3 d=L-P;float r=length(d);d/=r;vec3 n=fl<0.?vec3(0,1,0):normalize(vec3(0,0,1)+vec3(0,.35*hb,0));
  float co=d.y;float I=ON?ies(co,i):.42*smoothstep(-.2,.9,co);vec3 k=i==1?vec3(1.,.8,.55):vec3(1.,.68,.36);c+=a*k*I*sat(dot(n,d)+.06)*6./(r*r+.03);
  vec2 q=p-L.xy-vec2(0,.05);float can=box2(q,vec2(.085,.1));c=mix(c,vec3(.03)+vec3(.05)*smoothstep(-.09,.09,-q.x),smoothstep(.008,-.004,can));c+=k*3.*smoothstep(.01,.0,box2(q+vec2(0,.105),vec2(.07,.008)));}
 return c*1.15;}`,
  },
};
