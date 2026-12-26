// Shader plates for materials. Most sit on the same photographic sweep so that only the material changes.
const SWEEP = `
vec3 floorCol(vec3 p,vec3 base,float sh,float ao){float d=length(p.xz);return base*(.35+.75*sh)*mix(.45,1.,ao)*(1.-.035*d);}
`;

export default {
  'microfacet-pbr': {
    glsl: `${SWEEP}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float vase(vec3 p){float y=p.y,r=.3+.24*sin(y*2.5+.35)-.12*smoothstep(.9,1.5,y)+.12*smoothstep(1.42,1.62,y);r=max(r,.13+.13*smoothstep(1.3,1.6,y));return max(length(p.xz)-r,abs(y-.8)-.8)*.7;}
vec2 map(vec3 p){vec2 h=vec2(p.y,0.);h=U(h,vec2(vase(p-vec3(-.75,0,0)),1.));h=U(h,vec2(length(p-vec3(.42,.55,.25))-.55,2.));h=U(h,vec2(length(p-vec3(1.25,.34,.85))-.34,3.));return h;}
vec3 render(vec2 uv){vec3 ro=vec3(.35,1.5,4.6),rd=ray(uv,ro,vec3(.12,.68,.2),1.75),l=normalize(vec3(-.9,1.,.55));
 vec3 bg=mix(vec3(.3,.22,.17),vec3(.5,.4,.32),uv.y+.5);vec2 h=march(ro,rd,16.);if(h.x<0.)return bg;
 vec3 p=ro+rd*h.x,n=nrm(p),v=-rd;float o=occ(p,n),s=shadow(p+n*.004,l,7.);if(h.y<.5)return mix(floorCol(p,vec3(.46,.37,.3),s,o),bg,smoothstep(4.5,13.,h.x));
 vec3 a;float r,m;if(h.y<1.5){float band=smoothstep(.0,.02,sin(p.y*9.+.6*sin(atan(p.x+.75,p.z)*6.)));a=mix(vec3(.72,.66,.56),vec3(.05,.13,.2),band);r=.16;m=0.;}
 else if(h.y<2.5){a=vec3(1.,.66,.28);r=.2+.12*fbm(p*7.,4);m=1.;}else{a=vec3(.95,.52,.38);r=.42;m=1.;}
 if(!ON){float k=pow(sat(dot(n,normalize(l+v))),28.);return a*(.3+.75*sat(dot(n,l))*s)+vec3(.75)*k*s;}
 vec3 R=reflect(rd,n),f0=mix(vec3(.045),a,m),F=f0+(max(vec3(1.-r),f0)-f0)*pow(1.-sat(dot(n,v)),5.);
 return a*(1.-m)*(studio(n,1.)*.42*o+1.4*sat(dot(n,l))*s/PI)+studio(R,r)*F*mix(o,1.,.35)+brdf(n,v,l,a,max(r,.12),m)*1.6*s;}`,
  },

  'subsurface-scattering': {
    glsl: `
vec2 map(vec3 p){vec3 q=vec3(abs(p.x),p.yz);float d=sdEll(p-vec3(0,.62,0),vec3(.43,.5,.36));
 d=smin(d,length(p-vec3(0,1.3,.03))-.33,.14);d=smin(d,length(q-vec3(.25,1.57,0.))-.13,.08);d=smin(d,sdEll(p-vec3(0,1.21,.3),vec3(.15,.12,.12)),.08);
 d=smin(d,sdCap(q,vec3(.3,.88,.1),vec3(.5,.68,.36),.125),.09);d=smin(d,sdCap(q,vec3(.22,.24,.1),vec3(.33,.17,.46),.165),.1);
 d=smax(d,-(length(q-vec3(.11,1.38,.34))-.045),.02);return p.y<d?vec2(p.y,0.):vec2(d,1.);}
vec3 render(vec2 uv){vec3 ro=vec3(-.9,1.15,4.1),rd=ray(uv,ro,vec3(0,.83,0),1.85),l=normalize(vec3(.75,.55,-1.));
 vec3 bg=mix(vec3(.16,.1,.09),vec3(.42,.28,.2),smoothstep(.9,.0,length(uv-vec2(.32,.12))));vec2 h=march(ro,rd,14.);if(h.x<0.)return bg;
 vec3 p=ro+rd*h.x,n=nrm(p),v=-rd;float s=shadow(p+n*.004,l,10.),o=occ(p,n);
 if(h.y<.5){vec3 f=vec3(.34,.23,.17)*(.22+1.5*s*.7)*mix(.5,1.,o);if(ON){float g=exp(-3.2*length(p.xz-vec2(-.35,.5)));f+=vec3(.95,.12,.05)*g*.55;}return mix(f,bg,smoothstep(4.,11.,h.x));}
 vec3 a=vec3(.86,.12,.07);vec3 sp=vec3(1.)*pow(sat(dot(reflect(rd,n),normalize(vec3(-.5,.9,.6)))),60.)*.9+studio(reflect(rd,n),.12)*(.03+.3*pow(1.-sat(dot(n,v)),5.));
 vec3 dif=a*(vec3(.34,.3,.3)*o+1.7*sat(dot(n,l))*s+.38*sat(dot(n,normalize(vec3(-.6,.8,.7)))));
 if(!ON)return dif+sp;
 // march toward the light through the body, accumulating thickness, then attenuate per channel
 float th=0.;for(int i=0;i<24;i++){float t=.03+float(i)*.05;th+=max(-map(p-n*.02+normalize(l+.35*(h33(p*91.+float(i))-.5))*t).x,0.)*.05*9.;}
 vec3 T=exp(-th*vec3(.32,2.1,2.9));float wrap=sat((dot(n,l)+.55)/1.55);
 float eye=smoothstep(.02,.0,length(vec3(abs(p.x),p.yz)-vec3(.11,1.38,.34))-.05);
 return a*(vec3(.2,.16,.16)*o+.6*wrap)+vec3(1.7,.3,.15)*T*(1.05-.35*eye)+sp;}`,
  },

  'procedural-texturing': {
    glsl: `
float ring;vec4 wood(vec3 p,float id){p+=vec3(id*3.7,id*1.3,id*7.1);float w=.22*(fbm(p*vec3(.35,1.2,1.2),3)-.5);
 vec2 k=vec2(p.x-floor(p.x/3.1+.5)*3.1+.4*sin(id*9.),p.z-id*3.7*0.-7.1*id-.12*sin(id*5.));float kd=length(k*vec2(.55,1.1));float knot=exp(-kd*kd*26.);
 float r=length(vec2(p.z*1.05-id*7.4-.8,p.y+.9))+w+.05*noise(p*vec3(1.,6.,6.))+knot*.34;float g=fract(r*11.);ring=smoothstep(0.,.75,g)*smoothstep(1.,.86,g);
 float fib=fbm(vec2(p.x*2.2,p.z*85.+w*40.),4),pore=smoothstep(.66,.8,noise(vec2(p.x*7.,p.z*190.)));
 vec3 c=mix(vec3(.56,.31,.135),vec3(.27,.12,.05),ring*.75+.25*fib);c*=.72+.5*fib;c=mix(c,vec3(.1,.04,.018),smoothstep(.25,.95,knot)*.85);c*=1.-.45*pore;c*=.8+.4*h11(id*3.3);
 return vec4(c,.34+.35*ring+.2*pore);}
vec3 render(vec2 uv){vec3 ro=vec3(.1,1.55,1.75),rd=ray(uv,ro,vec3(0,0,-.05),1.55),l=normalize(vec3(-.55,.6,-.75)),v=-rd;float t=-ro.y/rd.y;vec3 p=ro+rd*t;
 float pl=p.z/.42,id=floor(pl),f=fract(pl);vec3 n=vec3(0,1,0);float gap=smoothstep(.0,.018,f)*smoothstep(1.,.982,f);
 vec4 w=vec4(.42,.215,.095,.5);
 if(ON){w=wood(p,id);float r0=ring;vec4 a=wood(p+vec3(.004,0,0),id),b=wood(p+vec3(0,0,.004),id);n=normalize(vec3((a.w-w.w)*.7,1.,(b.w-w.w)*.7));}
 vec3 c=w.rgb*(vec3(1.15,.95,.75)*sat(dot(n,l))+vec3(.16,.18,.22));vec3 R=reflect(rd,n);
 c+=brdf(n,v,l,vec3(.05),w.w,0.)*1.5+studio(R*vec3(1,1,-1),w.w)*.02;c*=mix(.12,1.,gap);
 float g=length(uv-vec2(-.1,.05));return c*(1.12-.75*g*g);}`,
  },

  'anisotropic-reflection': {
    glsl: `
vec3 render(vec2 uv){vec3 ro=vec3(0,2.7,2.35),rd=ray(uv,ro,vec3(0,.0,.02),2.15),v=-rd;float t=-ro.y/rd.y;vec3 p=ro+rd*t;float r=length(p.xz);
 vec3 bg=vec3(.2,.105,.06)*(1.1-.35*length(uv));float sh=smoothstep(1.02,1.35,length(p.xz-vec2(.06,.08)));bg*=mix(.25,1.,sh);
 float w=fbm(vec2(p.x*3.,p.z*50.),4);bg*=.75+.5*w;if(r>1.05)return bg;
 vec3 n=vec3(0,1,0);vec2 d=p.xz/max(r,1e-3);float rim=smoothstep(.95,1.0,r)+smoothstep(.31,.29,r)*smoothstep(.25,.27,r);n=normalize(vec3(d.x*rim*.8,1.,d.y*rim*.8));
 vec3 T=vec3(-d.y,0,d.x),B=cross(n,T);vec3 c=vec3(0);float scr=h11(floor(r*420.))*.6+.4*h11(floor(r*170.)+9.);
 vec3 f0=vec3(.93,.87,.8);
 for(int i=0;i<4;i++){vec3 l=normalize(i==0?vec3(-.9,1.5,-.6):i==1?vec3(.95,1.2,-.35):i==2?vec3(.1,1.4,-1.5):vec3(-.2,1.2,1.4));vec3 k=i==0?vec3(1.9,1.7,1.4):i==1?vec3(.75,.9,1.1):vec3(.45,.43,.4);
  vec3 hh=normalize(l+v);float nh=sat(dot(n,hh)),th=dot(T,hh),bh=dot(B,hh),nl=sat(dot(n,l));
  float ax=ON?.055:.27,ay=ON?.62*(.8+.4*scr):.27;float q=th*th/(ax*ax)+bh*bh/(ay*ay)+nh*nh;c+=k*f0*nl*(1./(PI*ax*ay*q*q))*.3;}
 c+=f0*(ON?.07+.05*scr:.1);if(ON)c*=.8+.35*scr;
 if(r<.27)c*=.9;c*=1.-.8*smoothstep(.012,.0,abs(r-.285));c*=smoothstep(1.05,1.03,r)*.5+.5;return c;}`,
  },

  'clearcoat-layering': {
    glsl: `
vec2 map(vec3 p){vec3 q=p-vec3(0,.6,0);q.x=abs(q.x);float d=sdEll(q,vec3(1.25,.52,.72));d=smin(d,sdEll(q-vec3(0,.34,-.06),vec3(.7,.34,.5)),.32);
 d=smax(d,-(length((q-vec3(.8,-.36,.62))*vec3(1,1,.7))-.34),.05);float crease=abs(q.y-.12-.06*q.x*q.x);d+=.014*smoothstep(.05,.0,crease)*smoothstep(.2,.5,p.z);return p.y<d?vec2(p.y,0.):vec2(d,1.);}
vec3 room(vec3 d,float r){vec3 c=studio(d,r);float e=mix(.02,1.,r);for(int i=0;i<3;i++){float y=.28+.2*float(i);c+=vec3(1.,.95,.88)*1.8*smoothstep(e*.2,-e*.2,abs(d.y-y)-.028)*smoothstep(e,-e,abs(d.x+.1)-.85)*step(0.,d.y)/(1.+3.*r);}return c;}
vec3 render(vec2 uv){vec3 ro=vec3(1.6,1.25,4.1),rd=ray(uv,ro,vec3(0,.52,0),1.9),l=normalize(vec3(-.5,1.,.5)),v=-rd;
 vec3 bg=mix(vec3(.2,.19,.18),vec3(.42,.39,.35),uv.y+.5);vec2 h=march(ro,rd,14.);if(h.x<0.)return bg;vec3 p=ro+rd*h.x,n=nrm(p);float o=occ(p,n),s=shadow(p+n*.004,l,5.);
 if(h.y<.5)return mix(vec3(.3,.28,.26)*(.3+.7*s)*mix(.3,1.,o),bg,smoothstep(4.,11.,h.x));
 vec3 a=vec3(.52,.03,.035);vec3 fl=normalize(n+.55*(h33(floor(p*150.))-.5));float sp=pow(sat(dot(fl,normalize(l+v))),70.);
 vec3 base=a*(studio(n,1.)*.55*o+1.1*sat(dot(n,l))*s)+vec3(1.,.42,.32)*(brdf(n,v,l,vec3(.6,.1,.08),.55,1.)+sp*.7*h31(floor(p*150.)))*s;
 if(!ON)return base;float F=.04+.96*pow(1.-sat(dot(n,v)),5.);return base*(1.-F)*.92+room(reflect(rd,n),0.)*(F+.035)*mix(.5,1.,o)*1.5;}`,
  },

  'thin-film-interference': {
    live: true, still: 2,
    glsl: `
vec3 film(float cosT,float d){float s2=(1.-cosT*cosT)/(1.33*1.33);float ph=4.*PI*1.33*d*sqrt(1.-s2);vec3 c=.5-.5*cos(ph/vec3(650.,532.,450.));return c;}
vec3 env(vec3 d){vec3 c=mix(vec3(.24,.2,.17),vec3(.75,.72,.68),sat(d.y*.5+.5));vec2 q=d.xy/max(abs(d.z),.15);float w=smoothstep(.05,-.05,box2(q-vec2(-.55,.65),vec2(.3,.4)));w*=1.-smoothstep(.03,.01,abs(q.x+.55))-smoothstep(.03,.01,abs(q.y-.65))*.8;return c+vec3(2.6)*sat(w)*step(0.,d.z);}
vec3 bub(vec2 uv,vec2 c,float r,vec3 bg,float id){vec2 q=(uv-c)/r;float d=dot(q,q);if(d>1.)return bg;float z=sqrt(1.-d);vec3 n=vec3(q,z);float F=.04+.75*pow(1.-z,2.6);vec3 col=bg*(1.-F*.6);
 for(int i=0;i<2;i++){vec3 m=i==0?n:vec3(-n.xy,n.z);vec3 R=reflect(vec3(0,0,-1),m);if(i==1)R=vec3(-R.xy,R.z);
  float flow=fbm(vec3(n.xy*1.7+vec2(0,uT*.06),id+uT*.05),4),th=230.+470.*(1.-(q.y*.5+.5))+420.*(flow-.4);vec3 k=ON?film(z,th)*vec3(1.9,1.75,1.9):vec3(.55);
  col+=k*env(R)*(F+.05)*(i==0?1.:.55);}
 return col;}
vec3 render(vec2 uv){vec3 bg=mix(vec3(.075,.1,.12),vec3(.2,.24,.25),smoothstep(-.5,.6,uv.y+uv.x*.35));bg+=.05*vec3(1.,.8,.5)*smoothstep(.7,.0,length(uv-vec2(-.4,.4)));
 vec2 w=vec2(sin(uT*.5),cos(uT*.4))*.006;vec3 c=bub(uv,vec2(.47,.27)+w.yx,.1,bg,3.);c=bub(uv,vec2(-.44,-.3)-w,.13,c,7.);c=bub(uv,vec2(.02,-.0)+w,.37,c,1.);return bub(uv,vec2(.5,-.33)-w.yx,.07,c,11.);}`,
  },

  'fabric-sheen': {
    glsl: `
float fold(vec3 p){float a=atan(p.z,p.x),r=length(p.xz);return .035*sin(a*8.)*smoothstep(.05,.35,r)*smoothstep(1.1,.55,r);}
vec2 map(vec3 p){vec3 q=p-vec3(0,.5,0);vec3 e=vec3(1.02,.36,.86);vec3 w=pow(abs(q/e),vec3(2.6));float d=(pow(w.x+w.y+w.z,1./2.6)-1.)*.36;
 float r=length(q.xz);d+=.17*exp(-r*r*16.)*step(0.,q.y)+fold(q)*step(0.,q.y);float b=length((q-vec3(0,.215,0))*vec3(1,1.7,1))-.085;vec2 h=vec2(d*.8,1.);if(b*.55<h.x)h=vec2(b*.55,1.);
 float pipe=abs(q.y)-.0;float ring=length(vec2(pow(pow(abs(q.x/e.x),2.6)+pow(abs(q.z/e.z),2.6),1./2.6)-1.,q.y))*.8-.035;if(ring*.8<h.x)h=vec2(ring*.8,2.);
 return p.y<h.x?vec2(p.y,0.):h;}
vec3 render(vec2 uv){vec3 ro=vec3(.6,2.0,3.4),rd=ray(uv,ro,vec3(0,.42,0),1.75),l=normalize(vec3(-.8,.65,-.35)),v=-rd;
 vec3 bg=mix(vec3(.48,.37,.28),vec3(.68,.56,.44),uv.y+.5);vec2 h=march(ro,rd,12.);if(h.x<0.)return bg;vec3 p=ro+rd*h.x,n=nrm(p);float o=occ(p,n),s=shadow(p+n*.006,l,6.);
 if(h.y<.5)return mix(vec3(.58,.46,.36)*(.3+.9*s)*mix(.35,1.,o),bg,smoothstep(3.,9.,h.x));
 vec3 a=h.y>1.5?vec3(.5,.3,.08):vec3(.02,.13,.12);vec3 fz=n;if(ON)fz=normalize(n+.35*(h33(floor(p*240.))-.5));vec3 c=a*(vec3(2.1,1.9,1.6)*sat(dot(fz,l))*s+vec3(.5,.5,.55)*o*(.55+.45*n.y));
 if(!ON||h.y>1.5)return c;
 // Charlie distribution (inverted Gaussian) with Ashikhmin visibility
 for(int i=0;i<3;i++){vec3 L=i==0?l:i==1?normalize(vec3(.9,.5,-.5)):normalize(vec3(-.2,.9,.9));float nh=sat(dot(fz,normalize(L+v))),nl=sat(dot(fz,L)),nv=sat(dot(fz,v)),r=.38;
  float D=(2.+1./r)*pow(sat(1.-nh*nh),.5/r)/(2.*PI),V=1./(4.*(nl+nv-nl*nv)+.02);c+=vec3(.3,.8,.7)*D*V*nl*(i==0?3.2*s:1.5*o);}
 return c+vec3(.1,.32,.28)*pow(1.-sat(dot(n,v)),2.5)*o;}`,
  },

  'normal-mapping': {
    glsl: `
float petal(vec2 p,float n,float r){float a=atan(p.y,p.x),d=length(p);float k=abs(cos(a*n*.5));return smoothstep(.03,-.05,d-r*(.55+.45*k));}
float hh(vec2 p){vec2 q=p;float b=box2(q,vec2(.86));float f=smoothstep(.0,.03,abs(b+.09)-.028)*0.;float h=0.;h=max(h,.55*smoothstep(.055,.0,abs(b+.1)-.0));
 h=max(h,.8*petal(q,8.,.62)*(.55+.45*smoothstep(.0,.5,length(q))));h=max(h,.95*petal(q*rot(.39),8.,.4));h=max(h,smoothstep(.15,.02,length(q))*1.1);
 float a=atan(q.y,q.x);h-=.18*smoothstep(.02,.0,abs(sin(a*4.))*length(q))*step(length(q),.6);vec2 c=abs(q)-.68;h=max(h,.6*petal(c,4.,.15));return h+.03*fbm(p*18.,4);}
vec3 render(vec2 uv){vec3 ro=vec3(0,0,2.6),rd=ray(uv,ro,vec3(0),1.7);rd.xy*=1.;vec3 no=normalize(vec3(.0,.0,1.));float t=2.6/-rd.z;vec3 p=ro+rd*t;vec2 g=p.xy*1.35;vec2 id=floor(g/2.+.5),q=g-id*2.;
 vec3 n=no;float joint=smoothstep(.985,.965,max(abs(q.x),abs(q.y)));float h=hh(q);if(ON){float e=.006;n=normalize(vec3(-(hh(q+vec2(e,0))-h)/e*.22,-(hh(q+vec2(0,e))-h)/e*.22,1.));}
 vec3 a=vec3(.6,.33,.2)*(.82+.36*fbm(g*3.+id*7.,4));a=mix(a,vec3(.33,.16,.09),.55*fbm(g*7.+4.,3)*fbm(g*2.,2)*2.);a=mix(vec3(.2,.15,.12),a,joint);
 vec3 l=normalize(vec3(-1.6,1.3,1.1)-p*.75),v=-rd;float at=2.6/(1.+.55*dot(p-vec3(-1.2,.9,0),p-vec3(-1.2,.9,0)));
 return a*(vec3(2.4,2.05,1.6)*sat(dot(n,l))*at+vec3(.13,.15,.2))+brdf(n,v,l,vec3(.05),.48,0.)*at*2.2;}`,
  },

  'parallax-occlusion-mapping': {
    glsl: `
float hs(vec2 p){p*=1.9;p.x+=.5*mod(floor(p.y*1.35),2.);vec2 s=p*vec2(1.,1.35),i=floor(s),f=fract(s)-.5;f+=(h22(i)-.5)*.12;float r=.4+.05*h21(i+3.);float d=pow(pow(abs(f.x)/r,3.2)+pow(abs(f.y)/r,3.2),1./3.2);
 float h=sat(1.-pow(sat(d),3.5));return h*(.78+.22*h21(i))+.05*fbm(p*9.,3)*step(d,1.)+.03*noise(p*22.);}
vec3 render(vec2 uv){vec3 ro=vec3(0,.95,1.9),rd=ray(uv,ro,vec3(0,.0,-.35),1.25),l=normalize(vec3(-.75,.42,-.62)),v=-rd;const float D=.17;
 if(rd.y>-.02)return vec3(.4);vec3 p=ro+rd*(-ro.y/rd.y);vec2 u=p.xz;float hd=1.;
 if(ON){float pr=1.;float st=1./64.;vec2 du=rd.xz/-rd.y*D;for(int i=0;i<=64;i++){hd=1.-float(i)*st;vec2 q=p.xz+du*(1.-hd);if(hs(q)>=hd){float a=hs(q)-hd,b=pr-hs(q-du*st);float k=b/(a+b+1e-5);u=q-du*st*(1.-k);hd=hs(u);break;}pr=hd;u=q;}}
 float e=.008;float h0=hs(u);vec3 n=normalize(vec3(-(hs(u+vec2(e,0))-h0)/e*D,1.,-(hs(u+vec2(0,e))-h0)/e*D));
 float s=1.;if(ON){for(int i=1;i<24;i++){float t=float(i)/24.;float y=h0+t*(1.-h0+.05);vec2 q=u+l.xz/l.y*D*(y-h0);s=min(s,1.-sat((hs(q)-y)*9.));}}
 float cav=ON?mix(.22,1.,smoothstep(.0,.6,h0)):mix(.5,1.,smoothstep(.0,.4,h0));
 vec3 a=mix(vec3(.3,.27,.24),vec3(.5,.42,.35),h21(floor(vec2(u.x*1.9+.5*mod(floor(u.y*1.9*1.35),2.),u.y*1.9*1.35))));a=mix(vec3(.13,.13,.06),a,smoothstep(.02,.35,h0));a*=.75+.5*fbm(u*14.,4);
 vec3 c=a*(vec3(3.,2.35,1.6)*sat(dot(n,l))*s+vec3(.24,.3,.42)*cav)+brdf(n,v,l,vec3(.05),.38,0.)*vec3(4.,3.2,2.2)*s;return mix(c,vec3(.62,.5,.38),smoothstep(2.2,7.5,length(p-ro))*.7);}`,
  },

  'dielectric-refraction': {
    glsl: `
float body(vec3 p){vec3 q=p-vec3(.1,.92,0);return length(q)-.78;}
vec2 map(vec3 p){float d=body(p);return p.y<d?vec2(p.y,0.):vec2(d,1.);}
vec3 world(vec3 ro,vec3 rd){float t=1e3;vec3 c=mix(vec3(.8,.62,.42),vec3(.36,.5,.55),sat(rd.y*1.5+.25));
 float tw=(-2.4-ro.z)/rd.z;if(tw>0.){vec3 p=ro+rd*tw;float st=floor(p.x*2.2);c=mix(vec3(.74,.67,.54),vec3(.28,.42,.4),mod(st,2.));c*=.93+.1*noise(p.xy*vec2(60.,3.));
   vec2 f=p.xy-vec2(-1.35,1.55);float fr=box2(f,vec2(.5,.62));if(fr<.07)c=vec3(.3,.16,.07);if(fr<0.){float y=f.y+.12*sin(f.x*5.);c=y<-.15?vec3(.18,.3,.22):y<.1+.1*sin(f.x*9.)?vec3(.45,.47,.5):vec3(.9,.7,.42);if(length(f-vec2(.15,.32))<.1)c=vec3(.95,.35,.15);}
   if(p.y<.0)c=vec3(.2);t=tw;}
 if(rd.y<0.){float tf=-ro.y/rd.y;if(tf<t&&tf>0.){vec3 p=ro+rd*tf;float w=fbm(vec2(p.x*1.5,p.z*22.),4);c=mix(vec3(.42,.23,.11),vec3(.24,.115,.05),w)*1.05;float sh=smoothstep(.2,1.15,length((p.xz-vec2(.35,.12))*vec2(.8,1.)));c*=mix(.45,1.,sh);
   if(ON){float k=exp(-14.*pow(length((p.xz-vec2(.52,.2))*vec2(.75,1.25)),2.));c+=vec3(1.4,1.25,.95)*k*.9;}}}
 return c;}
vec3 render(vec2 uv){vec3 ro=vec3(0,1.2,4.2),rd=ray(uv,ro,vec3(0,.88,0),1.75);vec3 c0=vec3(.1,.92,0),q=ro-c0;float b=dot(q,rd),di=b*b-dot(q,q)+.78*.78;if(di<0.)return world(ro,rd);
 float t=-b-sqrt(di);vec3 p=ro+rd*t,n=(p-c0)/.78;float F=.04+.96*pow(1.-sat(dot(n,-rd)),5.);vec3 refl=studio(reflect(rd,n),.02);
 if(!ON){return mix(world(ro,rd),vec3(.78,.85,.84),.22)+refl*F*.8;}
 vec3 r1=refract(rd,n,1./1.5);float len=2.*dot(-n,r1)*.78;vec3 p2=p+r1*len,n2=-(p2-c0)/.78;vec3 c;for(int i=0;i<1;i++){c=vec3(0);}
 vec3 r2=refract(r1,n2,1.5);c=world(p2,r2)*exp(-len*vec3(.22,.05,.08));return c*(1.-F)+refl*F;}`,
  },
};
