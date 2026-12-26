import { W, H, TAU, clamp, lerp, smooth, ease, rgb, hex, mix, ramp, noise, fbm, wash, glow, poly, line, dot, rect, tooth, camera, solids, raster, sub, add, mul, cross, unit } from './kit.js';

export default {
  'shape-grammar': {
    make(k, R) {
      const ops = []; // terminals emitted by the grammar, drawn back to front
      const box = (x, y, w, h, col, sh = 0.16) => { ops.push((c) => { rect(c, x, y, w, h, col); if (sh) rect(c, x + w * 0.62, y, w * 0.38, h, `rgba(40,20,20,${sh})`); }); };
      const roof = (cx, y, w, h, over) => ops.push((c) => {
        const path = () => { c.beginPath(); c.moveTo(cx - w / 2 - over, y - 4); c.quadraticCurveTo(cx - w * 0.36, y - h * 0.22, cx - w * 0.2, y - h); c.lineTo(cx + w * 0.2, y - h); c.quadraticCurveTo(cx + w * 0.36, y - h * 0.22, cx + w / 2 + over, y - 4); c.quadraticCurveTo(cx, y + 13, cx - w / 2 - over, y - 4); };
        path(); c.fillStyle = '#4c5a5c'; c.fill(); c.save(); path(); c.clip();
        for (let i = -26; i <= 26; i++) line(c, [[cx + i * w * 0.0085, y - h], [cx + i * (w / 2 + over) / 24, y + 14]], 'rgba(20,30,32,.38)', 2.2);
        const g = c.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); g.addColorStop(0, 'rgba(255,235,200,.25)'); g.addColorStop(0.5, 'rgba(255,235,200,0)'); g.addColorStop(1, 'rgba(10,15,25,.35)'); c.fillStyle = g; c.fillRect(cx - w, y - h - 20, w * 2, h + 50); c.restore();
        rect(c, cx - w * 0.22, y - h - 7, w * 0.44, 9, '#36403f'); dot(c, cx - w / 2 - over, y - 5, 4, '#b88a3b'); dot(c, cx + w / 2 + over, y - 5, 4, '#b88a3b');
      });
      if (k) {
        // Tower(n) -> Storey(n) Tower(n-1);  Storey -> Podium? Bays Brackets Roof;  Bays -> (Column Panel)* Column
        const storey = (n, base, w) => {
          const h = 55 - n * 5, bays = n < 2 ? 5 : 3, bw = w / bays;
          box(400 - w / 2, base - h, w, h, '#e6d6b4', 0.13);
          for (let i = 0; i < bays; i++) {
            const x = 400 - w / 2 + i * bw, mid = i === (bays - 1) / 2;
            if (mid) { box(x + bw * 0.2, base - h * 0.86, bw * 0.6, h * 0.86, '#6d2d22', 0.1); ops.push((c) => { line(c, [[x + bw / 2, base - h * 0.86], [x + bw / 2, base]], '#3e1812', 2); for (let j = 0; j < 6; j++) dot(c, x + bw * (j % 2 ? 0.62 : 0.38), base - h * (0.2 + 0.25 * (j >> 1)), 1.8, '#d9ab54'); }); }
            else ops.push((c) => { rect(c, x + bw * 0.22, base - h * 0.74, bw * 0.56, h * 0.42, '#4a5f4a'); for (let j = 1; j < 6; j++) rect(c, x + bw * 0.22 + j * bw * 0.093, base - h * 0.74, 1.5, h * 0.42, '#c9b98d'); });
          }
          for (let i = 0; i <= bays; i++) box(400 - w / 2 + i * bw - 3.5, base - h, 7, h, '#a5392a', 0.25);
          box(400 - w / 2 - 6, base - h, w + 12, 7, '#a5392a', 0.2);
          for (let r = 0; r < 2; r++) for (let i = 0; i <= bays * 2; i++) box(400 - (w + r * 14) / 2 + i * (w + r * 14) / (bays * 2) - 5 - r, base - h - 6 - r * 6, 10 + r * 2, 5, r ? '#c9803c' : '#a5392a', 0.2);
          if (n) { ops.push((c) => { for (let i = 0; i <= bays * 4; i++) rect(c, 400 - w / 2 - 14 + i * (w + 28) / (bays * 4), base - 13, 2.4, 13, '#8f3226'); rect(c, 400 - w / 2 - 18, base - 15, w + 36, 4, '#a5392a'); }); }
          return base - h - 12;
        };
        const tower = (n, base, w) => { if (n === 5) return finial(base); const top = storey(n, base, w); roof(400, top, w + 44, 38 - n * 1.5, 30 - n * 2); tower(n + 1, top - 36 + n * 2.4, w * 0.83); };
        const finial = (y) => { box(396, y - 62, 8, 70, '#b88a3b'); for (let i = 0; i < 6; i++) ops.push((c) => { c.strokeStyle = '#b88a3b'; c.lineWidth = 3.5; c.beginPath(); c.ellipse(400, y - 8 - i * 8, 15 - i * 1.7, 3.5, 0, 0, TAU); c.stroke(); }); ops.push((c) => dot(c, 400, y - 64, 6, '#e2b75c')); };
        for (let i = 0; i < 3; i++) box(400 - 190 + i * 14, 548 - i * 10, 380 - i * 28, 11, ['#b9ab90', '#c8bb9f', '#d6cab0'][i], 0.1);
        ops.push((c) => { for (let i = 0; i < 4; i++) rect(c, 366 + i * 2, 551 - i * 8, 68 - i * 4, 8, i % 2 ? '#a89a7e' : '#ddd2b9'); });
        tower(0, 528, 284);
      } else {
        box(258, 298, 284, 260, '#cbb58c', 0.14); poly; ops.push((c) => { poly(c, [[236, 302], [400, 196], [564, 302]], '#7d6a5a'); poly(c, [[400, 196], [564, 302], [440, 302]], 'rgba(30,15,15,.18)'); });
        for (const x of [300, 460]) for (const y of [340, 432]) box(x, y, 42, 42, '#6d6a5c', 0);
        box(374, 480, 52, 78, '#5b4030', 0);
      }
      return (c) => {
        wash(c, ['#d5dcd8', '#efe4cd', '#f3dcb8']);
        for (const [y, col, s] of [[430, 'rgba(142,156,160,.45)', 1], [480, 'rgba(120,136,130,.5)', 5]]) { const p = [[0, 600]]; for (let x = 0; x <= 800; x += 10) p.push([x, y - 130 * fbm(x * 0.005 + s, s, 4)]); p.push([800, 600]); poly(c, p, col); }
        rect(c, 0, 556, W, 44, '#a59b76'); rect(c, 0, 556, W, 3, '#c5bb95');
        for (const [x, s] of [[80, 1], [150, 0.7], [690, 1.1], [745, 0.75]]) for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt(i) * 11 * s; dot(c, x + Math.cos(a) * r, 505 - 25 * s + Math.sin(a) * r * 0.7, 15 * s, rgb(ramp(['#54694a', '#7d8d58', '#a4a868'], clamp(0.5 - Math.cos(a + 0.7) * r / 90)))); }
        ops.forEach((f) => f(c));
        tooth(c, R);
      };
    },
  },

  'parametric-facade': {
    live: true, still: 1.5,
    make(k) {
      const nx = 17, ny = 21, cam = camera({ yaw: 0.62, pitch: 0.06, dist: 17, f: 1050, cy: 318, at: [0, 5, 0] }), cw = 0.42;
      return (c, t) => {
        wash(c, ['#a9bfca', '#dfe2d8', '#f2dfc0']);
        glow(c, 120, 420, 420, [255, 236, 200], 0.7);
        const faces = [];
        for (let side = 0; side < 2; side++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const u = (i - nx / 2) * cw, y = j * 0.5, P = (a, b, d) => (side ? [nx / 2 * cw + d, b, -(a + nx / 2 * cw)] : [a, b, d]), n = side ? [1, 0, 0] : [0, 0, 1];
          faces.push({ pts: [P(u, y, 0), P(u + cw, y, 0), P(u + cw, y + 0.5, 0), P(u, y + 0.5, 0)], col: noise(i * 3.1 + side * 9, j * 1.7) > 0.66 ? [214, 176, 112] : [52, 74, 86], n });
          if (!k) { for (const [a, b, d, e] of [[0, 0, 1, 0.16], [0, 0, 0.16, 1]]) faces.push({ pts: [P(u + a * cw, y + b, 0.02), P(u + d * cw, y + b, 0.02), P(u + d * cw, y + e * 0.5, 0.02), P(u + a * cw, y + e * 0.5, 0.02)], col: [203, 196, 180], n }); continue; }
          // each kite opens with distance from a moving attractor
          const d = Math.hypot(u - 2.2 * Math.sin(t * 0.5) * (side ? -1 : 1), y - 5.4 - 2.4 * Math.cos(t * 0.37)), open = clamp(0.12 + d * 0.16, 0.12, 0.92), m = [u + cw / 2, y + 0.25], q = 0.3 * (1 - open) + 0.03;
          const cor = [[u, y], [u + cw, y], [u + cw, y + 0.5], [u, y + 0.5]];
          cor.forEach((p, s) => { const r = cor[(s + 1) % 4], e = open * 0.96, a1 = [lerp(p[0], m[0], 1 - e), lerp(p[1], m[1], 1 - e)], a2 = [lerp(r[0], m[0], 1 - e), lerp(r[1], m[1], 1 - e)]; faces.push({ pts: [P(...p, 0.05), P(...r, 0.05), P(...a2, q), P(...a1, q)], col: [226, 214, 190] }); });
        }
        const w = nx / 2 * cw; faces.push({ pts: [[-w, 10.5, 0], [w, 10.5, 0], [w, 10.5, -2 * w], [-w, 10.5, -2 * w]], col: [150, 146, 136], n: [0, 1, 0] });
        rect(c, 0, 556, W, 44, '#a99b83'); c.fillStyle = 'rgba(50,40,30,.25)'; poly(c, [[250, 556], [560, 556], [800, 586], [420, 600]], 'rgba(50,40,30,.25)');
        solids(c, cam, faces, { light: [-0.55, 0.5, 0.75], ambient: 0.45 });
      };
    },
  },

  'funicular-catenary-form': {
    live: true, warm: 400,
    make(k) {
      // hang a chain, then flip it: the inverted curve carries its own weight in pure compression
      const N = 40, span = 460, rise = 330, x0 = 170, base = 520, sx = (i) => x0 + span * i / N;
      const chain = Array.from({ length: N + 1 }, (_, i) => ({ x: sx(i), y: 0, px: sx(i), py: 0 })), L = 820 / N * 1.045;
      const semi = Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI - Math.PI * i / N; return [400 + Math.cos(a) * 230, Math.sin(a) * 230 * 1.0]; });
      const step = () => { for (let s = 0; s < 3; s++) { for (let i = 1; i < N; i++) { const p = chain[i], vx = (p.x - p.px) * 0.985, vy = (p.y - p.py) * 0.985; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 0.12; } for (let it = 0; it < 24; it++) for (let i = 0; i < N; i++) { const a = chain[i], b = chain[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, e = (d - L) / d / 2; if (i) { a.x += dx * e; a.y += dy * e; } if (i < N - 1) { b.x -= dx * e; b.y -= dy * e; } } } };
      return {
        step,
        draw(c) {
          wash(c, ['#f2e9d4', '#e6d7b7']);
          c.strokeStyle = 'rgba(110,80,50,.1)'; c.lineWidth = 1; for (let x = 0; x < W; x += 40) line(c, [[x, 0], [x, H]], 'rgba(110,80,50,.1)', 1); for (let y = 0; y < H; y += 40) line(c, [[0, y], [W, y]], 'rgba(110,80,50,.1)', 1);
          const curve = (k ? chain.map((p) => [p.x, base - p.y]) : semi.map(([x, y]) => [x, base - y]));
          const nor = curve.map((p, i) => { const a = curve[Math.max(i - 1, 0)], b = curve[Math.min(i + 1, N)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / d, -(b[0] - a[0]) / d]; }), T = 23;
          const out = (i, s) => [curve[i][0] + nor[i][0] * T * s, curve[i][1] + nor[i][1] * T * s];
          rect(c, 0, base, W, 80, '#b6a27c'); rect(c, 0, base, W, 4, '#93805c'); for (const x of [x0, x0 + span]) rect(c, x - 44, base - 6, 88, 34, '#8d7b5e');
          for (let i = 0; i < N; i += 2) { const s = noise(i * 1.9, 4), l = clamp(0.5 - nor[i][0] * 0.45); poly(c, [out(i, 1), out(i + 2 > N ? N : i + 2, 1), out(i + 2 > N ? N : i + 2, -1), out(i, -1)], rgb(mix([176, 92, 62], [214, 142, 98], clamp(l * 0.7 + s * 0.4))), '#f0dfc0', 2.5); }
          // line of thrust for uniform self-weight through the springings and the crown
          const H0 = base - curve[N / 2][1], th = curve.map((p) => { const u = (p[0] - 400) / 230, b = k ? null : 1.35; return k ? p : [p[0], base - H0 * (1 - (Math.cosh(b * u) - 1) / (Math.cosh(b) - 1))]; });
          let bad = 0; th.forEach((p, i) => { const d = Math.min(...curve.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]))); if (d > T) bad++; });
          c.setLineDash([9, 7]); line(c, th, bad ? '#8f1d1d' : '#23484c', 4); c.setLineDash([]);
          if (!k) for (const i of [8, 32]) { const [x, y] = out(i, i % 2 ? 1 : 1); line(c, [[x, y], [x + nor[i][0] * -20, y - nor[i][1] * 20], [x - nor[i][0] * 40 + 4, y - nor[i][1] * 40 + 3]], '#3a1410', 3); }
          c.font = 'italic 22px Alegreya, Georgia, serif'; c.fillStyle = '#4b3524'; c.textAlign = 'center';
          c.fillText(k ? 'thrust line stays inside the masonry' : 'thrust line leaves the masonry', 400, 572);
          if (k) { c.save(); c.globalAlpha = 0.5; c.translate(400, 60); c.scale(0.2, 0.2); line(c, chain.map((p) => [p.x - 400, p.y]), '#4b3524', 9); chain.forEach((p, i) => i % 2 || dot(c, p.x - 400, p.y, 13, '#4b3524')); c.restore(); }
        },
      };
    },
  },

  'truss-systems': {
    live: true, still: 2,
    make(k) {
      const n = 8, x0 = 100, dx = 75, yb = 330, h = 92;
      return (c, t) => {
        wash(c, ['#d9e2e0', '#f0e6cf', '#eccf9f']);
        poly(c, [[0, 600], [0, 390], [70, 360], [122, 350], [150, 470], [240, 560], [400, 590], [560, 565], [650, 480], [678, 350], [740, 362], [800, 385], [800, 600]], '#9a8a6b'); poly(c, [[0, 600], [0, 410], [100, 372], [130, 480], [230, 580], [400, 600]], '#84765a');
        poly(c, [[170, 560], [300, 540], [500, 545], [640, 555], [600, 600], [200, 600]], '#7fa3a5');
        const pos = 0.5 + 0.32 * Math.sin(t * 0.55), sag = (u) => (k ? 5 : 66) * Math.sin(Math.PI * u) * (1 - 0.25 * Math.abs(u - pos));
        const P = (i) => [x0 + i * dx, yb + sag(i / n)], Q = (i) => [x0 + (i + 0.5) * dx, yb - h + sag((i + 0.5) / n)];
        const load = pos * n, react = 1 - pos; // unit point load; reactions from statics
        const M = (i) => (i <= load ? react * i : pos * (n - i)), V = (i) => (i + 0.5 < load ? react : -pos);
        const col = (f) => rgb(f > 0 ? mix([120, 116, 108], [178, 52, 36], clamp(f)) : mix([120, 116, 108], [30, 84, 112], clamp(-f)));
        if (k) {
          for (let i = 0; i < n; i++) { line(c, [P(i), P(i + 1)], col(M(i + 0.5) / 2.1), 9); if (i < n - 1) line(c, [Q(i), Q(i + 1)], col(-M(i + 1) / 2.1), 9); line(c, [P(i), Q(i)], col(-V(i) * 1.4), 7); line(c, [Q(i), P(i + 1)], col(V(i) * 1.4), 7); }
          for (let i = 0; i <= n; i++) dot(c, ...P(i), 7.5, '#3b332b'); for (let i = 0; i < n; i++) dot(c, ...Q(i), 7.5, '#3b332b');
        } else {
          const top = [], bot = []; for (let i = 0; i <= 60; i++) { const u = i / 60, X = x0 + u * n * dx, Y = yb + sag(u); top.push([X, Y - 7]); bot.unshift([X, Y + 13]); } for (let i = 0; i < 60; i++) { const f = clamp(M(i / 60 * n) / 1.4); poly(c, [top[i], top[i + 1], [top[i + 1][0], top[i + 1][1] + 9], [top[i][0], top[i][1] + 9]], col(-f)); poly(c, [[top[i][0], top[i][1] + 9], [top[i + 1][0], top[i + 1][1] + 9], [top[i + 1][0], top[i + 1][1] + 19], [top[i][0], top[i][1] + 19]], col(f)); }
          if (Math.sin(Math.PI * pos) > 0.6) line(c, [[x0 + pos * n * dx, yb + sag(pos) + 13], [x0 + pos * n * dx + 5, yb + sag(pos) + 3], [x0 + pos * n * dx - 3, yb + sag(pos) - 3]], '#2b1512', 3);
        }
        const X = x0 + pos * n * dx, Y = yb + sag(pos) - (k ? 6 : 8), tilt = Math.atan2(sag(pos + 0.05) - sag(pos - 0.05), n * dx * 0.1);
        c.save(); c.translate(X, Y); c.rotate(tilt); rect(c, -36, -40, 48, 30, '#7c3b2a'); rect(c, 14, -34, 24, 24, '#c08a3e'); rect(c, 20, -30, 13, 10, '#dfe8e2'); for (const x of [-24, 0, 27]) { dot(c, x, -7, 7.5, '#2d2622'); dot(c, x, -7, 3, '#b9ab90'); } c.restore();
        for (const x of [x0, x0 + n * dx]) poly(c, [[x - 24, yb + 34], [x + 24, yb + 34], [x + 34, yb + 130], [x - 34, yb + 130]], '#7d6d55');
        c.font = 'italic 21px Alegreya, Georgia, serif'; c.textAlign = 'left'; dot(c, 34, 40, 8, rgb([30, 84, 112])); c.fillStyle = '#43352a'; c.fillText('compression', 50, 47); dot(c, 192, 40, 8, rgb([178, 52, 36])); c.fillStyle = '#43352a'; c.fillText('tension', 208, 47);
      };
    },
  },

  'geodesic-geometry': {
    live: true, still: 0.6,
    make(k, R) {
      const g = (1 + Math.sqrt(5)) / 2, faces = [];
      if (k) {
        const V = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(unit);
        const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]], n = 4;
        for (const [a, b, d] of F) { const at = (i, j) => unit(add(add(mul(V[a], n - i - j), mul(V[b], i)), mul(V[d], j))); for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) { faces.push([at(i, j), at(i + 1, j), at(i, j + 1)]); if (i + j < n - 1) faces.push([at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]); } }
      } else for (let i = 0; i < 12; i++) for (let j = 0; j < 5; j++) { const s = (a, b) => [Math.cos(a * TAU / 12) * Math.cos(b * Math.PI / 10), Math.sin(b * Math.PI / 10), Math.sin(a * TAU / 12) * Math.cos(b * Math.PI / 10)]; faces.push([s(i, j), s(i + 1, j), s(i + 1, j + 1), s(i, j + 1)]); }
      const keep = faces.filter((f) => f.reduce((a, p) => a + p[1], 0) / f.length > -0.02).map((f) => f.map((p) => mul([p[0], Math.max(p[1], 0), p[2]], 2.9)));
      const plants = Array.from({ length: 46 }, () => { const a = R() * TAU, r = Math.sqrt(R()) * 2.3; return [Math.cos(a) * r, 0.12 + R() * R() * 1.2 * (1 - r / 3), Math.sin(a) * r, 0.16 + R() * 0.3, R()]; });
      return (c, t) => {
        wash(c, ['#b7cbd0', '#e3e5d6', '#efe2c2']); glow(c, 640, 120, 300, [255, 247, 222], 0.9);
        const cam = camera({ yaw: t * 0.09, pitch: 0.2, dist: 11, f: 1120, cy: 470 });
        c.fillStyle = '#a7ad82'; c.beginPath(); c.moveTo(0, 440); c.quadraticCurveTo(400, 405, 800, 440); c.lineTo(800, 600); c.lineTo(0, 600); c.fill();
        c.fillStyle = 'rgba(60,65,40,.28)'; c.beginPath(); c.ellipse(370, 482, 345, 70, 0, 0, TAU); c.fill();
        c.fillStyle = '#c9bd98'; c.beginPath(); c.ellipse(400, 470, 298, 60, 0, 0, TAU); c.fill();
        const L = unit([0.6, 0.6, -0.2]), info = keep.map((f) => { const s = f.map(cam), n = unit(f.reduce(add)), v = unit(sub([Math.sin(t * 0.09) * 11, 2.2, Math.cos(t * 0.09) * 11], f[0])); return { s, n, front: n[0] * v[0] + n[1] * v[1] + n[2] * v[2] > 0, z: s[0][2] }; }).sort((a, b) => b.z - a.z);
        for (const f of info) if (!f.front) poly(c, f.s, 'rgba(190,215,215,.12)', 'rgba(110,100,85,.45)', 1.6);
        plants.map((p) => ({ s: cam(p), p })).sort((a, b) => b.s[2] - a.s[2]).forEach(({ s, p }) => { const r = p[3] * s[3], q = ramp(['#3f5c36', '#62803f', '#93a354'], p[4]), b = cam([p[0], 0, p[2]]); line(c, [[b[0], b[1]], [s[0], s[1]]], '#5c4a31', 3); dot(c, s[0], s[1], r, rgb(q)); dot(c, s[0] - r * 0.3, s[1] - r * 0.35, r * 0.6, rgb(mix(q, [245, 240, 180], 0.28))); });
        for (const f of info) if (f.front) { const h = Math.max(0, f.n[0] * L[0] + f.n[1] * L[1] + f.n[2] * L[2]) ** 5; poly(c, f.s, `rgba(${220 + 35 * h},${238 + 14 * h},${236 - 10 * h},${0.13 + 0.55 * h})`, '#f4eddc', k ? 3 : 3.4); poly(c, f.s, null, 'rgba(110,86,60,.8)', 1); }
      };
    },
  },

  'girih-star-patterns': {
    make(k, R) {
      // Hankin's polygons-in-contact on the 4.8.8 tiling: rays leave every edge midpoint at a fixed contact angle
      const a = 74, S = a * (1 + Math.SQRT2), tiles = [], theta = 67.5 * Math.PI / 180;
      const ngon = (cx, cy, n, rot) => { const r = a / 2 / Math.sin(Math.PI / n); return Array.from({ length: n }, (_, i) => [cx + r * Math.cos(rot + i * TAU / n), cy + r * Math.sin(rot + i * TAU / n)]); };
      for (let j = -1; j < 5; j++) for (let i = -1; i < 6; i++) { tiles.push(ngon(i * S + 40, j * S + 30, 8, Math.PI / 8)); tiles.push(ngon((i + 0.5) * S + 40, (j + 0.5) * S + 30, 4, 0)); }
      const stars = tiles.map((t) => {
        const n = t.length, c = [t.reduce((s, p) => s + p[0], 0) / n, t.reduce((s, p) => s + p[1], 0) / n], mid = t.map((p, i) => mul(add([...p, 0], [...t[(i + 1) % n], 0]), 0.5)), out = [];
        for (let i = 0; i < n; i++) { // intersect the ray from one midpoint with the opposing ray of the next
          const p = mid[i], q = mid[(i + 1) % n], v = t[(i + 1) % n], half = Math.hypot(p[0] - q[0], p[1] - q[1]) / 2, m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], base = Math.PI / n, dir = unit([c[0] - m[0], c[1] - m[1], 0]), h = half * Math.tan(Math.max(theta - base, 0.12));
          out.push(p, [m[0] + dir[0] * h, m[1] + dir[1] * h]);
        }
        return { c, n, star: out };
      });
      return (c) => {
        rect(c, 0, 0, W, H, k ? '#1f5a63' : '#d9caa4');
        if (!k) tiles.forEach((t) => { poly(c, t, t.length === 8 ? '#2f6f78' : '#c58a3c', '#efe3c4', 6); });
        else {
          stars.forEach(({ star, n }) => poly(c, star, n === 8 ? '#e9dcb8' : '#c08335'));
          stars.forEach(({ c: [x, y], n, star }) => { if (n === 8) { const inner = star.map(([X, Y], i) => { const s = i % 2 ? 0.82 : 0.52; return [x + (X - x) * s * 0.72, y + (Y - y) * s * 0.72]; }); poly(c, inner, '#8f2f27'); const core = star.map(([X, Y], i) => [x + (X - x) * (i % 2 ? 0.36 : 0.2), y + (Y - y) * (i % 2 ? 0.36 : 0.2)]); poly(c, core, '#e3b65c'); } });
          for (const [col, w] of [['#12393f', 13], ['#f3e9cd', 8]]) stars.forEach(({ star }) => poly(c, star, null, col, w));
          stars.forEach(({ star }) => poly(c, star, null, 'rgba(120,90,40,.35)', 1.2));
        }
        const g = c.createRadialGradient(320, 220, 80, 400, 300, 560); g.addColorStop(0, 'rgba(255,245,215,.16)'); g.addColorStop(1, 'rgba(30,12,5,.42)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        tooth(c, R, 2600, 0.07);
      };
    },
  },

  'topology-optimization': {
    live: true, warm: 60,
    make(k) {
      // SIMP compliance minimisation (after Sigmund's 99-line code), MBB half-beam mirrored for display
      const nx = 50, ny = 26, n = nx * ny, nd = 2 * (nx + 1) * (ny + 1), vol = 0.42, pen = 3, rmin = 1.6;
      let x = new Float64Array(n).fill(vol), it = 0;
      const nu = 0.3, e = [1 / 2 - nu / 6, 1 / 8 + nu / 8, -1 / 4 - nu / 12, -1 / 8 + 3 * nu / 8, -1 / 4 + nu / 12, -1 / 8 - nu / 8, nu / 6, 1 / 8 - 3 * nu / 8].map((v) => v / (1 - nu * nu));
      const idx = [[0, 1, 2, 3, 4, 5, 6, 7], [1, 0, 7, 6, 5, 4, 3, 2], [2, 7, 0, 5, 6, 3, 4, 1], [3, 6, 5, 0, 7, 2, 1, 4], [4, 5, 6, 7, 0, 1, 2, 3], [5, 4, 3, 2, 1, 0, 7, 6], [6, 3, 4, 1, 2, 7, 0, 5], [7, 2, 1, 4, 3, 6, 5, 0]], KE = idx.map((r) => r.map((i) => e[i]));
      const dof = Array.from({ length: n }, (_, q) => { const ex = (q / ny) | 0, ey = q % ny, n1 = (ny + 1) * ex + ey, n2 = n1 + ny + 1; return [2 * n1, 2 * n1 + 1, 2 * n2, 2 * n2 + 1, 2 * n2 + 2, 2 * n2 + 3, 2 * n1 + 2, 2 * n1 + 3]; });
      const fixed = new Uint8Array(nd); for (let i = 0; i <= ny; i++) fixed[2 * i] = 1; fixed[nd - 1] = 1;
      const U = new Float64Array(nd);
      const mulK = (p, o) => { o.fill(0); for (let q = 0; q < n; q++) { const d = dof[q], s = 1e-3 + x[q] ** pen; for (let i = 0; i < 8; i++) { let a = 0; for (let j = 0; j < 8; j++) a += KE[i][j] * p[d[j]]; o[d[i]] += s * a; } } for (let i = 0; i < nd; i++) if (fixed[i]) o[i] = 0; };
      const step = () => {
        if (!k || it++ > 70) return;
        const r = new Float64Array(nd), p = new Float64Array(nd), Ap = new Float64Array(nd), D = new Float64Array(nd);
        for (let q = 0; q < n; q++) { const s = 1e-3 + x[q] ** pen; dof[q].forEach((d, i) => (D[d] += s * KE[i][i])); }
        mulK(U, Ap); for (let i = 0; i < nd; i++) r[i] = fixed[i] ? 0 : (i === 1 ? 1 : 0) - Ap[i]; // load at the top of the symmetry plane
        let rz = 0; for (let i = 0; i < nd; i++) { p[i] = r[i] / D[i]; rz += r[i] * p[i]; }
        for (let c = 0; c < 160 && rz > 1e-9; c++) { mulK(p, Ap); let pa = 0; for (let i = 0; i < nd; i++) pa += p[i] * Ap[i]; const al = rz / pa; let nz = 0; for (let i = 0; i < nd; i++) { U[i] += al * p[i]; r[i] -= al * Ap[i]; nz += r[i] * r[i] / D[i]; } const be = nz / rz; rz = nz; for (let i = 0; i < nd; i++) p[i] = r[i] / D[i] + be * p[i]; }
        const dc = new Float64Array(n); for (let q = 0; q < n; q++) { const d = dof[q]; let s = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) s += U[d[i]] * KE[i][j] * U[d[j]]; dc[q] = -pen * x[q] ** (pen - 1) * s; }
        const df = dc.map((_, q) => { const ex = (q / ny) | 0, ey = q % ny; let s = 0, w = 0; for (let i = Math.max(ex - 1, 0); i <= Math.min(ex + 1, nx - 1); i++) for (let j = Math.max(ey - 1, 0); j <= Math.min(ey + 1, ny - 1); j++) { const f = Math.max(0, rmin - Math.hypot(ex - i, ey - j)), o = i * ny + j; s += f * x[o] * dc[o]; w += f; } return s / (w * Math.max(x[q], 1e-3)); });
        let l1 = 0, l2 = 1e6, nxt; while (l2 - l1 > 1e-4 * (l1 + l2 + 1e-9)) { const m = (l1 + l2) / 2; nxt = x.map((v, q) => clamp(v * Math.sqrt(-df[q] / m), Math.max(0.001, v - 0.2), Math.min(1, v + 0.2))); nxt.reduce((a, b) => a + b, 0) > vol * n ? (l1 = m) : (l2 = m); if (l2 < 1e-9) break; }
        x = nxt;
      };
      return {
        step,
        draw(c) {
          wash(c, ['#ece2cb', '#dccba8']);
          c.fillStyle = 'rgba(70,45,20,.2)'; c.beginPath(); c.ellipse(400, 505, 380, 18, 0, 0, TAU); c.fill();
          const at = (i, j) => { const q = Math.abs(i + 0.5 - nx) - 0.5, X = clamp(q, 0, nx - 1), Y = clamp(j, 0, ny - 1), a = X | 0, b = Y | 0, s = X - a, t = Y - b, g = (u, v) => (k ? x[Math.min(u, nx - 1) * ny + Math.min(v, ny - 1)] : 1); return lerp(lerp(g(a, b), g(a + 1, b), s), lerp(g(a, b + 1), g(a + 1, b + 1), s), t); };
          const w = 700, h = 182 * 2, cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), z = cv.getContext('2d'), im = z.createImageData(w, h);
          for (let py = 0, o = 0; py < h; py++) for (let px = 0; px < w; px++, o += 4) { const i = px / w * nx * 2 - 0.5, j = py / h * ny - 0.5, v = at(i, j), gx = at(i + 0.5, j) - at(i - 0.5, j), gy = at(i, j + 0.5) - at(i, j - 0.5), a = smooth(0.34, 0.5, v), s = clamp(0.62 + (gx + gy) * 1.1 * (1 - smooth(0.5, 1, v) * 0.6), 0.2, 1.15), g = 0.96 + 0.05 * noise(px * 0.02, py * 0.9); im.data[o] = 196 * s * g; im.data[o + 1] = 142 * s * g; im.data[o + 2] = 82 * s * g; im.data[o + 3] = a * 255; }
          z.putImageData(im, 0, 0); c.save(); c.shadowColor = 'rgba(60,35,10,.4)'; c.shadowBlur = 14; c.shadowOffsetY = 8; c.drawImage(cv, 50, 130); c.restore();
          for (const X of [62, 738]) poly(c, [[X, 494], [X - 18, 524], [X + 18, 524]], '#5b4636');
          line(c, [[400, 52], [400, 116]], '#8f2f27', 7); poly(c, [[384, 104], [416, 104], [400, 129]], '#8f2f27');
        },
      };
    },
  },

  'rib-vaulting': {
    step: 0.8,
    glsl: `
// Before: flat ceiling on piers. After: pointed quadripartite vaults with diagonal, transverse and ridge ribs.
float pier(vec2 q){float d=length(q)-.17;for(int i=0;i<4;i++){float a=1.5708*float(i)+.785;d=min(d,length(q-.17*vec2(cos(a),sin(a)))-.055);d=min(d,length(q-.18*vec2(cos(a+.785),sin(a+.785)))-.07);}return d;}
float arc(float x,float w){float R=w*1.35;float c=R-w;return sqrt(max(R*R-(abs(x)+c)*(abs(x)+c),0.));}
vec2 map(vec3 p){vec3 q=p;q.z=mod(p.z,2.4)-1.2;float w=1.15;vec2 c=abs(vec2(q.x,q.z))-vec2(w,1.2);float side=abs(p.x)>w+.0?1.:0.;float d=pier(vec2(abs(q.x)-w-.14,1.2-abs(q.z)));float m=1.;
 float wall=2.35-abs(p.x);
 if(p.y<d)d=p.y,m=0.;if(wall<d)d=wall,m=2.;
 float base=2.35;if(!ON){float b=3.35-p.y;if(b<d)d=b,m=3.;b=max(3.05-p.y,abs(1.2-abs(q.z))-.1);if(b<d)d=b,m=1.;b=max(3.05-p.y,abs(abs(p.x)-w-.14)-.1);if(b<d)d=b,m=1.;}
 else{float ha=base+arc(p.x,w+.02)*1.02,hb=base+arc(q.z,1.2)*1.02;float in_=step(abs(p.x),w+.02);float h=in_>.5?max(ha,hb):base+arc(abs(p.x)-w-.65,.62)*.9;if(in_<.5)h=max(h,base+arc(q.z,1.2)*.6);float b=(h-p.y)*.55;if(b<d)d=b,m=3.;
  if(in_>.5){float dg=abs(abs(p.x)/(w+.02)-abs(q.z)/1.2)*.8;float r=max(dg-.05,(h-.085-p.y)*.55);if(r<d)d=r,m=1.;r=max(1.2-abs(q.z)-.085,(base+arc(p.x,w+.02)*1.02-.13-p.y)*.55);if(r<d)d=r,m=1.;r=max(min(abs(p.x),abs(q.z))-.035,(h-.06-p.y)*.55);if(r<d)d=r,m=1.;}
  float ar=max(abs(abs(p.x)-w-.14)-.1,-(p.y-base-arc(q.z,1.02)*.72)-0.);ar=max(ar,p.y<base-.1?1.:-1.);if(ar*.7<d&&p.y>base-.1)d=ar*.7,m=1.;}
 return vec2(d,m);}
vec3 render(vec2 uv){vec3 ro=vec3(0,1.3,.3),rd=ray(uv,ro,vec3(0,1.88,-3.),.82);vec2 h=march(ro,rd,26.);vec3 fog=vec3(.7,.5,.32);if(h.x<0.)return fog;vec3 p=ro+rd*h.x,n=nrm(p);float o=occ(p,n);
 vec3 a=h.y<.5?mix(vec3(.5,.42,.34),vec3(.27,.23,.2),mod(floor(p.x*2.2)+floor(p.z*2.2),2.)):h.y>2.5?vec3(.74,.65,.52):vec3(.68,.58,.45);if(h.y>.5)a*=.88+.16*noise(floor(p*vec3(4.,7.,4.)))+.08*fbm(p*9.,3);
 vec3 l=normalize(vec3(.9,.55,-.25));float win=0.;float z=mod(p.z,2.4)-1.2;if(h.y>1.5&&h.y<2.5&&abs(z)<.4&&p.y>.7&&p.y<2.4){win=1.;}
 vec3 c=a*(vec3(.6,.45,.3)*(.5+.5*dot(n,normalize(vec3(-sign(p.x)*-.6,-.15,-.4))))*.75+vec3(.13,.16,.22)*(.5+.5*n.y))*mix(.16,1.,o);c+=a*vec3(1.5,.9,.42)*sat(dot(n,normalize(vec3(sign(p.x)*.9,.35,-.2))))*.55*o;
 if(win>.5){vec2 g=vec2(z,p.y);float lead=step(.012,abs(fract(g.x*5.)-.5)*.2)*step(.012,abs(fract(g.y*5.)-.5)*.2);c=mix(vec3(.1),mix(vec3(1.5,.85,.3),vec3(.35,.7,1.1),step(.55,h21(floor(g*5.)))),lead);}
 return mix(c,fog,1.-exp(-h.x*h.x*.0055));}`,
  },
};
