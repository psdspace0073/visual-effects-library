export default {
  'surface-imperfections': {
    glsl: `
float scr(vec2 p){float s=0.;for(int i=0;i<16;i++){float f=float(i);vec2 a=vec2(h11(f)*2.4-1.2,h11(f+20.)*2.4-1.2);float t=h11(f+40.)*6.28;vec2 b=a+vec2(cos(t),sin(t))*(.15+.6*h11(f+60.));s=max(s,smoothstep(.0045,.0,seg2(p+.012*sin(p.yx*9.+f),a,b))*(.25+.7*h11(f+80.)));}return s;}
float prt(vec2 p,vec2 c,float a){vec2 q=rot(a)*(p-c);float e=length(q*vec2(1.25,.9));if(e>.17)return 0.;float r=length(q-vec2(.01,-.05))+.012*noise(q*30.);return smoothstep(.17,.1,e)*(.35+.65*smoothstep(-.1,.55,sin(r*330.+3.*q.x*20.)))*(.6+.6*noise(q*24.));}
vec2 map(vec3 p){vec3 q=p-vec3(0,.72,0);float d=length(q)-.72;return p.y<d?vec2(p.y,0.):vec2(d,1.);}
vec3 render(vec2 uv){vec3 ro=vec3(0,1.15,3.1),rd=ray(uv,ro,vec3(0,.7,0),1.72),l=normalize(vec3(-.6,.8,.5));vec3 bg=mix(vec3(.16,.13,.11),vec3(.33,.28,.23),uv.y+.5);vec2 h=march(ro,rd,12.);if(h.x<0.)return bg;vec3 p=ro+rd*h.x,n=nrm(p),v=-rd;float o=occ(p,n),s=shadow(p+n*.004,l,7.);
 float r=.05,sm=0.,sc=0.;vec2 w=h.y<.5?p.xz*.8+vec2(.1,-.4):vec2(atan(p.x,p.z),(p.y-.72)*1.5);if(ON){sm=smoothstep(.42,.72,fbm(w*3.2+4.,5));float dr=smoothstep(.55,.8,noise(w*vec2(3.,14.)+9.))*.5;sm=max(sm*.8,dr*.6);float fp=0.;if(h.y>.5){fp=max(prt(w,vec2(-.28,.3),.4),max(prt(w,vec2(.05,.42),.1),max(prt(w,vec2(.36,.34),-.25),prt(w,vec2(-.5,.0),.8))));}sc=scr(w*(h.y>.5?1.05:.62));r+=.2*sm+.26*fp+.12*sc;float du=step(.985,h21(floor(w*170.)))*sat(n.y);r+=.3*du;}
 if(h.y<.5){vec3 a=vec3(.045,.03,.025);vec3 c=a*(.5+s)*mix(.3,1.,o)+(studio(reflect(rd,n),r)*(.05+.7*pow(1.-sat(dot(n,v)),4.))+vec3(.2)*sc*.2)*mix(.25,1.,o);if(ON)c+=vec3(.5,.42,.34)*(sm*.05+sc*.06);return mix(c,bg,smoothstep(3.4,10.,h.x));}
 vec3 R=reflect(rd,normalize(n+(ON?.05*sc*(h33(floor(p*90.))-.5):vec3(0))));vec3 e=R.y<0.?mix(vec3(.05,.04,.035),studio(reflect(R,vec3(0,1,0)),.2)*.25,.5):studio(R,r);vec3 f=vec3(.9,.86,.8);vec3 c=e*f*mix(.45,1.,o);if(ON){c=mix(c,studio(n,1.)*.55,sat(r-.05)*1.5);c*=1.-.1*sm;c+=vec3(.9,.8,.7)*sc*.1*s;}return c;}`,
  },

  'edge-wear': {
    glsl: `
float bx(vec3 p,vec3 b,float r){return sdBox(p,b-r)-r;}
float obj(vec3 p){vec3 q=p-vec3(0,.62,0);float d=bx(q,vec3(.92,.5,.6),.045);vec3 a=abs(q);d=smax(d,-bx(a-vec3(0,0,.62),vec3(.7,.3,.055),.02),.03);d=smax(d,-bx(vec3(a.x-.94,a.yz),vec3(.055,.3,.4),.02),.03);d=min(d,bx(vec3(a.x-.6,q.y-.12,a.z-.62),vec3(.075,.13,.045),.015));for(int i=0;i<2;i++)d=min(d,bx(q-vec3(0,.53,0),vec3(.32,.05,.05),.02));d=min(d,bx(vec3(a.x-.3,q.y-.5,q.z),vec3(.035,.05,.05),.015));d=smax(d,-(length(vec2(a.x-.83,a.y-.41))-.022+step(a.z,.5)*9.),.01);return min(d,bx(vec3(a.x-.78,p.y-.06,a.z-.46),vec3(.1,.07,.1),.02));}
vec2 map(vec3 p){p.xz=rot(.62)*p.xz;float d=obj(p);return p.y<d?vec2(p.y,0.):vec2(d,1.);}
vec3 render(vec2 uv){vec3 ro=vec3(.2,2.,4.),rd=ray(uv,ro,vec3(0,.55,0),1.95),l=normalize(vec3(-.65,.8,.55)),v=-rd;vec3 bg=mix(vec3(.3,.25,.19),vec3(.5,.42,.33),uv.y+.5);vec2 h=march(ro,rd,12.);if(h.x<0.)return bg;vec3 p=ro+rd*h.x,n=nrm(p);float o=occ(p,n),s=shadow(p+n*.004,l,8.);if(h.y<.5)return mix(vec3(.33,.27,.2)*(.8+.3*fbm(p.xz*4.,4))*(.35+.8*s)*mix(.35,1.,o),bg,smoothstep(4.,10.,h.x));
 vec3 q=p;q.xz=rot(.62)*q.xz;vec3 a=vec3(.045,.17,.16);if(abs(q.y-.62)<.055&&abs(n.y)<.5)a=vec3(.62,.42,.1);float r=.42,m=0.;
 if(ON){ // curvature from the distance field drives a noisy mask: paint leaves convex edges first
  float e=.045,cv=0.;for(int i=0;i<6;i++){vec3 d=vec3(i==0?1:i==1?-1:0,i==2?1:i==3?-1:0,i==4?1:i==5?-1:0)*e;cv+=map(p+d).x;}cv=cv/e*.5;float nz=fbm(q*7.,5),fine=noise(q*60.);float w=smoothstep(.5,.62,cv*.62+nz*.62-.06*fine);w=max(w,smoothstep(.735,.755,fbm(q*11.+3.,5)));float pr=smoothstep(.42,.52,cv*.62+nz*.62);float rust=smoothstep(.5,.7,fbm(q*16.+9.,4));
  a=mix(a*(.8+.4*fbm(q*5.,4)),vec3(.36,.12,.05),(pr-w)*.85);vec3 mt=mix(vec3(.55,.52,.48),vec3(.28,.12,.055),rust*.75);a=mix(a,mt,w);r=mix(.45+.2*nz,.32+.35*rust,w);m=w*(1.-rust*.8);n=normalize(n+w*.12*(h33(floor(q*70.))-.5));a*=mix(.6,1.,smoothstep(.1,.7,o));}
 vec3 f0=mix(vec3(.04),a,m);return a*(1.-m)*(vec3(2.3,2.05,1.7)*sat(dot(n,l))*s+studio(n,1.)*.5*o)+brdf(n,v,l,a,r,m)*vec3(3.4,3.,2.5)*s+studio(reflect(rd,n),r)*(f0+.1*pow(1.-sat(dot(n,v)),4.))*o;}`,
  },

  'gravity-weathering': {
    glsl: `
float led(vec2 p){float y=p.y;return smoothstep(.012,.0,abs(y-.3)-.022)+smoothstep(.012,.0,abs(y+.12)-.016);}
vec3 render(vec2 uv){vec2 p=uv;vec3 n=vec3(0,0,1);vec2 wn=vec2(mod(p.x+.225,.45)-.225,p.y-.09);float win=box2(wn,vec2(.1,.125));float wid=floor((p.x+.225)/.45);float sill=box2(wn-vec2(0,-.147),vec2(.13,.012));float cor=box2(vec2(p.x,p.y-.36),vec2(9.,.04)),band=box2(vec2(p.x,p.y+.2),vec2(9.,.022));
 vec3 a=vec3(.68,.6,.48)*(.95+.08*fbm(p*7.,3));float hgt=0.;hgt+=smoothstep(.006,.0,sill)+smoothstep(.006,.0,cor)*1.3+smoothstep(.006,.0,band)+smoothstep(.022,.018,abs(win-.012))*.6;
 if(p.y<-.23){vec2 b=vec2(p.x*4.2+.5*mod(floor(p.y*11.),2.),p.y*11.);vec2 f=fract(b);float j=min(min(f.x,1.-f.x)/4.2,min(f.y,1.-f.y)/11.);a=vec3(.52,.45,.37)*(.9+.2*h21(floor(b)));a*=mix(.62,1.,smoothstep(.0,.006,j));}
 float sh=1.;sh*=1.-.45*smoothstep(.05,.0,.32-p.y)*step(p.y,.32);sh*=1.-.4*smoothstep(.03,.0,-.222-p.y)*step(p.y,-.222);if(abs(wn.x)<.135)sh*=1.-.4*smoothstep(.03,.0,-.159-wn.y)*step(wn.y,-.159);
 if(ON){ // rain follows gravity: long streaks below ledges and sill ends, algae low down, sheltered zones stay pale
  float st=0.;for(int i=0;i<3;i++){float f=float(i);float x=p.x*(26.+31.*f)+f*7.;float k=pow(noise(vec2(x,f)),1.6);float L=.08+.42*h11(floor(x)+f*9.);st+=k*(exp(-max(.32-p.y,0.)/L)*step(p.y,.32)*1.05+exp(-max(-.222-p.y,0.)/(L*.7))*step(p.y,-.222)*.8)*(.62-.14*f);}
  float se=exp(-pow((abs(wn.x)-.118)*42.,2.))*exp(-max(-.15-wn.y,0.)*6.)*step(wn.y,-.15);float ss=(se*1.25+.55*noise(vec2(p.x*70.,2.))*step(abs(wn.x),.13)*exp(-max(-.155-wn.y,0.)*13.)*step(wn.y,-.155));st=st*(win<.03&&win>0.?.4:1.)+ss;st*=.7+.6*fbm(p*vec2(30.,5.),3);
  float al=smoothstep(-.12,-.5,p.y+.16*fbm(p*vec2(7.,3.),4)-.08);a=mix(a,vec3(.12,.105,.085),sat(st)*.78);a=mix(a,vec3(.17,.2,.09),al*.72*(.4+.8*fbm(p*20.,4)));float ex=smoothstep(.56,.66,fbm(p*5.+vec2(3.,8.),5));a=mix(a,vec3(.42,.35,.28),ex*.5);float cr=abs(fbm(p*4.+11.,5)-.5);a*=1.-.6*smoothstep(.006,.0,cr)*smoothstep(.45,.6,noise(p*3.));if(sill<0.||cor<0.||band<0.)a=mix(a,vec3(.2,.2,.15),.35+.4*fbm(p*vec2(40.,20.),3));}
 if(win<.0){vec2 g=wn/vec2(.1,.125);a=mix(vec3(.05,.07,.085),vec3(.5,.62,.7),smoothstep(-.2,1.4,g.x*.6+g.y+.7*sin(wid*3.)))*.8;if(abs(g.x)<.07||abs(g.y-.2)<.05||win>-.012)a=ON?vec3(.36,.36,.31)*(.7+.5*fbm(p*vec2(20.,60.),3)):vec3(.6,.57,.5);sh=1.;}
 float e=.0025;return a*sh*(.5+.28*sat(hgt)*step(0.,win)+.0*e)*mix(1.1,.8,uv.x+.5);}`,
  },

  'patina-oxidation': {
    glsl: `
vec2 map(vec3 p){vec3 q=vec3(abs(p.x),p.yz);float d=sdEll(p-vec3(0,.86,-.02),vec3(.46,.6,.42));d=smin(d,length(p-vec3(0,1.53,.1))-.36,.16);float a=atan(p.x,p.z);
 d=smin(d,sdEll(q-vec3(.24,1.83,.04),vec3(.09,.2,.07)),.07);vec3 e=q-vec3(.14,1.58,.38);e.xy=rot(-.2)*e.xy;d=smin(d,(length(e)-.13),.05);d=smax(d,-(length(e-vec3(0,0,.12))-.07),.03);d=min(d,length(e-vec3(0,0,.045))-.058);
 vec3 b=p-vec3(0,1.44,.45);d=smin(d,sdEll(b,vec3(.045,.085,.09)),.03);vec3 w=q-vec3(.44,.86,-.05);w.xy=rot(.12)*w.xy;d=smin(d,sdEll(w,vec3(.13,.5,.3)),.04);
 vec2 s=vec2(a*3.6,p.y*7.);s.x+=.5*mod(floor(s.y),2.);vec2 f=fract(s)-vec2(.5,.75);float sc=length(f*vec2(1.,.9))-.55;if(p.y<1.24&&p.y>.38)d+=.022*smoothstep(.0,.14,abs(sc))*0.-.02*smoothstep(.1,-.1,sc)*(1.-smoothstep(.9,1.24,p.y)*.6);for(int i=-1;i<2;i++)d=smin(d,sdCap(q,vec3(.19+.075*float(i),.33,.3),vec3(.19+.1*float(i),.27,.45),.035),.02);d=min(d,sdCyl(p-vec3(0,.14,.05),.13,.62)-.015);d=smax(d,-(abs(sdCyl(p-vec3(0,.14,.05),.2,.635))-.008),.01);return p.y<d*.7?vec2(p.y,0.):vec2(d*.7,1.);}
vec3 render(vec2 uv){vec3 ro=vec3(.9,1.55,3.8),rd=ray(uv,ro,vec3(0,1.,0),1.75),l=normalize(vec3(-.6,.75,.6)),v=-rd;vec3 bg=mix(vec3(.2,.17,.14),vec3(.42,.36,.29),smoothstep(.8,.0,length(uv-vec2(-.15,.1))));vec2 h=march(ro,rd,12.);if(h.x<0.)return bg;vec3 p=ro+rd*h.x,n=nrm(p);float o=occ(p,n),s=shadow(p+n*.005,l,8.);if(h.y<.5)return mix(vec3(.28,.22,.16)*(.35+.8*s)*mix(.35,1.,o),bg,smoothstep(3.6,9.,h.x));
 vec3 a=vec3(.78,.43,.19);float r=.3,m=1.;if(ON){float cav=0.;for(int i=1;i<5;i++){float t=.03*float(i);cav+=max(t-map(p+n*t).x/.7,0.)/t*.25;}float nz=fbm(p*5.,5),dr=fbm(vec3(p.x*14.,p.y*1.6,p.z*14.),4);float w=sat(smoothstep(.12,.5,cav*.95+(nz-.4)*1.1+(dr-.45)*.8+.22*n.y));vec3 g=mix(vec3(.1,.34,.28),vec3(.42,.66,.54),smoothstep(.3,.75,fbm(p*13.,4)));vec3 br=mix(vec3(.2,.1,.05),vec3(.62,.32,.13),smoothstep(.65,.25,w+nz*.4));a=mix(br,g,w);m=1.-w;r=mix(.36,.85,w);}
 vec3 f0=mix(vec3(.04),a,m),R=reflect(rd,n);return a*(1.-m)*(vec3(2.1,1.85,1.5)*sat(dot(n,l))*s+studio(n,1.)*.5*o)+brdf(n,v,l,a,r,m)*3.*s+(R.y<-.1?mix(studio(R,r),vec3(.12,.09,.07),.6):studio(R,r))*f0*mix(.2,1.,o)*mix(1.,.4,1.-m);}`,
  },

  greebling: {
    step: 0.75,
    glsl: `
float cell(vec2 p,out float id){vec2 b=vec2(1.6,1.1);vec2 i=floor(p/b),f=fract(p/b)*b;float h=h21(i+3.);for(int k=0;k<4;k++){float r=h21(i*1.7+float(k)*7.1+h*31.);if(r<.2)break;bool x=b.x>b.y*(.7+.6*r);float c=(.32+.36*r)*(x?b.x:b.y);float v=x?f.x:f.y;float s=step(c,v);if(x){f.x-=s*c;b.x=mix(c,b.x-c,s);}else{f.y-=s*c;b.y=mix(c,b.y-c,s);}h=h21(vec2(h*17.+s*3.1,r*9.+float(k)));}id=h;vec2 d=abs(f-b*.5)-b*.5+.022;return max(d.x,d.y);}
float hull(vec3 p){return p.y-.22*smoothstep(.95,.75,abs(p.x+.2))-.3*smoothstep(.42,.34,abs(p.x-.1)+.0*p.z);}
vec2 map(vec3 p){float d=hull(p)*.55;float m=1.;if(ON&&d<.3){float id;float e=cell(p.xz+vec2(.37,uK*.2),id);float H=.035+.13*id*id;vec3 q=p;float b=max(e,hull(p)-H)*.55;if(b<d){d=b;m=1.+id;}float id2;float e2=cell(p.xz*2.7+5.,id2);if(id2>.45){b=max(e2/2.7,hull(p)-H-.045*id2)*.55;if(b<d)d=b,m=2.+id2;}
  float pz=abs(mod(p.x+.03,.62)-.31);float pi=length(vec2(pz-.02,hull(p)-.1))-.018;pi=min(pi,length(vec2(pz-.07,hull(p)-.09))-.014);pi=max(pi,.42-fract(p.z*.23+floor(p.x/.62)*.37));if(pi*.55<d)d=pi*.55,m=3.5;vec2 c=vec2(fract(p.x*.9)-.5,fract(p.z*.7)-.5)/vec2(.9,.7);float dm=length(vec3(c.x,hull(p)-.07,c.y))-.1;if(h21(floor(p.xz*vec2(.9,.7))+2.)>.55&&dm*.55<d)d=dm*.55,m=1.5;}return vec2(d,m);}
vec3 render(vec2 uv){vec3 ro=vec3(1.75,1.55,2.6),rd=ray(uv,ro,vec3(.05,.12,-.55),1.35),l=normalize(vec3(-.85,.42,.12)),v=-rd;vec2 h=march(ro,rd,22.);vec3 sp=vec3(.006,.008,.014)+step(.9985,h21(floor(rd.xy*420.)))*.6;if(h.x<0.)return sp;vec3 p=ro+rd*h.x,n=nrm(p);float s=shadow(p+n*.006,l,14.),o=occ(p,n);float t=ON?fract(h.y*7.3):.5;vec3 a=mix(vec3(.34,.33,.31),vec3(.56,.53,.48),t);if(ON&&t>.86)a=vec3(.5,.17,.07);a*=.85+.25*fbm(p*7.,3);
 vec3 c=a*(vec3(3.1,2.65,2.1)*sat(dot(n,l))*s+vec3(.09,.13,.2)*o+vec3(.08,.05,.03)*sat(-n.x))+brdf(n,v,l,vec3(.05),.4,0.)*2.5*s;if(ON){vec2 w=floor(p.xz*28.);if(abs(n.y)<.4&&h21(w+floor(p.y*30.))>.93)c+=vec3(1.9,1.1,.4);}return mix(c,sp,smoothstep(5.,20.,h.x));}`,
  },

  'randomized-instancing': {
    step: 0.7,
    glsl: `
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}float gid;
vec2 mush(vec3 p,float s,float k){p/=s;float bend=.18*(k-.5);p.x-=bend*p.y*p.y;float st=sdCap(p,vec3(0),vec3(0,.55,0),.085+.03*smoothstep(.3,.0,p.y));vec3 q=p-vec3(0,.56,0);float cap=length(q*vec3(1.,1.25,1.))-.33;cap=smax(cap,-q.y-.02,.05);cap=smax(cap,-(length(q-vec3(0,-.17,0))-.3),.03);vec2 h=vec2(st,1.);return U(h,vec2(cap*.8,2.))*vec2(s,1.);}
float gr(vec2 p){return .07*fbm(p*1.6,4);}
vec2 map(vec3 p){vec2 h=vec2((p.y-gr(p.xz))*.8,0.);const float C=.62;vec2 g=p.xz/C,i=floor(g);gid=0.;for(int y=0;y<=1;y++)for(int x=0;x<=1;x++){vec2 k=i+vec2(x,y)-step(fract(g),vec2(.5));if(k.y>2.||k.y<-11.)continue;vec2 o=ON?(h22(k+4.)-.5)*.62:vec2(0);if(ON&&h21(k+21.)<.16)continue;vec2 c=(k+.5+o)*C;float s=ON?.46+.66*pow(h21(k+7.),1.5):.72;float a=ON?h21(k)*6.28:0.;vec3 q=p-vec3(c.x,gr(c)-.01,c.y);q.xz=rot(a)*q.xz;if(ON){float t=(h21(k+13.)-.5)*.42;q.xy=rot(t)*q.xy;}vec2 m=mush(q,s,ON?h21(k+17.):.5);if(m.x<h.x){h=m;gid=ON?h21(k+31.):.5;}}return h;}
vec3 render(vec2 uv){vec3 ro=vec3(.31,1.5,3.1),rd=ray(uv,ro,vec3(.31,.2,-.6),1.55),l=normalize(vec3(-.7,.62,-.25)),v=-rd;vec3 bg=vec3(.10,.13,.075);vec2 h=march(ro,rd,14.);if(h.x<0.)return bg;vec3 p=ro+rd*h.x;map(p);float id=gid;vec3 n=nrm(p);float s=shadow(p+n*.01,l,9.),o=occ(p,n);vec3 a;
 if(h.y<.5){a=mix(vec3(.05,.085,.025),vec3(.17,.2,.06),fbm(p.xz*13.,4));a=mix(a,vec3(.16,.09,.045),smoothstep(.5,.7,fbm(p.xz*3.+8.,4)));}else if(h.y<1.5)a=vec3(.74,.64,.48);else{a=mix(vec3(.56,.07,.035),vec3(.68,.26,.05),ON?id:.25);vec3 d=n;vec2 w=vec2(atan(d.x,d.z)*2.2,acos(sat(d.y))*3.4)+id*9.;vec2 f=fract(w)-.5-.3*(h22(floor(w))-.5);if(n.y>.1&&length(f)<.19+.09*h21(floor(w)+4.))a=vec3(.86,.78,.64);if(n.y<-.2)a=vec3(.7,.58,.42);}
 vec3 c=a*(vec3(2.6,2.05,1.35)*(.8*sat(dot(n,l))+.2*sat(dot(n,l)*.5+.5))*mix(.18,1.,s)+vec3(.26,.33,.3)*o)+(h.y>1.5?brdf(n,v,l,vec3(.05),.32,0.)*3.*s:vec3(0));return mix(c,bg,smoothstep(3.5,10.5,h.x));}`,
  },

  'stochastic-hex-tiling': {
    glsl: `
// one small exemplar of forest floor, repeated; the after blends three randomly offset, rotated hex patches
vec3 tile(vec2 p){p=fract(p);vec3 c=vec3(.1,.075,.045);vec2 P=vec2(6.);float n=0.;for(int k=0;k<4;k++){float s=6.*pow(2.,float(k));vec2 i=floor(p*s),f=fract(p*s);f=f*f*(3.-2.*f);
  #define V(o) h21(mod(i+o,s)+float(k)*7.)
  n+=mix(mix(V(vec2(0)),V(vec2(1,0)),f.x),mix(V(vec2(0,1)),V(vec2(1,1)),f.x),f.y)*pow(.55,float(k));}
 c=mix(c,vec3(.17,.23,.06),smoothstep(.85,1.4,n));c*=.6+.55*n;
 for(int i=0;i<26;i++){float f=float(i);vec2 q=h22(vec2(f,3.));vec2 d=fract(p-q+.5)-.5;d=rot(f*2.4)*d;float L=.05+.045*h11(f);float w=.34*(1.-pow(abs(d.x)/L,2.));float e=abs(d.y)-w*L;if(abs(d.x)<L&&e<0.){vec3 k=h11(f+5.)<.25?vec3(.78,.42,.07):h11(f+5.)<.5?vec3(.55,.17,.045):h11(f+5.)<.75?vec3(.35,.2,.09):vec3(.6,.5,.15);c=k*(.75+.45*step(0.,d.y))*(1.-.4*smoothstep(.004,.0,abs(d.y)));}else if(abs(d.x-.006)<L&&abs(d.y+.012)-w*L<0.)c*=.62;}
 vec2 d=fract(p-vec2(.3,.62)+.5)-.5;float r=length(d*vec2(1.,1.25));if(r<.085)c=mix(vec3(.62,.6,.55),vec3(.3,.28,.26),smoothstep(-.06,.08,d.x-d.y))*(.85+.3*noise(p*70.));else if(length((d-vec2(.012,-.014))*vec2(1.,1.25))<.09)c*=.5;return c;}
vec3 render(vec2 uv){vec3 rd=normalize(vec3(uv.x,uv.y-.62,-1.05));vec2 p=vec2(0,1.55)+rd.xz*(1.7/-rd.y);p*=.92;vec3 c;if(!ON)c=tile(p);else{mat2 M=mat2(1.,0.,-.57735,1.1547);vec2 s=M*p*1.9;vec2 i=floor(s);vec3 b=vec3(fract(s),0.);b.z=1.-b.x-b.y;vec2 v1,v2,v3;vec3 w;if(b.z>0.){w=b.zyx;v1=i;v2=i+vec2(0,1);v3=i+vec2(1,0);}else{w=vec3(-b.z,1.-b.y,1.-b.x);v1=i+vec2(1);v2=i+vec2(1,0);v3=i+vec2(0,1);}
  vec3 t1=tile(rot(h21(v1)*6.28)*p+h22(v1)),t2=tile(rot(h21(v2)*6.28)*p+h22(v2)),t3=tile(rot(h21(v3)*6.28)*p+h22(v3));w*=mix(vec3(1),vec3(lum(t1),lum(t2),lum(t3))*2.,.6);w=pow(w,vec3(7.));w/=w.x+w.y+w.z;c=t1*w.x+t2*w.y+t3*w.z;}
 float d=1.7/-rd.y;return mix(vec3(lum(c)),c,.72)*vec3(1.75,1.4,1.15)*mix(1.,.55,smoothstep(1.6,5.,d))+vec3(.05,.045,.035)*smoothstep(2.,5.,d);}`,
  },

  'dust-accumulation': {
    glsl: `
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float bk(vec3 p,vec3 b){float d=sdBox(p,b);vec3 q=p-vec3(.03,0,0);float pg=sdBox(q,b-vec3(.0,.022,.028));return max(d-.008,-max(-pg-.0,.0)*0.-9.);}
vec2 map(vec3 p){vec2 h=vec2(p.y,0.);vec3 q=p-vec3(-.45,.1,0);q.xz=rot(.18)*q.xz;h=U(h,vec2(sdBox(q,vec3(.62,.09,.42))-.012,1.));q=p-vec3(-.42,.29,.02);q.xz=rot(-.12)*q.xz;h=U(h,vec2(sdBox(q,vec3(.55,.075,.38))-.012,2.));q=p-vec3(-.5,.45,-.02);q.xz=rot(.3)*q.xz;h=U(h,vec2(sdBox(q,vec3(.48,.06,.34))-.012,3.));
 q=p-vec3(-.5,.76,0);float gl=length(q)-.24;h=U(h,vec2(gl,4.));h=U(h,vec2(sdTor((q.xzy),.285,.016),5.));h=U(h,vec2(sdCyl(p-vec3(-.5,.53,0),.02,.16)-.01,5.));
 q=p-vec3(.72,0,.1);float y=q.y;float r=.24*smoothstep(.0,.03,y)*0.+mix(.25,.045,smoothstep(.0,.16,y));r=y>.62?.045+.16*smoothstep(.62,.74,y):r;h=U(h,vec2((max(length(q.xz)-r,abs(y-.38)-.38))*.62,5.));h=U(h,vec2(sdCyl(q-vec3(0,.98,0),.24,.085)-.01,6.));return h;}
vec3 render(vec2 uv){vec3 ro=vec3(.35,1.65,3.5),rd=ray(uv,ro,vec3(.03,.48,0),2.),l=normalize(vec3(-.7,.7,.2)),v=-rd;vec3 bg=mix(vec3(.12,.1,.085),vec3(.27,.22,.17),uv.y+.5);vec2 h=march(ro,rd,12.);if(h.x<0.)return bg;vec3 p=ro+rd*h.x,n=nrm(p);float o=occ(p,n),s=shadow(p+n*.004,l,9.);vec3 a;float r=.35,m=0.;
 if(h.y<.5){a=mix(vec3(.2,.085,.04),vec3(.1,.04,.02),fbm(vec2(p.x*2.,p.z*26.),4));r=.22;}else if(h.y<3.5){a=h.y<1.5?vec3(.24,.05,.04):h.y<2.5?vec3(.05,.14,.13):vec3(.3,.19,.07);if(n.x>.6||n.z>.6){float y=h.y<1.5?(p.y-.1)/.09:h.y<2.5?(p.y-.29)/.075:(p.y-.45)/.06;if(n.x>.6&&abs(y)<.75)a=vec3(.72,.62,.45)*(.8+.3*noise(vec2(p.y*300.,1.)));else if(abs(abs(y)-.55)<.12)a=vec3(.65,.45,.16);}}
 else if(h.y<4.5){vec3 q=p-vec3(-.5,.76,0);float f=fbm(q*4.6+2.3,5);a=f>.47?mix(vec3(.62,.46,.2),vec3(.42,.36,.14),smoothstep(.5,.62,f)):vec3(.09,.25,.29);if(abs(fract(atan(q.x,q.z)*1.91)-.5)>.48||abs(fract(q.y*9.)-.5)>.47)a*=.75;r=.2;}else if(h.y<5.5){a=vec3(.82,.56,.22);r=.22;m=1.;}else{a=vec3(.8,.73,.58);r=.4;}
 float d=0.;if(ON){float up=smoothstep(.25,.9,n.y+.35*(fbm(p*9.,4)-.5));float sh=smoothstep(.2,.8,o);d=up*(.72+.28*fbm(p*24.,4));d=max(d,(1.-sh)*.4*sat(n.y+.6));float sp=step(.965,h21(floor(p.xz*160.)))*up;d=sat(d*.86+sp*.2);if(h.y<.5){float w=smoothstep(.012,-.01,box2(rot(.35)*(p.xz-vec2(.12,.82)),vec2(.2,.028)));d*=1.-.85*w*(.7+.3*noise(p*40.));}
  a=mix(a,vec3(.34,.31,.27),d*(h.y<.5?.62:.86));r=mix(r,.95,d);m*=1.-d;}
 vec3 f0=mix(vec3(.04),a,m);return a*(1.-m)*(vec3(2.1,1.8,1.4)*sat(dot(n,l))*s+studio(n,1.)*.45*o)+brdf(n,v,l,a,r,m)*vec3(3.6,3.1,2.4)*s*(1.-d*.8)+studio(reflect(rd,n),r)*(f0+.35*pow(1.-sat(dot(n,v)),5.))*mix(.3,1.,o)*(1.-d*.85)+vec3(.25,.22,.18)*d*pow(1.-sat(dot(n,v)),3.)*.6;}`,
  },

  'edge-beveling': {
    glsl: `
float b(vec3 p,vec3 c,vec3 s,float a){p-=c;p.xz=rot(a)*p.xz;float r=ON?.05:.0002;return sdBox(p,s-r)-r;}
vec2 map(vec3 p){vec2 h=vec2(p.y,0.);float d=b(p,vec3(-.55,.42,-.1),vec3(.42),.5);if(d<h.x)h=vec2(d,1.);d=b(p,vec3(.55,.3,.15),vec3(.5,.3,.34),-.35);if(d<h.x)h=vec2(d,2.);d=b(p,vec3(.5,.84,.1),vec3(.24),.25);if(d<h.x)h=vec2(d,3.);d=b(p,vec3(-.02,.13,.95),vec3(.24,.13,.13),.85);if(d<h.x)h=vec2(d,4.);d=b(p,vec3(-.55,1.02,-.1),vec3(.3,.18,.3),.15);if(d<h.x)h=vec2(d,5.);return h;}
vec3 render(vec2 uv){vec3 ro=vec3(.35,1.75,4.2),rd=ray(uv,ro,vec3(0,.52,0),1.95),l=normalize(vec3(-.55,.85,.42)),v=-rd;vec3 bg=mix(vec3(.4,.33,.27),vec3(.6,.51,.42),uv.y+.5);vec2 h=march(ro,rd,12.);if(h.x<0.)return bg;vec3 p=ro+rd*h.x,n=nrm(p);float o=occ(p,n),s=shadow(p+n*.004,l,10.);if(h.y<.5)return mix(vec3(.5,.41,.33)*(.3+.85*s)*mix(.35,1.,o),bg,smoothstep(4.2,10.,h.x));
 vec3 a=h.y<1.5?vec3(.1,.2,.24):h.y<2.5?vec3(.52,.13,.07):h.y<3.5?vec3(.72,.5,.18):h.y<4.5?vec3(.68,.6,.47):vec3(.62,.55,.44);float r=.3;return a*(vec3(1.9,1.65,1.35)*sat(dot(n,l))*s+studio(n,1.)*.42*o)+brdf(n,v,l,vec3(.05),r,0.)*vec3(4.)*s+studio(reflect(rd,n),r)*(.045+.4*pow(1.-sat(dot(n,v)),5.))*o;}`,
  },
};
