import { W, H, TAU, clamp, lerp, smooth, rgb, hex, mix, ramp, noise, fbm, wash, glow, poly, line, dot, rect, raster, camera, solids } from './kit.js';

export default {
  'rigid-body-dynamics': {
    live: true, warm: 420,
    make(k, R) {
      const B = [], spawn = Array.from({ length: 58 }, () => ({ x: 250 + R() * 300, r: 22 + R() * 11, s: R(), a: R() * TAU }));
      const wall = (b, e) => { // crate interior, sloped sides
        const y = b.y + b.r; if (y > 520) { b.y = 520 - b.r; }
        for (const s of [-1, 1]) { const edge = 400 + s * (228 + (520 - b.y) * 0.16), d = s * (b.x - edge) + b.r; if (d > 0 && b.y > 255) { b.x -= s * d * e; } }
      };
      let n = 0;
      return {
        step(dt, t) {
          if (n < spawn.length && t > n * 0.075) { const s = spawn[n++]; B.push({ ...s, y: -30, px: s.x - (R() - 0.5) * 2, py: -34, w: 0 }); }
          for (let q = 0; q < 4; q++) {
            for (const b of B) { const vx = (b.x - b.px) * 0.998, vy = (b.y - b.py) * 0.998; b.px = b.x; b.py = b.y; b.x += vx; b.y += vy + 0.05; }
            for (let it = 0; it < (k ? 5 : 1); it++) {
              if (k) for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, o = a.r + b.r - d; if (o > 0) { const ma = b.r ** 3 / (a.r ** 3 + b.r ** 3), nx = dx / d, ny = dy / d; a.x -= nx * o * ma; a.y -= ny * o * ma; b.x += nx * o * (1 - ma); b.y += ny * o * (1 - ma); const tv = ((b.x - b.px) - (a.x - a.px)) * -ny + ((b.y - b.py) - (a.y - a.py)) * nx; a.px += ny * tv * 0.12; a.py -= nx * tv * 0.12; b.px -= ny * tv * 0.12; b.py += nx * tv * 0.12; } }
              for (const b of B) wall(b, 1);
            }
            for (const b of B) { b.a += (b.x - b.px) / b.r; if (b.y + b.r > 519) b.px = lerp(b.px, b.x, 0.08); }
          }
        },
        draw(c) {
          wash(c, ['#e6dcc3', '#d6c39c']); glow(c, 250, 120, 420, [255, 248, 226], 0.8); rect(c, 0, 520, W, 80, '#8d6a48'); rect(c, 0, 520, W, 5, '#a98560');
          poly(c, [[132, 262], [668, 262], [628, 520], [172, 520]], '#6d472c'); for (let i = 1; i < 5; i++) line(c, [[132 + i * 8, 262 + i * 51.6], [668 - i * 8, 262 + i * 51.6]], 'rgba(30,15,5,.35)', 3);
          for (const b of B) {
            const col = ramp(['#c9361f', '#d9622b', '#e09a37', '#b7b544'], b.s);
            c.save(); c.translate(b.x, b.y); dot(c, 2.5, 4, b.r, 'rgba(40,12,5,.35)'); const g = c.createRadialGradient(-b.r * 0.35, -b.r * 0.4, b.r * 0.1, 0, 0, b.r); g.addColorStop(0, rgb(mix(col, [255, 245, 210], 0.55))); g.addColorStop(0.45, rgb(col)); g.addColorStop(1, rgb(mix(col, [50, 10, 10], 0.45))); dot(c, 0, 0, b.r, g);
            c.rotate(b.a); line(c, [[0, -b.r * 0.62], [b.r * 0.12, -b.r * 0.98]], '#4a3018', 3); c.fillStyle = '#6f8a3a'; c.beginPath(); c.ellipse(b.r * 0.32, -b.r * 0.88, b.r * 0.26, b.r * 0.11, 0.4, 0, TAU); c.fill(); c.restore();
          }
          poly(c, [[122, 250], [140, 250], [180, 520], [162, 520]], '#a67446'); poly(c, [[678, 250], [660, 250], [620, 520], [638, 520]], '#8c5f38');
          for (let i = 1; i < 2; i++) poly(c, [[156 + i * 9, 430 + i * 50], [644 - i * 9, 430 + i * 50], [638 - i * 9, 468 + i * 50], [162 + i * 9, 468 + i * 50]], '#a8764a', 'rgba(60,30,10,.4)', 2);
        },
      };
    },
  },

  'cloth-simulation': {
    live: true, warm: 210,
    make(k) {
      const n = 34, s = 3.7 / n, P = [], cs = [];
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const p = [(i - n / 2) * s, 1.24, (j - n / 2) * s]; P.push({ p, q: [...p] }); }
      const id = (i, j) => j * (n + 1) + i, link = (a, b, f) => cs.push([a, b, Math.hypot(P[a].p[0] - P[b].p[0], P[a].p[2] - P[b].p[2]), f]);
      for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { if (i < n) link(id(i, j), id(i + 1, j), 1); if (j < n) link(id(i, j), id(i, j + 1), 1); if (i < n && j < n) { link(id(i, j), id(i + 1, j + 1), 0.6); link(id(i + 1, j), id(i, j + 1), 0.6); } if (i < n - 1) link(id(i, j), id(i + 2, j), 0.18); if (j < n - 1) link(id(i, j), id(i, j + 2), 0.18); }
      const cam = camera({ yaw: 0.55, pitch: 0.42, dist: 9, f: 1180, cy: 292, at: [0, 0.55, 0] }), top = 1.2, rad = 1.12;
      return {
        step(dt, t) {
          if (!k) return;
          for (let z = 0; z < 2; z++) {
            for (const o of P) { const { p, q } = o; for (let d = 0; d < 3; d++) { const v = (p[d] - q[d]) * 0.975; q[d] = p[d]; p[d] += v + (d === 1 ? -0.0007 : 0); } p[0] += 0.00004 * Math.sin(p[2] * 7 + 1); }
            for (let it = 0; it < 10; it++) {
              for (const [a, b, L, f] of cs) { const u = P[a].p, v = P[b].p, dx = v[0] - u[0], dy = v[1] - u[1], dz = v[2] - u[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6, e = (d - L) / d * 0.5 * f; u[0] += dx * e; u[1] += dy * e; u[2] += dz * e; v[0] -= dx * e; v[1] -= dy * e; v[2] -= dz * e; }
              for (const { p, q } of P) { const r = Math.hypot(p[0], p[2]); if (p[1] < top + 0.03 && p[1] > top - 0.1 && r < rad + 0.03) { if (r > rad - 0.12 && p[1] < top - 0.02) { const m = (rad + 0.03) / r; p[0] *= m; p[2] *= m; } else { p[1] = top + 0.03; q[0] = lerp(q[0], p[0], 0.25); q[2] = lerp(q[2], p[2], 0.25); } } else if (p[1] <= top - 0.1 && r < rad - 0.05) { const m = (rad - 0.05) / (r || 1e-6); p[0] *= m; p[2] *= m; } if (p[1] < -0.55) { p[1] = -0.55; q[0] = p[0]; q[2] = p[2]; } }
            }
          }
        },
        draw(c) {
          wash(c, ['#cdbfa4', '#b7a27d']); glow(c, 240, 150, 460, [255, 246, 220], 0.7);
          poly(c, [[-6, -0.56, -6], [6, -0.56, -6], [6, -0.56, 4], [-6, -0.56, 4]].map((p) => cam(p)), '#a78962');
          const sh = Array.from({ length: 40 }, (_, i) => cam([Math.cos(i * TAU / 40) * 1.6 + 0.35, -0.55, Math.sin(i * TAU / 40) * 1.6 - 0.2])); poly(c, sh, 'rgba(50,28,10,.35)');
          const faces = [];
          for (let i = 0; i < 28; i++) { const a = i * TAU / 28, b = (i + 1) * TAU / 28, q = (t, r, y) => [Math.cos(t) * r, y, Math.sin(t) * r]; faces.push({ pts: [q(a, rad, top), q(b, rad, top), q(b, rad, top - 0.09), q(a, rad, top - 0.09)], col: [122, 78, 46], n: [Math.cos(a), 0, Math.sin(a)] }, { pts: [q(a, 0.12, top), q(b, 0.12, top), q(b, 0.12, -0.45), q(a, 0.12, -0.45)], col: [104, 64, 38], n: [Math.cos(a), 0, Math.sin(a)] }, { pts: [q(a, 0.12, -0.42), q(b, 0.12, -0.42), q(b, 0.62, -0.55), q(a, 0.62, -0.55)], col: [112, 70, 42], n: [Math.cos(a) * 0.3, 1, Math.sin(a) * 0.3] }); }
          const N = P.map(() => [0, 0, 0]);
          for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = P[id(i, j)].p, b = P[id(i + 1, j + 1)].p, d = P[id(i + 1, j)].p, e = P[id(i, j + 1)].p, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - e[0], d[1] - e[1], d[2] - e[2]], m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; for (const q of [id(i, j), id(i + 1, j), id(i, j + 1), id(i + 1, j + 1)]) for (let z = 0; z < 3; z++) N[q][z] += m[z]; }
          for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = [id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)], m = q.reduce((a, o) => a.map((v, z) => v + N[o][z]), [0, 0, 0]), l = Math.hypot(...m) || 1, edge = Math.min(i, j, n - 1 - i, n - 1 - j); faces.push({ pts: q.map((o) => P[o].p), n: m.map((v) => v / l), col: edge === 2 || edge === 3 ? [196, 150, 74] : [150, 42, 38], two: true }); }
          solids(c, cam, faces, { ambient: 0.3, light: [-0.6, 0.6, 0.55] });
        },
      };
    },
  },

  'soft-body-shape-matching': {
    live: true, warm: 36,
    make(k) {
      const bodies = [[160, 90, 76, '#a8323a', 0.03, 0], [400, 60, 92, '#d08a2e', 0.024, 0.35], [650, 80, 70, '#3f7d78', 0.036, 0.6]].map(([x, y, r, col, st, a0]) => ({ col, st, r, y0: y, P: Array.from({ length: 44 }, (_, i) => { const a = i * TAU / 44, q = 1 / Math.max(Math.abs(Math.cos(a)) ** 6 + Math.abs(Math.sin(a)) ** 6, 1e-6) ** (1 / 6), u = Math.cos(a) * q * r, v = Math.sin(a) * q * r * 0.86, X = u * Math.cos(a0 * 0.4) - v * Math.sin(a0 * 0.4), Y = u * Math.sin(a0 * 0.4) + v * Math.cos(a0 * 0.4); return { x: x + X, y: y + Y, px: x + X, py: y + Y, rx: u, ry: v }; }) }));
      let clock = 0;
      return {
        step(dt) {
          clock += dt;
          if (clock > 4.2) { clock = 0; for (const b of bodies) for (const p of b.P) { p.y -= 420; p.py = p.y; } }
          for (let s = 0; s < 3; s++) for (const b of bodies) {
            for (const p of b.P) { const vx = (p.x - p.px) * 0.997, vy = (p.y - p.py) * 0.997; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 0.11; }
            const n = b.P.length, cx = b.P.reduce((a, p) => a + p.x, 0) / n, cy = b.P.reduce((a, p) => a + p.y, 0) / n; let A = 0, B = 0;
            for (const p of b.P) { A += (p.x - cx) * p.rx + (p.y - cy) * p.ry; B += (p.y - cy) * p.rx - (p.x - cx) * p.ry; }
            const l = Math.hypot(A, B) || 1, co = A / l, si = B / l, f = k ? b.st : 1; // optimal rotation, then pull toward the goal shape
            for (const p of b.P) { p.x += (cx + p.rx * co - p.ry * si - p.x) * f; p.y += (cy + p.rx * si + p.ry * co - p.y) * f; }
            for (const p of b.P) if (p.y > 500) { p.y = 500; p.px = lerp(p.px, p.x, 0.5); }
            if (k) { let area = 0; b.P.forEach((p, i) => { const q = b.P[(i + 1) % n]; area += p.x * q.y - q.x * p.y; }); b.a0 ??= area; const pr = clamp((b.a0 - area) / b.a0, -0.5, 0.5) * 6; b.P.forEach((p, i) => { const a = b.P[(i + n - 1) % n], q = b.P[(i + 1) % n], dx = q.x - a.x, dy = q.y - a.y, d = Math.hypot(dx, dy) || 1; p.x += dy / d * pr; p.y -= dx / d * pr; if (p.y > 500) p.y = 500; }); }
          }
        },
        draw(c) {
          wash(c, ['#ece6d6', '#dccfb2']); rect(c, 0, 500, W, 100, '#c7b48c'); rect(c, 0, 500, W, 4, '#ae9a70'); glow(c, 300, 80, 420, [255, 250, 232], 0.8);
          for (const b of bodies) {
            const P = b.P, n = P.length, cx = P.reduce((a, p) => a + p.x, 0) / n, cy = P.reduce((a, p) => a + p.y, 0) / n, col = hex(b.col), bot = Math.max(...P.map((p) => p.y));
            c.fillStyle = rgb(mix(col, [80, 40, 10], 0.5), 0.36 * clamp(1 - (500 - bot) / 300)); c.beginPath(); c.ellipse(cx + 16, 508, b.r * 1.25, 13, 0, 0, TAU); c.fill();
            const path = () => { c.beginPath(); P.forEach((p, i) => { const q = P[(i + 1) % n]; i ? c.quadraticCurveTo(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2) : c.moveTo((p.x + q.x) / 2, (p.y + q.y) / 2); }); c.closePath(); };
            path(); const g = c.createLinearGradient(cx - b.r, cy - b.r, cx + b.r, cy + b.r); g.addColorStop(0, rgb(mix(col, [255, 240, 210], 0.35), 0.95)); g.addColorStop(0.55, rgb(col, 0.93)); g.addColorStop(1, rgb(mix(col, [255, 210, 120], 0.3), 0.93)); c.fillStyle = g; c.fill();
            c.save(); path(); c.clip(); line(c, [...P.slice(23, 32)].map((p) => [lerp(p.x, cx, 0.16), lerp(p.y, cy, 0.16)]), 'rgba(255,252,240,.75)', 9); line(c, P.slice(1, 13).map((p) => [lerp(p.x, cx, 0.07), lerp(p.y, cy, 0.07)]), rgb(mix(col, [255, 230, 170], 0.6), 0.55), 10); c.restore();
          }
        },
      };
    },
  },

  'hydraulic-erosion': {
    make(k, R) {
      const w = 260, h = 195, n = w * h, z = new Float32Array(n), wet = new Float32Array(n);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = fbm(x * 0.0135 + 2.2, y * 0.0135 + 5.1, 6); z[y * w + x] = (v - 0.12) * 62 + 9 * (1 - y / h); }
      if (k) for (let d = 0; d < 46000; d++) { // droplet erosion: pick up sediment on fast slopes, drop it where water slows
        let x = R() * (w - 3) + 1, y = R() * (h - 3) + 1, dx = 0, dy = 0, v = 1, water = 1, sed = 0;
        for (let life = 0; life < 46; life++) {
          const i = x | 0, j = y | 0, u = x - i, t = y - j, o = j * w + i, a = z[o], b = z[o + 1], c = z[o + w], e = z[o + w + 1], gx = (b - a) * (1 - t) + (e - c) * t, gy = (c - a) * (1 - u) + (e - b) * u, h0 = a * (1 - u) * (1 - t) + b * u * (1 - t) + c * (1 - u) * t + e * u * t;
          dx = dx * 0.12 - gx * 0.88; dy = dy * 0.12 - gy * 0.88; const l = Math.hypot(dx, dy); if (l < 1e-5) break; dx /= l; dy /= l; x += dx; y += dy; if (x < 1 || y < 1 || x >= w - 2 || y >= h - 2) break;
          const I = x | 0, J = y | 0, U = x - I, T = y - J, O = J * w + I, h1 = z[O] * (1 - U) * (1 - T) + z[O + 1] * U * (1 - T) + z[O + w] * (1 - U) * T + z[O + w + 1] * U * T, dh = h1 - h0, cap = Math.max(-dh, 0.02) * v * water * 3.4;
          const put = (q) => { z[o] += q * (1 - u) * (1 - t); z[o + 1] += q * u * (1 - t); z[o + w] += q * (1 - u) * t; z[o + w + 1] += q * u * t; };
          if (dh > 0 || sed > cap) { const q = dh > 0 ? Math.min(dh, sed) : (sed - cap) * 0.3; sed -= q; put(q); } else { const q = Math.min((cap - sed) * 0.28, -dh); sed += q; put(-q); }
          v = Math.sqrt(Math.max(0, v * v - dh * 1.2)); water *= 0.985; wet[o] += water;
        }
      }
      const at = (x, y) => z[clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)];
      return (c) => raster(c, w, h, (x, y) => {
        const v = at(x, y), gx = at(x + 1, y) - at(x - 1, y), gy = at(x, y + 1) - at(x, y - 1), l = 1 / Math.hypot(gx, gy, 2.6), s = clamp((gx * 0.62 + gy * 0.52 + 2.6 * 0.6) * l), sl = 1 - 2.6 * l;
        let col = ramp(['#75764c', '#9a9060', '#b69a6d', '#a98a6a', '#d9cdb9', '#f4efe6'], clamp((v - 6) / 38)); col = mix(col, [112, 88, 66], clamp(sl * 1.3 - 0.25));
        if (k) col = mix(col, [92, 124, 126], clamp((Math.log(1 + wet[y * w + x]) - 3.4) * 0.6) * 0.9);
        return mix([28, 30, 42], col, 0.2 + 0.98 * s);
      });
    },
  },

  'voronoi-fracture': {
    live: true, still: 1.35,
    make(k, R) {
      const hit = [452, 262], S = [], clip = (pts, a, b) => { // keep the half-plane nearer to a than b
        const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], d = [b[0] - a[0], b[1] - a[1]], f = (p) => (p[0] - m[0]) * d[0] + (p[1] - m[1]) * d[1], out = [];
        pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], u = f(p), v = f(q); if (u <= 0) out.push(p); if (u * v < 0) out.push([lerp(p[0], q[0], u / (u - v)), lerp(p[1], q[1], u / (u - v))]); }); return out;
      };
      const pane = [[150, 60], [650, 60], [650, 500], [150, 500]]; let cells = [];
      if (k) { for (let i = 0; i < 210; i++) { const a = R() * TAU, r = 8 + R() ** 2.4 * 430; const p = [hit[0] + Math.cos(a) * r, hit[1] + Math.sin(a) * r]; if (p[0] > 152 && p[0] < 648 && p[1] > 62 && p[1] < 498) S.push(p); } cells = S.map((s) => ({ s, pts: S.reduce((p, o) => (o === s || !p.length ? p : clip(p, s, o)), pane) })); }
      else for (let y = 0; y < 8; y++) for (let x = 0; x < 9; x++) { const a = 150 + x * 500 / 9, b = 60 + y * 55; cells.push({ s: [a + 28, b + 27], pts: [[a, b], [a + 500 / 9, b], [a + 500 / 9, b + 55], [a, b + 55]] }); }
      for (const c of cells) { const d = Math.hypot(c.s[0] - hit[0], c.s[1] - hit[1]); c.d = d; c.t0 = d / 900; c.v = clamp(1 - d / 270) ** 1.2 * 260; c.w = (R() - 0.5) * 3.4; c.g = R(); }
      return (c, t) => {
        const T = t % 5;
        wash(c, ['#22343c', '#4d6a6c', '#8fa08c']); glow(c, 600, 120, 330, [255, 232, 180], 0.55); for (let i = 0; i < 34; i++) dot(c, noise(i, 1) * 900 - 50, 400 + noise(i, 2) * 120, 40 + noise(i, 5) * 40, 'rgba(24,42,38,.55)');
        rect(c, 0, 530, W, 70, '#7a573a');
        for (const p of [[122, 32, 556, 28], [122, 500, 556, 34], [122, 32, 28, 500], [650, 32, 28, 500]]) { rect(c, ...p, '#e4d8bd'); rect(c, p[0], p[1], p[2], 4, 'rgba(255,255,255,.4)'); }
        const f = Math.max(0, T - 0.45), slow = f * 0.75;
        for (const q of cells) {
          const e = Math.max(0, slow - q.t0), gone = q.v > 12 ? e : 0, dx = (q.s[0] - hit[0]) / (q.d + 8) * q.v * gone, dy = (q.s[1] - hit[1]) / (q.d + 8) * q.v * gone + 330 * gone * gone, a = q.w * gone, sc = 1 + gone * q.v * 0.0011, co = Math.cos(a) * sc, si = Math.sin(a) * sc;
          const P = q.pts.map(([x, y]) => { x -= q.s[0]; y -= q.s[1]; return [q.s[0] + dx + x * co - y * si, q.s[1] + dy + x * si + y * co]; });
          poly(c, P, `rgba(${205 + q.g * 40},${228 + q.g * 20},${226},${0.1 + 0.2 * q.g + Math.min(gone, 0.3) * 0.5})`, slow > q.t0 && f > 0 ? 'rgba(250,255,252,.85)' : 'rgba(255,255,255,0)', 1.3);
        }
        poly(c, [[190, 60], [300, 60], [150, 300], [150, 130]], 'rgba(255,255,255,.07)');
        const bx = T < 0.45 ? lerp(860, hit[0], T / 0.45) : hit[0] - f * 210, by = T < 0.45 ? lerp(190, hit[1], T / 0.45) : hit[1] + f * 30 + f * f * 190, r = T < 0.45 ? 30 : 30 - Math.min(f, 1) * 7; dot(c, bx, by, r, '#a83a2a'); dot(c, bx - r * 0.3, by - r * 0.35, r * 0.45, 'rgba(255,220,190,.4)'); c.strokeStyle = 'rgba(255,240,220,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(bx + r * 1.1, by, r, 2.3, 4); c.stroke();
      };
    },
  },

  'vorticity-confinement': {
    live: true, warm: 260,
    make(k) {
      const w = 128, h = 170, n = w * h; let u = new Float32Array(n), v = new Float32Array(n), d = new Float32Array(n), T = new Float32Array(n); const p = new Float32Array(n), div = new Float32Array(n), cu = new Float32Array(n);
      const samp = (f, x, y) => { x = clamp(x, 0.5, w - 1.5); y = clamp(y, 0.5, h - 1.5); const i = x | 0, j = y | 0, s = x - i, t = y - j, o = j * w + i; return (f[o] * (1 - s) + f[o + 1] * s) * (1 - t) + (f[o + w] * (1 - s) + f[o + w + 1] * s) * t; };
      const adv = (f, q) => { const o = new Float32Array(n); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; o[i] = samp(f, x - u[i], y - v[i]) * q; } return o; };
      return {
        step(dt, t) {
          for (let y = h - 12; y < h - 6; y++) for (let x = 56; x < 72; x++) if ((x - 63.5) ** 2 / 64 + (y - h + 9) ** 2 / 9 < 1) { const i = y * w + x; d[i] = 1; T[i] = 1; u[i] += 0.07 * Math.sin(t * 3.1 + x); }
          for (let i = 0; i < n; i++) v[i] -= T[i] * 0.075;
          if (k) {
            for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; cu[i] = (v[i + 1] - v[i - 1] - u[i + w] + u[i - w]) * 0.5; }
            for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) { const i = y * w + x, gx = (Math.abs(cu[i + 1]) - Math.abs(cu[i - 1])) * 0.5, gy = (Math.abs(cu[i + w]) - Math.abs(cu[i - w])) * 0.5, l = Math.hypot(gx, gy) + 1e-5, e = 0.42; u[i] += e * gy / l * cu[i]; v[i] -= e * gx / l * cu[i]; }
          }
          for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; div[i] = 0.5 * (u[i + 1] - u[i - 1] + v[i + w] - v[i - w]); }
          for (let it = 0; it < 22; it++) for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; p[i] = (p[i - 1] + p[i + 1] + p[i - w] + p[i + w] - div[i]) * 0.25; }
          for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; u[i] -= 0.5 * (p[i + 1] - p[i - 1]); v[i] -= 0.5 * (p[i + w] - p[i - w]); }
          const a = adv(u, k ? 0.997 : 0.985), b = adv(v, k ? 0.997 : 0.985), e = adv(d, 0.9965), f = adv(T, 0.985); u = a; v = b; d = e; T = f;
        },
        draw(c) {
          const cw = 300, ch = 225, sc = h / 214;
          raster(c, cw, ch, (x, y) => {
            const X = (x - cw / 2) * sc + 63.5, Y = (y + 5) * sc - 12, bg = mix([58, 50, 47], [24, 24, 30], clamp(Math.hypot(x - 110, y - 80) / 190)); if (X < 1 || X > w - 2 || Y < 1 || Y > h - 2) return bg;
            const q = samp(d, X, Y), g = samp(d, X - 1.6, Y - 1.6) - samp(d, X + 1.6, Y + 1.6), l = clamp(0.56 - g * 1.5, 0.15, 1.15), a = clamp(q * 1.5) ** 0.8 * clamp((Y - 3) / 34), heat = clamp(samp(T, X, Y) * 1.3 - 0.25);
            return mix(bg, [238 * l + 120 * heat, 226 * l + 40 * heat, 210 * l - 30 * heat].map((m) => clamp(m, 0, 255)), a);
          });
          poly(c, [[330, 540], [470, 540], [452, 600], [348, 600]], '#7d5a34'); c.fillStyle = '#a87c48'; c.beginPath(); c.ellipse(400, 540, 70, 12, 0, 0, TAU); c.fill(); c.fillStyle = '#e07a2c'; c.beginPath(); c.ellipse(400, 540, 52, 7, 0, 0, TAU); c.fill();
        },
      };
    },
  },

  'diffusion-limited-aggregation': {
    live: true, still: 9,
    make(k, R) {
      const w = 260, h = 195, g = new Int32Array(w * h).fill(-1), pts = [];
      const seeds = [[0, h - 1], [w - 1, h - 1], [w * 0.36 | 0, h - 1], [w * 0.7 | 0, h - 1], [0, h * 0.42 | 0], [w - 1, h * 0.55 | 0], [w * 0.12 | 0, 0], [w * 0.88 | 0, 0]];
      const put = (x, y, p) => { g[y * w + x] = pts.length; pts.push([x, y, p]); };
      if (k) {
        seeds.forEach(([x, y]) => put(x, y, -1));
        for (let tries = 0; pts.length < 5200 && tries < 60000; tries++) { // random walkers stick on first contact
          let x = 1 + (R() * (w - 2) | 0), y = 1 + (R() * (h - 2) | 0); if (g[y * w + x] >= 0 || Math.hypot((x - w / 2) / 95, (y - h * 0.44) / 68) < 1 && R() < 0.985) continue;
          for (let s = 0; s < 900; s++) {
            let hit = -1; for (let j = -1; j <= 1 && hit < 0; j++) for (let i = -1; i <= 1; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < w && Y < h && g[Y * w + X] >= 0) { hit = g[Y * w + X]; break; } }
            if (hit >= 0) { put(x, y, hit); break; }
            x = clamp(x + (R() * 3 | 0) - 1, 0, w - 1); y = clamp(y + (R() * 3 | 0) - 1, 0, h - 1);
          }
        }
      }
      const s = W / w;
      return (c, t) => {
        wash(c, ['#17263a', '#2c4660', '#6b7f8d', '#d29a6a']); glow(c, 520, 470, 330, [255, 206, 140], 0.75);
        for (let i = 0; i < 30; i++) dot(c, noise(i, 1) * 900 - 40, 540 + noise(i, 2) * 90, 34 + 40 * noise(i, 3), 'rgba(20,28,40,.6)'); for (let i = 0; i < 9; i++) glow(c, 90 + i * 83, 500 + 24 * Math.sin(i * 2), 15, [255, 214, 140], 0.9);
        c.fillStyle = 'rgba(190,215,228,.09)'; c.fillRect(0, 0, W, H);
        if (k) { const n = pts.length * clamp(t / 7) ; for (let i = 0; i < n; i++) { const [x, y, p] = pts[i]; if (p < 0) continue; const q = pts[p], e = clamp(1.2 - Math.hypot((x - w / 2) / 130, (y - h * 0.44) / 97) * 0.4); line(c, [[(q[0] + 0.5) * s, (q[1] + 0.5) * s], [(x + 0.5) * s, (y + 0.5) * s]], `rgba(236,247,252,${0.55 + 0.4 * e})`, 2.1); } }
        else for (const [x, y] of seeds) for (let i = 0; i < 16; i++) { const a = i * TAU / 16; line(c, [[x * s, y * s], [x * s + Math.cos(a) * 130, y * s + Math.sin(a) * 130]], 'rgba(236,247,252,.75)', 3); }
        for (const p of [[0, 0, W, 15], [0, H - 15, W, 15], [0, 0, 15, H], [W - 15, 0, 15, H]]) rect(c, ...p, '#4b3424'); rect(c, 15, 15, W - 30, 3, 'rgba(255,240,215,.25)');
      };
    },
  },

  'granular-angle-of-repose': {
    live: true, warm: 330,
    make(k, R) {
      const w = 200, h = 150, g = new Uint8Array(w * h), cx = 100; let tone = 0;
      const wall = (x, y) => y >= h - 9 || (y < 56 && Math.abs(x - cx) > 5 + (y < 46 ? (46 - y) * 0.7 : 0) && Math.abs(x - cx) < 9 + (46 - Math.min(y, 46)) * 0.7 + (y >= 46 ? 1 : 0));
      const W2 = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (wall(x, y)) W2[y * w + x] = 1;
      for (let y = 0; y < 50; y++) for (let x = 0; x < w; x++) if (!W2[y * w + x] && Math.abs(x - cx) < 5 + Math.max(0, 46 - y) * 0.7) g[y * w + x] = 1 + ((y / 7 | 0) % 3) * 60 + (R() * 40 | 0);
      const free = (x, y) => x >= 0 && x < w && y < h && !g[y * w + x] && !W2[y * w + x], col = new Float32Array(w);
      return {
        step(dt, t) {
          for (let s = 0; s < 2; s++) for (let y = h - 2; y >= 0; y--) for (let i = 0; i < w; i++) {
            const x = (y + s) & 1 ? i : w - 1 - i, o = y * w + x; if (!g[o]) continue;
            if (y > 56 && !k) { if (free(x, y + 1)) { g[o + w] = g[o]; g[o] = 0; } continue; } // before: grains only stack
            if (free(x, y + 1)) { g[o + w] = g[o]; g[o] = 0; continue; }
            const d = R() < 0.5 ? 1 : -1; for (const q of [d, -d]) if (free(x + q, y) && free(x + q, y + 1) && (y < 57 || R() < 0.85)) { g[o + w + q] = g[o]; g[o] = 0; break; }
          }
        },
        draw(c) {
          const pal = ['#e2b260', '#b5653a', '#f0dcab'].map(hex);
          raster(c, w, h, (x, y) => { const o = y * w + x, v = g[o]; if (y >= h - 9) return mix([122, 84, 54], [96, 62, 38], (y - h + 9) / 9); if (W2[o]) return [150, 178, 180]; if (v) { const p = pal[(v - 1) / 60 | 0], l = 0.82 + ((v - 1) % 60) / 40 * 0.26; const top = y > 0 && !g[o - w] ? 1.12 : 1; return p.map((q) => Math.min(255, q * l * top)); } return mix([226, 214, 188], [198, 178, 140], y / h); }, false);
        },
      };
    },
  },
};
