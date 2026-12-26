import { VALLEY } from './scenes.js';

export default {
  'atmospheric-scattering': {
    live: true, still: 5.2, liveAA: 1,
    glsl: `
// single scattering through an exponential atmosphere, integrated along the view ray and toward the sun
const float RE=6360e3,RA=6420e3;const vec3 BR=vec3(5.8e-6,13.5e-6,33.1e-6);const float BM=9e-6;
vec2 sph(vec3 o,vec3 d,float r){float b=dot(o,d),c=dot(o,o)-r*r,h=b*b-c;if(h<0.)return vec2(1e9,-1e9);h=sqrt(h);return vec2(-b-h,-b+h);}
vec3 sky(vec3 rd,vec3 sun){vec3 o=vec3(0,RE+500.,0);float tm=sph(o,rd,RA).y;vec2 g=sph(o,rd,RE);if(g.x>0.)tm=min(tm,g.x);float ds=tm/20.,oR=0.,oM=0.;vec3 sR=vec3(0),sM=vec3(0);
 for(int i=0;i<20;i++){vec3 p=o+rd*(float(i)+.5)*ds;float h=length(p)-RE;float hr=exp(-h/8000.)*ds,hm=exp(-h/1200.)*ds;oR+=hr;oM+=hm;float dl=sph(p,sun,RA).y/8.,lR=0.,lM=0.;for(int j=0;j<8;j++){float k=length(p+sun*(float(j)+.5)*dl)-RE;if(k<0.){lR=1e9;break;}lR+=exp(-k/8000.)*dl;lM+=exp(-k/1200.)*dl;}
  vec3 T=exp(-((BR+vec3(1.2e-6,2.9e-6,.2e-6))*(oR+lR)+BM*1.1*(oM+lM)));sR+=T*hr;sM+=T*hm;}
 float mu=dot(rd,sun),g2=.76*.76;float pR=.0597*(1.+mu*mu),pM=.1194*(1.-g2)*(1.+mu*mu)/((2.+g2)*pow(1.+g2-1.52*mu,1.5));return 22.*(sR*BR*pR+sM*BM*pM)+vec3(1.,.8,.55)*smoothstep(.99985,.99992,mu)*30.*exp(-(BR*oR+BM*oM));}
vec3 render(vec2 uv){float e=.018+.09*(.5+.5*cos(uT*.6));vec3 sun=normalize(vec3(.16,e,-1.));vec3 rd=normalize(vec3(uv.x,uv.y+.24,-1.05));vec3 c;if(ON)c=sky(normalize(vec3(rd.x,max(rd.y,.002),rd.z)),sun)*.62;else c=mix(vec3(.62,.74,.86),vec3(.14,.32,.66),smoothstep(.0,.6,rd.y))+vec3(1.,.9,.6)*4.*smoothstep(.9988,.9991,dot(rd,sun));
 vec3 amb=ON?sky(normalize(vec3(.1,.35,-1.)),sun):vec3(.3,.4,.5);float x=uv.x,y=uv.y+.24;float m=.055+.1*(fbm(vec2(x*2.3+1.,4.),6)-.45);if(y<m)c=mix(vec3(.05,.05,.06)+amb*.25,c*.5+amb*.1,.25);float sea=-.005;if(y<sea){vec3 r=normalize(vec3(rd.x+.05*(noise(vec2(x*20.,60./(.05-y)))-.5),-rd.y+.06*fbm(vec2(x*30.,30./(.03-y)),3),rd.z));c=(ON?sky(r,sun)*.6:mix(vec3(.5,.62,.74),vec3(.14,.3,.55),r.y*2.))*.55;}
 float t=-.12+.05*fbm(vec2(x*3.+7.,1.),5)-.1*x;if(y<t)c=vec3(.012,.013,.015);for(int i=0;i<3;i++){float f=float(i);vec2 q=vec2(x+.5-.09*f,y+.1+.02*f);if(q.y>-.08&&q.y<.1+.03*f){float w=(.1+.03*f-q.y)*.22*(.6+.4*fract(q.y*26.));if(abs(q.x)<w)c=vec3(.01,.011,.013);}}return c;}`,
  },

  'aerial-perspective': {
    glsl: `
vec3 render(vec2 uv){vec3 hz=mix(vec3(.78,.5,.32),vec3(.3,.42,.55),smoothstep(-.5,.6,uv.x+uv.y*.6));vec3 c=mix(hz,vec3(.12,.25,.45),smoothstep(.1,.6,uv.y));vec2 s=vec2(-.36,.3);c+=vec3(1.,.75,.5)*.03/(dot(uv-s,uv-s)+.05);
 for(int i=0;i<8;i++){float f=float(i);float z=pow(.62,f)*22.;float h=.2-.078*f+(.3-.014*f)*(fbm(vec2(uv.x*(1.2+.42*f)+f*5.7,f*2.3),i<4?5:7)-.5);if(uv.y<h){float d=h-uv.y;vec3 g=vec3(.075,.105,.055);if(i>3){float t=fbm(vec2(uv.x*(18.+9.*f),d*(22.+8.*f)),4);g*=.45+1.3*t;}g*=1.+.8*smoothstep(.05,.0,d);g*=.8+.9*smoothstep(.62,.3,fbm(vec2(uv.x*(4.+f)-d*4.,d*6.+f),4));
   // extinction plus in-scatter, thicker in the valley bottoms
   float T=ON?exp(-z*.062*(1.+1.6*smoothstep(.0,.16,d))):1.;c=g*T+hz*(1.-T);}}return c;}`,
  },

  'height-fog': {
    step: 0.7,
    glsl: `
float ter(vec2 p){return .95*fbm(p*.42+vec2(2.2,4.),5)+.55*smoothstep(.6,3.4,abs(p.x+.5*sin(p.y*.5)))-.55;}
vec2 map(vec3 p){vec2 h=vec2((p.y-ter(p.xz))*.75,0.);vec2 g=p.xz/.62,i=floor(g);for(int y=0;y<=1;y++)for(int x=0;x<=1;x++){vec2 k=i+vec2(x,y)-step(fract(g),vec2(.5))*1.;vec2 c=(k+.5+.36*(h22(k)-.5))*.62;float t=ter(c);if(h21(k+3.)<.24||c.y>1.6)continue;float H=.36+.38*h21(k+8.);vec3 q=p-vec3(c.x,t,c.y);float r=(H-q.y)*.23*(.72+.28*fract(q.y*13./H*.5));float d=max(length(q.xz)-r,-q.y)*.62;if(d<h.x&&q.y<H+.1)h=vec2(d,1.);}
 vec3 q=p-vec3(.35,ter(vec2(.35,-1.7)),-1.7);float b=sdBox(q-vec3(0,.2,0),vec3(.16,.32,.16));float s=max(length(q.xz)*.95+(q.y-1.05)*.42,.5-q.y)*.8;b=min(b,s);if(b<h.x)h=vec2(b,2.);return h;}
vec3 render(vec2 uv){vec3 ro=vec3(0,1.5,3.6),rd=ray(uv,ro,vec3(.1,.55,-1.6),1.35),l=normalize(vec3(-.8,.32,-.5));vec3 sky=mix(vec3(1.,.66,.42),vec3(.3,.42,.58),smoothstep(-.05,.45,rd.y));sky+=vec3(1.,.55,.25)*.5*pow(sat(dot(rd,l)),7.);vec2 h=march(ro,rd,16.);float t=h.x<0.?16.:h.x;vec3 c=sky;
 if(h.x>0.){vec3 p=ro+rd*t,n=nrm(p);float s=shadow(p+n*.02,l,9.);vec3 a=h.y<.5?mix(vec3(.17,.19,.07),vec3(.27,.2,.13),smoothstep(.85,.6,n.y)):h.y<1.5?vec3(.035,.07,.045):vec3(.42,.36,.31);c=a*(vec3(2.9,1.8,1.)*sat(dot(n,l))*s+vec3(.28,.34,.45)*(.6+.4*n.y));c=mix(c,sky,1.-exp(-t*t*.0022));}
 if(ON){float H=.17,d0=1.9;float den=d0*exp(-(ro.y)/H*1.)*H/rd.y*(1.-exp(-t*rd.y/H));float v=0.;for(int i=0;i<36;i++){vec3 x=ro+rd*(float(i)+h21(gl_FragCoord.xy))*min(t,11.)/36.;v+=d0*exp(-max(x.y-.03,-.4)/H)*(.35+1.25*fbm(vec3(x.x*1.3,x.y*4.,x.z*1.3),3))*min(t,11.)/36.;}float T=exp(-v);vec3 f=mix(vec3(.74,.72,.76),vec3(1.35,.86,.5),pow(sat(dot(rd,l)*.5+.5),3.));c=c*T+f*(1.-T);}return c;}`,
  },

  'volumetric-clouds': {
    plateAA: 2,
    glsl: `
float den(vec3 p,int o){vec3 q=p-vec3(0,.1,0);float s=length(q*vec3(.62,1.,.8)-vec3(-.12,.0,0.))-.62;s=smin(s,length(q-vec3(.55,.42,.05))-.5,.3);s=smin(s,length(q-vec3(-.55,.18,.1))-.42,.3);s=smin(s,length(q-vec3(.1,.78,-.05))-.36,.3);s=max(s,-(p.y+.36)*1.4);float n=fbm(p*2.3+4.,o)-.5;return sat((-s+n*1.05)*3.2);}
vec3 render(vec2 uv){vec3 ro=vec3(0,-.35,4.6),rd=ray(uv,ro,vec3(.05,.42,0),1.6),l=normalize(vec3(-.75,.55,.35));vec3 sky=mix(vec3(.3,.4,.48),vec3(.05,.13,.3),smoothstep(-.12,.5,rd.y));float cir=smoothstep(.5,.85,fbm(rd.xy*vec2(3.,11.)+7.,5));sky=mix(sky,vec3(.8,.82,.84),cir*.25);vec3 c=sky;
 if(!ON){vec2 p=(ro+rd*(4.6/-rd.z)).xy;float d=den(vec3(p,0.),5);return mix(sky,vec3(.86)*(.86+.2*fbm(p*3.,4)),smoothstep(.1,.9,d));}
 float T=1.;vec3 S=vec3(0);float j=h21(gl_FragCoord.xy+fract(uv*531.)),mu=dot(rd,l);float ph=.55*(1.-.49)/pow(1.49-1.4*mu,1.5)+.6;
 for(int i=0;i<64;i++){float t=2.9+(float(i)+j)*.056;vec3 p=ro+rd*t;float d=den(p,5);if(d<.01)continue;float od=0.;for(int k=1;k<=6;k++)od+=den(p+l*float(k)*.13,3)*.13;float be=exp(-od*9.)*.9+.16*exp(-od*1.8);float pw=1.-.6*exp(-d*5.);vec3 E=vec3(1.75,1.42,1.05)*be*pw*ph+mix(vec3(.05,.065,.1),vec3(.13,.18,.27),sat(p.y*.7+.4));float a=1.-exp(-d*.056*17.);S+=T*a*E;T*=1.-a;if(T<.01)break;}return sky*T+S;}`,
  },

  'heat-haze-refraction': {
    live: true, still: 2.4,
    glsl: `
vec3 scn(vec2 p){float H=.03;vec3 c=mix(vec3(1.05,.74,.45),vec3(.22,.46,.7),smoothstep(H,.55,p.y));for(int i=0;i<3;i++){float f=float(i);float m=H+.045-.012*f+(.2-.05*f)*max(fbm(vec2(p.x*(2.+f*1.3)+f*4.,f),5)-.42,0.);float mesa=H+.12*smoothstep(.05,.03,abs(p.x-(f<.5?-.38:.5)))+.0;if(i==0&&p.y<mesa*(1.+.04*noise(vec2(p.x*60.,1.))))c=vec3(.55,.27,.17);if(p.y<m)c=mix(vec3(.62,.38,.3),vec3(.5,.26,.15),f/2.);}
 if(p.y<H){float d=H-p.y,z=.06/d;c=mix(vec3(.78,.5,.27),vec3(.68,.4,.2),fbm(vec2(p.x*z*8.,z*9.),4));float w=.012+d*.62,x=p.x-.02;if(abs(x)<w){c=vec3(.13,.12,.12)*(.8+.4*noise(vec2(x/w*50.,z*60.)));if(abs(x)<w*.018&&fract(z*1.7)<.55)c=vec3(.85,.62,.15);if(abs(abs(x)-w*.93)<w*.012)c=vec3(.75);}}
 vec2 q=p-vec2(.013,.052);float b=min(box2(q-vec2(0,-.008),vec2(.034,.012))-.004,box2(q-vec2(0,.012),vec2(.024,.01))-.005);if(b<0.)c=vec3(.42,.045,.035);if(box2(q-vec2(0,.013),vec2(.02,.006))<0.)c=vec3(.12,.17,.2);if(min(box2(q-vec2(-.026,-.027),vec2(.006,.007)),box2(q-vec2(.026,-.027),vec2(.006,.007)))<0.)c=vec3(.02);for(int s=-1;s<2;s+=2)c+=vec3(3.,2.6,1.9)*smoothstep(.0055,.004,length(q-vec2(.025*float(s),-.004)));return c;}
vec3 render(vec2 uv){vec2 p=uv*.55+vec2(0,.045);if(!ON)return scn(p);float H=.03;float a=exp(-abs(p.y-H)*17.)+.12*exp(-abs(p.y-H)*4.);vec2 w=vec2(fbm(vec2(p.x*16.,p.y*46.-uT*2.6),3)-.45,fbm(vec2(p.x*20.+7.,p.y*60.-uT*3.1),3)-.45);vec2 q=p+w*a*vec2(.02,.022);vec3 c=scn(q);
 // inferior mirage: grazing rays bend up near the hot road and return the sky
 float d=H-p.y;if(d>.0){float edge=.05+.012*fbm(vec2(p.x*9.,uT*.6),3);float m=smoothstep(edge,edge*.35,d)*smoothstep(.62,.3,abs(p.x));vec3 r=scn(vec2(p.x+w.x*.03,H+d*1.35+w.y*.02))*vec3(.92,.96,1.);c=mix(c,r,m*.86);}return c;}`,
  },

  'airborne-particulates': {
    live: true, still: 4,
    glsl: `
vec3 room(vec2 p){vec3 c=vec3(.05,.04,.035)*(1.1-.6*length(p-vec2(-.4,.2)));if(p.y<-.3){c=vec3(.085,.05,.03)*(.6+.5*noise(vec2(p.x*6./(p.y+.02),1./(p.y+.05)*9.)));}vec2 w=p-vec2(-.5,.26);float d=box2(rot(.0)*w,vec2(.09,.13));if(d<0.)return vec3(3.4,2.9,2.1)*step(.007,abs(w.x))*step(.007,abs(w.y));if(d<.018)c=vec3(.13,.08,.05);
 vec2 q=p-vec2(.3,-.2);float ch=box2(q,vec2(.17,.1))-.008;if(ch<0.){c=vec3(.15,.075,.04)*(.7+.5*noise(vec2(q.x*8.,q.y*60.)));if(abs(abs(q.x)-.12)<.012)c=vec3(.06,.045,.035);if(q.y>.055&&q.y<.066)c*=.35;}q=p-vec2(.27,-.055);if(box2(q,vec2(.09,.022))-.004<0.)c=vec3(.2,.05,.04)*(1.+8.*q.y);q=p-vec2(.29,-.012);if(box2(q,vec2(.075,.016))-.004<0.)c=vec3(.07,.12,.11)*(1.+9.*q.y);if(abs(p.x+.05)<.018||abs(p.y-.44)<.02)c=vec3(.045,.026,.017)*(.8+.5*noise(p*vec2(60.,8.)));return c;}
float beam(vec2 p){vec2 a=vec2(-.5,.26),d=normalize(vec2(.78,-.5));vec2 q=p-a;float t=dot(q,d),s=dot(q,vec2(-d.y,d.x));float w=.1+.1*t;return smoothstep(-.02,.1,t)*smoothstep(w,w*.55,abs(s))*exp(-t*.85);}
vec3 render(vec2 uv){vec3 c=room(uv);float b=beam(uv);c+=c*b*5.;c+=vec3(1.,.72,.42)*b*.2;if(!ON)return c;
 for(int L=0;L<4;L++){float f=float(L),sc=7.+f*5.;vec2 p=uv*sc+vec2(sin(uT*.13+f)*.7-uT*.11,uT*(.09+.03*f)+cos(uT*.17+f*2.)*.5)+f*17.;vec2 i=floor(p);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=i+vec2(x,y);vec2 h=h22(k+f*31.);vec2 o=k+h+.18*vec2(sin(uT*.5+h.x*30.),cos(uT*.4+h.y*30.))-p;vec2 w=uv+o/sc;float lit=beam(w);float z=h21(k+5.);float r=mix(.035,.21,pow(z,4.))*(L==0?1.6:1.);float d=length(o);float m=smoothstep(r,r*(z>.75?.8:.2),d);float gl=.55+.45*sin(uT*(1.+3.*h.x)+h.y*20.);c+=vec3(1.,.8,.52)*m*lit*gl*mix(5.,.8,smoothstep(.02,.12,r))*step(.35,h.y);}}
 c+=vec3(1.,.75,.45)*b*.12*fbm(uv*9.+vec2(-uT*.1,uT*.05),4);return c;}`,
  },

  'ice-crystal-halos': {
    glsl: `
// ring profile from minimum deviation: nothing inside 21.8 degrees, a sharp red inner edge and a soft outer fall-off
vec3 ring(float a){vec3 e=vec3(21.54,21.8,22.3);vec3 x=a-e;return smoothstep(vec3(-.25),vec3(.35),x)*(exp(-max(x,0.)*.55)*.75+.25*exp(-max(x,0.)*.12));}
vec3 render(vec2 uv){float sc=66.;vec2 sun=vec2(0,-.02);vec2 q=(uv-sun)*sc;float a=length(q);vec3 c=mix(vec3(.3,.29,.31),vec3(.05,.11,.22),smoothstep(-.4,.55,uv.y));c=mix(c,vec3(.3,.33,.37),.4*smoothstep(.4,.7,fbm(uv*vec2(2.,7.)+3.,5)));c+=vec3(1.,.86,.66)*(12.*smoothstep(1.35,1.05,a)+1.1/(a*a*.35+1.2)+.2*exp(-a*.13));
 if(ON){c*=1.-.16*smoothstep(21.8,19.5,a)*smoothstep(3.,9.,a);c+=ring(a)*vec3(.62,.56,.5)*(.75+.35*sin(atan(q.y,q.x)*2.+1.6));
  // parhelia sit just outside the ring at the sun's altitude, tails pointing away
  for(int s=-1;s<2;s+=2){vec2 p=vec2(q.x*float(s)-22.9,q.y);vec3 e=vec3(-.75,0.,.9);vec3 x=p.x-e;vec3 g=exp(-p.y*p.y*.75)*(smoothstep(vec3(-.8),vec3(.1),x)*exp(-max(x,0.)*.42));c+=g*vec3(2.5,2.1,1.9);}
  c+=vec3(.42,.4,.38)*exp(-q.y*q.y*2.4)*smoothstep(5.,12.,abs(q.x))*exp(-abs(q.x)*.02);c+=vec3(.4,.34,.28)*exp(-q.x*q.x*1.6)*exp(-abs(q.y)*.11)*smoothstep(1.,4.,abs(q.y));
  vec3 y=vec3(q.y)-(vec3(21.6,21.9,22.4)+.042*q.x*q.x-.00006*q.x*q.x*q.x*q.x);c+=smoothstep(vec3(-.3),vec3(.3),y)*exp(-max(y,0.)*.75)*exp(-q.x*q.x*.014)*vec3(1.1,.95,.85);}
 float g=-.27+.05*fbm(vec2(uv.x*2.4,3.),5);if(uv.y<g){float d=g-uv.y;c=mix(vec3(.2,.22,.3),vec3(.5,.45,.42),fbm(vec2(uv.x*5.,d*26.),5))*(.75+.4*exp(-abs(uv.x)*3.));}
 for(int i=0;i<26;i++){float f=float(i),x=-.68+1.36*h11(f*1.7+2.),s=.045+.085*h11(f+9.);if(abs(x)<.13)continue;float b=-.3-.06*h11(f+4.);vec2 p=vec2(uv.x-x,uv.y-b);float w=(s-p.y)*.27*(.65+.35*fract(p.y*70.*(.1/s)));if(p.y>-.01&&p.y<s&&abs(p.x)<w)c=mix(vec3(.03,.045,.06),vec3(.35,.38,.45),smoothstep(.5,.75,fbm(uv*120.,3)));}return c;}`,
  },
};
