import { W, H, TAU, clamp, lerp, smooth, rgb, hex, mix, ramp, noise, fbm, wash, glow, poly, line, dot, rect, camera, solids, cross, sub, add, mul, dot3, unit } from './kit.js';

const paper = (c) => { wash(c, ['#f3ead4', '#e4d5b2']); glow(c, 260, 120, 460, [255, 251, 236], 0.7); };
const ball = (c, x, y, r, col, a = 1, sx = 1, sy = 1, ang = 0) => { c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(ang); c.scale(sx, sy); const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, rgb(mix(hex(col), [255, 245, 220], 0.6))); g.addColorStop(0.5, col); g.addColorStop(1, rgb(mix(hex(col), [50, 20, 10], 0.45))); dot(c, 0, 0, r, g); c.restore(); };

export default {
  'easing-curves': {
    live: true, still: 1.02,
    make(k) {
      const E = [(t) => t, (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2), (t) => 1 - (1 - t) ** 4, (t) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2, (t) => (t === 0 || t >= 1 ? t : 2 ** (-9 * t) * Math.sin((t * 8 - 0.75) * TAU / 3) + 1)];
      const cols = ['#a63a2b', '#2f6f6d', '#c9882b', '#55507e', '#6d7f3a'];
      return (c, t) => {
        paper(c); const u = clamp((t % 2.6) / 1.7);
        cols.forEach((col, i) => {
          const f = E[k ? i : 0], y = 78 + i * 111; rect(c, 232, y + 27, 520, 5, '#a98a5c'); rect(c, 232, y + 27, 520, 1.5, '#cdb287');
          for (let q = 0; q <= 18; q++) { const v = f(q / 18); ball(c, 262 + v * 405, y, 25, col, 0.16); line(c, [[262 + v * 405, y + 36], [262 + v * 405, y + 47]], rgb(hex(col), 0.75), 2); }
          ball(c, 262 + f(u) * 405, y, 26, col);
          rect(c, 52, y - 38, 116, 82, '#fbf5e4'); line(c, [[60, y + 34], [160, y + 34]], '#9c8155', 1.5); line(c, [[60, y + 34], [60, y - 30]], '#9c8155', 1.5); line(c, Array.from({ length: 61 }, (_, q) => [60 + q * 1.62, y + 32 - f(q / 60) * 50]), col, 3); dot(c, 60 + u * 97, y + 32 - f(u) * 50, 5, col);
        });
      };
    },
  },

  'squash-and-stretch': {
    live: true, still: 0.86,
    make(k) {
      const T = 1.72, pos = (t) => { let x = 90 + t / T * 620, u = t / T, seg = [[-0.16, 0.24, 330], [0.24, 0.62, 270], [0.62, 0.92, 170], [0.92, 1.16, 96]].find((s) => u <= s[1]) ?? [0.92, 1.16, 96], v = (u - seg[0]) / (seg[1] - seg[0]); const y = 500 - seg[2] * 4 * v * (1 - v); const vy = seg[2] * 4 * (1 - 2 * v) / (seg[1] - seg[0]), near = Math.min(v, 1 - v) * (seg[1] - seg[0]); return { x, y, vy: -vy, vx: 620, near, e: seg[2] / 330 }; };
      const put = (c, t, a) => { const p = pos(t), sp = Math.hypot(p.vx, p.vy), r = 44; if (!k) return ball(c, p.x, p.y - r, r, '#b5402c', a); const hit = p.near < 0.022 ? 1 - p.near / 0.022 : 0; if (hit) { const s = 1 - 0.46 * p.e * hit; return ball(c, p.x, p.y - r * s, r, '#b5402c', a, 1 / Math.sqrt(s) ** 1.6, s); } const s = 1 + clamp((sp - 900) / 5200) * 0.95; ball(c, p.x, p.y - r, r, '#b5402c', a, s, 1 / Math.sqrt(s) ** 1.3, Math.atan2(p.vy, p.vx)); };
      return (c, t) => {
        paper(c); rect(c, 0, 500, W, 100, '#c2a673'); rect(c, 0, 500, W, 4, '#97794b'); const u = t % (T + 0.5);
        line(c, Array.from({ length: 160 }, (_, i) => { const p = pos(i / 159 * T); return [p.x, p.y - 44]; }), 'rgba(90,60,30,.32)', 1.5);
        for (let i = 0; i <= 26; i++) put(c, i / 26 * T, 0.2); for (const h of [0.24, 0.62, 0.92]) put(c, h * T, 0.45);
        const p = pos(Math.min(u, T)); c.fillStyle = 'rgba(60,35,10,.3)'; c.beginPath(); c.ellipse(p.x, 508, 46 - (500 - p.y) * 0.05, 8, 0, 0, TAU); c.fill(); put(c, Math.min(u, T), 1);
      };
    },
  },

  'follow-through': {
    live: true, warm: 170,
    make(k) {
      const head = (t) => { const a = t * 1.75; return [400 + 215 * Math.sin(a), 215 + 88 * Math.sin(a * 2), Math.atan2(176 * Math.cos(a * 2), 215 * Math.cos(a))]; };
      const n = 30, L = 11.5, off = [-16, 0, 16], ch = off.map(() => null); let T = 0;
      return {
        step(dt, t) {
          T = t; const [hx, hy, an] = head(t);
          off.forEach((o, j) => {
            const ax = hx - Math.cos(an) * 46 - Math.sin(an) * o, ay = hy - Math.sin(an) * 46 + Math.cos(an) * o;
            ch[j] ??= Array.from({ length: n }, (_, i) => ({ x: ax - i * L, y: ay, px: ax - i * L, py: ay }));
            const P = ch[j]; if (!k) { P.forEach((p, i) => { p.x = ax - Math.cos(an) * i * L - Math.sin(an) * o * i * 0.05; p.y = ay - Math.sin(an) * i * L + Math.cos(an) * o * i * 0.05; }); return; }
            for (const p of P) { const vx = (p.x - p.px) * 0.955, vy = (p.y - p.py) * 0.955; p.px = p.x; p.py = p.y; p.x += vx + 0.12 * (noise(p.y * 0.012 + j * 5, t * 1.4) - 0.5); p.y += vy + 0.075 + 0.2 * (noise(p.x * 0.012 + j * 9, t * 1.4) - 0.5); }
            for (let it = 0; it < 24; it++) { P[0].x = ax; P[0].y = ay; for (let i = 1; i < n; i++) { const a = P[i - 1], b = P[i], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, e = (d - L) / d; if (i === 1) { b.x -= dx * e; b.y -= dy * e; } else { a.x += dx * e / 2; a.y += dy * e / 2; b.x -= dx * e / 2; b.y -= dy * e / 2; } } }
          });
        },
        draw(c) {
          wash(c, ['#8fb3bd', '#c9d8cf', '#efe2c3']); for (let i = 0; i < 9; i++) { c.fillStyle = 'rgba(255,252,240,.32)'; c.beginPath(); c.ellipse(noise(i, 4) * 900 - 50, 60 + noise(i, 8) * 300, 130, 17 + 9 * noise(i, 2), 0, 0, TAU); c.fill(); }
          poly(c, [[0, 600], [0, 520], ...Array.from({ length: 41 }, (_, i) => [i * 20, 535 - 40 * fbm(i * 0.16, 3, 4)]), [800, 600]], '#7d8f62');
          const [hx, hy, an] = head(T), cols = ['#c9882b', '#a63a2b', '#2f6f6d'];
          line(c, [[hx, hy], [lerp(hx, 420, 0.5), 460], [420, 600]], 'rgba(60,40,20,.35)', 1.2);
          ch.forEach((P, j) => { if (!P) return; for (let i = 1; i < n; i++) line(c, [[P[i - 1].x, P[i - 1].y], [P[i].x, P[i].y]], (i / 3 | 0) % 2 ? cols[j] : rgb(mix(hex(cols[j]), [255, 240, 205], 0.55)), 13 * (1 - i / n) ** 0.7 + 1.5); });
          c.save(); c.translate(hx, hy); c.rotate(an); poly(c, [[78, 0], [6, -58], [-50, 0], [6, 58]], '#a63a2b'); poly(c, [[78, 0], [6, -58], [6, 0]], '#c65a3b'); poly(c, [[-50, 0], [6, 58], [6, 0]], '#d9a441'); line(c, [[78, 0], [-50, 0]], '#4b2a18', 3); line(c, [[6, -58], [6, 58]], '#4b2a18', 3); dot(c, 34, -13, 6, '#f7ecd2'); dot(c, 34, 13, 6, '#f7ecd2'); dot(c, 36, -13, 3, '#2b1a10'); dot(c, 36, 13, 3, '#2b1a10'); c.restore();
        },
      };
    },
  },

  'inverse-kinematics': {
    live: true, still: 1.1,
    make(k) {
      const arms = [[120, 520, [150, 140, 110, 70]], [680, 520, [150, 140, 110, 70]], [400, 560, [120, 110, 90, 60]]];
      const rest = [[-1.35, -0.75, -0.2, 0.35], [-1.8, -2.4, -2.95, -3.5], [-1.9, -1.35, -1.8, -1.2]];
      const solve = (root, L, a, target) => { // FABRIK: alternate backward and forward reaching
        let P = [root]; L.forEach((l, i) => P.push([P[i][0] + Math.cos(a[i]) * l, P[i][1] + Math.sin(a[i]) * l])); if (!k) return P;
        const pull = (from, to, l) => { const d = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1; return [from[0] + (to[0] - from[0]) * l / d, from[1] + (to[1] - from[1]) * l / d]; };
        for (let it = 0; it < 14; it++) { P[L.length] = target; for (let i = L.length - 1; i >= 0; i--) P[i] = pull(P[i + 1], P[i], L[i]); P[0] = root; for (let i = 0; i < L.length; i++) P[i + 1] = pull(P[i], P[i + 1], L[i]); } return P;
      };
      return (c, t) => {
        wash(c, ['#d8c9a8', '#bda67b']); glow(c, 400, 200, 420, [255, 246, 220], 0.8); rect(c, 0, 540, W, 60, '#6e4c30'); rect(c, 0, 540, W, 4, '#8f6a45');
        const o = [400 + 130 * Math.sin(t * 0.9), 235 + 70 * Math.sin(t * 1.7 + 0.6)];
        arms.forEach(([x, y, L], j) => {
          const an = j * TAU / 3 + 0.5 + t * 0.5, tg = [o[0] + (j === 2 ? 0 : j ? 40 : -40), o[1] + (j === 2 ? 42 : 8)], P = solve([x, y], L, rest[j], tg);
          rect(c, x - 46, y, 92, 44, '#41372f'); rect(c, x - 46, y, 92, 5, '#7d6c5b');
          P.slice(1).forEach((p, i) => { const a = P[i], w = 27 - i * 5, d = Math.hypot(p[0] - a[0], p[1] - a[1]), n = [-(p[1] - a[1]) / d, (p[0] - a[0]) / d], q = (b, s, m) => [b[0] + n[0] * s * m, b[1] + n[1] * s * m]; poly(c, [q(a, 1, w * 0.55), q(p, 1, w * 0.38), q(p, -1, w * 0.38), q(a, -1, w * 0.55)], ['#b8742c', '#c98a3a', '#d6a052', '#e3b872'][i], '#5b3816', 2); line(c, [q(a, -1, w * 0.2), q(p, -1, w * 0.14)], 'rgba(255,240,200,.5)', 3); });
          P.forEach((p, i) => { dot(c, p[0], p[1], 17 - i * 2.4, '#3c332c'); dot(c, p[0], p[1], 9 - i * 1.2, '#cfae77'); }); const e = P.at(-1); dot(c, e[0], e[1], 8, '#a63a2b'); void an;
        });
        glow(c, o[0], o[1], 90, [255, 214, 130], 0.6); ball(c, o[0], o[1], 32, '#2f7a78');
      };
    },
  },

  'flocking-boids': {
    live: true, warm: 420,
    make(k, R) {
      const n = 620, B = Array.from({ length: n }, () => { const a = R() * TAU; return { x: 130 + R() * 540, y: 60 + R() * 330, vx: Math.cos(a) * 2.4, vy: Math.sin(a) * 2.4, w: R() * 9 }; });
      return {
        step(dt, t) {
          const cell = 38, g = new Map(), key = (x, y) => (x / cell | 0) * 100 + (y / cell | 0); if (k) for (const b of B) { const q = key(b.x, b.y); g.has(q) ? g.get(q).push(b) : g.set(q, [b]); }
          const cx = 400 + 170 * Math.sin(t * 0.55), cy = 225 + 80 * Math.sin(t * 0.8);
          for (const b of B) {
            let ax = 0, ay = 0;
            if (k) { let m = 0, sx = 0, sy = 0, px = 0, py = 0, vx = 0, vy = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of g.get(key(b.x + i * cell, b.y + j * cell)) ?? []) { if (o === b || m > 90) continue; const dx = o.x - b.x, dy = o.y - b.y, d = dx * dx + dy * dy; if (d > 1450) continue; m++; px += dx; py += dy; vx += o.vx; vy += o.vy; if (d < 420) { sx -= dx / (d + 4); sy -= dy / (d + 4); } } if (m) { ax = sx * 0.62 + (vx / m - b.vx) * 0.085 + px / m * 0.002; ay = sy * 0.62 + (vy / m - b.vy) * 0.085 + py / m * 0.002; } ax += (cx - b.x) * 0.0003; ay += (cy - b.y) * 0.0008; ay += 0.12 * (noise(b.x * 0.008 + 7, t * 0.8) - 0.5); ax += 0.14 * (noise(b.x * 0.01, t) - 0.5); }
            else { const a = (noise(b.w * 40, t * 0.7) - 0.5) * 0.24, c = Math.cos(a), s = Math.sin(a);[b.vx, b.vy] = [b.vx * c - b.vy * s, b.vx * s + b.vy * c]; ax = b.x < 40 ? 0.1 : b.x > 760 ? -0.1 : 0; ay = b.y < 30 ? 0.1 : b.y > 430 ? -0.1 : 0; }
            b.vx += ax; b.vy += ay; const v = Math.hypot(b.vx, b.vy) || 1, s = clamp(v, 1.9, 3.2) / v; b.vx *= s; b.vy *= s; b.x += b.vx; b.y += b.vy;
          }
        },
        draw(c, t) {
          wash(c, ['#7a89a0', '#c9a694', '#f0c48c', '#f4d9a8']); glow(c, 590, 470, 330, [255, 236, 180], 0.85); dot(c, 590, 462, 27, '#fff3cf');
          poly(c, [[0, 600], ...Array.from({ length: 81 }, (_, i) => [i * 10, 520 - 45 * fbm(i * 0.05 + 3, 1, 5)]), [800, 600]], '#77665f'); poly(c, [[0, 600], ...Array.from({ length: 81 }, (_, i) => [i * 10, 560 - 40 * fbm(i * 0.09 + 7, 2, 5)]), [800, 600]], '#3b322f');
          for (const x of [70, 96, 128, 742]) { line(c, [[x, 580], [x + 3, 475 + x % 30]], '#2d2523', 4); for (let i = 0; i < 9; i++) line(c, [[x + 2, 500 + i * 7], [x + (i % 2 ? 24 : -22) * (0.5 + i / 9), 476 + i * 7]], '#2d2523', 1.6); }
          c.fillStyle = '#241d22'; for (const b of B) { const a = Math.atan2(b.vy, b.vx), f = 2.2 + 3.4 * Math.abs(Math.sin(t * 11 + b.w)), co = Math.cos(a), s = Math.sin(a); c.beginPath(); c.moveTo(b.x + co * 5.5, b.y + s * 5.5); c.lineTo(b.x - co * 2 - s * f, b.y - s * 2 + co * f); c.lineTo(b.x - co * 4, b.y - s * 4); c.lineTo(b.x - co * 2 + s * f, b.y - s * 2 - co * f); c.fill(); }
        },
      };
    },
  },

  'wind-responsive-foliage': {
    live: true, still: 2.2,
    make(k, R) {
      const blades = Array.from({ length: 2600 }, () => { const d = R() ** 0.8; return { x: R() * 900 - 50, y: 300 + d * 330, d, h: lerp(26, 185, d) * (0.75 + R() * 0.5), s: R(), p: R() * TAU }; }).sort((a, b) => a.y - b.y);
      return (c, t) => {
        wash(c, ['#7fa5b5', '#c6d6cd', '#f0dfb4', '#cfa24e']); for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(255,250,236,.4)'; c.beginPath(); c.ellipse((noise(i, 4) * 900 + t * 6) % 960 - 80, 50 + noise(i, 8) * 150, 140, 18, 0, 0, TAU); c.fill(); }
        poly(c, [[0, 600], ...Array.from({ length: 41 }, (_, i) => [i * 20, 290 - 70 * fbm(i * 0.11 + 2, 1, 5)]), [800, 600]], '#7b9070'); rect(c, 0, 296, W, 304, '#a87a31');
        for (const b of blades) {
          const z = 1 / (0.35 + b.d), X = (b.x - 400) * z, g = smooth(0.38, 0.72, fbm(X * 0.0036 - t * 0.62, z * 2.4, 3)), bend = k ? 0.02 + 1.2 * g + 0.07 * Math.sin(t * 6 + b.p) * (0.3 + g) : 0.16 + 0.02 * b.s; // travelling gust field + per-blade flutter
          const tx = b.x + Math.sin(bend) * b.h, ty = b.y - Math.cos(bend) * b.h, mx = b.x + Math.sin(bend * 0.35) * b.h * 0.6, my = b.y - Math.cos(bend * 0.35) * b.h * 0.6;
          const lit = k ? g : 0.35, col = mix(ramp(['#8f6424', '#c08f38', '#d9ac54'], b.s * 0.6 + 0.2), [255, 236, 176], lit * 0.75 - (k ? 0.12 : 0));
          c.strokeStyle = rgb(mix(col, [96, 62, 20], 0.35)); c.lineWidth = 0.7 + b.d * 1.9; c.beginPath(); c.moveTo(b.x, b.y); c.quadraticCurveTo(mx, my, tx, ty); c.stroke();
          c.save(); c.translate(tx, ty); c.rotate(bend * 1.35); c.fillStyle = rgb(col); c.beginPath(); c.ellipse(0, -b.h * 0.06, 1 + b.d * 4.2, b.h * 0.125, 0, 0, TAU); c.fill(); if (b.d > 0.55) { c.strokeStyle = rgb(col, 0.7); c.lineWidth = 0.9; c.beginPath(); for (let i = -2; i < 3; i++) { c.moveTo(i, -b.h * 0.1); c.lineTo(i * 5.5, -b.h * 0.29); } c.stroke(); } c.restore();
        }
      };
    },
  },

  'dual-quaternion-skinning': {
    live: true, still: 1.6,
    make(k) {
      const qm = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
      const rot = (q, v) => { const u = q.slice(1), a = cross(u, v), b = cross(u, a); return v.map((x, i) => x + 2 * (q[0] * a[i] + b[i])); };
      const N = 44, M = 36, cam = camera({ yaw: 0.3, pitch: 0.24, dist: 9, f: 1290, cy: 300 });
      return (c, t) => {
        paper(c); const tw = (0.5 - 0.5 * Math.cos(t * 0.95 + 1.55)) * 2.95 , bend = 0.42 * Math.sin(t * 0.6);
        const q0 = [1, 0, 0, 0], qr = qm([Math.cos(bend / 2), 0, 0, Math.sin(bend / 2)], [Math.cos(tw / 2), Math.sin(tw / 2), 0, 0]); // joint at origin, so translation is zero
        const vtx = (i, j) => { const x = (i / N - 0.5) * 5, r = 0.74 + 0.1 * Math.cos(x * 1.25) + 0.05 * Math.cos(j / M * TAU * 4), a = j / M * TAU, p = [x, Math.cos(a) * r, Math.sin(a) * r], w = smooth(-1.05, 1.05, x); if (!k) return p.map((v, m) => lerp(v, rot(qr, p)[m], w)); const q = q0.map((v, m) => lerp(v, qr[m], w)), l = Math.hypot(...q); return rot(q.map((v) => v / l), p); };
        const V = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: M + 1 }, (_, j) => vtx(i, j))), F = [];
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const pts = [V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]], n = unit(cross(sub(pts[2], pts[0]), sub(pts[3], pts[1]))); F.push({ pts, n: mul(n, -1), col: (j / 3 | 0) % 2 ? [184, 66, 46] : [238, 220, 178] }); }
        for (const e of [0, N]) F.push({ pts: V[e].slice(0, M), col: [120, 40, 30], n: e ? unit(sub(V[N][0], V[N - 1][0])) : [-1, 0, 0] });
        c.fillStyle = 'rgba(80,50,20,.2)'; c.beginPath(); c.ellipse(410, 500, 320, 30, 0, 0, TAU); c.fill();
        F.forEach((f) => { const o = f.pts.reduce((a, p) => add(a, p), [0, 0, 0]); if (dot3(f.n, [0, o[1], o[2]]) < 0 && f.pts.length === 4) f.n = mul(f.n, -1); }); solids(c, cam, F, { ambient: 0.4, light: [-0.35, 0.85, 0.6], spec: 0.25 });
      };
    },
  },
};
