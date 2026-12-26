import { STREET } from './scenes.js';
import { W, H, TAU, rgb, ramp, noise, fbm, wash, glow, poly, line, dot, rect } from './kit.js';

export default {
  'depth-of-field': {
    accum: 260,
    // thin-lens sampling: every frame jitters the ray origin across the aperture and keeps the focal plane fixed
    pre: `
float ln;
vec2 pawn(vec3 p){float y=p.y;float r=mix(.3,.13,smoothstep(.0,.3,y));r=mix(r,.105,smoothstep(.3,.6,y));r+=.1*exp(-pow((y-.7)*17.,2.))+.05*exp(-pow((y-.1)*18.,2.));float d=max(length(p.xz)-r,abs(y-.4)-.4);return vec2(min(d,length(p-vec3(0,.92,0))-.2)*.62,1.);}
vec2 map(vec3 p){vec2 h=vec2(p.y,0.);vec3 q=p;float i=clamp(floor(p.z/1.15+.5),-7.,2.);q.z-=i*1.15;q.x-=-.28*i-.1;vec2 a=pawn(q);if(a.x<h.x)h=vec2(a.x,1.+step(.5,mod(i+8.,2.)));float w=p.z+13.;if(w<h.x)h=vec2(w,3.);return h;}
vec4 scene(vec2 uv){vec3 ro=vec3(-.35,1.15,4.6),ta=vec3(.28,.62,-.6);vec3 w=normalize(ta-ro),u=normalize(cross(w,vec3(0,1,0))),v=cross(u,w);vec3 rd=normalize(uv.x*u+uv.y*v+1.45*w);
 if(ON){vec2 s=h22(gl_FragCoord.xy*1.7+float(uFrame)*vec2(7.13,3.71));float r=sqrt(s.x)*.15,a=s.y*2.*PI;float fd=length(ro-vec3(-.1,.6,0.))-.1;vec3 f=ro+rd*fd/dot(rd,w)*1.;ro+=(u*cos(a)+v*sin(a))*r;rd=normalize(f-ro);}
 vec2 h=march(ro,rd,26.);vec3 l=normalize(vec3(-.6,.75,.4));if(h.x<0.)return vec4(.05,.04,.04,1);vec3 p=ro+rd*h.x,n=nrm(p);
 if(h.y>2.5){vec3 c=vec3(.05,.035,.03);vec2 g=p.xy*.85;vec2 i=floor(g),f=fract(g)-.5-.3*(h22(i)-.5);float d=length(f);if(h21(i+4.)>.35)c+=mix(vec3(1.,.5,.16),vec3(1.,.82,.5),h21(i))*smoothstep(.075,.05,d)*34.;return vec4(c,1);}
 vec3 a;float r=.3;if(h.y<.5){vec2 c=floor(p.xz/.92+vec2(.5));a=mix(vec3(.6,.44,.27),vec3(.15,.07,.045),mod(c.x+c.y,2.));r=.35;}else a=h.y<1.5?vec3(.72,.58,.38):vec3(.1,.035,.025);
 float s=shadow(p+n*.005,l,8.),o=occ(p,n);vec3 c=a*(vec3(1.9,1.55,1.2)*sat(dot(n,l))*s+vec3(.22,.2,.22)*o)+brdf(n,-rd,l,vec3(.05),r,0.)*vec3(5.,4.2,3.2)*s+a*vec3(.5,.25,.1)*sat(-n.z)*.6;return vec4(mix(c,vec3(.05,.04,.04),smoothstep(5.,17.,h.x)),1);}`,
    glsl: `vec3 render(vec2 uv){return buf(uv).rgb;}`,
  },

  'anamorphic-optics': {
    live: true, still: 3,
    glsl: `
float disk(vec2 q,float r){float d=length(q);return smoothstep(r,r*.93,d)*(.62+.5*smoothstep(r*.55,r,d));}
vec3 render(vec2 uv){float sq=ON?.52:1.;vec3 c=mix(vec3(.014,.02,.034),vec3(.05,.032,.04),smoothstep(.45,-.2,uv.y));if(uv.y<-.17)c=vec3(.012,.013,.02);
 for(int i=0;i<46;i++){float f=float(i);vec2 p=vec2(h11(f+1.)*1.6-.8,-.1+.5*pow(h11(f+20.),1.4));p.x+=.015*sin(uT*.2+f);float r=.034+.04*h11(f+40.);vec3 k=h11(f+60.)<.55?vec3(1.,.52,.16):h11(f+70.)<.5?vec3(1.,.13,.07):h11(f+80.)<.6?vec3(.3,.62,1.):vec3(.35,.95,.55);float tw=.75+.25*sin(uT*1.3+f*4.);vec2 q=uv-p;q.x/=sq;c+=k*disk(q,r)*.34*tw;
  if(p.y<.16){q=vec2(uv.x-p.x,uv.y+.42+p.y*.8);q.x/=sq;q.x+=.02*sin(uv.y*140.+f);c+=k*disk(q*vec2(1.,.45),r*1.1)*.1;}}
 vec2 e[2]=vec2[2](vec2(-.17,-.13),vec2(.13,-.13));float car=box2(uv-vec2(-.02,-.13),vec2(.2,.06))-.05;float roof=box2(uv-vec2(-.02,-.01),vec2(.12,.05))-.035;float b=min(car,roof);c=mix(c,vec3(.007,.008,.012)+vec3(.05,.045,.06)*smoothstep(-.02,.0,b)*smoothstep(-.2,.05,uv.y),smoothstep(.004,-.002,b));if(roof<-.012)c=mix(c,vec3(.03,.035,.05),.9);
 for(int i=0;i<2;i++){vec2 q=uv-e[i];float d=length(q);c+=vec3(1.,.95,.86)*(smoothstep(.034,.026,d)*5.+.0011/(d*d+.0009));if(ON){c+=vec3(.12,.36,1.)*(.0052/(abs(q.y)+.0028))*exp(-abs(q.x)*1.35)*.62;c+=vec3(.5,.7,1.)*.0009/(abs(q.y)+.0009)*exp(-abs(q.x)*3.)*.6;vec2 g=uv+e[i]*vec2(.9,1.7);g.x/=.52;c+=vec3(.1,.22,.42)*smoothstep(.06,.045,length(g))*.32;}
  q=vec2(uv.x-e[i].x,uv.y+.36);c+=vec3(1.,.9,.75)*.0055/(q.x*q.x*9.+.01+q.y*q.y*2.)*smoothstep(-.2,-.24,uv.y)*.35;}
 return c*1.25;}`,
  },

  'perspective-compression': {
    glsl: `
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
float torii(vec3 p){p.x=abs(p.x);float d=sdCyl(p-vec3(.82+.03*(1.-p.y),1.05,0),1.05,.09);d=min(d,sdBox(p-vec3(0,1.62,0),vec3(1.05,.07,.06)));float y=p.y-2.12-.09*p.x*p.x*.8;d=min(d,sdBox(vec3(p.x,y,p.z),vec3(1.38,.1,.12)));return d*.85;}
vec2 map(vec3 p){vec2 h=vec2(p.y,0.);h=U(h,vec2(torii(p),1.));vec3 q=p;float i=clamp(floor(p.z/-3.+.5),1.,9.);q.z+=i*3.;q.x=abs(q.x)-1.75;float l=sdBox(q-vec3(0,.35,0),vec3(.1,.35,.1));l=min(l,sdBox(q-vec3(0,.82,0),vec3(.17,.13,.17)));l=min(l,sdBox(q-vec3(0,1.02,0),vec3(.26,.045,.26))-.02);h=U(h,vec2(l,2.));
 q=p;i=clamp(floor(p.z/-3.4+.5),1.,8.);q.z+=i*3.4;q.x=abs(q.x)-3.6-.5*sin(i*2.);float t=length(vec2(length(q.xz),q.y-2.1)*vec2(1.,.8))-.95-.18*sin(q.x*7.)*sin(q.y*6.+i)*sin(q.z*7.);t=min(t*.6,sdCyl(q-vec3(0,.6,0),.6,.11));h=U(h,vec2(t,3.));return h;}
vec3 bg(vec3 d){float az=d.x/-d.z,el=d.y/-d.z;vec3 c=mix(vec3(.85,.5,.3),vec3(.14,.26,.44),smoothstep(-.02,ON?.12:.42,el));float m=.056-.62*abs(az+.012)*(.75+3.*abs(az))+.005*fbm(vec2(az*140.,1.),4);m=max(m,.004);if(el<m){float sn=smoothstep(.031,.034,el+.018*(fbm(vec2(az*260.,el*40.),4)-.5));c=mix(mix(vec3(.3,.32,.42),vec3(.62,.48,.44),smoothstep(m,.0,el)),vec3(.95,.86,.84),sn);}float r=.005+.009*fbm(vec2(az*30.+3.,2.),5);if(el<r)c=vec3(.22,.24,.24);return c;}
vec3 render(vec2 uv){float dist=ON?24.:3.4,f=dist*.36;vec3 ro=vec3(0,1.12,dist),rd=normalize(vec3(uv.x,uv.y+.02,-f));vec2 h=march(ro,rd,90.);if(h.x<0.)return bg(rd);vec3 p=ro+rd*h.x,n=nrm(p),l=normalize(vec3(-.6,.5,.62));float s=shadow(p+n*.01,l,9.),o=occ(p,n);
 vec3 a=h.y<.5?mix(vec3(.4,.37,.27),mix(vec3(.62,.55,.46),vec3(.5,.45,.38),step(.5,fract(p.z*.8))),smoothstep(1.32,1.28,abs(p.x))):h.y<1.5?(p.y>2.02?vec3(.05,.045,.05):vec3(.62,.085,.035)):h.y<2.5?vec3(.42,.4,.37):vec3(.1,.16,.075)*(.7+.8*fbm(p*5.,3));
 vec3 c=a*(vec3(1.6,1.2,.8)*sat(dot(n,l))*s+vec3(.2,.26,.36)*o);return mix(c,vec3(.6,.42,.32),1.-exp(-max(-p.z,0.)*.03));}`,
  },

  'motion-blur-shutter': {
    live: true, still: 1.1,
    glsl: `
vec3 horse(vec2 p,float i,vec3 bg){vec2 q=p;vec3 body=i<.5?vec3(.86,.8,.7):i<1.5?vec3(.42,.17,.09):vec3(.2,.21,.26);float d=box2(q,vec2(.05,.02))-.02;d=smin(d,seg2(q,vec2(.05,.015),vec2(.085,.07))-.017,.02);d=smin(d,seg2(q,vec2(.085,.075),vec2(.122,.055))-.011,.012);for(int k=0;k<4;k++){float x=-.052+.034*float(k)+(k>1?.012:0.);d=min(d,seg2(q,vec2(x,-.01),vec2(x+(k%2==0?-.026:.028),-.05))-.007);d=min(d,seg2(q,vec2(x+(k%2==0?-.026:.028),-.05),vec2(x+(k%2==0?-.04:.012),-.085))-.005);}
 float tail=seg2(q,vec2(-.068,.015),vec2(-.11,-.03))-.009;vec3 c=mix(bg,body*(.75+4.*q.y),smoothstep(.002,-.001,d));c=mix(c,vec3(.12,.07,.05),smoothstep(.002,-.001,min(tail,seg2(q,vec2(.05,.05),vec2(.085,.095))-.008)));c=mix(c,vec3(.62,.12,.1),smoothstep(.002,-.001,box2(q-vec2(-.005,.03),vec2(.025,.012))-.004));return mix(c,vec3(.85,.62,.2),smoothstep(.0035,.0015,abs(q.x))*step(.0,abs(q.y)-.022));}
vec3 fr(vec2 uv,float t){vec3 c=mix(vec3(.1,.075,.12),vec3(.03,.045,.09),smoothstep(-.2,.45,uv.y));
 float sp=.55;for(int k=0;k<7;k++){float x=(fract((float(k)+.5)/7.-t*sp*.5)-.5)*1.9;c=mix(c,mix(vec3(.5,.3,.16),vec3(.75,.55,.3),.5+.5*sin(uv.y*60.+x)),smoothstep(.013,.011,abs(uv.x-x*.72))*step(abs(uv.y),.27)*.55);}
 for(int k=0;k<6;k++){float s=(fract((float(k)+.5)/6.+t*sp*.5)-.5)*2.1;float y=-.02+.075*sin(t*3.+float(k)*2.1);c=mix(c,vec3(.8,.62,.28),smoothstep(.0055,.0035,abs(uv.x-s))*step(abs(uv.y),.27));c=horse(uv-vec2(s,y),mod(float(k),3.),c);}
 if(uv.y>.25){float a=(uv.x*3.+t*sp*3.15);float st=step(.5,fract(a));float sc=.25+.05*abs(sin(a*PI*2.));c=uv.y<sc+.0?c:mix(vec3(.62,.1,.08),vec3(.9,.8,.62),st)*(.65+1.*(uv.y-.2));float b=length(vec2((fract(a*1.)-.5)/3.,uv.y-.33));c+=vec3(1.,.7,.3)*(smoothstep(.013,.009,b)*5.+.0009/(b*b+.0006));}
 if(uv.y<-.27){float a=uv.x*2.4+t*sp*2.5;c=mix(vec3(.4,.16,.09),vec3(.75,.55,.28),step(.5,fract(a)))*(.75+.9*(uv.y+.45));if(uv.y<-.4)c=vec3(.13,.07,.05);float b=length(vec2((fract(a*2.)-.5)/4.8,uv.y+.3));c+=vec3(1.,.72,.35)*(smoothstep(.011,.008,b)*4.+.0006/(b*b+.0005));}return c;}
vec3 render(vec2 uv){if(!ON)return fr(uv,uT);vec3 c=vec3(0);float j=h21(gl_FragCoord.xy);for(int i=0;i<30;i++)c+=fr(uv,uT+(float(i)+j)/30.*.12);return c/30.;}`,
    liveAA: 1,
  },

  'long-exposure': {
    live: true, still: 9,
    make(k, R) {
      const pole = [470, 215], stars = Array.from({ length: 620 }, () => ({ r: 14 + Math.sqrt(R()) * 640, a: R() * TAU, m: R() ** 3, c: R() }));
      const ridge = []; for (let x = 0; x <= 800; x += 5) ridge.push([x, 452 - 150 * fbm(x * 0.006 + 4, 2, 5) + 40 * Math.cos(x * 0.008)]);
      const trees = Array.from({ length: 46 }, () => [R() * 800, 34 + R() * 62]);
      return (c, t) => {
        wash(c, ['#0c1424', '#1b2a42', '#54506a', '#a4746a']);
        for (let i = 0; i < 90; i++) glow(c, 40 + i * 9, 60 + i * 4.2 + 50 * Math.sin(i), 70 + 50 * noise(i, 3), [130, 140, 180], 0.022);
        const arc = k ? Math.min(t / 7, 1) * 0.72 : 0;
        for (const s of stars) {
          const col = ramp(['#9fbdf5', '#ffffff', '#ffe3b8', '#ffc491'], s.c), a = 0.25 + 0.75 * s.m;
          if (arc > 0.01) { c.strokeStyle = rgb(col, a * 0.85); c.lineWidth = 0.7 + s.m * 1.7; c.beginPath(); c.arc(...pole, s.r, s.a, s.a + arc); c.stroke(); }
          else dot(c, pole[0] + Math.cos(s.a) * s.r, pole[1] + Math.sin(s.a) * s.r, 0.7 + s.m * 1.4, rgb(col, a));
        }
        poly(c, [...ridge, [800, 600], [0, 600]], '#161a2a');
        poly(c, [[0, 520], [200, 505], [420, 524], [620, 508], [800, 528], [800, 600], [0, 600]], '#0c0f18');
        for (const [x, h] of trees) for (let j = 0; j < 4; j++) poly(c, [[x - h * 0.2 * (1 - j * 0.2), 536 - j * h * 0.2], [x, 536 - h * 0.42 - j * h * 0.2], [x + h * 0.2 * (1 - j * 0.2), 536 - j * h * 0.2]], '#090c13');
        glow(c, 250, 512, 90, [255, 180, 90], 0.45); rect(c, 214, 492, 72, 44, '#1a1413'); poly(c, [[204, 496], [250, 462], [296, 496]], '#0d0b0f'); rect(c, 226, 504, 16, 16, '#ffcf7e'); rect(c, 256, 504, 16, 16, '#ffbf66');
      };
    },
  },

  'rolling-shutter': {
    live: true, still: 0.23,
    glsl: `
vec3 fr(vec2 p,float t){vec3 c=mix(vec3(.72,.62,.5),vec3(.2,.38,.58),smoothstep(-.45,.5,p.y));c=mix(c,vec3(.95,.86,.76),smoothstep(.48,.78,fbm(p*vec2(2.4,5.)+vec2(t*.05,3.),5))*.8);
 vec2 w=p-vec2(0,-.06);float wing=box2(w-vec2(0,.02+.012*abs(w.x)),vec2(.78,.012))-.008;c=mix(c,vec3(.5,.1,.07)*(1.1+9.*(w.y-.02)),smoothstep(.003,-.002,wing));for(int s=-1;s<2;s+=2){float d=seg2(p,vec2(float(s)*.05,-.12),vec2(float(s)*.17,-.33))-.009;c=mix(c,vec3(.13,.12,.12),smoothstep(.003,-.002,d));d=length((p-vec2(float(s)*.18,-.35))*vec2(1.7,1.))-.05;c=mix(c,vec3(.03),smoothstep(.003,-.002,d));c=mix(c,vec3(.5),smoothstep(.003,-.002,d+.032));}
 float b=length(p*vec2(1.,.95))-.17;c=mix(c,mix(vec3(.72,.15,.09),vec3(.3,.045,.03),smoothstep(-.15,.17,p.x-p.y)),smoothstep(.003,-.002,b));float in_=length(p-vec2(0,-.02))-.105;c=mix(c,vec3(.035,.03,.03),smoothstep(.003,-.002,in_));for(int i=0;i<7;i++){float a=float(i)*.8976;c=mix(c,vec3(.27,.25,.22),smoothstep(.003,-.002,length(p-vec2(0,-.02)-.068*vec2(cos(a),sin(a)))-.02));}
 float glass=box2(p-vec2(0,.19),vec2(.055,.03))-.02;c=mix(c,vec3(.5,.62,.66)*(1.+5.*(p.y-.19)),smoothstep(.003,-.002,glass));
 vec2 q=rot(t*31.)*(p-vec2(0,-.02));float a=atan(q.y,q.x),r=length(q);float k=abs(mod(a+PI/3.,2.*PI/3.)-PI/3.)*r;float bl=k-(.032*sin(sat(r/.44)*2.7)+.004);float m=smoothstep(.003,-.001,bl)*smoothstep(.45,.445,r);vec3 bc=mix(vec3(.12,.1,.09),vec3(.95,.72,.15),smoothstep(.395,.4,r));c=mix(c,bc*(1.1+.3*sin(a)),m);return mix(c,mix(vec3(.85,.8,.7),vec3(.3,.27,.24),length(p-vec2(-.012,.0))*14.),smoothstep(.052,.048,r));}
vec3 render(vec2 uv){float t=uT*.12;return fr(uv*1.05,ON?t+(.5-uv.y)*.11:t+.055);}`,
  },

  'tilt-shift-scheimpflug': {
    // depth-aware gather over a rendered town; blur follows signed distance from a tilted plane of focus
    pre: `
float bl(vec2 i){return h21(i+11.);}
vec2 map(vec3 p){vec2 h=vec2(p.y,0.);vec2 g=p.xz/1.3;vec2 id=floor(g);float d=9.,m=1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=id+vec2(x,y);float k=bl(i);vec3 q=p;q.xz-=(i+.5)*1.3;if(mod(i.x,4.)==0.){continue;}if(k<.2){for(int t=0;t<3;t++){float a=float(t)*2.1+k*30.;float e=length(q-vec3(.3*cos(a),.24,.3*sin(a)))-.21;if(e<d)d=e,m=5.;}continue;}
  float H=.3+.75*pow(h21(i+5.),2.);vec2 b=vec2(.36+.1*h21(i+2.),.36+.1*h21(i+3.));float e=sdBox(q-vec3(0,H*.5,0),vec3(b.x,H*.5,b.y));if(e<d)d=e,m=2.+k;float rf=max(abs(q.x)*.62+(q.y-H-.26),max(abs(q.z)-b.y-.04,H-q.y));rf=max(rf,abs(q.x)-b.x-.05)*.8;if(k<.72&&rf<d)d=rf,m=3.+k;}
 if(d<h.x)h=vec2(d,m);vec3 q=p;float r=floor((p.x)/5.2);q.x-=r*5.2+.65;float z=floor(p.z/1.9);q.z-=(z+.5)*1.9;float sd=h21(vec2(z,r));if(sd>.35){q.x-=.16*(sd>.65?1.:-1.);float e=min(sdBox(q-vec3(0,.09,0),vec3(.075,.055,.17)),sdBox(q-vec3(0,.16,-.01),vec3(.06,.05,.09)))-.012;if(e<h.x)h=vec2(e,6.+sd);}return h;}
vec4 scene(vec2 uv){vec3 ro=vec3(1.8,6.4,8.6),rd=ray(uv,ro,vec3(.7,0.,.2),1.75);vec2 h=march(ro,rd,40.);vec3 l=normalize(vec3(-.65,.8,.35));if(h.x<0.)return vec4(.8,.75,.7,40.);vec3 p=ro+rd*h.x,n=nrm(p);vec3 a;vec2 id=floor(p.xz/1.3);float k=h21(id+31.);
 if(h.y<.5){float r=mod(id.x,4.);a=r==0.?vec3(.17,.17,.18):vec3(.34,.38,.2)*(.8+.4*fbm(p.xz*4.,3));if(r==0.){float x=fract(p.x/1.3)-.5;if(abs(x)<.012&&fract(p.z*1.4)<.5)a=vec3(.85);if(abs(abs(x)-.42)<.05)a=vec3(.55,.52,.47);}}
 else if(h.y<3.){a=k<.25?vec3(.85,.72,.52):k<.5?vec3(.78,.42,.27):k<.75?vec3(.5,.62,.64):vec3(.86,.82,.74);if(abs(n.y)<.5){vec2 w=vec2(abs(n.x)>.5?p.z:p.x,p.y)*vec2(6.2,5.2);vec2 f=abs(fract(w)-.5);if(f.x<.22&&f.y<.28)a=vec3(.1,.14,.18);}else a=vec3(.42,.4,.38);}
 else if(h.y<4.5)a=mix(vec3(.62,.17,.1),vec3(.45,.13,.1),k)*(.8+.4*step(.5,fract(p.y*22.)));else if(h.y<5.5)a=vec3(.13,.27,.07)*(.7+.9*fbm(p*9.,3));else a=hsv(h11(h.y*9.),.75,.75);
 float s=shadow(p+n*.004,l,14.),o=occ(p,n);return vec4(a*(vec3(2.3,2.,1.55)*sat(dot(n,l))*s+vec3(.4,.48,.6)*o),h.x);}`,
    glsl: `
float coc(vec2 uv){vec3 ro=vec3(1.8,6.4,8.6);float z=buf(uv).a;float f=10.75-uv.y*-1.2;return clamp((z-f)*(z>f?.42:.62),-1.,1.);}
vec3 render(vec2 uv){vec3 b=buf(uv).rgb;if(!ON)return b;float c0=abs(coc(uv))*.024;vec3 s=vec3(0);float w=0.;for(int i=0;i<90;i++){float r=sqrt((float(i)+.5)/90.),a=float(i)*2.39996;float R=.024*r;vec2 q=uv+R*vec2(cos(a),sin(a));float c=abs(coc(q))*.024;float k=smoothstep(R-.002,R+.002,max(min(c,c0*1.6),.0012));vec3 t=buf(q).rgb;k*=1.+2.*smoothstep(.9,2.,lum(t));s+=t*k;w+=k;}vec3 c=w>0.?s/w:b;float l=lum(c);return max(mix(vec3(l),c,1.3),0.)*1.05;}`,
  },

  'polarizing-filter': {
    glsl: `
vec3 skyp(vec2 p){vec3 c=mix(vec3(.72,.78,.8),vec3(.24,.43,.68),smoothstep(.0,.5,p.y));c=mix(c,vec3(1.1,1.06,1.),smoothstep(.5,.72,fbm(p*vec2(2.6,6.)+vec2(1.,3.),5)));if(ON){float k=.36;c=mix(vec3(.16,.3,.52)*(1.2-.9*p.y),vec3(1.02,.98,.94),smoothstep(.5,.72,fbm(p*vec2(2.6,6.)+vec2(1.,3.),5)));}return c;}
vec3 land(vec2 p){float m=.17+.24*(fbm(vec2(p.x*2.1+5.,1.),6)-.42);vec3 c=skyp(p);if(p.y<m)c=mix(vec3(.27,.33,.4),vec3(.2,.27,.25),smoothstep(m,.0,p.y))*(.75+.5*fbm(p*vec2(20.,34.),4));float t=.045+.05*fbm(vec2(p.x*26.,2.),4)+.02*sin(p.x*5.);if(p.y<t)c=vec3(.05,.1,.05)*(.6+1.2*fbm(p*70.,3));return c;}
vec3 render(vec2 uv){vec2 p=uv+vec2(0,-.06);if(p.y>.0)return land(p);float d=-p.y;float z=.33/d;vec2 g=vec2(p.x*z,z);float w=fbm(g*vec2(7.,3.),3)-.45;
 vec2 b=g*2.8+w*.12+vec2(0,.0);vec2 ic=floor(b);float md=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 k=ic+vec2(x,y);float e=length((k+.5+.34*(h22(k)*2.-1.)-b)*vec2(1.,.8+.5*h21(k)))-.2*h21(k+3.);if(e<md){md=e;id=h21(k+9.);}}
 float dp=.25+.5*z*.32;vec3 bed=mix(vec3(.09,.085,.05),mix(vec3(.5,.4,.27),vec3(.28,.3,.28),id),smoothstep(.5,.15,md));bed*=exp(-dp*vec3(1.7,.55,.75)*1.4)*1.5;float th=atan(1./(d*2.1));vec3 R=land(vec2(p.x+w*.03,d*1.05+w*.05));
 // Fresnel reflectance split into s and p; the filter removes most of the s component
 float ci=cos(th),st=sin(th)/1.33,ct=sqrt(1.-st*st),rs=(ci-1.33*ct)/(ci+1.33*ct),rp=(1.33*ci-ct)/(1.33*ci+ct);rs*=rs;rp*=rp;float r=ON?mix(rp,rs,.06):.5*(rs+rp);r=ON?r:sat(r*1.9+.24);return bed*(1.-r)+R*r;}`,
  },
};
