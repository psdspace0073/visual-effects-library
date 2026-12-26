import { W, H, TAU, clamp, lerp, smooth, ease, rgb, hex, mix, ramp, noise, fbm, wash, glow, poly, line, dot, rect, tooth, colonize, pipe, limbs, naiveTree, raster } from './kit.js';

const paper = (c) => { wash(c, ['#f4ecd8', '#ecdfc3']); };

export default {
  'l-systems': {
    live: true, still: 9,
    make(k, R) {
      // F -> weighted choice, a stochastic bracketed grammar
      const rules = [['F[+F]F[-F]F', 0.4], ['F[+F]F', 0.3], ['F[-F]F', 0.3]];
      let s = 'F';
      for (let g = 0; g < (k ? 5 : 1); g++) s = [...s].map((ch) => { if (ch !== 'F') return ch; if (!k) return 'F[+F]F[-F]F'; let r = R(); return rules.find(([, p]) => (r -= p) <= 0)?.[0] ?? rules[0][0]; }).join('');
      const plants = (k ? [[400, 7.6, 0], [205, 5.6, 1], [600, 6.2, 2]] : [[400, 150, 0], [215, 100, 1], [590, 112, 2]]).map(([x0, len, id]) => {
        const segs = [], st = []; let x = x0, y = 556, a = -Math.PI / 2 + (id - 0.6) * 0.04, d = 0;
        for (const ch of s) {
          if (ch === 'F') { const l = len * (k ? 0.75 + R() * 0.5 : 1), nx = x + Math.cos(a) * l, ny = y + Math.sin(a) * l; segs.push([x, y, nx, ny, d]); x = nx; y = ny; if (k) a += (R() - 0.5) * 0.09 - Math.cos(a) * 0.004; }
          else if (ch === '+') a += (k ? 0.5 : 0.42) + (k ? (R() - 0.5) * 0.25 : 0);
          else if (ch === '-') a -= (k ? 0.5 : 0.42) + (k ? (R() - 0.5) * 0.25 : 0);
          else if (ch === '[') { st.push([x, y, a, d]); d++; }
          else { segs.push([x, y, 0, 0, -1, R(), a]); [x, y, a, d] = st.pop(); }
        }
        segs.push([x, y, 0, 0, -1, 1, a]);
        return segs;
      });
      return (c, t) => {
        paper(c);
        plants.forEach((segs, p) => {
          const n = Math.ceil(segs.length * ease(t / 4.5));
          for (let i = 0; i < n; i++) {
            const [x, y, X, Y, d, r, a] = segs[i];
            if (d >= 0) line(c, [[x, y], [X, Y]], rgb(mix([74, 88, 46], [128, 142, 74], clamp(d / 5))), Math.max(1, (k ? 4.6 : 5) - d * 0.9));
            else if (!k) { dot(c, x, y, 7, '#8a9b5c'); }
            else if (r < 0.32) { for (let j = 0; j < 5; j++) dot(c, x + Math.cos(j * TAU / 5 + a) * 3.2, y + Math.sin(j * TAU / 5 + a) * 3.2, 2.5, ['#b0506a', '#c4714a', '#8b5a94'][p]); dot(c, x, y, 1.7, '#f0d27a'); }
            else { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = rgb(ramp(['#6d8343', '#8fa253', '#aab36a'], r)); c.beginPath(); c.ellipse(5, 0, 6.5, 2.3, 0, 0, TAU); c.fill(); c.restore(); }
          }
        });
        c.strokeStyle = 'rgba(90,60,30,.5)'; line(c, [[70, 557], [740, 557]], 'rgba(90,60,30,.45)', 1.4);
      };
    },
  },

  phyllotaxis: {
    live: true, still: 8,
    make(k) {
      const ang = k ? Math.PI * (3 - Math.sqrt(5)) : TAU / 8 + 0.004;
      return (c, t) => {
        wash(c, ['#e9e3cf', '#d9d6b9']);
        glow(c, 400, 300, 430, [255, 246, 214], 0.9);
        const petals = k ? 34 : 16;
        for (const layer of [0, 1]) for (let i = 0; i < petals; i++) {
          c.save(); c.translate(400, 300); c.rotate(k ? i * ang * 13 + layer * 0.09 : i * TAU / petals + layer * 0.2); c.scale(1, 1);
          c.fillStyle = layer ? '#e9ae33' : '#cf8a1f'; c.beginPath(); c.moveTo(165, -19); c.quadraticCurveTo(235, -30, 282 - layer * 20, 0); c.quadraticCurveTo(235, 30, 165, 19); c.fill();
          line(c, [[180, 0], [258 - layer * 20, 0]], 'rgba(130,70,10,.3)', 1.2); c.restore();
        }
        dot(c, 400, 300, 192, '#4b2f1c');
        const N = Math.floor(900 * ease(t / 5));
        for (let i = N; i > 0; i--) {
          const r = 6.25 * Math.sqrt(i), a = i * ang, x = 400 + Math.cos(a) * r, y = 300 + Math.sin(a) * r, s = 2 + i / 900 * 3.1;
          const col = ramp(['#a3a548', '#7d6a2c', '#5a3a20', '#3a2416', '#8a5a26'], i / 900);
          c.save(); c.translate(x, y); c.rotate(a);
          c.fillStyle = rgb(mix(col, [10, 5, 0], 0.4)); c.beginPath(); c.ellipse(0, 0.8, s * 1.3, s, 0, 0, TAU); c.fill();
          c.fillStyle = rgb(col); c.beginPath(); c.ellipse(0, 0, s * 1.15, s * 0.78, 0, 0, TAU); c.fill();
          c.fillStyle = 'rgba(255,240,200,.35)'; c.beginPath(); c.ellipse(s * 0.2, -s * 0.2, s * 0.6, s * 0.16, 0, 0, TAU); c.fill(); c.restore();
        }
      };
    },
  },

  'tropism-simulation': {
    live: true, still: 8,
    make(k, R) {
      const light = [700, 130], stems = [];
      [[180, 0], [345, 1], [510, 2]].forEach(([px, id]) => {
        for (let s = 0; s < 6; s++) {
          let x = px + (s - 2.5) * 9, y = 476, a = -Math.PI / 2 + (s - 2.5) * 0.11 + (R() - 0.5) * 0.1;
          const pts = [[x, y]], leaves = [], len = 34 + R() * 16 + id * 3, f = 0.03 + R() * 0.02;
          for (let i = 0; i < len; i++) {
            if (k) { // steer toward the light, sag under own weight
              const want = Math.atan2(light[1] - y, light[0] - x); let da = ((want - a + Math.PI * 3) % TAU) - Math.PI;
              a += da * f + (R() - 0.5) * 0.05 + Math.cos(a) * 0.004;
            }
            x += Math.cos(a) * 6.4; y += Math.sin(a) * 6.4; pts.push([x, y]);
            if (i > 7 && i % 4 === s % 4) leaves.push([i, a, i % 8 < 4 ? 1 : -1, 12 + R() * 9]);
          }
          stems.push({ pts, leaves });
        }
      });
      return (c, t) => {
        wash(c, ['#b98f6b', '#cfa983', '#e0c29c'], 0, 0, W, 0);
        c.save(); c.globalAlpha = 0.5; poly(c, [[640, 50], [0, 380], [0, 600], [640, 330]], 'rgba(255,232,180,.35)'); c.restore();
        rect(c, 632, 36, 150, 330, '#6d4a32'); rect(c, 644, 48, 126, 306, '#fdf1cf'); glow(c, 707, 170, 190, [255, 250, 225], 0.9);
        rect(c, 703, 48, 8, 306, '#7b5539'); rect(c, 644, 190, 126, 8, '#7b5539'); rect(c, 620, 362, 174, 14, '#8a6142');
        rect(c, 0, 540, W, 60, '#7a5236'); rect(c, 0, 540, W, 6, '#a4754f');
        const g = ease(t / 5);
        for (const { pts, leaves } of stems) {
          const n = Math.max(2, Math.ceil(pts.length * g));
          line(c, pts.slice(0, n), '#5f7a3c', 3.6);
          leaves.forEach(([i, a, side, s]) => {
            if (i >= n) return;
            const [x, y] = pts[i], q = s * clamp((n - i) / 8), dir = k ? a + side * 0.75 : a + side * 1.2, lit = clamp(0.35 + 0.65 * Math.cos(dir + 0.7));
            c.save(); c.translate(x, y); c.rotate(dir); c.fillStyle = rgb(mix([72, 104, 52], [170, 188, 92], lit)); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(q * 0.8, -q * 0.62, q * 1.9, 0); c.quadraticCurveTo(q * 0.8, q * 0.62, 0, 0); c.fill(); c.restore();
          });
        }
        for (const x of [180, 345, 510]) { poly(c, [[x - 44, 474], [x + 44, 474], [x + 33, 548], [x - 33, 548]], '#a9573a'); poly(c, [[x + 10, 474], [x + 44, 474], [x + 33, 548], [x + 8, 548]], '#c37250'); rect(c, x - 50, 462, 100, 18, '#b5623f'); rect(c, x + 12, 462, 38, 18, '#d08058'); c.fillStyle = 'rgba(40,20,10,.3)'; c.fillRect(x - 70, 548, 110, 5); }
      };
    },
  },

  'leaf-venation': {
    live: true, still: 9,
    make(k, R) {
      const half = (u) => 175 * Math.sin(Math.PI * clamp(u) ** 0.8) ** 0.85 * (1 - 0.25 * u); // leaf half-width along the midrib, u=0 at the base
      const inside = (x, y) => { const u = (560 - y) / 500; return u > 0.01 && u < 0.99 && Math.abs(x - 400) < half(u) - 6; };
      const outline = []; for (let i = 0; i <= 80; i++) outline.push([400 + half(i / 80), 560 - i / 80 * 500]); for (let i = 80; i >= 0; i--) outline.push([400 - half(i / 80), 560 - i / 80 * 500]);
      let nodes;
      if (k) { // coarse to fine, as the blade expands: secondaries first, then the tissue between them
        const box = [215, 50, 370, 520], base = { root: [400, 560], trunk: 470, inside, box, step: 4, iters: 400 };
        nodes = colonize(R, { ...base, n: 90, reach: 170, kill: 30 });
        nodes = colonize(R, { ...base, nodes, n: 700, reach: 60, kill: 11 });
        nodes = pipe(colonize(R, { ...base, nodes, n: 2600, reach: 26, kill: 5 }), 0.42, 2.5);
      }
      return (c, t) => {
        wash(c, ['#f1e8d0', '#e6d8b8']);
        c.save(); c.translate(14, 14); poly(c, outline, 'rgba(70,50,20,.18)'); c.restore();
        poly(c, outline); c.save(); c.clip();
        const g = c.createLinearGradient(220, 80, 600, 540); g.addColorStop(0, '#a9ba5a'); g.addColorStop(0.5, '#7f9a42'); g.addColorStop(1, '#547335'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        if (k) limbs(c, nodes, 'rgba(236,240,178,.88)', Math.ceil(nodes.length * ease(t / 6)), (n) => clamp(n.r * 1.15, 0.6, 9));
        else { line(c, [[400, 560], [400, 60]], '#e6eab0', 7); for (let i = 1; i < 8; i++) for (const s of [-1, 1]) line(c, [[400, 560 - i * 58], [400 + s * 200, 560 - i * 58 - 110]], '#e6eab0', 3); }
        c.restore(); poly(c, outline, null, '#3f5a2a', 2.5); line(c, [[400, 558], [396, 598]], '#8f9f56', 9);
      };
    },
  },

  'ecosystem-distribution': {
    make(k, R) {
      const e = (x, y) => { const X = x / 800, Y = y / 600; return fbm(X * 3.1 + 5, Y * 2.6 + 9, 5) * 1.25 + 0.42 * (1 - Y) - 0.3; };
      const river = (y) => 430 + 150 * Math.sin(y * 0.008 + 0.5) + 40 * Math.sin(y * 0.03);
      const items = [];
      let tries = 0;
      while (items.length < 520 && tries++ < 30000) {
        const y = R() * 600, x = R() * 800, h = e(x, y), d = Math.abs(x - river(y)), scale = 0.62 + y / 1000;
        if (d < 26 + y * 0.03) continue;
        let kind = Math.floor(R() * 4);
        if (k) {
          const moist = Math.exp(-d / 80), clump = noise(x * 0.018 + 3, y * 0.026);
          // each species keeps a niche of altitude and moisture; density follows suitability and patchiness
          const fit = [smooth(0.34, 0.6, h) * smooth(0.95, 0.72, h), smooth(0.5, 0.3, h) * (0.3 + 0.7 * smooth(0.1, 0.45, moist)), smooth(0.35, 0.8, moist) * 2.4, smooth(0.18, 0.36, h) * smooth(0.5, 0.3, h) * 0.5 * (1 - moist)];
          kind = fit.indexOf(Math.max(...fit));
          if (R() > fit[kind] * smooth(0.28, 0.62, clump) * 1.5) continue;
          if (items.some((q) => Math.hypot(q.x - x, (q.y - y) * 1.5) < (kind === 2 ? 7 : 12) * scale)) continue;
        }
        items.push({ x, y, kind, s: scale * (0.8 + R() * 0.5), v: R() });
      }
      items.sort((a, b) => a.y - b.y);
      return (c) => {
        raster(c, 200, 150, (i, j) => { const x = i * 4, y = j * 4, h = e(x, y), s = (e(x + 6, y + 4) - h) * 9; return mix(ramp(['#b9bb7e', '#c6c088', '#cdb98c', '#b9a48a', '#e8e4da'], clamp(h * 1.25)), s > 0 ? [60, 50, 30] : [255, 248, 220], clamp(Math.abs(s) * 0.8, 0, 0.5)); });
        const bank = (o) => Array.from({ length: 31 }, (_, i) => [river(i * 20) + o * (22 + i * 0.6), i * 20]);
        poly(c, [...bank(1.25), ...bank(-1.25).reverse()], '#d8caa0'); poly(c, [...bank(1), ...bank(-1).reverse()], '#6f9ca3'); poly(c, [...bank(0.35), ...bank(-0.5).reverse()], 'rgba(200,225,222,.35)');
        for (const { x, y, kind, s, v } of items) {
          c.fillStyle = 'rgba(50,45,20,.28)'; c.beginPath(); c.ellipse(x + 6 * s, y + 1, 11 * s, 4 * s, 0, 0, TAU); c.fill();
          if (kind === 0) for (let i = 0; i < 3; i++) { const w = (11 - i * 2.6) * s, Y = y - (4 + i * 8) * s; poly(c, [[x - w, Y], [x, Y - 15 * s], [x + w, Y]], rgb(ramp(['#2f4a3a', '#43634a'], v))); poly(c, [[x - w, Y], [x, Y - 15 * s], [x - w * 0.1, Y]], 'rgba(200,215,170,.16)'); }
          else if (kind === 1) { rect(c, x - 1.5 * s, y - 8 * s, 3 * s, 8 * s, '#5a4028'); const a = ramp(['#6d8240', '#87953f', '#a3913f'], v); dot(c, x, y - 15 * s, 10 * s, rgb(a)); dot(c, x - 5 * s, y - 12 * s, 7 * s, rgb(mix(a, [30, 40, 10], 0.18))); dot(c, x - 3 * s, y - 19 * s, 5.5 * s, rgb(mix(a, [245, 235, 160], 0.3))); }
          else if (kind === 2) for (let i = -3; i <= 3; i++) { line(c, [[x + i * 1.6 * s, y], [x + i * 3 * s, y - (16 + (i & 1) * 5) * s]], rgb(ramp(['#7f8f4a', '#a89a55'], v)), 1.3); if (i & 1) line(c, [[x + i * 2.7 * s, y - 14 * s], [x + i * 3 * s, y - 21 * s]], '#6e4526', 2.6 * s); }
          else { const a = ramp(['#9c7a8d', '#b58c78', '#8d8a52'], v); for (let i = 0; i < 4; i++) dot(c, x + (i - 1.5) * 4 * s, y - (3 + (i % 2) * 2.5) * s, 4 * s, rgb(mix(a, [255, 240, 210], i * 0.07))); }
        }
      };
    },
  },

  'seasonal-morphology': {
    make(k, R) {
      const nodes = pipe(colonize(R, { root: [400, 540], inside: (x, y) => ((x - 400) / 250) ** 2 + ((y - 230) / 175) ** 2 < 1, n: 800, trunk: 125, box: [140, 50, 520, 370] }), 0.7);
      const twigs = nodes.filter((n) => n.r < 2.4), leaves = [];
      for (let i = 0; i < 3600; i++) {
        const n = twigs[(R() * twigs.length) | 0], x = n.x + (R() - 0.5) * 34, y = n.y + (R() - 0.5) * 30, sun = clamp(0.5 - (x - 400) / 560 - (y - 230) / 420), r = R(), q = R(), a = R() * TAU, s = 3 + R() * 3.4;
        // exposed outer crown colours and drops first
        const turn = clamp(sun * 0.9 + (r - 0.5) * 0.5), fallen = k && q < 0.12 + turn * 0.42;
        leaves.push({ x, y, a, s, sun, turn, fallen, r, q });
      }
      return (c) => {
        k ? wash(c, ['#d8d5cc', '#ead9bd', '#edcf9f']) : wash(c, ['#cfe0e4', '#e6ecd9', '#efe9c9']);
        glow(c, 200, 120, 330, [255, 246, 220], 0.8);
        c.fillStyle = k ? '#a99a62' : '#8ea25a'; c.beginPath(); c.moveTo(0, 520); c.quadraticCurveTo(400, 488, 800, 526); c.lineTo(800, 600); c.lineTo(0, 600); c.fill();
        c.fillStyle = 'rgba(50,40,15,.28)'; c.beginPath(); c.ellipse(450, 546, 250, 22, 0, 0, TAU); c.fill();
        if (k) for (let i = 0; i < 900; i++) { const a = R() * TAU, d = R() ** 0.6; c.save(); c.translate(420 + Math.cos(a) * d * 300, 552 + Math.sin(a) * d * 36); c.rotate(R() * 3); c.fillStyle = rgb(ramp(['#7c3a1c', '#b8561f', '#d9912c', '#c9a94a'], R())); c.beginPath(); c.ellipse(0, 0, 4.5, 2, 0, 0, TAU); c.fill(); c.restore(); }
        limbs(c, nodes, '#4a3528');
        for (const l of leaves) {
          if (l.fallen) continue;
          const col = k ? ramp(['#7f8a35', '#c39a2c', '#d77a22', '#b4401d', '#82261a'], l.turn) : ramp(['#3f6430', '#5f8638', '#86a548'], 0.3 + l.sun * 0.5 + l.r * 0.2);
          c.save(); c.translate(l.x, l.y); c.rotate(l.a); c.fillStyle = rgb(mix(mix(col, [20, 15, 5], 0.28 * (1 - l.sun)), [255, 245, 200], 0.16 * l.sun)); c.beginPath(); c.ellipse(0, 0, l.s * 1.45, l.s * 0.75, 0, 0, TAU); c.fill(); c.restore();
        }
      };
    },
  },

  'pipe-model-tapering': {
    make(k, R) {
      const nodes = pipe(colonize(R, { root: [400, 556], inside: (x, y) => ((x - 400) / 310) ** 2 + ((y - 240) / 205) ** 2 < 1 && y < 420, n: 1300, trunk: 120, box: [80, 30, 640, 400], reach: 80, kill: 12 }), 0.6);
      return (c) => {
        wash(c, ['#33425c', '#8a7488', '#e09a73', '#f3c893']);
        glow(c, 610, 470, 260, [255, 226, 170], 0.95); dot(c, 610, 474, 34, '#fff1cf');
        c.fillStyle = '#6a5566'; c.beginPath(); c.moveTo(0, 500); c.quadraticCurveTo(200, 455, 430, 505); c.quadraticCurveTo(640, 545, 800, 470); c.lineTo(800, 600); c.lineTo(0, 600); c.fill();
        c.fillStyle = '#2a2129'; c.beginPath(); c.moveTo(0, 560); c.quadraticCurveTo(400, 535, 800, 565); c.lineTo(800, 600); c.lineTo(0, 600); c.fill();
        limbs(c, nodes, '#1d151b', nodes.length, k ? (n) => n.r * 2.2 : () => 6);
      };
    },
  },

  'reaction-diffusion': {
    live: true, warm: 900,
    make(k, R) {
      const w = 160, h = 120, n = w * h; let A = new Float32Array(n).fill(1), B = new Float32Array(n), A2 = new Float32Array(n), B2 = new Float32Array(n);
      for (let s = 0; s < 34; s++) { const x = 6 + (R() * (w - 12)) | 0, y = 6 + (R() * (h - 12)) | 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (i * i + j * j < 10) B[(y + j) * w + x + i] = 0.9; }
      const seed = B.slice();
      const step = () => {
        if (!k) return;
        for (let it = 0; it < 9; it++) {
          for (let y = 0; y < h; y++) {
            const u = ((y + h - 1) % h) * w, d = ((y + 1) % h) * w, o = y * w;
            for (let x = 0; x < w; x++) {
              const l = x ? x - 1 : w - 1, r = x < w - 1 ? x + 1 : 0, i = o + x, a = A[i], b = B[i];
              const la = 0.2 * (A[o + l] + A[o + r] + A[u + x] + A[d + x]) + 0.05 * (A[u + l] + A[u + r] + A[d + l] + A[d + r]) - a;
              const lb = 0.2 * (B[o + l] + B[o + r] + B[u + x] + B[d + x]) + 0.05 * (B[u + l] + B[u + r] + B[d + l] + B[d + r]) - b;
              const q = a * b * b; A2[i] = a + la - q + 0.0545 * (1 - a); B2[i] = b + 0.5 * lb + q - (0.062 + 0.0545) * b;
            }
          }
          [A, A2, B, B2] = [A2, A, B2, B];
        }
      };
      return {
        step,
        draw(c) {
          const F = k ? B : seed, at = (x, y) => F[clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)];
          raster(c, w, h, (x, y) => {
            const v = at(x, y), gx = at(x + 1, y) - at(x - 1, y), gy = at(x, y + 1) - at(x, y - 1), s = clamp(0.5 - (gx + gy) * 1.7);
            const col = mix(hex('#23424a'), hex('#e7d3a4'), smooth(0.1, 0.26, v)); return mix(mix(col, [10, 20, 25], clamp(0.5 - s) * 1.1), [255, 250, 230], clamp(s - 0.5) * 1.1);
          });
        },
      };
    },
  },

  'differential-growth': {
    live: true, warm: 1000,
    make(k, R) {
      let P = Array.from({ length: 60 }, (_, i) => [400 + Math.cos(i * TAU / 60) * 60 + R(), 300 + Math.sin(i * TAU / 60) * 60 + R()]);
      let rad = 60; const history = [];
      const step = () => {
        if (!k) { rad = Math.min(236, rad + 0.36); return; }
        if (P.length > 1500) return;
        const cell = 21, grid = new Map(), key = (x, y) => (x / cell | 0) * 1000 + (y / cell | 0);
        P.forEach((p, i) => { const q = key(p[0], p[1]); grid.has(q) ? grid.get(q).push(i) : grid.set(q, [i]); });
        const n = P.length;
        P = P.map((p, i) => {
          let fx = 0, fy = 0; const a = P[(i + n - 1) % n], b = P[(i + 1) % n];
          fx += ((a[0] + b[0]) / 2 - p[0]) * 0.32; fy += ((a[1] + b[1]) / 2 - p[1]) * 0.32; // smoothing
          for (let gx = -1; gx <= 1; gx++) for (let gy = -1; gy <= 1; gy++) for (const j of grid.get(key(p[0] + gx * cell, p[1] + gy * cell)) ?? []) { if (j === i) continue; const dx = p[0] - P[j][0], dy = p[1] - P[j][1], d = Math.hypot(dx, dy) || 1e-3; if (d < cell) { const f = (1 - d / cell) * 1.5 / d; fx += dx * f; fy += dy * f; } }
          const dc = Math.hypot(p[0] - 400, p[1] - 300); if (dc > 262) { fx -= (p[0] - 400) / dc * 1.5; fy -= (p[1] - 300) / dc * 1.5; }
          return [p[0] + fx, p[1] + fy];
        });
        const out = []; // grow by splitting long edges, plus random insertions
        P.forEach((p, i) => { const q = P[(i + 1) % n]; out.push(p); if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 8 || R() < 0.006) out.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]); });
        P = out; if (history.length < 14 && n > 60 + history.length * 90) history.push(P);
      };
      return {
        step,
        draw(c) {
          wash(c, ['#23323a', '#1a2529']); glow(c, 400, 300, 360, [70, 96, 98], 0.7);
          const curve = k ? P : Array.from({ length: 120 }, (_, i) => [400 + Math.cos(i * TAU / 120) * rad, 300 + Math.sin(i * TAU / 120) * rad]);
          c.save(); c.translate(6, 9); poly(c, curve, 'rgba(5,10,12,.5)'); c.restore();
          poly(c, curve, '#c2543f', '#f3c9a4', 4.5);
          c.save(); poly(c, curve); c.clip(); poly(c, curve, null, 'rgba(120,30,30,.55)', 11); poly(c, curve, null, '#f3c9a4', 4.5); c.restore();
        },
      };
    },
  },
};
