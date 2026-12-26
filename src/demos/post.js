import { STREET, STILL, VALLEY, VILLAGE, ROOM, BRANCHES } from './scenes.js';
import { W, H, TAU, clamp, smooth, hex, mix, fbm, noise, raster, rect, line } from './kit.js';

export default {
  'filmic-tone-mapping': {
    raw: true,
    glsl: `${ROOM}
vec3 render(vec2 uv){vec3 c=windowRoom(uv);if(!ON)return toSrgb(sat(c*1.15));c*=2.1;float l=lum(c),W=26.;vec3 a=c/l*l*(1.+l/(W*W)*8.)/(1.+l),b=c*(1.+c/(W*W)*8.)/(1.+c);return toSrgb(sat(mix(a,b,.55)*1.04));}`,
  },

  'bloom-glare': {
    pre: `
vec4 scene(vec2 p){vec3 c=mix(vec3(.022,.028,.055),vec3(.09,.05,.07),smoothstep(.5,-.4,p.y));float m=-.18+.2*fbm(vec2(p.x*2.6+3.,1.),5);if(p.y<m)c=vec3(.012,.013,.022);if(p.y<-.33){c=vec3(.018,.016,.022);}
 for(int r=0;r<3;r++){float f=float(r);if(abs(p.y-(.318-.198*f+.055*cos(p.x*3.5)))<.0016)c=vec3(.006);for(int i=0;i<9;i++){float x=(float(i)-4.+.5*mod(f,2.))*(.17+.03*f)+.02*sin(f*4.+float(i)*2.);float y=.27-.21*f+.055*cos(x*3.5)+.02*sin(float(i)*3.);float s=.034+.012*f;vec2 q=(p-vec2(x,y))/s;float w=.92-.2*abs(q.y);float d=max(length(q*vec2(1.,.86))-1.,abs(q.y)-.92);
   if(abs(q.x)<.03&&q.y>0.&&q.y<1.5)c=vec3(.01);if(d<0.){vec3 k=mod(float(i)+f,3.)<.5?vec3(1.,.2,.07):mod(float(i)+f,3.)<1.5?vec3(1.,.55,.15):vec3(1.,.8,.42);float z=sqrt(max(1.-q.x*q.x,0.));c=k*(1.2+7.*exp(-dot(q,q)*1.6))*(.72+.28*step(.16,fract(q.y*3.4)))*(.5+.5*z);}if(abs(q.x)<.45&&abs(abs(q.y)-.98)<.09)c=vec3(.05,.02,.01);if(abs(q.x)<.1&&q.y<-1.05&&q.y>-1.75)c=vec3(.5,.08,.04)*(.4+.6*step(.4,fract(q.x*14.)));}}return vec4(c,1);}`,
    glsl: `
vec3 render(vec2 uv){vec3 c=buf(uv).rgb;if(!ON)return c;vec3 g=vec3(0);for(int o=0;o<4;o++){float R=.018*pow(2.35,float(o));vec3 s=vec3(0);float w=0.;for(int i=0;i<72;i++){float r=sqrt((float(i)+.5)/72.),a=float(i)*2.39996+float(o)+6.28*h21(gl_FragCoord.xy);float k=exp(-r*r*2.6);s+=max(buf(uv+R*r*vec2(cos(a),sin(a))).rgb-.35,0.)*k;w+=k;}g+=s/w*(o==0?.26:o==1?.2:o==2?.17:.14);}return c+g*1.15;}`,
  },

  'film-halation': {
    pre: `${STREET} vec4 scene(vec2 uv){return vec4(street(uv*.62+vec2(-.06,-.06)),1);}`,
    glsl: `
vec3 render(vec2 uv){vec3 c=buf(uv).rgb;if(!ON)return c;vec3 s=vec3(0);float w=0.;
 // light that passes the emulsion reflects off the base and re-exposes the red-sensitive layer first
 for(int i=0;i<110;i++){float r=sqrt((float(i)+.5)/110.),a=float(i)*2.39996;float R=.062*r;float k=exp(-r*r*2.2)*(1.+.8*smoothstep(.25,.5,r)*smoothstep(.85,.6,r));s+=max(min(buf(uv+R*vec2(cos(a),sin(a))).rgb,vec3(9.))-.7,0.)*k;w+=k;}
 float e=dot(s/w,vec3(.5,.35,.15));return c*vec3(.97,.98,.98)+e*vec3(1.05,.2,.035)*1.7;}`,
  },

  'film-grain': {
    live: true, still: 1, raw: true,
    glsl: `${VALLEY}
float gr(vec2 p,float s){float g=0.;for(int i=0;i<3;i++){float f=float(i);g+=(noise(p*(330.+f*170.)+s*(f+3.)*19.)-.5)*(1.-.22*f);}return g;}
vec3 render(vec2 uv){vec3 c=toSrgb(aces(valley(uv*.55+vec2(.12,.04))*.5));if(!ON)return floor(c*22.+.5)/22.*.0+c;float l=lum(c),t=floor(uT*12.);
 // density noise peaks in the mid-tones, and the three dye layers do not share grains
 float a=.15*pow(4.*l*(1.-l),.7)+.05;vec3 n=vec3(gr(uv,t+1.),gr(uv+3.,t+2.),gr(uv+7.,t+5.));n=mix(vec3(dot(n,vec3(.333))),n,.45);return c+n*a;}`,
  },

  'chromatic-aberration': {
    glsl: `${BRANCHES}
vec3 render(vec2 uv){if(!ON)return branches(uv);vec3 s=vec3(0),w=vec3(0);float r2=dot(uv,uv);for(int i=0;i<14;i++){float t=float(i)/13.;vec3 k=max(vec3(1.-abs(t-.0)*2.2,1.-abs(t-.5)*2.6,1.-abs(t-1.)*2.2),0.);vec2 q=uv*(1.+(t-.5)*.052*(.3+2.*r2));s+=branches(q)*k;w+=k;}return s/w;}`,
  },

  vignetting: {
    glsl: `${STILL}
vec3 render(vec2 uv){vec3 c=still(uv).rgb*1.05;if(!ON)return c;float t=length(uv)/.74;float c4=pow(1./(1.+t*t*.55),2.);float mech=smoothstep(1.35,.62,length(uv*vec2(.92,1.1))/.62);return c*c4*mix(.42,1.,mech)*1.18;}`,
  },

  'local-contrast': {
    pre: `
float ter(vec2 p){float h=0.,a=.6;vec2 q=p;for(int i=0;i<8;i++){h+=a*(1.-abs(noise(q)*2.-1.));q=mat2(1.6,1.2,-1.2,1.6)*q+3.;a*=.48;}return h;}
vec4 scene(vec2 uv){vec3 c;float y=uv.y-.04;if(y>.0){float f=fbm(vec2(uv.x*1.8/(y+.35),2.2/(y+.35)),7);float g=fbm(vec2(uv.x*1.8/(y+.35)+.09,2.2/(y+.35)+.13),7);c=mix(vec3(.33,.36,.42),vec3(.72,.7,.68),smoothstep(.3,.72,f));c*=.86+2.1*(f-g);c=mix(c,vec3(.86,.72,.56),exp(-y*9.)*.6);}
 else{float z=.32/(-y+.03);vec2 p=vec2(uv.x*z*1.4,z*1.2);float e=.02;float h=ter(p),l=h-ter(p+vec2(e,-e*.6));c=mix(vec3(.5,.34,.25),vec3(.62,.5,.4),fbm(p*3.,4))*(.72+l*4.6);c=mix(c,vec3(.72,.64,.57),smoothstep(1.5,10.,z));}
 float m=.02+.17*fbm(vec2(uv.x*2.2+6.,1.),6)-.02;if(y>0.&&y<m)c=mix(vec3(.36,.33,.36),vec3(.6,.53,.49),smoothstep(m,0.,y))*(.85+.4*fbm(uv*vec2(26.,40.),4));return vec4(mix(vec3(.5,.45,.4),c,.72)*vec3(.5,.46,.42),1);}`,
    glsl: `
vec3 render(vec2 uv){vec3 c=buf(uv).rgb;if(!ON)return c;float w=0.,m=0.;float l=lum(c);for(int i=0;i<140;i++){float r=sqrt((float(i)+.5)/140.),a=float(i)*2.39996;float q=lum(buf(uv+.075*r*vec2(cos(a),sin(a))).rgb);float k=exp(-r*r*1.8)*exp(-(q-l)*(q-l)*9.);m+=q*k;w+=k;}m/=w;float d=l-m;float n=max(l+d*2.7*exp(-abs(d)*1.2),.004);return c*n/max(l,.01);}`,
  },

  'error-diffusion-dithering': {
    make(k) {
      const w = 320, h = 240, g = new Float32Array(w * h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = (x - 160) / 120, v = (112 - y) / 120, r = Math.hypot(u, v), a = Math.atan2(v, u); let q;
        const lip = 0.62;
        if (r < lip) { // lit marble sphere with a crater of shadow
          const z = Math.sqrt(lip * lip - r * r), n = [u / lip, v / lip, z / lip]; q = 0.06 + 0.95 * Math.max(0, n[0] * -0.5 + n[1] * 0.55 + n[2] * 0.67) ** 1.1; q *= 0.86 + 0.3 * fbm(u * 5 + 3 * fbm(u * 3, v * 3, 3), v * 5, 4); q += Math.max(0, n[0] * -0.42 + n[1] * 0.5 + n[2] * 0.76) ** 60 * 0.6;
        } else if (v < -0.42) { const s = Math.hypot(u - 0.4, (v + 0.62) * 3.4); q = 0.62 - 0.25 * (-v - 0.42) * 1.2 - 0.5 * smooth(0.95, 0.15, s); } else q = 0.74 - 0.55 * smooth(-0.9, 1.4, u * 0.6 + v * 0.7);
        g[y * w + x] = clamp(q);
      }
      const L = 3, out = g.slice();
      if (k) for (let y = 0; y < h; y++) { const d = y % 2 ? -1 : 1; for (let i = 0; i < w; i++) { const x = d > 0 ? i : w - 1 - i, o = y * w + x, old = out[o], q = Math.round(clamp(old) * L) / L, e = old - q; out[o] = q; const put = (dx, dy, f) => { const X = x + dx * d, Y = y + dy; if (X >= 0 && X < w && Y < h) out[Y * w + X] += e * f; }; put(1, 0, 7 / 16); put(-1, 1, 3 / 16); put(0, 1, 5 / 16); put(1, 1, 1 / 16); } }
      else for (let i = 0; i < out.length; i++) out[i] = Math.round(out[i] * L) / L;
      const ink = ['#2a1c17', '#7c4a33', '#c99a63', '#f3e6c8'].map(hex);
      return (c) => raster(c, w, h, (x, y) => ink[Math.round(clamp(out[y * w + x]) * L)], false);
    },
  },

  'temporal-anti-aliasing': {
    raw: true, plateAA: 1,
    glsl: `
vec3 scn(vec2 p){vec3 c=mix(vec3(.93,.72,.52),vec3(.36,.52,.66),smoothstep(-.3,.5,p.y));float d=9.;for(int s=0;s<3;s++){float f=float(s);vec2 o=vec2(-.34+.38*f+.03*f*f,-.34+.03*f);float S=1.-.26*f;vec2 q=(p-o)/S;float w=mix(.17,.035,sat(q.y/.62));if(q.y>0.&&q.y<.78){float e=abs(abs(q.x)-w)-.006;float k=fract(q.y*9.)-.5;float zz=abs(abs(k*2.)*w*2.-w-q.x*sign(sin(floor(q.y*9.)*3.14+1.57)))*.7-.0035;if(abs(q.x)<w)e=min(e,zz);d=min(d,e*S);}for(int a=0;a<3;a++){float y=.5+.11*float(a);float L=.17-.035*float(a);float e=abs(q.y-y+.12*abs(abs(q.x)-.0)*.35)-.005;if(abs(q.x)<L)d=min(d,e*S);}}
 for(int a=0;a<3;a++)for(int s=-1;s<2;s+=2){float x=p.x+.34;float y=.15+.11*float(a)-.34;float t=(p.x+.34)/.41;float cy=y+t*.02*0.-.16*t*(1.-t)*.9+(.17-.035*float(a))*0.+float(s)*.012-.0+t*(-.06);d=min(d,abs(p.y-cy-.02)-.0012);}
 c=mix(c,vec3(.13,.1,.1),step(d,0.));float g=-.33+.05*sin(p.x*3.+1.);if(p.y<g)c=vec3(.2,.16,.13);for(int i=0;i<30;i++){float x=-.68+.047*float(i);float s=(p.x-x)-.35*(p.y+.42);if(abs(s)<.0035&&p.y<-.2+.02*sin(float(i))&&p.y>-.5)c=vec3(.62,.44,.24);}return c;}
vec3 render(vec2 uv){float px=1./118.;vec2 q=(floor(uv/px)+.5)*px;if(!ON)return scn(q);vec3 c=vec3(0);for(int i=0;i<16;i++){float f=float(i);vec2 h=vec2(fract(f*.5+.25*floor(f/2.)+.125*floor(f/4.)+.0625*floor(f/8.)),fract(f/3.+floor(f/3.)/9.+floor(f/9.)/27.));c+=scn(q+(h-.5)*px*1.1);}return c/16.;}`,
  },

  'kuwahara-filter': {
    pre: `${VILLAGE} vec4 scene(vec2 uv){vec3 c=village(uv*.8+vec2(.02,-.03));return vec4(toSrgb(aces(c*.72)),1);}`,
    raw: true,
    glsl: `
vec3 render(vec2 uv){if(!ON)return buf(uv).rgb;
 // structure tensor gives the local stroke direction; eight sectors compete and the calmest one wins
 float e=.0045;vec3 T=vec3(0);for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 q=uv+vec2(x,y)*e*1.4;float gx=lum(buf(q+vec2(e,0)).rgb-buf(q-vec2(e,0)).rgb),gy=lum(buf(q+vec2(0,e)).rgb-buf(q-vec2(0,e)).rgb);T+=vec3(gx*gx,gy*gy,gx*gy);}float an=.5*atan(2.*T.z,T.x-T.y)+PI*.5;float D=sqrt((T.x-T.y)*(T.x-T.y)+4.*T.z*T.z),A=D/(T.x+T.y+1e-5);float R=.0165;vec2 S=vec2(1.+.9*A,1./(1.+.9*A));mat2 M=mat2(cos(an),sin(an),-sin(an),cos(an));
 vec4 o=vec4(0);for(int s=0;s<8;s++){vec3 m=vec3(0),v=vec3(0);float w=0.;for(int i=0;i<18;i++){float r=sqrt((float(i)+.5)/18.),a=(float(s)+fract(float(i)*.618))*.7854;vec3 c=buf(uv+M*(R*r*vec2(cos(a),sin(a))*S)).rgb;float k=exp(-r*r*1.2);m+=c*k;v+=c*c*k;w+=k;}m/=w;v=abs(v/w-m*m);float g=1./(1.+pow(900.*(v.x+v.y+v.z),4.));o+=vec4(m,1)*g;}return o.rgb/max(o.a,1e-6);}`,
  },
};
