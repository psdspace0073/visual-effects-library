// Small HDR scenes used as photographic subjects by the lens, grading and compositing plates.
// Each returns scene-linear colour; the plates then apply one treatment to it.

/** Night street: shop windows, lamps and a wet road. Function: vec3 street(vec2 uv). */
export const STREET = `
vec3 lamp(vec2 p,vec2 c,float r,vec3 k){float d=length(p-c);return k*(smoothstep(r,r*.7,d)*6.+.0011/(d*d+.0012));}
vec3 facade(vec2 p){vec3 c=mix(vec3(.018,.024,.045),vec3(.07,.05,.07),smoothstep(.5,-.1,p.y));float i=floor((p.x+2.)*3.2),f=fract((p.x+2.)*3.2);float h=.16+.26*h11(i+3.);if(p.y<h){c=vec3(.028,.024,.03)*(.7+.6*h11(i));vec2 w=vec2(f*4.,(p.y+.2)*17.);vec2 g=fract(w)-.5,id=floor(w)+i*7.;if(p.y>-.06&&abs(g.x)<.27&&abs(g.y)<.33)c+=step(.52,h21(id))*mix(vec3(1.,.55,.2),vec3(.9,.75,.5),h21(id+3.))*(.35+.9*h21(id+8.));
  if(p.y<-.07&&p.y>-.2&&abs(f-.5)<.42){vec3 s=mix(vec3(1.7,.85,.3),vec3(1.4,1.1,.7),h11(i+9.));c=s*(.6+.5*smoothstep(-.2,-.07,p.y))*(.7+.5*noise(vec2(f*14.+i*9.,p.y*60.)));if(abs(f-.5)<.02)c*=.1;}if(p.y>-.085&&p.y<-.055&&abs(f-.5)<.45)c=mix(vec3(.4,.05,.04),vec3(.05,.2,.18),step(.5,h11(i+1.)));}return c;}
vec3 streetTop(vec2 p){vec3 c=facade(p);for(int i=0;i<5;i++){float s=float(i),x=-.55+.27*s+.02*s*s,y=.13-.022*s;c=mix(c,vec3(.012),smoothstep(.0055,.003,abs(p.x-x))*step(p.y,y)*step(-.24,p.y));c+=lamp(p,vec2(x,y),.02-.0022*s,vec3(1.,.62,.26));}c+=lamp(p,vec2(.52,-.17),.012,vec3(1.,.08,.04))+lamp(p,vec2(.44,-.17),.012,vec3(1.,.08,.04));c+=lamp(p,vec2(-.17,-.19),.013,vec3(1.,.95,.8))+lamp(p,vec2(-.09,-.19),.013,vec3(1.,.95,.8));return c;}
vec3 street(vec2 p){float g=-.22;if(p.y>g)return streetTop(p);float d=g-p.y;float n=fbm(vec2(p.x*5.,d*42.),4)-.45;vec2 q=vec2(p.x+n*.06*(1.+d*3.),g+d*.95+n*.05);vec3 r=vec3(0);for(int i=0;i<5;i++)r+=streetTop(q+vec2(0,(float(i)-2.)*.03*(.4+d*3.)));return r/5.*(.55-.6*d)*vec3(.85,.9,1.)+vec3(.006,.007,.01);}
`;

/** Tabletop still life. Defines map(), needs the marcher. Function: vec4 still(vec2 uv), alpha is depth. */
export const STILL = `
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 map(vec3 p){vec2 h=vec2(p.y,0.);vec3 q=p-vec3(-.55,0,-.1);float y=q.y;float r=y<.12?.2:.31-.05*y;r=mix(r,.1,smoothstep(.72,.98,y));r=max(r,.1);h=U(h,vec2(max(length(q.xz)-r,abs(y-.68)-.68)*.7-.01,1.));
 q=p-vec3(.35,.0,.1);float b=max(abs(length(q-vec3(0,.62,0))-.6)-.022,q.y-.36);b=max(b,-q.y+.02);h=U(h,vec2(b,2.));for(int i=0;i<5;i++){float a=float(i)*1.257;vec3 c=vec3(.26*cos(a),.38+.03*sin(a*2.),.26*sin(a));if(i==4)c=vec3(.02,.58,.02);h=U(h,vec2(length(q-c)-.175,3.+float(i)*.1));}
 h=U(h,vec2(length(p-vec3(-.02,.165,.75))-.165,3.2));q=p-vec3(1.05,.06,.45);q.xz=rot(.5)*q.xz;h=U(h,vec2(sdBox(q,vec3(.33,.05,.23))-.012,4.));q.y-=.115;q.xz=rot(-.35)*q.xz;h=U(h,vec2(sdBox(q,vec3(.3,.04,.21))-.012,5.));return h;}
vec4 still(vec2 uv){vec3 ro=vec3(.25,1.25,4.),rd=ray(uv,ro,vec3(.16,.5,0),1.75);vec2 h=march(ro,rd,12.);vec3 l=normalize(vec3(-.8,.65,.5));vec3 wall=vec3(.23,.27,.25)*(.55+.75*smoothstep(.9,-.6,uv.x+uv.y*.4));if(h.x<0.)return vec4(wall,12.);vec3 p=ro+rd*h.x,n=nrm(p),v=-rd,a=vec3(.5);float r=.5;
 if(h.y<.5){a=mix(vec3(.46,.28,.15),vec3(.27,.14,.07),fbm(vec2(p.x*1.5,p.z*24.),4));}else if(h.y<1.5){a=vec3(.05,.2,.21);r=.14;}else if(h.y<2.5){a=vec3(.8,.76,.68);r=.25;}else if(h.y<4.){a=mix(vec3(.86,.36,.04),vec3(.8,.22,.03),fbm(p*7.,3));r=.42;n=normalize(n+.05*(h33(floor(p*70.))-.5));}else{a=h.y<4.5?vec3(.38,.07,.06):vec3(.16,.2,.32);if(abs(n.y)<.5&&n.x*.0+n.z>.5)a=vec3(.75,.68,.54);}
 float s=shadow(p+n*.004,l,6.),o=occ(p,n);vec3 c=a*(vec3(2.7,2.25,1.7)*sat(dot(n,l))*s+vec3(.3,.35,.42)*o)+brdf(n,v,l,vec3(.05),r,0.)*vec3(5.,4.4,3.6)*s+studio(reflect(rd,n),r)*(.02+.4*pow(1.-sat(dot(n,v)),5.))*o*.5;if(h.y<.5)c=mix(c,wall,smoothstep(4.6,8.,h.x));return vec4(c,h.x);}
`;

/** Layered valley with a lake and a low sun. Function: vec3 valley(vec2 uv). */
export const VALLEY = `
float rdg(float x,float s,float f,float a){return a*(fbm(vec2(x*f+s*7.3,s*3.1),6)-.5);}
vec3 valleyTop(vec2 p){vec2 s=vec2(.23,.14);float d=length(p-s);vec3 c=mix(vec3(1.25,.72,.4),vec3(.2,.32,.52),smoothstep(-.05,.5,p.y));c+=vec3(9.,6.,3.5)*smoothstep(.032,.026,d)+vec3(1.,.55,.25)*.05/(d*d+.03)*.4;float cl=smoothstep(.5,.75,fbm(vec2(p.x*2.2+4.,p.y*9.),5))*smoothstep(-.02,.2,p.y);c=mix(c,vec3(1.35,.75,.5),cl*.55);
 for(int i=0;i<5;i++){float f=float(i);float h=.1-.045*f+rdg(p.x,f+1.,1.5+f*.5,.36-.03*f);if(p.y<h){vec3 k=mix(vec3(.72,.46,.4),vec3(.035,.06,.06),f/4.);if(i>2){float t=fbm(vec2(p.x*90.,p.y*30.),3);k*=.65+.7*t;}c=mix(k,vec3(1.,.62,.4),.35*exp(-(h-p.y)*14.)*(1.-f*.22));}}return c;}
vec3 valley(vec2 p){float g=-.2;if(p.y>g)return valleyTop(p);float d=g-p.y;float n=fbm(vec2(p.x*7.,d*70.),3)-.45;vec3 c=valleyTop(vec2(p.x+n*.05*d*6.,g+d*1.15+n*.03))*vec3(.62,.68,.74);float sh=-.44+.1*fbm(vec2(p.x*3.+2.,1.),4)+.09*smoothstep(-.1,-.66,p.x);if(p.y<sh)c=vec3(.03,.035,.025)*(.5+fbm(p*50.,3));for(int i=0;i<34;i++){float f=float(i),x=-.66+.35*h11(f+2.)*h11(f),b=-.5+.02*h11(f);float hh=.16+.16*h11(f+5.);float k=(p.y-b)/hh;x+=.05*(h11(f+8.)-.5)*k*k*3.;if(k<1.&&k>0.)c=mix(c,vec3(.02,.025,.018),smoothstep(.0035,.0015,abs(p.x-x)*(1.-.0*k)));}return c;}
`;

/** Hill village at dusk. Function: vec3 village(vec2 uv). */
export const VILLAGE = `
vec3 village(vec2 p){vec3 c=mix(vec3(.62,.42,.4),vec3(.16,.22,.38),smoothstep(-.05,.5,p.y));c=mix(c,vec3(.78,.5,.42),.6*smoothstep(.5,.72,fbm(vec2(p.x*2.+1.,p.y*8.),5)));float m=.19+.3*(fbm(vec2(p.x*1.7+8.,2.),6)-.45);if(p.y<m)c=mix(vec3(.17,.19,.28),vec3(.3,.27,.33),smoothstep(m,-.1,p.y));
 for(int r=0;r<7;r++){float f=float(r),b=.1-.085*f,sc=.062+.013*f,hill=b+.09*sin(p.x*2.2+.6)+.02*sin(p.x*7.+f);float i=floor(p.x/sc+f*.37),x=(fract(p.x/sc+f*.37)-.5)*sc;float k=h21(vec2(i,f)),k2=h21(vec2(i+9.,f+4.));float cy=b+.09*sin((i-f*.37+.5)*sc*2.2+.6)+.02*k;float w=sc*(.34+.15*k),h=sc*(.5+.5*k2);vec2 q=vec2(x,p.y-cy);
  if(p.y<hill-.012)c=mix(vec3(.1,.13,.11),vec3(.06,.085,.075),fbm(p*30.+f,3));if(k<.2){if(length((q-vec2(0,.02))*vec2(1.,.75))<sc*.42)c=vec3(.05,.085,.07)*(.7+1.1*fbm(p*70.,3))*(1.+q.x/sc);continue;}
  if(abs(q.x)<w&&q.y<h&&q.y>-sc*.7){c=mix(vec3(.4,.37,.37),vec3(.52,.44,.38),k2)*(q.x>w*.35?.62:1.)*(.9+.2*fbm(p*60.,3));vec2 g=vec2(q.x/w*1.6,(q.y)/sc*3.4);vec2 gf=fract(g)-.5;if(abs(gf.x)<.2&&abs(gf.y)<.27&&q.y>-sc*.3&&q.y<h*.85){float on=step(.42,h21(floor(g)+i*3.+f*11.));c=on>.5?vec3(1.9,1.05,.42):vec3(.09,.1,.14);}}
  float rf=h+(w*1.18-abs(q.x))*.62;if(q.y>=h&&q.y<rf&&abs(q.x)<w*1.18)c=mix(vec3(.36,.16,.12),vec3(.25,.13,.12),step(0.,q.x))*(.8+.4*noise(vec2(p.x*200.,p.y*90.)));}
 return c;}
`;

/** Interior looking out to a bright garden, about 12 stops of range. Function: vec3 windowRoom(vec2 uv). */
export const ROOM = `
vec3 outside(vec2 p){vec3 c=mix(vec3(9.,8.6,7.6),vec3(3.6,5.6,9.),smoothstep(-.05,.35,p.y));float cl=smoothstep(.45,.7,fbm(p*vec2(4.,7.)+2.,5));c=mix(c,vec3(13.,12.4,11.4),cl);float h=.02+.09*fbm(vec2(p.x*4.,1.),5);if(p.y<h)c=mix(vec3(2.4,3.,1.5),vec3(1.2,1.9,.6),fbm(p*30.,4));if(p.y<-.07)c=mix(vec3(3.4,3.6,1.1),vec3(1.6,2.4,.5),fbm(vec2(p.x*60.,p.y*20.),4));vec2 t=p-vec2(.13,.03);float cr=length(t*vec2(1.,1.1)-vec2(0,.07))-.1-.03*fbm(p*26.,3);if(cr<0.)c=mix(vec3(.5,.9,.2),vec3(3.2,3.9,1.),smoothstep(.35,.7,fbm(p*40.,4)+(t.y-t.x)*1.5));if(abs(t.x)<.008&&t.y<.02&&t.y>-.1)c=vec3(.5,.35,.2);return c;}
vec3 windowRoom(vec2 p){vec2 w=p-vec2(.08,.08);float d=box2(w,vec2(.27,.27));vec3 c;if(d<0.){c=outside(p);if(abs(w.x)<.008||abs(w.y-.04)<.008)c=vec3(.5,.42,.34);return c;}
 float g=.22/(.12+dot(w,w)*3.2);c=vec3(.2,.155,.115)*g*(.93+.12*fbm(p*18.,3));if(d<.032)c=vec3(.42,.34,.26)*g*(.75+.5*step(.016,d));if(p.y<-.25&&p.y>-.285&&abs(w.x)<.35)c=vec3(1.4,1.1,.8)*g*.8;
 if(p.y<-.33){float z=.11/(-p.y-.22);vec2 f=vec2((p.x-.08)*z*3.,z*3.);c=vec3(.19,.1,.05)*(.6+.6*noise(vec2(f.x*2.,f.y*30.)))*.9;float sx=(p.x-.08)*z*1.3+.05;float lit=smoothstep(.02,-.02,abs(sx)-.27)*smoothstep(-.35,-.38,p.y);c+=vec3(1.5,1.,.55)*lit*(.7+.5*noise(vec2(f.x*2.,f.y*30.)))*step(.012,abs(sx));}
 vec2 q=p-vec2(-.44,-.18);float ch=min(box2(q-vec2(0,-.08),vec2(.13,.07))-.02,box2(q-vec2(-.1,.05),vec2(.035,.17))-.02);ch=min(ch,min(box2(q-vec2(-.1,-.2),vec2(.008,.05)),box2(q-vec2(.1,-.2),vec2(.008,.05))));if(ch<0.)c=vec3(.16,.045,.035)*g*(.7+1.6*smoothstep(-.03,.0,ch)*smoothstep(-.1,.16,q.x));
 q=p-vec2(.5,.02);float lf=9.;for(int i=0;i<9;i++){float a=-1.5+float(i)*.37;vec2 e=vec2(sin(a),cos(a)*.8)*(.15+.05*h11(float(i)));lf=min(lf,seg2(q,vec2(0,-.1),e)-.02*(1.-length(q-e)*2.));}if(lf<0.)c=vec3(.045,.075,.03)*g*(1.+3.*smoothstep(.05,-.12,q.x));q-=vec2(0,-.2);if(box2(q,vec2(.055+.02*q.y*4.,.09))<0.)c=vec3(.3,.13,.07)*g*(1.2-q.x*8.);return c;}
`;

/** Bare branches against an overcast sky, a torture test for lens fringing. Function: vec3 branches(vec2 uv). */
export const BRANCHES = `
float twig(vec2 p){float d=9.;vec2 q=p;float s=1.;q.y+=.62;for(int i=0;i<9;i++){d=min(d,(seg2(q,vec2(0),vec2(0,.3))-.017+.006*q.y*2.)*s);q.y-=.27;float k=sign(q.x+.015*sin(float(i)*3.));q.x=abs(q.x);q=rot(-.52-.09*sin(float(i)*2.3+k))*q;q*=1.28;s/=1.28;}return d;}
vec3 branches(vec2 p){vec3 c=mix(vec3(1.5,1.42,1.3),vec3(.75,.9,1.12),smoothstep(-.5,.55,p.y));c*=.92+.16*fbm(p*3.,4);float d=min(twig(p*1.02),min(twig((p-vec2(.52,-.1))*1.25*mat2(.96,.28,-.28,.96)),twig((p-vec2(-.56,-.08))*1.2*mat2(.95,-.31,.31,.95))));return mix(vec3(.028,.02,.017),c,smoothstep(-.0008,.0012,d));}
`;
