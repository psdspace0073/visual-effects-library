import { VALLEY } from './scenes.js';
import { W, H, TAU, clamp, lerp, rgb, hex, mix, noise, fbm, wash, glow, poly, line, dot, rect, tooth } from './kit.js';

const hills = (c, y, amp, f, s, col) => poly(c, [[0, H], ...Array.from({ length: 81 }, (_, i) => [i * 10, y - amp * (fbm(i * 10 * f + s, s, 5) - 0.45)]), [W, H]], col);
const person = (c, x, y, s, col = '#2b211d', scarf) => { dot(c, x, y - s * 0.9, s * 0.1, col); poly(c, [[x - s * 0.13, y - s * 0.78], [x + s * 0.13, y - s * 0.78], [x + s * 0.17, y - s * 0.34], [x - s * 0.17, y - s * 0.34]], col); line(c, [[x - s * 0.06, y - s * 0.36], [x - s * 0.1, y]], col, s * 0.1); line(c, [[x + s * 0.06, y - s * 0.36], [x + s * 0.12, y]], col, s * 0.1); if (scarf) rect(c, x - s * 0.12, y - s * 0.8, s * 0.24, s * 0.09, scarf); };
const cloud = (c, x, y, s, a = 0.5, col = [255, 248, 232]) => { for (let i = 0; i < 9; i++) { c.fillStyle = rgb(col, a * 0.5); c.beginPath(); c.ellipse(x + (i - 4) * s * 0.26, y - Math.sin(i / 8 * Math.PI) * s * 0.16, s * 0.34, s * 0.13, 0, 0, TAU); c.fill(); } };

export default {
  'visual-hierarchy': {
    make(k, R) {
      const cols = ['#b8483a', '#3f7f86', '#d6a23c', '#6b5b95', '#7a9a50', '#c9703a', '#4b6a9b', '#b3577c'], U = [];
      for (let y = 0; y < 8; y++) for (let x = 0; x < 11; x++) U.push([x * 78 - 8 + (y % 2) * 38 + R() * 20, y * 80 + 10 + R() * 18, 41 + R() * 7, cols[R() * 8 | 0], R() * TAU]);
      const hero = U.reduce((a, u) => (Math.hypot(u[0] - 535, u[1] - 235) < Math.hypot(a[0] - 535, a[1] - 235) ? u : a));
      return (c) => {
        rect(c, 0, 0, W, H, k ? '#8b8478' : '#a79c88'); for (let i = 0; i < 700; i++) rect(c, (i % 28) * 30 + ((i / 28 | 0) % 2) * 15 - 10, (i / 28 | 0) * 25, 28, 23, `rgba(${noise(i, 1) > 0.5 ? '255,250,235' : '40,30,20'},${0.05 + 0.09 * noise(i, 3)})`);
        if (k) glow(c, hero[0], hero[1], 330, [255, 236, 190], 0.62);
        const umb = ([x, y, r, col, a], h) => { const q = k ? (h ? hex('#c22f22') : mix(hex(col), [104, 100, 96], 0.86)) : hex(col), s = h && k ? r * 1.55 : r; dot(c, x + s * 0.32, y + s * 0.38, s, 'rgba(30,22,16,.3)'); for (let i = 0; i < 8; i++) { const A = a + i * TAU / 8, B = A + TAU / 8, l = 0.72 + 0.4 * (0.5 - 0.5 * Math.cos(A + TAU / 16 + 0.7 - Math.PI)); poly(c, [[x, y], [x + Math.cos(A) * s, y + Math.sin(A) * s], [x + Math.cos((A + B) / 2) * s * 0.94, y + Math.sin((A + B) / 2) * s * 0.94], [x + Math.cos(B) * s, y + Math.sin(B) * s]], rgb(q.map((v) => Math.min(255, v * l * 1.05)))); line(c, [[x, y], [x + Math.cos(A) * s, y + Math.sin(A) * s]], 'rgba(20,12,8,.25)', 1.2); } dot(c, x, y, 3, '#2b211d'); };
        const far = (u) => !k || Math.hypot(u[0] - hero[0], u[1] - hero[1]) > 112; U.filter((u) => u !== hero && far(u)).forEach((u) => umb(u)); umb(hero, true); tooth(c, R);
      };
    },
  },

  'leading-lines': {
    make(k, R) {
      return (c) => {
        wash(c, ['#7793a4', '#d9c4a5', '#f2d6a2', '#d6a86c']); const L = [540, 262];
        if (k) for (let i = 0; i < 11; i++) { const a = -2.95 + i * 0.27, q = (r, w) => [L[0] + Math.cos(a + w) * r, L[1] - 60 + Math.sin(a + w) * r]; poly(c, [q(90, 0), q(800, 0.05), q(800, -0.045)], 'rgba(255,246,222,.26)'); } else for (let i = 0; i < 9; i++) cloud(c, noise(i, 2) * 900, 50 + noise(i, 9) * 180, 110, 0.4);
        rect(c, 0, 300, W, 90, '#5e8288'); for (let i = 0; i < 60; i++) rect(c, noise(i, 1) * 900 - 60, 304 + noise(i, 4) * 80, 20 + 50 * noise(i, 6), 1.6, 'rgba(240,235,210,.4)');
        poly(c, [[430, 312], [470, 290], [600, 286], [660, 312]], '#6a5a4a'); poly(c, [[523, 292], [529, 172], [551, 172], [557, 292]], '#f1e7d2'); for (const y of [196, 236, 274]) poly(c, [[527.6 - (y - 172) * 0.05, y], [552.4 + (y - 172) * 0.05, y], [553 + (y - 172) * 0.05, y + 13], [527 - (y - 172) * 0.05, y + 13]], '#a83c2c'); rect(c, 526, 154, 28, 19, '#ffe9a8'); poly(c, [[522, 154], [540, 138], [558, 154]], '#7a2f22'); glow(c, 540, 163, 70, [255, 226, 140], 0.7);
        if (k) { poly(c, [[0, 600], [0, 400], [430, 318], [556, 312], [800, 372], [800, 600]], '#a9934f'); poly(c, [[0, 600], [0, 430], [530, 314], [440, 600]], '#8d8a47'); poly(c, [[120, 600], [533, 314], [552, 314], [500, 600]], '#ead6a6'); for (let i = 0; i < 7; i++) line(c, [[170 + i * 50, 600], [537 + i * 2, 316]], 'rgba(130,95,45,.28)', 2); for (const [ax, ay, bx] of [[40, 600, 529], [600, 600, 556]]) { const P = Array.from({ length: 12 }, (_, i) => { const z = 1 / (1 + i * 0.75); return [lerp(bx, ax, z), lerp(314, ay, z), 120 * z]; }); for (const h of [0.45, 0.85]) line(c, P.map((p) => [p[0], p[1] - p[2] * h]), '#4d3521', 5 * h); P.forEach((p) => line(c, [[p[0], p[1]], [p[0], p[1] - p[2]]], '#4d3521', Math.max(1.5, p[2] * 0.09))); } }
        else { poly(c, [[0, 600], [0, 384], [300, 366], [800, 380], [800, 600]], '#a9934f'); poly(c, [[0, 600], [0, 520], [800, 500], [800, 600]], '#8d8a47'); poly(c, [[0, 470], [800, 440], [800, 486], [0, 520]], '#ead6a6'); for (const h of [430, 462]) line(c, [[0, h - 8], [800, h - 34]], '#4d3521', 4); for (let i = 0; i < 12; i++) line(c, [[20 + i * 70, 408 - i * 2.3], [20 + i * 70, 492 - i * 2.3]], '#4d3521', 7); }
        for (let i = 0; i < 260; i++) { const x = R() * W, y = 470 + R() * 130; if (k && x > 120 + (600 - y) * 1.44 && x < 500 + (600 - y) * 0.18) continue; if (!k && y < 530) continue; line(c, [[x, y], [x + 4, y - 10 - R() * 9]], R() < 0.5 ? '#6b7038' : '#c5ad62', 1.8); } tooth(c, R);
      };
    },
  },

  'rule-of-thirds': {
    make(k, R) {
      return (c) => {
        const hz = k ? 400 : 300, x = k ? 533 : 400, r = rng2(R);
        wash(c, ['#5f7d95', '#b7b3a6', '#efcf9b']); glow(c, k ? 200 : 400, hz - 30, 300, [255, 232, 176], 0.8); for (let i = 0; i < 7; i++) cloud(c, (i * 137 + 60) % 860, hz * (0.15 + 0.5 * noise(i, 5)), 130, 0.4); hills(c, hz - 6, 90, 0.006, 4, '#8d93a0'); hills(c, hz + 4, 60, 0.009, 9, '#77808a'); rect(c, 0, hz, W, H, '#7f9aa0');
        const g = c.createLinearGradient(0, hz, 0, H); g.addColorStop(0, '#d9c7a1'); g.addColorStop(0.35, '#7f9ba2'); g.addColorStop(1, '#2f4c59'); rect(c, 0, hz, W, H - hz, g); for (let i = 0; i < 130; i++) { const y = hz + 4 + r[i] ** 1.7 * (H - hz); rect(c, r[i + 130] * W, y, 20 + (y - hz) * 0.4, 1.6, 'rgba(255,240,208,.3)'); }
        const b = hz + 34; c.globalAlpha = 0.35; poly(c, [[x + 3, b + 8], [x + 62, b + 10], [x + 8, b + 110]], '#f3e7cc'); poly(c, [[x - 60, b + 6], [x + 58, b + 6], [x + 38, b + 22], [x - 44, b + 22]], '#3a221a'); c.globalAlpha = 1;
        poly(c, [[x - 66, b - 16], [x + 66, b - 16], [x + 44, b + 8], [x - 48, b + 8]], '#8a3527'); poly(c, [[x - 66, b - 16], [x + 66, b - 16], [x + 64, b - 11], [x - 64, b - 11]], '#e9d7ae'); line(c, [[x, b - 16], [x, b - 168]], '#4c3321', 5); poly(c, [[x + 6, b - 162], [x + 76, b - 28], [x + 6, b - 26]], '#f6ead0'); poly(c, [[x - 6, b - 146], [x - 54, b - 28], [x - 6, b - 26]], '#dbc69f'); person(c, x - 34, b - 14, 34);
        c.setLineDash([9, 8]); for (const f of [1 / 3, 2 / 3]) { line(c, [[W * f, 0], [W * f, H]], 'rgba(255,250,232,.55)', 1.6); line(c, [[0, H * f], [W, H * f]], 'rgba(255,250,232,.55)', 1.6); } c.setLineDash([]); if (k) { c.strokeStyle = '#fff6da'; c.lineWidth = 3; c.beginPath(); c.arc(W * 2 / 3, H * 2 / 3, 15, 0, TAU); c.stroke(); } tooth(c, R);
      };
    },
  },

  'layered-depth': {
    make(k, R) {
      return (c) => {
        const cot = (x, y, s, w) => { poly(c, [[x - 34 * s, y], [x - 34 * s, y - 34 * s], [x + 34 * s, y - 34 * s], [x + 34 * s, y]], w); poly(c, [[x - 42 * s, y - 32 * s], [x - 18 * s, y - 62 * s], [x + 20 * s, y - 62 * s], [x + 42 * s, y - 32 * s]], '#8a4a34'); rect(c, x - 20 * s, y - 24 * s, 11 * s, 12 * s, '#ffdc8c'); rect(c, x + 9 * s, y - 24 * s, 11 * s, 12 * s, '#ffdc8c'); rect(c, x + 15 * s, y - 74 * s, 8 * s, 16 * s, '#6d3b2a'); };
        if (!k) { wash(c, ['#9fb4ae', '#a9b59c']); hills(c, 300, 130, 0.005, 3, '#8aa07c'); hills(c, 372, 70, 0.006, 8, '#84996f'); hills(c, 430, 50, 0.005, 12, '#7f936a'); cot(430, 398, 1, '#cfc7a8'); for (const [x, s] of [[300, 1], [340, 0.9], [560, 1.1], [610, 0.95]]) { rect(c, x - 3, 372, 6, 34, '#6f7a55'); dot(c, x, 362, 27 * s, '#7b8f63'); } rect(c, 0, 500, W, 100, '#7f936a'); return tooth(c, R); }
        wash(c, ['#7fa3b4', '#cddad0', '#f4e4bb']); glow(c, 560, 210, 300, [255, 240, 200], 0.9); hills(c, 250, 190, 0.0052, 1, '#b7c6c4'); hills(c, 300, 130, 0.005, 3, '#9bb3a8'); hills(c, 372, 70, 0.006, 8, '#7c9a78');
        for (const [x, s] of [[300, 1], [340, 0.9], [560, 1.1], [610, 0.95]]) { rect(c, x - 3, 372, 6, 34, '#5a4630'); dot(c, x, 362, 27 * s, '#5d7d4c'); dot(c, x - 8, 354, 17 * s, '#7d9a5a'); } cot(430, 398, 1, '#f3e8cc'); hills(c, 448, 50, 0.005, 12, '#5d7a43');
        const g = c.createLinearGradient(0, 400, 0, 460); g.addColorStop(0, 'rgba(240,232,205,0)'); g.addColorStop(1, 'rgba(240,232,205,.0)'); hills(c, 540, 60, 0.004, 21, '#33472b');
        c.lineCap = 'round'; line(c, [[-10, 610], [40, 420], [66, 200], [110, -20]], '#221d16', 46); line(c, [[62, 240], [180, 130], [330, 80], [470, 34]], '#221d16', 15); line(c, [[78, 160], [40, 60], [0, 20]], '#221d16', 18); line(c, [[180, 130], [250, 160], [320, 158]], '#221d16', 7);
        for (let i = 0; i < 300; i++) { const t = R(), x = lerp(-20, 560, t ** 0.9), y = 96 - 0.13 * x + (R() - 0.5) * 120 * (1 - t * 0.5) - 14; c.save(); c.translate(x, y); c.rotate(R() * TAU); c.fillStyle = R() < 0.25 ? '#4b5b28' : '#26301a'; c.beginPath(); c.ellipse(0, 0, 14, 6, 0, 0, TAU); c.fill(); c.restore(); }
        for (let i = 0; i < 150; i++) { const x = R() * W, h = 40 + R() * 75; c.strokeStyle = R() < 0.3 ? '#3f5026' : '#1f2a17'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 604); c.quadraticCurveTo(x + 4, 600 - h * 0.6, x + (R() - 0.3) * 40, 600 - h); c.stroke(); } tooth(c, R);
      };
    },
  },

  'scale-cues': {
    make(k, R) {
      return (c) => {
        wash(c, ['#a9b6b4', '#dfd2b4', '#f1dfb8']); glow(c, 420, 340, 320, [255, 244, 212], 0.9); hills(c, 420, 70, 0.004, 5, '#c7bda3');
        const N = 60, arc = (s) => [...Array.from({ length: N + 1 }, (_, i) => { const a = Math.PI * i / N; return [400 - Math.cos(a) * 330 * s[0], 520 - Math.sin(a) * s[1] + 14 * noise(i * 0.4, s[2])]; })];
        const O = arc([1, 462, 3]), I = arc([0.56, 330, 8]); poly(c, [...O, ...I.reverse()], '#a67c5a'); c.save(); c.beginPath(); [...O, ...I].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.clip();
        for (let i = 0; i < 46; i++) { const y = 60 + i * 11; poly(c, [...Array.from({ length: 41 }, (_, j) => [j * 20, y + 16 * (fbm(j * 0.16, i * 0.2, 3) - 0.5)]), ...Array.from({ length: 41 }, (_, j) => [800 - j * 20, y + 7 + 16 * (fbm((40 - j) * 0.16, i * 0.2, 3) - 0.5)])], `rgba(${i % 3 ? '92,52,34' : '232,194,150'},${0.1 + 0.18 * noise(i, 6)})`); } const g = c.createLinearGradient(120, 0, 720, 0); g.addColorStop(0, 'rgba(255,226,176,.35)'); g.addColorStop(0.5, 'rgba(60,30,20,.05)'); g.addColorStop(1, 'rgba(45,24,22,.5)'); rect(c, 0, 0, W, H, g); c.restore();
        hills(c, 520, 24, 0.008, 11, '#b8976a'); hills(c, 560, 30, 0.01, 15, '#94744d');
        if (k) { for (const [x, y, s] of [[388, 521, 19], [402, 522, 17], [421, 520, 18]]) { line(c, [[x, y], [x + 24, y + 3]], 'rgba(60,35,20,.4)', 2.4); person(c, x, y, s, '#3a241c', x === 388 ? '#b5402c' : null); } for (const [x, y] of [[352, 520], [366, 521]]) { c.fillStyle = '#4a3022'; c.beginPath(); c.ellipse(x, y - 8, 6, 3.4, 0, 0, TAU); c.fill(); line(c, [[x - 4, y - 7], [x - 4, y]], '#4a3022', 1.4); line(c, [[x + 4, y - 7], [x + 4, y]], '#4a3022', 1.4); line(c, [[x + 5, y - 9], [x + 9, y - 15]], '#4a3022', 1.8); } for (let i = 0; i < 16; i++) { const x = 440 + noise(i, 2) * 170, y = 215 + noise(i, 8) * 110; line(c, [[x - 4, y - 2], [x, y], [x + 4, y - 2]], '#4a3a34', 1.3); } for (const [x, y] of [[250, 512], [262, 514], [560, 515]]) { line(c, [[x, y], [x, y - 7]], '#4c3a22', 1.6); dot(c, x, y - 10, 5, '#5c6d3a'); } }
        tooth(c, R);
      };
    },
  },

  'negative-space': {
    make(k, R) {
      return (c) => {
        const pine = (x, y, s, col) => { for (let i = 0; i < 5; i++) poly(c, [[x, y - s * (1 - i * 0.13)], [x - s * (0.1 + i * 0.055), y - s * (0.74 - i * 0.16)], [x + s * (0.1 + i * 0.055), y - s * (0.74 - i * 0.16)]], col); rect(c, x - s * 0.02, y - s * 0.12, s * 0.04, s * 0.12, '#4a372b'); };
        wash(c, ['#e6e5df', '#f3efe4', '#f6f2e8']);
        if (!k) { hills(c, 250, 150, 0.006, 2, '#b9c3c6'); hills(c, 330, 90, 0.008, 6, '#9fb0b2'); for (let i = 0; i < 9; i++) cloud(c, noise(i, 3) * 850, 40 + noise(i, 7) * 110, 90, 0.7, [205, 210, 212]); rect(c, 0, 400, W, 200, '#eeeae0'); for (let i = 0; i < 46; i++) { const y = 360 + noise(i, 1) * 200; pine((i * 97) % 840 - 10, y, 50 + noise(i, 4) * 80, i % 3 ? '#5b6f66' : '#7a5b45'); } for (let i = 0; i < 24; i++) line(c, [[i * 36, 520], [i * 36, 470]], '#7b5f47', 5); line(c, [[0, 484], [800, 484]], '#7b5f47', 4); for (let i = 0; i < 15; i++) { const x = noise(i, 11) * 800, y = 60 + noise(i, 12) * 180; line(c, [[x - 11, y - 5], [x, y], [x + 11, y - 5]], '#4d4d50', 2.4); } poly(c, [[80, 470], [80, 400], [190, 400], [190, 470]], '#a8794f'); poly(c, [[66, 404], [135, 350], [204, 404]], '#7c4030'); }
        else { const g = c.createLinearGradient(0, 380, 0, 600); g.addColorStop(0, 'rgba(208,210,206,0)'); g.addColorStop(1, 'rgba(208,210,206,.8)'); rect(c, 0, 380, W, 220, g); }
        const x = 592, y = 470; poly(c, [[x, y], [x + 24, y - 4], [x + 190, y + 40], [x + 130, y + 46]], 'rgba(120,132,140,.22)'); line(c, [[x, y], [x + 3, y - 46], [x - 4, y - 96]], '#33261f', 8); const br = (X, Y, a, l, d) => { const e = [X + Math.cos(a) * l, Y + Math.sin(a) * l]; line(c, [[X, Y], e], '#33261f', d * 0.95); if (d > 0.8) for (const q of [-0.45, 0.38]) br(e[0], e[1], a + q + 0.16 * Math.sin(X * 3), l * 0.78, d - 1); }; br(x - 4, y - 96, -1.9, 36, 5.5); br(x - 2, y - 80, -1.0, 34, 5);
        person(c, 520, 474, 42, '#a8322a'); line(c, [[526, 474], [566, 482]], 'rgba(120,132,140,.4)', 5); if (k) for (let i = 0; i < 26; i++) dot(c, 508 - i * 13, 480 + i * 3.1 + (i % 2) * 5, 2 + i * 0.05, 'rgba(130,140,146,.5)'); tooth(c, R, 900, 0.03);
      };
    },
  },

  'frame-within-a-frame': {
    make(k, R) {
      return (c) => {
        wash(c, ['#6f98ad', '#c5d3c9', '#f3dfb4', '#e0b778']); glow(c, 400, 260, 330, [255, 242, 205], 0.8); for (let i = 0; i < 6; i++) cloud(c, (i * 171) % 820, 70 + noise(i, 2) * 90, 120, 0.45);
        for (let i = 0; i < 16; i++) { const x = i * 54 - 14, h = 60 + noise(i, 4) * 60; rect(c, x, 400 - h, 56, h + 10, ['#d9b991', '#cfa67c', '#e4cba4'][i % 3]); poly(c, [[x - 3, 400 - h], [x + 28, 384 - h], [x + 59, 400 - h]], '#a85d40'); for (let j = 0; j < 4; j++) rect(c, x + 9 + (j % 2) * 24, 416 - h + (j / 2 | 0) * 24, 8, 12, '#6b5044'); }
        rect(c, 316, 300, 168, 110, '#eadcbe'); for (let i = 0; i < 7; i++) { rect(c, 326 + i * 23, 316, 10, 84, '#f8efd9'); rect(c, 336 + i * 23, 316, 4, 84, '#c2ab84'); } rect(c, 308, 294, 184, 12, '#f5ead0'); rect(c, 344, 256, 112, 40, '#eadcbe'); for (let i = 0; i < 6; i++) rect(c, 353 + i * 17, 264, 8, 26, '#8a745c'); c.fillStyle = '#4f8583'; c.beginPath(); c.ellipse(400, 258, 58, 74, 0, Math.PI, TAU); c.fill(); for (let i = -3; i < 4; i++) { c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2; c.beginPath(); c.ellipse(400, 258, Math.abs(i) * 18, 74, 0, i < 0 ? Math.PI : -Math.PI / 2, i < 0 ? -Math.PI / 2 : 0); c.stroke(); } rect(c, 392, 162, 16, 26, '#f5ead0'); line(c, [[400, 162], [400, 136]], '#b98a35', 4);
        rect(c, 0, 408, W, 192, '#dcc090'); for (let i = -9; i < 10; i++) line(c, [[400 + i * 22, 408], [400 + i * 130, 600]], 'rgba(120,80,40,.28)', 1.6); for (let i = 0; i < 7; i++) { const y = 408 + 192 * (i / 7) ** 1.8; line(c, [[0, y], [800, y]], 'rgba(120,80,40,.28)', 1.4); } person(c, 372, 462, 52, '#5a3426'); person(c, 440, 440, 36, '#6b4a3a');
        if (!k) return tooth(c, R);
        const P = (g) => { g.moveTo(178, 610); g.lineTo(178, 262); for (let i = 0; i <= 30; i++) { const a = Math.PI - i / 30 * Math.PI; g.lineTo(400 + Math.cos(a) * 222, 262 - Math.sin(a) * 196); } g.lineTo(622, 610); };
        c.beginPath(); c.rect(-5, -5, 810, 610); P(c); c.fillStyle = '#33231b'; c.fill('evenodd');
        c.save(); c.beginPath(); c.rect(0, 0, W, H); P(c); c.clip('evenodd'); for (let i = 0; i < 240; i++) { const y = (i / 14 | 0) * 38, x = (i % 14) * 64 - ((i / 14 | 0) % 2) * 32; rect(c, x + 2, y + 2, 60, 34, `rgba(${120 + 60 * noise(i, 1)},84,56,${0.12 + 0.14 * noise(i, 5)})`); } c.restore();
        for (let i = 0; i < 15; i++) { const a = Math.PI + (i + 0.04) / 15 * Math.PI, b = Math.PI + (i + 0.96) / 15 * Math.PI, q = (t, r) => [400 + Math.cos(t) * 222 * r, 262 + Math.sin(t) * 196 * r]; poly(c, [q(a, 1), q(b, 1), q(b, 1.19), q(a, 1.19)], rgb(mix([88, 60, 42], [150, 104, 68], noise(i, 3)))); } for (const x of [136, 622]) for (let i = 0; i < 9; i++) rect(c, x, 264 + i * 38, 42, 35, rgb(mix([84, 57, 40], [128, 88, 58], noise(i, x)))); rect(c, 170, 264, 9, 340, '#d9a869'); poly(c, [[178, 600], [622, 600], [700, 600], [622, 560], [178, 560], [100, 600]], 'rgba(40,24,16,.5)');
        line(c, [[250, -5], [250, 118]], '#1c130f', 3); poly(c, [[232, 120], [268, 120], [262, 164], [238, 164]], '#ffcf7a', '#1c130f', 4); glow(c, 250, 142, 80, [255, 200, 110], 0.6); tooth(c, R);
      };
    },
  },

  'notan-value-design': {
    raw: true,
    pre: `${VALLEY}
vec4 scene(vec2 uv){vec3 c=min(valley(uv),3.);return vec4(toSrgb(aces(c)),1);}`,
    glsl: `
vec3 render(vec2 uv){vec3 c=buf(uv).rgb;if(!ON)return c;vec3 m=vec3(0);float best=1e9; // edge-keeping smoothing, then three flat values
 for(int q=0;q<8;q++){vec3 s=vec3(0);float s2=0.;for(int i=1;i<5;i++)for(int j=-2;j<3;j++){float a=float(q)*.7854+float(j)*.19,r=float(i)*.0052;vec3 k=buf(uv+r*vec2(cos(a),sin(a))).rgb;s+=k;s2+=lum(k)*lum(k);}s/=20.;float v=s2/20.-lum(s)*lum(s);if(v<best){best=v;m=s;}}
 float l=lum(m);vec3 k=l<.27?vec3(.09,.08,.085):l<.6?vec3(.56,.52,.46):vec3(.95,.91,.82);return k*(.97+.05*fbm(uv*120.,3));}`,
  },

  'environmental-storytelling': {
    make(k, R) {
      return (c) => {
        wash(c, ['#7b6a55', '#8f7b61']); if (k) glow(c, 560, 250, 420, [255, 206, 128], 0.62); for (let i = 0; i < 21; i++) rect(c, i * 40, 0, 2, 420, 'rgba(50,34,20,.13)');
        rect(c, 70, 50, 210, 230, '#4a3525'); rect(c, 84, 64, 182, 202, k ? '#26344a' : '#a9c0c4'); if (k) { for (let i = 0; i < 46; i++) { const x = 86 + noise(i, 1) * 176, y = 66 + noise(i, 2) * 180; line(c, [[x, y], [x - 3, y + 14]], 'rgba(200,220,235,.42)', 1.4); } dot(c, 226, 104, 15, 'rgba(236,232,208,.55)'); } line(c, [[175, 64], [175, 266]], '#4a3525', 8); line(c, [[84, 160], [266, 160]], '#4a3525', 8); rect(c, 60, 278, 230, 13, '#5f452f');
        rect(c, 0, 512, W, 88, '#3f2b1d'); rect(c, 60, 400, 690, 26, '#8a5a35'); rect(c, 60, 400, 690, 5, '#b17d4c'); rect(c, 84, 426, 26, 130, '#6b4426'); rect(c, 700, 426, 26, 130, '#6b4426'); rect(c, 520, 426, 180, 62, '#7a4e2c'); rect(c, 536, 438, 148, 38, '#87572f'); dot(c, 610, 457, 6, '#d2a24c');
        line(c, [[640, 398], [640, 300], [585, 232]], '#4c3a2a', 7); rect(c, 612, 390, 56, 10, '#4c3a2a'); poly(c, [[540, 262], [566, 204], [606, 204], [628, 250]], '#2f6260'); if (k) { poly(c, [[540, 262], [628, 250], [700, 400], [430, 400]], 'rgba(255,222,140,.26)'); glow(c, 584, 258, 60, [255, 232, 170], 0.9); }
        if (!k) return tooth(c, R);
        rect(c, 330, 52, 190, 138, '#d9c08c'); rect(c, 330, 52, 190, 138, 'rgba(120,80,30,.12)'); poly(c, [[352, 150], [384, 92], [430, 108], [468, 76], [500, 120], [470, 168], [404, 172]], '#a9b184', '#6e7a55', 2); line(c, [[372, 132], [408, 118], [440, 142], [484, 104]], '#b5402c', 2.5); for (const [x, y] of [[372, 132], [408, 118], [440, 142], [484, 104]]) dot(c, x, y, 5, '#b5402c'); for (const [x, y, a, col] of [[545, 76, 0.08, '#efe4c8'], [548, 138, -0.1, '#e8d6a8'], [300, 92, -0.09, '#efe4c8']]) { c.save(); c.translate(x, y); c.rotate(a); rect(c, -4, 0, 54, 46, col); rect(c, 3, 7, 38, 24, '#8d9a95'); c.restore(); } line(c, [[484, 104], [566, 96]], '#b5402c', 1.6);
        let y = 400; for (const [w, h, col] of [[116, 20, '#7a2e25'], [102, 17, '#2f5a5c'], [110, 23, '#a67c33'], [88, 15, '#4a4470']]) { y -= h; rect(c, 96 + (116 - w) * 0.6, y, w, h, col); rect(c, 108 + (116 - w) * 0.6, y, 4, h, '#d9b565'); } dot(c, 152, y - 24, 26, '#5a8c90'); poly(c, [[136, y - 34], [152, y - 44], [160, y - 26], [146, y - 14]], '#b9a35c'); c.strokeStyle = '#c39a45'; c.lineWidth = 4; c.beginPath(); c.arc(152, y - 24, 31, -1.2, 1.9); c.stroke();
        poly(c, [[372, 400], [398, 386], [560, 386], [534, 400]], '#f4ead0'); for (let i = 0; i < 3; i++) line(c, [[402 - i * 7, 390 + i * 3.4], [520 - i * 26, 390 + i * 3.4]], '#6b5236', 1.2); line(c, [[520, 396], [578, 352]], '#efe6d2', 6); line(c, [[508, 404], [524, 392]], '#2b211d', 3); poly(c, [[474, 380], [480, 360], [504, 360], [510, 380]], '#1e2a3a'); rect(c, 484, 352, 16, 9, '#39495c');
        rect(c, 266, 356, 46, 44, '#e6dcc4'); c.strokeStyle = '#e6dcc4'; c.lineWidth = 6; c.beginPath(); c.arc(316, 376, 12, -1.4, 1.4); c.stroke(); rect(c, 266, 366, 46, 6, '#a8432f'); for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,250,235,.32)'; c.lineWidth = 5; c.beginPath(); c.moveTo(278 + i * 11, 350); c.bezierCurveTo(268 + i * 11, 325, 294 + i * 11, 312, 280 + i * 13, 286); c.stroke(); }
        c.strokeStyle = '#2b211d'; c.lineWidth = 3; for (const x of [676, 704]) { c.beginPath(); c.arc(x, 390, 10, 0, TAU); c.stroke(); } line(c, [[686, 390], [694, 390]], '#2b211d', 3);
        c.save(); c.translate(330, 556); c.rotate(-1.42); rect(c, -6, -10, 12, 130, '#6b4426'); rect(c, -56, -10, 12, 130, '#6b4426'); rect(c, -58, 54, 66, 12, '#8a5a35'); for (const q of [6, 26]) rect(c, -56, q - 12, 60, 9, '#7a4e2c'); c.restore(); for (const [x, yy, r] of [[196, 566, 13], [228, 578, 10], [470, 574, 14], [500, 560, 9]]) { poly(c, Array.from({ length: 9 }, (_, i) => [x + Math.cos(i * 0.7) * r * (0.75 + 0.4 * noise(i, x)), yy + Math.sin(i * 0.7) * r * (0.75 + 0.4 * noise(i, x + 3))]), '#e9dcbd', '#b79f74', 1.4); }
        const g = c.createRadialGradient(560, 330, 180, 480, 330, 620); g.addColorStop(0, 'rgba(20,10,5,0)'); g.addColorStop(1, 'rgba(20,10,8,.68)'); rect(c, 0, 0, W, H, g); tooth(c, R);
      };
    },
  },
};
function rng2(R) { return Array.from({ length: 260 }, () => R()); }
