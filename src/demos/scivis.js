import { W, H, TAU, clamp, lerp, rgb, mix, ramp, noise, fbm, wash, glow, line, poly, raster, camera, solids, rng, unit } from './kit.js';

export default {
  'volume-rendering': {
    live: true, still: 0.4, plateAA: 2,
    glsl: `
// hydrogen 4d(z2)-like orbital: real radial and angular parts, signed so lobes of opposite phase differ
float psi(vec3 p){float r=length(p)*6.2;float c=p.y/max(length(p),1e-4);float R=(1.-r/12.)*r*r*exp(-r/4.);return R*(3.*c*c-1.)*.14;}
vec3 render(vec2 uv){float a=uT*.35+.5;vec3 ro=vec3(11.*sin(a),3.4,11.*cos(a)),rd=ray(uv,ro,vec3(0),1.52);vec3 bg=mix(vec3(.02,.022,.035),vec3(.055,.045,.05),smoothstep(.7,.0,length(uv)));vec3 l=normalize(vec3(-.6,.8,.4));float b=dot(ro,rd),q=b*b-dot(ro,ro)+25.;if(q<0.)return bg;q=sqrt(q);float t0=-b-q,t1=-b+q;
 if(!ON){float t=-dot(ro,normalize(vec3(sin(a),0,cos(a))))/dot(rd,normalize(vec3(sin(a),0,cos(a))));vec3 p=ro+rd*t;float d=psi(p);vec3 k=d>0.?vec3(1.,.5,.13):vec3(.12,.55,.62);float m=sat(d*d*.55);vec3 c=mix(bg,k,step(.12,abs(d))*.75);c=mix(c,k*.35,smoothstep(.05,.0,abs(abs(d)-.12)));return c;}
 vec3 c=vec3(0);float T=1.;const int N=120;float dt=(t1-t0)/float(N),j=h21(gl_FragCoord.xy);for(int i=0;i<N;i++){vec3 p=ro+rd*(t0+(float(i)+j)*dt);float d=psi(p),e=.05,m=d*d;float al=1.-exp(-(m*.62+.9*smoothstep(.2,.0,abs(abs(d)-.62)))*dt*.9);if(al>.001){vec3 g=vec3(psi(p+vec3(e,0,0)),psi(p+vec3(0,e,0)),psi(p+vec3(0,0,e)))-d;vec3 n=-normalize(g+1e-6)*sign(d);vec3 k=d>0.?mix(vec3(1.,.3,.06),vec3(1.,.8,.45),sat(m*.8)):mix(vec3(.04,.32,.42),vec3(.5,.95,.85),sat(m*.8));k*=.35+.9*sat(dot(n,l)*.6+.4)+.7*pow(sat(dot(n,normalize(l-rd))),24.);c+=T*al*k;T*=1.-al;if(T<.02)break;}}return c*1.25+T*bg;}`,
  },

  'isosurface-extraction': {
    make(k) {
      const n = 30, S = 4.4, val = (x, y, z) => { const g = (a, b, c, r) => r * r / ((x - a) ** 2 + (y - b) ** 2 + (z - c) ** 2 + 0.02); return g(-0.62, -0.35, 0.1, 0.78) + g(0.62, -0.42, 0, 0.74) + g(0.02, 0.62, 0.05, 0.72) + g(0.1, -0.3, 0.86, 0.45) - 1.25 - 0.13 * Math.sin(x * 5) * Math.sin(y * 5 + 1) * Math.sin(z * 5); };
      const at = (i) => (i / n - 0.5) * S, id = (x, y, z) => (z * (n + 1) + y) * (n + 1) + x, f = new Float32Array((n + 1) ** 3); for (let z = 0; z <= n; z++) for (let y = 0; y <= n; y++) for (let x = 0; x <= n; x++) f[id(x, y, z)] = val(at(x), at(y), at(z));
      const F = [], h = S / n, grad = (p) => { const e = 0.02; return unit([0, 1, 2].map((d) => { const a = [...p], b = [...p]; a[d] -= e; b[d] += e; return val(...a) - val(...b); })); };
      const tone = (p) => ramp(['#8c3b26', '#c9823a', '#e7c581'], (p[1] + 1.3) / 2.6);
      if (k) { // naive surface nets: one vertex per crossing cell, averaged from edge crossings
        const V = new Map(), cs = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], es = []; for (let a = 0; a < 8; a++) for (const b of [1, 2, 4]) if (!(a & b)) es.push([a, a | b]);
        for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = cs.map((c) => f[id(x + c[0], y + c[1], z + c[2])]); let m = 0; const s = [0, 0, 0]; for (const [a, b] of es) if (v[a] > 0 !== v[b] > 0) { const t = v[a] / (v[a] - v[b]); m++; for (let d = 0; d < 3; d++) s[d] += lerp(cs[a][d], cs[b][d], t); } if (m) V.set(id(x, y, z), [at(x + s[0] / m), at(y + s[1] / m), at(z + s[2] / m)]); }
        for (let z = 1; z < n; z++) for (let y = 1; y < n; y++) for (let x = 1; x < n; x++) for (const [d, u, w] of [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]]) { if (f[id(x, y, z)] > 0 === f[id(x + d[0], y + d[1], z + d[2])] > 0) continue; const g = (a, b) => V.get(id(x - a * u[0] - b * w[0], y - a * u[1] - b * w[1], z - a * u[2] - b * w[2])), pts = [g(0, 0), g(1, 0), g(1, 1), g(0, 1)]; if (pts.some((p) => !p)) continue; const c = [0, 1, 2].map((q) => pts.reduce((a, p) => a + p[q], 0) / 4); F.push({ pts, n: grad(c), col: tone(c) }); }
      } else for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (f[id(x, y, z)] > 0) for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { if (f[id(x + dx, y + dy, z + dz)] > 0) continue; const o = [at(x), at(y), at(z)], u = dx ? [0, h, 0] : [h, 0, 0], w = dz ? [0, h, 0] : [0, 0, h], b = o.map((v, i) => v + [dx, dy, dz][i] * h / 2), q = (s, t) => b.map((v, i) => v + u[i] * s / 2 + w[i] * t / 2); F.push({ pts: [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)], n: [dx, dy, dz], col: tone(o) }); }
      const cam = camera({ yaw: 0.55, pitch: 0.38, dist: 9, f: 1560, cy: 292 });
      return (c) => { wash(c, ['#ece3cd', '#d3c19a']); glow(c, 260, 140, 430, [255, 250, 234], 0.8); c.fillStyle = 'rgba(80,50,20,.22)'; c.beginPath(); c.ellipse(430, 520, 250, 34, 0, 0, TAU); c.fill(); solids(c, cam, F.filter((q) => { const s = q.pts.map(cam); return s.length; }), { edge: 'rgba(70,32,14,.42)', ambient: 0.36, light: [-0.5, 0.75, 0.6], spec: 0.2 }); };
    },
  },

  'line-integral-convolution': {
    make(k) {
      const vs = [[210, 190, 1.1], [560, 170, -0.95], [330, 440, -1.05], [650, 430, 1.2], [90, 430, 0.5], [450, 300, 0.35]];
      const fld = (x, y) => { let u = 0.0035, v = 0; for (const [a, b, s] of vs) { const dx = x - a, dy = y - b, d = dx * dx + dy * dy + 900; u += -dy * s / d; v += dx * s / d; } return [u, v]; };
      const pal = (m) => ramp(['#16303b', '#2f6f6d', '#c9a24e', '#f3dfa6', '#fff8e4'], clamp(m * 42));
      return (c) => {
        if (!k) { wash(c, ['#f0e7d0', '#e6d8b6']); for (let y = 24; y < H; y += 37) for (let x = 24; x < W; x += 37) { const [u, v] = fld(x, y), m = Math.hypot(u, v), a = Math.atan2(v, u), l = 10 + Math.min(m * 700, 20), q = (r, s) => [x + Math.cos(a) * r - Math.sin(a) * s, y + Math.sin(a) * r + Math.cos(a) * s], col = rgb(mix(pal(m), [40, 50, 50], 0.4)); line(c, [q(-l / 2, 0), q(l / 2 - 5, 0)], col, 2.4); poly(c, [q(l / 2, 0), q(l / 2 - 9, -5), q(l / 2 - 9, 5)], col); } return; }
        const w = 480, h = 360, s = W / w, R = rng('lic'), nz = Float32Array.from({ length: w * h }, () => R());
        raster(c, w, h, (x, y) => { let sum = 0, n = 0; const [u0, v0] = fld(x * s, y * s), m = Math.hypot(u0, v0); for (const d of [-1, 1]) { let px = x + 0.5, py = y + 0.5; for (let i = 0; i < 22; i++) { const X = px | 0, Y = py | 0; if (X < 0 || Y < 0 || X >= w || Y >= h) break; const g = 0.5 + 0.5 * Math.cos(Math.PI * i / 22); sum += nz[Y * w + X] * g; n += g; const [u, v] = fld(px * s, py * s), l = Math.hypot(u, v) || 1; px += d * u / l; py += d * v / l; } } const g = clamp((sum / n - 0.5) * 3.6 + 0.5); return pal(m).map((q) => clamp(q * (0.35 + 0.95 * g), 0, 255)); });
      };
    },
  },

  'perceptual-colormaps': {
    raw: true,
    glsl: `
vec3 jet(float t){return sat(1.5-abs(4.*t-vec3(3.,2.,1.)));}
vec3 vir(float t){const vec3 a=vec3(.2777,.0054,.3341),b=vec3(.1051,1.4046,1.3846),c=vec3(-.3309,.2148,.0951),d=vec3(-4.6342,-5.7991,-19.3324),e=vec3(6.2283,14.1799,56.6906),f=vec3(4.7764,-13.7451,-65.353),g=vec3(-5.4355,4.6459,26.3124);return a+t*(b+t*(c+t*(d+t*(e+t*(f+t*g)))));}
float dat(vec2 p){float v=.1+.32*exp(-dot(p-vec2(-.24,.06),p-vec2(-.24,.06))*9.)+.55*exp(-dot((p-vec2(.27,-.04))*vec2(1.,1.4),(p-vec2(.27,-.04))*vec2(1.,1.4))*11.)+.22*smoothstep(-.7,.7,p.x*.5+p.y);v+=.028*sin(length(p-vec2(-.24,.06))*75.)*exp(-dot(p-vec2(-.24,.06),p-vec2(-.24,.06))*24.);v+=.012*(fbm(p*9.,4)-.5);return v;}
vec3 render(vec2 uv){float t=sat(dat(uv+vec2(0,-.02)));if(uv.y<-.43)t=sat((uv.x+.6)/1.2);vec3 c=ON?vir(t):jet(t);if(uv.y<-.43&&(uv.y>-.436||uv.y<-.485||abs(uv.x)>.6))return vec3(.94,.9,.8);if(uv.y<-.42)return uv.y>-.43?vec3(.94,.9,.8):c;return sat(c);}`,
  },

  'shaded-relief': {
    raw: true,
    glsl: `
float hgt(vec2 p){p=p*2.3+vec2(4.2,1.7);p+=.25*vec2(fbm(p*1.3,4),fbm(p*1.3+7.,4));float r=0.,a=.5,w=1.;vec2 q=p;for(int i=0;i<8;i++){float n=1.-abs(2.*noise(q)-1.);n*=n;r+=a*n*w;w=sat(n*1.5);a*=.5;q=mat2(1.6,1.2,-1.2,1.6)*q+3.1;}return r*smoothstep(.05,.6,fbm(p*.55+2.,4));}
vec3 render(vec2 uv){float h=hgt(uv);vec3 t=h<.07?vec3(.62,.76,.78):h<.2?mix(vec3(.62,.7,.48),vec3(.83,.81,.58),(h-.07)/.13):h<.42?mix(vec3(.83,.81,.58),vec3(.78,.6,.4),(h-.2)/.22):mix(vec3(.78,.6,.4),vec3(.97,.95,.92),sat((h-.42)/.3));if(!ON)return t;
 float e=.0016;vec2 g=vec2(hgt(uv+vec2(e,0))-hgt(uv-vec2(e,0)),hgt(uv+vec2(0,e))-hgt(uv-vec2(0,e)))/(2.*e);if(h<.07)g*=.0;vec3 n=normalize(vec3(-g*.2,1.));float s=0.;for(int i=0;i<4;i++){float a=radians(135.+(float(i)-1.5)*32.);vec3 l=normalize(vec3(cos(a),sin(a),1.05));s+=sat(dot(n,l))*(i==1||i==2?.33:.17);} // multidirectional hillshade, light from the north-west
 float fl=normalize(vec3(0,0,1.05/1.45)).z*.725;float k=s/fl;vec3 c=t*mix(vec3(.24,.24,.42),vec3(1.06,1.03,.96),smoothstep(.15,1.18,k));c+=.16*smoothstep(1.02,1.35,k);float w=length(g)*.0016,ci=.055,f=abs(fract(h/ci+.5)-.5)*ci;if(h>.07)c*=1.-.2*smoothstep(w*1.1,w*.4,f);return c;}`,
  },

  'schlieren-imaging': {
    live: true, still: 3,
    glsl: `
float rho(vec2 p){vec2 q=p-vec2(-.04,-.12);float y=max(q.y+.05,0.);float wob=.035*smoothstep(.05,.5,y)*sin(y*13.-uT*3.5)+.13*smoothstep(.15,.75,y)*(fbm(vec2(q.x*4.,y*5.-uT*1.1),4)-.5);float w=.026+.085*y;float d=(q.x+wob)/w;float n=fbm(vec2(q.x*14.+wob*22.,y*12.-uT*2.4),5);float v=exp(-d*d)*smoothstep(-.02,.05,q.y+.02)*(1.-.35*y);v*=1.-smoothstep(.12,.6,y)*(.95*n);vec2 h=p-vec2(.4,-.36);float ay=max(h.y,0.);float d2=(h.x+.05*sin(ay*11.-uT*2.)+.09*(fbm(vec2(h.x*5.,ay*6.-uT*.8)+9.,4)-.5))/(.12+.05*ay);return v+.34*exp(-d2*d2)*smoothstep(-.03,.06,h.y)*exp(-ay*1.3)*(.6+.8*fbm(vec2(h.x*13.,ay*8.-uT*1.6),4));}
vec3 render(vec2 uv){float r=length(uv*vec2(1.,1.));vec3 c;float e=.0025;if(ON){vec2 g=vec2(rho(uv+vec2(e,0))-rho(uv-vec2(e,0)),rho(uv+vec2(0,e))-rho(uv-vec2(0,e)))/(2.*e);float k=g.x*.92+g.y*.3;c=vec3(.2,.19,.175)*(1.+.055*k*1.15);c=mix(c,vec3(1.,.72,.38),sat(k*.022));c=mix(c,vec3(.015,.05,.075),sat(-k*.04));}else c=vec3(.2,.19,.175);c*=smoothstep(.66,.56,r)*.9+.1;
 vec2 q=uv-vec2(-.04,-.32);float cd=box2(q-vec2(0,-.06),vec2(.035,.17));if(cd<0.)c=vec3(.62,.54,.42)*(.45+.65*smoothstep(.04,-.035,q.x));q=uv-vec2(-.04,-.17);if(box2(q-vec2(0,.0),vec2(.0025,.022))<0.)c=vec3(.02);vec2 f=q-vec2(.004*sin(uT*9.),.055);f.x/=.7+.0*f.y;float fl=length(vec2(f.x*(1.+smoothstep(-.03,.07,f.y)*2.2),f.y*.42))-.017;c+=vec3(5.,2.5,.7)*smoothstep(.006,-.008,fl)+vec3(.6,.3,.1)*exp(-max(fl,0.)*30.)*.35;
 q=uv-vec2(.4,-.43);float cup=max(box2(q,vec2(.105-.0*q.y,.07)),-9.);cup=min(cup,abs(length(q-vec2(.115,.0))-.038)-.009);if(cup<0.)c=vec3(.13,.2,.21)*(.5+1.3*smoothstep(.1,-.1,q.x));if(uv.y<-.49)c=vec3(.03);return c;}`,
  },

  'strange-attractor-density': {
    make(k) {
      const w = 480, h = 360, D = new Float32Array(w * h), C = new Float32Array(w * h); let x = 0.1, y = 0.1; const [a, b, c1, d] = [-1.7, 1.8, -1.9, -0.4];
      for (let i = 0; i < 2600000; i++) { const X = Math.sin(a * y) + c1 * Math.cos(a * x), Y = Math.sin(b * x) + d * Math.cos(b * y), dx = X - x; x = X; y = Y; if (i < 50) continue; const o = ((y / 3.3 + 0.5) * h | 0) * w + ((x / 6.1 + 0.5) * w | 0); D[o]++; C[o] += Math.abs(dx); }
      let mx = 0; for (const v of D) mx = Math.max(mx, v); const L = Math.log(1 + mx * 0.12);
      return (c) => raster(c, w, h, (i, j) => { const v = D[j * w + i], bg = [18, 17, 24]; if (!v) return bg; if (!k) return v / mx * 2.2 > 0.05 ? [250, 246, 235] : mix(bg, [250, 246, 235], clamp(v / mx * 7)); const t = clamp(Math.log(1 + v) / L), s = clamp(C[j * w + i] / v / 3.4), col = ramp(['#2d6f86', '#d98d3a', '#b7402f'], s); return mix(bg, mix(col, [255, 246, 222], t ** 3 * 0.85), t ** 1.15); });
    },
  },
};
