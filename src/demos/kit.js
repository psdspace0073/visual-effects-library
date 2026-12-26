// Drawing kit shared by the 2D plates. All plates draw in an 800 x 600 space.
export const W = 800, H = 600, TAU = Math.PI * 2;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const ease = (t) => 1 - (1 - clamp(t)) ** 3;

/** Seeded random generator (mulberry32) from any string. */
export function rng(seed) {
  let a = [...seed].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
/** Sample a palette of hex colours at t in 0..1. */
export function ramp(stops, t) {
  const s = stops.map((c) => (typeof c === 'string' ? hex(c) : c)), x = clamp(t) * (s.length - 1), i = Math.min(x | 0, s.length - 2);
  return mix(s[i], s[i + 1], x - i);
}

const hash = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function noise(x, y) {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * f * (f * (f * 6 - 15) + 10), v = g * g * g * (g * (g * 6 - 15) + 10);
  return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}
export function fbm(x, y, n = 5) {
  let s = 0, a = 0.5;
  for (let i = 0; i < n; i++) { s += a * noise(x, y); [x, y] = [1.6 * x - 1.2 * y + 3.1, 1.2 * x + 1.6 * y + 7.7]; a *= 0.5; }
  return s;
}

export function wash(c, stops, x0 = 0, y0 = 0, x1 = 0, y1 = H) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach((s, i) => g.addColorStop(i / (stops.length - 1), s));
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
}
export function glow(c, x, y, r, col, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgb(col, a));
  g.addColorStop(1, rgb(col, 0));
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function poly(c, pts, fill, stroke, width = 1, close = true) {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  if (close) c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}
export const line = (c, pts, stroke, width) => poly(c, pts, null, stroke, width, false);
export function dot(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, Math.max(r, 0), 0, TAU); c.fillStyle = fill; c.fill(); }
export function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
/** Faint paper tooth over a finished drawing. */
export function tooth(c, R, n = 1400, a = 0.05) {
  for (let i = 0; i < n; i++) { c.fillStyle = R() < 0.5 ? `rgba(60,35,10,${a})` : `rgba(255,250,235,${a})`; c.fillRect(R() * W, R() * H, 1 + R() * 2, 1 + R() * 2); }
}
/** Paint a per-cell function onto the whole plate through a small bitmap. */
export function raster(c, w, h, fn, smoothing = true) {
  const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = cv.getContext('2d'), im = x.createImageData(w, h);
  for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++, o += 4) { const p = fn(i, j); im.data[o] = p[0]; im.data[o + 1] = p[1]; im.data[o + 2] = p[2]; im.data[o + 3] = p[3] ?? 255; }
  x.putImageData(im, 0, 0);
  c.imageSmoothingEnabled = smoothing;
  c.imageSmoothingQuality = 'high';
  c.drawImage(cv, 0, 0, W, H);
  c.imageSmoothingEnabled = true;
}

// --- tiny 3D helper: orbit camera, painter's algorithm
export function camera({ yaw = 0.6, pitch = 0.45, dist = 6, f = 900, cx = W / 2, cy = H / 2, at = [0, 0, 0] }) {
  const [sy, cyw, sp, cp] = [Math.sin(yaw), Math.cos(yaw), Math.sin(pitch), Math.cos(pitch)];
  return (p) => {
    const x = p[0] - at[0], y = p[1] - at[1], z = p[2] - at[2];
    const X = x * cyw - z * sy, Z = x * sy + z * cyw, Y = y * cp - Z * sp, D = Z * cp + y * sp, s = f / (dist - D);
    return [cx + X * s, cy - Y * s, dist - D, s];
  };
}
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const unit = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
/** Draw shaded polygons far-to-near. faces: [{pts:[[x,y,z]..], col:[r,g,b], n?}] */
export function solids(c, cam, faces, { light = [-0.5, 0.8, 0.45], ambient = 0.42, edge = null, spec = 0 } = {}) {
  const L = unit(light);
  faces.map((f) => {
    const s = f.pts.map(cam), n = f.n ?? unit(cross(sub(f.pts[1], f.pts[0]), sub(f.pts[2], f.pts[0])));
    return { s, n, col: f.col, z: s.reduce((a, p) => a + p[2], 0) / s.length, two: f.two, a: f.a };
  }).sort((a, b) => b.z - a.z).forEach(({ s, n, col, two, a = 1 }) => {
    let d = dot3(n, L);
    if (two) d = Math.abs(d);
    const l = ambient + (1 - ambient) * Math.max(d, 0), hi = spec * Math.max(d, 0) ** 24 * 255;
    const fill = rgb([col[0] * l + hi, col[1] * l + hi, col[2] * (l * 0.92 + 0.08) + hi].map((v) => Math.min(v, 255)), a);
    poly(c, s, fill, edge ?? fill, edge ? 1 : 0.8);
  });
}

// --- trees: a skeleton is [{x,y,parent}], shared by several botanical plates
/** Space colonization (Runions, Lane & Prusinkiewicz 2007), 2D. */
export function colonize(R, { root = [400, 560], trunk = 90, inside, n = 900, box = [120, 40, 560, 380], step = 7, reach = 90, kill = 16, iters = 260, up = 0, nodes }) {
  const pts = [];
  while (pts.length < n) { const p = [box[0] + R() * box[2], box[1] + R() * box[3]]; if (inside(p[0], p[1])) pts.push(p); }
  if (!nodes) {
    nodes = [{ x: root[0], y: root[1], parent: -1 }];
    for (let d = step; d < trunk; d += step) nodes.push({ x: root[0] + Math.sin(d * 0.03) * 5, y: root[1] - d, parent: nodes.length - 1 });
  }
  let live = pts;
  for (let it = 0; it < iters && live.length; it++) {
    const pull = new Map(), next = [];
    for (const p of live) {
      let best = -1, bd = reach * reach;
      for (let i = 0; i < nodes.length; i++) { const d = (nodes[i].x - p[0]) ** 2 + (nodes[i].y - p[1]) ** 2; if (d < bd) { bd = d; best = i; } }
      if (best >= 0) { const q = pull.get(best) ?? [0, 0], d = Math.sqrt(bd) || 1; q[0] += (p[0] - nodes[best].x) / d; q[1] += (p[1] - nodes[best].y) / d; pull.set(best, q); }
    }
    if (!pull.size) break;
    const fresh = [];
    for (const [i, q] of pull) {
      const a = Math.atan2(q[1] - up, q[0]) + (R() - 0.5) * 0.3, m = { x: nodes[i].x + Math.cos(a) * step, y: nodes[i].y + Math.sin(a) * step, parent: i };
      // two attractors on opposite sides can pull a node to the same spot forever
      if (nodes.some((o) => (o.x - m.x) ** 2 + (o.y - m.y) ** 2 < step * step * 0.2)) continue;
      fresh.push(m); nodes.push(m);
    }
    for (const p of live) if (!fresh.some((m) => (m.x - p[0]) ** 2 + (m.y - p[1]) ** 2 < kill * kill)) next.push(p);
    if (!fresh.length) break;
    live = next;
  }
  return nodes;
}
/** Pipe-model radii: area is conserved at each fork (exponent 2). Also marks tips. */
export function pipe(nodes, tip = 0.8, e = 2) {
  const a = new Float64Array(nodes.length);
  for (let i = nodes.length - 1; i >= 0; i--) { nodes[i].tip = !a[i]; if (!a[i]) a[i] = tip ** e; if (nodes[i].parent >= 0) a[nodes[i].parent] += a[i]; }
  nodes.forEach((n, i) => (n.r = a[i] ** (1 / e)));
  return nodes;
}
export function limbs(c, nodes, colour, upto = nodes.length, width = (n) => n.r * 2) {
  c.strokeStyle = colour;
  for (let i = 1; i < upto; i++) { const n = nodes[i], p = nodes[n.parent]; c.lineWidth = width(n); c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(n.x, n.y); c.stroke(); }
}
/** The deliberately naive tree: every fork identical. */
export function naiveTree(x, y, len, ang, depth, spread = 0.5, out = [], parent = -1) {
  if (parent < 0) { out.push({ x, y, parent: -1 }); parent = 0; }
  const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
  out.push({ x: nx, y: ny, parent, depth });
  const me = out.length - 1;
  if (depth > 0) { naiveTree(nx, ny, len * 0.74, ang - spread, depth - 1, spread, out, me); naiveTree(nx, ny, len * 0.74, ang + spread, depth - 1, spread, out, me); }
  return out;
}
