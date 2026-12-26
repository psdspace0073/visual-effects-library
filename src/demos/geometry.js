import { W, H, TAU, clamp, lerp, smooth, ease, rgb, hex, mix, ramp, noise, fbm, wash, glow, poly, line, dot, rect, tooth, camera, sub, add, mul, dot3, cross, unit, solids, colonize, pipe, limbs, naiveTree } from './kit.js';

const crown = (x, y) => ((x - 400) / 285) ** 2 + ((y - 225) / 190) ** 2 < 1 && y < 390;

export default {
  'space-colonization': {
    live: true, still: 9,
    make(k, R) {
      const nodes = pipe(k ? colonize(R, { inside: crown, n: 1500, trunk: 130, reach: 70, kill: 11 }) : naiveTree(400, 560, 150, -Math.PI / 2, 6, 0.42), k ? 0.62 : 1.6);
      const tips = nodes.map((n, i) => ({ ...n, i })).filter((n) => n.tip || (k && n.r < 1.1 && R() < 0.5));
      const petals = tips.flatMap((n) => Array.from({ length: k ? 3 : 1 }, () => ({ i: n.i, x: n.x + (R() - 0.5) * 16, y: n.y + (R() - 0.5) * 16, r: 2 + R() * 4.2, c: ramp(['#f7dfe0', '#eeb4bd', '#d9808f'], R()) })));
      return (c, t) => {
        wash(c, ['#dfe6e0', '#f3ead6', '#f6e3c6']);
        glow(c, 590, 170, 260, [255, 238, 200], 0.9);
        c.fillStyle = '#a9b08a'; c.beginPath(); c.moveTo(0, 520); c.quadraticCurveTo(260, 480, 480, 520); c.quadraticCurveTo(680, 550, 800, 505); c.lineTo(800, 600); c.lineTo(0, 600); c.fill();
        c.fillStyle = 'rgba(70,60,30,.22)'; c.beginPath(); c.ellipse(400, 562, 210, 16, 0, 0, TAU); c.fill();
        const upto = Math.ceil(nodes.length * ease(t / 5));
        limbs(c, nodes, '#4b3427', upto);
        for (const p of petals) if (p.i < upto) dot(c, p.x, p.y, p.r * clamp((upto - p.i) / 60), rgb(p.c, 0.85));
      };
    },
  },

  'fractal-terrain': {
    step: 0.55,
    glsl: `
float hgt(vec2 p){int n=ON?10:2;float a=.5,s=0.;vec2 d=vec2(0),q=p*.55+vec2(3.7,1.2);
 for(int i=0;i<n;i++){vec2 e=vec2(.01,0);float v=noise(q);vec2 g=vec2(noise(q+e.xy)-v,noise(q+e.yx)-v)/.01;d+=g*.75;s+=a*v/(1.+dot(d,d)*(ON?1.:.0));a*=.5;q=mat2(1.6,1.2,-1.2,1.6)*q;}
 return ON?s*2.45-.62:s*1.9-.75;}
vec2 map(vec3 p){return vec2((p.y-hgt(p.xz))*.8,1.);}
vec3 render(vec2 uv){vec3 ro=vec3(0,1.75,-3.2),rd=ray(uv,ro,vec3(0,.55,1.5),1.25),l=normalize(vec3(-.75,.42,.25));
 vec3 sky=mix(vec3(.8,.55,.36),vec3(.16,.3,.5),sat(rd.y*2.2+.15));sky+=vec3(1.,.7,.4)*.35*pow(sat(dot(rd,l)),8.);
 vec2 h=march(ro,rd,14.);if(h.x<0.)return sky;vec3 p=ro+rd*h.x;
 vec3 n=nrm(p);float s=1.,t=.03;for(int i=0;i<40;i++){float d=p.y+l.y*t-hgt(p.xz+l.xz*t);s=min(s,14.*d/t);t+=.05+.02*float(i)*.2;}s=sat(s);
 vec3 rock=mix(vec3(.3,.22,.17),vec3(.46,.37,.29),noise(p.xz*vec2(3,9)+p.y*8.));vec3 grass=vec3(.2,.24,.09);
 vec3 a=mix(rock,grass,smoothstep(.72,.88,n.y)*smoothstep(1.,.45,p.y));if(ON)a=mix(a,vec3(.92,.94,1.),smoothstep(.95,1.2,p.y+n.y*.35-.15)*smoothstep(.45,.7,n.y));
 vec3 c=a*(vec3(2.5,1.9,1.35)*sat(dot(n,l))*s+vec3(.16,.23,.36)*(.5+.5*n.y));return mix(c,sky,1.-exp(-h.x*h.x*.0045));}`,
  },

  'voronoi-tessellation': {
    glsl: `
vec2 site(vec2 c){return ON?.5+.46*sin(6.28*h22(c)+.3):vec2(.5);}
vec3 render(vec2 uv){vec2 p=uv*7.+vec2(20.),i=floor(p),f=fract(p),mr,mc;float md=9.;
 for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=vec2(x,y),r=g+site(i+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mc=i+g;}}
 float e=9.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){vec2 g=vec2(x,y),r=g+site(i+g)-f;if(dot(mr-r,mr-r)>1e-4)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}
 vec2 c=(mc+site(mc)-20.)/7.;float a=h21(mc),q=length(c-vec2(.18,.1));
 vec3 g=mix(vec3(.95,.62,.12),vec3(.75,.16,.07),smoothstep(.1,.42,q));g=mix(g,vec3(.05,.2,.38),smoothstep(.42,.62,q+.12*a));g=mix(g,vec3(.06,.3,.2),smoothstep(-.18,-.34,c.y+.1*a));
 g*=.55+.9*a;float ripple=fbm(uv*16.+a*40.,3);g*=.7+.7*ripple;g+=.25*g*smoothstep(.62,.0,length(uv-vec2(.18,.1)));
 float lead=smoothstep(.035,.055,e);float bev=sat(1.-abs(e-.022)/.02);vec3 pb=vec3(.045,.04,.038)+vec3(.16,.15,.14)*bev*bev;
 return mix(pb,g*2.1*(1.-.25*smoothstep(.2,.0,e)),lead);}`,
  },

  'delaunay-triangulation': {
    make(k, R) {
      const out = () => 12 + R() * 14, pts = [[-40, -43], [841, -41], [-42, 640], [840, 643]];
      for (let i = 1; i < 9; i++) pts.push([i * 89 + R() * 9, -out()], [i * 89 - R() * 9, 600 + out()]);
      for (let i = 1; i < 7; i++) pts.push([-out(), i * 86 + R() * 9], [800 + out(), i * 86 - R() * 9]);
      const ridge = (x) => 330 - 190 * Math.exp(-(((x - 300) / 130) ** 2)) - 120 * Math.exp(-(((x - 590) / 120) ** 2));
      for (let i = 0; i < 26; i++) pts.push([i * 31 + 8, ridge(i * 31 + 8)]);
      while (pts.length < 210) { const p = [R() * 780 + 10, R() * 580 + 10]; if (pts.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 24)) pts.push(p); }
      const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      // sweep triangulation: valid, but full of slivers
      const o = pts.map((_, i) => i).sort((a, b) => pts[a][0] - pts[b][0] || pts[a][1] - pts[b][1]);
      let tris = [], hull = [];
      const P = (i) => pts[i];
      hull = area(P(o[0]), P(o[1]), P(o[2])) > 0 ? [o[0], o[1], o[2]] : [o[0], o[2], o[1]];
      tris.push([...hull]);
      for (const i of o.slice(3)) {
        const n = hull.length, vis = hull.map((h, j) => area(P(h), P(hull[(j + 1) % n]), P(i)) < -1e-9);
        if (!vis.includes(true)) continue;
        let s = vis.findIndex((v, j) => v && !vis[(j + n - 1) % n]), e = s;
        while (vis[e % n]) { tris.push([hull[(e + 1) % n], hull[e % n], i]); e++; }
        const keep = []; for (let j = e; j <= s + n; j++) keep.push(hull[j % n]);
        hull = [...keep, i];
      }
      if (k) { // Lawson flips until every circumcircle is empty
        const inC = (a, b, c, d) => { const [ax, ay, bx, by, cx, cy] = [a[0] - d[0], a[1] - d[1], b[0] - d[0], b[1] - d[1], c[0] - d[0], c[1] - d[1]]; return (ax * ax + ay * ay) * (bx * cy - cx * by) - (bx * bx + by * by) * (ax * cy - cx * ay) + (cx * cx + cy * cy) * (ax * by - bx * ay) > 1e-6; };
        for (let pass = 0, flipped = true; flipped && pass < 200; pass++) {
          flipped = false;
          const edge = new Map(), dirty = new Set();
          tris.forEach((t, ti) => t.forEach((a, j) => edge.set(a + '_' + t[(j + 1) % 3], [ti, t[(j + 2) % 3]])));
          for (const [key, [t1, c1]] of edge) {
            const [a, b] = key.split('_').map(Number), other = edge.get(b + '_' + a);
            if (!other || dirty.has(t1) || dirty.has(other[0])) continue;
            if (inC(P(a), P(b), P(c1), P(other[1]))) { tris[t1] = [c1, a, other[1]]; tris[other[0]] = [other[1], b, c1]; dirty.add(t1).add(other[0]); flipped = true; }
          }
        }
      }
      const col = (x, y) => {
        const r = ridge(x);
        if (y < r) return ramp(['#d9826a', '#e8b27c', '#f3dcae'], (y - 40) / 330 + (Math.hypot(x - 640, y - 110) < 70 ? 0.9 : 0));
        return y < r + 60 && r < 260 ? hex('#f4ead8') : ramp(['#7d8f9b', '#4f6f78', '#2f5250', '#25403a'], (y - r - 30) / 330);
      };
      return (c) => {
        rect(c, 0, 0, W, H, '#ddd');
        tris.forEach(([a, b, d], i) => {
          const p = [P(a), P(b), P(d)], x = (p[0][0] + p[1][0] + p[2][0]) / 3, y = (p[0][1] + p[1][1] + p[2][1]) / 3, s = 0.9 + 0.2 * noise(i * 7.3, 3);
          poly(c, p, rgb(mix([0, 0, 0], col(x, y), 1).map((v) => Math.min(255, v * s))), 'rgba(255,250,235,.55)', 1.1);
        });
      };
    },
  },

  'wave-function-collapse': {
    make(k, R) {
      // a tile is four edge sockets N E S W; 1 = canal, 0 = land
      const base = [[0, 0, 0, 0, 5], [1, 0, 1, 0, 3], [1, 1, 0, 0, 3], [1, 1, 1, 0, 0.9], [1, 1, 1, 1, 0.35], [1, 0, 0, 0, 0.25]];
      const tiles = [];
      base.forEach((b) => { for (let r = 0; r < 4; r++) { const s = [0, 1, 2, 3].map((i) => b[(i + r) % 4]), key = s.join(''); if (!tiles.some((t) => t.key === key)) tiles.push({ s, w: b[4], key }); } });
      const nx = 14, ny = 11, sz = 60, ox = -20, oy = -30, N = nx * ny, D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
      const pick = (opts) => { let r = R() * opts.reduce((a, i) => a + tiles[i].w, 0); return opts.find((i) => (r -= tiles[i].w) <= 0) ?? opts[0]; };
      const all = tiles.map((_, i) => i);
      let cells;
      const solve = () => {
        cells = Array.from({ length: N }, () => all);
        for (;;) {
          let best = -1, be = 1e9;
          cells.forEach((o, i) => { if (o.length > 1) { const e = o.length + R() * 0.5; if (e < be) { be = e; best = i; } } });
          if (best < 0) return true;
          cells[best] = [pick(cells[best])];
          const stack = [best];
          while (stack.length) {
            const i = stack.pop(), x = i % nx, y = (i / nx) | 0;
            for (let d = 0; d < 4; d++) {
              const X = x + D[d][0], Y = y + D[d][1];
              if (X < 0 || Y < 0 || X >= nx || Y >= ny) continue;
              const j = Y * nx + X, ok = new Set(cells[i].map((o) => tiles[o].s[d])), left = cells[j].filter((o) => ok.has(tiles[o].s[(d + 2) % 4]));
              if (!left.length) return false;
              if (left.length < cells[j].length) { cells[j] = left; stack.push(j); }
            }
          }
        }
      };
      if (k) while (!solve()); else cells = Array.from({ length: N }, () => [pick(all)]);
      const deco = Array.from({ length: N }, () => Array.from({ length: 5 }, () => [R(), R(), R()]));
      return (c) => {
        rect(c, 0, 0, W, H, '#d9cda4');
        const pass = (col, w) => cells.forEach(([t], i) => {
          const x = ox + (i % nx) * sz + sz / 2, y = oy + ((i / nx) | 0) * sz + sz / 2, s = tiles[t].s, on = [0, 1, 2, 3].filter((d) => s[d]);
          c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt';
          const end = (d) => [x + D[d][0] * sz / 2, y + D[d][1] * sz / 2];
          c.beginPath();
          if (on.length === 2) { c.moveTo(...end(on[0])); c.quadraticCurveTo(x, y, ...end(on[1])); }
          else on.forEach((d) => { c.moveTo(x, y); c.lineTo(...end(d)); });
          c.stroke();
          if (on.length !== 2 && on.length) dot(c, x, y, w / 2 + (on.length === 1 ? 5 : 0), col);
        });
        cells.forEach((_, i) => { const x = ox + (i % nx) * sz, y = oy + ((i / nx) | 0) * sz; c.fillStyle = rgb(ramp(['#cfc48e', '#c0bd86', '#d8c897'], noise(i * 1.7, 2)), 1); c.fillRect(x, y, sz + 0.5, sz + 0.5); });
        pass('#8f8358', 27); pass('#efe2b8', 23); pass('#5f97a0', 16); pass('#86b8bb', 7);
        cells.forEach(([t], i) => {
          if (tiles[t].key !== '0000') return;
          const x = ox + (i % nx) * sz, y = oy + ((i / nx) | 0) * sz;
          deco[i].forEach(([a, b, s], j) => {
            const X = x + 10 + a * 40, Y = y + 10 + b * 40;
            if (j === 0 && s < 0.55) { rect(c, X - 10, Y - 6, 24, 18, 'rgba(60,40,10,.25)'); rect(c, X - 12, Y - 10, 24, 9, '#b4593c'); rect(c, X - 12, Y - 1, 24, 9, '#96452f'); }
            else { dot(c, X + 2, Y + 3, 5 + s * 4, 'rgba(60,40,10,.22)'); dot(c, X, Y, 5 + s * 4, '#6b7f4a'); dot(c, X - 1.5, Y - 1.5, 3 + s * 2, '#8a9b5c'); }
          });
        });
        tooth(c, R);
      };
    },
  },

  'poisson-disk-sampling': {
    make(k, R) {
      const r = 41, pts = [];
      if (k) { // Bridson 2007
        const g = r / Math.SQRT2, gw = Math.ceil(880 / g), gh = Math.ceil(680 / g), grid = new Array(gw * gh), active = [];
        const put = (p) => { pts.push(p); active.push(p); grid[((p[1] + 40) / g | 0) * gw + ((p[0] + 40) / g | 0)] = p; };
        const ok = (p) => {
          if (p[0] < -40 || p[1] < -40 || p[0] >= 840 || p[1] >= 640) return false;
          const X = (p[0] + 40) / g | 0, Y = (p[1] + 40) / g | 0;
          for (let y = Y - 2; y <= Y + 2; y++) for (let x = X - 2; x <= X + 2; x++) { const q = x >= 0 && x < gw && grid[y * gw + x]; if (q && Math.hypot(q[0] - p[0], q[1] - p[1]) < r) return false; }
          return true;
        };
        put([400, 300]);
        while (active.length) {
          const i = (R() * active.length) | 0, a = active[i];
          let hit = false;
          for (let j = 0; j < 30 && !hit; j++) { const t = R() * TAU, d = r * (1 + R()), p = [a[0] + Math.cos(t) * d, a[1] + Math.sin(t) * d]; if (ok(p)) { put(p); hit = true; } }
          if (!hit) active.splice(i, 1);
        }
      } else for (let i = 0; i < 300; i++) pts.push([R() * 880 - 40, R() * 680 - 40]);
      const trees = pts.map((p) => ({ p, s: 15 + R() * 5, h: R(), l: Array.from({ length: 13 }, () => [R() * TAU, Math.sqrt(R()), R()]) }));
      return (c) => {
        wash(c, ['#b9b47c', '#a8a96d', '#99a066'], 0, 0, W, H);
        for (let i = 0; i < 1500; i++) { c.fillStyle = R() < 0.5 ? 'rgba(80,90,30,.12)' : 'rgba(240,230,170,.16)'; c.fillRect(R() * W, R() * H, 6, 2); }
        for (const { p, s } of trees) { c.fillStyle = 'rgba(38,42,16,.42)'; c.beginPath(); c.ellipse(p[0] + 11, p[1] + 11, s * 1.15, s, 0.7, 0, TAU); c.fill(); }
        for (const { p, s, h, l } of trees) {
          const a = ramp(['#3f5a2c', '#58702f', '#7c8536', '#a5823a'], h);
          dot(c, ...p, s, rgb(mix(a, [20, 30, 10], 0.35)));
          l.forEach(([t, d, b]) => { const x = p[0] + Math.cos(t) * d * s * 0.72, y = p[1] + Math.sin(t) * d * s * 0.72; dot(c, x, y, s * 0.36, rgb(mix(a, [235, 225, 150], clamp(0.12 + 0.3 * b - (x - p[0] + y - p[1]) / s * 0.2)))); });
        }
      };
    },
  },

  'implicit-sdf-modeling': {
    glsl: `
vec2 map(vec3 p){float k=ON?.42:.0001;float d=sdEll(p-vec3(0,.72,0),vec3(.52,.62,.46));
 d=smin(d,length(p-vec3(.42,1.42,.02))-.33,k);d=smin(d,length(p-vec3(-.38,1.62,-.05))-.24,k);
 d=smin(d,sdCap(p,vec3(.2,.5,0),vec3(.95,.2,.25),.17),k);d=smin(d,sdCap(p,vec3(-.2,.5,0),vec3(-.95,.18,.2),.17),k);
 d=smin(d,sdCap(p,vec3(-.38,1.62,-.05),vec3(.42,1.42,.02),.1),k);
 d=smin(d,sdCap(p,vec3(0,.5,-.1),vec3(.05,.12,-.75),.16),k);
 float cut=length(p-vec3(.06,.84,.5))-.3;d=ON?smax(d,-cut,.12):d;
 return p.y<d?vec2(p.y,0.):vec2(d,1.);}
vec3 render(vec2 uv){vec3 ro=vec3(.5,1.55,4.2),rd=ray(uv,ro,vec3(0,.84,0),1.75),l=normalize(vec3(-.55,.8,.45));
 vec2 h=march(ro,rd,14.);vec3 bg=mix(vec3(.62,.42,.3),vec3(.78,.62,.47),sat(uv.y+.5));if(h.x<0.)return bg*.9;
 vec3 p=ro+rd*h.x,n=nrm(p);float s=shadow(p+n*.004,l,9.),o=occ(p,n);
 vec3 a=h.y<.5?bg*.62:vec3(.72,.5,.36)*(.93+.1*fbm(p*14.,3));
 vec3 c=a*(vec3(2.1,1.9,1.6)*sat(dot(n,l))*s+vec3(.42,.42,.5)*o*(.6+.4*n.y))+a*vec3(.5,.3,.2)*sat(-n.y)*.3*o;
 if(h.y>.5)c+=brdf(n,-rd,l,vec3(.04),.45,0.)*s*1.5;return h.y<.5?mix(c,bg*.9,smoothstep(4.,12.,h.x)):c;}`,
  },

  'subdivision-surfaces': {
    live: true, still: 0.4,
    make(k) {
      // cage: a cube with every face extruded twice, tapering
      let V = [], F = [];
      for (let i = 0; i < 8; i++) V.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1].map((v) => v * 0.62));
      const cube = [[0, 2, 3, 1], [4, 5, 7, 6], [0, 1, 5, 4], [2, 6, 7, 3], [0, 4, 6, 2], [1, 3, 7, 5]];
      for (const f of cube) {
        const m = mul(f.reduce((a, i) => add(a, V[i]), [0, 0, 0]), 0.25), n = unit(m);
        const ring = (d, s) => f.map((i) => { V.push(add(add(m, mul(sub(V[i], m), s)), mul(n, d))); return V.length - 1; });
        const a = ring(0.55, 0.55), b = ring(1.15, 0.95), join = (p, q) => p.forEach((_, i) => F.push([p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]]));
        join(f, a); join(a, b); F.push(b);
      }
      const cageV = V, cageF = F;
      const catmull = () => { // one Catmull-Clark step
        const fp = F.map((f) => mul(f.reduce((a, i) => add(a, V[i]), [0, 0, 0]), 1 / f.length)), E = new Map();
        F.forEach((f, fi) => f.forEach((a, j) => { const b = f[(j + 1) % f.length], key = Math.min(a, b) + '_' + Math.max(a, b); E.has(key) ? E.get(key).f.push(fi) : E.set(key, { a, b, f: [fi] }); }));
        const nv = V.map(() => ({ F: [0, 0, 0], R: [0, 0, 0], n: 0 })), out = [];
        F.forEach((f, fi) => f.forEach((i) => { nv[i].F = add(nv[i].F, fp[fi]); }));
        for (const e of E.values()) { const m = mul(add(V[e.a], V[e.b]), 0.5); for (const i of [e.a, e.b]) { nv[i].R = add(nv[i].R, m); nv[i].n++; } }
        V.forEach((v, i) => { const { F: f, R: r, n } = nv[i]; out.push(mul(add(add(mul(f, 1 / n), mul(r, 2 / n)), mul(v, n - 3)), 1 / n)); });
        for (const e of E.values()) { e.id = out.length; out.push(mul(add(add(V[e.a], V[e.b]), add(fp[e.f[0]], fp[e.f[1]])), 0.25)); }
        const base = out.length; out.push(...fp);
        const id = (a, b) => E.get(Math.min(a, b) + '_' + Math.max(a, b)).id, nf = [];
        F.forEach((f, fi) => f.forEach((v, j) => nf.push([v, id(v, f[(j + 1) % f.length]), base + fi, id(f[(j + f.length - 1) % f.length], v)])));
        V = out; F = nf;
      };
      if (k) for (let i = 0; i < 3; i++) catmull();
      const vn = V.map(() => [0, 0, 0]);
      F.forEach((f) => { const n = cross(sub(V[f[2]], V[f[0]]), sub(V[f[3]], V[f[1]])); f.forEach((i) => (vn[i] = add(vn[i], n))); });
      return (c, t) => {
        wash(c, ['#e9dcc3', '#d8c5a3']);
        glow(c, 330, 200, 420, [255, 248, 228], 0.8);
        c.fillStyle = 'rgba(80,50,20,.2)'; c.beginPath(); c.ellipse(410, 520, 210, 26, 0, 0, TAU); c.fill();
        const cam = camera({ yaw: 0.5 + t * 0.25, pitch: 0.42, dist: 9, f: 1120, cy: 292 });
        solids(c, cam, F.map((f) => ({ pts: f.map((i) => V[i]), col: [92, 128, 122], n: unit(k ? add(add(vn[f[0]], vn[f[1]]), add(vn[f[2]], vn[f[3]])) : cross(sub(V[f[2]], V[f[0]]), sub(V[f[3]], V[f[1]]))) })), { ambient: 0.34, spec: k ? 0.5 : 0, edge: k ? null : 'rgba(30,45,42,.75)', light: [-0.55, 0.75, 0.55] });
        if (k) for (const f of cageF) line(c, [...f, f[0]].map((i) => cam(cageV[i])), 'rgba(90,50,20,.17)', 1);
      };
    },
  },
};
