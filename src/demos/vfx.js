import { STILL, VALLEY } from './scenes.js';
import { W, H, TAU, clamp, lerp, rgb, noise, fbm, wash, glow, poly, line, dot, rect } from './kit.js';

export default {
  'chroma-keying': {
    plateAA: 2,
    pre: `
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
vec2 map(vec3 p){vec3 q=p-vec3(0,1.25,0),a=vec3(abs(p.x),p.yz);vec2 h=vec2(length(q*vec3(1.,1.05,1.))-.5,1.);h.x=smax(h.x,-(sdEll(q-vec3(0,-.01,.44),vec3(.36,.3,.32))),.03);h=U(h,vec2(sdEll(q-vec3(0,-.01,.17),vec3(.37,.31,.3)),2.));
 h=U(h,vec2(sdTor((q-vec3(0,-.47,0)),.33,.055),3.));float b=sdEll(p-vec3(0,.2,0),vec3(.62,.68,.42));b=smin(b,length(a-vec3(.6,.42,0))-.24,.1);b=smin(b,sdCap(a,vec3(.68,.38,.0),vec3(.86,-.25,.2),.17),.06);h=U(h,vec2(b,1.));h=U(h,vec2(sdBox(p-vec3(0,.3,.42),vec3(.2,.13,.05))-.02,4.));h=U(h,vec2(length(a-vec3(.1,.33,.49))-.03,5.));h=U(h,vec2(sdCyl(a-vec3(.5,1.25,0),.1,.09)-.01,3.));h=U(h,vec2(sdBox(p-vec3(0,.35,-.45),vec3(.52,.6,.16))-.05,4.));h=U(h,vec2(sdCap(p,vec3(.55,1.3,-.1),vec3(.62,1.85,-.1),.012),4.));h=U(h,vec2(length(p-vec3(.62,1.87,-.1))-.035,6.));return h;}
vec4 scene(vec2 uv){vec3 ro=vec3(.5,1.1,4.2),rd=ray(uv,ro,vec3(0,.88,0),1.9),l=normalize(vec3(-.7,.7,.55)),v=-rd;vec3 g=vec3(.05,.62,.12)*(1.-.22*dot(uv,uv)+.03*fbm(uv*4.,3));vec2 h=march(ro,rd,9.);if(h.x<0.)return vec4(g,1);vec3 p=ro+rd*h.x,n=nrm(p),a=vec3(.8,.78,.74);float r=.55;
 if(h.y>1.5)a=vec3(.02),r=.06;if(h.y>2.5)a=vec3(.75,.22,.06),r=.4;if(h.y>3.5)a=vec3(.33,.32,.31);if(h.y>4.5)a=vec3(.8,.12,.05);if(h.y>5.5)a=vec3(1.,.3,.1)*2.;if(h.y<1.5&&abs(p.y-.02)<.05)a=vec3(.75,.22,.06);
 float s=shadow(p+n*.005,l,8.),o=occ(p,n),f=pow(1.-sat(dot(n,v)),3.);vec3 c=a*(vec3(2.3,2.05,1.7)*sat(dot(n,l))*s+vec3(.24,.28,.34)*o);c+=(a*.35+.12*f)*g*sat(.55-.6*n.z+.3*f)*1.5;c+=brdf(n,v,l,vec3(.05),r,0.)*4.*s;if(h.y>1.5&&h.y<2.5){vec3 R=reflect(rd,n);c=studio(R,.05)*.16+g*.12*smoothstep(.2,-.6,R.z)+vec3(1.1,.62,.2)*.1*sat(R.y+.2);}return vec4(c,1);}`,
    glsl: `
vec3 desert(vec2 p){vec3 c=mix(vec3(.95,.5,.28),vec3(.16,.13,.25),smoothstep(-.1,.5,p.y));float d=length(p-vec2(.36,.2));c=mix(c,mix(vec3(.75,.55,.45),vec3(.4,.27,.27),fbm(p*9.,4))*(.5+.9*smoothstep(.1,-.1,p.x-.36-(p.y-.2))),smoothstep(.142,.138,d)*.75);c+=step(.9975,h21(floor(p*260.)))*smoothstep(.1,.5,p.y)*.7;for(int i=0;i<4;i++){float f=float(i),h=.0-.1*f+(.32-.03*f)*(fbm(vec2(p.x*(1.6+f)+f*8.+2.,f),6)-.45);if(p.y<h)c=mix(vec3(.62,.3,.2),vec3(.16,.055,.035),f/3.)*(.75+.5*fbm(p*vec2(18.,60.),4));}return c;}
vec3 render(vec2 uv){vec3 c=buf(uv).rgb;if(!ON)return c;vec3 k=vec3(.05,.62,.12);
 float d=c.g-max(c.r,c.b),kd=k.g-max(k.r,k.b);float a=1.-sat((d/kd-.06)/.62); // colour-difference matte
 vec3 f=max(c-k*(1.-a),0.);f.g=min(f.g,(f.r+f.b)*.5); // remove screen, then despill
 return desert(uv)*(1.-a)+f*vec3(1.1,.93,.8);}`,
  },

  'light-wrap': {
    plateAA: 2,
    pre: `${VALLEY}
float man(vec2 p){float d=sdEll(vec3(p-vec2(0,.19),0),vec3(.062,.078,1.));d=smin(d,box2(p-vec2(0,.1),vec2(.022,.05))-.012,.03);float w=.15+.05*smoothstep(-.05,-.5,p.y);d=smin(d,box2(p-vec2(0,-.23),vec2(w-.09,.27-.05))-.09,.05);d=min(d,sdEll(vec3(p-vec2(0,.235),0),vec3(.145,.016,1.)));d=min(d,box2(p-vec2(0,.272),vec2(.058-.1*(p.y-.24),.03))-.012);for(float s=-1.;s<2.;s+=2.)d=min(d,seg2(p,vec2(s*.15,.0),vec2(s*.185,-.42))-.045);return d;}
vec4 scene(vec2 uv){return vec4(valley(uv),smoothstep(.0018,-.0018,man(uv-vec2(.19,-.08))));}`,
    glsl: `
vec3 render(vec2 uv){vec4 b=buf(uv);vec2 q=uv-vec2(.19,-.08);vec3 f=vec3(.05,.045,.05)*(.75+.5*fbm(uv*vec2(60.,20.),4));if(q.y>.215)f=vec3(.075,.05,.035);if(q.y>.247&&q.y<.262)f=vec3(.16,.05,.03);if(q.y<.215&&q.y>.08&&abs(q.x)<.07)f=vec3(.13,.075,.05);if(q.y<.08){f*=1.-.5*smoothstep(.003,.0,abs(q.x));f*=1.-.4*smoothstep(.004,.0,abs(q.y-.07+abs(q.x)*.4));}
 vec3 w=vec3(0),n=vec3(1e-4);float s=0.;if(ON)for(int i=0;i<90;i++){float r=.03*sqrt((float(i)+.5)/90.),t=float(i)*2.39996+6.28*h21(gl_FragCoord.xy);vec4 k=buf(uv+r*vec2(cos(t),sin(t)));float g=exp(-r*r*1800.);w+=min(k.rgb,5.)*(1.-k.a)*g;s+=g;}w/=max(s,1e-4);
 vec3 c=mix(b.rgb,f+w*.62,b.a);if(ON)c+=w*.05*(1.-b.a);return c;}`,
  },

  'depth-compositing': {
    live: true, still: 1.2,
    glsl: `${STILL}
vec3 render(vec2 uv){vec4 s=still(uv);vec3 ro=vec3(.25,1.25,4.),rd=ray(uv,ro,vec3(.16,.5,0),1.75);vec3 c=s.rgb*.34;
 for(int i=0;i<3;i++){float f=float(i);vec3 o=i==0?vec3(-.55,.62,-.1):i==1?vec3(-.55,1.0,-.1):vec3(.35,.5,.1);vec3 n=normalize(i==0?vec3(.12,1.,.16):i==1?vec3(-.22,1.,.05):vec3(-.12,1.,.1));float R=i==0?.55:i==1?.36:.86;float t=dot(o-ro,n)/dot(rd,n);vec3 q=ro+rd*t-o;float r=length(q),a=atan(q.x,q.z);float d=abs(r-R-.018*sin(a*6.+uT*2.+f));float run=.45+.55*pow(.5+.5*sin(a-uT*1.6+f*2.),2.);
  float z=ON?smoothstep(-.03,.05,s.a-t):1.;vec3 k=mix(vec3(1.,.55,.16),vec3(.35,.85,.8),f*.5);c+=k*z*run*(3.4*smoothstep(.02,.004,d)+.012/(d+.012)*.7*exp(-d*7.));if(ON){vec3 p=ro+rd*min(s.a,20.);vec3 w=p-o;float hgt=dot(w,n);float g=length(vec2(length(w-n*hgt)-R,hgt));c+=s.rgb*k*.07/(g*g+.05)*run*.8;}}return c;}`,
  },

  'spectral-dispersion': {
    make(k) {
      // Cauchy index for dense flint, exaggerated so the fan fits the frame
      const n = (l) => (k ? 1.55 + 0.034 / (l * l) : 1.655), A = [400, 96], B = [218, 452], C = [582, 452];
      const cie = (l) => { const g = (m, s) => Math.exp(-0.5 * ((l - m) / s) ** 2); return [1.05 * g(0.61, 0.042) + 0.42 * g(0.425, 0.022) + 0.45 * g(0.575, 0.026), 1.02 * g(0.54, 0.042), 1.15 * g(0.455, 0.028)]; };
      const refr = (d, N, e) => { const c = -(d[0] * N[0] + d[1] * N[1]), s = 1 - e * e * (1 - c * c); return s < 0 ? null : [e * d[0] + (e * c - Math.sqrt(s)) * N[0], e * d[1] + (e * c - Math.sqrt(s)) * N[1]]; };
      const hit = (p, d, a, b) => { const ex = b[0] - a[0], ey = b[1] - a[1], D = d[0] * ey - d[1] * ex, t = ((a[0] - p[0]) * ey - (a[1] - p[1]) * ex) / D; return [p[0] + d[0] * t, p[1] + d[1] * t]; };
      const nl = [-0.8906, -0.4548], nr = [0.8906, -0.4548];
      return (c) => {
        wash(c, ['#15120f', '#231b15']); glow(c, 400, 330, 460, [120, 84, 50], 0.22); rect(c, 0, 452, W, 148, '#1c130d'); rect(c, 0, 452, W, 2, '#4a3524');
        const g = c.createLinearGradient(230, 100, 560, 460); g.addColorStop(0, 'rgba(180,205,210,.34)'); g.addColorStop(0.5, 'rgba(110,140,150,.14)'); g.addColorStop(1, 'rgba(200,215,215,.3)'); poly(c, [A, B, C], g, 'rgba(225,238,238,.75)', 2.5);
        c.globalCompositeOperation = 'lighter';
        const inn = [291, 309], d0 = [Math.cos(-0.36), Math.sin(-0.36)], w = 7, src = [inn[0] - d0[0] * 380, inn[1] - d0[1] * 380], M = 150;
        for (const [ww, a] of [[26, 0.1], [15, 0.2], [8, 1]]) line(c, [src, inn], `rgba(255,250,238,${a})`, ww);
        for (let i = 0; i < M; i++) {
          const l = 0.4 + 0.29 * i / (M - 1), m = n(l), [r, gg, b] = cie(l), d1 = refr(d0, nl, 1 / m), q = hit(inn, d1, A, C), d2 = refr(d1, [-nr[0], -nr[1]], m);
          const f = k ? 255 * 0.055 : 255 * 0.0165, col = (z) => { const v = k ? [r, gg, b] : [1, 0.97, 0.92]; return `rgba(${v.map((x) => Math.round(clamp(x * f * z * 4, 0, 255))).join()},.5)`; };
          line(c, [inn, q], col(0.6), w); if (d2) { const e = [q[0] + d2[0] * 560, q[1] + d2[1] * 560], p = [-d2[1], d2[0]]; poly(c, [[q[0] - p[0] * 3.5, q[1] - p[1] * 3.5], [e[0] - p[0] * 5, e[1] - p[1] * 5], [e[0] + p[0] * 5, e[1] + p[1] * 5], [q[0] + p[0] * 3.5, q[1] + p[1] * 3.5]], col(1)); }
        }
        c.globalCompositeOperation = 'source-over'; line(c, [A, C], 'rgba(235,245,245,.55)', 2); line(c, [A, B], 'rgba(235,245,245,.55)', 2);
      };
    },
  },

  'diffraction-grating': {
    glsl: `
vec3 wl(float l){vec3 c=vec3(1.05,1.02,1.15)*exp(-.5*pow((vec3(l)-vec3(.61,.54,.455))/vec3(.042,.042,.028),vec3(2.)));c.r+=.35*exp(-.5*pow((l-.425)/.022,2.));return c;}
vec3 render(vec2 uv){vec3 ro=vec3(0,2.1,2.5),rd=ray(uv,ro,vec3(0,.0,.05),2.25);vec3 bg=mix(vec3(.17,.075,.035),vec3(.075,.03,.015),fbm(vec2(uv.x*3.+1.,uv.y*34.),4));float t=-ro.y/rd.y;vec3 p=ro+rd*t;bg*=.7+.5*exp(-length(p-vec3(-.6,0,-.4)));vec2 q=p.xz;float r=length(q);float sh=smoothstep(.86,1.12,length(q-vec2(.06,.05)));if(r>.95||r<.13)return bg*(r<.13?.55:mix(.2,1.,sh));
 vec3 v=-rd;vec3 T=vec3(q.x,0,q.y)/r;vec3 c=vec3(.03);vec3 L[3]=vec3[3](vec3(-1.6,2.2,-1.9),vec3(1.9,1.9,-1.5),vec3(.3,2.8,-2.6));float I[3]=float[3](1.,.7,.55);
 for(int i=0;i<3;i++){vec3 l=normalize(L[i]-p);vec3 h=normalize(l+v);float al=abs(dot(l+v,normalize(cross(T,vec3(0,1,0)))));c+=vec3(1.,.95,.86)*I[i]*(pow(sat(h.y),420.)*5.+.12*pow(sat(h.y),30.));
  if(ON&&r>.36){float s=abs(dot(l+v,T));for(int m=1;m<4;m++){float w=1.6*s/float(m);c+=wl(w)*I[i]*exp(-al*al*7.)*2.1/float(m);} // d (sin a + sin b) = m lambda, d = 1.6 um
  }}
 if(r<.36){c=mix(c,vec3(.3,.28,.25),.65);if(r<.33&&r>.3)c*=.6;if(r<.2)c=mix(bg*1.3,vec3(.35),.35);}else c+=vec3(.12,.115,.11)*(1.+.04*sin(r*900.));if(r>.925)c=mix(bg,vec3(.4),.4);return c;}`,
  },

  'gravitational-lensing': {
    live: true, still: 0, plateAA: 2,
    glsl: `
vec3 sky(vec3 d){vec3 c=vec3(0);for(int k=0;k<3;k++){float s=46.*pow(1.7,float(k));vec3 q=d*s,i=floor(q);vec3 h=h33(i+float(k)*9.);float r=length(q-i-.25-.5*h);c+=smoothstep(.16,.0,r)*step(.93,h.x)*mix(vec3(1.,.72,.45),vec3(.65,.8,1.),h.y)*(1.+4.*h.z*h.z);}float b=fbm(d*3.+2.,5);float g=exp(-pow(dot(d,normalize(vec3(.3,.9,.25)))*3.4,2.));return c+g*mix(vec3(.05,.03,.045),vec3(.42,.26,.17),smoothstep(.35,.75,b))*b*1.3;}
vec4 disc(vec3 p,float s){float r=length(p.xz);if(r<2.7||r>8.)return vec4(0);float a=atan(p.z,p.x);float w=3.2*pow(r,-1.5);float n=fbm(vec3(vec2(cos(a-uT*w*.6),sin(a-uT*w*.6))*2.4,r*3.4),5)*.6+.4*noise(vec2(r*11.,3.));float T=pow(2.9/r,1.4);vec3 k=mix(vec3(1.,.24,.05),vec3(1.,.82,.6),sat(T*1.1));float al=smoothstep(2.7,3.1,r)*smoothstep(8.,5.,r)*smoothstep(.2,.65,n);return vec4(k*T*5.*(.25+1.5*n*n)*s,al*.9);}
vec3 render(vec2 uv){float ca=.12*sin(uT*.15);vec3 ro=vec3(16.*sin(ca),2.1,16.*cos(ca)),rd=ray(rot(.16)*uv,ro,vec3(0),1.25);vec3 p=ro,v=rd,c=vec3(0);float T=1.;float h2=dot(cross(p,v),cross(p,v));bool fell=false;
 for(int i=0;i<340;i++){float r=length(p),dt=clamp(r*.055,.02,.9);vec3 a=ON?-1.5*h2*p/pow(r,5.):vec3(0);vec3 m=v+a*dt*.5;vec3 q=p+m*dt;if(q.y*p.y<0.){float f=p.y/(p.y-q.y);vec3 x=mix(p,q,f);float g=1.+.42*dot(normalize(vec3(-x.z,0,x.x)),-normalize(v))*sqrt(3./length(x));vec4 d=disc(x,pow(g,3.));c+=T*d.a*d.rgb;T*=1.-d.a;}v+=a*dt;p=q;if(length(p)<1.){fell=true;break;}if(length(p)>40.&&dot(p,v)>0.)break;}
 if(!fell)c+=T*sky(normalize(v));return c;}`,
  },

  'dielectric-breakdown-lightning': {
    live: true, still: 0.32,
    make(k, R) {
      const w = 110, h = 74, bolts = [];
      if (k) {
        const f = new Float32Array(w * h), on = new Int32Array(w * h).fill(-1), pts = [], cand = new Set();
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) f[y * w + x] = y / (h - 1);
        const add1 = (x, y, p) => { const i = y * w + x; on[i] = pts.length; pts.push({ x, y, p, kids: 0 }); f[i] = 0; cand.delete(i); for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const X = x + a, Y = y + b; if (X > 0 && X < w - 1 && Y > 0 && Y < h && on[Y * w + X] < 0) cand.add(Y * w + X); } };
        add1(58, 1, -1);
        for (let n = 0; n < 1500; n++) {
          for (let it = 0; it < 7; it++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (on[i] < 0) f[i] += 1.6 * ((f[i - 1] + f[i + 1] + f[i - w] + f[i + w]) / 4 - f[i]); }
          let sum = 0; const list = [...cand], ps = list.map((i) => (sum += Math.max(f[i], 0) ** 2.3)); // growth probability ~ potential^eta
          const r = R() * sum; let i = list[ps.findIndex((v) => v >= r)]; if (i === undefined) break; const x = i % w, y = (i / w) | 0; let p = -1; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = on[(y + b) * w + x + a]; if (o >= 0 && x + a >= 0 && x + a < w && (p < 0 || a * b === 0)) p = o; }
          add1(x, y, p); if (y >= h - 1) break;
        }
        const main = new Set(); for (let i = pts.length - 1; i >= 0; i = pts[i].p) main.add(i);
        const J = pts.map(() => [(R() - 0.5) * 6, (R() - 0.5) * 5]), at = (i) => [pts[i].x * W / w + J[i][0], pts[i].y * 500 / h + J[i][1]];
        for (let i = pts.length - 1; i > 0; i--) { pts[pts[i].p].kids += 1 + pts[i].kids; }
        pts.forEach((p, i) => { if (p.p >= 0) bolts.push({ a: at(p.p), b: at(i), m: main.has(i), w: main.has(i) ? 4.4 : 0.8 + Math.min(p.kids, 60) * 0.028 }); });
      } else { let q = [424, 0]; for (let i = 1; i <= 9; i++) { const e = [424 + (i % 2 ? 46 : -34) + (i > 6 ? 30 : 0), i * 55]; bolts.push({ a: q, b: e, m: true, w: 5 }); q = e; } }
      const roofs = Array.from({ length: 26 }, (_, i) => [i * 33 - 12, 480 + R() * 40, 30 + R() * 16, R(), R()]);
      return (c, t) => {
        const T = t % 2.6, fl = T < 0.15 ? T / 0.15 : T < 0.5 ? 0.85 + 0.15 * Math.sin(T * 90) : Math.max(0, 1 - (T - 0.5) * 1.6);
        wash(c, ['#0d1220', '#1d2437', '#3a3a4e']);
        for (let i = 0; i < 46; i++) { const x = noise(i, 1) * 1000 - 100, y = noise(i, 7) * 210 - 40, l = 0.12 + 0.75 * fl * Math.exp(-(((x - 430) / 210) ** 2)); glow(c, x, y, 110 + 60 * noise(i, 3), [70 + 130 * l, 78 + 120 * l, 110 + 130 * l], 0.34); }
        c.globalCompositeOperation = 'lighter'; const go = T < 0.15 ? T / 0.15 : 1;
        for (const [m, a, col] of [[7, 0.045, '120,130,255'], [3.2, 0.13, '160,175,255'], [1, 1, '244,244,255']]) for (const b of bolts) if (b.a[1] < go * 520) line(c, [b.a, b.b], `rgba(${col},${a * fl * (b.m ? 1 : 0.62)})`, b.w * m);
        c.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 26; i++) { const [x, y, ww, r, q] = roofs[i]; rect(c, x, y, ww, 130, '#0b0c13'); poly(c, [[x - 4, y], [x + ww / 2, y - 14 - r * 18], [x + ww + 4, y]], '#0d0e16'); line(c, [[x - 3, y], [x + ww / 2, y - 14 - r * 18]], `rgba(190,200,255,${0.4 * fl})`, 1.4); for (let j = 0; j < 3; j++) if (noise(i * 3 + j, 9) > 0.5) rect(c, x + 6 + j * 9, y + 14 + q * 20, 5, 8, 'rgba(255,190,96,.9)'); }
        rect(c, 0, 575, W, 25, '#08090e');
      };
    },
  },
};
