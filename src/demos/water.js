import { W, H, TAU, clamp, lerp, smooth, rgb, hex, mix, ramp, noise, fbm, wash, glow, line, dot, rect, raster } from './kit.js';

export default {
  'water-caustics': {
    live: true, still: 3, liveAA: 1,
    glsl: `
// caustic intensity from the focusing of a refracted wave normal field (area-ratio approximation)
vec2 disp(vec2 p,float t){vec2 g=vec2(0);float a=0.;for(int i=0;i<7;i++){a+=2.4;vec2 d=vec2(cos(a),sin(a));float f=1.6+.62*float(i),w=dot(p,d)*f+t*(.7+.18*float(i))+sin(dot(p,d.yx)*f*.45+t*.4)*1.3;g+=d*cos(w)*(.42/f)*1.05;}return g;}
float caus(vec2 p,float t){float e=.02;vec2 a=p+disp(p,t),b=p+vec2(e,0)+disp(p+vec2(e,0),t),c=p+vec2(0,e)+disp(p+vec2(0,e),t);float ar=abs((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x))/(e*e);return pow(min(.34/(ar+.075),4.),1.35);}
float dune(vec2 p){return .1*sin(p.x*1.1+p.y*.5)+.16*fbm(p*.6,3)+.012*sin(p.y*17.+sin(p.x*2.6)*2.2+3.*fbm(p*1.3,2));}
vec2 map(vec3 p){float d=(p.y-dune(p.xz))*.7;vec2 h=vec2(d,0.);for(int i=0;i<5;i++){float f=float(i);vec3 c=vec3(-1.5+f*.9+.3*sin(f*7.),.12,.1+.75*sin(f*2.7));vec3 r=vec3(.32,.2,.27)*(.75+.35*fract(f*.618));float s=sdEll(p-c,r)-.03*noise(p*5.+f)-.006*noise(p*24.);s*=.7;if(s<h.x)h=vec2(s,1.+f);}return h;}
vec3 render(vec2 uv){vec3 ro=vec3(0,1.25,4.4),rd=ray(uv,ro,vec3(0,.45,0),1.35),wa=vec3(.045,.3,.37);float t=uT*.75;vec3 c;vec2 h=march(ro,rd,18.);
 vec3 up=mix(wa*1.1,vec3(.16,.5,.55),smoothstep(-.05,.65,rd.y));if(h.x<0.)c=up;else{vec3 p=ro+rd*h.x,n=nrm(p);vec3 a=h.y<.5?vec3(.68,.56,.4):mix(vec3(.3,.25,.22),vec3(.42,.36,.24),h11(h.y*3.1));a*=.8+.35*fbm(p.xz*9.,4);if(h.y>.5)a=mix(a,vec3(.17,.24,.1),smoothstep(.45,.75,fbm(p*4.,3))*sat(n.y));
  float l=sat(n.y*.85+n.x*.25+.1);float k=ON?.42+.85*caus(p.xz*2.1+p.y*.5,t):1.;c=a*vec3(.42,.62,.62)*(1.05*l*k*mix(.5,1.,occ(p,n))+.22);c=mix(wa*.95,c,exp(-h.x*vec3(.16,.085,.075)));}
 return c*1.05;}`,
  },

  'fresnel-water-shading': {
    live: true, still: 4,
    glsl: `
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(1.05,.5,.24),vec3(.13,.24,.44),smoothstep(0.,.42,y));float x=d.x/max(-d.z,.1);c+=vec3(1.,.5,.2)*.55*exp(-14.*length(vec2(x+.35,y-.05)));
 float m1=.17+.13*fbm(vec2(x*2.2+3.,1.),5)-.09*abs(x-.1),m2=.03+.16*fbm(vec2(x*3.4+9.,4.),5);if(y<m1)c=mix(vec3(.36,.29,.38),vec3(.62,.44,.42),smoothstep(m1,.0,y));if(y<m2)c=vec3(.12,.135,.15)+.035*fbm(vec2(x*26.,y*60.),4);return c;}
vec3 render(vec2 uv){vec3 ro=vec3(0,1.05,0),rd=ray(uv,ro,vec3(0,.72,-1.2),1.05);if(rd.y>-.004)return sky(rd);float t=-ro.y/rd.y;vec3 p=ro+rd*t;float at=exp(-t*.05);
 vec2 q=p.xz;vec2 g=vec2(0);float a=.5;vec2 s=q*2.4;for(int i=0;i<4;i++){float e=.05;vec2 o=vec2(uT*.35,uT*.22)*(1.+float(i)*.4);float n0=noise(s+o);g+=a*vec2(noise(s+o+vec2(e,0))-n0,noise(s+o+vec2(0,e))-n0)/e;s=mat2(1.6,1.2,-1.2,1.6)*s;a*=.45;}
 vec3 n=normalize(vec3(-g.x*.045,1.,-g.y*.09)*vec3(at,1.,at)+vec3(0));vec3 r=reflect(rd,n);r.y=abs(r.y);vec3 R=sky(r);
 vec3 rf=refract(rd,n,1./1.33);float dp=.32+.32*sat(-p.z*.12-.05);vec2 b=p.xz+rf.xz/-rf.y*dp;vec2 ce=b*3.3;vec2 ic=floor(ce);float md=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 w=ic+vec2(x,y);vec2 k=w+.5+.36*(h22(w)*2.-1.)-ce;float d=length(k*vec2(1.,.85+.3*h21(w)))-.18*h21(w+3.);if(d<md){md=d;id=h21(w+9.);}}
 vec3 bed=mix(vec3(.13,.1,.06),mix(vec3(.48,.36,.24),vec3(.24,.27,.25),id),smoothstep(.52,.22,md))*(1.-.6*smoothstep(.05,.5,md));bed*=exp(-dp/-rf.y*vec3(1.5,.6,.65)*1.05);bed*=1.5;bed=mix(vec3(.03,.085,.08),bed,exp(-max(t-1.6,0.)*.35));
 float F=.02+.98*pow(1.-sat(dot(n,-rd)),5.);F=ON?F:.5;return mix(bed,R,F);}`,
  },

  'gerstner-waves': {
    live: true, still: 2.2, step: 0.6,
    glsl: `
vec3 W_(int i){float f=float(i);float a=.55+.9*sin(f*2.1+.4)*(.5+.08*f);return vec3(cos(a),sin(a),1.05*pow(1.36,f));}
// Before: summed sines displace height only. After: Gerstner orbits also pull points toward the crests.
float hgt(vec2 p,int N){vec2 x=p;if(ON)for(int k=0;k<3;k++){vec2 d=vec2(0);for(int i=0;i<N;i++){vec3 w=W_(i);float A=.135/w.z;d+=w.xy*A*cos(dot(w.xy,x)*w.z-uT*sqrt(9.8*w.z)*.45+float(i)*1.7)*1.12;}x=p-d;}
 float h=0.;for(int i=0;i<N;i++){vec3 w=W_(i);h+=.135/w.z*sin(dot(w.xy,x)*w.z-uT*sqrt(9.8*w.z)*.45+float(i)*1.7);}return h;}
vec2 map(vec3 p){return vec2(p.y-hgt(p.xz,8),1.);}
vec3 sk(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.62,.45,.3),vec3(.1,.17,.25),pow(y,.45));vec3 s=normalize(vec3(.35,.17,-1.));float m=sat(dot(d,s));c+=vec3(1.3,.9,.5)*pow(m,40.)*.5+vec3(6.,4.5,3.)*pow(m,1500.);c=mix(c,vec3(.4,.31,.27),smoothstep(.5,.72,fbm(d.xz/(y+.12)*.8,5))*.7);return c;}
vec3 render(vec2 uv){vec3 ro=vec3(0,1.05,3.),rd=ray(uv,ro,vec3(.1,.62,0.),1.2);vec2 h=march(ro,rd,34.);if(h.x<0.)return sk(rd);vec3 p=ro+rd*h.x;float e=.004+.004*h.x;int M=h.x>14.?8:ON?10:8;float h0=hgt(p.xz,M);vec3 n=normalize(vec3(h0-hgt(p.xz+vec2(e,0),M),e,h0-hgt(p.xz+vec2(0,e),M)));if(ON){float m=.12*exp(-h.x*.2);n=normalize(n+m*vec3(fbm(p.xz*7.+uT*.4,3)-.45,0.,fbm(p.xz*7.-uT*.3+9.,3)-.45));}
 float F=.02+.98*pow(1.-sat(dot(n,-rd)),5.);vec3 r=reflect(rd,n);r.y=abs(r.y);vec3 deep=vec3(.012,.07,.085),sss=vec3(.06,.42,.36)*smoothstep(-.1,.5,p.y)*(.35+.65*pow(sat(dot(rd,normalize(vec3(.35,0.,-1.)))),3.));
 vec3 c=mix(deep+sss,sk(r),F);if(ON){float cr=smoothstep(.2,.36,p.y+.1*fbm(p.xz*5.,3))*smoothstep(.35,.62,fbm(p.xz*11.+uT*.1,4));c=mix(c,vec3(.9,.9,.86),cr*.85);}return mix(c,sk(normalize(vec3(rd.x,.015,rd.z))),1.-exp(-h.x*h.x*.0022));}`,
  },

  'beer-lambert-absorption': {
    glsl: `
float bed(vec2 p){float r=length(p*vec2(1.,1.18)-vec2(-.12,.02));float a=atan(p.y,p.x);float isl=.3-r+.07*sin(a*3.+.6)*smoothstep(.02,.22,length(p))+.05*fbm(p*4.,3);float h=isl*1.1;h+=.055*fbm(p*9.+4.,5)-.03;float reef=exp(-pow((r-.62-.05*sin(a*4.))*9.,2.));h=h*smoothstep(1.2,.2,r)-.7*smoothstep(.62,1.05,r)+.27*reef*smoothstep(-.7,.5,sin(a*2.-1.)+.4);return h;}
vec3 render(vec2 uv){vec2 p=uv*1.62+vec2(.08,0.);float e=.004,h=bed(p);vec3 n=normalize(vec3(bed(p-vec2(e,0))-bed(p+vec2(e,0)),bed(p-vec2(0,e))-bed(p+vec2(0,e)),2.*e*2.2));float l=.35+1.05*sat(dot(n,normalize(vec3(-.6,.6,.7))));
 vec3 sand=vec3(.93,.78,.55)*(.92+.12*noise(p*60.));vec3 g=mix(sand,vec3(.1,.19,.06)*(.45+1.1*fbm(p*36.,4)),smoothstep(.055,.105,h+.03*fbm(p*20.,3)));float tree=noise(p*70.);g=mix(g,g*(.4+1.1*tree),smoothstep(.09,.12,h));
 vec3 reefc=mix(vec3(.62,.5,.34),vec3(.24,.19,.12),smoothstep(.45,.62,fbm(p*22.,4)));vec3 c=h>.0?g*l:mix(sand,reefc,smoothstep(-.02,-.12,h))*l;if(h>0.)return c*1.15;
 float d=-h;float foam=smoothstep(.016,.0,d+.012*sin(p.x*30.+p.y*24.)*noise(p*8.));
 if(!ON)c=mix(c,vec3(.12,.36,.62),.72);else{vec3 T=exp(-2.*d*vec3(12.5,3.1,1.55));c=c*T+vec3(.004,.05,.12)*(1.-T);}
 vec2 s=p*vec2(150.,190.);float sp=pow(noise(s+3.*fbm(p*9.,2)),9.);c+=sp*.22*(ON?1.:.6);return mix(c,vec3(.95),foam*.75)*1.15;}`,
  },

  'stable-fluids': {
    live: true, warm: 210,
    make(k) {
      const w = 160, h = 120, n = w * h, I = (x, y) => y * w + x;
      let u = new Float32Array(n), v = new Float32Array(n), a = new Float32Array(n), b = new Float32Array(n), tmp = new Float32Array(n), p = new Float32Array(n), div = new Float32Array(n);
      const samp = (f, x, y) => { x = clamp(x, 0.5, w - 1.5); y = clamp(y, 0.5, h - 1.5); const i = x | 0, j = y | 0, s = x - i, t = y - j, o = I(i, j); return (f[o] * (1 - s) + f[o + 1] * s) * (1 - t) + (f[o + w] * (1 - s) + f[o + w + 1] * s) * t; };
      const advect = (f, uu, vv, keep) => { const o = new Float32Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = I(x, y); o[i] = samp(f, x - uu[i], y - vv[i]) * keep; } return o; };
      const diffuse = (f) => { for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = I(x, y); tmp[i] = f[i] + 0.2 * (f[i - 1] + f[i + 1] + f[i - w] + f[i + w] - 4 * f[i]); } [tmp, f] = [f, tmp]; return f; };
      const step = (dt, t) => {
        const jets = [[34, 30, 0.95, 0.5, a], [126, 92, -0.95, -0.48, b]];
        for (const [x0, y0, dx, dy, dye] of jets) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) {
          if (x * x + y * y > 16) continue; const i = I(x0 + x, y0 + y); dye[i] = Math.min(1, dye[i] + (k ? 0.5 : 0.24));
          if (k) { u[i] = dx * 1.5 + 0.5 * Math.sin(t * 2.3 + x0); v[i] = dy * 1.5 + 0.6 * Math.cos(t * 1.9 + x0); }
        }
        if (!k) { for (let i = 0; i < 2; i++) { a = diffuse(a); b = diffuse(b); } return; }
        const nu = advect(u, u, v, 0.999), nv = advect(v, u, v, 0.999); u = nu; v = nv;
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = I(x, y); div[i] = 0.5 * (u[i + 1] - u[i - 1] + v[i + w] - v[i - w]); }
        for (let it = 0; it < 26; it++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = I(x, y); p[i] = (p[i - 1] + p[i + 1] + p[i - w] + p[i + w] - div[i]) * 0.25; }
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = I(x, y); u[i] -= 0.5 * (p[i + 1] - p[i - 1]); v[i] -= 0.5 * (p[i + w] - p[i - w]); }
        for (let x = 0; x < w; x++) u[x] = v[x] = u[n - 1 - x] = v[n - 1 - x] = 0;
        for (let y = 0; y < h; y++) u[I(0, y)] = v[I(0, y)] = u[I(w - 1, y)] = v[I(w - 1, y)] = 0;
        a = advect(a, u, v, 0.9985); b = advect(b, u, v, 0.9985);
      };
      const A = hex('#9c2f22'), B = hex('#1f4a5c');
      return {
        step,
        draw: (c) => raster(c, w * 2, h * 2, (x, y) => {
          const X = x / 2, Y = y / 2, da = clamp(samp(a, X, Y) * 1.5), db = clamp(samp(b, X, Y) * 1.5), g = 0.97 + 0.03 * noise(x * 0.7, y * 0.7);
          return [0, 1, 2].map((i) => [244, 235, 214][i] * g * Math.exp(-2.6 * da * (1 - A[i] / 255)) * Math.exp(-2.6 * db * (1 - B[i] / 255)));
        }),
      };
    },
  },

  'smoothed-particle-hydrodynamics': {
    live: true, warm: 78,
    make(k, R) {
      const hR = 17, P = [];
      for (let y = 0; y < 34; y++) for (let x = 0; x < 24; x++) P.push({ x: 46 + x * 9.6 + R(), y: 548 - y * 9.6 + R(), u: 0, v: 0, r: 0, p: 0 });
      const wall = (q) => { const e = 0.35; if (q.x < 34) { q.x = 34; q.u *= -e; } if (q.x > 766) { q.x = 766; q.u *= -e; } if (q.y > 552) { q.y = 552; q.v *= -e; } if (q.x > 560 && q.x < 640 && q.y > 470) { if (q.y < 482) { q.y = 470; q.v *= -e; } else { q.x = q.x < 600 ? 560 : 640; q.u *= -e; } } };
      const step = () => {
        if (!k) { for (const q of P) { q.u += (q.i ??= (R() - 0.12) * 5) * 0.03; q.v += 0.35; q.x += q.u; q.y += q.v; wall(q); if (q.y > 550) q.u *= 0.93; } return; }
        for (let s = 0; s < 3; s++) {
          const G = new Map(), key = (x, y) => (x / hR | 0) * 4096 + (y / hR | 0);
          for (const q of P) { const i = key(q.x, q.y); G.has(i) ? G.get(i).push(q) : G.set(i, [q]); }
          const near = (q, f) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of G.get(key(q.x + i * hR, q.y + j * hR)) ?? []) { const dx = o.x - q.x, dy = o.y - q.y, d2 = dx * dx + dy * dy; if (d2 < hR * hR) f(o, dx, dy, d2); } };
          for (const q of P) { let r = 0; near(q, (o, dx, dy, d2) => { r += (1 - d2 / (hR * hR)) ** 3; }); q.r = r; q.p = Math.max(0, 0.42 * (r - 2.5)); }
          for (const q of P) {
            let fx = 0, fy = 0;
            near(q, (o, dx, dy, d2) => { if (o === q) return; const d = Math.sqrt(d2) || 0.01, m = 1 - d / hR, f = -(q.p + o.p) * 0.5 * m * m / o.r * 5.2; fx += dx / d * f + 0.17 * (o.u - q.u) * m / o.r * 2; fy += dy / d * f + 0.17 * (o.v - q.v) * m / o.r * 2; });
            q.fx = fx; q.fy = fy + 0.055;
          }
          for (const q of P) { q.u = clamp(q.u + q.fx, -7, 7); q.v = clamp(q.v + q.fy, -7, 7); q.x += q.u; q.y += q.v; wall(q); }
        }
      };
      const blob = Object.assign(document.createElement('canvas'), { width: 800, height: 600 }), bc = blob.getContext('2d', { willReadFrequently: true });
      return {
        step,
        draw(c) {
          wash(c, ['#e9dfc8', '#d9c9a6']);
          rect(c, 556, 478, 88, 76, '#8a6142'); rect(c, 556, 478, 88, 10, '#a97d58');
          bc.clearRect(0, 0, W, H);
          for (const q of P) { const s = clamp(Math.hypot(q.u, q.v) / 5), col = ramp(['#174a5e', '#2b7f92', '#7fc0c4', '#eef7f2'], s); glow(bc, q.x, q.y, 15, col, 0.95); }
          const im = bc.getImageData(0, 0, W, H); for (let i = 3; i < im.data.length; i += 4) im.data[i] = im.data[i] > 130 ? 255 : im.data[i] > 105 ? (im.data[i] - 105) * 10 : 0;
          bc.putImageData(im, 0, 0); c.drawImage(blob, 0, 0);
          c.strokeStyle = '#5d4030'; c.lineWidth = 10; c.strokeRect(24, -20, 752, 582); rect(c, 0, 562, W, 38, '#5d4030');
        },
      };
    },
  },

  'curl-noise': {
    make(k, R) {
      const psi = (x, y) => fbm(x * 0.0042 + 3, y * 0.0042 + 8, 2) * 420, e = 1.5, lines = [];
      const vel = (x, y) => (k ? [(psi(x, y + e) - psi(x, y - e)) / (2 * e), -(psi(x + e, y) - psi(x - e, y)) / (2 * e)] : [(fbm(x * 0.0042 + 3, y * 0.0042 + 8, 4) - 0.47) * 6, (fbm(x * 0.0042 + 43, y * 0.0042 + 58, 4) - 0.47) * 6]);
      for (let i = 0; i < 1500; i++) { let x = R() * 900 - 50, y = R() * 700 - 50; const p = [[x, y]]; for (let s = 0; s < 90; s++) { const [u, v] = vel(x, y), m = Math.hypot(u, v) || 1, q = Math.min(m, 1.2) / m * 2.6; x += u * q; y += v * q; p.push([x, y]); } lines.push({ p, s: R() }); }
      return (c) => {
        wash(c, ['#1f2c33', '#17211f'], 0, 0, W, H);
        for (const { p, s } of lines) { c.globalAlpha = 0.5; line(c, p, rgb(ramp(['#7a4a2a', '#c98a3f', '#f1d9a0', '#7fa7a3'], s)), 0.7 + s * 0.8); dot(c, ...p.at(-1), 1.6, 'rgba(255,244,214,.9)'); }
        c.globalAlpha = 1;
      };
    },
  },

  'wave-equation-ripples': {
    live: true, warm: 150,
    make(k, R) {
      const w = 260, h = 195, n = w * h; let a = new Float32Array(n), b = new Float32Array(n); const bed = new Uint8ClampedArray(n * 3), drops = [];
      const stones = Array.from({ length: 420 }, () => [R() * w, R() * h, 5 + R() * 8, R(), R()]);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let c = [58, 62, 48]; for (const [X, Y, r, s, g] of stones) { const d = Math.hypot((x - X), (y - Y) * (0.9 + g * 0.9)) / r; if (d < 1) { const l = 0.7 + 0.35 * Math.sqrt(1 - d ** 4) - 0.22 * ((x - X) + (y - Y)) / r * 0.5; c = ramp(['#6f7f7a', '#a78f6c', '#8a6a52', '#c1b08c', '#5b6668'], s).map((v) => v * l * (0.95 + 0.1 * noise(x * 0.4, y * 0.4))); } } bed.set(c, (y * w + x) * 3); }
      const drop = (x, y, s = 1) => { for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const o = (y + j) * w + x + i, d = Math.hypot(i, j); if (d < 5 && o >= 0 && o < n) a[o] -= Math.cos(d / 5 * 1.57) * 2.6 * s; } drops.push([x, y, 0]); };
      let q = 0;
      return {
        step() {
          if (q++ % 46 === 0) drop([90, 178, 128, 60, 205][(q / 46 | 0) % 5], [70, 116, 150, 128, 52][(q / 46 | 0) % 5]);
          drops.forEach((d) => d[2]++); if (drops.length > 5) drops.shift();
          if (k) for (let s = 0; s < 2; s++) { for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; b[i] = ((a[i - 1] + a[i + 1] + a[i - w] + a[i + w]) * 0.5 - b[i]) * 0.9945; } [a, b] = [b, a]; }
        },
        draw(c) {
          raster(c, w, h, (x, y) => {
            const i = y * w + x, gx = k && x > 0 && x < w - 1 ? a[i + 1] - a[i - 1] : 0, gy = k && y > 0 && y < h - 1 ? a[i + w] - a[i - w] : 0;
            const X = clamp(Math.round(x + gx * 16), 0, w - 1), Y = clamp(Math.round(y + gy * 16), 0, h - 1), o = (Y * w + X) * 3, s = clamp((-gx - gy) * 1.9, -0.6, 1) , sky = 0.13 + Math.max(s, 0) * 0.75, f = 1 + Math.min(s, 0) * 0.8;
            return [bed[o] * 0.62 * f * (1 - sky) + 214 * sky, bed[o + 1] * 0.86 * f * (1 - sky) + 226 * sky, bed[o + 2] * 0.88 * f * (1 - sky) + 224 * sky];
          });
          if (!k) for (const [x, y, t] of drops) { c.strokeStyle = `rgba(235,242,238,${clamp(0.6 - t / 260)})`; c.lineWidth = 2.5; c.beginPath(); c.arc(x / w * W, y / h * H, 8 + t * 1.5, 0, TAU); c.stroke(); }
        },
      };
    },
  },
};
