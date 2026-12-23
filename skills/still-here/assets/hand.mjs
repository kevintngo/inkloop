// Inkloop · still-here. See references/drawing.md for coordinates and controls.
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) =>
  function __init() {
    if (err) throw err[0];
    try {
      return (fn && (res = (0, fn[__getOwnPropNames(fn)[0]])((fn = 0))), res);
    } catch (e) {
      throw ((err = [e]), e);
    }
  };
var __export = (target, all) => {
  for (var name in all) __defProp(target, name, { get: all[name], enumerable: true });
};

// still-here/engine/rng.js
function h32(a, b) {
  let h = Math.imul(a ^ 2654435761, 2246822507) ^ Math.imul((b | 0) + 2135587861, 3266489909);
  h ^= h >>> 15;
  h = Math.imul(h, 739982445);
  h ^= h >>> 12;
  h = Math.imul(h, 695872825);
  h ^= h >>> 15;
  return h >>> 0;
}
function hash(...xs) {
  let h = 2166136261;
  for (let i = 0; i < xs.length; i++) h = h32(h, xs[i] | 0);
  return h >>> 0;
}
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h32(h, s.length);
}
function rand2(a, b) {
  return h32(a, b) / 4294967296;
}
function rng(seed = 1) {
  let a = (typeof seed === 'string' ? hashStr(seed) : seed | 0) >>> 0;
  if (a === 0) a = 2654435769;
  const r = function () {
    a = (a + 1831565813) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.gauss = () => {
    let u = 0;
    for (let i = 0; i < 6; i++) u += r();
    return (u - 3) * 1.4142135623730951;
  };
  r.range = (lo, hi) => lo + (hi - lo) * r();
  r.pick = (arr) => arr[Math.floor(r() * arr.length) % arr.length];
  r.int = (n) => Math.floor(r() * n);
  r.sign = () => (r() < 0.5 ? -1 : 1);
  return r;
}
function noise1(x, seed = 0) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * f * (f * (f * 6 - 15) + 10);
  const s = seed | 0;
  const a = h32(i, s) / 2147483648 - 1;
  const b = h32(i + 1, s) / 2147483648 - 1;
  return a + (b - a) * u;
}
function noise2(x, y, seed = 0) {
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const fx = x - ix,
    fy = y - iy;
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const s = seed | 0;
  const k = (i, j) => h32(h32(i, s), j) / 2147483648 - 1;
  const a = k(ix, iy),
    b = k(ix + 1, iy),
    c = k(ix, iy + 1),
    d = k(ix + 1, iy + 1);
  const top = a + (b - a) * ux,
    bot = c + (d - c) * ux;
  return top + (bot - top) * uy;
}
var init_rng = __esm({
  'still-here/engine/rng.js'() {},
});

// still-here/engine/marks.js
function flatten(...xs) {
  const out = [];
  const walk = (x) => {
    if (!x) return;
    if (Array.isArray(x)) {
      for (let i = 0; i < x.length; i++) walk(x[i]);
      return;
    }
    out.push(x);
  };
  walk(xs);
  return out;
}
function seedOf(m, idx) {
  if (m.seed) return m.seed | 0;
  if (m.key) return hashStr(String(m.key)) | 0;
  if (m._i !== void 0) return hash(m._i, 29) | 0;
  if (idx !== void 0) return hash(idx, 29) | 0;
  return hash(m.pts ? m.pts.length : 0, m.tool === 'wax' ? 1 : 2, 97) | 0;
}
function norm(m, idx) {
  const tool = m.tool === 'wax' ? 'wax' : 'bp';
  let color = m.color;
  if (color === void 0 || color === null) color = tool === 'bp' ? 'blue' : 'black';
  const rv = m.reveal;
  let ra = 0,
    rb = 1;
  if (Array.isArray(rv)) {
    ra = rv[0] ?? 0;
    rb = rv[1] ?? 1;
  } else if (typeof rv === 'number') {
    rb = rv;
  }
  if (ra < 0) ra = 0;
  if (rb > 1) rb = 1;
  return {
    tool,
    color,
    pts: m.pts,
    w: m.w ?? (tool === 'bp' ? 3 : 26),
    p: Math.min(1, Math.max(0.15, m.p ?? 0.6)),
    ra,
    rb,
    alpha: m.alpha ?? 1,
    boil: m.boil ?? 1,
    closed: !!m.closed,
    seed: seedOf(m, idx),
    seedB: m.seedB ? m.seedB | 0 : 0,
    mix: m.mix || 0,
    key: m.key || '',
    z: m.z ?? (tool === 'wax' ? -10 : 0),
    hand: m.hand ?? 1,
    hud: !!m.hud,
    // screen-space mark: ignores the camera (captions)
  };
}
function mapMarks(marks, fn) {
  if (Array.isArray(marks)) return flatten(marks).map(fn);
  return marks ? fn(marks) : marks;
}
function centroid(pts) {
  let x = 0,
    y = 0;
  for (const p of pts) {
    x += p[0];
    y += p[1];
  }
  return [x / pts.length, y / pts.length];
}
function bounds(marks) {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const m of flatten(marks))
    for (const p of m.pts) {
      if (p[0] < x0) x0 = p[0];
      if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1];
      if (p[1] > y1) y1 = p[1];
    }
  return x0 === Infinity ? null : { x0, y0, x1, y1 };
}
var init_marks = __esm({
  'still-here/engine/marks.js'() {
    init_rng();
  },
});

// still-here/engine/font.js
function mulberry32(a) {
  a >>>= 0;
  return function () {
    a = (a + 1831565813) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function hash2(...nums) {
  let h = 2166136261;
  for (const n of nums) {
    h ^= (Math.floor(n) | 0) + 2654435769;
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h ^= h >>> 13;
    h = Math.imul(h, 3266489909);
    h ^= h >>> 16;
  }
  return h >>> 0;
}
function noise12(x, seed) {
  const i = Math.floor(x),
    f = x - i;
  const a = mulberry32(hash2(seed, i))() * 2 - 1;
  const b = mulberry32(hash2(seed, i + 1))() * 2 - 1;
  const s = f * f * (3 - 2 * f);
  return a + (b - a) * s;
}
function arc(cx, cy, rx, ry, a0, a1, step = 40, taper = 0) {
  const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / step) + 1);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const a = (a0 + (a1 - a0) * t) * DEG;
    const k = 1 - taper * t;
    pts.push([cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]);
  }
  return pts;
}
function dotFlick(cx, cy, v) {
  const a = (v.fl * 50 - 12) * DEG,
    c = Math.cos(a),
    s = Math.sin(a);
  const L = 0.95;
  return [
    [cx - c * L, cy - s * L],
    [cx + 0.06 * -s, cy + 0.06 * c],
    [cx + c * L, cy + s * L],
  ];
}
function dotLoop(cx, cy, v) {
  const a0 = v.fl * Math.PI;
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = a0 + i * 72 * DEG,
      rr = 0.62 * (1 - i * 0.07);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9]);
  }
  return pts;
}
function bowl(v, x0 = 0) {
  return arc(3.95 + x0, 5, 3.5, 4.95, 52, 360 + 4 + v.gapA, 40, 0);
}
function bowlCW(y0) {
  return [
    [1.15, y0],
    [1.9, 9.2],
    [3.4, 10.1],
    [5.4, 9.8],
    [6.85, 8.1],
    [7.45, 5.4],
    [6.75, 2.3],
    [5, 0.4],
    [3, 0.05],
    [1.5, 0.9],
    [0.95, 1.9],
  ];
}
function arch(x0, w, top = 9.95) {
  return [
    [x0 + 0.2, 6.2],
    [x0 + 0.95, 8.55],
    [x0 + 2.35, 9.85],
    [x0 + w * 0.5, top],
    [x0 + w * 0.8, 9.2],
    [x0 + w - 0.35, 7.3],
    [x0 + w - 0.05, 4.6],
  ];
}
function distance(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}
function crDense(P, steps = 10) {
  const n = P.length;
  if (n === 1) return [P[0].slice(0, 2)];
  if (n === 2) return [P[0].slice(0, 2), P[1].slice(0, 2)];
  const first = [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]];
  const last = [2 * P[n - 1][0] - P[n - 2][0], 2 * P[n - 1][1] - P[n - 2][1]];
  const E13 = [first, ...P, last];
  const out = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = E13[i],
      p1 = E13[i + 1],
      p2 = E13[i + 2],
      p3 = E13[i + 3];
    const t0 = 0;
    const t1 = t0 + Math.max(Math.sqrt(distance(p0, p1)), 1e-3);
    const t2 = t1 + Math.max(Math.sqrt(distance(p1, p2)), 1e-3);
    const t3 = t2 + Math.max(Math.sqrt(distance(p2, p3)), 1e-3);
    for (let j = 0; j < steps; j++) {
      const t = t1 + ((t2 - t1) * j) / steps;
      const pt = [0, 0];
      for (let d = 0; d < 2; d++) {
        const a1 = ((t1 - t) / (t1 - t0)) * p0[d] + ((t - t0) / (t1 - t0)) * p1[d];
        const a2 = ((t2 - t) / (t2 - t1)) * p1[d] + ((t - t1) / (t2 - t1)) * p2[d];
        const a3 = ((t3 - t) / (t3 - t2)) * p2[d] + ((t - t2) / (t3 - t2)) * p3[d];
        const b1 = ((t2 - t) / (t2 - t0)) * a1 + ((t - t0) / (t2 - t0)) * a2;
        const b2 = ((t3 - t) / (t3 - t1)) * a2 + ((t - t1) / (t3 - t1)) * a3;
        pt[d] = ((t2 - t) / (t2 - t1)) * b1 + ((t - t1) / (t2 - t1)) * b2;
      }
      out.push(pt);
    }
  }
  out.push(P[n - 1].slice(0, 2));
  return out;
}
function resample(pts, sp) {
  if (pts.length < 2) return pts.map((p) => p.slice());
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + distance(pts[i - 1], pts[i]));
  const L = cum[cum.length - 1];
  if (L < 1e-6) return [pts[0].slice(), pts[pts.length - 1].slice()];
  const m = Math.max(1, Math.round(L / sp));
  const out = [];
  let k = 0;
  for (let j = 0; j <= m; j++) {
    const s = (L * j) / m;
    while (k < cum.length - 2 && cum[k + 1] < s) k++;
    const seg2 = cum[k + 1] - cum[k];
    const f = seg2 > 1e-9 ? (s - cum[k]) / seg2 : 0;
    out.push([
      pts[k][0] + (pts[k + 1][0] - pts[k][0]) * f,
      pts[k][1] + (pts[k + 1][1] - pts[k][1]) * f,
    ]);
  }
  return out;
}
function sampleStroke(ctrl, sp) {
  let clen = 0;
  for (let i = 1; i < ctrl.length; i++) clen += distance(ctrl[i - 1], ctrl[i]);
  if (clen < sp * 2.2) return ctrl.map((p) => [p[0], p[1]]);
  const sections = [];
  let cur = [];
  for (let i = 0; i < ctrl.length; i++) {
    cur.push(ctrl[i]);
    if (ctrl[i][2] === C && i > 0 && i < ctrl.length - 1) {
      sections.push(cur);
      cur = [ctrl[i]];
    }
  }
  sections.push(cur);
  let out = [];
  for (const sec of sections) {
    const dense = crDense(sec);
    const rs2 = resample(dense, sp);
    out = out.length ? out.concat(rs2.slice(1)) : rs2;
  }
  if (out.length > 3 && clen >= sp * 4) {
    const tidy = [out[0]];
    for (let i = 1; i < out.length; i++) {
      const last = i === out.length - 1;
      if (distance(out[i], tidy[tidy.length - 1]) < sp * 0.55) {
        if (last) tidy[tidy.length - 1] = out[i];
        continue;
      }
      tidy.push(out[i]);
    }
    return tidy.length >= 2 ? tidy : out;
  }
  return out;
}
function pairKern(a, b) {
  let k = 0;
  if ('vwy'.includes(a)) k -= 0.7;
  if (a === 'r' || a === 'f') k -= 0.4;
  if (a === 'o') k -= 0.2;
  if (a === 't') k -= 0.2;
  if ('rvwyxz'.includes(a) && 'aceogdqs'.includes(b)) k -= 0.3;
  if (a === 'c' && 'khlbdtijnmpuqg'.includes(b)) k += 0.65;
  if (a === 'c' && 'aeos'.includes(b)) k += 0.25;
  if (a === 'e' && 'khlbdt'.includes(b)) k += 0.2;
  if ('vwxyz'.includes(a) && 'vwxyz'.includes(b)) k += 0.85;
  if ('uvwxz'.includes(b) && 'auvwxzhnm'.includes(a)) k += 0.15;
  if (a === 'l' && b === 'l') k += 0.55;
  if ('ilt'.includes(a) && 'ilt'.includes(b)) k += 0.2;
  if (a === 'i' && b === 'o') k += 0.15;
  if (a === 'a' && 'gdq'.includes(b)) k += 0.25;
  if (a === 'f' && 'gjy'.includes(b)) k += 0.6;
  if (a >= '0' && a <= '9' && b >= '0' && b <= '9') k += 0.5;
  return k;
}
function bow(ctrl, amount) {
  const n = ctrl.length;
  if (n < 3 || !amount) return ctrl;
  const cum = [0];
  for (let i = 1; i < n; i++) cum.push(cum[i - 1] + distance(ctrl[i - 1], ctrl[i]));
  const L = cum[n - 1];
  if (L < 1e-6) return ctrl;
  const dx = ctrl[n - 1][0] - ctrl[0][0],
    dy = ctrl[n - 1][1] - ctrl[0][1];
  const cl8 = Math.hypot(dx, dy);
  if (cl8 < L * 0.8) return ctrl;
  const nx = -dy / cl8,
    ny = dx / cl8;
  const A = amount * L;
  return ctrl.map((p, i) => {
    const t = cum[i] / L;
    const b = Math.sin(Math.PI * t) * A;
    const q = [p[0] + nx * b, p[1] + ny * b];
    if (p[2] === C) q[2] = C;
    return q;
  });
}
function layout(str, opt = {}) {
  const size = opt.size ?? 48;
  const tracking = opt.tracking ?? 0;
  const seed = opt.seed ?? 0;
  const J = opt.jitter ?? 1;
  const delay = opt.delay ?? true;
  const k = size * 0.05;
  const air = 0.35 * Math.min(1, Math.max(0, (96 - size) / 48));
  const pr = mulberry32(hash2(seed, 1234));
  const pSlant = J * (pr() * 2 - 1) * 1.8;
  const pWide = 1 + J * (pr() * 2 - 1) * 0.05;
  const pGap = J * (pr() * 2 - 1) * 0.22;
  const pWob = 1 + J * (pr() * 2 - 1) * 0.3;
  const sp = Math.min(6, Math.max(3.4, 4 * Math.sqrt(size / 48)));
  const text2 = String(str ?? '')
    .toLowerCase()
    .replace(/[\n\r\t]+/g, ' ');
  const strokes = [];
  const glyphs = [];
  const words = [];
  let x = 0;
  const tilt = J * (mulberry32(hash2(seed, 8))() * 2 - 1) * 35e-4;
  let inWord = false;
  let wOff = 0,
    wSlope = 0,
    wX0 = 0;
  let pending = [];
  let prevCh = '';
  const flushLate = () => {
    for (const L of pending) {
      glyphs[L.gi].strokes.push(strokes.length);
      strokes.push(L.pts);
    }
    pending = [];
  };
  const closeWord = () => {
    if (!inWord) return;
    const w = words[words.length - 1];
    w.to = glyphs.length - 1;
    w.x1 = x * k;
    inWord = false;
  };
  for (let i = 0; i < text2.length; i++) {
    const ch = text2[i];
    if (!G[ch]) continue;
    if (ch === ' ') {
      if (delay) flushLate();
      closeWord();
      x += SPACE_G + J * (mulberry32(hash2(seed, i, 99))() - 0.5) * 1.2 + tracking / k;
      prevCh = ' ';
      continue;
    }
    if (!inWord) {
      words.push({ from: glyphs.length, to: glyphs.length, x0: x * k, x1: 0 });
      inWord = true;
      const wr = mulberry32(hash2(seed, words.length, 777));
      wOff = J * (wr() * 2 - 1) * 0.42;
      wSlope = J * (wr() * 2 - 1) * 0.012;
      wX0 = x;
    }
    if (prevCh && prevCh !== ' ') x += pairKern(prevCh, ch);
    const r = mulberry32(hash2(seed, i, ch.charCodeAt(0)));
    const open = r() < 0.13;
    const v = {
      r,
      gap: J === 0 ? 12 : 8 + J * (open ? -(24 + r() * 26) : (r() * 2 - 1) * 12 + 6),
      gapA: J === 0 ? 4 : J * (r() < 0.16 ? -(18 + r() * 22) : (r() * 2 - 1) * 10 + 4),
      gap0: J === 0 ? 12 : 8 + J * (r() < 0.1 ? -(22 + r() * 20) : (r() * 2 - 1) * 12 + 4),
      taper: J === 0 ? 0.05 : 0.035 + J * r() * 0.05,
      cs: J * (r() * 2 - 1) * 10,
      ce: J * (r() * 2 - 1) * 12,
      fl: J === 0 ? 0 : r() * 2 - 1,
    };
    const def = G[ch](v);
    const num = !!def.num;
    const wide = (num ? 1.13 : WIDE) * pWide;
    const sc = 1 + J * (r() * 2 - 1) * 0.05;
    const sxw = 1 + J * (r() * 2 - 1) * 0.05;
    const syh = 1 + J * (r() * 2 - 1) * 0.03;
    const af = 1 + J * (r() * 2 - 1) * 0.08;
    const df = 1 + J * (r() * 2 - 1) * 0.12;
    const rot = J * (r() * 2 - 1) * 1.6 * DEG;
    const drift = noise12(x * 0.09, hash2(seed, 5)) * 2.4 * J;
    const slant = (SLANT + pSlant + drift + J * (r() * 2 - 1) * 1.7) * DEG;
    const shear = Math.tan(slant);
    const bounce =
      J * (noise12(x * 0.14, hash2(seed, 6)) * 0.5 + (r() * 2 - 1) * 0.33) +
      tilt * x +
      wOff +
      wSlope * (x - wX0);
    const wob2 = 0.24 * J * pWob;
    const cx0 = def.adv * 0.5 * wide,
      cy0 = num ? 7 : 4.5;
    const cr = Math.cos(rot),
      sr = Math.sin(rot);
    const gx0 = x + (def.xoff || 0);
    const toU = (stroke3, w = wob2) =>
      stroke3.map((pt) => {
        let px = pt[0] * wide + J * (r() * 2 - 1) * w;
        let py = pt[1] + J * (r() * 2 - 1) * w;
        if (py > 10.5 && !num) py = 10.5 + (py - 10.5) * af;
        else if (py < 0) py *= df;
        px *= sc * sxw;
        py *= sc * syh;
        const dx = px - cx0,
          dy = py - cy0;
        px = cx0 + dx * cr - dy * sr;
        py = cy0 + dx * sr + dy * cr;
        px += py * shear;
        const out = [(gx0 + px) * k, -(py + bounce) * k];
        if (pt[2] === C) out[2] = C;
        return out;
      });
    const rec = { ch, index: i, x0: 0, x1: 0, strokes: [] };
    glyphs.push(rec);
    const gi = glyphs.length - 1;
    for (const st of def.s) {
      let glen = 0;
      for (let q = 1; q < st.length; q++)
        glen += Math.hypot(st[q][0] - st[q - 1][0], st[q][1] - st[q - 1][1]);
      let ctrl = toU(st, glen < 4.5 ? wob2 * 0.25 : wob2);
      if (!def.dot && ctrl.length >= 4) {
        if (!num && J > 0) ctrl = bow(ctrl, J * (r() * 2 - 1) * 0.03);
        if (r() < 0.3 * J) {
          const p0 = ctrl[0],
            p1 = ctrl[1];
          const dx = p1[0] - p0[0],
            dy = p1[1] - p0[1];
          const len = Math.hypot(dx, dy) || 1;
          const amt = (0.35 + r() * 0.4) * k;
          const side = r() < 0.5 ? -1 : 1;
          ctrl.unshift([
            p0[0] - (dx / len) * amt - (dy / len) * side * amt * 0.55,
            p0[1] - (dy / len) * amt + (dx / len) * side * amt * 0.55,
          ]);
        }
        if (r() < 0.25 * J && !def.num) {
          const n = ctrl.length;
          const p0 = ctrl[n - 2],
            p1 = ctrl[n - 1];
          const dx = p1[0] - p0[0],
            dy = p1[1] - p0[1];
          const len = Math.hypot(dx, dy) || 1;
          const amt = (0.25 + r() * 0.45) * k;
          ctrl.push([p1[0] + (dx / len) * amt, p1[1] + (dy / len) * amt]);
        }
      }
      rec.strokes.push(strokes.length);
      strokes.push(sampleStroke(ctrl, sp));
    }
    (def.late || []).forEach((st) => {
      let len = 0;
      for (let q = 1; q < st.length; q++)
        len += Math.hypot(st[q][0] - st[q - 1][0], st[q][1] - st[q - 1][1]);
      const isDot = len < 4;
      const ddx = J * (r() * 2 - 1) * (isDot ? 0.7 : 0.35),
        ddy = J * (r() * 2 - 1) * (isDot ? 0.6 : 0.45);
      const moved = st.map((pt) => {
        const q = [pt[0] + ddx, pt[1] + ddy];
        if (pt[2] === C) q[2] = C;
        return q;
      });
      const ctrl = toU(moved, isDot ? wob2 * 0.5 : wob2 * 1.8);
      if (delay) pending.push({ pts: sampleStroke(ctrl, Math.min(sp, 3.4)), gi });
      else {
        rec.strokes.push(strokes.length);
        strokes.push(sampleStroke(ctrl, Math.min(sp, 3.4)));
      }
    });
    x += def.adv * wide * sc * sxw + GAP + air + pGap + tracking / k + J * (r() * 2 - 1) * 0.34;
    prevCh = ch;
  }
  if (delay) flushLate();
  closeWord();
  return finish(strokes, glyphs, words, size);
}
function finish(strokes, glyphs, words, size) {
  let minX = Infinity,
    maxX = -Infinity;
  for (const s of strokes)
    for (const p of s) {
      if (p[0] < minX) minX = p[0];
      if (p[0] > maxX) maxX = p[0];
    }
  if (!isFinite(minX)) {
    minX = 0;
    maxX = 0;
  }
  for (const s of strokes) for (const p of s) p[0] -= minX;
  for (const w of words) {
    w.x0 -= minX;
    w.x1 -= minX;
  }
  for (const g of glyphs) {
    let a = Infinity,
      b = -Infinity;
    for (const si of g.strokes)
      for (const p of strokes[si]) {
        if (p[0] < a) a = p[0];
        if (p[0] > b) b = p[0];
      }
    if (isFinite(a)) {
      g.x0 = a;
      g.x1 = b;
    }
    g.strokes.sort((p, q) => p - q);
  }
  return {
    strokes,
    width: maxX - minX,
    height: size,
    baseline: 0,
    ascent: size * 0.85,
    descent: size * 0.3,
    xHeight: size * 0.5,
    size,
    glyphs,
    words,
  };
}
var DEG, C, DIG, G, SLANT, WIDE, GAP, SPACE_G;
var init_font = __esm({
  'still-here/engine/font.js'() {
    DEG = Math.PI / 180;
    C = 1;
    DIG = 15;
    G = {};
    G.o = (v) => ({
      adv: 8.9,
      s: [arc(4.15, 5.05, 3.7, 5.1, 76, 76 + 360 + v.gap, 40, v.taper)],
    });
    G.c = (v) => ({
      adv: 7.7,
      s: [arc(4.2, 5.05, 3.55, 5.05, 44 + v.cs, 324 + v.ce, 38, 0.03)],
    });
    G.e = (v) => ({
      adv: 8,
      s: [
        [
          [0.75, 4.9],
          [2.4, 5.35],
          [4.3, 5.85],
          [6.2, 6.3],
          [7.05, 7],
          [6.85, 8.5],
          [5.6, 9.7],
          [3.9, 10.05],
          [2.2, 9.35],
          [0.95, 7.6],
          [0.55, 5],
          [1.05, 2.4],
          [2.5, 0.65],
          [4.4, 0.05],
          [6, 0.5],
          [7.3, 1.65],
        ],
      ],
    });
    G.a = (v) => {
      const R3 = 7.45;
      return {
        adv: 8.7,
        s: [
          [
            ...bowl(v),
            [R3 + 0.1, 7.2],
            [R3 + 0.12, 9.4, C],
            [R3 + 0.12, 7],
            [R3 + 0.08, 3.8],
            [R3 + 0.1, 1.5],
            [R3 + 0.5, 0.35],
            [R3 + 1.25, 0.55],
          ],
        ],
      };
    };
    G.d = (v) => {
      const R3 = 7.45;
      return {
        adv: 8.9,
        s: [
          [
            ...bowl(v),
            [R3 + 0.05, 8.5],
            [R3 + 0.15, 13],
            [R3 + 0.35, 17, C],
            [R3 + 0.25, 12],
            [R3 + 0.15, 6.5],
            [R3 + 0.1, 2.4],
            [R3 + 0.4, 0.4],
            [R3 + 1.3, 0.55],
          ],
        ],
      };
    };
    G.g = (v) => {
      const R3 = 7.45;
      return {
        adv: 8.7,
        s: [
          [
            ...bowl(v),
            [R3 + 0.1, 7.2],
            [R3 + 0.12, 9.4, C],
            [R3 + 0.12, 6],
            [R3 + 0.05, 2],
            [R3 + 0, -1.6],
            [R3 - 0.9, -4.2],
            [R3 - 2.9, -5.8],
            [R3 - 5, -5.9],
            [R3 - 6.3, -4.5],
          ],
        ],
      };
    };
    G.q = (v) => {
      const R3 = 7.45;
      return {
        adv: 8.7,
        s: [
          [
            ...bowl(v),
            [R3 + 0.1, 7.2],
            [R3 + 0.12, 9.4, C],
            [R3 + 0.12, 5],
            [R3 + 0.08, 0.5],
            [R3 + 0.05, -3],
            [R3 + 0.05, -5.7],
            [R3 + 1, -5.5],
          ],
        ],
      };
    };
    G.b = (v) => ({
      adv: 8.6,
      s: [
        [[1.1, 17], [1, 12], [0.9, 6], [0.8, 0.5, C], [1, 3.5], [1.08, 7.5], ...bowlCW(8.4).slice(1)],
      ],
    });
    G.p = (v) => ({
      adv: 8.6,
      s: [
        [
          [1, 9.9],
          [0.9, 5],
          [0.85, 0],
          [0.8, -3.2],
          [0.75, -5.9, C],
          [0.95, -2.5],
          [1.05, 3],
          [1.1, 7.2],
          ...bowlCW(8.4).slice(1),
        ],
      ],
    });
    G.n = (v) => ({
      adv: 8.7,
      s: [
        [
          [0.95, 9.9],
          [0.85, 6.5],
          [0.8, 2.8],
          [0.75, 0.3, C],
          [0.9, 3],
          ...arch(0.9, 5.9),
          [6.8, 2.2],
          [7.1, 0.5],
          [8, 0.55],
        ],
      ],
    });
    G.h = (v) => ({
      adv: 8.7,
      s: [
        [
          [1.1, 17],
          [1, 12],
          [0.9, 6.5],
          [0.8, 0.3, C],
          [0.9, 3],
          ...arch(0.9, 5.9),
          [6.8, 2.2],
          [7.1, 0.5],
          [8, 0.55],
        ],
      ],
    });
    G.m = (v) => ({
      adv: 12.6,
      s: [
        [
          [0.95, 9.9],
          [0.85, 6.5],
          [0.8, 2.8],
          [0.75, 0.3, C],
          [0.9, 3],
          ...arch(0.9, 4.5),
          [5.35, 2.2],
          [5.25, 0.3, C],
          [5.4, 3],
          ...arch(5.4, 4.6),
          [10, 2.2],
          [10.3, 0.5],
          [11.3, 0.55],
        ],
      ],
    });
    G.r = (v) => ({
      adv: 6.5,
      s: [
        [
          [0.95, 9.9],
          [0.85, 6.5],
          [0.8, 2.8],
          [0.75, 0.3, C],
          [0.95, 3.4],
          [1.15, 6.2],
          [1.85, 8.4],
          [3.05, 9.5],
          [4.5, 9.95],
          [5.6, 9.5],
          [6, 8.75],
        ],
      ],
    });
    G.u = (v) => ({
      adv: 8.7,
      s: [
        [
          [0.85, 9.9],
          [0.9, 6.5],
          [1.25, 2.9],
          [2.5, 0.65],
          [4.2, 0.05],
          [5.9, 1.1],
          [6.8, 3.4],
          [7, 6.8],
          [7.05, 9.9, C],
          [7.05, 6.5],
          [7.1, 2.8],
          [7.3, 0.55],
          [8.3, 0.65],
        ],
      ],
    });
    G.l = (v) => ({
      adv: 3.6,
      s: [
        [
          [1.15, 17],
          [1.05, 12.5],
          [0.95, 7],
          [0.85, 2.5],
          [1.25, 0.5],
          [2.4, 0.55],
        ],
      ],
    });
    G.i = (v) => ({
      adv: 3.4,
      s: [
        [
          [1.05, 9.9],
          [0.95, 6.5],
          [0.9, 3],
          [1.1, 0.55],
          [2.15, 0.6],
        ],
      ],
      late: [dotFlick(1.45, 13.7, v)],
    });
    G.j = (v) => ({
      adv: 3.6,
      s: [
        [
          [2.2, 9.9],
          [2.05, 5],
          [1.9, 0.2],
          [1.7, -3.1],
          [0.9, -5.2],
          [-0.4, -5.7],
        ],
      ],
      late: [dotFlick(2.5, 13.7, v)],
      xoff: 1.9,
    });
    G.k = (v) => ({
      adv: 7.9,
      s: [
        [
          [1.1, 17],
          [1, 12],
          [0.9, 6],
          [0.8, 0.4],
        ],
        [
          [6.7, 9.9],
          [5.2, 8.5],
          [3.2, 6.4],
          [1.25, 4.6, C],
          [2.95, 3.7],
          [4.6, 2.3],
          [6, 1.1],
          [7.2, 0.3],
        ],
      ],
    });
    G.t = (v) => ({
      adv: 5.9,
      s: [
        [
          [2.7, 14.3],
          [2.6, 10],
          [2.5, 5.5],
          [2.7, 2],
          [3.5, 0.55],
          [4.9, 0.6],
        ],
      ],
      late: [
        [
          [0.45, 10.25],
          [2.9, 10.5],
          [5.7, 10.7],
        ],
      ],
    });
    G.f = (v) => ({
      adv: 6.4,
      s: [
        [
          [7.4, 15.9],
          [6.3, 17.15],
          [4.6, 17.2],
          [3.5, 15.6],
          [3.2, 12],
          [3.05, 6],
          [2.9, 0.4],
        ],
      ],
      late: [
        [
          [0.5, 10.1],
          [3.4, 10.35],
          [6.7, 10.5],
        ],
      ],
    });
    G.v = (v) => ({
      adv: 7.7,
      s: [
        [
          [0.5, 9.9],
          [1.35, 6.4],
          [2.45, 2.7],
          [3.35, 0.3, C],
          [4.7, 3.5],
          [5.85, 6.9],
          [7, 9.95],
        ],
      ],
    });
    G.w = (v) => ({
      adv: 10.6,
      s: [
        [
          [0.5, 9.9],
          [1.3, 6.2],
          [2.2, 2.6],
          [3.05, 0.3, C],
          [4.2, 4.2],
          [5.1, 7.4],
          [5.5, 8.7, C],
          [6.3, 5.6],
          [7, 2.5],
          [7.7, 0.3, C],
          [8.8, 4.4],
          [9.95, 9.95],
        ],
      ],
    });
    G.x = (v) => ({
      adv: 7.6,
      s: [
        [
          [0.7, 9.9],
          [2.5, 6.9],
          [4.4, 3.7],
          [6.5, 0.15],
        ],
        [
          [6.8, 9.95],
          [4.6, 6.5],
          [2.6, 3.3],
          [0.5, 0.1],
        ],
      ],
    });
    G.y = (v) => ({
      adv: 7.9,
      s: [
        [
          [0.85, 9.9],
          [0.95, 6.5],
          [1.3, 2.9],
          [2.5, 0.8],
          [4.1, 0.25],
          [5.8, 1.3],
          [6.75, 3.5],
          [7, 7],
          [7.05, 9.95, C],
          [7, 6],
          [6.85, 2.5],
          [6.4, -1.4],
          [5.2, -4.4],
          [3.4, -5.85],
          [1.6, -5.7],
          [0.6, -4.5],
        ],
      ],
    });
    G.z = (v) => ({
      adv: 7.5,
      s: [
        [
          [0.7, 9.85],
          [3.3, 10.05],
          [6.6, 9.9, C],
          [4.2, 5.9],
          [2.2, 3],
          [0.8, 0.35, C],
          [3.5, 0.15],
          [7.1, 0.5],
        ],
      ],
    });
    G.s = (v) => ({
      adv: 6.9,
      s: [
        [
          [6.25, 9],
          [5, 9.9],
          [3.3, 10],
          [1.85, 9.15],
          [1.5, 7.55],
          [2.5, 6],
          [4.4, 4.9],
          [6.05, 3.7],
          [6.35, 2],
          [5.35, 0.55],
          [3.5, 0.05],
          [1.7, 0.45],
          [0.55, 1.6],
        ],
      ],
    });
    G['0'] = (v) => ({
      adv: 10,
      s: [arc(4.7, DIG / 2, 4.15, DIG / 2 - 0.15, 78, 78 + 360 + v.gap0, 30, v.taper * 1.4)],
      num: true,
    });
    G['1'] = (v) => ({
      adv: 5.7,
      s: [
        [
          [0.6, 11.4],
          [1.7, 12.9],
          [2.9, 14.2],
          [3.75, 15, C],
          [3.65, 11],
          [3.55, 6],
          [3.45, 2],
          [3.5, 0.2],
        ],
      ],
      num: true,
    });
    G['2'] = (v) => ({
      adv: 9.9,
      s: [
        [
          [0.75, 11.4],
          [1.35, 13.6],
          [3, 14.9],
          [5.2, 14.9],
          [6.95, 13.6],
          [7.4, 11.5],
          [6.45, 9.3],
          [4.6, 7],
          [2.7, 4.4],
          [1.05, 1.9],
          [0.55, 0.6],
          [2.2, 0.15],
          [4.9, 0.3],
          [8.6, 0.5],
        ],
      ],
      num: true,
    });
    G['3'] = (v) => ({
      adv: 10,
      s: [
        [
          [0.8, 12.3],
          [2, 14.2],
          [4, 15],
          [6.2, 14.4],
          [7.2, 12.6],
          [6.5, 10.5],
          [4.8, 9.05],
          [3.1, 8.5, C],
          [5.2, 8.2],
          [7.2, 6.7],
          [7.9, 4.4],
          [7.15, 2],
          [5.3, 0.4],
          [3.1, 0],
          [1.25, 0.8],
          [0.4, 2.4],
        ],
      ],
      num: true,
    });
    G['4'] = (v) => ({
      adv: 10.2,
      s: [
        [
          [6.3, 15],
          [4.4, 11.8],
          [2.4, 8.2],
          [0.55, 4.6, C],
          [3.6, 4.35],
          [6.5, 4.3],
          [9.2, 4.45],
        ],
        [
          [6.6, 15.2],
          [6.45, 10],
          [6.3, 4.5],
          [6.25, 0.1],
        ],
      ],
      num: true,
    });
    G['5'] = (v) => ({
      adv: 9.8,
      s: [
        [
          [1.9, 14.7],
          [1.45, 12],
          [1, 9.5],
          [2, 10],
          [3.7, 10.4],
          [5.6, 9.9],
          [7.2, 8.2],
          [7.8, 5.6],
          [6.85, 2.7],
          [4.9, 0.7],
          [2.7, 0.05],
          [1, 0.7],
          [0.4, 1.9],
        ],
        [
          [2, 14.8],
          [4.7, 15],
          [7.6, 14.7],
        ],
      ],
      num: true,
    });
    G['6'] = (v) => ({
      adv: 9.5,
      s: [
        [
          [6.5, 14.5],
          [4.7, 13],
          [2.9, 10.6],
          [1.3, 7.6],
          [0.55, 4.5],
          [1, 1.8],
          [2.7, 0.3],
          [4.8, 0],
          [6.7, 0.9],
          [7.7, 3],
          [7.2, 5.5],
          [5.5, 7],
          [3.4, 7.4],
          [1.7, 6.4],
          [1, 4.7],
        ],
      ],
      num: true,
    });
    G['7'] = (v) => ({
      adv: 9.2,
      s: [
        [
          [0.6, 14.3],
          [2.7, 14.85],
          [5.2, 14.9],
          [7.8, 14.6, C],
          [6.4, 11.2],
          [5, 7.2],
          [3.8, 3.6],
          [3, 0.2],
        ],
      ],
      num: true,
    });
    G['8'] = (v) => ({
      adv: 9.6,
      s: [
        [
          [5.9, 13.6],
          [4.6, 14.95],
          [2.8, 14.85],
          [1.6, 13.5],
          [1.7, 11.5],
          [3.2, 9.7],
          [5.3, 8.3],
          [7.1, 6.2],
          [7.15, 3.5],
          [5.6, 1],
          [3.5, 0.05],
          [1.4, 0.6],
          [0.5, 2.7],
          [0.95, 5],
          [2.6, 6.9],
          [4.9, 8.7],
          [6.35, 10.6],
          [6.4, 12.8],
          [5.1, 14.6],
          [3.6, 15],
        ],
      ],
      num: true,
    });
    G['9'] = (v) => ({
      adv: 9.6,
      s: [
        [
          ...arc(4.3, 11.2, 3.5, 3.85, 8, 8 + 355 + v.gap0 * 0.5, 30, 0.02),
          [7.75, 10],
          [7.6, 7.6],
          [6.8, 4.9],
          [5.1, 2.3],
          [3.1, 0.7],
          [1.7, 0.5],
        ],
      ],
      num: true,
    });
    G[' '] = () => ({ adv: 4.2, s: [], space: true });
    G['.'] = (v) => ({
      adv: 2.6,
      s: [dotLoop(1, 0.75, v)],
      dot: true,
    });
    G[','] = (v) => ({
      adv: 2.6,
      s: [
        [
          [1.2, 1.05],
          [1.45, 0.4],
          [1.1, -0.7],
          [0.5, -1.8],
        ],
      ],
    });
    G['!'] = (v) => ({
      adv: 2.8,
      s: [
        [
          [1.3, 15.6],
          [1.2, 11],
          [1.1, 6],
          [1, 3.8],
        ],
        dotLoop(1, 0.75, v),
      ],
    });
    G['?'] = (v) => ({
      adv: 6.5,
      s: [
        [
          [0.5, 12.4],
          [1.3, 14.4],
          [3.2, 15.3],
          [5, 14.6],
          [5.6, 12.8],
          [4.7, 11],
          [3.4, 9.6],
          [2.9, 8],
          [2.95, 6],
        ],
        dotLoop(3, 0.8, v),
      ],
    });
    G['-'] = (v) => ({
      adv: 4.6,
      s: [
        [
          [0.4, 5.1],
          [2.2, 5.35],
          [4.3, 5.6],
        ],
      ],
    });
    G["'"] = (v) => ({
      adv: 2.4,
      s: [
        [
          [1.5, 16],
          [1.15, 14.2],
          [0.8, 12.4],
        ],
      ],
    });
    G[':'] = (v) => ({
      adv: 2.7,
      s: [dotLoop(1, 8, v), dotLoop(1, 0.75, v)],
    });
    SLANT = 6.4;
    WIDE = 1.09;
    GAP = 0.25;
    SPACE_G = 5.6;
  },
});

// still-here/engine/fontloader.js
var init_fontloader = __esm({
  'still-here/engine/fontloader.js'() {
    init_font();
  },
});

// still-here/engine/build.js
function mk(tool, pts, o = {}, extra) {
  const m = { tool: o.tool ?? tool, pts };
  for (const k of COMMON) if (o[k] !== void 0) m[k] = o[k];
  if (o.closed !== void 0) m.closed = o.closed;
  if (extra) Object.assign(m, extra);
  return m;
}
function line(pts, o = {}) {
  return mk('bp', pts, o);
}
function loop(pts, o = {}) {
  return mk('bp', pts, o, { closed: true });
}
function ellipse(cx, cy, rx, ry, o = {}) {
  const rot = o.rot ?? 0;
  const dir = o.dir ?? -1;
  const start = o.start ?? -Math.PI / 2 - 0.5;
  const explicit = o.turns !== void 0;
  const turns = explicit ? o.turns : 1;
  const rmax = Math.max(Math.abs(rx), Math.abs(ry), 1e-6);
  const perTurn = clamp(Math.ceil(TAU / clamp(0.55 - rmax / 900, 0.25, 0.5)), 10, 40);
  const n = Math.max(3, Math.round(perTurn * turns) + (explicit ? 1 : 0));
  const cr = Math.cos(rot),
    sr = Math.sin(rot);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = start + dir * TAU * turns * (i / (explicit ? n - 1 : n));
    const ex = rx * Math.cos(a),
      ey = ry * Math.sin(a);
    pts.push([cx + ex * cr - ey * sr, cy + ex * sr + ey * cr]);
  }
  return mk('bp', pts, o, { closed: !explicit });
}
function circle(cx, cy, r, o = {}) {
  return ellipse(cx, cy, r, r, o);
}
function arc2(cx, cy, r, a0, a1, o = {}) {
  const ry = o.ry ?? r;
  const span = a1 - a0;
  const n = Math.max(3, Math.ceil(Math.abs(span) / 0.4) + 1);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = a0 + (span * i) / (n - 1);
    pts.push([cx + r * Math.cos(a), cy + ry * Math.sin(a)]);
  }
  if (o.rot) {
    const c = Math.cos(o.rot),
      s = Math.sin(o.rot);
    for (const p of pts) {
      const dx = p[0] - cx,
        dy = p[1] - cy;
      p[0] = cx + dx * c - dy * s;
      p[1] = cy + dx * s + dy * c;
    }
  }
  return mk('bp', pts, o);
}
function dot(x, y, r = 2, o = {}) {
  const tool = o.tool ?? 'bp';
  const rr = rng(o.seed ?? hash(Math.round(r * 4), 5));
  if (tool === 'wax') {
    const a = rr() * TAU,
      d = Math.max(0.6, r * 0.25);
    return mk(
      'wax',
      [
        [x - Math.cos(a) * d, y - Math.sin(a) * d],
        [x + Math.cos(a) * d, y + Math.sin(a) * d],
      ],
      { p: 0.75, ...o, w: o.w ?? Math.max(8, r * 2) },
    );
  }
  if (r <= 3.4) {
    const a = rr() * TAU,
      d = 0.35;
    return mk(
      'bp',
      [
        [x - Math.cos(a) * d, y - Math.sin(a) * d],
        [x + Math.cos(a) * d, y + Math.sin(a) * d],
      ],
      { p: 0.95, ...o, w: o.w ?? Math.max(2.6, r * 2) },
    );
  }
  const w = o.w ?? 3.2;
  const pitch = w * 0.7;
  const pts = [];
  const turns = Math.max(1, (r - w / 2) / pitch);
  const steps = Math.ceil(turns * 12);
  const a0 = rr() * TAU;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      a = a0 + t * turns * TAU,
      rad = (r - w / 2) * t;
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad * 0.96]);
  }
  pts.push([
    x + Math.cos(a0 + turns * TAU) * (r - w / 2),
    y + Math.sin(a0 + turns * TAU) * (r - w / 2),
  ]);
  return mk('bp', pts, { p: 0.9, ...o, w });
}
function toPoly(region) {
  if (Array.isArray(region)) return region;
  if (region && region.w !== void 0 && region.h !== void 0) {
    const { x, y, w, h } = region;
    return [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ];
  }
  if (region && region.rx !== void 0) {
    const cx = region.cx ?? region.x ?? 0,
      cy = region.cy ?? region.y ?? 0;
    const pts = [];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU;
      pts.push([cx + region.rx * Math.cos(a), cy + (region.ry ?? region.rx) * Math.sin(a)]);
    }
    return pts;
  }
  throw new Error('region must be a polygon [[x,y],...], a rect {x,y,w,h} or an ellipse {cx,cy,rx,ry}');
}
function polyBox(poly) {
  let x0 = Infinity,
    y0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  for (const p of poly) {
    if (p[0] < x0) x0 = p[0];
    if (p[0] > x1) x1 = p[0];
    if (p[1] < y0) y0 = p[1];
    if (p[1] > y1) y1 = p[1];
  }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}
function scan(uv, v) {
  const xs = [];
  const n = uv.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const y0 = uv[j][1],
      y1 = uv[i][1];
    if ((y0 <= v && v < y1) || (y1 <= v && v < y0))
      xs.push(uv[j][0] + ((v - y0) / (y1 - y0)) * (uv[i][0] - uv[j][0]));
  }
  xs.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i + 1 < xs.length; i += 2) out.push([xs[i], xs[i + 1]]);
  return out;
}
function hatch(region, o = {}) {
  const tool = o.tool ?? 'bp';
  const poly = toPoly(region);
  const bb = polyBox(poly);
  const angle = o.angle ?? -55;
  const gap = Math.max(tool === 'bp' ? 6 : 8, o.gap ?? 9);
  const maxLen = o.len ?? 80;
  const curve = o.curve ?? 0.06;
  const drift = o.drift ?? 6;
  const coverage = o.coverage ?? 1;
  const seed = o.seed ?? (o.key ? hashStr(o.key) : hash(Math.round(angle * 10), 71));
  const r = rng(seed);
  const A = angle * DEG2,
    ca = Math.cos(A),
    sa = Math.sin(A);
  const uv = poly.map(([x, y]) => [x * ca + y * sa, -x * sa + y * ca]);
  let vmin = Infinity,
    vmax = -Infinity;
  for (const p of uv) {
    if (p[1] < vmin) vmin = p[1];
    if (p[1] > vmax) vmax = p[1];
  }
  const bowSign = r() < 0.5 ? -1 : 1;
  const p0 = o.p ?? 0.55;
  const out = [];
  let v = vmin + gap * (0.25 + 0.5 * r());
  let angOff = 0,
    li = 0,
    inBundle = 0,
    bundleLen = 3 + Math.floor(r() * 5);
  while (v < vmax) {
    angOff = angOff * 0.92 + (r() - 0.5) * drift * 0.55;
    const ivs = scan(uv, v);
    for (let k = 0; k < ivs.length; k++) {
      if (r() > coverage) continue;
      let [u0, u1] = ivs[k];
      if (u1 - u0 < 1.5) continue;
      u0 += (r() * 1.05 - 0.35) * gap * 0.8;
      u1 -= (r() * 1.05 - 0.35) * gap * 0.8;
      if (u1 - u0 < 1.5) continue;
      const total = u1 - u0;
      const np = maxLen && total > maxLen * 1.25 ? Math.ceil(total / maxLen) : 1;
      const cuts = [u0];
      for (let c = 1; c < np; c++) cuts.push(u0 + (total * (c + (r() - 0.5) * 0.5)) / np);
      cuts.push(u1);
      for (let c = 0; c < np; c++) {
        let a = cuts[c],
          b = cuts[c + 1];
        if (c > 0) a -= (r() - 0.35) * 3;
        if (b - a < 2) continue;
        const cu = (a + b) / 2,
          h = (b - a) / 2;
        const dl = (angOff + (r() - 0.5) * 1.6) * DEG2;
        const cd = Math.cos(dl),
          sd = Math.sin(dl);
        const sag = bowSign * curve * (b - a) * (0.55 + 0.9 * r());
        const P = [
          [cu - h * cd, v - h * sd],
          [cu, v + sag],
          [cu + h * cd, v + h * sd],
        ];
        const xy = P.map(([pu, pv]) => [pu * ca - pv * sa, pu * sa + pv * ca]);
        if (r() < 0.1) xy.reverse();
        const pr = clamp(p0 + (r() - 0.5) * 0.22, 0.2, 1);
        out.push(
          mk(tool, xy, o, {
            p: pr,
            seed: hash(seed, li, c, 3),
            hand: o.hand ?? 0.5,
            key: o.key ? `${o.key}.${out.length}` : void 0,
            closed: void 0,
          }),
        );
      }
      if (r() < 0.05) {
        const su = u0 + r() * total * 0.7,
          sl = Math.min(total * 0.4, 6 + r() * 14),
          sv = v + (r() - 0.5) * gap * 1.4;
        const xy = [
          [su, sv],
          [su + sl, sv + (r() - 0.5) * 1.5],
        ].map(([pu, pv]) => [pu * ca - pv * sa, pu * sa + pv * ca]);
        out.push(
          mk(tool, xy, o, {
            p: clamp(p0 - 0.1, 0.2, 1),
            seed: hash(seed, li, 99),
            hand: o.hand ?? 0.5,
            key: void 0,
          }),
        );
      }
    }
    let step = gap * (0.74 + 0.5 * r());
    if (++inBundle >= bundleLen) {
      step += gap * (0.25 + 0.4 * r());
      inBundle = 0;
      bundleLen = 3 + Math.floor(r() * 5);
    }
    v += step;
    li++;
  }
  for (const m of out) {
    if (m.key === void 0) delete m.key;
    if (m.closed === void 0) delete m.closed;
  }
  return out;
}
function cross(region, o = {}) {
  const angle = o.angle ?? -55;
  const a = hatch(region, { ...o, angle });
  const b = hatch(region, {
    ...o,
    angle: angle + (o.cross ?? 68),
    coverage: (o.coverage ?? 1) * 0.62,
    seed: (o.seed ?? 0) + 1013,
    p: (o.p ?? 0.55) * 0.9,
    key: void 0,
  });
  return a.concat(b);
}
function scribble(region, o = {}) {
  const poly = toPoly(region);
  const bb = polyBox(poly);
  const w = o.w ?? 26;
  const gap = Math.max(4, o.gap ?? w * 0.72);
  const angle = o.angle ?? 18;
  const coverage = o.coverage ?? 1;
  const seed = o.seed ?? (o.key ? hashStr(o.key) : hash(Math.round(angle), 33));
  const r = rng(seed);
  const off =
    o.off ??
    (() => {
      const a = r() * TAU,
        d = 3 + 6 * r();
      return [Math.cos(a) * d, Math.sin(a) * d];
    })();
  const A = angle * DEG2,
    ca = Math.cos(A),
    sa = Math.sin(A);
  const uv = poly.map(([x, y]) => [x * ca + y * sa, -x * sa + y * ca]);
  let vmin = Infinity,
    vmax = -Infinity;
  for (const p of uv) {
    if (p[1] < vmin) vmin = p[1];
    if (p[1] > vmax) vmax = p[1];
  }
  const chains = [];
  const open = [];
  let v = vmin + w * 0.2 + gap * 0.3 * r();
  let row = 0;
  const flush = (ch) => {
    if (ch.pts.length >= 2) chains.push(ch);
  };
  while (v < vmax + w * 0.2) {
    const ivs = scan(uv, clamp(v, vmin + 0.01, vmax - 0.01));
    const used = /* @__PURE__ */ new Set();
    if (r() <= coverage) {
      for (const [a0, b0] of ivs) {
        if (b0 - a0 < w * 0.3) continue;
        let ch = null;
        for (const c of open)
          if (
            !used.has(c) &&
            c.lastRow === row - 1 &&
            Math.min(c.hi, b0) - Math.max(c.lo, a0) > 0.3 * (b0 - a0)
          ) {
            ch = c;
            break;
          }
        if (!ch) {
          ch = {
            pts: [],
            dir: r() < 0.5 ? 1 : -1,
            lo: a0,
            hi: b0,
            rows: 0,
            maxRows: 5 + Math.floor(r() * 7),
            lastRow: row,
          };
          open.push(ch);
        }
        used.add(ch);
        const ins0 = (r() - 0.45) * w * 0.5,
          ins1 = (r() - 0.45) * w * 0.5;
        const a = a0 + ins0,
          b = b0 - ins1;
        const vv = v + (r() - 0.5) * gap * 0.35;
        const pa = [a, vv + (r() - 0.5) * 3],
          pb = [b, vv + (r() - 0.5) * 3];
        if (ch.dir > 0) ch.pts.push(pa, pb);
        else ch.pts.push(pb, pa);
        ch.dir = -ch.dir;
        ch.lo = a0;
        ch.hi = b0;
        ch.rows++;
        ch.lastRow = row;
      }
    }
    for (let i = open.length - 1; i >= 0; i--) {
      const c = open[i];
      if (c.lastRow < row || c.rows >= c.maxRows) {
        flush(c);
        open.splice(i, 1);
      }
    }
    v += gap * (0.8 + 0.4 * r());
    row++;
  }
  for (const c of open) flush(c);
  const out = [];
  chains.forEach((c, i) => {
    const xy = c.pts.map(([pu, pv]) => [pu * ca - pv * sa + off[0], pu * sa + pv * ca + off[1]]);
    out.push(
      mk(
        'wax',
        xy,
        { ...o, tool: 'wax' },
        {
          p: o.p ?? clamp(0.55 + (r() - 0.5) * 0.16, 0.3, 0.9),
          seed: hash(seed, i, 5),
          key: o.key ? `${o.key}.${i}` : void 0,
        },
      ),
    );
  });
  for (const m of out) if (m.key === void 0) delete m.key;
  return out;
}
function stipple(region, o = {}) {
  const poly = toPoly(region);
  const bb = polyBox(poly);
  const gap = o.gap ?? 14;
  const seed = o.seed ?? (o.key ? hashStr(o.key) : 21);
  const r = rng(seed);
  const target = Math.min(o.n ?? Infinity, 800, Math.round((bb.w * bb.h) / (gap * gap * 0.9)));
  const inside = (x, y) => {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i],
        b = poly[j];
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  };
  const pts = [];
  const md2 = gap * 0.62 * gap * 0.62;
  for (let tries = 0; pts.length < target && tries < target * 40; tries++) {
    const x = bb.x0 + r() * bb.w,
      y = bb.y0 + r() * bb.h;
    if (!inside(x, y)) continue;
    let ok = true;
    for (const q of pts) {
      const dx = q[0] - x,
        dy = q[1] - y;
      if (dx * dx + dy * dy < md2) {
        ok = false;
        break;
      }
    }
    if (ok) pts.push([x, y]);
  }
  const rad = o.r ?? 1.4;
  return pts.map(([x, y], i) =>
    dot(x, y, rad * (0.8 + 0.5 * r()), { ...o, seed: hash(seed, i, 8), key: void 0 }),
  );
}
function sweep(x0, y0, x1, y1, o = {}) {
  const dx = x1 - x0,
    dy = y1 - y0,
    L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L,
    ny = dx / L;
  const seed = o.seed ?? (o.key ? hashStr(o.key) : 24301);
  const r = rng(seed);
  const bow3 = (o.bow ?? 0.06) * L * (r() < 0.5 ? -1 : 1);
  const S = (r() - 0.5) * 0.04 * L;
  const pts = [];
  for (let i = 0; i <= 4; i++) {
    const t = i / 4;
    const b = bow3 * Math.sin(Math.PI * t) + S * Math.sin(TAU * t);
    pts.push([x0 + dx * t + nx * b, y0 + dy * t + ny * b]);
  }
  return mk('wax', pts, { p: 0.7, ...o, tool: 'wax', w: o.w ?? 48 }, { seed: o.seed ?? seed });
}
function text(str, x, y, o = {}) {
  const size = o.size ?? 48;
  const lo = { size, tracking: o.tracking ?? 0, seed: o.seed ?? 0, jitter: o.jitter ?? 1 };
  if (o.delay !== void 0) lo.delay = o.delay;
  const lay = layout(String(str), lo);
  const align = o.align ?? 'left';
  const dx = align === 'center' ? -lay.width / 2 : align === 'right' ? -lay.width : 0;
  const keyBase = o.key ?? 'text';
  const w = o.w ?? clamp(3 + Math.max(0, size - 48) * 0.015, 2.6, 4.4);
  const kept = [];
  lay.strokes.forEach((st, i) => {
    let pts = st.map((p) => [x + dx + p[0], y + p[1]]);
    if (pts.length === 1) pts = [pts[0], [pts[0][0] + 0.2, pts[0][1] + 0.1]];
    if (pts.length >= 2) kept.push([i, pts]);
  });
  const n = kept.length;
  const idxOf = /* @__PURE__ */ new Map();
  const marks = kept.map(([i, pts], k) => {
    idxOf.set(i, k);
    return {
      tool: 'bp',
      pts,
      color: o.color ?? 'blue',
      w,
      p: o.p ?? 0.62,
      boil: o.boil ?? 0.7,
      hand: o.hand ?? 0.45,
      alpha: o.alpha ?? 1,
      z: o.z ?? 1,
      seed: hash(o.seed ?? 0, i, 4141),
      key: o.keyFrom === 'end' ? `${keyBase}.e${n - 1 - k}` : `${keyBase}.${k}`,
    };
  });
  let out = marks;
  if (o.reveal !== void 0) {
    const rv = Array.isArray(o.reveal) ? o.reveal : [0, o.reveal];
    out = reveal(marks, rv[0], rv[1], { lift: size * 0.3 });
  }
  if (Array.isArray(lay.glyphs)) {
    Object.defineProperty(out, 'glyphs', {
      value: lay.glyphs.map((g) => ({
        ...g,
        strokes: (g.strokes || []).map((i) => idxOf.get(i)).filter((v) => v !== void 0),
      })),
    });
  }
  Object.defineProperty(out, 'width', { value: lay.width });
  return out;
}
function merge(...xs) {
  return flatten(xs);
}
function pathLen(m) {
  const p = m.pts;
  let L = 0;
  for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  if (m.closed && p.length > 2)
    L += Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]);
  return L;
}
function reveal(marks, a = 0, b = 1, o = {}) {
  const list = flatten(marks);
  const lift = o.lift ?? 0;
  const lens = list.map(pathLen);
  let total = 0;
  const starts = lens.map((L, i) => {
    const s = total;
    total += L + (i < list.length - 1 ? lift : 0);
    return s;
  });
  const A = clamp(a, 0, 1) * total,
    B = clamp(b, 0, 1) * total;
  return list.map((m, i) => {
    const L = lens[i] || 1e-6,
      s = starts[i];
    let ra = clamp((A - s) / L, 0, 1),
      rb = clamp((B - s) / L, 0, 1);
    if (rb <= ra) {
      ra = 0;
      rb = 0;
    }
    const c = { ...m };
    const base = Array.isArray(m.reveal) ? m.reveal : [0, 1];
    c.reveal = [base[0] + (base[1] - base[0]) * ra, base[0] + (base[1] - base[0]) * rb];
    if (rb <= ra) c.reveal = [0, 0];
    return c;
  });
}
function fade(marks, alpha) {
  return mapMarks(marks, (m) => ({ ...m, alpha: (m.alpha ?? 1) * alpha }));
}
function key(marks, name) {
  if (!Array.isArray(marks)) return { ...marks, key: name };
  const list = flatten(marks);
  if (list.length === 1) return [{ ...list[0], key: name }];
  return list.map((m, i) => ({ ...m, key: `${name}.${i}` }));
}
function xf(marks, t = {}) {
  const ox = t.ox ?? 0,
    oy = t.oy ?? 0;
  const s = t.s ?? 1;
  let sx = t.sx ?? s,
    sy = t.sy ?? s;
  if (t.flip) sx = -sx;
  const rot = t.rot ?? 0;
  const c = Math.cos(rot),
    sn = Math.sin(rot);
  const tx = t.x ?? 0,
    ty = t.y ?? 0;
  const ws = t.ws ?? 1;
  const saltH = t.salt === void 0 ? null : typeof t.salt === 'string' ? hashStr(t.salt) : t.salt | 0;
  let idxCounter = 0;
  const one = (m) => {
    const src = m.pts;
    const pts = new Array(src.length);
    for (let i = 0; i < src.length; i++) {
      const dx = (src[i][0] - ox) * sx,
        dy = (src[i][1] - oy) * sy;
      pts[i] = [ox + dx * c - dy * sn + tx, oy + dx * sn + dy * c + ty];
    }
    const o = { ...m, pts };
    if (saltH !== null)
      o.seed = hash(saltH, m.seed | 0, m.key ? hashStr(String(m.key)) : 0, idxCounter++) | 0;
    if (ws !== 1 && m.w !== void 0) o.w = m.w * ws;
    else if (ws !== 1) o.w = (m.tool === 'wax' ? 26 : 3) * ws;
    return o;
  };
  return mapMarks(marks, one);
}
var TAU, DEG2, clamp, COMMON, iso;
var init_build = __esm({
  'still-here/engine/build.js'() {
    init_rng();
    init_marks();
    init_fontloader();
    TAU = Math.PI * 2;
    DEG2 = Math.PI / 180;
    clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
    COMMON = ['color', 'w', 'p', 'reveal', 'alpha', 'boil', 'seed', 'key', 'z', 'hand'];
    iso = {
      /**
       * Two-bone IK. Returns the KNEE point [x,y] for a limb from hip to foot with bone lengths l1 (hip-knee) and l2 (knee-foot).
       * bendDir +1 puts the knee on the screen-LEFT of the hip->foot direction (for a leg pointing straight down that is +x, i.e.
       * forward for a right-facing animal); -1 puts it on the other side. Out-of-reach targets give a straight limb.
       */
      ik2(hip, foot, l1, l2, bendDir = 1) {
        const dx = foot[0] - hip[0],
          dy = foot[1] - hip[1];
        const d = Math.max(1e-6, Math.hypot(dx, dy));
        const dd = clamp(d, Math.abs(l1 - l2) + 1e-6, l1 + l2 - 1e-6);
        const a = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd);
        const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
        const ux = dx / d,
          uy = dy / d;
        const b = bendDir >= 0 ? 1 : -1;
        return [hip[0] + ux * a + uy * h * b, hip[1] + uy * a - ux * h * b];
      },
      /**
       * Chain of segments from anchor: angles are joint bends in radians (the first is the absolute heading, each next one is
       * added to the previous heading, so a neck/tail curls by small increments), lens are segment lengths.
       * Returns lens.length+1 points. Pass {abs:true} as 4th arg to treat all angles as absolute headings.
       */
      chain(anchor, angles, lens, o = {}) {
        const pts = [[anchor[0], anchor[1]]];
        let a = 0;
        for (let i = 0; i < lens.length; i++) {
          const ang = angles[Math.min(i, angles.length - 1)] ?? 0;
          a = o.abs ? ang : a + ang;
          const p = pts[i];
          pts.push([p[0] + Math.cos(a) * lens[i], p[1] + Math.sin(a) * lens[i]]);
        }
        return pts;
      },
      /**
       * Follow-through: returns n+1 points [hist(t), hist(t-lag), hist(t-2*lag), ...] where hist(t)->[x,y] is the base point's
       * position at time t (in frames). Each joint of a tail/neck repeats the base's path `lag` frames later.
       * Optional 5th arg spacing: rescale so consecutive points are exactly `spacing` apart (rope-like), default off.
       */
      follow(hist, t, n = 8, lag = 1, spacing) {
        const pts = [];
        for (let i = 0; i <= n; i++) pts.push(hist(t - i * lag));
        if (spacing) {
          for (let i = 1; i < pts.length; i++) {
            const a = pts[i - 1],
              b = pts[i];
            const dx = b[0] - a[0],
              dy = b[1] - a[1],
              d = Math.hypot(dx, dy) || 1;
            pts[i] = [a[0] + (dx / d) * spacing, a[1] + (dy / d) * spacing];
          }
        }
        return pts;
      },
      /** traveling wave offset along a polyline (for tails, necks, feathers): each point moves along its normal by amp*sin(phase). */
      wave(pts, t, amp = 4, wavelen = 120, speed = 1, taper = 1) {
        const n = pts.length;
        const out = [];
        let s = 0;
        for (let i = 0; i < n; i++) {
          if (i > 0) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
          const a = pts[Math.max(0, i - 1)],
            b = pts[Math.min(n - 1, i + 1)];
          let dx = b[0] - a[0],
            dy = b[1] - a[1];
          const l = Math.hypot(dx, dy) || 1;
          dx /= l;
          dy /= l;
          const k =
            amp *
            Math.sin((s / wavelen - t * speed) * TAU) *
            (taper ? Math.min(1, (i / (n - 1 || 1)) * 2) : 1);
          out.push([pts[i][0] + dy * k, pts[i][1] - dx * k]);
        }
        return out;
      },
    };
  },
});

// still-here/engine/path.js
function length(pts) {
  let L = 0;
  for (let i = 1; i < pts.length; i++)
    L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return L;
}
function cumulative(pts) {
  const c = new Float64Array(pts.length);
  for (let i = 1; i < pts.length; i++)
    c[i] = c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  return c;
}
function at(pts, s) {
  const n = pts.length;
  if (n === 0) return [0, 0, 0];
  if (n === 1) return [pts[0][0], pts[0][1], 0];
  let acc = 0;
  for (let i = 1; i < n; i++) {
    const dx = pts[i][0] - pts[i - 1][0],
      dy = pts[i][1] - pts[i - 1][1];
    const d = Math.hypot(dx, dy);
    if (acc + d >= s || i === n - 1) {
      const t = d > EPS ? Math.min(1, Math.max(0, (s - acc) / d)) : 0;
      let ang = Math.atan2(dy, dx);
      if (d <= EPS) {
        for (let j = i; j < n; j++) {
          const ex = pts[j][0] - pts[j - 1][0],
            ey = pts[j][1] - pts[j - 1][1];
          if (Math.hypot(ex, ey) > EPS) {
            ang = Math.atan2(ey, ex);
            break;
          }
        }
      }
      return [pts[i - 1][0] + dx * t, pts[i - 1][1] + dy * t, ang];
    }
    acc += d;
  }
  return [pts[n - 1][0], pts[n - 1][1], 0];
}
function resample2(pts, n) {
  n = Math.max(2, Math.floor(n));
  const m = pts.length;
  if (m === 0) return [];
  if (m === 1) return Array.from({ length: n }, () => [pts[0][0], pts[0][1]]);
  const cum = cumulative(pts);
  const L = cum[m - 1];
  const out = new Array(n);
  let j = 1;
  for (let i = 0; i < n; i++) {
    const s = (L * i) / (n - 1);
    while (j < m - 1 && cum[j] < s) j++;
    const d = cum[j] - cum[j - 1];
    const t = d > EPS ? Math.min(1, Math.max(0, (s - cum[j - 1]) / d)) : 0;
    out[i] = [
      pts[j - 1][0] + (pts[j][0] - pts[j - 1][0]) * t,
      pts[j - 1][1] + (pts[j][1] - pts[j - 1][1]) * t,
    ];
  }
  return out;
}
function offset(pts, d) {
  const n = pts.length;
  if (n < 2) return pts.map((p) => [p[0], p[1]]);
  const out = new Array(n);
  let px = 0,
    py = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0],
      dy = b[1] - a[1];
    const l = Math.hypot(dx, dy);
    if (l > EPS) {
      dx /= l;
      dy /= l;
      px = dx;
      py = dy;
    } else {
      dx = px;
      dy = py;
    }
    out[i] = [pts[i][0] + dy * d, pts[i][1] - dx * d];
  }
  return out;
}
function grow(need) {
  if (bufXY.length < need * 2) {
    const n = new Float64Array(Math.max(need * 2, bufXY.length * 2));
    n.set(bufXY);
    bufXY = n;
  }
  if (bufS.length < need) {
    const n = new Float64Array(Math.max(need, bufS.length * 2));
    n.set(bufS);
    bufS = n;
  }
}
function denseCR(K, n, closed, step) {
  const segs = closed ? n : n - 1;
  let chordSum = 0;
  for (let i = 0; i < segs; i++) {
    const j = (i + 1) % n;
    chordSum += Math.hypot(K[2 * j] - K[2 * i], K[2 * j + 1] - K[2 * i + 1]);
  }
  const est = Math.ceil((chordSum * 1.25) / (step * 0.9)) + segs * 2 + 8;
  grow(est);
  if (bufK.length < n + 1) bufK = new Float64Array(n * 2 + 2);
  const xy = bufXY,
    S = bufS,
    knotS = bufK;
  let c = 0;
  let acc = 0;
  let lx = 0,
    ly = 0;
  for (let i = 0; i < segs; i++) {
    const i1 = i,
      i2 = (i + 1) % n;
    const p1x = K[2 * i1],
      p1y = K[2 * i1 + 1],
      p2x = K[2 * i2],
      p2y = K[2 * i2 + 1];
    let p0x, p0y, p3x, p3y;
    if (closed) {
      const i0 = (i - 1 + n) % n,
        i3 = (i + 2) % n;
      p0x = K[2 * i0];
      p0y = K[2 * i0 + 1];
      p3x = K[2 * i3];
      p3y = K[2 * i3 + 1];
    } else {
      if (i > 0) {
        p0x = K[2 * (i - 1)];
        p0y = K[2 * (i - 1) + 1];
      } else {
        p0x = 2 * p1x - p2x;
        p0y = 2 * p1y - p2y;
      }
      if (i + 2 < n) {
        p3x = K[2 * (i + 2)];
        p3y = K[2 * (i + 2) + 1];
      } else {
        p3x = 2 * p2x - p1x;
        p3y = 2 * p2y - p1y;
      }
    }
    const chord = Math.hypot(p2x - p1x, p2y - p1y);
    const d0 = Math.max(1e-4, Math.sqrt(Math.hypot(p1x - p0x, p1y - p0y)));
    const d1 = Math.max(1e-4, Math.sqrt(chord));
    const d2 = Math.max(1e-4, Math.sqrt(Math.hypot(p3x - p2x, p3y - p2y)));
    const m1x = ((p1x - p0x) / d0 - (p2x - p0x) / (d0 + d1) + (p2x - p1x) / d1) * d1;
    const m1y = ((p1y - p0y) / d0 - (p2y - p0y) / (d0 + d1) + (p2y - p1y) / d1) * d1;
    const m2x = ((p2x - p1x) / d1 - (p3x - p1x) / (d1 + d2) + (p3x - p2x) / d2) * d1;
    const m2y = ((p2y - p1y) / d1 - (p3y - p1y) / (d1 + d2) + (p3y - p2y) / d2) * d1;
    const ns = Math.max(1, Math.ceil(chord / (step * 0.9)));
    knotS[i] = acc;
    for (let j = 0; j < ns; j++) {
      const t = j / ns,
        t2 = t * t,
        t3 = t2 * t;
      const h00 = 2 * t3 - 3 * t2 + 1,
        h10 = t3 - 2 * t2 + t,
        h01 = -2 * t3 + 3 * t2,
        h11 = t3 - t2;
      const x = h00 * p1x + h10 * m1x + h01 * p2x + h11 * m2x;
      const y = h00 * p1y + h10 * m1y + h01 * p2y + h11 * m2y;
      if (c > 0) acc += Math.hypot(x - lx, y - ly);
      xy[2 * c] = x;
      xy[2 * c + 1] = y;
      S[c] = acc;
      lx = x;
      ly = y;
      c++;
    }
  }
  const ie = closed ? 0 : n - 1;
  const fx = K[2 * ie],
    fy = K[2 * ie + 1];
  if (c > 0) acc += Math.hypot(fx - lx, fy - ly);
  xy[2 * c] = fx;
  xy[2 * c + 1] = fy;
  S[c] = acc;
  c++;
  knotS[segs] = acc;
  return { xy, s: S, count: c, length: acc, knotS };
}
function flatDedupe(pts, eps = 1e-3) {
  const out = new Float64Array(pts.length * 2);
  let n = 0;
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i][0],
      y = pts[i][1];
    if (n > 0 && Math.abs(x - out[2 * n - 2]) < eps && Math.abs(y - out[2 * n - 1]) < eps) continue;
    out[2 * n] = x;
    out[2 * n + 1] = y;
    n++;
  }
  return { k: out, n };
}
function smooth(pts, n, closed = false) {
  const { k, n: kn } = flatDedupe(pts);
  if (kn < 2) return pts.map((p) => [p[0], p[1]]);
  const r = denseCR(k, kn, closed, 1.5);
  const total = r.length;
  const count = n ? Math.max(2, Math.floor(n)) : Math.max(2, Math.round(total / 4) + 1);
  const out = new Array(count);
  let j = 1;
  for (let i = 0; i < count; i++) {
    const s = (total * i) / (count - 1);
    while (j < r.count - 1 && r.s[j] < s) j++;
    const d = r.s[j] - r.s[j - 1];
    const t = d > EPS ? Math.min(1, Math.max(0, (s - r.s[j - 1]) / d)) : 0;
    out[i] = [
      r.xy[2 * (j - 1)] + (r.xy[2 * j] - r.xy[2 * (j - 1)]) * t,
      r.xy[2 * (j - 1) + 1] + (r.xy[2 * j + 1] - r.xy[2 * (j - 1) + 1]) * t,
    ];
  }
  return out;
}
var EPS, bufXY, bufS, bufK, path;
var init_path = __esm({
  'still-here/engine/path.js'() {
    EPS = 1e-9;
    bufXY = new Float64Array(4096);
    bufS = new Float64Array(2048);
    bufK = new Float64Array(256);
    path = { length, resample: resample2, at, offset, smooth, cumulative };
  },
});

// still-here/engine/palette.js
function resolveColor(tool, name) {
  if (typeof name === 'string' && name[0] === '#') return name;
  const table = tool === 'bp' ? BP : WAX;
  return table[name] || (tool === 'bp' ? BP.blue : WAX.black);
}
function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
var PAPER, BP, WAX;
var init_palette = __esm({
  'still-here/engine/palette.js'() {
    PAPER = '#F5F0E3';
    BP = {
      blue: '#2B4190',
      // the working ballpoint blue (layered pass)
      light: '#5A73B6',
      // one light pass
      deep: '#1C2D72',
      // pressed / grooved
      blob: '#15235A',
      // a pause blob
    };
    WAX = {
      scarlet: '#CF2A2A',
      tangerine: '#EE7A22',
      marigold: '#F3B733',
      leaf: '#6FA34A',
      deep: '#3F7D45',
      teal: '#2E8C8A',
      sky: '#8CBBDB',
      umber: '#8A5A3C',
      rose: '#E9948B',
      black: '#26221F',
      grey: '#8F8B84',
    };
  },
});

// still-here/engine/morph.js
function curveOf(m) {
  const fd = flatDedupe(m.pts);
  const k = fd.k;
  let n = fd.n;
  let closed = !!m.closed && n >= 3;
  if (closed && Math.abs(k[2 * n - 2] - k[0]) < 0.5 && Math.abs(k[2 * n - 1] - k[1]) < 0.5) n--;
  if (n < 3) closed = false;
  if (n < 2) {
    return {
      xy: Float64Array.of(k[0], k[1], k[0] + 0.3, k[1]),
      s: Float64Array.of(0, 0.3),
      count: 2,
      L: 0.3,
      knotQ: Float64Array.of(0, 1),
      closed: false,
    };
  }
  const r = denseCR(k, n, closed, 3);
  const segs = closed ? n : n - 1;
  const knotQ = new Float64Array(segs + 1);
  for (let i = 0; i <= segs; i++) knotQ[i] = r.length > 0 ? r.knotS[i] / r.length : 0;
  return {
    xy: r.xy.slice(0, 2 * r.count),
    s: r.s.slice(0, r.count),
    count: r.count,
    L: r.length,
    knotQ,
    closed,
  };
}
function sampleAt(c, qs) {
  const out = new Float64Array(qs.length * 2);
  let j = 1;
  const { xy, s, count, L } = c;
  for (let i = 0; i < qs.length; i++) {
    const t = qs[i] * L;
    while (j < count - 1 && s[j] < t) j++;
    const d = s[j] - s[j - 1];
    const f = d > 1e-9 ? clamp01((t - s[j - 1]) / d) : 0;
    out[2 * i] = xy[2 * (j - 1)] + (xy[2 * j] - xy[2 * (j - 1)]) * f;
    out[2 * i + 1] = xy[2 * (j - 1) + 1] + (xy[2 * j + 1] - xy[2 * (j - 1) + 1]) * f;
  }
  return out;
}
function mixColor(tool, ca, cb, t) {
  const a = hexToRgb(resolveColor(tool, ca)),
    b = hexToRgb(resolveColor(tool, cb));
  const c = a.map((v, i) => Math.round(lerp(v, b[i], t)));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}
function groupByKey(list, keyOf) {
  const g = /* @__PURE__ */ new Map();
  list.forEach((m, i) => {
    const k = keyOf(m);
    if (k) {
      if (!g.has(k)) g.set(k, []);
      g.get(k).push(i);
    }
  });
  return g;
}
function pairUp(A, B, o) {
  const pairs = [];
  const usedA = /* @__PURE__ */ new Set(),
    usedB = /* @__PURE__ */ new Set();
  if (o.pair)
    for (const [ia, ib] of o.pair) {
      if (A[ia] && B[ib] && !usedA.has(ia) && !usedB.has(ib)) {
        pairs.push([ia, ib]);
        usedA.add(ia);
        usedB.add(ib);
      }
    }
  const km = o.keymap || {};
  const gA = groupByKey(A, (m) => (m.key ? (km[m.key] ?? m.key) : ''));
  const gB = groupByKey(B, (m) => m.key || '');
  const cx = (m) => centroid(m.pts)[0];
  for (const [k, ia] of gA) {
    const ib = gB.get(k);
    if (!ib) continue;
    const la = ia.filter((i) => !usedA.has(i)).sort((x, y) => cx(A[x]) - cx(A[y]) || x - y);
    const lb = ib.filter((i) => !usedB.has(i)).sort((x, y) => cx(B[x]) - cx(B[y]) || x - y);
    const n = Math.min(la.length, lb.length);
    for (let i = 0; i < n; i++) {
      pairs.push([la[i], lb[i]]);
      usedA.add(la[i]);
      usedB.add(lb[i]);
    }
  }
  if (A.length === 1 && B.length === 1 && pairs.length === 0) {
    pairs.push([0, 0]);
    usedA.add(0);
    usedB.add(0);
  }
  return { pairs, usedA, usedB };
}
function morphPair(a, b, u, o) {
  const ca = curveOf(a),
    cb = curveOf(b);
  const bothClosed = ca.closed && cb.closed;
  const N = Math.min(o.maxN ?? 260, Math.max(o.minN ?? 24, Math.round(Math.max(ca.L, cb.L) / 8)));
  let qs;
  if (bothClosed) {
    qs = new Float64Array(Math.max(N, 32) + 1);
    for (let i = 0; i < qs.length; i++) qs[i] = i / (qs.length - 1);
  } else {
    const set = [];
    for (let i = 0; i < N; i++) set.push(i / (N - 1));
    for (const q of ca.knotQ) set.push(q);
    for (const q of cb.knotQ) set.push(q);
    set.sort((x, y) => x - y);
    const outq = [];
    for (const q of set) if (!outq.length || q - outq[outq.length - 1] > 12e-4) outq.push(q);
    qs = Float64Array.from(outq);
  }
  const PA = sampleAt(ca, qs);
  let PB = sampleAt(cb, qs);
  const n = qs.length;
  if (bothClosed) {
    const m = n - 1;
    let best = Infinity,
      bk = 0,
      brev = false;
    for (const rev3 of [false, true]) {
      for (let k = 0; k < m; k += Math.max(1, Math.floor(m / 64))) {
        let cost = 0;
        for (let i = 0; i < m; i += 2) {
          const j = rev3 ? (((k - i) % m) + m) % m : (k + i) % m;
          const dx = PA[2 * i] - PB[2 * j],
            dy = PA[2 * i + 1] - PB[2 * j + 1];
          cost += dx * dx + dy * dy;
        }
        cost *= 1 + 0.06 * (Math.min(k, m - k) / m);
        if (cost < best) {
          best = cost;
          bk = k;
          brev = rev3;
        }
      }
    }
    const R3 = new Float64Array(2 * n);
    for (let i = 0; i < m; i++) {
      const j = brev ? (((bk - i) % m) + m) % m : (bk + i) % m;
      R3[2 * i] = PB[2 * j];
      R3[2 * i + 1] = PB[2 * j + 1];
    }
    R3[2 * m] = R3[0];
    R3[2 * m + 1] = R3[1];
    PB = R3;
  }
  const seedA = seedOf(a),
    seedB = seedOf(b);
  const wave = Math.min(0.6, Math.max(0, o.wave ?? 0.25));
  const bulge = o.arc ?? 0.14;
  const sgn = rand2(seedA, seedB) < 0.5 ? -1 : 1;
  const blend2 = Math.min(1, wave / 0.15);
  const pts = new Array(n);
  for (let i = 0; i < n; i++) {
    const q = qs[i];
    const r = wave > 0 ? clamp01((u - wave * q) / (1 - wave)) : u;
    const v = wave > 0 ? lerp(r, smooth2(r), blend2) : u;
    const ax = PA[2 * i],
      ay = PA[2 * i + 1],
      bx = PB[2 * i],
      by = PB[2 * i + 1];
    const dx = bx - ax,
      dy = by - ay;
    const dl = Math.hypot(dx, dy);
    const bo = dl > 1e-6 ? (sgn * bulge * dl * Math.sin(Math.PI * v)) / dl : 0;
    pts[i] = [ax + dx * v + dy * bo, ay + dy * v - dx * bo];
  }
  const w = lerp(a.w ?? (a.tool === 'wax' ? 26 : 3), b.w ?? (b.tool === 'wax' ? 26 : 3), u);
  const p = lerp(a.p ?? 0.6, b.p ?? 0.6, u);
  const ra = Array.isArray(a.reveal) ? a.reveal : [0, 1],
    rb = Array.isArray(b.reveal) ? b.reveal : [0, 1];
  const reveal2 = [lerp(ra[0], rb[0], u), lerp(ra[1], rb[1], u)];
  const aa = a.alpha ?? 1,
    ab = b.alpha ?? 1;
  const base = {
    pts,
    w,
    p,
    reveal: reveal2,
    boil: lerp(a.boil ?? 1, b.boil ?? 1, u),
    hand: lerp(a.hand ?? 1, b.hand ?? 1, u),
    z: lerp(a.z ?? (a.tool === 'wax' ? -10 : 0), b.z ?? (b.tool === 'wax' ? -10 : 0), u),
    closed: bothClosed,
    seed: seedA,
    seedB,
    mix: u,
    key: a.key || b.key || '',
    hud: !!(a.hud || b.hud),
  };
  const colA = a.color ?? (a.tool === 'wax' ? 'black' : 'blue'),
    colB = b.color ?? (b.tool === 'wax' ? 'black' : 'blue');
  if (a.tool === b.tool) {
    return [{ ...base, tool: a.tool, color: mixColor(a.tool, colA, colB, u), alpha: lerp(aa, ab, u) }];
  }
  const fa = clamp01(1.6 * (1 - u)),
    fb = clamp01(1.6 * u);
  return [
    {
      ...base,
      tool: a.tool,
      color: colA,
      w: a.w ?? (a.tool === 'wax' ? 26 : 3),
      p: a.p ?? 0.6,
      alpha: aa * fa,
    },
    {
      ...base,
      tool: b.tool,
      color: colB,
      w: b.w ?? (b.tool === 'wax' ? 26 : 3),
      p: b.p ?? 0.6,
      alpha: ab * fb,
      key: base.key ? base.key + '~b' : '',
      seed: seedB,
      seedB,
      mix: 0,
    },
  ];
}
function morph(A, B, u, o = {}) {
  const la = flatten(A),
    lb = flatten(B);
  if (!(u > 0)) return la.map((m) => ({ ...m }));
  if (u >= 1) return lb.map((m) => ({ ...m }));
  const { pairs, usedA, usedB } = pairUp(la, lb, o);
  const pairOfA = new Map(pairs.map(([ia, ib]) => [ia, ib]));
  const out = [];
  la.forEach((a, ia) => {
    if (pairOfA.has(ia)) {
      out.push(...morphPair(a, lb[pairOfA.get(ia)], u, o));
      return;
    }
    const d = 0.15 * rand2(seedOf(a), 601 + ia);
    const k = smooth2((u - d) / (0.8 - d));
    const r = Array.isArray(a.reveal) ? a.reveal : [0, 1];
    const fade2 = 1 - clamp01((u - 0.7) / 0.3);
    out.push({ ...a, reveal: [r[0], r[0] + (r[1] - r[0]) * (1 - k)], alpha: (a.alpha ?? 1) * fade2 });
  });
  lb.forEach((b, ib) => {
    if (usedB.has(ib)) return;
    const d = 0.15 * rand2(seedOf(b), 701 + ib);
    const k = smooth2((u - 0.3 - d) / (0.7 - d));
    if (k <= 0) return;
    const r = Array.isArray(b.reveal) ? b.reveal : [0, 1];
    out.push({ ...b, reveal: [r[0], r[0] + (r[1] - r[0]) * k] });
  });
  return out;
}
var clamp01, smooth2, lerp;
var init_morph = __esm({
  'still-here/engine/morph.js'() {
    init_path();
    init_marks();
    init_rng();
    init_palette();
    clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
    smooth2 = (t) => {
      t = clamp01(t);
      return t * t * (3 - 2 * t);
    };
    lerp = (a, b, t) => a + (b - a) * t;
  },
});

// still-here/engine/ease.js
var clamp012,
  lerp2,
  map,
  cin,
  cout,
  cinout,
  inOutSine,
  smooth3,
  outBack,
  outElastic,
  spring,
  bump,
  ease;
var init_ease = __esm({
  'still-here/engine/ease.js'() {
    clamp012 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
    lerp2 = (a, b, t) => a + (b - a) * t;
    map = (x, a, b, c, d) => c + ((x - a) / (b - a)) * (d - c);
    cin = (t) => {
      t = clamp012(t);
      return t * t * t;
    };
    cout = (t) => {
      t = clamp012(t);
      const u = 1 - t;
      return 1 - u * u * u;
    };
    cinout = (t) => {
      t = clamp012(t);
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    };
    inOutSine = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp012(t));
    smooth3 = (t) => {
      t = clamp012(t);
      return t * t * (3 - 2 * t);
    };
    outBack = (t, k = 1.70158) => {
      t = clamp012(t);
      const c3 = k + 1,
        u = t - 1;
      return 1 + c3 * u * u * u + k * u * u;
    };
    outElastic = (t, period = 0.32) => {
      if (t <= 0) return 0;
      if (t >= 1) return 1;
      return Math.pow(2, -10 * t) * Math.sin(((t - period / 4) * (2 * Math.PI)) / period) + 1;
    };
    spring = (t, k = 14, d = 0.45) => {
      if (t <= 0) return 0;
      if (d >= 1) return 1 - Math.exp(-k * t) * (1 + k * t);
      const w = k * Math.sqrt(1 - d * d);
      return 1 - Math.exp(-d * k * t) * (Math.cos(w * t) + ((d * k) / w) * Math.sin(w * t));
    };
    bump = (t) => Math.sin(Math.PI * clamp012(t));
    ease = {
      in: cin,
      out: cout,
      inOut: cinout,
      inOutSine,
      outBack,
      outElastic,
      spring,
      smooth: smooth3,
      bump,
      clamp01: clamp012,
      lerp: lerp2,
      map,
      clamp: (x, a, b) => (x < a ? a : x > b ? b : x),
      // gentle extras
      inQuad: (t) => {
        t = clamp012(t);
        return t * t;
      },
      outQuad: (t) => {
        t = clamp012(t);
        return 1 - (1 - t) * (1 - t);
      },
      inOutQuad: (t) => {
        t = clamp012(t);
        return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      },
      step: (x, edge) => (x < edge ? 0 : 1),
    };
  },
});

// still-here/engine/camera.js
function makeCam(o) {
  o = o || {};
  return { x: o.x ?? 540, y: o.y ?? 540, z: o.z ?? 1, rot: o.rot ?? 0, shake: o.shake ?? 0 };
}
function lerpCam(a, b, t) {
  const za = Math.max(1e-3, a.z ?? 1),
    zb = Math.max(1e-3, b.z ?? 1);
  return {
    x: lerp2(a.x ?? 540, b.x ?? 540, t),
    y: lerp2(a.y ?? 540, b.y ?? 540, t),
    z: Math.exp(lerp2(Math.log(za), Math.log(zb), t)),
    rot: lerp2(a.rot ?? 0, b.rot ?? 0, t),
    shake: lerp2(a.shake ?? 0, b.shake ?? 0, t),
  };
}
function handheld(f, amp = 1, seed = 0) {
  const t = f / 24;
  return {
    x: amp * 1.6 * noise1(t * 0.35, seed * 2 + 1),
    y: amp * 1.6 * noise1(t * 0.31 + 7.3, seed * 2 + 2),
  };
}
function shakeOffset(f, shake) {
  if (!shake) return [0, 0];
  return [(rand2(f, 9001) * 2 - 1) * shake, (rand2(f, 9002) * 2 - 1) * shake];
}
function screenMatrix(cam2, size, f = 0) {
  const c = makeCam(cam2);
  const k = size / 1080;
  const cos = Math.cos(c.rot),
    sin = Math.sin(c.rot);
  const [shx, shy] = shakeOffset(f, c.shake);
  const z = c.z;
  const a = z * cos * k,
    b = z * sin * k,
    cc = -z * sin * k,
    d = z * cos * k;
  const e = (CENTER + shx - z * (cos * c.x - sin * c.y)) * k;
  const g = (CENTER + shy - z * (sin * c.x + cos * c.y)) * k;
  return { a, b, c: cc, d, e, f: g, scale: k, z };
}
function worldToScreen(cam2, x, y, size = 1080, f = 0) {
  const m = screenMatrix(cam2, size, f);
  return [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f];
}
function screenToWorld(cam2, sx, sy, size = 1080) {
  const m = screenMatrix({ ...makeCam(cam2), shake: 0 }, size, 0);
  const det = m.a * m.d - m.b * m.c;
  const px = sx - m.e,
    py = sy - m.f;
  return [(m.d * px - m.c * py) / det, (-m.b * px + m.a * py) / det];
}
var CENTER, defaultCam, cam;
var init_camera = __esm({
  'still-here/engine/camera.js'() {
    init_rng();
    init_ease();
    CENTER = 540;
    defaultCam = () => makeCam();
    cam = {
      make: makeCam,
      default: defaultCam,
      lerp: lerpCam,
      handheld,
      shake: shakeOffset,
      worldToScreen,
      screenToWorld,
    };
  },
});

// still-here/engine/index.js
var M;
var init_engine = __esm({
  'still-here/engine/index.js'() {
    init_build();
    init_morph();
    init_rng();
    init_ease();
    init_path();
    init_camera();
    init_marks();
    init_palette();
    M = {
      // strokes
      line,
      loop,
      ellipse,
      circle,
      dot,
      arc: arc2,
      // tone
      hatch,
      cross,
      scribble,
      stipple,
      sweep,
      // lettering
      text,
      // combinators
      merge,
      xf,
      reveal,
      fade,
      key,
      morph,
      // randomness
      rng,
      noise1,
      noise2,
      hash,
      hashStr,
      // maths
      ease,
      path,
      iso,
      // extras (not in ENGINE_API.md)
      bounds,
      cam,
      palette: { PAPER, BP, WAX, resolve: resolveColor },
    };
  },
});

// still-here/creatures/egg.js
var egg_exports = {};
__export(egg_exports, {
  actions: () => actions3,
  clipAbove: () => clipAbove,
  crayonFill: () => crayonFill,
  densify: () => densify,
  egg: () => egg,
  eggRim: () => eggRim,
  eyeball: () => eyeball,
  fillEllipse: () => fillEllipse,
  nestEgg: () => nestEgg,
  popArc: () => popArc,
  rotPt: () => rotPt,
  sheet: () => sheet,
  shellCap: () => shellCap,
  shellCapPoly: () => shellCapPoly,
  spiralFill: () => spiralFill,
  strip: () => strip,
  strip_chip: () => strip_chip,
  strip_full: () => strip_full,
  strip_jiggle: () => strip_jiggle,
  strip_lid: () => strip_lid,
});
function densify(pts, step = 6) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.ceil(d / step));
    for (let j = 1; j <= n; j++)
      out.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n]);
  }
  return out;
}
function clipAbove(marks, rim) {
  const yAt =
    typeof rim === 'number'
      ? () => rim
      : (x) => {
          if (x <= rim[0][0]) return rim[0][1];
          for (let i = 1; i < rim.length; i++)
            if (x <= rim[i][0]) {
              const a = rim[i - 1],
                b = rim[i],
                t = (x - a[0]) / (b[0] - a[0] || 1);
              return a[1] + (b[1] - a[1]) * t;
            }
          return rim[rim.length - 1][1];
        };
  const out = [];
  for (const m of marks) {
    if (!m || !m.pts) continue;
    let pts = densify(m.closed ? m.pts.concat([m.pts[0]]) : m.pts, 5);
    if (pts.length < 2) continue;
    const inside = (p) => p[1] < yAt(p[0]);
    let cur = [];
    let n = 0;
    const flush = () => {
      if (cur.length >= 2)
        out.push({
          ...m,
          pts: cur,
          closed: false,
          key: m.key ? (n++ ? `${m.key}~${n}` : m.key) : void 0,
          reveal: void 0,
          ...(m.reveal ? { reveal: m.reveal } : {}),
        });
      cur = [];
    };
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (inside(p)) {
        if (!cur.length && i > 0) {
          const a = pts[i - 1],
            da = yAt(a[0]) - a[1],
            db = yAt(p[0]) - p[1];
          const t = da / (da - db || 1e-6);
          cur.push([a[0] + (p[0] - a[0]) * clamp013(t), a[1] + (p[1] - a[1]) * clamp013(t)]);
        }
        cur.push(p);
      } else if (cur.length) {
        const a = pts[i - 1],
          da = yAt(a[0]) - a[1],
          db = yAt(p[0]) - p[1];
        const t = da / (da - db || 1e-6);
        cur.push([a[0] + (p[0] - a[0]) * clamp013(t), a[1] + (p[1] - a[1]) * clamp013(t)]);
        flush();
      }
    }
    flush();
  }
  for (const m of out) if (m.key === void 0) delete m.key;
  for (const m of out) if (m.reveal === void 0) delete m.reveal;
  return out;
}
function chordsAt(polys, v) {
  const xs = [];
  for (const uv of polys) {
    for (let i = 0, j = uv.length - 1; i < uv.length; j = i++) {
      const y0 = uv[j][1],
        y1 = uv[i][1];
      if ((y0 <= v && v < y1) || (y1 <= v && v < y0))
        xs.push(uv[j][0] + ((v - y0) / (y1 - y0)) * (uv[i][0] - uv[j][0]));
    }
  }
  xs.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i + 1 < xs.length; i += 2) out.push([xs[i], xs[i + 1]]);
  return out;
}
function fillEllipse(cx, cy, rx, ry, o = {}) {
  const A = (o.angle ?? 25) * DEG3,
    ca = Math.cos(A),
    sa = Math.sin(A);
  const rot = o.rot ?? 0,
    cr = Math.cos(rot),
    sr = Math.sin(rot);
  const toUV = ([x, y]) => [x * ca + y * sa, -x * sa + y * ca];
  const ring2 = (rr1, rr2, cx0, cy0, n) => {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU4;
      const ex = rr1 * Math.cos(a),
        ey = rr2 * Math.sin(a);
      pts.push(toUV([cx0 + ex * cr - ey * sr, cy0 + ex * sr + ey * cr]));
    }
    return pts;
  };
  const polys = [ring2(rx, ry, cx, cy, 28)];
  for (const h of o.holes || (o.hole ? [o.hole] : [])) polys.push(ring2(h[2], h[2], h[0], h[1], 14));
  let vmin = Infinity,
    vmax = -Infinity;
  for (const p of polys[0]) {
    if (p[1] < vmin) vmin = p[1];
    if (p[1] > vmax) vmax = p[1];
  }
  const gap = o.gap ?? 2.7;
  const seed = o.seed ?? 1;
  const r = M.rng(seed);
  const chains = [];
  let open = [];
  const back = ([pu, pv]) => [pu * ca - pv * sa, pu * sa + pv * ca];
  let v = vmin + gap * 0.5;
  let prevN = 0;
  let row = 0;
  while (v < vmax) {
    const iv = chordsAt(polys, v);
    const n = Math.min(2, iv.length);
    if (n !== prevN) {
      for (const c of open) if (c.pts.length >= 2) chains.push(c.pts);
      open = [];
      for (let k = 0; k < n; k++) open.push({ pts: [], side: (row + k) % 2 });
    }
    for (let k = 0; k < n; k++) {
      const c = open[k];
      const [a0, b0] = iv[k];
      const a = a0 + (r() - 0.35) * gap * 0.9,
        b = b0 - (r() - 0.35) * gap * 0.9;
      const vv = v + (r() - 0.5) * gap * 0.3;
      if (b - a < 0.6) continue;
      if (c.side === 0) c.pts.push(back([a, vv]), back([b, vv]));
      else c.pts.push(back([b, vv]), back([a, vv]));
      c.side = 1 - c.side;
    }
    prevN = n;
    v += gap * (0.85 + 0.3 * r());
    row++;
  }
  for (const c of open) if (c.pts.length >= 2) chains.push(c.pts);
  return chains.map((pts, i) =>
    M.line(
      pts,
      o.tool === 'wax'
        ? {
            tool: 'wax',
            color: o.color ?? 'marigold',
            w: o.w ?? 10,
            p: o.p ?? 0.6,
            hand: o.hand ?? 0.5,
            boil: 0.6,
            key: o.key ? `${o.key}.${i}` : void 0,
            seed: (seed * 31 + i * 7 + 5) | 0,
          }
        : {
            w: o.w ?? 3,
            p: o.p ?? 0.75,
            hand: o.hand ?? 0.1,
            boil: 0.25,
            key: o.key ? `${o.key}.${i}` : void 0,
            seed: (seed * 31 + i * 7 + 5) | 0,
            z: o.z ?? 0,
          },
    ),
  );
}
function crayonFill(poly, o = {}) {
  const r = M.rng((o.seed ?? 1) * 7 + 3);
  const gap = o.gap ?? 14;
  const off = o.off ?? [0, 0];
  const out = [];
  const pass = (angleDeg, gp, mode, tag) => {
    const A = angleDeg * DEG3,
      ca = Math.cos(A),
      sa = Math.sin(A);
    const toUV = ([x, y]) => [x * ca + y * sa, -x * sa + y * ca];
    const back = ([u, v2]) => [u * ca - v2 * sa + off[0], u * sa + v2 * ca + off[1]];
    const uv = poly.map(toUV);
    let vmin = Infinity,
      vmax = -Infinity;
    for (const p of uv) {
      if (p[1] < vmin) vmin = p[1];
      if (p[1] > vmax) vmax = p[1];
    }
    let v = vmin + gp * (0.25 + 0.45 * r());
    const ch = o.chain ?? [3, 6];
    const newLim = () => ch[0] + Math.floor(r() * (ch[1] - ch[0] + 1));
    let cur = [],
      side = 0,
      rows = 0,
      lim = newLim();
    const flush = () => {
      if (cur.length >= 2) out.push({ pts: cur, tag });
      cur = [];
      side = 0;
      rows = 0;
      lim = newLim();
    };
    while (v < vmax) {
      const iv = chordsAt([uv], v);
      let best = null;
      for (const c of iv) if (!best || c[1] - c[0] > best[1] - best[0]) best = c;
      if (best && best[1] - best[0] > 3) {
        const L = best[1] - best[0];
        if (r() < (mode === 'cross' ? 0 : (o.skip ?? 0.1))) {
          flush();
        } else {
          const ins = o.inset ?? 0.3;
          const a = best[0] + L * ins * r() * r() * 1.6,
            b = best[1] - L * ins * r() * r() * 1.6;
          const sl = (r() - 0.5) * gp * 0.7;
          const p0 = [a, v - sl],
            p1 = [b, v + sl];
          if (side === 0) cur.push(back(p0), back(p1));
          else cur.push(back(p1), back(p0));
          side = 1 - side;
          rows++;
          if (rows >= lim || r() < 0.07) flush();
        }
      }
      v += gp * (0.7 + 0.75 * r());
    }
    flush();
  };
  pass(o.angle ?? 60, gap, 'main', 'm');
  if (o.cross) {
    const n0 = out.length;
    pass((o.angle ?? 60) + 65 + 25 * r(), gap * 3.4, 'cross', 'x');
    for (let i = out.length - 1; i >= n0 + 2; i--) out.splice(i, 1);
  }
  const col = o.color ?? 'marigold';
  return out.map((c, i) =>
    M.line(c.pts, {
      tool: 'wax',
      color: col,
      w: (o.w ?? 14) * (c.tag === 'x' ? 0.8 : 1),
      p: (o.p ?? 0.5) * (c.tag === 'x' ? 0.75 : 0.85 + 0.3 * r()),
      hand: 0.8,
      key: o.key ? `${o.key}.${i}` : void 0,
      seed: ((o.seed ?? 1) * 37 + i * 11 + 9) | 0,
    }),
  );
}
function spiralFill(cx, cy, rx, ry, o = {}) {
  const rot = o.rot ?? 0,
    cr = Math.cos(rot),
    sr = Math.sin(rot);
  const pitch = (o.pitch ?? 2.3) * (Math.max(rx, ry) < 15 ? 0.82 : 1);
  const turns = Math.max(1.2, Math.max(rx, ry) / pitch);
  const a0 = o.start ?? 0.9;
  const sd = (o.seed ?? 1) * 3.1;
  const pieces = [];
  let cur = [];
  const holes = o.holes || [];
  const steps = Math.ceil(turns * 22);
  const big = Math.max(rx, ry);
  const inHole = (p) => {
    for (const h of holes) if (Math.hypot(p[0] - h[0], p[1] - h[1]) < h[2]) return true;
    return false;
  };
  const put = (p) => {
    if (inHole(p)) {
      if (cur.length >= 2) pieces.push(cur);
      cur = [];
    } else cur.push(p);
  };
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const a = a0 - (u + 0.012 * Math.sin(u * 17 + sd)) * turns * TAU4;
    const k = (1 - u * 0.97) * (1 + 0.035 * M.noise1(u * 5.5, sd) + 0.02 * Math.sin(a * 2 + sd));
    const drift = u * u * big * 0.14;
    const ex = rx * k * Math.cos(a) + drift * 0.9,
      ey = ry * k * Math.sin(a) - drift * 0.5;
    put([cx + ex * cr - ey * sr, cy + ex * sr + ey * cr]);
  }
  if (cur.length >= 2) pieces.push(cur);
  cur = [];
  const marks = pieces.map((pts, i) =>
    M.line(pts, {
      w: o.w ?? 3.4,
      p: o.p ?? 0.9,
      hand: 0.1,
      boil: 0.25,
      key: o.key ? `${o.key}.${i}` : void 0,
      seed: ((o.seed ?? 1) * 17 + i * 5) | 0,
    }),
  );
  if (big > 6) {
    const z = [];
    const an = 0.5 + 0.35 * Math.sin(sd);
    const rz = M.rng(Math.floor(sd * 10) + 5);
    for (let j = 0; j < 3; j++) {
      const t = j / 2;
      const yy = (0.34 + 0.5 * t + 0.06 * (rz() - 0.5)) * ry,
        half = Math.sqrt(Math.max(0, 1 - (yy / ry) ** 2)) * rx * (0.55 + 0.4 * rz());
      const s = j % 2 ? -1 : 1;
      const pa = [s * half * 0.9, yy],
        pb = [-s * half * (0.6 + 0.4 * rz()), yy + 1.6 * (j % 2 ? 1 : -1)];
      for (let q = 0; q <= 8; q++) {
        const tt = q / 8,
          ex = pa[0] + (pb[0] - pa[0]) * tt,
          ey = pa[1] + (pb[1] - pa[1]) * tt;
        const ea = ex * Math.cos(an * 0.2) - ey * Math.sin(an * 0.2),
          eb = ex * Math.sin(an * 0.2) + ey * Math.cos(an * 0.2);
        z.push([cx + ea * cr - eb * sr, cy + ea * sr + eb * cr]);
      }
    }
    let seg2 = [];
    const segs = [];
    for (const p of z) {
      if (inHole(p)) {
        if (seg2.length >= 2) segs.push(seg2);
        seg2 = [];
      } else seg2.push(p);
    }
    if (seg2.length >= 2) segs.push(seg2);
    segs.forEach((pts, i) =>
      marks.push(
        M.line(pts, {
          w: (o.w ?? 3.4) * 0.85,
          p: (o.p ?? 0.9) * 0.62,
          hand: 0.15,
          boil: 0.25,
          key: o.key ? `${o.key}.z${i}` : void 0,
          seed: ((o.seed ?? 1) * 19 + i * 7 + 3) | 0,
        }),
      ),
    );
  }
  return marks;
}
function eyeball(o) {
  const { cx, cy, r } = o;
  const rot = o.rot ?? 0;
  const key2 = o.key ?? 'eye';
  const seed = o.seed ?? 3;
  const open = clamp013(o.open ?? 1);
  const look = o.look ?? [0, 0];
  const faint = o.faint ?? 0;
  const P = (x, y) => rotPt([cx + x, cy + y], rot, [cx, cy]);
  const wRing = 3.2 - 0.6 * faint;
  const pRing = 0.78 - 0.3 * faint;
  const out = [];
  if ((o.squeeze ?? 0) > 0.35) {
    const q = o.flipX ? -1 : 1;
    out.push(
      M.line(
        [
          P(-r * 0.75 * q, -r * 0.62),
          P(-r * 0.2 * q, -r * 0.3),
          P(r * 0.6 * q, 0),
          P(-r * 0.2 * q, r * 0.3),
          P(-r * 0.75 * q, r * 0.62),
        ],
        { w: 3.6, p: 0.85, key: `${key2}.ring`, seed: seed + 1 },
      ),
    );
    return out;
  }
  if ((o.happy ?? 0) > 0.35) {
    const q = o.flipX ? -1 : 1;
    out.push(
      M.line(
        [
          P(-r * 0.9, r * 0.38),
          P(-r * 0.4, -r * 0.2),
          P(0, -r * 0.46),
          P(r * 0.45, -r * 0.2),
          P(r * 0.92, r * 0.36),
        ],
        { w: 3.6, p: 0.86 - 0.3 * faint, key: `${key2}.ring`, seed: seed + 1 },
      ),
    );
    out.push(
      M.line([P(r * 0.95 * q, r * 0.38), P(r * 1.15 * q, r * 0.6)], {
        w: 2.6,
        p: 0.6,
        key: `${key2}.lash`,
        seed: seed + 9,
      }),
    );
    return out;
  }
  if (open < 0.16) {
    const q = o.flipX ? -1 : 1;
    out.push(
      M.line(
        [
          P(-r * 0.95, -r * 0.05),
          P(-r * 0.45, r * 0.32),
          P(r * 0.15, r * 0.4),
          P(r * 0.7, r * 0.2),
          P(r * 1, -r * 0.12),
        ],
        { w: 3.4, p: 0.8 - 0.3 * faint, key: `${key2}.ring`, seed: seed + 1 },
      ),
    );
    out.push(
      M.line([P(-r * 0.95 * q, -r * 0.05), P(-r * 1.2 * q, -r * 0.3)], {
        w: 2.6,
        p: 0.6,
        key: `${key2}.lash`,
        seed: seed + 9,
      }),
    );
    return out;
  }
  const oy = 0.16 + 0.84 * smooth5((open - 0.16) / 0.6);
  const lid = o.lid ?? 0;
  const ry = r * oy;
  out.push(M.ellipse(cx, cy, r, ry, { rot, w: wRing, p: pRing, key: `${key2}.ring`, seed: seed + 2 }));
  if (faint < 0.5 && r > 9)
    out.push(
      M.ellipse(cx + 1.4, cy + 0.9, r + 2.2, ry + 2, {
        rot,
        turns: 0.62,
        start: 0.9 + seed * 0.13,
        w: 2.4,
        p: 0.34,
        key: `${key2}.ring2`,
        seed: seed + 3,
      }),
    );
  const pf = o.pupil ?? 0.62;
  const pr = r * pf;
  const pxr = Math.max(pr * 0.5, pr),
    pyr = pr * Math.min(1, oy * 1.05);
  const offx = look[0] * (r - pr) * 0.82,
    offy = look[1] * (ry - pyr) * 0.82;
  const pc = P(offx, offy);
  const hl = o.hl !== false && oy > 0.5;
  const holeR = pr * 0.37;
  const holes = hl
    ? [
        [...rotPt([pc[0] + pr * 0.38, pc[1] - pyr * 0.42], rot, pc), holeR],
        ...(r > 14 ? [[...rotPt([pc[0] - pr * 0.42, pc[1] + pyr * 0.5], rot, pc), holeR * 0.42]] : []),
      ]
    : void 0;
  if (faint < 0.5 && o.iris !== false && oy > 0.35) {
    const rr = (pr + r) / 2 + 0.5,
      iw = Math.max(7, (r - pr) * 0.95);
    out.push(
      M.ellipse(cx + 1.4, cy + 1.1, rr, Math.max(2, rr * oy), {
        rot,
        tool: 'wax',
        color: o.irisColor ?? 'marigold',
        w: iw,
        p: 0.66,
        turns: 1.14,
        start: seed * 0.9,
        key: `${key2}.iris`,
        seed: seed + 21,
        hand: 0.5,
      }),
    );
  }
  out.push(
    ...spiralFill(pc[0], pc[1], pxr, pyr, {
      rot,
      pitch: r > 24 ? 1.9 : 1.55,
      start: seed * 0.7,
      holes,
      seed: seed + 11,
      key: `${key2}.pupil`,
      p: 0.9 - 0.35 * faint,
      w: r > 24 ? 3.8 : 3.4,
    }),
  );
  if (lid > 0.02) {
    const ly = -ry + lid * ry * 1.15;
    const half = Math.sqrt(Math.max(0, 1 - (ly / ry) ** 2)) * r;
    out.push(
      M.line([P(-half - 3, ly + 1), P(0, ly + 3), P(half + 3, ly - 2)], {
        w: 3.8,
        p: 0.85,
        key: `${key2}.lid`,
        seed: seed + 15,
      }),
    );
  }
  return out;
}
function popArc(p, height = 110, turns = 1) {
  const q = clamp013(p);
  if (q <= 0 || q >= 1) return { dy: 0, rot: 0, squash: 1 };
  const up = 4 * q * (1 - q);
  const dy = -height * up;
  const rot = TAU4 * turns * E3.inOut(clamp013((q - 0.06) / 0.86));
  const land = clamp013((q - 0.9) / 0.1);
  const squash = 1 - 0.14 * Math.sin(Math.PI * land);
  return { dy, rot, squash };
}
function shellXY(th, k = 1) {
  const s = Math.sin(th),
    c = Math.cos(th);
  const wob2 = 1 + 0.011 * Math.sin(3 * th + 1.1) + 8e-3 * Math.sin(5 * th + 2.3);
  const taper = 1 + TAPER * s;
  return [RX * k * c * taper * wob2, CY + RY * k * s * wob2];
}
function shellArc(t0, t1, n, k = 1) {
  const pts = [];
  for (let i = 0; i < n; i++) pts.push(shellXY(t0 + ((t1 - t0) * i) / (n - 1), k));
  return pts;
}
function jag(xa, xb, baseY, amp, tooth, seed) {
  const r = M.rng(seed);
  const pts = [];
  const n = Math.max(2, Math.round(Math.abs(xb - xa) / tooth));
  let sgn = r() < 0.5 ? 1 : -1;
  for (let i = 0; i <= n; i++) {
    const x = xa + ((xb - xa) * i) / n + (i > 0 && i < n ? (r() - 0.5) * tooth * 0.3 : 0);
    if (i === 0 || i === n) {
      pts.push([x, baseY(x)]);
      continue;
    }
    if (r() > 0.28) sgn = -sgn;
    const y = baseY(x) + sgn * amp * (0.4 + 0.95 * r());
    pts.push([x - 0.7, y], [x + 0.7, y + (sgn < 0 ? 0.8 : -0.8)]);
  }
  return pts;
}
function jagDir(p0, p1, amp, tooth, seed) {
  const r = M.rng(seed);
  const dx = p1[0] - p0[0],
    dy = p1[1] - p0[1],
    L = Math.hypot(dx, dy),
    ux = dx / L,
    uy = dy / L;
  const n = Math.max(2, Math.round(L / tooth));
  const pts = [p0];
  let sgn = r() < 0.5 ? 1 : -1;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    if (i === n) {
      pts.push([p0[0] + dx * t, p0[1] + dy * t]);
      break;
    }
    if (r() > 0.25) sgn = -sgn;
    const a = amp * (0.4 + 0.95 * r()) * sgn * (1 - 0.35 * t);
    const cx = p0[0] + dx * (t + (r() - 0.5) * 0.06) - uy * a,
      cy = p0[1] + dy * (t + (r() - 0.5) * 0.06) + ux * a;
    pts.push([cx - ux * 0.7, cy - uy * 0.7], [cx + ux * 0.7, cy + uy * 0.7]);
  }
  return pts;
}
function flatArc(arc3, k) {
  return arc3.map(([x, y]) => [x, lerp5(y, crackBase(x) + 9, k)]);
}
function pathLen2(p) {
  let L = 0;
  for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
  return L;
}
function crescent(t0, t1, kIn, n = 10) {
  const outer = shellArc(t0, t1, n, 0.95);
  const inner = shellArc(t1, t0, n, kIn);
  return outer.concat(inner);
}
function tinyEnv(P) {
  const rot0 = 0.045 + (P.wobble ?? 0);
  return { rot: rot0, pivot: [0, -14] };
}
function shellMarks(P, o) {
  const lower = [],
    lid = [];
  const lidOn = o.lid > 5e-4;
  const wax2 = P.wax ?? 1;
  if (!lidOn) {
    const t0 = 2.35;
    const pts = shellArc(t0, t0 + TAU4, 26);
    lower.push(M.loop(pts, { key: 'egg.shell', w: 3.6, p: 0.86, seed: 101 }));
    lower.push(
      M.line(
        shellArc(3.55, 5.35, 12, 1.006).map(([x, y]) => [x - 2.6, y + 1.8]),
        { key: 'egg.shell2', w: 2.6, p: 0.3, seed: 102 },
      ),
    );
    lower.push(
      M.line(
        shellArc(0.45, 1.75, 8, 1.006).map(([x, y]) => [x + 2.2, y + 2.4]),
        { key: 'egg.shell2b', w: 2.4, p: 0.28, seed: 103 },
      ),
    );
  } else {
    const gap = 0.02;
    lower.push(
      M.line(shellArc(THETA_R + gap, THETA_L - gap, 22), {
        key: 'egg.shell',
        w: 3.6,
        p: 0.86,
        seed: 101,
      }),
    );
    lid.push(
      M.line(shellArc(THETA_L + gap, TAU4 + THETA_R - gap, 18), {
        key: 'egg.lid.shell',
        w: 3.6,
        p: 0.86,
        seed: 104,
      }),
    );
    lid.push(
      M.line(
        shellArc(3.75, 5.2, 8, 1.006).map(([x, y]) => [x - 2.4, y + 1.6]),
        { key: 'egg.lid.shell2', w: 2.6, p: 0.3, seed: 105 },
      ),
    );
    lower.push(
      M.line(
        shellArc(0.5, 1.7, 8, 1.006).map(([x, y]) => [x + 2.2, y + 2.4]),
        { key: 'egg.shell2b', w: 2.4, p: 0.28, seed: 103 },
      ),
    );
  }
  const put = (m, y) => (y < YC - 6 ? lid : lower).push(m);
  SPECK.forEach(([x, y, r], i) =>
    put(M.dot(x, y, r, { key: `egg.speck.${i}`, p: 0.9, seed: 200 + i }), y),
  );
  DASH.forEach(([x0, y0, x1, y1], i) =>
    put(
      M.line(
        [
          [x0, y0],
          [x1, y1],
        ],
        { key: `egg.dash.${i}`, w: 3, p: 0.7, seed: 220 + i, hand: 0.4 },
      ),
      (y0 + y1) / 2,
    ),
  );
  const shade = M.hatch(crescent(1.35, 2.72, 0.8), {
    angle: -58,
    gap: 8.5,
    len: 46,
    curve: 0.09,
    drift: 7,
    key: 'egg.shade',
    seed: 41,
    p: 0.5,
  });
  for (const m of shade) {
    const y = m.pts.reduce((s, q) => s + q[1], 0) / m.pts.length;
    put(m, y);
  }
  if (wax2 > 0) {
    const w1 = crayonFill(crescent(4.55, 6, 0.55, 8), {
      color: 'marigold',
      w: 24,
      gap: 12,
      angle: 58,
      p: 0.46 * (0.5 + 0.5 * wax2),
      key: 'egg.wax',
      seed: 53,
      off: [6, 5],
      chain: [5, 9],
      skip: 0.06,
      inset: 0.22,
    });
    for (const m of w1) {
      const y = m.pts.reduce((s, q) => s + q[1], 0) / m.pts.length;
      put(m, y);
    }
  }
  return { lower, lid };
}
function crackMarks(P, o) {
  const c = clamp013(o.crack);
  const out = [];
  if (c <= 1e-3) return out;
  const lidOn = o.lid > 5e-4;
  const grow2 = clamp013(c / 0.62);
  const open = smooth5((c - 0.5) / 0.32);
  if (!lidOn) {
    const fL = CRACK.midLen.L,
      fR = CRACK.midLen.R;
    out.push(
      M.line(CRACK.crackL, {
        key: 'egg.crack.L',
        w: 3.3,
        p: 0.85,
        seed: 301,
        reveal: [open * fL, E3.out(grow2)],
      }),
    );
    out.push(
      M.line(CRACK.crackR, {
        key: 'egg.crack.R',
        w: 3.3,
        p: 0.85,
        seed: 302,
        reveal: [open * fR, E3.out(clamp013((c - 0.04) / 0.62))],
      }),
    );
    if (open > 0.01) {
      out.push(
        M.line(CRACK.up, { key: 'egg.crack.up', w: 3.3, p: 0.85, seed: 303, reveal: [0, open] }),
      );
      out.push(
        M.line(CRACK.dn, { key: 'egg.crack.dn', w: 3.3, p: 0.85, seed: 304, reveal: [0, open] }),
      );
    }
    CRACK.br.forEach((b, i) => {
      const a = clamp013((c - 0.42 - i * 0.07) / 0.3);
      if (a > 0.01)
        out.push(
          M.line(b, {
            key: `egg.crack.br.${i}`,
            w: 2.8,
            p: 0.72,
            seed: 310 + i,
            reveal: [0, E3.out(a)],
          }),
        );
    });
  }
  return out;
}
function chipXY(p, launch) {
  const T1 = 0.62;
  const land = [launch[0] + 122, -20];
  if (p <= T1) {
    const u2 = p / T1;
    return {
      x: launch[0] + (land[0] - launch[0]) * (0.82 * u2 + 0.18 * E3.out(u2)),
      y:
        launch[1] +
        (land[1] - launch[1]) * u2 * u2 * 0.55 +
        (land[1] - launch[1]) * 0.45 * u2 -
        110 * 4 * u2 * (1 - u2),
      rot: 3 * E3.out(u2),
    };
  }
  const u = (p - T1) / (1 - T1);
  const hop1 = u < 0.55 ? 26 * Math.sin(Math.PI * (u / 0.55)) : 0;
  const hop2 = u >= 0.55 ? 9 * Math.sin(Math.PI * ((u - 0.55) / 0.45)) : 0;
  return {
    x: land[0] + 26 * E3.out(u),
    y: land[1] - hop1 - hop2,
    rot: 3 + 0.9 * E3.out(u) + 0.25 * Math.sin(u * 9) * (1 - u),
  };
}
function lidState(p) {
  const base = [0, YC + 2];
  const hinge = [THETA_L === 0 ? -110 : shellXY(THETA_L)[0] + 3, YC + 4];
  const tip = (a) => {
    const q = rotPt(base, a, hinge);
    return { cx: q[0], cy: q[1], rot: a };
  };
  if (p <= 0) return { cx: base[0], cy: base[1], rot: 0 };
  if (p < 0.3) {
    const u2 = p / 0.3;
    return tip(-1.12 * E3.outBack(u2, 1.6));
  }
  if (p < 0.44) {
    const u2 = (p - 0.3) / 0.14;
    return tip(-1.12 + 0.03 * Math.sin(u2 * 9) * (1 - u2));
  }
  const K = tip(-1.12);
  const G2 = { cx: -224, cy: -5, rot: 0.14 };
  if (p < 0.78) {
    const u2 = (p - 0.44) / 0.34;
    return {
      cx: lerp5(K.cx, G2.cx, E3.out(u2 * 0.9 + 0.1 * u2 * u2)),
      cy: lerp5(K.cy, G2.cy, E3.inQuad(u2)),
      rot: lerp5(K.rot, G2.rot - 0.12, E3.out(u2)),
    };
  }
  if (p < 0.9) {
    const u2 = (p - 0.78) / 0.12;
    return {
      cx: G2.cx - 6 * u2,
      cy: G2.cy - 20 * Math.sin(Math.PI * u2),
      rot: lerp5(G2.rot - 0.12, G2.rot + 0.06, u2),
    };
  }
  const u = (p - 0.9) / 0.1;
  return { cx: G2.cx - 6, cy: G2.cy, rot: G2.rot + 0.06 * Math.cos(u * 6) * (1 - u) + 0.02 * u };
}
function eyeForEgg(P, lid = 0) {
  const eyeAmt = clamp013(P.eye ?? 1) * (1 - clamp013(lid / 0.012));
  if (eyeAmt <= 1e-3) return [];
  const rr = R_EYE * (0.6 + 0.4 * smooth5(eyeAmt));
  const open = smooth5(eyeAmt / 0.55) * (1 - clamp013(P.blink ?? 0));
  const look = P.look ?? [0, 0];
  const cy = SPOT[1] + 1;
  return eyeball({ cx: 0, cy, r: rr, open, look, key: 'egg.eye', seed: 7, pupil: 0.72, lid: 0 });
}
function build(P, o) {
  const marks = [];
  const { rot, pivot } = tinyEnv(P);
  const sh = shellMarks(P, o);
  const layerA = [];
  layerA.push(...sh.lower);
  if (!(o.lid > 5e-4)) layerA.push(...sh.lid);
  layerA.push(...crackMarks(P, o));
  layerA.push(...eyeForEgg(P, o.lid));
  let nestFront = [];
  if ((o.nest ?? 0) > 1e-3) {
    const n = nestMarks(o.nest);
    nestFront = n.front;
    layerA.push(...n.back);
  }
  let tilted = M.xf(layerA, { rot, ox: pivot[0], oy: pivot[1] });
  if ((o.nest ?? 0) > 1e-3) {
    const rimPoly = [];
    for (let x = -200; x <= 200; x += 25) rimPoly.push([x, lerp5(0, nestRim(x), clamp013(o.nest)) - 2]);
    tilted = clipAbove(tilted, rimPoly);
    tilted.push(...nestFront);
  }
  marks.push(...tilted);
  if (o.lid > 5e-4) {
    const st = lidState(o.lid);
    const lidMarks = [...sh.lid];
    const rimCopy = [
      M.line(CRACK.outL.slice().reverse(), { key: 'egg.rim.L', w: 3.3, p: 0.85, seed: 321 }),
      M.line(CRACK.outR, { key: 'egg.rim.R', w: 3.3, p: 0.85, seed: 322 }),
      M.line(flatArc(CRACK.dn, 0.85 * smooth5(o.lid / 0.1)), {
        key: 'egg.rim.arc',
        w: 3.3,
        p: 0.85,
        seed: 323,
      }),
    ];
    const lidEdge = [
      M.line(CRACK.outL.slice().reverse(), { key: 'egg.lid.edgeL', w: 3.3, p: 0.85, seed: 331 }),
      M.line(CRACK.outR, { key: 'egg.lid.edgeR', w: 3.3, p: 0.85, seed: 332 }),
      M.line(CRACK.up, { key: 'egg.lid.arc', w: 3.3, p: 0.85, seed: 333 }),
    ];
    marks.push(...M.xf(rimCopy, { rot, ox: pivot[0], oy: pivot[1] }));
    const bc = [0, YC + 2];
    const local = M.xf(M.merge(lidMarks, lidEdge), { x: -bc[0], y: -bc[1] });
    const placed = M.xf(M.xf(local, { rot: st.rot }), { x: st.cx, y: st.cy });
    const attached = 1 - smooth5(o.lid / 0.28);
    if (!P.hideLid)
      marks.push(
        ...(attached > 0.01
          ? M.xf(placed, { rot: rot * attached, ox: pivot[0], oy: pivot[1] })
          : placed),
      );
  }
  if (o.chip > 5e-4) {
    const launchLocal = [72, YC - 22];
    const st = chipXY(clamp013(o.chip), rotPt(launchLocal, rot, pivot));
    const chip = M.loop(
      CHIP_SHAPE.map(([x, y]) => [x, y]),
      { key: 'egg.chip.0', w: 3.2, p: 0.85, seed: 341 },
    );
    const chipWax = crayonFill(CHIP_SHAPE, {
      color: 'marigold',
      w: 13,
      gap: 11,
      angle: 40,
      p: 0.46,
      key: 'egg.chip.c',
      seed: 342,
      off: [4, 3],
      skip: 0.05,
      inset: 0.15,
    });
    const dot2 = M.line(
      [
        [-9, -6],
        [8, 6],
      ],
      { key: 'egg.chip.d', w: 3.6, p: 0.85, seed: 343, hand: 0.2 },
    );
    marks.push(...M.xf(M.merge(chip, chipWax, dot2), { rot: st.rot, x: st.x, y: st.y }));
    const hp = rotPt(launchLocal, rot, pivot);
    const hole = M.xf(
      M.merge(
        M.loop(CHIP_HOLE, { key: 'egg.hole', w: 3.2, p: 0.85, seed: 345 }),
        M.hatch(
          CHIP_HOLE.map(([x, y]) => [x * 0.8, y * 0.8]),
          { angle: 62, gap: 6.5, len: 34, key: 'egg.hole.h', seed: 346, p: 0.7 },
        ),
      ),
      { rot, x: hp[0], y: hp[1] },
    );
    marks.push(...hole);
  }
  return marks;
}
function nestMarks(k) {
  const kk = clamp013(k);
  const back = [],
    front = [];
  const r = M.rng(77);
  for (let i = 0; i < 7; i++) {
    const side = i < 4 ? -1 : 1,
      j = i < 4 ? i : i - 4;
    const x0 = side * (132 + j * 14 + r() * 8);
    back.push(
      M.line(
        [
          [x0 - side * 30, -8 - r() * 8],
          [x0 - side * 6, -30 - r() * 12],
          [x0 + side * (10 + r() * 10), -52 - r() * 14 - j * 3],
        ],
        { key: `egg.nest.b${i}`, w: 3.2, p: 0.8, seed: 401 + i, reveal: [0, kk] },
      ),
    );
  }
  let n = 0;
  [0, 9, 18].forEach((dr, row) => {
    let x = -186 + r() * 16;
    while (x < 150) {
      const len = 80 + r() * 60;
      const pts = [];
      for (let q = 0; q <= 3; q++) {
        const xx = x + (len * q) / 3;
        pts.push([xx, nestRim(xx) + dr + (r() - 0.5) * 7]);
      }
      front.push(
        M.line(pts, { key: `egg.nest.f${n}`, w: 3.4, p: 0.86, seed: 421 + n, reveal: [0, kk] }),
      );
      x += len * (0.6 + r() * 0.25);
      n++;
    }
  });
  const wax2 = [];
  for (let j = 0; j < 4; j++) {
    const pts = [];
    for (let q = 0; q <= 6; q++) {
      const xx = -180 + (360 * q) / 6;
      pts.push([xx + (r() - 0.5) * 8, nestRim(xx) + 6 + j * 6 + (r() - 0.5) * 4]);
    }
    wax2.push(
      M.line(pts, {
        tool: 'wax',
        color: 'umber',
        w: 14,
        p: 0.5,
        key: `egg.nest.w${j}`,
        seed: 431 + j,
        reveal: [0, kk],
        off: [4, 2],
        hand: 0.8,
      }),
    );
  }
  front.push(...wax2);
  return { back, front };
}
function place2(marks, P) {
  return M.xf(marks, { x: P.x ?? 540, y: P.y ?? 710, s: P.s ?? 1, flip: !!P.flip, salt: P.salt });
}
function egg(pose = {}) {
  const P = { crack: 1, eye: 1, wobble: 0, chip: 0, lid: 0, nest: 0, ...pose };
  return place2(build(P, P), P);
}
function nestEgg(pose = {}) {
  const P = {
    ...pose,
    crack: 0,
    eye: 0,
    chip: 0,
    lid: 0,
    blink: 0,
    wobble: pose.wobble ?? 0,
    nest: pose.nest ?? 0,
  };
  return place2(build(P, P), P);
}
function eggRim(pose = {}) {
  const P = { wobble: 0, ...pose };
  const { rot, pivot } = tinyEnv(P);
  const pts = CRACK.outL
    .slice()
    .reverse()
    .concat(flatArc(CRACK.dn, 0.85).slice(1), CRACK.outR.slice(1));
  const flip = !!P.flip;
  const world = pts.map((p) => {
    const q = rotPt(p, rot, pivot);
    return [(P.x ?? 540) + (flip ? -q[0] : q[0]) * (P.s ?? 1), (P.y ?? 710) + q[1] * (P.s ?? 1)];
  });
  world.sort((a, b) => a[0] - b[0]);
  world.unshift([world[0][0] - 0.02, 1e5]);
  world.push([world[world.length - 1][0] + 0.02, 1e5]);
  return world;
}
function capBuild(pose) {
  const P = { capOn: 1, pop: 0, rot: 0, ...pose };
  if (!P.capOn) return { marks: [], poly: [] };
  const pa = popArc(P.pop, 118, 1);
  const bc = [0, YC + 2];
  const dome = shellArc(THETA_L + 0.03, TAU4 + THETA_R - 0.03, 15).map(([x, y]) => [
    (x - bc[0]) * CAP_S * 1.04,
    (y - bc[1]) * CAP_S * 0.96,
  ]);
  const edge = jag(dome[dome.length - 1][0], dome[0][0], () => 0, 4.6, 15, 91).map(([x, y]) => [x, y]);
  const ring2 = dome.concat(edge.slice(1, -1));
  const outline = M.loop(ring2, { key: 'cap.shell', w: 3.2, p: 0.86, seed: 501 });
  const fills = crayonFill(ring2, {
    color: 'marigold',
    w: 12,
    gap: 13,
    angle: 64,
    p: 0.4,
    key: 'cap.wax',
    seed: 505,
    off: [3, -2],
    chain: [3, 5],
    skip: 0.08,
    inset: 0.2,
  });
  const specks = [
    [-14, -37, 2.8],
    [12, -30, 2.4],
    [24, -14, 2.2],
  ].map(([x, y, r], i) => M.dot(x, y, r, { key: `cap.speck.${i}`, p: 0.9, seed: 510 + i }));
  const shade = M.hatch(
    [
      [-40, -6],
      [-18, -32],
      [-6, -16],
      [-24, 0],
    ],
    { angle: -60, gap: 6.4, len: 24, key: 'cap.shade', seed: 503, p: 0.5 },
  );
  const marks = M.merge(outline, fills, specks, shade);
  const both = M.merge(marks, M.line(ring2.concat([ring2[0]]), { key: 'cap.poly' }));
  const pop = M.xf(both, {
    sy: pa.squash,
    sx: 1 / Math.sqrt(pa.squash),
    rot: pa.rot + (P.rot ?? 0),
    x: 0,
    y: pa.dy,
  });
  const placed = M.xf(pop, { x: P.x ?? 0, y: P.y ?? 0, s: P.s ?? 1, flip: !!P.flip, salt: P.salt });
  const poly = placed[placed.length - 1].pts.slice(0, -1);
  return { marks: placed.slice(0, -1), poly };
}
function shellCap(pose = {}) {
  return capBuild(pose).marks;
}
function shellCapPoly(pose = {}) {
  return capBuild({ ...pose, capOn: 1 }).poly;
}
function sheet() {
  const cells = [
    { fn: nestEgg, p: {} },
    { fn: egg, p: { crack: 0.35, eye: 0, wobble: 0.08 } },
    { fn: egg, p: { crack: 0.7, eye: 0.25, wobble: -0.05 } },
    { fn: egg, p: { crack: 1, eye: 1, look: [0.7, -0.2] } },
    { fn: egg, p: { crack: 1, eye: 1, chip: 0.22 } },
    { fn: egg, p: { crack: 1, eye: 1, chip: 0.55 } },
    { fn: egg, p: { crack: 1, eye: 0, lid: 0.18 } },
    { fn: egg, p: { crack: 1, eye: 0, lid: 0.36 } },
    { fn: egg, p: { crack: 1, eye: 0, lid: 0.62 } },
    { fn: egg, p: { crack: 1, eye: 0, lid: 1 } },
    { fn: nestEgg, p: { nest: 1 } },
    {
      fn: (q) =>
        M.merge(
          shellCap({ x: q.x, y: q.y - 80, s: 1.6, pop: 0 }),
          shellCap({ x: q.x + 100, y: q.y - 80, s: 1.6, pop: 0.45 }),
        ),
      p: {},
    },
  ];
  const cols = 4,
    cw = 1080 / cols,
    ch = 1080 / 3;
  const out = [];
  cells.forEach((c, i) => {
    const cx = (i % cols) * cw + cw / 2,
      cy = Math.floor(i / cols) * ch + ch * 0.86;
    out.push(...c.fn({ ...c.p, x: cx - (c.p.lid ? 0 : 0), y: cy, s: 0.62 }));
  });
  return out;
}
function seq(j) {
  if (j < 24) return egg({ ...actions3.jiggle(j), x: 540, y: 700, s: 0.95 });
  if (j < 36) return egg({ ...actions3.chipPop(j - 24 + 4), x: 540, y: 700, s: 0.95 });
  return egg({ ...actions3.lidOff(j - 36 + 8), x: 540, y: 700, s: 0.95 });
}
var E3,
  TAU4,
  DEG3,
  clamp013,
  lerp5,
  smooth5,
  rotPt,
  CY,
  RX,
  RY,
  TAPER,
  YC,
  S_C,
  THETA_R,
  THETA_L,
  SPOT,
  R_EYE,
  ALMOND_HW,
  ALMOND_HH,
  crackBase,
  CRACK,
  SPECK,
  DASH,
  CHIP_K,
  CHIP_SHAPE,
  CHIP_HOLE,
  nestRim,
  CAP_S,
  wob,
  LID_P,
  actions3,
  strip,
  strip_full,
  strip_jiggle,
  strip_chip,
  strip_lid;
var init_egg = __esm({
  'still-here/creatures/egg.js'() {
    init_engine();
    E3 = M.ease;
    TAU4 = Math.PI * 2;
    DEG3 = Math.PI / 180;
    ({ clamp01: clamp013, lerp: lerp5 } = E3);
    smooth5 = E3.smooth;
    rotPt = (p, a, c = [0, 0]) => {
      const co = Math.cos(a),
        si = Math.sin(a),
        dx = p[0] - c[0],
        dy = p[1] - c[1];
      return [c[0] + dx * co - dy * si, c[1] + dx * si + dy * co];
    };
    CY = -150;
    RX = 112;
    RY = 150;
    TAPER = 0.13;
    YC = -168;
    S_C = (YC - CY) / RY;
    THETA_R = Math.asin(S_C);
    THETA_L = Math.PI - Math.asin(S_C);
    SPOT = [0, YC + 2];
    R_EYE = 51;
    ALMOND_HW = 64;
    ALMOND_HH = 63;
    crackBase = (x) => YC + 2 + 7 * (1 - (x / 112) ** 2);
    CRACK = (() => {
      const xl = shellXY(THETA_L)[0],
        xr = shellXY(THETA_R)[0];
      const midL = jag(-6, -ALMOND_HW, crackBase, 7, 17, 11);
      const outL = jag(-ALMOND_HW, xl, crackBase, 9, 19, 12);
      const midR = jag(6, ALMOND_HW, crackBase, 7, 17, 13);
      const outR = jag(ALMOND_HW, xr, crackBase, 9, 19, 14);
      const arc3 = (sign, seed) => {
        const r = M.rng(seed);
        const xs = [-1];
        const n = 5;
        for (let i = 1; i < n; i++) xs.push(-1 + (2 * i) / n + (r() - 0.5) * 0.16);
        xs.push(1);
        const pts = [];
        xs.forEach((u, i) => {
          const x = ALMOND_HW * u;
          const bow3 = Math.pow(Math.max(0, 1 - u * u), 0.7) * ALMOND_HH * sign * (0.92 + 0.16 * r());
          const tooth = i === 0 || i === xs.length - 1 ? 0 : (i % 2 ? 1 : -1) * (6 + 5 * r());
          const y = crackBase(x) + bow3 + tooth * 0.9;
          if (i === 0 || i === xs.length - 1) pts.push([x, y]);
          else pts.push([x - 0.7, y], [x + 0.7, y + (tooth < 0 ? 0.8 : -0.8)]);
        });
        return pts;
      };
      return {
        xl,
        xr,
        crackL: midL.concat(outL.slice(1)).map((p) => p),
        // from the spot outward to the left edge
        crackR: midR.concat(outR.slice(1)),
        midLen: {
          L: pathLen2(midL) / pathLen2(midL.concat(outL.slice(1))),
          R: pathLen2(midR) / pathLen2(midR.concat(outR.slice(1))),
        },
        outL,
        outR,
        up: arc3(-1, 21),
        dn: arc3(1, 22),
        // side branches
        br: [
          jagDir([-80, crackBase(-80) - 4], [-102, crackBase(-102) - 46], 7, 14, 31),
          jagDir([66, crackBase(66) + 3], [82, crackBase(82) + 52], 7, 14, 32),
          jagDir([88, crackBase(88) - 3], [92, crackBase(92) - 44], 6, 13, 33),
          jagDir([-38, crackBase(-38) + 6], [-46, crackBase(-46) + 46], 6, 13, 34),
        ],
      };
    })();
    SPECK = [
      [-58, -238, 5.2],
      [26, -262, 6.6],
      [72, -222, 4.4],
      [-88, -204, 3.8],
      [-78, -100, 6.2],
      [-30, -60, 4.2],
      [48, -82, 6.8],
      [90, -128, 4.6],
      [10, -28, 4],
    ];
    DASH = [
      [-40, -270, -32, -268],
      [96, -178, 100, -172],
      [-6, -100, 2, -104],
      [60, -46, 68, -50],
    ];
    CHIP_K = 1.3;
    CHIP_SHAPE = [
      [-21, 10],
      [-8, -19],
      [7, -22],
      [24, -4],
      [14, 15],
      [-3, 7],
      [-12, 19],
    ].map(([x, y]) => [x * CHIP_K, y * CHIP_K]);
    CHIP_HOLE = [
      [-19, 9],
      [-7, -17],
      [6, -20],
      [22, -4],
      [13, 13],
      [-3, 6],
      [-11, 17],
    ].map(([x, y]) => [x * CHIP_K, y * CHIP_K]);
    nestRim = (x) => -13 - 24 * Math.pow(Math.min(1, Math.abs(x) / 178), 2);
    CAP_S = 0.44;
    wob = (k, amp, freq, decay) => amp * Math.sin(k * freq) * Math.exp(-k * decay);
    LID_P = (k) =>
      k < 7 ? 0 : k === 7 ? 48e-4 : k === 8 ? 0.0129 : k === 9 ? 0.0333 : clamp013((k - 8) / 30);
    actions3 = {
      jiggle: (k) => {
        const c = clamp013(k / 24);
        const w = 0.12 * Math.sin(k * 1.55) * (1 - 0.35 * c) * clamp013(k / 3);
        return {
          wobble: w,
          crack: E3.inOut(clamp013((k - 1) / 20)) * 0.999,
          eye: clamp013((k - 16) / 8),
          look: [0, 0],
          chip: 0,
          lid: 0,
        };
      },
      chipPop: (k) => ({
        wobble: wob(k, 0.06, 1.2, 0.08) * (k > 3 ? 1 : 0),
        crack: 1,
        eye: 1,
        look: [0, 0],
        chip: E3.clamp01((k - 1) / 18),
        lid: 0,
        blink: k > 8 && k < 10 ? 1 : 0,
      }),
      lidOff: (k) => ({
        wobble:
          k < 8
            ? 0.06 * Math.sin(k * 1.9) * (k / 8)
            : 0.02 * Math.sin(k * 1.1) * Math.exp(-(k - 8) * 0.14),
        crack: 1,
        eye: 1 - clamp013((k - 6) / 4),
        look: [0, 0],
        lid: LID_P(k),
        chip: 0,
      }),
      stare: (k) => {
        const kk = k % 48;
        const lk = [Math.sin((kk / 48) * TAU4) * 0.7, Math.sin((kk / 48) * TAU4 * 2 + 1) * 0.4];
        return {
          wobble: 0,
          crack: 1,
          eye: 1,
          look: kk > 10 && kk < 40 ? lk : [0, 0],
          blink: kk === 30 || kk === 31 ? 1 : 0,
          chip: 0,
          lid: 0,
        };
      },
      nestWobble: (k) => ({
        wobble: 0.035 * Math.sin(k * 0.85) * Math.exp(-k * 0.12) * (k > 0 ? 1 : 0),
        nest: 1,
      }),
    };
    actions3.jiggle.len = 24;
    actions3.chipPop.len = 20;
    actions3.lidOff.len = 40;
    actions3.stare.len = 48;
    actions3.nestWobble.len = 24;
    strip = (i) => seq(i * 2);
    strip_full = seq;
    strip_jiggle = (i) => egg({ ...actions3.jiggle(i), x: 540, y: 700, s: 0.95 });
    strip_chip = (i) => egg({ ...actions3.chipPop(i), x: 480, y: 700, s: 0.85 });
    strip_lid = (i) => egg({ ...actions3.lidOff(i), x: 620, y: 700, s: 0.85 });
  },
});

// still-here.mjs
init_engine();

// still-here/engine/paper.js
init_palette();

// still-here/engine/pens-noise.js
function hash32(a, b = 0, c = 0) {
  let h = (a | 0) ^ Math.imul(b | 0, 2246822507) ^ Math.imul(c | 0, 3266489909);
  h = Math.imul(h ^ (h >>> 16), 2146121005);
  h = Math.imul(h ^ (h >>> 15), 2221713035);
  return (h ^ (h >>> 16)) >>> 0;
}
function hashf(a, b = 0, c = 0) {
  return hash32(a, b, c) / 4294967296;
}
function noise13(seed, x) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * f * (f * (f * 6 - 15) + 10);
  const a = hashf(seed, i) * 2 - 1;
  const b = hashf(seed, i + 1) * 2 - 1;
  return a + (b - a) * u;
}
function noise1u(seed, x) {
  return noise13(seed, x) * 0.5 + 0.5;
}
function mulberry(seed) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 1831565813) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.gauss = () => {
    let u = 0;
    for (let i = 0; i < 4; i++) u += f();
    return (u - 2) * 1.7320508;
  };
  return f;
}
var clamp2 = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
var smooth4 = (a, b, x) => {
  const t = clamp2((x - a) / (b - a || 1e-9));
  return t * t * (3 - 2 * t);
};

// still-here/engine/paper.js
var PAPER_RGB = [245, 240, 227];
var cache = /* @__PURE__ */ new Map();
function boxBlur(src, dst, N, rb) {
  const tmp = new Float32Array(N * N);
  const k = 2 * rb + 1;
  for (let y = 0; y < N; y++) {
    const o = y * N;
    let acc = 0;
    for (let x = -rb; x <= rb; x++) acc += src[o + Math.max(0, Math.min(N - 1, x))];
    for (let x = 0; x < N; x++) {
      tmp[o + x] = acc / k;
      acc += src[o + Math.min(N - 1, x + rb + 1)] - src[o + Math.max(0, x - rb)];
    }
  }
  for (let x = 0; x < N; x++) {
    let acc = 0;
    for (let y = -rb; y <= rb; y++) acc += tmp[Math.max(0, Math.min(N - 1, y)) * N + x];
    for (let y = 0; y < N; y++) {
      dst[y * N + x] = acc / k;
      acc += tmp[Math.min(N - 1, y + rb + 1) * N + x] - tmp[Math.max(0, y - rb) * N + x];
    }
  }
}
function rankTransform(a) {
  const n = a.length;
  let lo = Infinity,
    hi = -Infinity;
  for (let i = 0; i < n; i++) {
    const v = a[i];
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  const B = 8192;
  const scale = (B - 1) / (hi - lo || 1);
  const hist = new Uint32Array(B);
  for (let i = 0; i < n; i++) hist[((a[i] - lo) * scale) | 0]++;
  const cdf = new Float32Array(B + 1);
  let acc = 0;
  for (let b = 0; b < B; b++) {
    cdf[b] = acc / n;
    acc += hist[b];
  }
  cdf[B] = 1;
  for (let i = 0; i < n; i++) {
    const t = (a[i] - lo) * scale;
    const b = t | 0;
    const f = t - b;
    a[i] = cdf[b] + (cdf[b + 1] - cdf[b]) * f;
  }
}
function createPaper({
  size = 1080,
  seed = 1372635358,
  machine = -0.1,
  fineLen = 3.5,
  white = 0.22,
  soften = 0,
} = {}) {
  const key2 = size + ':' + seed + ':' + fineLen + ':' + white + ':' + soften;
  if (cache.has(key2)) return cache.get(key2);
  const N = size;
  const S = N / 1080;
  const R3 = mulberry(seed);
  const h = new Float32Array(N * N);
  const lay = (x, y, len, ang, amp, bend) => {
    const steps = Math.max(2, Math.ceil(len * 1.3));
    let a = ang,
      px = x,
      py = y;
    const step = len / steps;
    for (let k = 0; k <= steps; k++) {
      const e = amp * (0.55 + 0.45 * Math.sin((Math.PI * k) / steps));
      const xi = px | 0,
        yi = py | 0;
      if (xi >= 1 && yi >= 1 && xi < N - 1 && yi < N - 1) {
        const fx = px - xi,
          fy = py - yi,
          i = yi * N + xi;
        const w00 = e * (1 - fx) * (1 - fy),
          w10 = e * fx * (1 - fy),
          w01 = e * (1 - fx) * fy,
          w11 = e * fx * fy;
        if (w00 > h[i]) h[i] = w00;
        if (w10 > h[i + 1]) h[i + 1] = w10;
        if (w01 > h[i + N]) h[i + N] = w01;
        if (w11 > h[i + N + 1]) h[i + N + 1] = w11;
      }
      a += bend;
      px += Math.cos(a) * step;
      py += Math.sin(a) * step;
    }
  };
  const area = N * N;
  for (let n = 0, m = Math.round(area / 5); n < m; n++) {
    const len = (1 + R3() * R3() * fineLen) * Math.max(0.75, S);
    lay(
      R3() * N,
      R3() * N,
      len,
      machine + (R3() < 0.15 ? (R3() - 0.5) * 3.2 : R3.gauss() * 0.75),
      0.45 + R3() * 0.55,
      R3.gauss() * 0.04,
    );
  }
  for (let n = 0, m = Math.round(area / 55); n < m; n++) {
    const len = (5 + R3() * R3() * 14) * Math.max(0.75, S);
    lay(R3() * N, R3() * N, len, machine + R3.gauss() * 0.4, 0.55 + R3() * 0.45, R3.gauss() * 0.025);
  }
  for (let n = 0, m = Math.round(area / 2600); n < m; n++) {
    const len = (22 + R3() * R3() * 46) * Math.max(0.75, S);
    lay(R3() * N, R3() * N, len, machine + R3.gauss() * 0.22, 0.4 + R3() * 0.3, R3.gauss() * 0.012);
  }
  const g = new Float32Array(area);
  for (let y = 1; y < N - 1; y++) {
    for (let x = 1; x < N - 1; x++) {
      const i = y * N + x;
      g[i] = h[i] * 0.52 + (h[i - 1] + h[i + 1]) * 0.17 + (h[i - N] + h[i + N]) * 0.07;
    }
  }
  const mean = new Float32Array(area);
  boxBlur(g, mean, N, Math.max(2, Math.round(3 * S + 0.5)));
  const tooth = new Float32Array(area);
  for (let i = 0; i < area; i++) tooth[i] = g[i] - mean[i] * 0.85;
  rankTransform(tooth);
  if (soften > 0) {
    const tmp2 = new Float32Array(area);
    for (let pass = 0; pass < soften; pass++) {
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const i = y * N + x,
            xm = x > 0 ? i - 1 : i,
            xp = x < N - 1 ? i + 1 : i;
          tmp2[i] = tooth[xm] * 0.25 + tooth[i] * 0.5 + tooth[xp] * 0.25;
        }
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const i = y * N + x,
            ym = y > 0 ? i - N : i,
            yp = y < N - 1 ? i + N : i;
          tooth[i] = tmp2[ym] * 0.25 + tmp2[i] * 0.5 + tmp2[yp] * 0.25;
        }
    }
    rankTransform(tooth);
  }
  if (white > 0) {
    for (let i = 0; i < area; i++) tooth[i] = tooth[i] * (1 - white) + R3() * white;
    rankTransform(tooth);
  }
  const low = new Float32Array(area);
  boxBlur(tooth, low, N, Math.max(1, Math.round(2 * S)));
  for (let i = 0; i < area; i++) low[i] = -low[i];
  rankTransform(low);
  const form = new Float32Array(area);
  {
    const cells = (cu, amp, off) => {
      const cs = Math.max(2, cu * S),
        G2 = Math.ceil(N / cs) + 3;
      const grid = new Float32Array(G2 * G2);
      for (let i = 0; i < G2 * G2; i++) grid[i] = R3() * 2 - 1;
      for (let y = 0; y < N; y++) {
        const gy = y / cs,
          y0 = gy | 0,
          fy = gy - y0,
          uy = fy * fy * (3 - 2 * fy);
        for (let x = 0; x < N; x++) {
          const gx = x / cs,
            x0 = gx | 0,
            fx = gx - x0,
            ux = fx * fx * (3 - 2 * fx);
          const a = grid[y0 * G2 + x0],
            b = grid[y0 * G2 + x0 + 1],
            c = grid[(y0 + 1) * G2 + x0],
            d = grid[(y0 + 1) * G2 + x0 + 1];
          form[y * N + x] += amp * ((a + (b - a) * ux) * (1 - uy) + (c + (d - c) * ux) * uy);
        }
      }
    };
    cells(22, 0.65, 0);
    cells(7, 0.35, 0);
  }
  const paper = { size: N, rgb: PAPER_RGB, tooth, low, form, seed, dir: null };
  cache.set(key2, paper);
  return paper;
}
var DIR_FIELDS = 8;
function getDirTooth(paper, dragPx = 3) {
  if (paper.dir && paper.dirDrag === dragPx) return paper.dir;
  const N = paper.size,
    area = N * N,
    S = N / 1080;
  const t = paper.tooth;
  const K = Math.max(1, Math.round(dragPx * S));
  const out = [];
  const tmp = new Float32Array(area);
  for (let d = 0; d < DIR_FIELDS; d++) {
    const th = (d * Math.PI) / DIR_FIELDS;
    const c = Math.cos(th),
      sn = Math.sin(th);
    const horiz = Math.abs(c) >= Math.abs(sn);
    const stepMinor = horiz ? sn / c : c / sn;
    let wsum = 0;
    const wk = [];
    for (let k = -K; k <= K; k++) {
      const w = 1 - Math.abs(k) / (K + 1);
      wk.push(w);
      wsum += w;
    }
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        let acc = 0;
        for (let k = -K, q = 0; k <= K; k++, q++) {
          let fx, fy;
          if (horiz) {
            fx = x + k;
            fy = y + k * stepMinor;
          } else {
            fy = y + k;
            fx = x + k * stepMinor;
          }
          if (fx < 0) fx = 0;
          else if (fx > N - 1.001) fx = N - 1.001;
          if (fy < 0) fy = 0;
          else if (fy > N - 1.001) fy = N - 1.001;
          const ix = fx | 0,
            iy = fy | 0,
            ax = fx - ix,
            ay = fy - iy,
            i = iy * N + ix;
          const v =
            (t[i] * (1 - ax) + t[i + 1] * ax) * (1 - ay) +
            (t[i + N] * (1 - ax) + t[i + N + 1] * ax) * ay;
          acc += v * wk[q];
        }
        tmp[y * N + x] = acc / wsum;
      }
    }
    rankTransform(tmp);
    const u8 = new Uint8Array(area);
    for (let i = 0; i < area; i++) u8[i] = Math.min(255, (tmp[i] * 256) | 0);
    out.push(u8);
  }
  const flat = new Uint8Array(area * DIR_FIELDS);
  for (let d = 0; d < DIR_FIELDS; d++) flat.set(out[d], d * area);
  paper.dir = flat;
  paper.dirDrag = dragPx;
  return flat;
}

// still-here/engine/pens.js
init_palette();

// still-here/engine/pens-path.js
function prepPath(pts, s0Px, S, stepU, extras) {
  const m = pts.length;
  if (m < 2) return null;
  const X = [],
    Y = [],
    C2 = [];
  let acc = 0;
  let first = 0;
  while (first < m && !(Number.isFinite(pts[first][0]) && Number.isFinite(pts[first][1]))) first++;
  if (first >= m) return null;
  X.push(pts[first][0]);
  Y.push(pts[first][1]);
  C2.push(0);
  for (let i = first + 1; i < m; i++) {
    if (!(Number.isFinite(pts[i][0]) && Number.isFinite(pts[i][1]))) continue;
    const dx = pts[i][0] - X[X.length - 1],
      dy = pts[i][1] - Y[Y.length - 1];
    const d = Math.hypot(dx, dy);
    if (d < 0.02) continue;
    acc += d;
    X.push(pts[i][0]);
    Y.push(pts[i][1]);
    C2.push(acc);
  }
  const mm = X.length;
  if (mm < 2 || acc < 1e-3) return null;
  const lenPx = acc;
  const invS = 1 / S;
  const sStart = (s0Px || 0) * invS;
  const sEnd = ((s0Px || 0) + lenPx) * invS;
  const list = [sStart];
  const k0 = Math.ceil(sStart / stepU + 1e-6);
  const k1 = Math.floor(sEnd / stepU - 1e-6);
  for (let k = k0; k <= k1; k++) list.push(k * stepU);
  if (typeof extras === 'function') extras = extras(sStart, sEnd);
  if (extras)
    for (let q = 0; q < extras.length; q++) {
      const e = extras[q];
      if (e > sStart + 0.02 && e < sEnd - 0.02) list.push(e);
    }
  list.push(sEnd);
  list.sort((a, b) => a - b);
  const su = [list[0]];
  for (let q = 1; q < list.length; q++) if (list[q] - su[su.length - 1] > 0.02) su.push(list[q]);
  if (su.length >= 2 && sEnd - su[su.length - 2] < 0.02) su.splice(su.length - 2, 1);
  su[su.length - 1] = sEnd;
  const n = su.length;
  if (n < 2) return null;
  const x = new Float64Array(n),
    y = new Float64Array(n);
  let seg2 = 0;
  for (let q = 0; q < n; q++) {
    const target = (su[q] - sStart) * S;
    while (seg2 < mm - 2 && C2[seg2 + 1] < target) seg2++;
    const span = C2[seg2 + 1] - C2[seg2] || 1;
    const t = Math.min(1, Math.max(0, (target - C2[seg2]) / span));
    x[q] = X[seg2] + (X[seg2 + 1] - X[seg2]) * t;
    y[q] = Y[seg2] + (Y[seg2 + 1] - Y[seg2]) * t;
  }
  const tx = new Float64Array(n),
    ty = new Float64Array(n);
  const w = 2;
  for (let q = 0; q < n; q++) {
    const a = Math.max(0, q - w),
      b = Math.min(n - 1, q + w);
    let dx = x[b] - x[a],
      dy = y[b] - y[a];
    let d = Math.hypot(dx, dy);
    if (d < 1e-6) {
      dx = 1;
      dy = 0;
      d = 1;
    }
    tx[q] = dx / d;
    ty[q] = dy / d;
  }
  const nx = new Float64Array(n),
    ny = new Float64Array(n);
  for (let q = 0; q < n; q++) {
    nx[q] = -ty[q];
    ny[q] = tx[q];
  }
  const kap = new Float64Array(n);
  for (let q = 1; q < n - 1; q++) {
    const a = Math.max(0, q - 2),
      b = Math.min(n - 1, q + 2);
    const cr = tx[a] * ty[b] - ty[a] * tx[b];
    const dt = tx[a] * tx[b] + ty[a] * ty[b];
    const ang = Math.atan2(cr, dt);
    const ds = Math.max(0.5, su[b] - su[a]);
    kap[q] = Math.abs(ang) / ds;
  }
  kap[0] = kap[1] || 0;
  kap[n - 1] = kap[n - 2] || 0;
  const k2 = new Float64Array(n);
  for (let q = 0; q < n; q++)
    k2[q] = (kap[Math.max(0, q - 1)] + kap[q] * 2 + kap[Math.min(n - 1, q + 1)]) * 0.25;
  return { n, x, y, nx, ny, tx, ty, su, kap: k2, lenPx, sStart, sEnd };
}

// still-here/engine/pens-bp.js
init_palette();
var BASE_TABLE = [
  // [luma, density]
  [0.235, 3.6],
  // blob   #15235A
  [0.285, 3.05],
  // deep   #1C2D72
  [0.34, 2.25],
  // blue   #2B4190
  [0.47, 1.05],
  // light  #5A73B6
  [0.7, 0.35],
];
var baseCache = /* @__PURE__ */ new Map();
function bpBaseDensity(hex) {
  let v = baseCache.get(hex);
  if (v !== void 0) return v;
  const [r, g, b] = hexToRgb(hex);
  const L = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
  if (L <= BASE_TABLE[0][0]) v = BASE_TABLE[0][1];
  else if (L >= BASE_TABLE[BASE_TABLE.length - 1][0]) v = BASE_TABLE[BASE_TABLE.length - 1][1];
  else {
    for (let i = 1; i < BASE_TABLE.length; i++) {
      if (L <= BASE_TABLE[i][0]) {
        const a = BASE_TABLE[i - 1],
          c = BASE_TABLE[i];
        v = a[1] + ((L - a[0]) / (c[0] - a[0])) * (c[1] - a[1]);
        break;
      }
    }
  }
  baseCache.set(hex, v);
  return v;
}
function gapsIn(seed, sA, sB, T) {
  const W = T.gapWindow;
  const out = [];
  const i0 = Math.floor((sA - 14) / W),
    i1 = Math.floor((sB + 14) / W);
  for (let i = i0; i <= i1; i++) {
    if (hashf(seed, 100, i) > T.gapRate) continue;
    const c = (i + hashf(seed, 101, i)) * W;
    if (c < 10) continue;
    const gl = T.gapLen[0] + (T.gapLen[1] - T.gapLen[0]) * hashf(seed, 102, i);
    const ramp3 = 1.6 + 2 * hashf(seed, 103, i);
    out.push([c - gl / 2, c + gl / 2, ramp3]);
  }
  return out;
}
function drawBlob(env, cx, cy, dx, dy, rPx, seed, salt, dens, gLevel) {
  const { ctx } = env;
  const h = (k) => hashf(seed, 500 + salt, k);
  const stretch = 1.06 + h(1) * 0.28;
  const off = h(2) * 0.3 * rPx;
  const a2 = 0.04 + h(3) * 0.09,
    a3 = 0.03 + h(4) * 0.08,
    a5 = h(5) * 0.05;
  const p2 = h(6) * 6.283,
    p3 = h(7) * 6.283,
    p5 = h(8) * 6.283;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len,
    uy = dy / len,
    vx = -uy,
    vy = ux;
  const ox = cx + ux * off,
    oy = cy + uy * off;
  const N = 14;
  const outer = [],
    inner = [];
  for (let i = 0; i < N; i++) {
    const th = (i / N) * 6.283185;
    const rr =
      rPx * (1 + a2 * Math.sin(2 * th + p2) + a3 * Math.sin(3 * th + p3) + a5 * Math.sin(5 * th + p5));
    const lx = Math.cos(th) * rr * stretch,
      ly = Math.sin(th) * rr;
    outer.push(ox + ux * lx + vx * ly, oy + uy * lx + vy * ly);
    const ri = rr * 0.6;
    const ix = Math.cos(th) * ri * stretch,
      iy = Math.sin(th) * ri;
    inner.push(ox + ux * ix + vx * iy, oy + uy * ix + vy * iy);
  }
  env.style(env.q(dens), gLevel);
  ctx.beginPath();
  ctx.moveTo(outer[0], outer[1]);
  for (let i = 1; i < N; i++) ctx.lineTo(outer[2 * i], outer[2 * i + 1]);
  ctx.closePath();
  ctx.fill();
  env.style(env.q(dens * 0.62), 0);
  ctx.beginPath();
  ctx.moveTo(outer[0], outer[1]);
  for (let i = 1; i < N; i++) ctx.lineTo(outer[2 * i], outer[2 * i + 1]);
  ctx.closePath();
  ctx.moveTo(inner[0], inner[1]);
  for (let i = 1; i < N; i++) ctx.lineTo(inner[2 * i], inner[2 * i + 1]);
  ctx.closePath();
  ctx.fill('evenodd');
}
function drawBp(env, st, S, T, dBase) {
  const { ctx } = env;
  const seed = st.seed | 0;
  const wU = (st.w > 0 ? st.w : 3 * S) / S;
  const alpha = st.alpha == null ? 1 : st.alpha;
  if (alpha <= 4e-3) return;
  if (dBase == null) dBase = bpBaseDensity(st.color);
  const pr0 = clamp2(st.p == null ? 0.6 : st.p, 0.05, 1.3);
  const tailOn = st.tail !== false;
  let gaps = null;
  const extrasFn = (sA, sB) => {
    gaps = gapsIn(seed, sA, sB, T);
    const ex = [];
    for (const g of gaps) ex.push(g[0] - g[2], g[0], g[1], g[1] + g[2]);
    return ex;
  };
  const P = prepPath(st.pts, st.s0 || 0, S, Math.max(T.step, T.minStepPx / S), extrasFn);
  if (!P) {
    const c = st.pts.find((q) => Number.isFinite(q[0]) && Number.isFinite(q[1]));
    if (!c) return;
    const r = Math.max((st.w > 0 ? st.w : 3 * S) * 0.62, 1.2 * S);
    drawBlob(env, c[0], c[1], 1, 0, r, seed, 0, 2.6 * (0.55 + (0.45 * dBase) / 2.25) * alpha, 1);
    return;
  }
  const n = P.n,
    su = P.su,
    kap = P.kap;
  const inGap = (s) => {
    for (let i = 0; i < gaps.length; i++) if (s > gaps[i][0] && s < gaps[i][1]) return true;
    return false;
  };
  const sp0 = 0.42 + 0.3 * hashf(seed, 1);
  const land = 0.3 + 0.4 * hashf(seed, 2);
  const headLen = 2 + 2 * hashf(seed, 3);
  const headSwell = 0.1 + 0.1 * hashf(seed, 4) * (0.5 + land);
  const flick2 = hashf(seed, 6) < T.flickRate;
  const tailLen = flick2 ? 4 + 6 * hashf(seed, 7) : 3 + 3 * hashf(seed, 7);
  const swPer = 10 + 20 * hashf(seed, 8);
  const swPh = hashf(seed, 9) * 6.283;
  const sEnd = P.sEnd;
  const hw = new Float32Array(n);
  const dv = new Float32Array(n);
  const sv = new Float32Array(n);
  for (let k = 0; k < n; k++) {
    const s = su[k];
    const slow = clamp2(kap[k] * T.slowK);
    let sp = clamp2(sp0 - 0.45 * slow + 0.12 * noise13(seed + 21, s / 30), 0.05, 1);
    const pw = T.pressWalk * (noise13(seed + 22, s / 17) * 0.6 + noise13(seed + 23, s / 61) * 0.4);
    let pr = pr0 + pw;
    let wf = 1,
      af = 1;
    if (s < headLen) {
      const u = s / headLen;
      sp *= 0.35 + 0.65 * u;
      pr += land * 0.25 * (1 - u);
      wf = 1 + headSwell * Math.sin(Math.PI * Math.min(1, u * 1.4));
    }
    if (tailOn) {
      const e = sEnd - s;
      if (e < tailLen) {
        const u = Math.max(0, e / tailLen);
        if (flick2) {
          wf *= 0.35 + 0.65 * Math.pow(u, 0.7);
          af *= 0.45 + 0.55 * Math.pow(u, 0.6);
          sp = Math.min(1, sp + (1 - u) * 0.3);
        } else {
          sp *= 0.4 + 0.6 * u;
          pr += 0.15 * (1 - u);
        }
      }
    }
    let starve = 1 - 0.5 * smooth4(0.66, 0.92, noise1u(seed + 24, s / 15));
    for (let g = 0; g < gaps.length; g++) {
      const G2 = gaps[g];
      let q = 1;
      if (s > G2[0] - G2[2] && s <= G2[0]) q = (G2[0] - s) / G2[2];
      else if (s >= G2[1] && s < G2[1] + G2[2]) q = (s - G2[1]) / G2[2];
      if (q < 1) starve = Math.min(starve, 0.25 + 0.75 * q);
    }
    const slowF = clamp2(1 - sp * 1.4);
    const swA = T.swell * (0.3 + 0.7 * slowF);
    const phase = 6.283 * (s / swPer + 0.35 * noise13(seed + 25, s / 45)) + swPh;
    const sw5 = 0.75 * Math.sin(phase) + 0.25 * Math.sin(phase * 0.37 + 1.3);
    const ink = T.inkWalk * noise13(seed + 26, s / 12);
    let gw = 1,
      ga = 1;
    const gi0 = Math.floor(s / 45);
    for (let gi = gi0 - 1; gi <= gi0 + 1; gi++) {
      if (hashf(seed, 110, gi) > T.gloopRate) continue;
      const gc = (gi + hashf(seed, 111, gi)) * 45;
      const gl = 6 + 10 * hashf(seed, 112, gi);
      const d = s - (gc - gl / 2);
      if (d > 0 && d < gl && gc > headLen + 6) {
        const amp = (0.18 + 0.22 * hashf(seed, 113, gi)) * clamp2(slow * 1.6 + 0.25);
        const u = Math.sin((Math.PI * d) / gl);
        gw = 1 + amp * 0.55 * u;
        ga = 1 + amp * 1.1 * u;
      }
    }
    const wU2 =
      wU *
      (T.wF0 + T.wF1 * pr) *
      (1.06 - 0.12 * sp) *
      (1 + swA * sw5) *
      (1 + 0.14 * ink) *
      wf *
      gw *
      (0.62 + 0.38 * starve) *
      (1 + 0.045 * noise13(seed + 27, s / 2.1));
    hw[k] = 0.5 * wU2 * S;
    const pF = T.pF0 + T.pF1 * pr;
    dv[k] = dBase * pF * (1.18 - 0.42 * sp) * (1 + ink) * ga * af * (0.45 + 0.55 * starve) * alpha;
    sv[k] = noise1u(seed + 30, s / 25);
  }
  const style = env.style,
    qf = env.q;
  const X = P.x,
    Y = P.y,
    NX = P.nx,
    NY = P.ny;
  const lx = (k) => X[k] + NX[k] * hw[k],
    ly = (k) => Y[k] + NY[k] * hw[k];
  const rx = (k) => X[k] - NX[k] * hw[k],
    ry = (k) => Y[k] - NY[k] * hw[k];
  let runA = -1,
    runQ = -1,
    runG = -1,
    runLen = 0;
  const flush = (b) => {
    if (runA < 0) return;
    style(runQ, runG);
    ctx.beginPath();
    ctx.moveTo(lx(runA), ly(runA));
    for (let k = runA + 1; k <= b; k++) ctx.lineTo(lx(k), ly(k));
    for (let k = b; k >= runA; k--) ctx.lineTo(rx(k), ry(k));
    ctx.closePath();
    ctx.fill();
    runA = -1;
  };
  for (let k = 0; k < n - 1; k++) {
    const mid = 0.5 * (su[k] + su[k + 1]);
    if (inGap(mid)) {
      flush(k);
      continue;
    }
    const d = 0.5 * (dv[k] + dv[k + 1]);
    const q = qf(d);
    const g = Math.min(3, Math.round(0.5 * (sv[k] + sv[k + 1]) * T.sheenGain * 4));
    if (q <= 0) {
      flush(k);
      continue;
    }
    if (runA >= 0 && (q !== runQ || g !== runG || runLen >= 10)) {
      flush(k);
    }
    if (runA < 0) {
      runA = k;
      runQ = q;
      runG = g;
      runLen = 0;
    }
    runLen++;
  }
  flush(n - 1);
  const cap = (k, dirSign, d) => {
    const q = qf(d);
    if (q <= 0) return;
    const h = hw[k];
    if (h < 0.25) return;
    const tx = P.tx[k] * dirSign,
      ty = P.ty[k] * dirSign;
    style(q, 0);
    ctx.beginPath();
    ctx.moveTo(X[k] + NX[k] * h, Y[k] + NY[k] * h);
    for (let a = 1; a < 6; a++) {
      const th = (a / 6) * Math.PI;
      const cx = Math.cos(th),
        sx = Math.sin(th);
      ctx.lineTo(X[k] + NX[k] * h * cx + tx * h * sx, Y[k] + NY[k] * h * cx + ty * h * sx);
    }
    ctx.lineTo(X[k] - NX[k] * h, Y[k] - NY[k] * h);
    ctx.closePath();
    ctx.fill();
  };
  if (!inGap(su[0] + 0.01)) cap(0, -1, dv[0]);
  if (!inGap(su[n - 1] - 0.01)) cap(n - 1, 1, dv[n - 1]);
  if (P.sStart < 0.6 && hashf(seed, 5) < T.blobRate) {
    const dx = P.tx[0],
      dy = P.ty[0];
    const rU =
      (T.blobR[0] + (T.blobR[1] - T.blobR[0]) * hashf(seed, 12)) *
      (0.8 + 0.2 * clamp2(pr0 / 0.6, 0, 1.4));
    const dd = T.blobDens * (0.55 + (0.45 * dBase) / 2.25) * alpha;
    drawBlob(env, X[0], Y[0], dx, dy, rU * S, seed, 1, dd, 2);
  }
  if (tailOn && !flick2 && hashf(seed, 13) < T.endBlobRate) {
    const k = n - 1;
    const rU = T.blobR[0] * 0.8 + 0.3 * hashf(seed, 14);
    const dd = T.blobDens * 0.85 * (0.55 + (0.45 * dBase) / 2.25) * alpha;
    drawBlob(env, X[k], Y[k], P.tx[k], P.ty[k], rU * S, seed, 2, dd, 2);
  }
}

// still-here/engine/pens-wax.js
var SHEEN_GREY = [156, 150, 140];
function crumb(env, cx, cy, r, seed, salt, aQ, rgb) {
  const { ctx } = env;
  const N = 9 + ((hashf(seed, 700 + salt, 0) * 4) | 0);
  const ph = hashf(seed, 700 + salt, 1) * 6.283;
  const st = 0.8 + 0.5 * hashf(seed, 700 + salt, 2);
  env.style(rgb[0], rgb[1], rgb[2], aQ);
  ctx.beginPath();
  for (let i = 0; i < N; i++) {
    const th = (i / N) * 6.283185 + ph;
    const rr = r * (0.72 + 0.5 * hashf(seed, 710 + salt, i));
    const x = cx + Math.cos(th) * rr * st,
      y = cy + (Math.sin(th) * rr) / st;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}
function drawWax(env, st, S, T) {
  const { ctx } = env;
  const seed = st.seed | 0;
  const wU = (st.w > 0 ? st.w : 26 * S) / S;
  const alpha = st.alpha == null ? 1 : st.alpha;
  if (alpha <= 4e-3) return;
  const p = clamp2(st.p == null ? 0.7 : st.p, 0.08, 1.3);
  const rgb0 = env.rgb(st.color);
  const tone = 1 + (hashf(seed, 60) - 0.5) * T.toneSD * 2;
  const rgb = [
    clamp2(rgb0[0] * tone, 0, 255),
    clamp2(rgb0[1] * tone, 0, 255),
    clamp2(rgb0[2] * tone, 0, 255),
  ];
  const AQ = env.AQ;
  const tailOn = st.tail !== false;
  const P = prepPath(st.pts, st.s0 || 0, S, Math.max(T.step, T.minStepPx / S));
  if (!P) {
    const c = st.pts.find((q) => Number.isFinite(q[0]) && Number.isFinite(q[1]));
    if (!c) return;
    const r = Math.max((st.w > 0 ? st.w : 26 * S) * 0.5, 2 * S);
    crumb(env, c[0], c[1], r, seed, 0, Math.round(clamp2(p * 1.05, 0.2, 0.96) * AQ), rgb);
    for (let i = 0; i < 3; i++) {
      const a = hashf(seed, 720, i) * 6.283,
        d = r * (0.7 + 0.7 * hashf(seed, 721, i));
      crumb(
        env,
        c[0] + Math.cos(a) * d,
        c[1] + Math.sin(a) * d,
        r * (0.18 + 0.2 * hashf(seed, 722, i)),
        seed,
        1 + i,
        Math.round(0.7 * AQ),
        rgb,
      );
    }
    return;
  }
  const n = P.n,
    su = P.su;
  const sEnd = P.sEnd;
  const start = p < 0.55 ? 'thread' : hashf(seed, 1) < 0.3 ? 'heap' : 'blunt';
  const v = 0.2 + 0.55 * hashf(seed, 2);
  const endKind = v < 0.55 ? 'heap' : 'lift';
  const setLen = start === 'thread' ? 3 + 5 * hashf(seed, 3) : 2 + 2.5 * hashf(seed, 3);
  const liftLen = T.liftBase + v * T.liftSpeed;
  const tilt = (hashf(seed, 4) - 0.5) * 0.3;
  const rag = clamp2(0.55 + 0.018 * wU, 0.55, 1.5);
  const eF = clamp2(1.7 / wU, 0.07, 0.3);
  const kIn = clamp2(Math.round((wU - 3.4) / T.lanePitch), 1, 15);
  const bnd = [0, eF];
  {
    let tot = 0;
    const wts = [];
    for (let i = 0; i < kIn; i++) {
      const w = 0.6 + hashf(seed, 200, i) * 1;
      wts.push(w);
      tot += w;
    }
    let a = eF;
    for (let i = 0; i < kIn; i++) {
      a += (wts[i] / tot) * (1 - 2 * eF);
      bnd.push(a);
    }
    bnd[bnd.length - 1] = 1 - eF;
    bnd.push(1);
  }
  const nl = bnd.length - 1;
  const lh = new Float32Array(nl);
  for (let j = 0; j < nl; j++)
    lh[j] = j === 0 || j === nl - 1 ? T.edgeH : T.laneH0 + (1 - T.laneH0) * hashf(seed, 201, j);
  for (let g = 0, ng = 1 + ((hashf(seed, 202) * 2.4) | 0); g < ng; g++) {
    const c = 1 + ((hashf(seed, 203, g) * (nl - 2)) | 0);
    if (c > 0 && c < nl - 1) lh[c] *= 1 - T.grooveDepth * (0.5 + 0.5 * hashf(seed, 204, g));
  }
  const lTilt = new Float32Array(nl),
    ls = new Float32Array(nl),
    le = new Float32Array(nl);
  const skew = (hashf(seed, 5) - 0.5) * 6;
  for (let j = 0; j < nl; j++) {
    const bm = 0.5 * (bnd[j] + bnd[j + 1]);
    lTilt[j] = 1 + tilt * (2 * bm - 1);
    ls[j] = Math.max(
      P.sStart,
      Math.max(
        0,
        skew * (bm - 0.5) +
          (start === 'thread' ? 1.5 : 0.4) * hashf(seed, 301, j) +
          (start === 'thread' ? 1 : 0),
      ),
    );
    if (!tailOn) le[j] = sEnd - 1.2 * hashf(seed, 300, j);
    else if (endKind === 'lift')
      le[j] =
        sEnd -
        Math.min(liftLen * 0.55, (sEnd - P.sStart) * 0.3) *
          hashf(seed, 300, j) *
          (0.5 + 0.5 * (j === 0 || j === nl - 1 ? 1.5 : 1));
    else le[j] = sEnd - 1.6 * hashf(seed, 300, j);
    if (le[j] > sEnd) le[j] = sEnd;
  }
  const hwL = new Float32Array(n),
    hwR = new Float32Array(n);
  const X = P.x,
    Y = P.y,
    NX = P.nx,
    NY = P.ny;
  const biteP = 0.35;
  for (let k = 0; k < n; k++) {
    const s = su[k];
    let ww = 0.5 * wU * (1 + 0.07 * (1 - v) * Math.min(1, p)) * (1 + 0.05 * noise13(seed + 41, s / 35));
    if (s < setLen) {
      const e = s / setLen;
      ww *= start === 'thread' ? 0.3 + 0.7 * e * e : 1.06 - 0.06 * e;
    }
    if (tailOn && endKind === 'lift') {
      const e = sEnd - s;
      if (e < liftLen) ww *= 0.3 + 0.7 * Math.sqrt(clamp2(e / liftLen));
    }
    let eL =
      rag *
      (0.55 * noise13(seed + 51, s / 1.7) +
        0.3 * noise13(seed + 52, s / 5.5) +
        0.35 * noise13(seed + 53, s / 22));
    let eR =
      rag *
      (0.55 * noise13(seed + 61, s / 1.7) +
        0.3 * noise13(seed + 62, s / 5.5) +
        0.35 * noise13(seed + 63, s / 22));
    const bi = Math.floor(s / 34);
    if (hashf(seed, 400, bi) < biteP) {
      const c = (bi + hashf(seed, 401, bi)) * 34,
        l = 3 + 5 * hashf(seed, 402, bi),
        d = s - (c - l / 2);
      if (d > 0 && d < l) {
        const u = Math.sin((Math.PI * d) / l) * (0.4 + 1.1 * hashf(seed, 403, bi)) * (0.6 + 0.02 * wU);
        if (hashf(seed, 404, bi) < 0.5) eL -= u;
        else eR -= u;
      }
    }
    hwL[k] = Math.max(0.3, ww + eL) * S;
    hwR[k] = Math.max(0.3, ww + eR) * S;
  }
  const BX = new Float32Array((nl + 1) * n),
    BY = new Float32Array((nl + 1) * n);
  for (let b = 0; b <= nl; b++) {
    const f = bnd[b];
    for (let k = 0; k < n; k++) {
      const off = -hwL[k] + f * (hwL[k] + hwR[k]);
      BX[b * n + k] = X[k] + NX[k] * off;
      BY[b * n + k] = Y[k] + NY[k] * off;
    }
  }
  const ptx = (b, pos) => {
    let k = pos | 0;
    if (k > n - 2) k = n - 2;
    const t = pos - k;
    return BX[b * n + k] + (BX[b * n + k + 1] - BX[b * n + k]) * t;
  };
  const pty = (b, pos) => {
    let k = pos | 0;
    if (k > n - 2) k = n - 2;
    const t = pos - k;
    return BY[b * n + k] + (BY[b * n + k + 1] - BY[b * n + k]) * t;
  };
  const heavy = clamp2((p - 0.6) / 0.4);
  const shineC = T.shine * Math.pow(1 - (0.3 * rgb0[0] + 0.59 * rgb0[1] + 0.11 * rgb0[2]) / 255, 2.2);
  const segAt = (s) => {
    let lo = 0,
      hi = n - 2;
    while (lo < hi) {
      const m = (lo + hi + 1) >> 1;
      if (su[m] <= s) lo = m;
      else hi = m - 1;
    }
    return lo;
  };
  const segPatch = new Float32Array(n - 1).fill(-1);
  const segHead = new Float32Array(n - 1);
  const segPatchAt = (k, s) => {
    let v2 = segPatch[k];
    if (v2 < 0) {
      v2 = 1 + 0.12 * noise13(seed + 31, s / 26) + 0.04 * noise13(seed + 32, s / 12);
      if (s < setLen) {
        const e = s / setLen;
        v2 *= start === 'thread' ? 0.45 + 0.55 * e : start === 'heap' ? 1.25 - 0.25 * e : 1.1 - 0.1 * e;
      }
      if (tailOn) {
        const e = sEnd - s;
        if (endKind === 'lift' && e < liftLen) {
          const f = clamp2(e / liftLen);
          v2 *= 0.2 + 0.8 * f * f;
        } else if (endKind === 'heap' && e < 8) v2 *= 1 + 0.22 * (1 - e / 8);
      }
      segPatch[k] = v2;
    }
    return v2;
  };
  void segHead;
  const buckets = /* @__PURE__ */ new Map();
  for (let j = 0; j < nl; j++) {
    const a = ls[j],
      b = le[j];
    if (b - a < 0.15) continue;
    let runA = -1,
      runQ = -1,
      runBl = -1,
      runEnd = 0,
      runSegs = 0,
      runWin = 0;
    const emit = () => {
      if (runA < 0) return;
      const pos0 = runA,
        pos1 = runEnd;
      const bl = runBl;
      const cr = bl ? rgb[0] + (SHEEN_GREY[0] - rgb[0]) * bl * 0.15 : rgb[0];
      const cg = bl ? rgb[1] + (SHEEN_GREY[1] - rgb[1]) * bl * 0.15 : rgb[1];
      const cb = bl ? rgb[2] + (SHEEN_GREY[2] - rgb[2]) * bl * 0.15 : rgb[2];
      const key2 = (runWin * 16 + runQ) * 8 + bl;
      let bk = buckets.get(key2);
      if (!bk) {
        bk = { q: runQ, r: cr, g: cg, b: cb, v: [] };
        buckets.set(key2, bk);
      }
      const v2 = bk.v;
      const c0 = v2.length;
      v2.push(0);
      v2.push(ptx(j, pos0), pty(j, pos0));
      for (let i = Math.floor(pos0) + 1; i < pos1 - 1e-6; i++) v2.push(ptx(j, i), pty(j, i));
      v2.push(ptx(j, pos1), pty(j, pos1));
      v2.push(ptx(j + 1, pos1), pty(j + 1, pos1));
      for (let i = Math.ceil(pos1 - 1e-6) - 1; i > pos0 + 1e-6; i--)
        v2.push(ptx(j + 1, i), pty(j + 1, i));
      v2.push(ptx(j + 1, pos0), pty(j + 1, pos0));
      v2[c0] = (v2.length - c0 - 1) >> 1;
      runA = -1;
    };
    for (let k = segAt(a); k < n - 1 && su[k] < b; k++) {
      const sa = Math.max(su[k], a),
        sb = Math.min(su[k + 1], b);
      if (sb - sa < 0.04) continue;
      const ds = su[k + 1] - su[k] || 1;
      const ta = (sa - su[k]) / ds,
        tb = (sb - su[k]) / ds;
      const s = 0.5 * (sa + sb);
      const pe =
        (T.pMap0 + T.pMap1 * p) *
        alpha *
        lh[j] *
        lTilt[j] *
        segPatchAt(k, 0.5 * (su[k] + su[k + 1])) *
        (1 + T.laneWobble * noise13(seed + 100 + j, s / 30));
      const q = Math.round(clamp2(pe, 0, 0.985) * AQ);
      if (q <= 0) {
        if (runA >= 0) {
          emit();
        }
        continue;
      }
      const bl = 0;
      const win = Math.floor(s / T.pathWindow);
      if (runA >= 0 && (q !== runQ || bl !== runBl || win !== runWin || runSegs >= 40)) emit();
      if (runA < 0) {
        runA = k + ta;
        runQ = q;
        runBl = bl;
        runSegs = 0;
        runWin = win;
      }
      runEnd = k + tb;
      runSegs++;
    }
    emit();
  }
  for (const bk of buckets.values()) {
    env.style(bk.r, bk.g, bk.b, bk.q);
    ctx.beginPath();
    const v2 = bk.v;
    for (let i = 0; i < v2.length;) {
      const cnt = v2[i++];
      ctx.moveTo(v2[i], v2[i + 1]);
      for (let m = 1; m < cnt; m++) ctx.lineTo(v2[i + 2 * m], v2[i + 2 * m + 1]);
      ctx.closePath();
      i += cnt * 2;
    }
    ctx.fill();
  }
  {
    const W = 70,
      nSlots = clamp2(Math.round(wU / 6), 1, 9);
    const sA = P.sStart,
      sB = sEnd;
    const tint = clamp2(0.16 + shineC * 1.05, 0, 0.62);
    const sr = rgb[0] + (245 - rgb[0]) * tint,
      sg = rgb[1] + (240 - rgb[1]) * tint,
      sb = rgb[2] + (227 - rgb[2]) * tint;
    const aq = Math.max(1, Math.round(AQ * clamp2(0.2 + 0.4 * shineC + 0.2 * heavy, 0.15, 0.7)));
    let styled = false;
    for (let wi = Math.floor(sA / W) - 1; wi <= Math.floor(sB / W); wi++) {
      for (let m = 0; m < nSlots; m++) {
        if (hashf(seed, 800 + m, wi) > T.streakRate * (0.5 + heavy)) continue;
        const f = 0.12 + 0.76 * hashf(seed, 820 + m, wi);
        const sa = (wi + hashf(seed, 840 + m, wi) * 0.8) * W;
        const len = 14 + 52 * hashf(seed, 860 + m, wi);
        const s0v = Math.max(sa, sA + setLen),
          s1v = Math.min(sa + len, sB - (tailOn ? 2 : 0));
        if (s1v - s0v < 6) continue;
        const half = (0.35 + 0.35 * hashf(seed, 880 + m, wi)) / Math.max(4, wU);
        const fa = f - half,
          fb = f + half;
        if (!styled) {
          env.style(sr, sg, sb, aq);
          styled = true;
        }
        ctx.beginPath();
        let started = false;
        const k0 = segAt(s0v),
          k1 = segAt(s1v);
        const edge = (ff, k, t) => {
          const k2 = Math.min(k + 1, n - 1);
          const off0 = -hwL[k] + ff * (hwL[k] + hwR[k]),
            off1 = -hwL[k2] + ff * (hwL[k2] + hwR[k2]);
          const x0 = X[k] + NX[k] * off0,
            y0 = Y[k] + NY[k] * off0,
            x1 = X[k2] + NX[k2] * off1,
            y1 = Y[k2] + NY[k2] * off1;
          return [x0 + (x1 - x0) * t, y0 + (y1 - y0) * t];
        };
        const pts1 = [],
          pts2 = [];
        for (let k = k0; k <= k1; k++) {
          const ta = k === k0 ? (s0v - su[k]) / (su[k + 1] - su[k] || 1) : 0;
          pts1.push(edge(fa, k, ta));
          pts2.push(edge(fb, k, ta));
        }
        pts1.push(edge(fa, k1, (s1v - su[k1]) / (su[k1 + 1] - su[k1] || 1)));
        pts2.push(edge(fb, k1, (s1v - su[k1]) / (su[k1 + 1] - su[k1] || 1)));
        ctx.moveTo(pts1[0][0], pts1[0][1]);
        for (let i = 1; i < pts1.length; i++) ctx.lineTo(pts1[i][0], pts1[i][1]);
        for (let i = pts2.length - 1; i >= 0; i--) ctx.lineTo(pts2[i][0], pts2[i][1]);
        ctx.closePath();
        ctx.fill();
        void started;
      }
    }
  }
  if (env.dirCtx) {
    const dctx = env.dirCtx,
      QD = env.QD;
    let runA = -1,
      runBin = -1,
      runEnd = 0;
    const emitDir = () => {
      if (runA < 0) return;
      const pos0 = runA,
        pos1 = runEnd;
      env.dirStyle(runBin);
      dctx.beginPath();
      dctx.moveTo(ptx(0, pos0), pty(0, pos0));
      for (let i = Math.floor(pos0) + 1; i < pos1 - 1e-6; i++) dctx.lineTo(ptx(0, i), pty(0, i));
      dctx.lineTo(ptx(0, pos1), pty(0, pos1));
      dctx.lineTo(ptx(nl, pos1), pty(nl, pos1));
      for (let i = Math.ceil(pos1 - 1e-6) - 1; i > pos0 + 1e-6; i--)
        dctx.lineTo(ptx(nl, i), pty(nl, i));
      dctx.lineTo(ptx(nl, pos0), pty(nl, pos0));
      dctx.closePath();
      dctx.fill();
      runA = -1;
    };
    let smin = 1e9,
      smax = -1e9;
    for (let j = 0; j < nl; j++) {
      if (ls[j] < smin) smin = ls[j];
      if (le[j] > smax) smax = le[j];
    }
    for (let k = segAt(smin); k < n - 1 && su[k] < smax; k++) {
      const sa = Math.max(su[k], smin),
        sb = Math.min(su[k + 1], smax);
      if (sb - sa < 0.04) continue;
      const ds = su[k + 1] - su[k] || 1;
      const th2 = 2 * Math.atan2(P.ty[k] + P.ty[k + 1], P.tx[k] + P.tx[k + 1]);
      let bin = Math.round((th2 / 6.283185) * QD);
      bin = ((bin % QD) + QD) % QD;
      if (runA >= 0 && (bin !== runBin || k + (sb - su[k]) / ds - runA > 12)) emitDir();
      if (runA < 0) {
        runA = k + (sa - su[k]) / ds;
        runBin = bin;
      }
      runEnd = k + (sb - su[k]) / ds;
    }
    emitDir();
  }
  if (P.sStart < 0.6 && (start === 'heap' || (p > 0.75 && hashf(seed, 8) < 0.5))) {
    const cnt = 1 + ((hashf(seed, 9) * 3) | 0);
    for (let i = 0; i < cnt; i++) {
      const s = 0.4 + 6 * hashf(seed, 10, i);
      const k = Math.min(n - 1, segAt(s));
      const side = hashf(seed, 11, i) * 2 - 1;
      const off = side * (Math.max(hwL[k], hwR[k]) * 0.75 + 0.6 * S);
      crumb(
        env,
        X[k] + NX[k] * off,
        Y[k] + NY[k] * off,
        (0.7 + 1.5 * hashf(seed, 12, i)) * S * (0.5 + 0.02 * wU),
        seed,
        10 + i,
        Math.round(0.85 * AQ),
        rgb,
      );
    }
  }
  if (tailOn && endKind === 'heap' && p > 0.6 && hashf(seed, 13) < 0.22) {
    const k = n - 1;
    const f = (3 + 5 * hashf(seed, 14)) * S,
      sd = (hashf(seed, 15) - 0.5) * wU * 0.4 * S;
    crumb(
      env,
      X[k] + P.tx[k] * f + NX[k] * sd,
      Y[k] + P.ty[k] * f + NY[k] * sd,
      (1.2 + 1.6 * hashf(seed, 16)) * S,
      seed,
      20,
      Math.round(0.9 * AQ),
      rgb,
    );
  }
}

// still-here/engine/pens.js
var TUNE = {
  paper: { white: 0.05, soften: 1 },
  // fixed tooth: share of uncorrelated grain, passes of 1-2-1 softening
  bp: {
    step: 2,
    // ribbon vertex spacing along the arc (u) ...
    minStepPx: 2,
    // ... but never finer than this many output px (keeps 540 px drafts fast)
    slowK: 25,
    // curvature (rad/u) -> "slow" (tight curves are pulled slowly: wider, darker)
    pressWalk: 0.14,
    // amplitude of the slow pressure walk
    swell: 0.27,
    // width swell / pinch on slow pulls
    inkWalk: 0.2,
    // slow density walk (ink supply)
    pF0: 0.25,
    pF1: 1.1,
    // density factor = pF0 + pF1 * pressure (0.25 -> pale, 0.95 -> pressed)
    wF0: 0.55,
    wF1: 0.7,
    // width factor = wF0 + wF1 * pressure (p 0.25 -> 2.2 u, 0.95 -> 3.7 u at w = 3)
    flickRate: 0.72,
    // share of strokes that end in a lifting flick (thin, pale tail)
    blobRate: 0.62,
    // share of strokes that start with a pause blob
    blobR: [2.1, 2.7],
    // start blob radius (u) => 4.2-5.4 u across
    blobDens: 2.5,
    // blob density (raw units, LUT plateau ~4)
    endBlobRate: 0.18,
    // pressed (non flick) ends that leave a bead
    gapWindow: 200,
    gapRate: 0.55,
    gapLen: [0.8, 3.2],
    // one clean skip per ~360 u of line on average
    gloopRate: 0.16,
    // beads on slow pulls
    sheenGain: 0.6,
    // burnish deposit
    densScale: 60,
    // canvas levels per 1.0 density
    // ---- density -> paper (pass) ----
    skipA: 0.7,
    skipB: 0.5,
    skipSoft: 0.12,
    // tooth bite: skip height = skipA*t^2 + skipB*t^6
    toothTone: 0.1,
    // +-5 % density variation with the grain under the line
    sheenColor: '#46557F',
    sheenStart: 2.4,
    sheenSpan: 1.3,
    sheenMax: 0.55,
    opaque: 0.55,
    // over other media a ballpoint line is part dye (multiply), part opaque ink
  },
  wax: {
    step: 3,
    // vertex spacing along the arc (u) ...
    minStepPx: 2.5,
    // ... but never finer than this many output px
    AQ: 24,
    // alpha levels
    pathWindow: 90,
    // polygons of one alpha level are merged into one fill per absolute-arc-length window (keeps a partly revealed stroke identical to the finished one)
    pMap0: 0.1,
    pMap1: 0.95,
    // lane pressure = pMap0 + pMap1 * stroke.p
    lanePitch: 5,
    // stick-face ridge pitch (u)
    laneH0: 0.72,
    // weakest inner lane relative to the strongest
    laneWobble: 0.12,
    // slow pressure wobble of each lane
    streakRate: 0.6,
    // chance per 70 u window per slot of a burnish streak (thin lighter line along the pull)
    edgeH: 0.5,
    // outer edge lanes carry less wax (crumbly edge)
    grooveDepth: 0.42,
    toneSD: 0.06,
    // per-stroke tone variation
    liftBase: 8,
    liftSpeed: 30,
    // flick-off length (u)
    shine: 0.42,
    // burnish strength for black (others scale with darkness)
    // ---- deposit -> paper (pass) ----
    plane: 0.02,
    slope: 1,
    cap: 0.99,
    rGamma: 2,
    // share of grains that take wax = plane + slope * (1 - (1-A)^rGamma)
    soft: 0.22,
    // softness of the grain threshold (grain-height range that is only part covered)
    cov0: 0.72,
    // a caught grain covers this much at least
    pitAbove: 0.45,
    pitFilm: 0.8,
    bareQ: 0.06,
    // pits under pressed wax (deposit > pitAbove) hold a thin film; the share bareQ of the low patches stays bare
    thinMix: 0.27,
    // thin film = colour mixed this far toward paper
    fk: 4,
    // film saturation with deposit
    toneTooth: 0.1,
    // packed colour lightens/darkens with the grain
    multiply: 1,
    // weight of the multiply-normalised blend over ballpoint ink
    mulSoft: 0.6,
    // how much of the wax's darkening the ink under it feels (wax is translucent: the line shows through)
    drag: 2,
    formAmp: 0.05,
    // the stick drags each catch along the travel (px each side at 1080); formAmp = sheet cloudiness
  },
};
var hexCache = /* @__PURE__ */ new Map();
function rgbOf(hex) {
  let v = hexCache.get(hex);
  if (!v) {
    v = hexToRgb(
      typeof hex === 'string' && hex[0] === '#' && hex.length >= 7 ? hex : resolveColor('wax', hex),
    );
    hexCache.set(hex, v);
  }
  return v;
}
function buildInkLut(T) {
  const stops = [
    [0, [245, 240, 227]],
    [0.5, [142, 157, 203]],
    [1, [90, 115, 182]],
    [1.9, [58, 83, 159]],
    [2.7, [43, 65, 144]],
    [3.5, [28, 45, 114]],
    [4, [21, 35, 90]],
  ];
  const sat = (d) => (d < 1.2 ? d : 1.2 + 2.8 * (1 - Math.exp(-(d - 1.2) / 1.9)));
  const N = 1024,
    dmax = 255 / T.densScale;
  const lut = new Uint8Array(N * 3);
  for (let i = 0; i < N; i++) {
    const d = sat((i / (N - 1)) * dmax);
    let k = 1;
    while (k < stops.length - 1 && stops[k][0] < d) k++;
    const a = stops[k - 1],
      b = stops[k];
    const t = clamp2((d - a[0]) / (b[0] - a[0]));
    for (let c = 0; c < 3; c++) lut[i * 3 + c] = Math.round(a[1][c] + (b[1][c] - a[1][c]) * t);
  }
  return lut;
}
function createInkwell({ createCanvas, size = 1080 } = {}) {
  const N = size;
  const S = N / 1080;
  const paper = createPaper({ size: N, ...(TUNE.paper || {}) });
  const tooth = paper.tooth,
    low = paper.low,
    form = paper.form;
  const Tbp = TUNE.bp,
    Twx = TUNE.wax;
  const PR = PAPER_RGB[0],
    PG = PAPER_RGB[1],
    PB = PAPER_RGB[2];
  const paperU32 = (255 << 24) | (PB << 16) | (PG << 8) | PR;
  const outCanvas = createCanvas(N, N);
  const outCtx = outCanvas.getContext('2d', { willReadFrequently: true });
  const frameImg = outCtx.createImageData(N, N);
  const F = frameImg.data;
  const F32 = new Uint32Array(F.buffer, F.byteOffset, N * N);
  const inkD = new Uint8Array(N * N);
  let inkUsed = false;
  const cvD = createCanvas(N, N);
  const cD = cvD.getContext('2d', { willReadFrequently: true });
  cD.fillStyle = '#000';
  cD.fillRect(0, 0, N, N);
  cD.globalCompositeOperation = 'lighter';
  const cvW = createCanvas(N, N);
  const cW = cvW.getContext('2d', { willReadFrequently: true });
  const cvT = createCanvas(N, N);
  const cT = cvT.getContext('2d', { willReadFrequently: true });
  const QD = 24;
  const dirStyles = [];
  for (let b = 0; b < QD; b++) {
    const a = (b / QD) * 6.283185;
    dirStyles.push(
      `rgb(${Math.round(128 + 127 * Math.cos(a))},${Math.round(128 + 127 * Math.sin(a))},0)`,
    );
  }
  let dirLast = -1;
  const dirTooth = getDirTooth(paper, Twx.drag);
  const dragStr = new Float32Array(4096);
  const dragF0 = new Int32Array(4096),
    dragF1 = new Int32Array(4096),
    dragT = new Float32Array(4096);
  for (let idx = 0; idx < 4096; idx++) {
    const R8 = (idx >> 6) * 4 + 2,
      G8 = (idx & 63) * 4 + 2;
    const x = (R8 - 128) / 127,
      y = (G8 - 128) / 127;
    dragStr[idx] = Math.min(1, Math.hypot(x, y));
    let th = Math.atan2(y, x) / 2;
    if (th < 0) th += Math.PI;
    const u = (th / Math.PI) * DIR_FIELDS;
    const f0 = Math.floor(u) % DIR_FIELDS;
    dragF0[idx] = f0 * (N * N);
    dragF1[idx] = ((f0 + 1) % DIR_FIELDS) * (N * N);
    dragT[idx] = u - Math.floor(u);
  }
  const formS = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) formS[i] = form[i] * Twx.formAmp;
  const skipH = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) {
    const t = tooth[i];
    const t2 = t * t;
    skipH[i] = Tbp.skipA * t2 + Tbp.skipB * t2 * t2 * t2;
  }
  const lut = buildInkLut(Tbp);
  const sheenRgb = hexToRgb(Tbp.sheenColor);
  const bpStyles = new Array(256 * 4);
  for (let q = 0; q < 256; q++)
    for (let g = 0; g < 4; g++) bpStyles[q + 256 * g] = `rgb(${q},${g * 32},0)`;
  let bpLast = -1;
  const bpEnv = {
    ctx: cD,
    style(q, g) {
      const key2 = q + 256 * g;
      if (key2 !== bpLast) {
        cD.fillStyle = bpStyles[key2];
        bpLast = key2;
      }
    },
    q(d) {
      const v = Math.round((d * Tbp.densScale) / 3) * 3;
      return v > 255 ? 255 : v < 0 ? 0 : v;
    },
  };
  const wxStyleCache = /* @__PURE__ */ new Map();
  let wxLast = -1;
  const AQ = Twx.AQ;
  const wxEnv = {
    ctx: cW,
    AQ,
    dirCtx: cT,
    QD,
    dirStyle(b) {
      if (b !== dirLast) {
        cT.fillStyle = dirStyles[b];
        dirLast = b;
      }
    },
    rgb: rgbOf,
    style(r, g, b, aq) {
      const key2 = ((Math.round(r) * 256 + Math.round(g)) * 256 + Math.round(b)) * 64 + aq;
      if (key2 !== wxLast) {
        let s = wxStyleCache.get(key2);
        if (s === void 0) {
          s = `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${(aq / AQ).toFixed(3)})`;
          wxStyleCache.set(key2, s);
        }
        cW.fillStyle = s;
        wxLast = key2;
      }
    },
  };
  function runBox(list) {
    let px0 = 1e9,
      py0 = 1e9,
      px1 = -1e9,
      py1 = -1e9;
    const keep = [];
    for (const st of list) {
      const pad =
        (st.w > 0 ? st.w : (st.tool === 'wax' ? 26 : 3) * S) * 1.6 +
        8 * S +
        (st.tool === 'wax' ? 6 : 0);
      let a0 = 1e9,
        b0 = 1e9,
        a1 = -1e9,
        b1 = -1e9;
      for (const q of st.pts) {
        const x = q[0],
          y = q[1];
        if (!(x === x && y === y)) continue;
        if (x < a0) a0 = x;
        if (x > a1) a1 = x;
        if (y < b0) b0 = y;
        if (y > b1) b1 = y;
      }
      if (a0 > a1) continue;
      a0 -= pad;
      a1 += pad;
      b0 -= pad;
      b1 += pad;
      if (a1 < 0 || a0 > N || b1 < 0 || b0 > N) continue;
      if (a0 < px0) px0 = a0;
      if (a1 > px1) px1 = a1;
      if (b0 < py0) py0 = b0;
      if (b1 > py1) py1 = b1;
      keep.push(st);
    }
    const bx = Math.max(0, Math.floor(px0)),
      by = Math.max(0, Math.floor(py0));
    const ex = Math.min(N, Math.ceil(px1)),
      ey = Math.min(N, Math.ceil(py1));
    if (!keep.length || ex <= bx || ey <= by) return null;
    return { x: bx, y: by, w: ex - bx, h: ey - by, list: keep };
  }
  function passBp(box) {
    const id = cD.getImageData(box.x, box.y, box.w, box.h);
    const D = id.data;
    const bw = box.w;
    const dScale = 1 / Tbp.densScale;
    const lutK = 1023 / (255 / Tbp.densScale);
    const tt = Tbp.toothTone;
    const soft = 1 / Tbp.skipSoft;
    const sStart = Tbp.sheenStart,
      sSpan = 1 / Tbp.sheenSpan,
      sMax = Tbp.sheenMax;
    const opq = Tbp.opaque;
    const shR = sheenRgb[0],
      shG = sheenRgb[1],
      shB = sheenRgb[2];
    for (let y = 0; y < box.h; y++) {
      let i = (box.y + y) * N + box.x;
      let j = y * bw * 4;
      for (let x = 0; x < bw; x++, i++, j += 4) {
        const r = D[j];
        if (r === 0) continue;
        const d = r * dScale;
        const th = tooth[i];
        let gate = (d - skipH[i]) * soft + 0.5;
        if (gate <= 0) continue;
        if (gate > 1) gate = 1;
        const de = d * gate * (1 + (0.5 - th) * tt);
        let li = (de * lutK) | 0;
        if (li <= 0) continue;
        if (li > 1023) li = 1023;
        li *= 3;
        let cr = lut[li],
          cg = lut[li + 1],
          cb = lut[li + 2];
        const gw = D[j + 1];
        if (gw > 0 && de > sStart) {
          let sw5 = (de - sStart) * sSpan;
          if (sw5 > 1) sw5 = 1;
          sw5 *= (gw > 128 ? 1 : gw / 128) * sMax;
          cr += (shR - cr) * sw5;
          cg += (shG - cg) * sw5;
          cb += (shB - cb) * sw5;
        }
        const fj = i * 4;
        const under = F32[i];
        if (under === paperU32) {
          F[fj] = cr;
          F[fj + 1] = cg;
          F[fj + 2] = cb;
        } else {
          const ur = F[fj],
            ug = F[fj + 1],
            ub = F[fj + 2];
          let o = de * 1.2;
          if (o > 1) o = 1;
          o *= opq;
          const mr = (ur * cr) / PR,
            mg = (ug * cg) / PG,
            mb = (ub * cb) / PB;
          F[fj] = mr + (cr - mr) * o;
          F[fj + 1] = mg + (cg - mg) * o;
          F[fj + 2] = mb + (cb - mb) * o;
        }
        let iv = inkD[i] + de * 40;
        inkD[i] = iv > 255 ? 255 : iv;
      }
    }
    inkUsed = true;
  }
  const waxLut = { r: new Float32Array(256), film: new Float32Array(256), pa: new Float32Array(256) };
  for (let a8 = 0; a8 < 256; a8++) {
    const A = a8 / 255;
    waxLut.r[a8] = Math.min(Twx.cap, Twx.plane + Twx.slope * (1 - Math.pow(1 - A, Twx.rGamma)));
    waxLut.film[a8] = 1 - Math.exp(-A * Twx.fk);
    waxLut.pa[a8] = Math.min(1, Math.max(0, (A - Twx.pitAbove) / 0.35));
  }
  function passWax(box) {
    const id = cW.getImageData(box.x, box.y, box.w, box.h);
    const D = id.data;
    const DD = cT.getImageData(box.x, box.y, box.w, box.h).data;
    const bw = box.w;
    const { plane, slope, cap, soft, cov0, pitAbove, pitFilm, bareQ, thinMix, fk, toneTooth, rGamma } =
      Twx;
    const invSoft = 1 / soft;
    const mulW = Twx.multiply,
      mulSoft = Twx.mulSoft;
    const rL = waxLut.r,
      fL = waxLut.film,
      pL = waxLut.pa;
    for (let y = 0; y < box.h; y++) {
      let i = (box.y + y) * N + box.x;
      let j = y * bw * 4;
      for (let x = 0; x < bw; x++, i++, j += 4) {
        const a8 = D[j + 3];
        if (a8 < 4) continue;
        const A = a8 * (1 / 255);
        const th0 = tooth[i];
        let th = th0;
        if (DD[j + 3] >= 40) {
          const di = ((DD[j] >> 2) << 6) | (DD[j + 1] >> 2);
          if (dragStr[di] > 0.35) {
            const tt = dragT[di];
            th = (dirTooth[dragF0[di] + i] * (1 - tt) + dirTooth[dragF1[di] + i] * tt) * (1 / 255);
          }
        }
        th += formS[i];
        const r = rL[a8];
        let tau = (th - (1 - r)) * invSoft + 0.5;
        if (tau > 1) tau = 1;
        else if (tau < 0) tau = 0;
        let pit = 0;
        if (A > pitAbove) {
          const pa = pL[a8];
          let lg = (low[i] - (bareQ - 0.06)) * (1 / 0.12);
          if (lg < 0) lg = 0;
          else if (lg > 1) lg = 1;
          pit = pitFilm * pa * lg;
        }
        const covT = pit + (1 - pit) * tau * (cov0 + (1 - cov0) * tau);
        if (covT < 0.012) continue;
        const cr = D[j],
          cgc = D[j + 1],
          cb = D[j + 2];
        const film = tau * fL[a8];
        const tone = 1 + (th0 - 0.5) * toneTooth;
        const pr = cr * tone,
          pg = cgc * tone,
          pb = cb * tone;
        const tr = cr + (PR - cr) * thinMix,
          tg = cgc + (PG - cgc) * thinMix,
          tb = cb + (PB - cb) * thinMix;
        const wr = tr + (pr - tr) * film,
          wg = tg + (pg - tg) * film,
          wb = tb + (pb - tb) * film;
        const fj = i * 4;
        const under = F32[i];
        if (under === paperU32) {
          F[fj] = PR + (wr - PR) * covT;
          F[fj + 1] = PG + (wg - PG) * covT;
          F[fj + 2] = PB + (wb - PB) * covT;
        } else {
          const ur = F[fj],
            ug = F[fj + 1],
            ub = F[fj + 2];
          let m = inkD[i] * (1 / 90);
          if (m > 1) m = 1;
          m *= mulW;
          const sr = ur + (wr - ur) * covT,
            sg = ug + (wg - ug) * covT,
            sb = ub + (wb - ub) * covT;
          if (m > 0) {
            const k = covT;
            const mr = ur * (1 - k * mulSoft * (1 - wr / PR)),
              mg = ug * (1 - k * mulSoft * (1 - wg / PG)),
              mb = ub * (1 - k * mulSoft * (1 - wb / PB));
            F[fj] = sr + (mr - sr) * m;
            F[fj + 1] = sg + (mg - sg) * m;
            F[fj + 2] = sb + (mb - sb) * m;
          } else {
            F[fj] = sr;
            F[fj + 1] = sg;
            F[fj + 2] = sb;
          }
        }
      }
    }
  }
  const stats = { draw: 0, pass: 0, put: 0, total: 0 };
  function render(strokes, f) {
    const tStart = performance.now();
    stats.draw = stats.pass = stats.put = 0;
    F32.fill(paperU32);
    if (inkUsed) {
      inkD.fill(0);
      inkUsed = false;
    }
    let i = 0;
    const n = strokes.length;
    while (i < n) {
      const tool = strokes[i].tool;
      let j = i;
      while (j < n && strokes[j].tool === tool) j++;
      const run = [];
      for (let k = i; k < j; k++) {
        const st = strokes[k];
        if (!st.pts || st.pts.length < 1 || (st.alpha != null && st.alpha <= 4e-3)) continue;
        run.push(st);
      }
      i = j;
      if (!run.length) continue;
      const box = runBox(run);
      if (!box) continue;
      if (tool === 'bp') {
        bpLast = -1;
        const t0 = performance.now();
        for (const st of box.list)
          drawBp(bpEnv, st, S, Tbp, bpBaseDensity(resolveColor('bp', st.color || 'blue')));
        const t1 = performance.now();
        passBp(box);
        stats.draw += t1 - t0;
        stats.pass += performance.now() - t1;
        cD.globalCompositeOperation = 'source-over';
        cD.fillStyle = '#000';
        cD.fillRect(box.x, box.y, box.w, box.h);
        cD.globalCompositeOperation = 'lighter';
        bpLast = -1;
      } else {
        wxLast = -1;
        const t0 = performance.now();
        for (const st of box.list) drawWax(wxEnv, st, S, Twx);
        const t1 = performance.now();
        passWax(box);
        stats.draw += t1 - t0;
        stats.pass += performance.now() - t1;
        cW.clearRect(box.x, box.y, box.w, box.h);
        cT.clearRect(box.x, box.y, box.w, box.h);
        dirLast = -1;
        wxLast = -1;
      }
    }
    const t2 = performance.now();
    outCtx.putImageData(frameImg, 0, 0);
    stats.put = performance.now() - t2;
    stats.total = performance.now() - tStart;
    return outCanvas;
  }
  return { size: N, render, paper, tune: TUNE, stats };
}

// still-here/engine/compose.js
init_path();
init_rng();
init_marks();
init_camera();
init_palette();
var NOISE_X = 5369127;
var NOISE_Y = 3832853;
var scratchK = new Float64Array(512);
var clamp3 = (x, a, b) => (x < a ? a : x > b ? b : x);
var sstep = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
function hesitations(seed, lenU) {
  if (lenU < 150) return null;
  const out = [];
  let pos = 40 + 260 * rand2(seed, 501);
  let k = 0;
  while (pos < lenU - 25 && out.length < 24) {
    out.push({
      pos,
      amp: (0.55 + 0.75 * rand2(seed, 510 + k)) * (rand2(seed, 530 + k) < 0.5 ? -1 : 1),
      hw: 4 + 5 * rand2(seed, 550 + k),
      dwell: rand2(seed, 570 + k) < 0.65,
    });
    pos += 280 + 520 * rand2(seed, 520 + k);
    k++;
  }
  return out.length ? out : null;
}
function composeMarks(marks, o) {
  const size = o.size,
    f = o.f | 0;
  const M2 = screenMatrix(o.cam, size, f);
  const Mh = screenMatrix({ x: 540, y: 540, z: 1, rot: 0, shake: 0 }, size, f);
  const scale = M2.scale;
  const f2 = f >> 1;
  const ds = Math.max(1.3, 2 * scale);
  const zp = clamp3(M2.z, 0.5, 2);
  const pu = scale * zp;
  const strokes = [];
  const W = size,
    H3 = size;
  for (let mi = 0; mi < marks.length; mi++) {
    let base = function (s) {
        if (closed && s > Lloop) s -= Lloop;
        if (s < 0) s = 0;
        else if (s > Lloop) s = Lloop;
        while (cur > 0 && S[cur] > s) cur--;
        while (cur < cnt - 2 && S[cur + 1] < s) cur++;
        const s0 = S[cur],
          d = S[cur + 1] - s0;
        const t = d > 1e-9 ? (s - s0) / d : 0;
        const x0 = xy[2 * cur],
          y0 = xy[2 * cur + 1],
          x1 = xy[2 * cur + 2],
          y1 = xy[2 * cur + 3];
        bx = x0 + (x1 - x0) * t;
        by = y0 + (y1 - y0) * t;
        if (d > 1e-9) {
          tx = (x1 - x0) / d;
          ty = (y1 - y0) / d;
        }
      },
      hand = function (s) {
        const sw5 = s / pu;
        let ax = 0,
          ay = 0;
        if (mix < 1 && handK > 0) {
          const q = sw5 / lamA + phA;
          ax = ampA * 1.25 * (0.8 * noise1(q, sxA) + 0.35 * noise1(q * 2.3 + 17, sxA + 1));
          ay = ampA * 1.25 * (0.8 * noise1(q + 31.7, syA) + 0.35 * noise1(q * 2.3 + 5, syA + 1));
        }
        if (mix > 0 && handK > 0) {
          const q = sw5 / lamB + phB;
          const bxv = ampB * 1.25 * (0.8 * noise1(q, sxB) + 0.35 * noise1(q * 2.3 + 17, sxB + 1));
          const byv = ampB * 1.25 * (0.8 * noise1(q + 31.7, syB) + 0.35 * noise1(q * 2.3 + 5, syB + 1));
          ax = ax * (1 - mix) + bxv * mix;
          ay = ay * (1 - mix) + byv * mix;
        }
        if (boilAmp > 0) {
          const q1 = sw5 / 17 + bph,
            q23 = sw5 / 6.5,
            q3 = sw5 / 90;
          ax += boilAmp * (0.7 * noise1(q1, bsx) + 0.45 * noise1(q23, bsx2) + 0.35 * noise1(q3, bsx3));
          ay +=
            boilAmp *
            (0.7 * noise1(q1 + 13.1, bsy) +
              0.45 * noise1(q23 + 9.7, bsy2) +
              0.35 * noise1(q3 + 3.3, bsy3));
        }
        if (hes) {
          for (let h = 0; h < hes.length; h++) {
            const e = hes[h];
            const u = (sw5 - (e.pos - e.hw)) / (2 * e.hw);
            if (u > 0 && u < 1) {
              const b = Math.sin(Math.PI * u) * e.amp * hesK;
              ax += ty * b;
              ay -= tx * b;
            }
          }
        }
        if (ovPx > 0 && s > Lloop) {
          const g = ovSide * ovG * sstep((s - Lloop) / ovPx);
          ax += ty * g;
          ay -= tx * g;
        }
        dx = ax;
        dy = ay;
      };
    const src = marks[mi];
    const m = norm(src, mi);
    if (m.alpha <= 4e-3) continue;
    if (m.rb - m.ra <= 1e-5) continue;
    const pts = m.pts;
    const nIn = pts.length;
    if (scratchK.length < nIn * 2 + 4) scratchK = new Float64Array(nIn * 4 + 8);
    const K = scratchK;
    let n = 0;
    let minx = Infinity,
      miny = Infinity,
      maxx = -Infinity,
      maxy = -Infinity;
    const T = m.hud ? Mh : M2;
    for (let i = 0; i < nIn; i++) {
      const wx3 = pts[i][0],
        wy = pts[i][1];
      const sx = T.a * wx3 + T.c * wy + T.e,
        sy = T.b * wx3 + T.d * wy + T.f;
      if (n > 0 && Math.abs(sx - K[2 * n - 2]) < 0.02 && Math.abs(sy - K[2 * n - 1]) < 0.02) continue;
      K[2 * n] = sx;
      K[2 * n + 1] = sy;
      n++;
      if (sx < minx) minx = sx;
      if (sx > maxx) maxx = sx;
      if (sy < miny) miny = sy;
      if (sy > maxy) maxy = sy;
    }
    const wpx = m.w * scale;
    const margin = wpx * 0.7 + 14 * scale + 6;
    if (maxx < -margin || minx > W + margin || maxy < -margin || miny > H3 + margin) continue;
    let closed = m.closed && n >= 3;
    if (closed) {
      if (Math.abs(K[2 * n - 2] - K[0]) < 0.5 * scale && Math.abs(K[2 * n - 1] - K[1]) < 0.5 * scale)
        n--;
      if (n < 3) closed = false;
    }
    if (n < 2) {
      const x = K[0],
        y = K[1];
      K[2] = x + 0.3 * scale;
      K[3] = y + 0.15 * scale;
      n = 2;
      closed = false;
    }
    const cr = denseCR(K, n, closed, ds);
    const xy = cr.xy,
      S = cr.s,
      cnt = cr.count,
      Lloop = cr.length;
    if (!(Lloop > 0)) continue;
    const seed = m.seed;
    const seedB = m.mix > 0 ? m.seedB : seed;
    const mix = m.mix > 0 ? clamp3(m.mix, 0, 1) : 0;
    const seedC = mix >= 0.5 ? seedB : seed;
    const lenU = Lloop / pu;
    const lenFac = clamp3(lenU / 50, 0.25, 1);
    const toolAmp = m.tool === 'wax' ? 1.25 : 1;
    const handK = m.hand * lenFac * toolAmp * scale;
    const ampA = (0.8 + 1.4 * rand2(seed, 1)) * handK,
      lamA = 40 + 120 * rand2(seed, 2);
    const ampB = (0.8 + 1.4 * rand2(seedB, 1)) * handK,
      lamB = 40 + 120 * rand2(seedB, 2);
    const phA = 100 * rand2(seed, 3),
      phB = 100 * rand2(seedB, 3);
    const sxA = h32(seed, NOISE_X),
      syA = h32(seed, NOISE_Y),
      sxB = h32(seedB, NOISE_X),
      syB = h32(seedB, NOISE_Y);
    const boilAmp = 1.4 * m.boil * clamp3(lenU / 16, 0.35, 1) * scale;
    const bs = h32(seedC, f2 + 7919);
    const bsx = h32(bs, 11),
      bsy = h32(bs, 12),
      bsx2 = h32(bs, 13),
      bsy2 = h32(bs, 14),
      bsx3 = h32(bs, 15),
      bsy3 = h32(bs, 16);
    const bph = 50 * rand2(seedC, 4);
    const hes = hesitations(seedC, lenU);
    const hesK = hes ? handK : 0;
    let Lfull = Lloop,
      ovPx = 0,
      ovSide = 1,
      ovG = 0;
    if (closed && lenU > 14) {
      const r = rand2(seedC, 11);
      const rr = rand2(seedC, 12);
      if (r < 0.55) {
        ovPx = clamp3(lenU * (0.025 + 0.05 * rr), 3, 26) * pu;
        Lfull = Lloop + ovPx;
        ovSide = rand2(seedC, 13) < 0.5 ? -1 : 1;
        ovG = (0.9 + 1.1 * rand2(seedC, 14)) * scale;
      } else {
        const gapPx = clamp3(lenU * (0.012 + 0.03 * rr), 1.5, 10) * pu;
        Lfull = Lloop - gapPx;
      }
    }
    const sA = m.ra * Lfull,
      sB = m.rb * Lfull;
    if (sB - sA < 0.02) continue;
    let cur = 0;
    const out = [];
    const tmp = [0, 0];
    let bx = 0,
      by = 0,
      tx = 1,
      ty = 0;
    let dx = 0,
      dy = 0;
    const emit = (s) => {
      base(s);
      hand(s);
      out.push([bx + dx, by + dy]);
    };
    emit(sA);
    let iGrid = Math.floor(sA / ds) + 1;
    let hIdx = 0;
    let skipUntil = sA + 0.5;
    if (hes) while (hIdx < hes.length && hes[hIdx].pos * pu <= sA) hIdx++;
    for (; ; iGrid++) {
      const s = iGrid * ds;
      if (s >= sB - 0.35) break;
      if (hes) {
        while (hIdx < hes.length && hes[hIdx].pos * pu < s) {
          const e = hes[hIdx++];
          const hp = e.pos * pu;
          if (hp > sA + 0.5 && hp < sB - 1.8 && e.dwell) {
            for (let j = 0; j < 5; j++) emit(hp + j * 0.35);
            skipUntil = hp + 1.9;
          }
        }
      }
      if (s <= skipUntil) continue;
      emit(s);
    }
    emit(sB);
    if (out.length < 2) continue;
    strokes.push({
      tool: m.tool,
      color: resolveColor(m.tool, m.color),
      pts: out,
      w: m.w * scale,
      p: m.p,
      alpha: m.alpha > 1 ? 1 : m.alpha,
      seed: seed >>> 0,
      z: m.z,
      s0: sA,
      tail: m.rb >= 0.9999,
      // false while the stroke is still being drawn on: the pens draw a blunt full-pressure tip
      key: m.key || void 0,
    });
  }
  strokes.sort((a, b) => a.z - b.z);
  return strokes;
}

// still-here.mjs
init_marks();

// still-here/creatures/bugs.js
init_engine();
var E = M.ease;
var TAU2 = Math.PI * 2;
var cl = E.clamp;
var lerp3 = E.lerp;
var rotp = (p, a, o = [0, 0]) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    x = p[0] - o[0],
    y = p[1] - o[1];
  return [o[0] + x * c - y * s, o[1] + x * s + y * c];
};
var on2 = (k) => Math.floor(k / 2) * 2;
var spr = (k, f = 16, d = 0.5) => E.spring(k / 24, f, d);
var SC = 1;
var setScale = (s) => {
  SC = Math.max(0.5, s || 1);
};
var sw = () => cl(1 + 0.16 * (SC - 1), 0.85, 1.5);
function bp(pts, o = {}) {
  return M.line(pts, { ...o, w: (o.w ?? 2.8) * sw(), p: o.p ?? 0.7 });
}
var waxW = (w) => Math.max(8, w * Math.pow(SC, 0.4));
var fillWax = (poly, o) =>
  M.scribble(poly, { ...o, w: waxW(o.w), gap: ((o.gap ?? o.w * 0.78) * Math.pow(SC, 0.4)) / SC });
var blob = (x, y, wWorld, key2) => M.dot(x, y, 1.5, { w: wWorld * Math.pow(SC, 0.4), key: key2 });
function place(marks, p) {
  let all = M.merge(marks);
  if (p.rot) all = M.xf(all, { rot: p.rot });
  if (p.squash !== void 0 && p.squash !== 1)
    all = M.xf(all, { sx: 1 / Math.sqrt(p.squash), sy: p.squash });
  const sgn = p.flip ? -1 : 1;
  return M.xf(all, {
    x: p.x + sgn * (p.dx || 0) * p.s,
    y: p.y + (p.dy || 0) * p.s,
    s: p.s,
    flip: p.flip,
    salt: p.salt,
  });
}
var blinkAt = (k, at5) => {
  const d = on2(k) - on2(at5);
  return d === -2 ? 0.55 : d === 0 ? 1 : d === 2 ? 0.45 : 0;
};
var BDEF = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  dx: 0,
  dy: 0,
  rot: 0,
  walk: 0,
  stride: 6,
  sway: 0,
  antenna: 0,
  eye: 1,
  blink: 0,
  squash: 1,
  shell: 0,
  splay: 0,
};
function beetle(pose = {}) {
  const p = { ...BDEF, ...pose };
  setScale(p.s);
  const m = [];
  const lf = cl(1 + (0.4 * (4 - SC)) / 2, 1, 1.4),
    up = (lf - 1) * 7;
  const offK = cl(3.2 / SC, 0.4, 1);
  const neck = [12, -6];
  const R03 = (q) => (p.sway ? rotp(q, p.sway, neck) : q);
  const R3 = (q) => {
    const r = R03(q);
    return [r[0], r[1] - up];
  };
  const shellRot = 0.26 * p.shell;
  const RS = (q) => R3(shellRot ? rotp(q, shellRot, neck) : q);
  const shell = [
    [-13.5, -5.2],
    [-15, -10.5],
    [-10.5, -16.5],
    [-1, -20],
    [9, -16.8],
    [13.4, -10.5],
    [13, -6.2],
    [0, -4.6],
  ].map(RS);
  if (p.shell > 0.05) {
    const sh = p.shell;
    m.push(
      bp([R3([12.6, -6]), R3([2, -4.4]), R3([-9, -4.6]), R3([-13.2, -5.6])], {
        key: 'beetle.under',
        w: 2.3,
        p: 0.6,
      }),
    );
    m.push(
      bp(
        [
          R3([6, -6.2]),
          R3([-6, -7 - 1.5 * sh]),
          R3([-17, -8.6 - 3.2 * sh]),
          R3([-21.5, -6.6 - 1.6 * sh]),
          R3([-13, -5.8]),
          R3([-2, -5.2]),
        ],
        { key: 'beetle.hindwing', w: 2.2, p: 0.5, color: 'light', alpha: cl(sh * 2, 0, 1) },
      ),
    );
  }
  m.push(M.loop(shell, { key: 'beetle.shell', w: 3.1 * sw(), p: 0.78 }));
  m.push(
    bp([RS([-0.5, -19.6]), RS([0.8, -13]), RS([-0.6, -5.8])], { key: 'beetle.seam', w: 2, p: 0.55 }),
  );
  m.push(
    bp([RS([-11, -8]), RS([-8.5, -12]), RS([-6, -14.5])], {
      key: 'beetle.rib',
      w: 1.7,
      p: 0.3,
      color: 'light',
    }),
  );
  m.push(
    ...fillWax(
      [
        [-14, -12.5],
        [-6, -12],
        [2, -16.5],
        [11, -11],
        [12, -7],
        [-12, -7],
      ].map(RS),
      {
        color: 'umber',
        w: 10,
        gap: 6.5,
        p: 0.5,
        angle: 20,
        key: 'beetle.wax.u',
        off: [0.8 * offK, 0.8 * offK],
      },
    ),
  );
  m.push(
    ...fillWax(
      [
        [-12.5, -11],
        [-5, -10],
        [-1, -15.5],
        [8.5, -16.5],
        [12, -10.5],
        [11.5, -7],
        [-11.5, -7],
      ].map(RS),
      {
        color: 'scarlet',
        w: 11,
        gap: 6.5,
        p: 0.66,
        angle: -40,
        key: 'beetle.wax.r',
        off: [1.8 * offK, 1.2 * offK],
      },
    ),
  );
  m.push(
    bp([RS([-10, -15]), RS([-6.8, -18.2]), RS([-3, -19.2])], {
      key: 'beetle.shine',
      w: 1.8,
      p: 0.4,
      color: 'light',
    }),
  );
  const hc = R03([16.5, -8.2]).map((v, i) => (i ? v - up : v));
  m.push(
    M.ellipse(hc[0], hc[1], 4.9, 4.4, {
      key: 'beetle.head',
      w: 2.8 * sw(),
      p: 0.75,
      start: 3.6,
      turns: 0.85,
    }),
  );
  const eyeR = 3 * p.eye;
  if (p.blink > 0.8)
    m.push(
      bp(
        [
          [hc[0] + 0.5, hc[1] - 1.2],
          [hc[0] + 3.4, hc[1] - 1],
        ],
        { key: 'beetle.eye', w: 2.4, p: 0.8 },
      ),
    );
  else m.push(blob(hc[0] + 1.6, hc[1] - 1.2, 2 * eyeR * 1.5 * (1 - 0.4 * p.blink), 'beetle.eye'));
  for (const [tag, a0, dark] of [
    ['N', 0, 1],
    ['F', 0.28, 0],
  ]) {
    const a = -1.05 + p.antenna * (tag === 'N' ? 1 : 0.8) + a0 * 0.5;
    const b = [hc[0] + 1.5 + a0 * 3, hc[1] - 4];
    const mid = [b[0] + Math.cos(a) * 6 + 0.6, b[1] + Math.sin(a) * 6];
    const tip = [mid[0] + Math.cos(a + 0.55) * 5.5, mid[1] + Math.sin(a + 0.55) * 5.5];
    m.push(bp([b, mid, tip], { key: 'beetle.ant' + tag, w: 1.9, p: dark ? 0.66 : 0.4 }));
    m.push(blob(tip[0], tip[1], 3.4, 'beetle.ant' + tag + '.club'));
  }
  const legs = [
    ['N0', 9.5, 0, 1],
    ['N1', 1.5, 0.5, 1],
    ['N2', -7.5, 0, 1],
    ['F0', 6, 0.5, 0],
    ['F2', -4, 0.5, 0],
  ];
  const legW = SC < 4 ? 2.9 : 1.9;
  for (const [tag, hx, off, dark] of legs) {
    const u = (((p.walk + off) % 1) + 1) % 1;
    const g =
      u < 0.55
        ? [lerp3(p.stride / 2, -p.stride / 2, u / 0.55), 0]
        : [
            lerp3(-p.stride / 2, p.stride / 2, E.inOut((u - 0.55) / 0.45)),
            -3.4 * Math.sin((Math.PI * (u - 0.55)) / 0.45),
          ];
    const hip = R03([hx, -5.4]);
    hip[1] -= up;
    const ax = tag[1] === '0' ? 1 : tag[1] === '2' ? -1 : 0;
    const foot = [hx + ax * 4 + g[0] + ax * 6 * p.splay, -0.5 + g[1] - 2.2 * p.splay];
    const knee = M.iso.ik2(hip, foot, 5.2 * lf, 5.2 * lf, tag[1] === '2' ? -1 : 1);
    m.push(bp([hip, knee, foot], { key: 'beetle.leg' + tag, w: legW, p: dark ? 0.7 : 0.42 }));
  }
  return place(m, p);
}
var WDEF = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  dx: 0,
  dy: 0,
  rot: 0,
  phase: 0,
  amp: 5,
  stretch: 1,
  rear: 0,
  look: 0,
  blink: 0,
  eye: 1,
  smile: 0.4,
  squash: 1,
};
function wormSpine(p) {
  const n = 16,
    Lw = 60 * p.stretch;
  const bunch = cl((1.05 - p.stretch) / 0.45, 0, 1);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const x = -Lw / 2 + Lw * t;
    let y = -4.6;
    y -=
      p.amp *
      Math.sin(p.phase - t * 3.6 * Math.PI * 0.9) *
      Math.sin(Math.PI * Math.min(1, t * 1.3)) *
      (0.35 + 0.65 * (1 - t));
    y -= bunch * 15 * Math.sin(Math.PI * t) ** 1.5;
    pts.push([x, y]);
  }
  if (p.rear > 0.1) {
    const r = p.rear;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const w = E.smooth(cl((t - 0.5) / 0.5, 0, 1));
      pts[i] = [pts[i][0] - w * r * 0.55 * (1 - w) * 0 - w * w * r * 0.1, pts[i][1] - w * w * r * 1];
    }
  }
  return pts;
}
function worm(pose = {}) {
  const p = { ...WDEF, ...pose };
  setScale(p.s);
  const m = [];
  const sp = wormSpine(p);
  const n = sp.length;
  const half = sp.map((_, i) => {
    const t = i / (n - 1);
    return (
      3.2 +
      1.9 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.1)) -
      (t > 0.9 ? 0.4 : 0) +
      (i === n - 1 ? -0.6 : 0)
    );
  });
  const nrm = (i) => {
    const a = sp[Math.max(0, i - 1)],
      b = sp[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    const l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  const top = sp.map((q, i) => {
    const v = nrm(i);
    return [q[0] + v[0] * half[i], q[1] + v[1] * half[i]];
  });
  const bot = sp.map((q, i) => {
    const v = nrm(i);
    return [q[0] - v[0] * half[i], q[1] - v[1] * half[i]];
  });
  const head = sp[n - 1];
  const hd = [head[0] - sp[n - 2][0], head[1] - sp[n - 2][1]];
  const ha = Math.atan2(hd[1], hd[0]) + p.look;
  const cap = [];
  for (let i = -2; i <= 2; i++) {
    const a = ha + (i / 2) * 1.4;
    cap.push([
      head[0] + Math.cos(a) * half[n - 1] * 1.2 + hd[0] * 0.15,
      head[1] + Math.sin(a) * half[n - 1] * 1.2 + hd[1] * 0.15,
    ]);
  }
  const tailTip = [sp[0][0] - 3.5, sp[0][1] + 0.4];
  m.push(
    bp([tailTip, ...top, ...cap.slice().reverse().slice(0, 5), ...bot.slice().reverse(), tailTip], {
      key: 'worm.body',
      w: 3,
      p: 0.86,
    }),
  );
  for (let i = 2; i < n - 2; i += 1) {
    if (i % 2) continue;
    const a = top[i],
      b = bot[i];
    m.push(
      bp(
        [
          [a[0] + (b[0] - a[0]) * 0.08, a[1] + (b[1] - a[1]) * 0.08],
          [b[0] - (b[0] - a[0]) * 0.1, b[1] - (b[1] - a[1]) * 0.1],
        ],
        { key: 'worm.ring.' + i, w: 1.9, p: 0.5, hand: 0.4 },
      ),
    );
  }
  m.push({
    tool: 'wax',
    color: 'rose',
    pts: sp.map(([x, y]) => [x + 1.5, y + 2.2]),
    w: waxW(10),
    p: 0.6,
    key: 'worm.wax.0',
  });
  m.push({
    tool: 'wax',
    color: 'rose',
    pts: sp.slice(2).map(([x, y]) => [x - 0.5, y - 1.8]),
    w: waxW(7.5),
    p: 0.42,
    key: 'worm.wax.1',
  });
  const s1 = sp[Math.round((n - 1) * 0.66)],
    s2 = sp[Math.round((n - 1) * 0.76)];
  m.push({
    tool: 'wax',
    color: 'tangerine',
    pts: [
      [s1[0] + 1, s1[1] + 1.5],
      [s2[0] + 1, s2[1] + 1.5],
    ],
    w: waxW(9),
    p: 0.6,
    key: 'worm.wax.2',
  });
  const fa = ha;
  const ec = [
    head[0] + Math.cos(fa - 0.7) * 2.4 - Math.cos(fa) * 3.4,
    head[1] + Math.sin(fa - 0.7) * 2.4 - Math.sin(fa) * 3.4,
  ];
  if (p.blink > 0.8)
    m.push(
      bp(
        [
          [ec[0] - 2.4, ec[1]],
          [ec[0] + 2.4, ec[1] + 0.2],
        ],
        { key: 'worm.eye', w: 2.2, p: 0.8 },
      ),
    );
  else
    m.push(
      blob(
        ec[0],
        ec[1],
        Math.max(8 / Math.pow(SC, 0.4), 5.2 * p.eye * (1 - 0.4 * p.blink)),
        'worm.eye',
      ),
    );
  const mo = [
    head[0] + Math.cos(fa + 0.5) * 3 - Math.cos(fa) * 1.2,
    head[1] + Math.sin(fa + 0.5) * 3 - Math.sin(fa) * 1.2,
  ];
  const mo2 = [mo[0] - Math.cos(fa) * 4.4, mo[1] - Math.sin(fa) * 4.4 - 0.6 * p.smile];
  m.push(
    bp([mo, [(mo[0] + mo2[0]) / 2, (mo[1] + mo2[1]) / 2 + 1.1 * p.smile], mo2], {
      key: 'worm.smile',
      w: 2.3,
      p: 0.8,
    }),
  );
  return place(m, p);
}
var MDEF = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  dx: 0,
  dy: 0,
  rot: 0,
  flap: 0,
  lift: 0,
  wing: 1,
  antenna: 0,
  shimmy: 0,
  eye: 1,
  blink: 0,
  squash: 1,
};
function mothWing(root, ang, L, W, key2, near, alpha = 1) {
  const at5 = (x, y) => {
    const r = rotp([x, y], ang);
    return [root[0] + r[0], root[1] + r[1]];
  };
  const outline = [
    [0, 0],
    [0.3 * L, -0.5 * W],
    [0.62 * L, -0.62 * W],
    [0.95 * L, -0.4 * W],
    [L, -0.04 * W],
    [0.86 * L, 0.34 * W],
    [0.62 * L, 0.5 * W],
    [0.3 * L, 0.36 * W],
  ].map(([x, y]) => at5(x, y));
  const out = [
    M.loop(outline, {
      key: key2 + '.o',
      w: (near ? 2.6 : 2) * sw(),
      p: near ? 0.72 : 0.46,
      color: near ? 'blue' : 'light',
      alpha,
    }),
  ];
  if (near) {
    const c = at5(0.66 * L, -0.06 * W);
    out.push(
      M.ellipse(c[0], c[1], 0.15 * L, 0.15 * L, {
        key: key2 + '.spot',
        w: 2 * sw(),
        p: 0.55,
        rot: ang,
      }),
    );
    out.push(blob(c[0] + 0.5, c[1] + 0.6, 4.2, key2 + '.spot.d'));
    out.push(
      ...fillWax(
        [
          at5(0.1 * L, -0.1 * W),
          at5(0.3 * L, -0.44 * W),
          at5(0.66 * L, -0.56 * W),
          at5(0.94 * L, -0.34 * W),
          at5(0.84 * L, 0.3 * W),
          at5(0.5 * L, 0.42 * W),
          at5(0.2 * L, 0.26 * W),
        ],
        { color: 'marigold', w: 11, gap: 8, p: 0.55, angle: 40, key: key2 + '.wax', off: [2, 1.6] },
      ),
    );
    out.push(
      bp([at5(0.12 * L, -0.04 * W), at5(0.55 * L, -0.3 * W), at5(0.9 * L, -0.24 * W)], {
        key: key2 + '.v0',
        w: 1.6,
        p: 0.36,
        color: 'light',
      }),
    );
  }
  return out;
}
function moth(pose = {}) {
  const p = { ...MDEF, ...pose };
  setScale(p.s);
  const m = [];
  const cy = -9 - p.lift;
  const sh = p.shimmy;
  const R3 = (q) => (sh ? rotp(q, sh, [0, cy]) : q);
  const body = [
    [-10, cy + 1],
    [-8, cy - 5],
    [-1, cy - 7],
    [7, cy - 5.6],
    [10.4, cy + 0.6],
    [7, cy + 6],
    [0, cy + 7.6],
    [-7, cy + 5],
  ].map(R3);
  m.push(M.loop(body, { key: 'moth.body', w: 2.9 * sw(), p: 0.76 }));
  m.push(
    ...fillWax(
      body.map(([x, y]) => [x, y]),
      { color: 'umber', w: 9, gap: 7, p: 0.5, angle: -20, key: 'moth.wax.body', off: [1, 1.5] },
    ),
  );
  const fur = [
    [-9, cy + 3],
    [-5, cy + 7],
    [-1, cy + 8.6],
    [4, cy + 8],
    [8, cy + 5],
  ];
  fur.forEach(([x, y], i) =>
    m.push(
      bp([R3([x, y - 1]), R3([x - 1.4, y + 2.6])], { key: 'moth.fur.' + i, w: 1.7, p: 0.5, hand: 0.6 }),
    ),
  );
  const hc = R3([12.5, cy - 1.6]);
  m.push(M.ellipse(hc[0], hc[1], 4.4, 4.2, { key: 'moth.head', w: 2.6 * sw(), p: 0.74 }));
  if (p.blink > 0.8)
    m.push(
      bp(
        [
          [hc[0] + 0.5, hc[1] - 0.6],
          [hc[0] + 3.4, hc[1] - 0.3],
        ],
        { key: 'moth.eye', w: 2.2, p: 0.8 },
      ),
    );
  else m.push(blob(hc[0] + 1.6, hc[1] - 0.8, 6 * p.eye * (1 - 0.4 * p.blink), 'moth.eye'));
  for (const [tag, a0, dark] of [
    ['N', 0, 1],
    ['F', 0.35, 0],
  ]) {
    const a = -1.05 + a0 + p.antenna * (tag === 'N' ? 1 : 0.8);
    const b = [hc[0] + 1 + a0 * 2, hc[1] - 3.6];
    const pts = [b];
    for (let i = 1; i <= 3; i++) {
      const q = pts[i - 1];
      pts.push([q[0] + Math.cos(a + 0.28 * i) * 6, q[1] + Math.sin(a + 0.28 * i) * 6]);
    }
    m.push(bp(pts, { key: 'moth.ant' + tag, w: 1.9, p: dark ? 0.66 : 0.4 }));
    for (let i = 1; i <= 3; i++)
      m.push(
        bp(
          [
            pts[i],
            [
              pts[i][0] + Math.cos(a + 0.28 * i + 1.3) * 3.4,
              pts[i][1] + Math.sin(a + 0.28 * i + 1.3) * 3.4,
            ],
          ],
          { key: `moth.ant${tag}.t${i}`, w: 1.4, p: dark ? 0.5 : 0.3 },
        ),
      );
  }
  if (p.lift < 2)
    [
      [-3, 0],
      [3, 0.4],
      [8, -0.2],
    ].forEach(([x], i) =>
      m.push(
        bp([R3([x, cy + 7]), R3([x + (i - 1) * 1.6, -0.6])], { key: 'moth.leg.' + i, w: 1.7, p: 0.5 }),
      ),
    );
  const fl = p.flap;
  const open = p.wing;
  const base = lerp3(-2.55, -1.75, open);
  const aN = base + 0.75 * fl,
    aF = base + 0.75 * fl + 0.28;
  const root = R3([-1, cy - 6]);
  m.unshift(...mothWing(R3([1, cy - 6.4]), aF, 21, 20 * (0.7 + 0.3 * open), 'moth.wingF', false));
  m.push(...mothWing(root, aN, 24, 22 * (0.7 + 0.3 * open), 'moth.wingN', true));
  return place(m, p);
}
function placePoints(local, p) {
  const names = Object.keys(local);
  let mk3 = [{ tool: 'bp', pts: names.map((n) => local[n]) }];
  if (p.rot) mk3 = M.xf(mk3, { rot: p.rot });
  if (p.squash !== void 0 && p.squash !== 1)
    mk3 = M.xf(mk3, { sx: 1 / Math.sqrt(p.squash), sy: p.squash });
  const sgn = p.flip ? -1 : 1;
  mk3 = M.xf(mk3, {
    x: p.x + sgn * (p.dx || 0) * p.s,
    y: p.y + (p.dy || 0) * p.s,
    s: p.s,
    flip: p.flip,
  });
  const out = {};
  names.forEach((n, i) => {
    out[n] = mk3[0].pts[i];
  });
  return out;
}
function beetleAnchors(pose = {}) {
  const p = { ...BDEF, ...pose };
  setScale(p.s);
  const lf = cl(1 + (0.4 * (4 - SC)) / 2, 1, 1.4),
    up = (lf - 1) * 7;
  const R03 = (q) => (p.sway ? rotp(q, p.sway, [12, -6]) : q);
  const R3 = (q) => {
    const r = R03(q);
    return [r[0], r[1] - up];
  };
  const hc = R3([16.5, -8.2]);
  return placePoints(
    { head: hc, mouth: R3([21.5, -6.4]), back: R3([-1, -20]), tail: R3([-15, -7]) },
    p,
  );
}
function wormAnchors(pose = {}) {
  const p = { ...WDEF, ...pose };
  setScale(p.s);
  const sp = wormSpine(p),
    n = sp.length;
  const head = sp[n - 1],
    hd = [head[0] - sp[n - 2][0], head[1] - sp[n - 2][1]];
  const ha = Math.atan2(hd[1], hd[0]) + p.look;
  const half = 5;
  const ec = [
    head[0] + Math.cos(ha - 0.7) * 2.4 - Math.cos(ha) * 3.4,
    head[1] + Math.sin(ha - 0.7) * 2.4 - Math.sin(ha) * 3.4,
  ];
  return placePoints(
    {
      head,
      mouth: [head[0] + Math.cos(ha) * (half * 1.2 + 1), head[1] + Math.sin(ha) * (half * 1.2 + 1)],
      eye: ec,
      mid: sp[Math.round((n - 1) / 2)],
      tail: [sp[0][0] - 3.5, sp[0][1]],
    },
    p,
  );
}
function mothAnchors(pose = {}) {
  const p = { ...MDEF, ...pose };
  const cy = -9 - p.lift,
    R3 = (q) => (p.shimmy ? rotp(q, p.shimmy, [0, cy]) : q);
  const fl = p.flap,
    base = lerp3(-2.55, -1.75, p.wing),
    a = base + 0.75 * fl;
  const root = R3([-1, cy - 6]);
  return placePoints(
    {
      body: [0, cy],
      head: R3([12.5, cy - 1.6]),
      tip: [root[0] + Math.cos(a) * 24, root[1] + Math.sin(a) * 24],
    },
    p,
  );
}
function beetleWalk(k) {
  const c = ((k % 12) + 12) % 12,
    q = on2(c);
  return {
    walk: q / 12,
    stride: 8,
    sway: 0.03 * Math.sin((q / 12) * TAU2 * 2),
    antenna: 0.12 * Math.sin((q / 12) * TAU2 * 3),
    dx: 0,
    blink: blinkAt(on2(k % 24), 20),
  };
}
beetleWalk.travel = 16;
function beetleWriggle(k) {
  const c = ((k % 16) + 16) % 16,
    q = on2(c);
  const w = Math.sin((q / 16) * TAU2 * 2);
  return {
    sway: 0.16 * w,
    walk: q / 8,
    stride: 3,
    antenna: 0.5 * Math.sin((q / 16) * TAU2 * 4 + 1),
    eye: 1.1,
    squash: 1 - 0.03 * Math.abs(w),
  };
}
function beetleStartle(k) {
  k = cl(k, 0, 12);
  const hop2 = k <= 6 ? Math.sin((Math.PI * k) / 6) : 0;
  const s = k > 3 ? spr(k - 3, 15, 0.35) : 0;
  const land = k >= 6 ? spr(k - 6, 16, 0.4) : 1;
  const shell =
    k === 0 ? 0 : k <= 7 ? E.outBack(cl(k / 2, 0, 1), 1.4) : 1 - E.smooth(cl((k - 7) / 3, 0, 1));
  return {
    antenna: -0.75 * (1 - s) + 0.2 * s,
    eye: k >= 1 && k <= 3 ? 1.8 : 1 + 0.5 * (1 - s) * (k > 0 ? 1 : 0),
    shell,
    squash: k < 6 ? 1 + 0.14 * E.outBack(cl(k / 3, 0, 1), 1.8) * (1 - s) : 1 - 0.13 * (1 - land),
    dy: -14 * hop2,
    splay: k <= 7 ? cl(k / 2, 0, 1) * (1 - 0.6 * E.smooth(cl((k - 5) / 2, 0, 1))) : 0,
    stride: 6,
    walk: k / 6,
  };
}
function wormWriggle(k) {
  const c = ((k % 24) + 24) % 24,
    q = on2(c);
  return {
    phase: (q / 24) * TAU2 * 2,
    amp: 5.5,
    stretch: 1,
    dx: 30 * (c / 24),
    smile: 0.5,
    blink: blinkAt(on2(k % 48), 40),
    eye: 1,
  };
}
wormWriggle.travel = 30;
function wormInch(k) {
  const c = ((k % 24) + 24) % 24,
    q = on2(c);
  const u = q / 24;
  const st = 1.15 - 0.55 * (0.5 - 0.5 * Math.cos(u * TAU2));
  return {
    stretch: st,
    phase: 0.6,
    amp: 1.5,
    dx: 24 * (u < 0.5 ? E.inOut(u * 2) * 0.35 : 0.35 + 0.65 * E.inOut((u - 0.5) * 2)),
    smile: 0.3,
  };
}
wormInch.travel = 24;
function wormRear(k) {
  k = cl(k, 0, 24);
  const up = E.outBack(cl(k / 7, 0, 1), 1.3) * (1 - E.smooth(cl((k - 17) / 6, 0, 1)));
  const look = Math.sin(cl((k - 8) / 8, 0, 1) * Math.PI * 2) * 0.35 * up;
  return {
    rear: 30 * up,
    look,
    phase: k * 0.35,
    amp: 2.4 * (1 - up),
    stretch: 1 - 0.08 * up,
    smile: 0.7,
    eye: 1.15,
    blink: blinkAt(on2(k), 12),
  };
}
function mothFlutter(k) {
  const c = ((k % 8) + 8) % 8,
    q = on2(c) / 2;
  return { flap: [1, -0.2, -0.9, 0.3][q], wing: 1, antenna: 0.2 * (q % 2 ? 1 : -1), lift: 20 };
}
function mothHover(k) {
  const c = ((k % 24) + 24) % 24,
    q = on2(c),
    th = (c / 24) * TAU2;
  return {
    flap: [1, -0.2, -0.9, 0.3][(q / 2) % 4],
    wing: 1,
    lift: 22 + 5 * Math.sin(th),
    dx: 4 * Math.sin(th * 2),
    shimmy: 0.07 * Math.sin(th * 2 + 1),
    antenna: 0.25 * Math.sin(th * 3),
  };
}
function mothWriggle(k) {
  const c = ((k % 16) + 16) % 16,
    q = on2(c);
  const w = Math.sin((q / 16) * TAU2 * 2);
  return {
    shimmy: 0.14 * w,
    flap: 0.25 * w,
    wing: 0.5 + 0.2 * w,
    antenna: 0.4 * Math.sin((q / 16) * TAU2 * 4),
    squash: 1 - 0.03 * Math.abs(w),
    eye: 1.1,
  };
}
var actions = {
  beetleWalk,
  beetleWriggle,
  beetleStartle,
  wormWriggle,
  wormInch,
  wormRear,
  mothFlutter,
  mothHover,
  mothWriggle,
};
beetleWalk.len = 12;
beetleWriggle.len = 16;
beetleStartle.len = 12;
wormWriggle.len = 24;
wormInch.len = 24;
wormRear.len = 24;
mothFlutter.len = 8;
mothHover.len = 24;
mothWriggle.len = 16;

// still-here/creatures/dragonfly.js
init_engine();
var E2 = M.ease;
var TAU3 = Math.PI * 2;
var cl2 = E2.clamp;
var lerp4 = E2.lerp;
var rotp2 = (p, a, o = [0, 0]) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    x = p[0] - o[0],
    y = p[1] - o[1];
  return [o[0] + x * c - y * s, o[1] + x * s + y * c];
};
var on22 = (k) => Math.floor(k / 2) * 2;
var SC2 = 1;
var setScale2 = (s) => {
  SC2 = Math.max(0.5, s || 1);
};
var sw2 = () => cl2(1 + 0.16 * (SC2 - 1), 0.85, 1.5);
function bp2(pts, o = {}) {
  return M.line(pts, { ...o, w: (o.w ?? 3) * sw2(), p: o.p ?? 0.7 });
}
var waxW2 = (w) => Math.max(8, w * Math.pow(SC2, 0.4));
var fillWax2 = (poly, o) =>
  M.scribble(poly, { ...o, w: waxW2(o.w), gap: ((o.gap ?? o.w * 0.78) * Math.pow(SC2, 0.4)) / SC2 });
function disc(x, y, r, key2, o = {}) {
  const { hl = 0, ...rest } = o;
  const pitch = 2.3 / SC2,
    w = 3 * sw2();
  const turns = Math.max(1.2, (r - 1.2 / SC2) / pitch);
  const steps = Math.ceil(turns * 10);
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      a = 0.9 + t * turns * TAU3,
      rad = Math.max(0.2, (r - 1.4 / SC2) * t);
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad * 0.96]);
  }
  const opt = { w, p: 0.92, key: key2, hand: 0.3, ...rest };
  if (!hl || r * SC2 < 5.2) return M.line(pts, opt);
  const hx = x + hl * 0.34 * r,
    hy = y - 0.4 * r,
    rh = (Math.max(1.4, 0.2 * r * SC2) + w * 0.5) / SC2;
  const pieces = [];
  let cur = [];
  for (const q of pts) {
    if (Math.hypot(q[0] - hx, q[1] - hy) < rh) {
      if (cur.length > 1) pieces.push(cur);
      cur = [];
    } else cur.push(q);
  }
  if (cur.length > 1) pieces.push(cur);
  if (!pieces.length) return M.line(pts, opt);
  return pieces.map((pc, i) => M.line(pc, { ...opt, key: i ? `${key2}.${i}` : key2 }));
}
var blob2 = (x, y, wWorld, key2) => M.dot(x, y, 1.5, { w: wWorld * Math.pow(SC2, 0.4), key: key2 });
var DEF = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  px: 0,
  py: 0,
  rot: 0,
  wing: 0,
  wingSize: 1,
  flick: 0,
  waggle: 0,
  curl: 0.25,
  tailT: 0,
  tailAmp: 3,
  legs: 0,
  eye: 1,
  blink: 0,
  gazeX: 0,
  gazeY: 0,
  smug: 0,
};
var WINGS = {
  NF: { root: [13, -8], a: -1.05, b: -0.22, L: 46, W: 14, near: true },
  NH: { root: [3, -8.5], a: -1.85, b: -2.72, L: 44, W: 16, near: true },
  FF: { root: [16, -9.5], a: -0.8, b: 0.02, L: 43, W: 13, near: false },
  FH: { root: [6, -10], a: -1.55, b: -2.4, L: 41, W: 15, near: false },
};
function wingMarks(p, tag) {
  const w = WINGS[tag];
  let ang = lerp4(w.a, w.b, p.wing);
  if (tag === 'NF' && p.flick > 0) ang = lerp4(ang, -1.62 + p.waggle, p.flick);
  const L = w.L * p.wingSize,
    W = w.W * p.wingSize;
  const at5 = (x, y) => {
    const r = rotp2([x, y], ang);
    return [w.root[0] + r[0], w.root[1] + r[1]];
  };
  const pts = [
    [0, 0],
    [0.18 * L, -0.34 * W],
    [0.55 * L, -0.5 * W],
    [0.9 * L, -0.34 * W],
    [L, 0],
    [0.92 * L, 0.3 * W],
    [0.55 * L, 0.5 * W],
    [0.2 * L, 0.3 * W],
  ].map(([x, y]) => at5(x, y));
  const near = w.near;
  const key2 = 'dfly.wing' + tag;
  const col = near ? 'blue' : 'light';
  const out = [
    M.loop(pts, { key: key2 + '.o', w: (near ? 2.9 : 2.3) * sw2(), p: near ? 0.72 : 0.5, color: col }),
  ];
  out.push(
    bp2([at5(0.06 * L, -0.06 * W), at5(0.5 * L, -0.4 * W), at5(0.92 * L, -0.24 * W)], {
      key: key2 + '.v0',
      w: 1.9,
      p: near ? 0.5 : 0.36,
      color: col,
    }),
  );
  [0.36, 0.56, 0.76].forEach((f, i) =>
    out.push(
      bp2([at5(f * L, -0.42 * W + 1), at5(f * L + 3, 0.34 * W)], {
        key: key2 + '.v' + (i + 1),
        w: 1.7,
        p: near ? 0.45 : 0.32,
        color: col,
      }),
    ),
  );
  const st = at5(0.86 * L, -0.31 * W);
  out.push(blob2(st[0], st[1], near ? 4.4 : 3.4, key2 + '.st'));
  return out;
}
function abdomen(p) {
  const n = 7,
    seg2 = 10.5;
  const pts = [[-2, 2]];
  let a = Math.PI + 0.08 - p.curl * 0.18;
  for (let i = 1; i <= n; i++) {
    a += p.curl * 0.16 + 0.09 * Math.sin(p.tailT * 0.6 - i * 0.8) * (p.tailAmp / 3) * (i / n);
    const q = pts[i - 1];
    pts.push([q[0] + Math.cos(a) * seg2, q[1] + Math.sin(a) * seg2]);
  }
  const half = pts.map((_, i) => 4.6 - 2.6 * (i / n));
  const nrm = (i) => {
    const q0 = pts[Math.max(0, i - 1)],
      q1 = pts[Math.min(n, i + 1)];
    const dx = q1[0] - q0[0],
      dy = q1[1] - q0[1];
    const l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  const top = pts.map((q, i) => {
    const m = nrm(i);
    return [q[0] - m[0] * half[i], q[1] - m[1] * half[i]];
  });
  const bot = pts.map((q, i) => {
    const m = nrm(i);
    return [q[0] + m[0] * half[i], q[1] + m[1] * half[i]];
  });
  return { pts, top, bot, half, n };
}
function dragonfly(pose = {}) {
  const p = { ...DEF, ...pose };
  setScale2(p.s);
  const m = [];
  m.push(wingMarks(p, 'FH'), wingMarks(p, 'FF'));
  const ab = abdomen(p);
  m.push(
    bp2([...ab.top, [ab.pts[ab.n][0] - 3, ab.pts[ab.n][1] + 0.4], ...ab.bot.slice().reverse()], {
      key: 'dfly.abd',
      w: 2.9,
      p: 0.74,
    }),
  );
  for (let i = 2; i < ab.n; i++)
    m.push(bp2([ab.top[i], ab.bot[i]], { key: 'dfly.abd.tick.' + i, w: 2, p: 0.5, hand: 0.4 }));
  m.push({
    tool: 'wax',
    color: 'tangerine',
    pts: ab.pts.map(([x, y]) => [x + 1.5, y + 2.2]),
    w: waxW2(11),
    p: 0.62,
    key: 'dfly.wax.abd.0',
  });
  m.push({
    tool: 'wax',
    color: 'marigold',
    pts: ab.pts.slice(0, 5).map(([x, y]) => [x + 2, y - 0.6]),
    w: waxW2(8),
    p: 0.5,
    key: 'dfly.wax.abd.1',
  });
  const thorax = [
    [-5, -9],
    [8, -12.5],
    [22, -8],
    [25, 3],
    [12, 9.5],
    [-4, 6],
  ];
  m.push(M.loop(thorax, { key: 'dfly.thorax', w: 3 * sw2(), p: 0.76 }));
  m.push(
    bp2(
      [
        [2, -5],
        [12, -6.5],
        [19, -3],
      ],
      { key: 'dfly.thorax.stripe', w: 1.9, p: 0.4 },
    ),
  );
  m.push(
    ...fillWax2(
      [
        [-4, -8],
        [22, -8],
        [24, 3],
        [10, 8],
        [-3, 5],
      ],
      { color: 'tangerine', w: 13, gap: 9, p: 0.6, angle: 30, key: 'dfly.wax.thorax', off: [2.5, 2] },
    ),
  );
  const hc = [34, -1.5];
  const eyeR = 7.6 * p.eye;
  m.push(M.ellipse(hc[0], hc[1], 10.2, 9.4, { key: 'dfly.head', w: 3 * sw2(), p: 0.74, start: 0.4 }));
  m.push(
    ...fillWax2(
      [
        [hc[0] - 8, hc[1] - 7],
        [hc[0] + 8, hc[1] - 7],
        [hc[0] + 9, hc[1] + 7],
        [hc[0] - 7, hc[1] + 7],
      ],
      { color: 'marigold', w: 12, gap: 9, p: 0.6, angle: 60, key: 'dfly.wax.head', off: [-2, 2.5] },
    ),
  );
  const ec = [hc[0] + 2, hc[1] - 1.2];
  if (p.blink > 0.85)
    m.push(
      bp2(
        [
          [ec[0] - eyeR, ec[1]],
          [ec[0], ec[1] + 2],
          [ec[0] + eyeR, ec[1]],
        ],
        { key: 'dfly.eye', w: 2.8, p: 0.8 },
      ),
    );
  else {
    m.push(
      M.ellipse(ec[0], ec[1], eyeR, eyeR * (1 - 0.85 * p.blink), {
        key: 'dfly.eye',
        w: 2.7 * sw2(),
        p: 0.78,
        boil: 0.6,
      }),
    );
    if (p.blink < 0.6)
      m.push(
        disc(
          ec[0] + (1 + p.gazeX * 2.2) * p.eye,
          ec[1] + (0.9 + p.gazeY * 2.2 + 1.3 * p.smug) * p.eye,
          4.1 * p.eye * (1 - 0.5 * p.blink),
          'dfly.pupil',
          { boil: 0.5, hl: p.smug < 0.5 ? 1 : 0 },
        ),
      );
  }
  if (p.smug > 0.05) {
    const ly = ec[1] - eyeR * (0.7 - 0.55 * p.smug);
    const lw = Math.sqrt(Math.max(0, eyeR * eyeR - (ly - ec[1]) ** 2));
    m.push(
      bp2(
        [
          [ec[0] - lw - 1.5, ly + 0.8],
          [ec[0], ly - 0.4],
          [ec[0] + lw + 2, ly + 1.4],
        ],
        { key: 'dfly.lid', w: 3.4, p: 0.85, alpha: cl2(p.smug * 1.6, 0, 1) },
      ),
    );
    m.push(
      bp2(
        [
          [hc[0] + 2, hc[1] + 8.6],
          [hc[0] + 8.5, hc[1] + 10],
          [hc[0] + 13.5, hc[1] + 6.2],
          [hc[0] + 15, hc[1] + 5],
        ],
        { key: 'dfly.smirk', w: 2.8, p: 0.74, alpha: cl2(p.smug * 1.6, 0, 1) },
      ),
    );
  }
  const lg = p.legs;
  [
    [4, 0],
    [11, 1],
    [18, 2],
  ].forEach(([lx, i], j) => {
    const a0 = lerp4(1.75 + 0.25 * j, 2.6, lg);
    const k1 = [lx + Math.cos(a0) * 6, 9 + Math.sin(a0) * 6],
      k2 = [k1[0] + Math.cos(a0 + 0.9) * 6, k1[1] + Math.sin(a0 + 0.9) * 6];
    m.push(bp2([[lx, 8], k1, k2], { key: 'dfly.leg.' + j, w: 1.9, p: 0.5 }));
  });
  m.push(wingMarks(p, 'NH'), wingMarks(p, 'NF'));
  let all = M.merge(m);
  if (p.rot) all = M.xf(all, { rot: p.rot });
  const sgn = p.flip ? -1 : 1;
  return M.xf(all, { x: p.x + p.px, y: p.y + p.py, s: p.s, flip: p.flip, salt: p.salt });
}
function anchors(pose = {}) {
  const p = { ...DEF, ...pose };
  const ab = abdomen(p);
  const hc = [34, -1.5];
  const local = { head: hc, eye: [hc[0] + 2, hc[1] - 1.2], tailTip: ab.pts[ab.n], thorax: [10, -1] };
  const names = Object.keys(local);
  let mk3 = [{ tool: 'bp', pts: names.map((n) => local[n]) }];
  if (p.rot) mk3 = M.xf(mk3, { rot: p.rot });
  mk3 = M.xf(mk3, { x: p.x + p.px, y: p.y + p.py, s: p.s, flip: p.flip });
  const out = {};
  names.forEach((n, i) => {
    out[n] = mk3[0].pts[i];
  });
  return out;
}
var sm5 = (t) => {
  t = cl2(t, 0, 1);
  return t * t * t * (t * (6 * t - 15) + 10);
};
function ramp(u, ur) {
  const N = 48;
  const g = (x) => E2.inOut(cl2(x / ur, 0, 1));
  let a = 0,
    b = 0;
  for (let i = 0; i < N; i++) {
    const x0 = i / N,
      x1 = (i + 1) / N;
    const seg2 = ((g(x0) + g(x1)) * 0.5) / N;
    b += seg2;
    if (x1 <= u) a += seg2;
    else if (x0 < u) a += (g(x0) + g(u)) * 0.5 * (u - x0);
  }
  return a / b;
}
function zipPath(k, o = {}) {
  const { x0 = 0, y0 = 0, dx = 640, n = 24, loops = 1, R: R3 = 62, dir = 1, delay = 0 } = o;
  const PRE = 3,
    pull2 = 14,
    kk = cl2(k - delay, 0, n);
  const ur = 3.5 / (n - PRE);
  const at5 = (u2) => {
    const q = ramp(u2, ur);
    const S = sm5((u2 - 0.2) / 0.6);
    const phi = TAU3 * loops * S;
    const cx = x0 - dir * pull2 + dir * (dx + pull2) * q;
    return [cx + dir * R3 * Math.sin(phi), y0 + R3 * (Math.cos(phi) - 1)];
  };
  if (kk < PRE) {
    const e = E2.out(kk / PRE);
    return { x: x0 - dir * pull2 * e, y: y0 - 4 * e, rot: -0.25 * e, flip: dir < 0 };
  }
  const u = (kk - PRE) / (n - PRE);
  const [x, y] = at5(u);
  let rot = 0,
    prev = 0;
  const steps = Math.max(1, Math.round((kk - PRE) / 0.25));
  for (let i = 0; i <= steps; i++) {
    const uu = Math.min(1, ((i / steps) * (kk - PRE)) / (n - PRE));
    const a = at5(Math.max(0, uu - 4e-3)),
      b = at5(Math.min(1, uu + 4e-3));
    const vx = b[0] - a[0],
      vy = b[1] - a[1];
    let h = Math.abs(vx) + Math.abs(vy) < 1e-6 ? prev : Math.atan2(vy, dir * vx);
    if (i > 0) {
      while (h - prev > Math.PI) h -= TAU3;
      while (h - prev < -Math.PI) h += TAU3;
    }
    prev = h;
    rot = h;
  }
  return { x, y, rot, flip: dir < 0 };
}
function zigzagPath(k, o = {}) {
  const { x0 = 0, y0 = 0, v = 22, amp = 60, seg: seg2 = 9, dir = 1, delay = 0 } = o;
  const t = Math.max(0, k - delay);
  const hang = Math.max(2, Math.round(seg2 * 0.25)),
    dart = seg2 - hang;
  const V = (j) => [x0 + dir * v * seg2 * j, y0 + (j === 0 ? -0.5 * amp : j % 2 ? amp : -amp)];
  const head = (j) => {
    const a2 = V(j),
      b2 = V(j + 1);
    return Math.atan2(b2[1] - a2[1], Math.abs(b2[0] - a2[0]));
  };
  const i = Math.floor(t / seg2),
    f = t - i * seg2;
  const a = V(i),
    b = V(i + 1);
  const fd = cl2(f / dart, 0, 1);
  const e = 1 - Math.pow(1 - fd, 2.6);
  const q = f > dart ? Math.sin((f - dart) * 2.4 + i) * 1.4 : 0;
  const h = head(i),
    hPrev = i === 0 ? h : head(i - 1);
  const os = 0.2 * Math.sign(h - hPrev || 1) * Math.max(0, 1 - f / 2);
  return {
    x: a[0] + (b[0] - a[0]) * e + q * 0.6,
    y: a[1] + (b[1] - a[1]) * e + q,
    rot: h + os,
    flip: dir < 0,
  };
}
function trail(pathFn, k, o = {}) {
  const len = o.len ?? 22,
    loopR = o.loopR ?? 6.4,
    pitch = o.pitch ?? 15,
    from = o.from ?? 0;
  const k0 = Math.max(from, k - len);
  const raw = [];
  for (let j = k0; j <= k + 1e-6; j += 0.25) {
    const q = pathFn(j);
    raw.push([q.x, q.y]);
  }
  if (raw.length < 3) return [];
  let s0 = 0;
  if (k0 > from)
    for (let j = from + 0.25, prev = pathFn(from); j <= k0 + 1e-6; j += 0.25) {
      const q = pathFn(j);
      s0 += Math.hypot(q.x - prev.x, q.y - prev.y);
      prev = q;
    }
  const total = M.path.length(raw);
  const pts = M.path.resample(raw, Math.max(6, Math.round(total / 2.2)));
  const step = total / (pts.length - 1);
  const out = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(pts.length - 1, i + 1)];
    let tx = b[0] - a[0],
      ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    tx /= l;
    ty /= l;
    const th = ((s0 + i * step) / pitch) * TAU3;
    const age = i / (pts.length - 1);
    const r = loopR * (0.3 + 0.7 * age);
    out.push([
      pts[i][0] + tx * Math.sin(th) * r * 1.4 - ty * (Math.cos(th) - 1) * r,
      pts[i][1] + ty * Math.sin(th) * r * 1.4 + tx * (Math.cos(th) - 1) * r,
    ]);
  }
  const fade2 = o.fade ?? 0;
  return [
    M.line(out, {
      key: 'dfly.trail',
      w: 2.6 * sw2(),
      p: 0.55,
      color: 'light',
      reveal: [fade2, 1],
      boil: 0.7,
      hand: 0.5,
    }),
  ];
}
var nz = (k, seed) => Math.sin(k * 1.9 + seed) * 0.55 + Math.sin(k * 3.7 + seed * 1.7) * 0.45;
var flicker = (k) => Math.floor(k / 2) % 2;
var blinkAt2 = (k, at5) => {
  const d = on22(k) - on22(at5);
  return d === -2 ? 0.55 : d === 0 ? 1 : d === 2 ? 0.45 : 0;
};
function hover(k) {
  const c = ((k % 24) + 24) % 24,
    q = on22(c);
  const th = (c / 24) * TAU3;
  return {
    px: 6 * Math.sin(th) + 1.6 * nz(q, 1),
    py: 4 * Math.sin(2 * th) + 1.6 * nz(q, 5),
    rot: 0.06 * Math.sin(th + 1) + 0.03 * nz(q, 9),
    wing: flicker(k),
    tailT: c * 1.3,
    curl: 0.3 + 0.1 * Math.sin(th * 2),
    blink: blinkAt2(q, 14),
    gazeX: 0.3,
    legs: 0.15,
  };
}
function flick(k) {
  k = cl2(k, 0, 23);
  const q = on22(k);
  const back = E2.outBack(cl2(k / 6, 0, 1), 1.4);
  const fl = E2.smooth(cl2((k - 3) / 3, 0, 1)) * (1 - E2.smooth(cl2((k - 20) / 3, 0, 1)));
  const wag = k >= 6 ? Math.sin((k - 6) * 1.7) * 0.32 * fl : 0;
  return {
    px: -8 * back + 1.3 * nz(q, 2),
    py: -5 * back + 1.5 * nz(q, 6),
    rot: -0.24 * back,
    wing: flicker(k) * (1 - fl * 0.5),
    flick: fl,
    waggle: wag,
    smug: E2.smooth(cl2((k - 2) / 4, 0, 1)),
    tailT: k * 1.1,
    curl: 0.55 * back,
    legs: 0.1,
    gazeX: 0.5,
    gazeY: 0.6,
    blink: 0,
    eye: 1.05,
  };
}
function taunt(k) {
  const h = hover(k);
  return { ...h, smug: 1, gazeX: 0.5, gazeY: 0.6, rot: h.rot - 0.12, curl: 0.5 };
}
function zip(k, o = {}) {
  const z = zipPath(k, o);
  const pre = k - (o.delay || 0) < 3;
  const pose = {
    px: z.x,
    py: z.y,
    rot: z.rot,
    wing: pre ? Math.max(0, k) % 2 : flicker(k),
    curl: pre ? 0.5 : -0.1,
    tailAmp: 1.2,
    legs: pre ? 0.2 : 1,
    eye: pre ? 1.25 : 1.1,
    smug: 0,
    tailT: k * 2.4,
  };
  if (z.flip) pose.flip = true;
  return pose;
}
function zigzag(k, o = {}) {
  const z = zigzagPath(k, o);
  const pose = {
    px: z.x,
    py: z.y,
    rot: z.rot,
    wing: flicker(k),
    curl: 0.1,
    tailAmp: 2,
    legs: 0.7,
    tailT: k * 2,
    gazeX: 0.4,
  };
  if (z.flip) pose.flip = true;
  return pose;
}
var actions2 = { hover, flick, taunt, zip, zigzag };
hover.len = 24;
flick.len = 24;
taunt.len = 16;
zip.len = 24;
zigzag.len = 24;
function zipTrace() {
  const o = { x0: 120, y0: 620, dx: 760, n: 24, R: 90 };
  const pathFn = (j) => zipPath(j, o);
  const m = [trail(pathFn, 24, { len: 24 })];
  for (let k = 0; k <= 24; k += 4) {
    const z = zipPath(k, o);
    m.push(
      dragonfly({ ...zip(k, o), px: 0, py: 0, x: z.x, y: z.y, rot: z.rot, s: 0.9, salt: 'z' + k }),
    );
  }
  return M.merge(m);
}

// still-here.mjs
init_egg();

// still-here/creatures/fx.js
init_engine();
var TAU5 = Math.PI * 2;
var E4 = M.ease;
var c01 = E4.clamp01;
var lerp6 = E4.lerp;
var H = (...a) => M.hash(...a) || 1;
var R = (...a) => M.rng(H(...a));
var even = (k) => k - (k % 2);
var mod = (a, n) => ((a % n) + n) % n;
function bp3(pts, o = {}) {
  return M.line(pts, { w: 3, p: 0.6, ...o });
}
function wx(pts, color, w, p, seed, o = {}) {
  return M.line(pts, { tool: 'wax', color, w, p, seed: H(seed), ...o });
}
function wxl(pts, color, w, p, seed, o = {}) {
  return M.line(pts, { tool: 'wax', color, w, p, seed: lifted(seed), ...o });
}
var liftKind = (s) => 0.2 + 0.55 * hashf(s, 2) >= 0.6;
function lifted(seed) {
  let s = H(seed);
  for (let i = 0; i < 48 && !liftKind(s); i++) s = H(s, 41 + i);
  return s;
}
function heaped(seed) {
  let s = H(seed);
  for (let i = 0; i < 48 && 0.2 + 0.55 * hashf(s, 2) >= 0.5; i++) s = H(s, 61 + i);
  return s;
}
var SOFT4 = [
  [0, 0.44, 1, 1],
  [0, 0.64, 0.72, 0.96],
  [0, 0.84, 0.5, 0.92],
  [0, 1, 0.3, 0.88],
];
var SOFT2 = [
  [0, 0.58, 1, 1],
  [0, 1, 0.5, 0.94],
];
function pull(pts, color, w, p, seed, o = {}) {
  const P = M.path.smooth(pts, 33);
  const dx = P[32][0] - P[0][0],
    dy = P[32][1] - P[0][1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L,
    ny = dx / L;
  let layers;
  if (o.layers === 2)
    layers = o.soft
      ? SOFT2
      : [
          [0, 0.55, 1],
          [0, 1, 0.5],
        ];
  else if (o.layers > 4) {
    layers = [];
    for (let j = 0; j < o.layers; j++) {
      const t = j / (o.layers - 1),
        b = lerp6(0.3, 1, t);
      layers.push([0, b, lerp6(1, 0.26, Math.pow(t, 0.85))]);
    }
  } else
    layers = o.soft
      ? SOFT4
      : [
          [0, 0.42, 1],
          [0, 0.62, 0.74],
          [0, 0.82, 0.5],
          [0, 1, 0.3],
        ];
  const rg = R(seed, 91);
  const rs2 = o.soft ? R(seed, 95) : null;
  return layers.map(([a, b0, wf, pf], i) => {
    let b = b0,
      dr = 0;
    if (rs2) {
      const j1 = rs2() - 0.5,
        j2 = rs2() - 0.5;
      if (i < layers.length - 1) b = c01(b0 + j1 * 0.08);
      dr = i === 0 ? 0 : j2 * w * 0.22;
    }
    const i0 = Math.floor(a * 32),
      i1 = Math.max(i0 + 3, Math.ceil(b * 32));
    const off = i === 0 ? 0 : (rg() - 0.5) * w * (layers.length > 4 ? 0.14 : 0.28);
    const seg2 = P.slice(i0, i1 + 1).map(([x, y], j) => {
      const so = off + dr * ((i0 + j) / 32);
      return [x + nx * so, y + ny * so];
    });
    const sd = H(seed, i, 92);
    const m = (o.soft ? wxl : wx)(
      seg2,
      color,
      Math.max(8, w * wf),
      p * (1 - 0.04 * i) * (o.soft ? pf : 1),
      sd,
      { z: o.z, alpha: o.alpha },
    );
    if (o.reveal) {
      const f = i1 / 32,
        r0 = Math.min(1, o.reveal[0] / f),
        r1 = Math.min(1, o.reveal[1] / f);
      m.reveal = r1 <= r0 ? [0, 0] : [r0, r1];
    }
    if (o.key) m.key = i === 0 ? o.key : `${o.key}.l${i}`;
    if (o.z === void 0) delete m.z;
    if (o.alpha === void 0) delete m.alpha;
    return m;
  });
}
function spindle(pts, color, w, p, seed, o = {}) {
  const P = M.path.smooth(pts, 41);
  const rg = R(seed, 93);
  const layers =
    o.passes === 3
      ? [
          [0, 1, 0.42],
          [0.1, 0.9, 0.72],
          [0.26, 0.74, 1],
        ]
      : o.passes === 5
        ? [
            [0, 1, 0.4],
            [0.06, 0.94, 0.55],
            [0.12, 0.88, 0.7],
            [0.19, 0.81, 0.85],
            [0.26, 0.74, 1],
          ]
        : [
            [0, 1, 0.4],
            [0.08, 0.92, 0.6],
            [0.16, 0.84, 0.8],
            [0.26, 0.74, 1],
          ];
  return layers.map(([a, b, wf], i) => {
    const i0 = Math.floor(a * 40),
      i1 = Math.max(i0 + 3, Math.ceil(b * 40));
    const off = i === 0 ? 0 : (rg() - 0.5) * w * 0.16;
    const dx = P[Math.min(40, i0 + 3)][0] - P[i0][0],
      dy = P[Math.min(40, i0 + 3)][1] - P[i0][1],
      L = Math.hypot(dx, dy) || 1;
    const seg2 = P.slice(i0, i1 + 1).map(([x, y]) => [x - (dy / L) * off, y + (dx / L) * off]);
    const m = wx(
      seg2,
      color,
      Math.max(8, w * wf),
      p * (1 - (o.passes === 3 ? 0.05 : 0.035) * i),
      H(seed, i, 94),
      { z: o.z, alpha: o.alpha },
    );
    if (o.reveal) {
      const f0 = i0 / 40,
        f1 = i1 / 40;
      const ra = o.reveal[0],
        rb = o.reveal[1];
      const s0 = ra + f0 * (1 - ra);
      const s1 = Math.min(f1, rb - (1 - f1) * (rb - ra));
      const r0 = c01((s0 - f0) / (f1 - f0)),
        r1 = c01((s1 - f0) / (f1 - f0));
      m.reveal = r1 <= r0 ? [0, 0] : [r0, r1];
    }
    if (o.key) m.key = i === 0 ? o.key : `${o.key}.l${i}`;
    if (o.z === void 0) delete m.z;
    if (o.alpha === void 0) delete m.alpha;
    return m;
  });
}
function dabOval(x, y, A, B, rot, color, seed, o = {}) {
  const rg = R(seed, 1601);
  const w = o.w ?? Math.max(9, Math.min(20, B * 1.5));
  const turns = o.turns ?? 1.2 + 0.25 * rg();
  const n = Math.round(turns * 12) + 1;
  const a0 = o.a0 ?? rg() * TAU5;
  const Ao = Math.max(A - w / 2, w * 0.25),
    Bo = Math.max(B - w / 2, w * 0.25);
  const ca = Math.cos(rot),
    sa = Math.sin(rot);
  const k = o.tear ?? 0.5;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = 1 - i / n,
      a = a0 + t * turns * TAU5,
      f = (1 - 0.9 * t) * (1 + 0.06 * (rg() - 0.5));
    const cx = Math.cos(a),
      sx = Math.sin(a);
    const lx = cx * Ao * f,
      ly = sx * Bo * f * (1 - k * ((1 - cx) / 2) * (cx < 0 ? 1 : 0.4));
    pts.push([x + lx * ca - ly * sa, y + lx * sa + ly * ca]);
  }
  const m = M.line(pts, {
    tool: 'wax',
    color,
    w,
    p: o.p ?? 0.82,
    seed: heaped(H(seed, 1602)),
    z: o.z,
    alpha: o.alpha,
    key: o.key,
    reveal: o.reveal,
  });
  for (const f of ['key', 'z', 'alpha', 'reveal']) if (m[f] === void 0) delete m[f];
  return m;
}
function dabChain(pts, color, w, p, seed, o = {}) {
  const P = M.path.smooth(pts, 41);
  const cum = [0];
  for (let j = 1; j < P.length; j++)
    cum.push(cum[j - 1] + Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]));
  const L = cum[cum.length - 1];
  if (L < 6) return [];
  const rg = R(seed, 1611);
  const n = o.n ?? 3 + Math.floor(rg() * 3);
  const at5 = (s) => {
    let j = 1;
    while (j < P.length - 1 && cum[j] < s) j++;
    const f = c01((s - cum[j - 1]) / (cum[j] - cum[j - 1] || 1));
    return [
      lerp6(P[j - 1][0], P[j][0], f),
      lerp6(P[j - 1][1], P[j][1], f),
      Math.atan2(P[j - 1][1] - P[j][1], P[j - 1][0] - P[j][0]),
    ];
  };
  const slot = L / n,
    gap = o.gap ?? 0.12;
  const out = [];
  for (let i = 0; i < n; i++) {
    const sz = lerp6(1, 0.55, n > 1 ? i / (n - 1) : 0) * (0.9 + 0.2 * rg());
    const s = slot * (i + 0.5) + (rg() - 0.5) * slot * 0.2;
    const [cx, cy, ang] = at5(s);
    if (o.skip && o.skip(cy)) continue;
    const A = Math.max(9, slot * (1 - gap) * 0.5 * (0.7 + 0.3 * sz) * 1.3),
      B = Math.max(5, w * 0.42 * (0.7 + 0.3 * sz));
    const m = dabOval(cx, cy, A, B, ang + (rg() - 0.5) * 0.12, color, H(seed, i, 1612), {
      p: p * (1 - 0.06 * i),
      tear: 0.65,
      z: o.z,
      alpha: o.alpha,
    });
    if (o.key) m.key = i === 0 ? o.key : `${o.key}.l${i}`;
    out.push(m);
  }
  return out;
}
function place3(marks, o) {
  const list = M.merge(marks);
  if (!list.length) return list;
  return M.xf(list, { x: o.x ?? 0, y: o.y ?? 0, s: o.s ?? 1, flip: !!o.flip });
}
function setReveal(list, a, b, stag = 0.3, extra) {
  const n = list.length;
  return list.map((m, i) => {
    const d = stag * (n > 1 ? i / (n - 1) : 0);
    const bb = c01((b - d) / (1 - stag)),
      aa = c01((a - d) / (1 - stag));
    const o = { ...m, reveal: bb <= aa ? [0, 0] : [aa, bb] };
    if (extra) Object.assign(o, extra);
    return o;
  });
}
function wobblyArc(a0, a1, rOf, step = 0.2) {
  const n = Math.max(3, Math.ceil(Math.abs(a1 - a0) / step) + 1);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = lerp6(a0, a1, i / (n - 1));
    const r = rOf(a);
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  return pts;
}
function bow2(pts, amount, seed) {
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  const L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L,
    ny = dx / L;
  const S = R(seed, 5)();
  const out = [];
  for (let i = 0; i <= 3; i++) {
    const t = i / 3;
    const off = amount * L * (Math.sin(Math.PI * t) + 0.35 * (S - 0.5) * Math.sin(TAU5 * t));
    out.push([a[0] + dx * t + nx * off, a[1] + dy * t + ny * off]);
  }
  return out;
}
function blob3(cx, cy, r, color, seed, o = {}) {
  const rg = R(seed, 61);
  const w = Math.max(10, o.w ?? r * 0.85);
  const turns = o.turns ?? 1.75;
  const n = Math.round(turns * 10) + 1;
  const a0 = o.a0 ?? rg() * TAU5;
  const rOut = Math.max(r - w / 2, w * 0.32);
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const a = a0 + t * turns * TAU5;
    const rr = rOut * (1 - 0.8 * t) * (1 + 0.07 * (rg() - 0.5));
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * (o.squash ?? 0.95)]);
  }
  return wx(pts, color, w, o.p ?? 0.9, seed, o);
}
function cometGeom(start, target) {
  const [sx, sy] = start,
    [tx, ty] = target;
  const dx = tx - sx,
    dy = ty - sy,
    L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L,
    ny = dx / L;
  const at5 = (t) => {
    const c = Math.sin(Math.PI * t) * L * 0.018;
    return [sx + dx * t + nx * c, sy + dy * t + ny * c];
  };
  return { L, ux: -dx / L, uy: -dy / L, nx, ny, at: at5 };
}
function cometTail(g, p, seed, keyA, keyB, off = [0, 0], extra = {}) {
  const tl = Math.min(p * g.L, 850);
  const back = [];
  for (let i = 0; i <= 5; i++) {
    const q = g.at(p - (tl / g.L) * (i / 5));
    back.push([q[0] - off[0], q[1] - off[1]]);
  }
  const wide = lerp6(34, 92, E4.in(p));
  return [
    ...pull(back, 'scarlet', wide, 0.9, H(seed, 902), { key: keyA, z: -6, layers: 8, ...extra }),
    ...pull(
      back.map(([px, py], i) => [px + g.nx * (10 + i), py + g.ny * (10 + i) - 3]),
      'tangerine',
      wide * 0.6,
      0.85,
      H(seed, 903),
      { key: keyB, z: -5, layers: 8, ...extra },
    ),
  ];
}
function ashDab(o = {}) {
  const { x = 0, y = 0, len = 24, wid = 14, ang = 0, color = 'grey', seed = 0 } = o;
  return [
    dabOval(x, y, len / 2, wid / 2, ang, color, H(seed, 1650), {
      p: o.p,
      tear: o.tear,
      z: o.z,
      key: o.key,
      alpha: o.alpha,
      reveal: o.reveal,
    }),
  ];
}
function ashStreak(o = {}) {
  if (!o.pts || o.pts.length < 2) return [];
  return dabChain(o.pts, o.color ?? 'grey', o.w ?? 12, o.p ?? 0.85, H(o.seed ?? 0, 1651), {
    n: o.n,
    gap: o.gap,
    key: o.key,
    z: o.z,
    alpha: o.alpha,
  });
}
function dustPuff(o = {}) {
  const { k = 0, seed = 0, dir = 0, n = 10, size = 1, w: wm = 1 } = o;
  if (k < 0 || k >= 14) return [];
  const rg = R(seed, 11);
  const marks = [];
  for (let i = 0; i < n; i++) {
    const u = (i + rg() * 0.8) / n;
    let a;
    if (dir === 0) a = -Math.PI + 0.12 + u * (Math.PI - 0.24);
    else if (dir > 0) a = -1.45 + u * 1.35 - 0.05;
    else a = -Math.PI + 1.45 - u * 1.35 + 0.05;
    const rEnd = size * (38 + 66 * rg()) * (dir === 0 ? 1 : 1.15);
    const d = Math.floor(rg() * 3);
    const rho = size * (10 + 13 * rg());
    const span = 1.9 + rg() * 0.9;
    const kk = k - d;
    if (kk < 0) continue;
    const t = c01(kk / 9);
    const r = rEnd * E4.out(t) + 4;
    const sink = 16 * size * E4.in(c01((kk - 5) / 9));
    const cx = Math.cos(a) * r,
      cy = Math.sin(a) * r * 0.85 + sink;
    const rr = rho * (0.35 + 0.65 * E4.out(c01(kk / 5)));
    const m = M.arc(cx, cy, rr, a - span / 2, a + span / 2, {
      w: (2.7 + rg() * 0.8) * wm,
      p: 0.5 + rg() * 0.25,
      color: i % 4 === 3 ? 'light' : 'blue',
      seed: H(seed, i, 12),
      reveal: [c01((kk - 6) / 7), 1],
      alpha: 1 - E4.in(c01((kk - 9) / 4)),
    });
    marks.push(m);
  }
  for (let i = 0; i < 3; i++) {
    const a = -Math.PI * (0.15 + 0.7 * rg());
    const t = c01((k - i) / 8);
    const r = size * (70 + 40 * rg()) * E4.out(t) + 10;
    if (k - i < 0 || t >= 1) continue;
    marks.push(
      M.dot(Math.cos(a) * r, Math.sin(a) * r * 0.85, 2 * wm, {
        seed: H(seed, i, 13),
        alpha: 1 - E4.in(c01((k - 6) / 5)),
      }),
    );
  }
  return place3(marks, o);
}
function dustRing(o = {}) {
  const { k = 0, seed = 0, r = 90, squash = 0.2, w: wm = 1 } = o;
  if (k < 0 || k >= 11) return [];
  const rg = R(seed, 21);
  const t = c01(k / 8);
  const rr = r * (0.22 + 0.78 * E4.out(t));
  const marks = [];
  const tint = { alpha: 1 - E4.in(c01((k - 7) / 4)) };
  for (let j = 0; j < 3; j++) {
    const rad = rr * (1 - 0.24 * j);
    const pieces = j === 2 ? 1 : 2;
    for (let m = 0; m < pieces; m++) {
      const a0 = rg() * TAU5,
        span = 1.1 + rg() * 1.5;
      marks.push(
        M.arc(0, 0, rad, a0, a0 + span, {
          ry: rad * squash,
          w: (2.8 - j * 0.3) * wm,
          p: 0.55 - j * 0.1,
          color: j === 0 ? 'blue' : 'light',
          seed: H(seed, j, m, 22),
          reveal: [c01((k - 4 - j) / 7), c01((k + 1) / 2.5)],
          ...tint,
        }),
      );
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = rg() * TAU5,
      d = 1.05 + rg() * 0.2,
      L = 8 + rg() * 9;
    const ex = Math.cos(a),
      ey = Math.sin(a) * squash;
    const x0 = ex * rr * d,
      y0 = ey * rr * d;
    marks.push(
      bp3(
        [
          [x0, y0],
          [x0 + ex * L, y0 + ey * L * 1.6 - 3 * E4.out(t)],
        ],
        {
          w: 2.4 * wm,
          p: 0.45,
          seed: H(seed, i, 23),
          ...tint,
          reveal: [0, c01((k - i * 0.3 + 1) / 3)],
        },
      ),
    );
  }
  return place3(marks, o);
}
function soundArcs(o = {}) {
  const {
    k = 0,
    seed = 0,
    dir = 0,
    n = 4,
    spread = 0.62,
    r0 = 34,
    gap = 38,
    period = 3,
    life = 15,
    loop: loop2 = false,
    w: wm = 1,
  } = o;
  if (k < 0) return [];
  const marks = [];
  const v = gap / period;
  const m0 = loop2 ? Math.max(0, Math.floor((k - life) / period) + 1) : 0;
  const m1 = loop2 ? Math.floor(k / period) : n - 1;
  for (let m = m0; m <= m1; m++) {
    const age = k - m * period;
    if (age < 0 || age >= life) continue;
    const rg = R(seed, 31, m);
    const t = age / life;
    const rad = r0 + v * age * (1 - 0.25 * t);
    const h = spread * (0.72 + 0.3 * E4.out(c01(age / 5))) * (0.92 + 0.16 * rg());
    const tilt = (rg() - 0.5) * 0.16;
    const w = lerp6(3.8, 2.6, t) * wm;
    const alpha = 1 - E4.in(c01((t - 0.5) / 0.5));
    marks.push(
      M.arc((rg() - 0.5) * 3, (rg() - 0.5) * 3, rad, dir - h + tilt, dir + h + tilt, {
        w,
        p: lerp6(0.72, 0.35, t),
        color: t < 0.55 ? 'blue' : 'light',
        seed: H(seed, m, 32),
        reveal: [0, E4.out(c01((age + 1) / 3))],
        alpha,
      }),
    );
    if (m === 0 && age < 5) {
      for (let i = 0; i < 5; i++) {
        const a = dir + (i / 4 - 0.5) * 2 * spread * 0.9 + (rg() - 0.5) * 0.1;
        const a0 = r0 * 0.5,
          a1 = r0 * (0.95 + 0.4 * rg());
        marks.push(
          bp3(
            [
              [Math.cos(a) * a0, Math.sin(a) * a0],
              [Math.cos(a) * a1, Math.sin(a) * a1],
            ],
            {
              w: 2.8 * wm,
              p: 0.55,
              seed: H(seed, i, 33),
              reveal: [0, c01((age + 1) / 2)],
              alpha: 1 - c01(age / 5),
            },
          ),
        );
      }
    }
  }
  return place3(marks, { ...o, s: o.s ?? 1 });
}
function sparkle(o = {}) {
  const { k = 0, seed = 0, size = 30, period = 12, phase = 0, color = 'marigold', w: wm = 1 } = o;
  let a;
  if (o.a !== void 0) a = o.a;
  else {
    const c = mod(k + phase, period) / period;
    a = Math.pow(Math.sin(Math.PI * c), 0.7);
    a = a < 0.06 ? 0 : a;
  }
  if (a <= 0) return [];
  const rg = R(seed, 41, Math.floor((k + phase) / period));
  const rot = (rg() - 0.5) * 0.35;
  const marks = [];
  const reach = size * (0.35 + 0.65 * a);
  const rays = [
    [0, 1],
    [Math.PI / 2, 0.72],
    [Math.PI, 1],
    [-Math.PI / 2, 0.72],
  ];
  const dirs = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
  const lens = [1, 0.72, 0.85, 0.66];
  dirs.forEach((d, i) => {
    const ang = d + rot + (rg() - 0.5) * 0.06;
    const r0 = size * 0.14,
      r1 = reach * lens[i] * (0.94 + 0.12 * rg());
    marks.push(
      bp3(
        bow2(
          [
            [Math.cos(ang) * r0, Math.sin(ang) * r0],
            [Math.cos(ang) * r1, Math.sin(ang) * r1],
          ],
          0.05,
          H(seed, i, 42),
        ),
        { w: 3.1 * wm, p: 0.62, seed: H(seed, i, 43) },
      ),
    );
  });
  for (let i = 0; i < 2; i++) {
    const ang = Math.PI / 4 + i * Math.PI + rot;
    const r0 = size * 0.28,
      r1 = size * (0.28 + 0.26 * a);
    marks.push(
      bp3(
        [
          [Math.cos(ang) * r0, Math.sin(ang) * r0],
          [Math.cos(ang) * r1, Math.sin(ang) * r1],
        ],
        { w: 2.5 * wm, p: 0.5, seed: H(seed, i, 44) },
      ),
    );
  }
  marks.push(
    ...pull(
      [
        [-size * 0.16 + (rg() - 0.5) * 5, size * 0.03],
        [0, -size * 0.02],
        [size * 0.18, 0],
      ],
      color,
      Math.max(16, size * 0.34 * (0.6 + 0.4 * a)),
      0.85,
      H(seed, 45),
      { layers: 2 },
    ),
  );
  return place3(marks, o);
}
function impactFlash(o = {}) {
  const { k = 0, seed = 0, rays: N = 24, x = 800, y = 770 } = o;
  if (k < 0 || k > 17) return [];
  const from = o.from || [90, 60];
  const aim = o.aim ?? Math.atan2(from[1] - y, from[0] - x);
  const rg = R(seed, 51);
  const jit = (i) => {
    const r = R(seed, 56, i)();
    return i === 0 ? -(0.1 + 0.25 * r) : i === 2 ? 0.1 + 0.25 * r : (r - 0.5) * 0.6;
  };
  const rot0 = aim - ((1 + jit(1)) / N) * TAU5;
  const swell = (a, b) =>
    k < 2 ? lerp6(a, b, E4.out(c01(k / 2))) : lerp6(b, 1, E4.inOut(c01((k - 2) / 3)));
  const gs = swell(0.55, 1.1),
    gsO = swell(0.74, 1.06);
  const grow2 = (i, extra = 0) => 1 - Math.pow(1 - c01((k + 1) / (2.4 + (i % 3) * 0.8 + extra)), 3);
  const retreat = (i, a0 = 1, len = 10) => E4.in(c01((k - a0 - (i % 4)) / (len - (i % 3))));
  const fadeOut = (t0 = 12) => 1 - E4.in(c01((k - t0) / 5));
  const marks = [];
  const starPoly = (rOutLo, rOutHi, rInLo, rInHi, n, sc = gs) => {
    const q = [];
    for (let i = 0; i < n; i++) {
      const a = rot0 + (i / n) * TAU5 + (rg() - 0.5) * 0.12;
      const r = (i % 2 ? rInLo + rg() * (rInHi - rInLo) : rOutLo + rg() * (rOutHi - rOutLo)) * sc;
      q.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    return q;
  };
  const outer = starPoly(880, 1050, 620, 800, 22, gsO);
  if (k < 5) {
    const a = 1 - E4.in(c01((k - 1.5) / 3));
    marks.push(
      ...setReveal(
        M.scribble(outer, {
          color: 'marigold',
          w: 92,
          gap: 74,
          angle: 12,
          p: 0.22,
          coverage: 0.92,
          seed: H(seed, 50),
          z: -8,
        }),
        0,
        grow2(0),
        0.3,
        { alpha: a },
      ),
    );
    marks.push(
      ...setReveal(
        M.scribble(outer, {
          color: 'marigold',
          w: 80,
          gap: 96,
          angle: -38,
          p: 0.2,
          coverage: 0.7,
          seed: H(seed, 48),
          z: -8,
        }),
        0,
        grow2(2),
        0.3,
        { alpha: a * 0.9 },
      ),
    );
  }
  const star = starPoly(300, 400, 200, 270, 24);
  const blow1 = M.scribble(star, {
    color: 'marigold',
    w: 78,
    gap: 46,
    angle: 24,
    p: 0.3,
    seed: H(seed, 52),
    z: -7,
  });
  const blow2 = M.scribble(star, {
    color: 'marigold',
    w: 70,
    gap: 54,
    angle: -47,
    p: 0.26,
    coverage: 0.85,
    seed: H(seed, 53),
    z: -7,
  });
  const blowA = E4.in(c01((k - 3) / 9));
  marks.push(...setReveal(blow1, blowA, grow2(0), 0.35, { alpha: fadeOut(12) }));
  marks.push(...setReveal(blow2, blowA * 0.9, grow2(1), 0.35, { alpha: fadeOut(12) }));
  const coreT = starPoly(120, 170, 70, 100, 14),
    coreS = starPoly(60, 90, 30, 46, 10);
  marks.push(
    ...setReveal(
      M.scribble(coreT, {
        color: 'tangerine',
        w: 46,
        gap: 30,
        angle: -20,
        p: 0.92,
        seed: H(seed, 54),
        z: -6,
      }),
      E4.in(c01((k - 4) / 7)),
      grow2(2),
      0.3,
      { alpha: fadeOut(11) },
    ),
  );
  marks.push(
    ...setReveal(
      M.scribble(coreS, {
        color: 'scarlet',
        w: 38,
        gap: 24,
        angle: 40,
        p: 0.95,
        seed: H(seed, 55),
        z: -5,
      }),
      E4.in(c01((k - 3) / 6)),
      grow2(0),
      0.3,
      { alpha: fadeOut(10) },
    ),
  );
  for (let i = 0; i < N; i++) {
    const r = R(seed, 57, i);
    const th = rot0 + ((i + jit(i)) / N) * TAU5;
    if (i === 1) {
      const g = cometGeom(from, [x, y]);
      const trail2 = [];
      for (let q = 0; q <= 6; q++) {
        const pp = g.at(q / 6);
        trail2.push([pp[0] - x, pp[1] - y]);
      }
      const a2 = E4.in(c01((k - 3) / 10));
      marks.push(
        bp3(trail2, {
          w: 3.8,
          p: 0.75,
          seed: H(seed, 901),
          key: 'impact.rays.0',
          hand: 0.8,
          reveal: [a2, 1],
          alpha: fadeOut(12),
        }),
      );
      marks.push(
        ...cometTail(g, 1, seed, 'impact.wax.s0', 'impact.wax.s1', [x, y], {
          reveal: a2 >= 1 ? [0, 0] : [0, 1 - a2],
          alpha: fadeOut(11),
        }),
      );
      continue;
    }
    const long = i % 3 === 0;
    const Lr = ((long ? 820 : 430) + r() * 420) * gs;
    const rIn = 50 + r() * 90;
    const push = 1 + 0.02 * k;
    const c = Math.cos(th),
      s = Math.sin(th);
    const path2 = bow2(
      [
        [c * rIn, s * rIn],
        [c * Lr * push, s * Lr * push],
      ],
      (r() - 0.5) * 0.11,
      H(seed, i, 56),
    );
    const a = retreat(i),
      b = grow2(i);
    const rv = b <= a ? [0, 0] : [a * 0.97, b];
    const w1 = r(),
      w2 = r();
    if (i % 2 === 0) {
      const mari = i % 4 === 0;
      marks.push(
        ...pull(
          path2,
          mari ? 'marigold' : 'tangerine',
          mari ? 72 + w1 * 26 : 48 + w1 * 24,
          mari ? 0.46 : 0.85,
          H(seed, i, 57),
          {
            key: `impact.wax.${i / 2}`,
            z: mari ? -8 : -6,
            reveal: rv,
            alpha: fadeOut(12),
          },
        ),
      );
    } else {
      marks.push(
        bp3(path2, {
          w: 3.8 + w2 * 1,
          p: 0.8,
          seed: H(seed, i, 58),
          key: `impact.rays.${(i - 1) / 2}`,
          reveal: rv,
          alpha: fadeOut(12),
        }),
      );
    }
  }
  const jag2 = [];
  const NJ = 22;
  const big = /* @__PURE__ */ new Set([
    Math.floor(rg() * NJ),
    Math.floor(rg() * NJ),
    Math.floor(rg() * NJ),
  ]);
  for (let i = 0; i < NJ; i++) {
    const a = rot0 + 0.13 + ((i + (rg() - 0.5) * 0.5) / NJ) * TAU5;
    const rOut =
      (260 + rg() * 150 + (i % 5 === 0 ? 110 : 0) + (big.has(i) ? 150 + rg() * 110 : 0)) * gs;
    const rIn = 170 * (0.6 + 0.8 * rg()) * gs;
    for (let q = 0; q < 2; q++) jag2.push([Math.cos(a) * rOut + q * 1.5, Math.sin(a) * rOut + q * 1.5]);
    const a2 = a + (TAU5 / NJ) * (0.35 + 0.3 * rg());
    for (let q = 0; q < 2; q++) jag2.push([Math.cos(a2) * rIn + q * 1.5, Math.sin(a2) * rIn + q * 1.5]);
  }
  jag2.push(jag2[0]);
  marks.push(
    bp3(jag2, {
      w: 4.4,
      p: 0.85,
      seed: H(seed, 59),
      key: 'impact.jag',
      hand: 0.6,
      reveal: [E4.in(c01((k - 6) / 7)), grow2(3, 0.6)],
      alpha: fadeOut(13),
    }),
  );
  for (let q = 0; q < 2; q++) {
    const pts = [];
    const nP = 11 + q * 3;
    for (let i = 0; i < nP; i++) {
      const ang = rg() * TAU5,
        rad = (50 + rg() * 100) * (i % 2 ? 0.3 : 1) * gs;
      pts.push([Math.cos(ang) * rad, Math.sin(ang) * rad]);
    }
    marks.push(
      bp3(pts, {
        w: 4.2,
        p: 0.85,
        seed: H(seed, q, 60),
        hand: 0.5,
        reveal: [E4.in(c01((k - 2 - q) / 5)), grow2(q)],
        alpha: fadeOut(9),
      }),
    );
  }
  for (let i = 0; i < 30; i++) {
    const th = rg() * TAU5,
      r0 = 300 + rg() * 650,
      vel = 26 + rg() * 34;
    const r = r0 + vel * k,
      L = 16 + rg() * 30;
    const c = Math.cos(th),
      s = Math.sin(th);
    const life = 6 + Math.floor(rg() * 9);
    if (k > life) continue;
    marks.push(
      bp3(
        [
          [c * r, s * r],
          [c * (r + L), s * (r + L)],
        ],
        { w: 3.8, p: 0.8, seed: H(seed, i, 61), alpha: 1 - E4.in(c01((k - life + 4) / 4)) },
      ),
    );
  }
  for (let i = 0; i < 9; i++) {
    const th = rg() * TAU5,
      r0 = 260 + rg() * 500,
      vel = 18 + rg() * 24;
    const r = r0 + vel * k;
    const life = 7 + Math.floor(rg() * 8);
    if (k > life) continue;
    marks.push(
      ...pull(
        [
          [Math.cos(th) * r, Math.sin(th) * r],
          [Math.cos(th) * (r + 70), Math.sin(th) * (r + 70)],
        ],
        i % 2 ? 'tangerine' : 'scarlet',
        30,
        0.85,
        H(seed, i, 62),
        { z: -6, alpha: 1 - E4.in(c01((k - life + 4) / 4)) },
      ),
    );
  }
  return place3(marks, { ...o, x, y });
}
function impactKeymap() {
  const m = { streak: 'impact.rays.0' };
  for (const [a, b] of [
    ['streak.w0', 'impact.wax.s0'],
    ['streak.w1', 'impact.wax.s1'],
  ]) {
    m[a] = b;
    for (let l = 1; l < 8; l++) m[`${a}.l${l}`] = `${b}.l${l}`;
  }
  return m;
}
function cometToImpact(u, o = {}) {
  const { seed = 0, k = 0, x = 800, y = 770 } = o;
  const F = impactFlash({ k: 0, seed, x, y, from: o.from, aim: o.aim });
  if (u >= 1) return F;
  const A = comet({ progress: 1, k, seed, start: o.from, target: [x, y] });
  const B = F.filter((m) => m.key && /^impact\.(rays|wax|jag)/.test(m.key));
  return M.morph(A, B, E4.inOut(c01(u)), { keymap: impactKeymap(), wave: 0.3 });
}
function shockRing(o = {}) {
  const { k = 0, seed = 0, kind = 'all', delay = 0, Rmax = 1150, squash = 1, x = 800, y = 770 } = o;
  const kinds =
    kind === 'all'
      ? [
          ['scarlet', 0],
          ['tangerine', 3],
          ['blue', 6],
        ]
      : [[kind, 0]];
  const marks = [];
  for (const [colour, d] of kinds) {
    const kk = k - delay - d;
    if (kk < 0 || kk > 28) continue;
    const cc = colour.charCodeAt(0);
    const rg = R(seed, 71, colour.length * 13 + cc);
    const r = Rmax * (1 - Math.exp(-kk / 7.5)) + 14;
    const isBlue = colour === 'blue';
    const nP = isBlue ? 4 : 3;
    const base = rg() * TAU5;
    const f1 = rg() * TAU5,
      f2 = rg() * TAU5,
      f3 = rg() * TAU5;
    const dr = (a) =>
      1 +
      0.045 * Math.sin(2 * a + f1 + kk * 0.05) +
      0.03 * Math.sin(3 * a + f2) +
      0.018 * Math.sin(7 * a + f3 + kk * 0.1);
    for (let m = 0; m < nP; m++) {
      const a0 = base + (m / nP) * TAU5 + (rg() - 0.5) * 0.4;
      const span = (TAU5 / nP) * (0.78 + rg() * 0.34);
      const ns = H(seed, m, cc);
      const pts = wobblyArc(a0, a0 + span, (a2) => r * dr(a2), 0.1).map(([px, py]) => [
        px,
        py * squash,
      ]);
      const b = c01((kk + 1) / 3),
        a = E4.in(c01((kk - 8 - m) / 14));
      const fade2 = 1 - E4.in(c01((kk - 19) / 8));
      if (b <= a) continue;
      if (isBlue) {
        marks.push(
          bp3(pts, {
            w: 4.2,
            p: 0.8,
            seed: H(ns, 1),
            reveal: [a, b],
            alpha: fade2,
            key: `shock.blue.${m}`,
            hand: 0.7,
          }),
        );
        marks.push(
          bp3(
            pts.map(([px, py]) => [px * 0.985, py * 0.985 + 3]),
            { w: 3, p: 0.5, color: 'light', seed: H(ns, 2), reveal: [a, b], alpha: fade2 * 0.8 },
          ),
        );
      } else {
        const t = c01(kk / 22);
        marks.push(
          ...spindle(
            pts,
            colour,
            (colour === 'scarlet' ? 46 : 34) * (1 - 0.5 * t),
            0.86 - 0.3 * t,
            ns,
            {
              key: `shock.${colour}.${m}`,
              z: colour === 'scarlet' ? -6 : -5,
              reveal: [a, b],
              alpha: fade2,
            },
          ),
        );
      }
    }
  }
  return place3(marks, { x, y, s: o.s ?? 1 });
}
var CHAOS_N = 40;
function chaosStroke(seed, i, x0, y0) {
  const rg = R(seed, 300, i);
  const t = i / (CHAOS_N - 1);
  const spread = 160 + 700 * t;
  let px = x0 + rg.gauss() * spread * 0.6,
    py = y0 + rg.gauss() * spread * 0.4 - 80 * (1 - t);
  px = Math.max(-40, Math.min(1120, px));
  py = Math.max(-40, Math.min(1140, py));
  let hd = -Math.PI / 2 + rg.gauss() * (0.7 + 1.4 * t);
  const pts = [[px, py]];
  const nSeg = 6 + Math.floor(rg() * 4);
  let turnSign = rg() < 0.5 ? -1 : 1;
  for (let j = 0; j < nSeg; j++) {
    const step = 130 + rg() * 190;
    hd += turnSign * (0.5 + rg() * 1.1);
    if (rg() < 0.35) turnSign = -turnSign;
    let nx = px + Math.cos(hd) * step,
      ny = py + Math.sin(hd) * step;
    if (nx < -60 || nx > 1140 || ny < -60 || ny > 1150) {
      hd = Math.atan2(540 - py + rg.gauss() * 200, 540 - px + rg.gauss() * 200);
      nx = px + Math.cos(hd) * step;
      ny = py + Math.sin(hd) * step;
    }
    if (rg() < 0.28) {
      const rad = 60 + rg() * 70,
        dirL = turnSign;
      const cx = nx + Math.cos(hd + (dirL * Math.PI) / 2) * rad,
        cy = ny + Math.sin(hd + (dirL * Math.PI) / 2) * rad;
      const a0 = Math.atan2(ny - cy, nx - cx);
      for (let q = 1; q <= 6; q++)
        pts.push([
          cx + Math.cos(a0 + dirL * (q / 6) * TAU5) * rad,
          cy + Math.sin(a0 + dirL * (q / 6) * TAU5) * rad,
        ]);
      hd += dirL * TAU5 * 0;
    } else pts.push([nx, ny]);
    px = nx;
    py = ny;
  }
  const kind = i % 5;
  let big = false;
  if (i % 4 === 1) {
    big = true;
    const ang0 = rg() * TAU5,
      r0 = 700 + rg() * 200;
    const a1 = ang0 + (0.9 + rg() * 0.9) * (rg() < 0.5 ? -1 : 1);
    const cx = 540 + (rg() - 0.5) * 300,
      cy = 620 + (rg() - 0.5) * 300;
    pts.length = 0;
    for (let q = 0; q <= 6; q++) {
      const a = lerp6(ang0, a1, q / 6),
        rr = r0 * (0.8 + 0.5 * Math.sin((q / 6) * Math.PI) * rg());
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.9]);
    }
  }
  return {
    pts,
    big,
    color: kind === 4 ? 'marigold' : kind % 2 === 0 ? 'scarlet' : 'tangerine',
    w: big ? 70 + rg() * 20 : kind === 4 ? 40 + rg() * 14 : 46 + rg() * 34,
    p: kind === 4 ? 0.6 : 0.74 + rg() * 0.2,
    amp: 10 + rg() * 16,
    om: 0.28 + rg() * 0.24,
    ph: rg() * TAU5,
  };
}
function runsBelow(pts, yMin) {
  if (yMin === -Infinity) return [pts];
  const runs = [];
  let run = [];
  for (const q of pts) {
    if (q[1] >= yMin) run.push(q);
    else {
      if (run.length >= 3) runs.push(run);
      run = [];
    }
  }
  if (run.length >= 3) runs.push(run);
  return runs;
}
function fireScribble(o = {}) {
  const { k = 0, coverage = 1, seed = 0, x = 800, y = 770, z = -9, yMin = -Infinity, thin = false } = o;
  const kq = even(k);
  const marks = [];
  for (let i = 0; i < CHAOS_N; i++) {
    const t = i / (CHAOS_N - 1);
    const prog = c01((coverage - t * 0.78) / 0.22);
    if (prog <= 0) continue;
    if (thin && i % 3 === 2) continue;
    const c = chaosStroke(seed, i, x, y);
    const pts = c.pts.map((p, j) => [
      p[0] + c.amp * Math.cos(c.om * kq + c.ph + j * 0.9),
      p[1] + c.amp * Math.sin(c.om * kq * 0.8 + c.ph + j * 1.3),
    ]);
    const rv = [0, E4.out(prog)];
    if (yMin === -Infinity) {
      marks.push(wx(pts, c.color, c.w, c.p, H(seed, i, 301), { key: `chaos.${i}`, z, reveal: rv }));
      continue;
    }
    const dense = M.path.smooth(pts, Math.max(8, Math.round(M.path.length(pts) / 30)));
    runsBelow(dense, yMin).forEach((run, piece) => {
      marks.push(
        wx(run, c.color, c.w, c.p, H(seed, i, 301, piece), {
          key: piece ? `chaos.${i}.p${piece}` : `chaos.${i}`,
          z,
          reveal: rv,
        }),
      );
    });
  }
  return marks;
}
function fireToAsh(u, o = {}) {
  const { seed = 0, k = 0, x = 800, y = 770, z = -9, yMin = -Infinity, dur = 36 } = o;
  const ashO = { seed, anchor: 'chaos', fire: [x, y], wind: o.wind ?? 1, box: o.box, skyY: o.skyY };
  if (!(u > 0)) return fireScribble({ coverage: 1, k, seed, x, y, z, yMin });
  if (u >= 1) return ashFall({ ...ashO, k: dur, density: 0, streaks: 1, z: z + 1 });
  const kq = even(k);
  const kt = u * dur;
  const marks = [];
  const e = E4.inOut(c01((u - 0.05) / 0.85));
  const damp = 1 - E4.inOut(c01(u / 0.4));
  const fireA = 1 - E4.in(c01((u - 0.55) / 0.4));
  const inkA = E4.out(c01((u - 0.18) / 0.55));
  for (let i = 0; i < CHAOS_N; i++) {
    const c = chaosStroke(seed, i, x, y);
    const sp = ashStreakSpec(ashO, i, kt);
    const wob2 = c.pts.map((p, j) => [
      p[0] + damp * c.amp * Math.cos(c.om * kq + c.ph + j * 0.9),
      p[1] + damp * c.amp * Math.sin(c.om * kq * 0.8 + c.ph + j * 1.3),
    ]);
    const Q = M.path.smooth(wob2, Math.max(18, Math.round(M.path.length(wob2) / 22))).reverse();
    const cum = [0];
    for (let j = 1; j < Q.length; j++)
      cum.push(cum[j - 1] + Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1]));
    const L = cum[cum.length - 1] || 1;
    const Lvis = lerp6(L, sp.len, e);
    const NS = 26;
    const pts = [];
    let jj = 1;
    for (let j = 0; j < NS; j++) {
      const sn = j / (NS - 1),
        s = sn * Lvis;
      while (jj < Q.length - 1 && cum[jj] < s) jj++;
      const f = c01((s - cum[jj - 1]) / (cum[jj] - cum[jj - 1] || 1));
      const qx = lerp6(Q[jj - 1][0], Q[jj][0], f) + sp.head[0] - Q[0][0],
        qy = lerp6(Q[jj - 1][1], Q[jj][1], f) + sp.head[1] - Q[0][1];
      const m = E4.smooth(c01((u * 2.2 - 0.3 - 1 * sn) / 0.4));
      pts.push([lerp6(qx, sp.head[0] + sp.dirx * s, m), lerp6(qy, sp.head[1] + sp.diry * s, m)]);
    }
    const runs = runsBelow(pts, yMin);
    runs.forEach((run, piece) => {
      if (fireA > 0.01)
        marks.push(
          wx(run, c.color, lerp6(c.w, sp.w * 1.1, E4.in(u)), c.p, H(seed, i, 301, piece), {
            key: piece ? `chaos.${i}.p${piece}` : `chaos.${i}`,
            z,
            alpha: fireA,
          }),
        );
    });
    if (runs.length) {
      const path2 = sp.heavyDown ? pts : pts.slice().reverse();
      const pale = sp.color === 'grey';
      const wAsh = lerp6(c.w * 0.7, pale ? 8 + 0.35 * (sp.w - 11) : sp.w, E4.in(u));
      const skip = yMin === -Infinity ? void 0 : (cy) => cy < yMin;
      marks.push(
        ...ashStreakChain(path2, sp, H(seed, i, 502), {
          key: `ash.${i}`,
          z: z + 1,
          alpha: pale ? E4.in(c01((u - 0.5) / 0.45)) : inkA,
          w: wAsh,
          skip,
        }),
      );
    }
  }
  return marks;
}
function chaosKeymap() {
  const m = {};
  for (let i = 0; i < CHAOS_N; i++) m[`chaos.${i}`] = `ash.${i}`;
  return m;
}
var SOOT_ROWS = 22;
function sootCloud(o = {}) {
  const { k = 0, coverage = 0.5, seed = 0, z = -8 } = o;
  if (coverage <= 0) return [];
  const kq = even(k);
  const edge = coverage * 1080;
  const marks = [];
  const rgL = R(seed, 410);
  const bow3 = 9 + 8 * rgL();
  let th = -0.028 - 0.03 * rgL();
  const nz3 = H(seed, 415);
  const ySweep = (s, x, r) =>
    r.yc +
    r.th * (x - 540) -
    r.bow * Math.sin(Math.PI * c01((x + 125) / 1330)) +
    11 * M.noise1(x / 310 + r.yc / 520, nz3 + 7) +
    r.amp * M.noise1(x / 240 + s * 2.7, nz3) +
    0.5 * r.amp * M.noise1(x / 97 + s * 5.1, nz3 + 1) +
    2.5 * Math.sin(kq * 0.07 + s * 1.3 + x * 5e-3);
  const sweepPts = (rg, s, r) => {
    const pts = [];
    for (let x = -125 - rg() * 25; ; x = Math.min(1210, x + 105 + rg() * 75)) {
      pts.push([x, ySweep(s, x, r)]);
      if (x >= 1195) break;
    }
    return pts;
  };
  const grow2 = E4.out(c01(coverage * 9));
  for (let c = 0; c < 2; c++) {
    const pts = sweepPts(R(seed, 430, c), 90 + c, { yc: c ? 30 : -26, th, bow: bow3, amp: 4 });
    if (c) pts.reverse();
    marks.push(
      wx(pts, 'black', c ? 84 : 96, 0.86, H(seed, c, 430), {
        key: `soot.top${c}`,
        z,
        reveal: [0, grow2],
      }),
    );
  }
  const rows = [];
  let yc = 80,
    wPrev = 76;
  for (let s = 0; s < SOOT_ROWS; s++) {
    const rg = R(seed, 400, s);
    const w = 62 + 28 * rg();
    yc += (s ? (0.56 * (wPrev + w)) / 2 : 0) + (rg() - 0.5) * 8;
    wPrev = w;
    th = Math.max(-0.14, Math.min(0.02, th + (rg() - 0.5) * 0.012));
    const reach = (R(seed, 420, s)() - 0.5) * 30;
    const need = c01((edge + reach - (yc - 46)) / 90);
    if (need <= 0) continue;
    const deep = c01((edge - yc) / 240);
    const cap = 0.5 + 0.5 * R(seed, 425, s)();
    const rev3 = E4.out(need) * lerp6(cap, 1, E4.smooth(c01(deep / 0.55)));
    const press = lerp6(0.74, 0.87, c01(deep / 0.45)) + (rg() - 0.5) * 0.03;
    const r = {
      yc,
      th,
      bow: bow3 * (0.85 + 0.3 * rg()),
      amp: 3.5 + 6 * (1 - deep),
      w,
      rev: rev3,
      dir: s % 2 ? -1 : 1,
    };
    const pts = sweepPts(rg, s, r);
    r.x0 = pts[0][0];
    r.x1 = pts[pts.length - 1][0];
    r.s = s;
    if (s % 2) pts.reverse();
    rows.push(r);
    marks.push(wx(pts, 'black', w, press, H(seed, s, 401), { key: `soot.${s}`, z, reveal: [0, rev3] }));
  }
  const rd = R(seed, 460);
  const nd = 3 + Math.floor(rd() * 3);
  const gaps = [];
  for (let i = 1; i < nd; i++) {
    let g = 60 + 160 * rd();
    if (i > 1 && Math.abs(g - gaps[i - 2]) < 30) g = Math.min(220, g + 45);
    gaps.push(g);
  }
  const span = gaps.reduce((a, b) => a + b, 0);
  const fr = [0.06, 0.3, 0.55, 0.78, 1];
  for (let i = fr.length - 1; i > 0; i--) {
    const j = Math.floor(rd() * (i + 1));
    [fr[i], fr[j]] = [fr[j], fr[i]];
  }
  const lens = fr.slice(0, nd);
  if (Math.max(...lens) < 0.7) lens[0] = 1;
  let dx = 110 + rd() * Math.max(0, 860 - span);
  for (let d = 0; d < nd; d++) {
    if (d) dx += gaps[d - 1];
    const rg = R(seed, 450, d);
    const hang = 36 + 110 * lens[d];
    const depth = 130 + 25 * rg();
    const len = hang + depth;
    const win = 140 + len * 0.7;
    const ok = c01((edge - (130 + rg() * Math.max(0, 560 - win - 130))) / win);
    const top = edge - depth;
    if (ok <= 0 || top < 30) continue;
    const lean = 0.05 + (rg() - 0.5) * 0.3,
      sway = 5 * Math.sin(kq * 0.09 + d * 1.7);
    const x1 = dx + Math.sin(lean) * len,
      y1 = top + Math.cos(lean) * len;
    const mid = [(dx + x1) / 2 + sway * 0.5 + (rg() - 0.5) * 18, top + len * 0.5];
    const ragged = d % 2 === 1 || rg() < 0.3;
    const flick2 = rg() < 0.5 ? -1 : 1;
    const pts = ragged
      ? [
          [dx, top],
          [dx + (rg() - 0.5) * 14, top + len * 0.3],
          mid,
          [x1 + (rg() - 0.5) * 18 + sway, y1 - len * 0.12],
          [x1 + 15 * flick2 + sway, y1],
        ]
      : [[dx, top], mid, [x1 + sway, y1]];
    marks.push(
      ...pull(pts, 'black', 32 + 22 * rg(), 0.86, H(seed, d, 451), {
        key: `soot.d${d}`,
        z: z - 0.2,
        reveal: [0, E4.out(ok)],
        layers: hang > 60 ? 4 : 2,
        soft: true,
      }),
    );
  }
  return marks;
}
var ASH_STREAKS = 40;
var ASH_FLECKS = 200;
var ramp2 = (k, T = 10) => (k <= 0 ? k : k < T ? (k * k) / (2 * T) : k - T / 2);
var gust = (k, seed) => 1 + 0.45 * Math.sin(k * 0.045 + seed) + 0.2 * Math.sin(k * 0.11 + 2 * seed);
function chaosEnd(seed, i, x, y) {
  const c = chaosStroke(seed, i, x, y);
  return c.pts[c.pts.length - 1];
}
function ashStreakSpec(o, i, k) {
  const { seed = 0, wind = 1 } = o;
  const [bx0, by0, bx1, by1] = o.box || [-40, -60, 1120, 1140];
  const W = bx1 - bx0,
    Hh = by1 - by0;
  const rg = R(seed, 500, i);
  let x0 = bx0 + ((i + rg() * 0.8) / ASH_STREAKS) * W;
  let y0 = by0 + rg() * Hh;
  if (o.anchor === 'chaos') {
    const [fx, fy] = o.fire || [800, 770];
    const e = chaosEnd(seed, i, fx, fy);
    x0 = e[0];
    y0 = e[1];
  }
  const vy = 5 + 3.5 * rg();
  const wf = 0.55 + 0.9 * rg();
  const swA = 5 + 8 * rg(),
    swP = 36 + 60 * rg(),
    swPh = rg() * TAU5;
  const len = 140 + 120 * rg();
  const lean = (rg() - 0.5) * 0.28;
  const heavyDown = rg() < 0.7;
  const layers = rg() < 0.4 ? 4 : 6;
  const wd = 11 + 12 * rg();
  const pale = rg() < 0.25;
  const jit = (rg() - 0.5) * 6;
  const kk = ramp2(k);
  const yy = by0 + mod(y0 - by0 + vy * kk, Hh);
  const xx =
    bx0 +
    mod(x0 - bx0 + wind * wf * kk + swA * (Math.sin((k / swP) * TAU5 + swPh) - Math.sin(swPh)), W);
  const vx = wind * wf * gust(k, seed) + swA * (TAU5 / swP) * Math.cos((k / swP) * TAU5 + swPh);
  const hd = Math.atan2(vy, vx) + lean;
  const dx = Math.cos(hd) * len,
    dy = Math.sin(hd) * len;
  const lit = o.skyY !== void 0 && o.skyY !== null && yy < o.skyY;
  return {
    head: [xx, yy],
    tail: [xx - dx, yy - dy],
    mid: [xx - dx / 2 + jit, yy - dy / 2],
    dirx: -Math.cos(hd),
    diry: -Math.sin(hd),
    len,
    w: lit ? wd * 0.72 : wd,
    color: lit || pale ? 'grey' : 'black',
    p: lit ? 0.5 : pale ? 0.4 : 0.62,
    layers,
    heavyDown,
  };
}
function flake(x, y, r, ang, turn, seed, o = {}) {
  const rg = R(seed, 1401);
  const n = 5 + Math.floor(rg() * 2);
  const ca = Math.cos(ang),
    sa = Math.sin(ang);
  const pts = [];
  const T = (lx, ly) => [x + lx * ca - ly * sa * turn, y + lx * sa + ly * ca * turn];
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.3 * (rg() - 0.5)) / n) * TAU5;
    const rr = r * (0.5 + 0.7 * rg());
    const lx = Math.cos(a) * rr * 1.15,
      ly = Math.sin(a) * rr * 0.85;
    pts.push(T(lx, ly), T(lx + 1.2, ly + 1));
  }
  const alpha = o.alpha ?? 1;
  const out = [];
  if (!o.lit) {
    const loop2 = M.loop(pts, {
      w: 2.3,
      p: 0.5,
      color: o.ink ?? 'light',
      seed: H(seed, 1402),
      boil: 0.5,
      alpha,
    });
    if (o.key) loop2.key = o.key;
    out.push(loop2);
    if (r > 8)
      out.push(
        bp3([T(-r * 0.35, -r * 0.1), T(r * 0.1, r * 0.05), T(r * 0.4, -r * 0.05)], {
          w: 2,
          p: 0.4,
          color: 'light',
          seed: H(seed, 1404),
          boil: 0.4,
          alpha,
        }),
      );
  }
  const ox = (rg() - 0.5) * r * 0.4 + 0.12 * r,
    oy = (rg() - 0.5) * r * 0.3 + 0.1 * r;
  const tn = 0.45 + 0.55 * turn;
  const col = o.lit ? ASH_CHALK[Math.floor(rg() * ASH_CHALK.length)] : (o.dab ?? 'grey');
  const dab1 = o.lit
    ? dabOval(x, y, Math.max(11, r * 1.45), Math.max(7.5, r * 0.85) * tn, ang, col, H(seed, 1403), {
        p: 0.92,
        tear: 0.35,
        z: -8,
        alpha,
      })
    : dabOval(
        x + ox,
        y + oy,
        Math.max(9, r * 1.05),
        Math.max(6, r * 0.62) * tn,
        ang,
        col,
        H(seed, 1403),
        { p: 0.8, tear: 0.35, z: -8, alpha },
      );
  if (o.key && o.lit) dab1.key = o.key;
  out.push(dab1);
  return out;
}
var ASH_CHALK = ['#F3EEE0', '#E9E3D2', '#D8D2C3', '#F5F0E3'];
var ASH_STREAK_PALE = '#CFC9BB';
function ashStreakChain(path2, spec, seed, o = {}) {
  const pale = spec.color === 'grey';
  const w = o.w ?? (pale ? 8 + 0.35 * (spec.w - 11) : spec.w);
  const skip =
    o.skip || (o.floorY !== null && o.floorY !== void 0 ? (cy) => cy > o.floorY - 4 : void 0);
  return dabChain(path2, pale ? ASH_STREAK_PALE : spec.color, w, pale ? 0.95 : 0.86, seed, {
    key: o.key,
    z: o.z,
    alpha: o.alpha,
    n: o.n,
    skip,
  });
}
function ashFall(o = {}) {
  const { k = 0, density = 0.5, streaks = 0, wind = 1, seed = 0, floorY = null, pile = 0, z = -8 } = o;
  const box = o.box || [-40, -60, 1120, 1140];
  const [bx0, by0, bx1, by1] = box;
  const W = bx1 - bx0,
    Hh = by1 - by0;
  const marks = [];
  const nStreak = Math.round(c01(streaks) * ASH_STREAKS);
  const nFleck = c01(density) * ASH_FLECKS;
  const so = { seed, wind, box, anchor: o.anchor, fire: o.fire, skyY: o.skyY };
  for (let i = 0; i < ASH_STREAKS; i++) {
    if (i >= nStreak) break;
    const s = ashStreakSpec(so, i, k);
    if (floorY !== null && s.tail[1] > floorY - 2) continue;
    const path2 = s.heavyDown ? [s.head, s.mid, s.tail] : [s.tail, s.mid, s.head];
    marks.push(...ashStreakChain(path2, s, H(seed, i, 502), { key: `ash.${i}`, z, floorY }));
  }
  for (let i = ASH_STREAKS; i < ASH_STREAKS + ASH_FLECKS; i++) {
    const j = i - ASH_STREAKS;
    const rv = c01((nFleck - j) / 5);
    if (rv <= 0) continue;
    const rg = R(seed, 500, i);
    const x0 = bx0 + rg() * W,
      y0 = by0 + rg() * Hh;
    const sz = rg(),
      wf = 0.55 + 0.9 * rg();
    const vy = 1.4 + 2.6 * (0.3 * sz + 0.7 * rg());
    const swA = 8 + 22 * rg(),
      swP = 36 + 60 * rg(),
      swPh = rg() * TAU5;
    const kind = rg(),
      ph2 = rg() * TAU5,
      lean = (rg() - 0.5) * 0.28,
      pick = rg(),
      sz2 = rg();
    const kk = ramp2(k);
    const yy = by0 + mod(y0 - by0 + vy * kk, Hh);
    const xx =
      bx0 +
      mod(x0 - bx0 + wind * wf * kk + swA * (Math.sin((k / swP) * TAU5 + swPh) - Math.sin(swPh)), W);
    if (floorY !== null && yy > floorY - 3) continue;
    const lit = o.skyY !== void 0 && o.skyY !== null && yy < o.skyY;
    const vx = wind * wf * gust(k, seed) + swA * (TAU5 / swP) * Math.cos((k / swP) * TAU5 + swPh);
    const hd = Math.atan2(vy, vx) + lean + 0.25 * Math.sin(k * 0.06 + ph2);
    const ext = { key: `ash.${i}`, z };
    if (rv < 1) ext.reveal = [0, rv];
    if (kind < 0.66) {
      const cls = sz < 0.3 ? 0 : sz < 0.75 ? 1 : 2;
      const A0 = [8, 14, 23][cls] * (0.9 + 0.2 * sz2),
        B0 = [6.2, 7.5, 8.5][cls] * (0.9 + 0.2 * sz2);
      const turn = (1 - (0.55 + 0.45 * Math.abs(Math.cos(k * 0.08 + ph2)))) / 0.45;
      const asp = 1 + (cls ? 0.6 : 0.2) * turn;
      const col = lit ? ASH_CHALK[Math.floor(pick * ASH_CHALK.length)] : pick < 0.6 ? 'grey' : 'black';
      marks.push(
        dabOval(xx, yy, A0 * Math.sqrt(asp), B0 / Math.sqrt(asp), hd, col, H(seed, i, 503), {
          ...ext,
          p: lit ? 0.92 : 0.82,
          tear: cls === 2 ? 0.55 : 0.4,
        }),
      );
    } else if (o.skyY !== void 0 && o.skyY !== null) {
      const len = 9 + 5 * sz2;
      const col = lit ? ASH_CHALK[Math.floor(pick * ASH_CHALK.length)] : pick < 0.5 ? 'grey' : 'black';
      marks.push(
        dabOval(xx, yy, len * 1.1, 5.2, hd, col, H(seed, i, 501), {
          ...ext,
          p: lit ? 0.9 : 0.82,
          tear: 0.6,
        }),
      );
    } else {
      const len = 9 + 16 * sz2,
        bd = (sz2 - 0.5) * 4;
      const ca = Math.cos(hd),
        sa = Math.sin(hd);
      marks.push(
        bp3(
          [
            [xx, yy],
            [xx - ca * len * 0.5 - sa * bd, yy - sa * len * 0.5 + ca * bd],
            [xx - ca * len, yy - sa * len],
          ],
          {
            w: 2.5,
            p: 0.5,
            color: 'light',
            seed: H(seed, i, 501),
            boil: 0.5,
            key: ext.key,
            ...(ext.reveal ? { reveal: ext.reveal } : {}),
          },
        ),
      );
    }
  }
  if (floorY !== null && pile > 0) marks.push(...ashPile({ floorY, pile, seed, box, z, wind }));
  return marks;
}
function ashPile(o = {}) {
  const { floorY = 780, pile = 0.5, seed = 0, z = -8, wind = 1 } = o;
  const [bx0, , bx1] = o.box || [-40, -60, 1120, 1140];
  const W = bx1 - bx0;
  const p01 = c01(pile);
  const marks = [];
  if (p01 <= 0.01) return marks;
  const nC = 5;
  const rgc = R(seed, 610);
  const cl8 = [];
  for (let c = 0; c < nC; c++)
    cl8.push({
      cx: bx0 + ((c + 0.5 + (rgc() - 0.5) * 0.9) / nC) * W,
      wd: 55 + rgc() * 105,
      ht: 26 + rgc() * 56 * (c % 2 ? 0.55 : 1),
    });
  const hAt = (c, x) => c.ht * Math.pow(p01, 0.8) * Math.exp(-Math.pow((x - c.cx) / c.wd, 2));
  const crest = (x) => cl8.reduce((m, c) => Math.max(m, hAt(c, x)), 0);
  const clampU = (u) => Math.max(0, Math.min(1, u));
  cl8.forEach((c, ci) => {
    if (crest(c.cx) < 4) return;
    const pts = [];
    for (let q = 0; q <= 8; q++) {
      const x = c.cx + (q / 8 - 0.5) * c.wd * 2.4;
      pts.push([x, floorY - crest(x) * 0.95]);
    }
    marks.push(
      bp3(pts, {
        w: 2.4,
        p: 0.42,
        color: 'light',
        seed: H(seed, ci, 611),
        key: `ash.pile.c${ci}`,
        boil: 0.5,
      }),
    );
    for (let g = 0; g < 2; g++) {
      const q0 = g ? 0.15 : 0.05,
        q1 = g ? 0.85 : 0.95;
      const nD = Math.max(3, Math.round((c.wd * 2.4 * (q1 - q0)) / (g ? 30 : 26)));
      for (let q = 0; q < nD; q++) {
        const rq = R(seed, ci, g, 613 + q);
        const u = lerp6(q0, q1, (q + 0.5 + (rq() - 0.5) * 0.5) / nD);
        const xq = c.cx + (u - 0.5) * c.wd * 2.4,
          yq = floorY - crest(xq) * (0.5 - 0.25 * g) - 2 - 3 * g;
        const slope = Math.atan2(
          floorY - crest(xq + 6) * (0.5 - 0.25 * g) - (floorY - crest(xq - 6) * (0.5 - 0.25 * g)),
          12,
        );
        const hgt = 0.6 + 0.4 * Math.sin(Math.PI * clampU(u));
        const d = dabOval(
          xq,
          yq,
          (17 - 3 * g) * (0.75 + 0.5 * rq()) * hgt + 6,
          (6.5 + 1.5 * (1 - g)) * (0.8 + 0.4 * rq()),
          slope + (rq() - 0.5) * 0.25 + (wind < 0 ? Math.PI : 0),
          'grey',
          H(seed, ci, g, 612, q),
          { p: 0.68 - 0.06 * g, tear: 0.3, z },
        );
        if (q === 0) d.key = `ash.pile.g${ci}.${g}`;
        else d.key = `ash.pile.g${ci}.${g}.l${q}`;
        marks.push(d);
      }
    }
  });
  const n = Math.round(60 * p01);
  for (let j = 0; j < n; j++) {
    const rg = R(seed, 600, j);
    const c = cl8[Math.floor(rg() * nC)];
    const x = c.cx + rg.gauss() * c.wd * 0.55;
    const h = crest(x) * (0.55 + 0.6 * rg()) + 2 + 3 * rg();
    const lean = (2 + 6 * rg()) * Math.sign(wind || 1);
    marks.push(
      bp3(
        [
          [x, floorY + 1],
          [x + lean * 0.5, floorY - h * 0.5],
          [x + lean, floorY - h],
        ],
        { w: 2.4, p: 0.5, seed: H(seed, j, 601), key: `ash.pile.${j}`, boil: 0.5 },
      ),
    );
  }
  return marks;
}
function ashFleck(o = {}) {
  const { x = 0, y = 0, k = 0, seed = 0, floorY = null, wind = 0.8, size = 1 } = o;
  if (k < 0) return [];
  const rg = R(seed, 700);
  const vy = 1.5 + 1.6 * rg(),
    swA = 6 + 12 * rg(),
    swP = 30 + 30 * rg(),
    ph = rg() * TAU5,
    spin = (rg() - 0.5) * 0.2,
    ph2 = rg() * TAU5;
  const px = x + wind * k + swA * Math.sin((k / swP) * TAU5 + ph) - swA * Math.sin(ph);
  let py = y + vy * k;
  let rest = false;
  if (floorY !== null && py >= floorY) {
    py = floorY - 2;
    rest = true;
  }
  const r = (11 + 5 * rg()) * size;
  const ang = rest ? 0.12 : ph2 + spin * k;
  const turn = rest ? 0.4 : 0.3 + 0.7 * Math.abs(Math.cos(k * 0.09 + ph2));
  return flake(px, py, r, ang, turn, H(seed, 701), {
    dab: rg() < 0.5 ? 'grey' : 'black',
    lit: !!o.lit,
  });
}
function embers(o = {}) {
  const { k = 0, density = 0.5, seed = 0 } = o;
  const box = o.box || [-40, 300, 1120, 1140];
  const [bx0, by0, bx1, by1] = box;
  const W = bx1 - bx0,
    Hh = by1 - by0;
  const n = Math.round(90 * c01(density));
  const marks = [];
  for (let i = 0; i < n; i++) {
    const rg = R(seed, 800, i);
    const x0 = bx0 + rg() * W,
      y0 = rg() * Hh;
    const vy = 1.4 + 2.6 * rg(),
      swA = 8 + 22 * rg(),
      swP = 34 + 50 * rg(),
      ph = rg() * TAU5;
    const prog = mod(y0 + vy * k, Hh) / Hh;
    const yy = by1 - prog * Hh;
    const xx = bx0 + mod(x0 - bx0 + 0.5 * k + swA * Math.sin((k / swP) * TAU5 + ph), W);
    const cool = E4.in(c01((prog - 0.6) / 0.4));
    if (cool >= 0.98) continue;
    if (mod(k + i * 3, 19) < 2 && i % 3 === 0) continue;
    const col = ['scarlet', 'tangerine', 'marigold'][(i + (rg() < 0.4 ? 1 : 0)) % 3];
    const big = i % 7 === 0;
    const tl = ((big ? 52 : 32) + 22 * rg()) * (1 - 0.6 * cool);
    const slant = 0.55 + 0.35 * Math.sin((k / swP) * TAU5 + ph);
    const dxT = -Math.sin(slant) * tl,
      dyT = Math.cos(slant) * tl;
    const rh = (big ? 10 : 7.5) * (1 - 0.25 * prog) * (1 - 0.4 * cool);
    const away = c01((0.99 - cool) / 0.12);
    const sd = H(seed, i, 801);
    const head = dabOval(
      xx,
      yy,
      Math.max(rh, 6.5),
      Math.max(rh, 6.5) * 0.9,
      Math.atan2(-dyT, -dxT),
      col,
      sd,
      { p: 0.95, tear: 0, z: -6.5, key: `ember.${i}`, turns: 1.3, a0: 0 },
    );
    if (away < 1) head.reveal = [0, away];
    marks.push(head);
    if (tl > 12 && away > 0.35) {
      const bend = (rg() - 0.5) * tl * 0.22;
      const tw = (big ? 14 : 11) * (1 - 0.2 * prog);
      marks.push(
        wxl(
          [
            [xx, yy],
            [xx + dxT * 0.5 - (dyT / tl) * bend, yy + dyT * 0.5 + (dxT / tl) * bend],
            [xx + dxT, yy + dyT],
          ],
          col,
          tw,
          0.9,
          H(sd, 2),
          { z: -7, key: `ember.${i}.l1` },
        ),
      );
    }
  }
  return marks;
}
function comet(o = {}) {
  const { progress = 0, k = 0, seed = 0 } = o;
  const p = c01(progress);
  const g = cometGeom(o.start || [90, 60], o.target || [800, 770]);
  const { L, ux, uy, nx, ny, at: at5 } = g;
  const [hx, hy] = at5(p);
  const kq = even(k);
  const marks = [];
  if (p > 4e-3) {
    const nPts = Math.max(2, Math.ceil(p * 6) + 1);
    const trail2 = [];
    for (let i = 0; i < nPts; i++) trail2.push(at5((p * i) / (nPts - 1)));
    marks.push(bp3(trail2, { w: 3.8, p: 0.75, seed: H(seed, 901), key: 'streak', hand: 0.8 }));
    marks.push(...cometTail(g, p, seed, 'streak.w0', 'streak.w1'));
    const back0 = Math.atan2(uy, ux);
    for (let q = 0; q < 3; q++) {
      const sd = q === 1 ? 1 : -1;
      const flick2 = Math.sin(kq * 0.55 + q * 2.1);
      const len = (80 + 130 * p) * [1, 0.78, 0.6][q] * (1 + 0.1 * flick2);
      const a = back0 + sd * (0.3 + 0.12 * q) + 0.05 * flick2;
      const bend = sd * 0.16 * len;
      const mx = hx + Math.cos(a) * len * 0.5 - Math.sin(a) * bend,
        my = hy + Math.sin(a) * len * 0.5 + Math.cos(a) * bend;
      marks.push(
        ...pull(
          [
            [hx, hy],
            [mx, my],
            [hx + Math.cos(a) * len, hy + Math.sin(a) * len + bend * 0.4],
          ],
          ['scarlet', 'tangerine', 'marigold'][q],
          24 + 22 * p,
          0.85,
          H(seed, q, 909),
          { key: `streak.f${q}`, z: -5 },
        ),
      );
    }
  }
  const rH = lerp6(14, 68, Math.pow(p, 1.1));
  marks.push(blob3(hx, hy, rH, 'scarlet', H(seed, 904), { key: 'comet.head', p: 0.95, z: -4 }));
  marks.push(
    blob3(hx + ux * rH * 0.16, hy + uy * rH * 0.16, rH * 0.64, 'tangerine', H(seed, 910), {
      key: 'comet.core',
      p: 0.9,
      z: -3,
    }),
  );
  marks.push(
    blob3(hx - ux * rH * 0.1, hy - uy * rH * 0.1, rH * 0.32, 'marigold', H(seed, 911), {
      key: 'comet.hot',
      p: 0.85,
      z: -2,
    }),
  );
  const ringR = rH + lerp6(18, 48, p);
  const ringAt = (R03, a0, turns, n, amp, ns, grow2) => {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        a = a0 + t * turns * TAU5;
      const r =
        R03 * (1 + amp * M.noise1(a * 1.25 + 0.03 * kq, ns) + grow2 * Math.max(0, (t - 0.8) / 0.2));
      pts.push([hx + Math.cos(a) * r, hy + Math.sin(a) * r * 0.95]);
    }
    return pts;
  };
  marks.push(
    bp3(ringAt(ringR, -2.2 + seed, 1.07, 32, 0.06, H(seed, 5), 0.05), {
      w: 3.4,
      p: 0.75,
      seed: H(seed, 905),
      key: 'comet.ring.0',
      hand: 0.8,
    }),
  );
  marks.push(
    bp3(ringAt(ringR + 14, 0.9 + seed, 0.4, 14, 0.05, H(seed, 6), 0), {
      w: 2.4,
      p: 0.4,
      color: 'light',
      seed: H(seed, 906),
      key: 'comet.ring.1',
    }),
  );
  const rg = R(seed, 907);
  for (let i = 0; i < 6; i++) {
    const back = 30 + rg() * 110 * (0.4 + p);
    const side = (rg() - 0.5) * (40 + 80 * p);
    const px = hx + ux * back + nx * side,
      py = hy + uy * back + ny * side;
    if (mod(kq / 2 + i, 3) === 0) continue;
    marks.push(
      bp3(
        [
          [px, py],
          [px + ux * 11 + nx * 2, py + uy * 11 + ny * 2],
        ],
        { w: 2.8, p: 0.6, seed: H(seed, i, 908), key: `comet.spark.${i}` },
      ),
    );
  }
  return marks;
}
function speedLines(o = {}) {
  const { k = 0, seed = 0, dir = 1, n = 6, len = 190, spread = 100, w: wm = 1 } = o;
  const kq = even(k);
  const marks = [];
  for (let i = 0; i < n; i++) {
    const rg = R(seed, 1e3, i);
    const yoff = (rg.gauss() * 0.34 + ((i + 0.5) / n - 0.5) * 0.5) * spread;
    const per = 4 + Math.floor(rg() * 5);
    const t = mod(kq + Math.floor(rg() * per), per) / per;
    const L = len * (0.4 + 0.9 * rg());
    const start = -40 - 30 * rg() - t * 90;
    const a = start,
      b = start - L * (0.45 + 0.55 * E4.out(t));
    const ax = dir > 0 ? a : -a,
      bxx = dir > 0 ? b : -b;
    const bowY = (rg() < 0.5 ? -1 : 1) * (4 + 4 * rg()),
      drift = (rg() - 0.5) * 8;
    const pts = [
      [ax, yoff],
      [ax + (bxx - ax) * 0.35, yoff + bowY * 0.7],
      [ax + (bxx - ax) * 0.7, yoff + bowY + drift * 0.5],
      [bxx, yoff + drift],
    ];
    marks.push(
      bp3(pts, {
        w: 3.2 * wm,
        p: 0.6 + 0.2 * rg(),
        color: rg() < 0.35 ? 'light' : 'blue',
        seed: H(seed, i, 1001),
        alpha: 1 - E4.in(c01((t - 0.55) / 0.45)),
        boil: 0.6,
        reveal: [0, 0.72],
      }),
    );
    marks.push(
      bp3(pts, {
        w: 2.4 * wm,
        p: 0.35,
        color: 'light',
        seed: H(seed, i, 1002),
        alpha: 1 - E4.in(c01((t - 0.55) / 0.45)),
        boil: 0.6,
        reveal: [0.55, 1],
      }),
    );
  }
  return place3(marks, o);
}
function shardShape(rg, size) {
  const span = 0.9 + rg() * 0.8;
  const R03 = size * (0.9 + 0.3 * rg());
  const P = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r];
  const out = [];
  const nOuter = 4;
  for (let i = 0; i <= nOuter; i++) {
    const a = -span / 2 + (span * i) / nOuter;
    const q = P(a, R03);
    out.push(q);
    if (i === 0 || i === nOuter) out.push([q[0] + (i ? -1.4 : 1.4), q[1] + 1.4]);
  }
  const nIn = 3 + Math.floor(rg() * 3);
  for (let j = 0; j < nIn; j++) {
    const a = span / 2 - (span * (j + 0.5)) / nIn;
    const r = R03 * (j % 2 ? 0.34 + 0.12 * rg() : 0.62 + 0.14 * rg());
    const q = P(a, r);
    out.push(q, [q[0] + 1.2, q[1] + 1.2]);
  }
  const cx = out.reduce((s, p) => s + p[0], 0) / out.length,
    cy = out.reduce((s, p) => s + p[1], 0) / out.length;
  return out.map(([x, y]) => [x - cx, y - cy]);
}
function shellShards(o = {}) {
  const { k = 0, seed = 0, n = 7, power = 1 } = o;
  if (k < 0) return [];
  const groundY = (o.groundY ?? (o.y ?? 0) + 150) - (o.y ?? 0);
  const crack = o.crack ?? -0.3;
  const marks = [];
  for (let i = 0; i < n; i++) {
    const rg = R(seed, 1100, i);
    let vx = (rg() - 0.5) * 2 * (3 + 5 * rg()) * power;
    let vy = -(8 + 9 * rg()) * power;
    let ang = rg() * TAU5,
      om = (rg() < 0.5 ? -1 : 1) * (0.14 + 0.34 * rg());
    const size = 24 + 22 * rg();
    const shape = shardShape(rg, size);
    const speck = rg() < 0.55;
    const grav = 1.05,
      restC = 0.34 + 0.15 * rg();
    const off = (rg() - 0.5) * 2 * 62;
    const d = i === 0 ? 0 : Math.floor(rg() * 3);
    const kk = k - d;
    if (kk < 0) continue;
    let px = Math.cos(crack) * off,
      py = Math.sin(crack) * off * 0.7;
    vx += off * 0.035 * power;
    const sc = 0.3 + 0.7 * E4.out(c01(kk / 3));
    let bounces = 0,
      rest = false;
    for (let f = 0; f < kk; f++) {
      if (rest) break;
      vy += grav;
      px += vx;
      py += vy;
      ang += om;
      if (py >= groundY - 2) {
        py = groundY - 2;
        if (Math.abs(vy) < 3.2 || bounces >= 3) {
          rest = true;
          vx = 0;
          vy = 0;
          om = 0;
        } else {
          vy = -vy * restC;
          vx *= 0.6;
          om *= 0.5;
          bounces++;
        }
      }
    }
    if (rest) ang = (ang % Math.PI) * 0.35;
    const c = Math.cos(ang),
      s = Math.sin(ang);
    const T = ([qx, qy]) => [px + (qx * c - qy * s) * sc, py + (qx * s + qy * c) * sc];
    const P = shape.map(T);
    marks.push(
      M.line([...P, P[0], P[1]], {
        w: 3.1,
        p: 0.66,
        seed: H(seed, i, 1101),
        key: `shard.${i}`,
        boil: 0.5,
      }),
    );
    const a0 = shape[2],
      a1 = shape[4];
    marks.push(
      M.line(
        [
          T([a0[0], a0[1] + 6]),
          T([(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2 + 6]),
          T([a1[0], a1[1] + 6]),
        ],
        { w: 2.3, p: 0.45, color: 'light', seed: H(seed, i, 1103), key: `shard.t${i}`, boil: 0.5 },
      ),
    );
    if (speck) marks.push(M.dot(px + 2, py - 1, 1.8, { seed: H(seed, i, 1102), key: `shard.s${i}` }));
  }
  return place3(marks, { x: o.x ?? 0, y: o.y ?? 0, s: o.s ?? 1, flip: o.flip });
}
function leafOutline(len, wid) {
  const a = [-len / 2, 0],
    b = [len / 2, 0];
  return [
    a,
    [a[0] + 1.3, a[1] - 1.3],
    [-len * 0.22, -wid * 0.55],
    [len * 0.12, -wid * 0.5],
    [b[0] - 1.3, b[1] - 1.3],
    b,
    [b[0] - 1.3, b[1] + 1.3],
    [len * 0.1, wid * 0.5],
    [-len * 0.2, wid * 0.55],
    [a[0] + 1.3, a[1] + 1.3],
    a,
  ];
}
function leafBits(o = {}) {
  const { k = 0, seed = 0, kind = 'leaf', n = 8, mode = 'burst', power = 1 } = o;
  if (k < 0) return [];
  const groundY = o.groundY === void 0 || o.groundY === null ? null : o.groundY - (o.y ?? 0);
  const marks = [];
  for (let i = 0; i < n; i++) {
    const rg = R(seed, 1200, i);
    let vx, vy;
    if (mode === 'fall') {
      vx = (rg() - 0.5) * 1.4;
      vy = 0.4 * rg();
    } else {
      const a = -Math.PI * (0.08 + 0.84 * rg());
      const sp = (8 + 11 * rg()) * power;
      vx = Math.cos(a) * sp * 1.25;
      vy = Math.sin(a) * sp;
    }
    const size = kind === 'feather' ? 40 + 22 * rg() : 34 + 22 * rg();
    const flapP = 14 + 12 * rg(),
      fph = rg() * TAU5;
    const spin = (rg() - 0.5) * 0.3;
    let px = 0,
      py = 0,
      ang = rg() * TAU5;
    const gr = mode === 'fall' ? 0.11 : 0.2,
      drag = mode === 'fall' ? 0.96 : 0.925;
    let rest = false;
    for (let f = 0; f < k; f++) {
      if (rest) break;
      vx *= drag;
      vy = vy * drag + gr;
      vx += 0.35 * Math.sin((f / flapP) * TAU5 + fph);
      px += vx;
      py += vy;
      ang += spin + 0.06 * Math.sin((f / flapP) * TAU5 + fph);
      if (groundY !== null && py >= groundY - 2) {
        py = groundY - 2;
        rest = true;
      }
    }
    const turn = rest ? 0.25 : Math.cos((k / flapP) * TAU5 + fph);
    const c = Math.cos(ang),
      s = Math.sin(ang);
    const T = (q) => [px + q[0] * c - q[1] * s, py + q[0] * s + q[1] * c];
    const wid = size * (0.2 + 0.24 * Math.abs(turn));
    if (kind === 'feather') {
      const tw = 0.3 + 0.7 * Math.abs(turn);
      const hw = size * 0.2 * tw;
      const Px = (u, v) => T([u * size, v * hw]);
      const up = [
        [-0.5, 0],
        [-0.36, -0.5],
        [-0.1, -0.95],
        [0.2, -0.85],
        [0.5, 0],
      ];
      const dn = [
        [0.3, 0.62],
        [0.16, 0.86],
        [0.09, 0.56],
        [-0.05, 0.94],
        [-0.34, 0.55],
        [-0.5, 0],
      ];
      const outline = [...up.map(([u, v]) => Px(u, v)), Px(0.5, 4e-3), ...dn.map(([u, v]) => Px(u, v))];
      marks.push(
        bp3(outline, { w: 2.8, p: 0.62, seed: H(seed, i, 1201), key: `leaf.${i}`, boil: 0.5 }),
      );
      marks.push(
        bp3(
          [
            T([-size * 0.64, size * 0.04]),
            T([-size * 0.5, 0]),
            T([0, -size * 0.02]),
            T([size * 0.46, 0]),
          ],
          { w: 2.4, p: 0.55, seed: H(seed, i, 1202), key: `leaf.s${i}`, boil: 0.5 },
        ),
      );
      for (let q = 0; q < 8; q++) {
        const sd = q % 2 ? 1 : -1,
          u0 = -0.26 + Math.floor(q / 2) * 0.17;
        marks.push(
          bp3(
            [
              Px(u0, 0),
              Px(u0 + 0.13, sd * (0.5 + 0.28 * Math.sin((Math.PI * (Math.floor(q / 2) + 0.8)) / 4.4))),
            ],
            { w: 2.1, p: 0.5, seed: H(seed, i, 1203, q), key: `leaf.b${i}.${q}`, boil: 0.5 },
          ),
        );
      }
      marks.push(
        ...pull(
          [Px(0.36, 0.55), Px(0, 0.6), Px(-0.36, 0.4)],
          ['rose', 'marigold', 'tangerine'][i % 3],
          17,
          0.62,
          H(seed, i, 1204),
          { layers: 2 },
        ),
      );
    } else if (kind === 'scrap') {
      const shp = shardShape(R(seed, 1210, i), size * 0.5).map(T);
      marks.push(
        M.line([...shp, shp[0]], {
          w: 2.8,
          p: 0.55,
          seed: H(seed, i, 1211),
          key: `leaf.${i}`,
          boil: 0.5,
        }),
      );
    } else {
      marks.push(
        M.line(leafOutline(size, wid * 1.6).map(T), {
          w: 2.9,
          p: 0.64,
          seed: H(seed, i, 1202),
          key: `leaf.${i}`,
          boil: 0.5,
        }),
      );
      marks.push(
        bp3([T([-size * 0.5, 0]), T([0, wid * 0.05 * turn]), T([size * 0.38, 0])], {
          w: 2.3,
          p: 0.5,
          seed: H(seed, i, 1203),
          key: `leaf.r${i}`,
          boil: 0.5,
        }),
      );
      marks.push(
        ...pull(
          [T([size * 0.32, 1.5]), T([0, wid * 0.2]), T([-size * 0.3, -1])],
          i % 3 === 2 ? 'deep' : 'leaf',
          16 + 8 * Math.abs(turn),
          0.78,
          H(seed, i, 1204),
          { layers: 2 },
        ),
      );
    }
  }
  return place3(marks, { x: o.x ?? 0, y: o.y ?? 0, s: o.s ?? 1, flip: o.flip });
}
function sneezePuff(o = {}) {
  const { k = 0, seed = 0, dir = 1, ash = false, n = 12, size = 1 } = o;
  if (k < 0 || k >= 14) return [];
  const rg = R(seed, 1300);
  const marks = [];
  const lam = 0.24;
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) / n - 0.5) * 1.15 + (rg() - 0.5) * 0.16 - 0.1;
    const sp = (9 + 13 * rg()) * size;
    const d = Math.floor(rg() * 2);
    const kk = k - d;
    if (kk < 0) continue;
    const r = 30 * size + sp * ((1 - Math.exp(-lam * (kk + 1))) / lam) * 0.9;
    const px = Math.cos(a) * r,
      py = Math.sin(a) * r + 0.22 * kk * kk * 0.25;
    const L = (10 + 12 * rg()) * (1 - 0.45 * c01(kk / 12));
    const alpha = 1 - E4.in(c01((kk - 7) / 6));
    const ca = Math.cos(a),
      sa = Math.sin(a);
    if (ash) {
      if (i % 4 === 0)
        marks.push(
          bp3(
            [
              [px, py],
              [px - ca * L * 0.8, py - sa * L * 0.8],
            ],
            { w: 2.6, p: 0.5, seed: H(seed, i, 1301), alpha },
          ),
        );
      else
        marks.push(
          ...flake(
            px,
            py,
            (5.5 + 4 * rg()) * size,
            a + kk * 0.3 * (i % 2 ? 1 : -1),
            0.35 + 0.65 * Math.abs(Math.cos(kk * 0.55 + i)),
            H(seed, i, 1302),
            { alpha, dab: i % 2 ? 'grey' : 'black' },
          ),
        );
    } else if (i % 2) marks.push(M.dot(px, py, 1.9 + rg() * 1.4, { seed: H(seed, i, 1303), alpha }));
    else
      marks.push(
        bp3(
          [
            [px, py],
            [px - ca * L, py - sa * L],
          ],
          { w: 2.7, p: 0.55, seed: H(seed, i, 1304), alpha },
        ),
      );
  }
  for (let i = 0; i < 3; i++) {
    if (k - i < 0) continue;
    const t = c01((k - i) / 6);
    const rr = (6 + 9 * i) * size * (0.3 + 0.7 * E4.out(t));
    marks.push(
      M.arc(0, 0, rr + 6 * size, -0.6, 0.6, {
        w: 2.8,
        p: 0.55,
        color: i ? 'light' : 'blue',
        seed: H(seed, i, 1305),
        reveal: [c01((k - 6 - i) / 5), E4.out(c01((k + 1) / 3))],
        alpha: 1 - E4.in(c01((k - 8) / 5)),
      }),
    );
  }
  return place3(marks, { x: o.x ?? 0, y: o.y ?? 0, s: o.s ?? 1, flip: dir < 0 ? !o.flip : !!o.flip });
}
var act = (len, fn) => Object.assign(fn, { len });
var actions4 = {
  dustPuff: act(14, (k, o = {}) => ({ ...o, k })),
  dustRing: act(10, (k, o = {}) => ({ ...o, k })),
  soundArcs: act(20, (k, o = {}) => ({ ...o, k })),
  sparkle: act(12, (k, o = {}) => ({ ...o, k })),
  impactFlash: act(18, (k, o = {}) => ({ ...o, k })),
  shockRing: act(30, (k, o = {}) => ({ ...o, k })),
  sneezePuff: act(14, (k, o = {}) => ({ ...o, k })),
  shellShards: act(70, (k, o = {}) => ({ ...o, k })),
  leafBits: act(90, (k, o = {}) => ({ ...o, k })),
  speedLines: act(8, (k, o = {}) => ({ ...o, k })),
  // coverage-driven: k = frames since start, `dur` frames to full coverage
  fireScribble: act(70, (k, o = {}) => ({ ...o, k, coverage: E4.inOut(c01(k / (o.dur ?? 40))) })),
  // fireToAsh is a function of u, not a pose: fx.fireToAsh(actions.fireToAsh(k).u, { seed, k: kFire, dur: actions.fireToAsh.len })
  fireToAsh: act(36, (k, o = {}) => ({ ...o, k, u: c01(k / (o.dur ?? 36)) })),
  // cometToImpact likewise: fx.cometToImpact(actions.cometToImpact(k).u, { seed })
  cometToImpact: act(12, (k, o = {}) => ({ ...o, k, u: c01(k / (o.dur ?? 12)) })),
  sootCloud: act(60, (k, o = {}) => ({
    ...o,
    k,
    coverage: (o.peak ?? 0.62) * E4.inOut(c01(k / (o.dur ?? 40))),
  })),
  ashFall: act(120, (k, o = {}) => ({ ...o, k })),
  comet: act(60, (k, o = {}) => ({ ...o, k, progress: E4.in(c01(k / (o.dur ?? 60))) })),
};

// still-here/creatures/hadrosaur.js
init_engine();

// still-here/creatures/triceratops.js
init_engine();
var E5 = M.ease;
var TAU6 = Math.PI * 2;
var clamp4 = (x, a, b) => (x < a ? a : x > b ? b : x);
var lerp7 = (a, b, t) => a + (b - a) * t;
var rotP = (p, c, a) => {
  const ca = Math.cos(a),
    sa = Math.sin(a),
    dx = p[0] - c[0],
    dy = p[1] - c[1];
  return [c[0] + dx * ca - dy * sa, c[1] + dx * sa + dy * ca];
};
var addv = (a, b) => [a[0] + b[0], a[1] + b[1]];
var subv = (a, b) => [a[0] - b[0], a[1] - b[1]];
var mulv = (a, k) => [a[0] * k, a[1] * k];
var lenv = (a) => Math.hypot(a[0], a[1]);
var lerpv = (a, b, t) => [lerp7(a[0], b[0], t), lerp7(a[1], b[1], t)];
var unit = (a) => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
var smoothPts = (pts, n, closed = false) => M.path.smooth(pts, n, closed);
var WAXHEX = M.palette.WAX;
var hex2 = (h) => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];
function mixHex(a, b, t) {
  const A = hex2(a),
    B = hex2(b);
  const c = (i) =>
    Math.round(lerp7(A[i], B[i], t))
      .toString(16)
      .padStart(2, '0');
  return `#${c(0)}${c(1)}${c(2)}`;
}
var GREYS = { light: '#B9B4AA', mid: '#8F8B84' };
function makeCol(P) {
  const t = clamp4(Math.max(P.mono, P.ash * 0.9), 0, 1);
  return (name) => {
    if (t <= 1e-3) return name;
    const base = name[0] === '#' ? name : WAXHEX[name] || WAXHEX.black;
    return mixHex(base, name === 'black' ? WAXHEX.black : GREYS.light, t);
  };
}
var ADULT = {
  pre: 'tri',
  hl: 200,
  hip: [-114, -146],
  sh: [46, -142],
  pivot: [88, -150],
  headBase: 0.1,
  lowerAng: 0.36,
  lowerDx: 26,
  lowerDy: 34,
  tail: {
    base: [-162, -140],
    h0: 30,
    tip: 9,
    seg: [26, 25, 23, 21, 19, 16],
    a0: Math.PI - 0.3,
    bends: [0, 0.06, 0.09, 0.1, 0.1, 0.08],
  },
  back: [
    [-174, -184],
    [-162, -209],
    [-124, -231],
    [-66, -241],
    [-6, -240],
  ],
  backTarget: [26, -238],
  belly: [
    [92, -94],
    [58, -62],
    [-4, -50],
    [-70, -55],
    [-128, -78],
  ],
  chestBulge: 12,
  legs: {
    f: { l1: 68, l2: 66, fh: 20, w: [37, 31, 28], toe: 26, reach: 72, bend: -1 },
    h: { l1: 72, l2: 66, fh: 20, w: [44, 34, 29], toe: 26, reach: 72, bend: 1 },
    lift: 42,
  },
  head: {
    eye: [0.36, 0.085],
    er: 0.062,
    eyeStyle: 'small',
    hornL: 0.56,
    hornAng: 0.84,
    hornB0: [0.69, -0.195],
    hornB1: [0.465, -0.245],
    hornBow: 0.04,
    noseL: 0.18,
    noseB0: [0.93, -0.125],
    noseB1: [0.8, -0.185],
    frill: {
      c: [-0.1, -0.42],
      ctrl: [
        [0.31, -0.3],
        [0.27, -0.48],
        [0.13, -0.67],
        [-0.06, -0.8],
        [-0.27, -0.78],
        [-0.42, -0.63],
        [-0.49, -0.44],
        [-0.5, -0.26],
      ],
      n: 10,
      dep: 0.045,
    },
    beak: [
      [0.94, 0.27],
      [1.04, 0.22],
      [1.085, 0.09],
      [1.04, -0.03],
      [0.975, -0.09],
    ],
    snout: [
      [0.735, -0.205],
      [0.64, -0.21],
    ],
    jaw: [
      [0.955, 0.285],
      [0.9, 0.365],
      [0.7, 0.425],
      [0.46, 0.44],
      [0.27, 0.425],
      [0.12, 0.38],
      [0.03, 0.26],
    ],
    mouth: [
      [0.96, 0.215],
      [0.8, 0.26],
      [0.6, 0.28],
      [0.43, 0.275],
      [0.33, 0.25],
    ],
    nostril: [0.9, -0.05],
    cheekPts: [
      [0.22, 0.14],
      [0.27, 0.28],
      [0.39, 0.345],
    ],
    throat: [0.13, 0.4],
    hinge: [0.2, 0.22],
    shape: [
      [0.94, 0.27],
      [1.04, 0.22],
      [1.085, 0.09],
      [1.04, -0.03],
      [0.975, -0.09],
      [0.735, -0.205],
      [0.64, -0.21],
    ],
  },
  hatchBand: 40,
  freckles: false,
};
var CALF = {
  pre: 'calf',
  hl: 104,
  hip: [-36, -54],
  sh: [24, -52],
  pivot: [38, -88],
  headBase: 0.05,
  lowerAng: 0.5,
  lowerDx: 8,
  lowerDy: 30,
  tail: {
    base: [-54, -76],
    h0: 16,
    tip: 5,
    seg: [10, 9, 8],
    a0: Math.PI - 0.02,
    bends: [0, 0.22, 0.24],
  },
  back: [
    [-52, -88],
    [-30, -108],
    [-2, -116],
    [22, -114],
  ],
  backTarget: [24, -112],
  belly: [
    [38, -68],
    [18, -44],
    [-12, -40],
    [-40, -46],
    [-56, -64],
  ],
  chestBulge: 4,
  legs: {
    f: { l1: 27, l2: 25, fh: 10, w: [17, 14, 12.5], toe: 11, reach: 30, bend: -1 },
    h: { l1: 28, l2: 25, fh: 10, w: [19, 14.5, 12.5], toe: 11, reach: 30, bend: 1 },
    lift: 15,
  },
  head: {
    eye: [0.5, -0.02],
    er: 0.185,
    eyeStyle: 'big',
    hornL: 0.27,
    hornAng: 0.78,
    hornB0: [0.7, -0.325],
    hornB1: [0.53, -0.395],
    hornBow: 0.03,
    noseL: 0.12,
    noseB0: [0.945, -0.08],
    noseB1: [0.86, -0.135],
    frill: {
      c: [0, -0.22],
      ctrl: [
        [0.34, -0.38],
        [0.24, -0.47],
        [0.06, -0.52],
        [-0.12, -0.46],
        [-0.22, -0.31],
        [-0.24, -0.12],
        [-0.2, 0.05],
      ],
      n: 8,
      dep: 0.05,
    },
    hornSep: 4,
    beak: [
      [0.865, 0.175],
      [0.965, 0.14],
      [0.995, 0.06],
      [0.975, -0.03],
    ],
    snout: [
      [0.79, -0.215],
      [0.735, -0.29],
    ],
    jaw: [
      [0.955, 0.2],
      [0.9, 0.31],
      [0.74, 0.395],
      [0.5, 0.43],
      [0.28, 0.42],
      [0.11, 0.36],
      [0.02, 0.24],
    ],
    mouth: [
      [0.945, 0.17],
      [0.82, 0.25],
      [0.66, 0.295],
      [0.5, 0.305],
      [0.36, 0.28],
    ],
    nostril: [0.955, -5e-3],
    cheekPts: [
      [0.18, 0.15],
      [0.22, 0.27],
      [0.32, 0.345],
    ],
    throat: [0.12, 0.36],
    hinge: [0.2, 0.24],
    shape: [
      [0.865, 0.175],
      [0.965, 0.14],
      [0.995, 0.06],
      [0.975, -0.03],
      [0.935, -0.085],
      [0.79, -0.215],
      [0.735, -0.29],
    ],
  },
  hatchBand: 13,
  freckles: true,
  egg: { c: [0, -44], rx: 66, ry: 46, taper: 0.18, hp: [-22, -46], ang: 0.16, hs: 0.72 },
};
var DEF2 = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  seed: 0,
  calf: false,
  walk: 0,
  stride: 0,
  bob: 0,
  crouch: 0,
  sx: 1,
  sy: 1,
  pitch: 0,
  lower: 0,
  headAng: 0,
  headDx: 0,
  headDy: 0,
  jaw: 0,
  cheek: 0,
  brow: 0,
  worry: 0,
  sag: 0,
  blink: 0,
  look: [0.3, 0],
  perk: 0,
  smile: 0.25,
  tailA: 0,
  tailB: 0,
  tailC: 0,
  food: 0,
  fernSw: 0,
  leaf: -1,
  kneel: 0,
  fold: 0,
  curl: 0,
  ash: 0,
  mono: 0,
  detail: 1,
  zoom: 1,
};
var defaults = DEF2;
function norm2(pose) {
  const P = { ...DEF2, ...pose };
  if (!Array.isArray(P.look)) P.look = [0.3, 0];
  if (pose.phase !== void 0 && pose.walk === void 0) P.walk = pose.phase;
  if (Array.isArray(pose.tail)) {
    P.tailA = pose.tail[0] || 0;
    P.tailB = pose.tail[1] || 0;
    P.tailC = pose.tail[2] || 0;
  }
  if (pose.squash !== void 0 && pose.sy === void 0) {
    P.sy = pose.squash;
    P.sx = 1 / Math.sqrt(pose.squash);
  }
  return P;
}
function blend(a, b, u) {
  const out = { ...a };
  for (const k of Object.keys(b)) {
    const va = a[k] ?? DEF2[k],
      vb = b[k];
    if (typeof vb === 'number' && typeof va === 'number') out[k] = lerp7(va, vb, u);
    else if (Array.isArray(vb) && Array.isArray(va)) out[k] = va.map((v, i) => lerp7(v, vb[i], u));
    else out[k] = u >= 0.5 ? vb : va;
  }
  return out;
}
function scaleOf(P) {
  const calf2 = !!P.calf;
  const down = clamp4((P.bob - 1.2) / (calf2 ? 7 : 13), 0, 1);
  const up = clamp4((-P.bob - 1.5) / (calf2 ? 4 : 7), 0, 1);
  const sq3 = (1 - 0.045 * down + 0.02 * up) * (1 - P.curl * 0);
  return { sx: P.s * P.sx * (P.flip ? -1 : 1), sy: P.s * P.sy * sq3 };
}
function segHit(a, b, c, d) {
  const rx = b[0] - a[0],
    ry = b[1] - a[1],
    sx = d[0] - c[0],
    sy = d[1] - c[1];
  const den = rx * sy - ry * sx;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / den;
  const u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / den;
  if (t <= 0 || t >= 1 || u <= 0 || u >= 1) return null;
  return [a[0] + rx * t, a[1] + ry * t];
}
function removeLoops(pts) {
  let p = pts.slice();
  for (let guard = 0; guard < 16; guard++) {
    let hit2 = null;
    for (let i = 0; i < p.length - 1 && !hit2; i++) {
      for (let j = i + 2; j < p.length - 1; j++) {
        const x = segHit(p[i], p[i + 1], p[j], p[j + 1]);
        if (x) {
          hit2 = { i, j, x };
          break;
        }
      }
    }
    if (!hit2) break;
    p = [...p.slice(0, hit2.i + 1), hit2.x, ...p.slice(hit2.j + 1)];
  }
  return p;
}
function pip(pt, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i],
      b = poly[j];
    if (
      a[1] > pt[1] !== b[1] > pt[1] &&
      pt[0] < ((b[0] - a[0]) * (pt[1] - a[1])) / (b[1] - a[1]) + a[0]
    )
      c = !c;
  }
  return c;
}
function densify2(pts, step) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1],
      b = pts[i];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
    for (let j = 1; j <= n; j++) out.push(lerpv(a, b, j / n));
  }
  return out;
}
function runsOutside(pts, polys, step = 4) {
  const d = densify2(pts, step);
  const runs = [];
  let cur = [];
  for (const p of d) {
    if (polys.some((q) => pip(p, q))) {
      if (cur.length > 1) runs.push(cur);
      cur = [];
    } else cur.push(p);
  }
  if (cur.length > 1) runs.push(cur);
  return runs;
}
function makeBellyFn(bl) {
  const pts = bl.slice().sort((a, b) => a[0] - b[0]);
  return (x) => {
    if (x <= pts[0][0]) return pts[0][1];
    if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
    for (let i = 0; i < pts.length - 1; i++) {
      if (x <= pts[i + 1][0])
        return lerp7(pts[i][1], pts[i + 1][1], (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0] || 1));
    }
    return pts[pts.length - 1][1];
  };
}
var WALK_D = 0.68;
function footAt(phase, reach, stride, lift, D = WALK_D) {
  const ph = ((phase % 1) + 1) % 1;
  if (ph < D) return { dx: reach * stride * (0.5 - ph / D), h: 0, air: 0, u: -1 };
  const u = (ph - D) / (1 - D);
  const e = E5.inOut(u);
  const h = lift * Math.pow(stride, 0.6) * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.78)), 0.9);
  return { dx: reach * stride * (-0.5 + e), h, air: 1, u };
}
var LEGS = [
  { id: 0, front: false, far: false, off: 0 },
  { id: 1, front: true, far: false, off: 0.25 },
  { id: 2, front: false, far: true, off: 0.5 },
  { id: 3, front: true, far: true, off: 0.75 },
];
function legShape(S, L, root, ankle, bend, tilt = 0, flat = 0.72) {
  const knee = M.iso.ik2(root, ankle, L.l1, L.l2, bend);
  const d1 = unit(subv(knee, root)),
    d2 = unit(subv(ankle, knee));
  const l1 = lenv(subv(knee, root)),
    l2 = lenv(subv(ankle, knee));
  const r = 0.4 * Math.min(l1, l2);
  const p1 = subv(knee, mulv(d1, r)),
    p2 = addv(knee, mulv(d2, r));
  const raw = [root, p1];
  for (let i = 1; i < 6; i++) {
    const t = i / 6,
      a = (1 - t) * (1 - t),
      b = 2 * t * (1 - t),
      c = t * t;
    raw.push([a * p1[0] + b * knee[0] + c * p2[0], a * p1[1] + b * knee[1] + c * p2[1]]);
  }
  raw.push(p2, ankle);
  const cl8 = smoothPts(raw, 21);
  const n = cl8.length;
  const tk = clamp4(L.l1 / (L.l1 + L.l2), 0.3, 0.7);
  const dS = unit(subv(ankle, cl8[n - 3]));
  const phiS = Math.atan2(-dS[0], dS[1]);
  const phiF = phiS * (1 - flat) + tilt;
  const front = [],
    back = [];
  for (let i = 0; i < n; i++) {
    const a = cl8[Math.max(0, i - 1)],
      b = cl8[Math.min(n - 1, i + 1)];
    const t = unit(subv(b, a));
    const u = i / (n - 1);
    const phiT = Math.atan2(-t[0], t[1]);
    const ph = lerp7(phiT, phiF, E5.smooth(clamp4((u - 0.68) / 0.32, 0, 1)));
    const nx = Math.cos(ph),
      ny = Math.sin(ph);
    const w =
      u < tk ? lerp7(L.w[0], L.w[1], E5.smooth(u / tk)) : lerp7(L.w[1], L.w[2], (u - tk) / (1 - tk));
    front.push([cl8[i][0] + nx * w, cl8[i][1] + ny * w]);
    back.push([cl8[i][0] - nx * w, cl8[i][1] - ny * w]);
  }
  const fr = removeLoops(front),
    bk = removeLoops(back);
  const wb = L.w[2],
    fh = L.fh,
    toe = L.toe;
  const fp = (a, b) => [
    ankle[0] + a * Math.cos(phiF) - b * Math.sin(phiF),
    ankle[1] + a * Math.sin(phiF) + b * Math.cos(phiF),
  ];
  const foot = [
    fp(-wb, 0),
    fp(-wb - 1.5, fh * 0.6),
    fp(-wb + 3, fh * 0.98),
    fp(0, fh + 1.5),
    fp(wb * 0.9 + toe * 0.35, fh + 1.5),
    fp(wb + toe * 0.85, fh + 0.5),
    fp(wb + toe + 3, fh * 0.72),
    fp(wb + toe + 2, fh * 0.38),
    fp(wb + toe * 0.55, fh * 0.1),
    fp(wb, 0),
  ];
  const clefts = [
    [fp(wb + toe + 2.5, fh * 0.6), fp(wb + toe * 0.5, fh * 0.55)],
    [fp(wb + toe + 2, fh * 0.28), fp(wb + toe * 0.45, fh * 0.3)],
  ];
  return { cl: cl8, front: fr, back: bk, foot, clefts, knee, ankle, tk };
}
function horn(b0, b1, tip, bow3, sep) {
  const m0 = lerpv(b0, tip, 0.5),
    m1 = lerpv(b1, tip, 0.5);
  const d0 = subv(tip, b0),
    d1 = subv(tip, b1);
  const n0 = [d0[1], -d0[0]],
    n1 = [d1[1], -d1[0]];
  const l0 = lenv(n0) || 1,
    l1 = lenv(n1) || 1;
  const bm = Math.abs(bow3);
  const p0 = [m0[0] - (n0[0] / l0) * bm * 1.1, m0[1] - (n0[1] / l0) * bm * 1.1];
  const p1 = [m1[0] + (n1[0] / l1) * bm * 1.2, m1[1] + (n1[1] / l1) * bm * 1.2];
  const dir = lerpv(subv(tip, m0), subv(tip, m1), 0.5);
  const dl = lenv(dir) || 1;
  const s = sep;
  return [b0, p0, [tip[0] - (dir[0] / dl) * s, tip[1] - (dir[1] / dl) * s + 1e-3], tip, p1, b1];
}
function headHU(S, P, Ph) {
  const h = S.head;
  const sep = (h.hornSep ?? 2.2) / S.hl;
  const g = {};
  const hb0 = h.hornB0,
    hb1 = h.hornB1;
  const hAng = h.hornAng + (Ph.hornLean || 0);
  const hl = h.hornL * (Ph.hornScale || 1);
  const bm = lerpv(hb0, hb1, 0.5);
  const tip = [bm[0] + hl * Math.cos(hAng), bm[1] - hl * Math.sin(hAng)];
  g.hornN = horn(hb0, hb1, tip, h.hornBow, sep);
  {
    const fo = [0.07, 0.05];
    const fb0 = addv(hb0, [fo[0] * 0.8, fo[1] * 0.5]),
      fb1 = addv(hb1, [fo[0] * 1, fo[1] * 0.4]);
    const fa = hAng - 0.32,
      fl = hl * 0.86;
    const ftip = addv(bm, [fo[0] + Math.cos(fa) * fl, fo[1] - Math.sin(fa) * fl]);
    const far = smoothPts(horn(fb0, fb1, ftip, h.hornBow * 0.9, sep), 26);
    const nearPoly = smoothPts(g.hornN, 26).concat([hb1, hb0]);
    const runs = runsOutside(far, [nearPoly], 6e-3);
    runs.sort((a, b) => b.length - a.length);
    g.hornF = runs.length ? runs[0] : [];
    g.tipF = ftip;
  }
  const nb0 = h.noseB0,
    nb1 = h.noseB1;
  const ntip = [nb0[0] + 0.045, nb0[1] - h.noseL];
  g.nose = horn(nb0, nb1, ntip, 0.012, sep);
  g.tip = tip;
  g.ntip = ntip;
  const F = h.frill;
  const root = F.ctrl[0];
  const pk = P.perk;
  const rotK = pk * (P.calf ? 0.3 : 0.1);
  const scK = 1 + pk * (P.calf ? 0.14 : 0.04);
  const ctrl = F.ctrl.map((q) => {
    let v = subv(q, root);
    v = [v[0] * scK, v[1] * scK];
    v = rotP(v, [0, 0], rotK);
    return addv(root, v);
  });
  const base = smoothPts(ctrl, 80);
  const cum = [0];
  for (let i = 1; i < base.length; i++) cum.push(cum[i - 1] + lenv(subv(base[i], base[i - 1])));
  const total = cum[cum.length - 1];
  const at5 = (sf) => {
    const sl = sf * total;
    let j = 1;
    while (j < base.length - 1 && cum[j] < sl) j++;
    const t = clamp4((sl - cum[j - 1]) / (cum[j] - cum[j - 1] || 1), 0, 1);
    return lerpv(base[j - 1], base[j], t);
  };
  const cC = F.c;
  const rim = [];
  const valleys = [];
  const N = F.n;
  for (let i = 0; i <= N; i++) {
    for (let j = 0; j < (i === N ? 1 : 3); j++) {
      const u = j / 3;
      const pt = at5((i + u) / N);
      const outv = subv(pt, cC),
        ol = lenv(outv) || 1;
      const bump2 = j === 0 ? 0 : Math.pow(Math.sin(Math.PI * (0.12 + 0.76 * u)), 0.7);
      const q = [pt[0] + (outv[0] / ol) * F.dep * bump2, pt[1] + (outv[1] / ol) * F.dep * bump2];
      rim.push(q);
      if (j === 0) valleys.push(q);
      if (j === 0 && i > 0 && i < N) rim.push([q[0] + 3e-3, q[1] + 2e-3]);
    }
  }
  g.frillCtrl = base;
  g.rim = rim;
  g.valleys = valleys;
  g.frillC = [F.c[0], F.c[1]];
  g.skull = [...h.beak.slice(0, 4), ...g.nose, ...h.snout, ...g.hornN, rim[0]];
  const ja = Ph.jawAng || 0;
  const Jh = h.hinge;
  const jrot = (p) => {
    const w = clamp4((p[0] - 0.12) / 0.35, 0, 1);
    return rotP(p, Jh, ja * w);
  };
  g.jaw = h.jaw.map(jrot);
  const cb = P.cheek;
  const sm6 = clamp4(P.smile, -1, 1);
  const sadK = Math.max(0, -sm6);
  g.mouth = h.mouth.map((p, i) => {
    let q = jrot(p);
    const last = i === h.mouth.length - 1;
    if (P.calf) {
      const t = i / (h.mouth.length - 1);
      const lift =
        sm6 >= 0
          ? -0.035 * sm6 * Math.pow(t, 1.4)
          : 0.1 * sadK * Math.pow(t, 1.4) - 0.06 * sadK * Math.sin(Math.PI * t);
      return [q[0], q[1] + lift - (last ? cb * 0.01 : 0)];
    }
    if (last) return [q[0], q[1] - sm6 * 0.028 - cb * 0.01];
    return q;
  });
  g.frown =
    P.calf && sadK > 0.25
      ? (() => {
          const c = g.mouth[g.mouth.length - 1];
          return [
            [c[0] + 0.012, c[1] - 0.035],
            [c[0] - 4e-3, c[1] - 4e-3],
            [c[0] - 0.026, c[1] + 0.03 * Math.min(1, sadK * 1.2)],
          ];
        })()
      : null;
  g.cheek = h.cheekPts.map((p, i) => (i === 1 ? [p[0] + cb * 0.05, p[1] + cb * 0.025] : p));
  g.throat = h.throat;
  g.nostril = h.nostril;
  return g;
}
function eggAt(g, phi) {
  return [g.c[0] + g.rx * Math.cos(phi), g.c[1] - g.ry * Math.sin(phi) * (1 - g.taper * Math.cos(phi))];
}
function eggLoop(g, n) {
  const phi0 = -0.6,
    sweep2 = TAU6 * 1.03;
  const out = [];
  for (let i = 0; i < n; i++) out.push(eggAt(g, phi0 - (sweep2 * i) / (n - 1)));
  return out;
}
function rig(P) {
  const S = P.calf ? CALF : ADULT;
  const isCalf = !!P.calf;
  const st = P.stride;
  const cur = isCalf ? E5.smooth(clamp4(P.curl, 0, 1)) : 0;
  const curH = isCalf ? E5.smooth(clamp4(P.curl * 1.5, 0, 1)) : 0;
  const curT = isCalf ? E5.smooth(clamp4(P.curl * 1.3, 0, 1)) : 0;
  const dy = P.bob + P.crouch;
  const pivotC = [0, -110];
  const T = (p) => (P.pitch ? rotP(p, pivotC, P.pitch) : p);
  const hip = T([S.hip[0], S.hip[1] + dy]);
  const sh = T([S.sh[0], S.sh[1] + dy]);
  const lw = P.lower;
  const lowerK = lw >= 0 ? E5.inOutSine(Math.min(lw, 1.2)) : -E5.inOutSine(Math.min(-lw, 1));
  const browC = isCalf ? 0 : clamp4(P.brow, 0, 1.3);
  let pivot = T([
    S.pivot[0] + S.lowerDx * lowerK + P.headDx,
    S.pivot[1] + dy * 0.6 + S.lowerDy * lowerK + P.headDy,
  ]);
  let headAng = S.headBase + S.lowerAng * lowerK + P.headAng + P.pitch * 0.4 - 0.05 * browC;
  let hs = 1;
  if (curH > 0) {
    pivot = lerpv(pivot, S.egg.hp, curH);
    headAng = lerp7(headAng, S.egg.ang, curH);
    hs = lerp7(1, S.egg.hs, curH);
  }
  const R3 = { S, P, hip, sh, pivot, headAng, cur, isCalf };
  const ca = Math.cos(headAng),
    sa = Math.sin(headAng),
    hl = S.hl * hs;
  const H3 = (p) => [pivot[0] + (p[0] * ca - p[1] * sa) * hl, pivot[1] + (p[0] * sa + p[1] * ca) * hl];
  R3.H = H3;
  R3.hl = hl;
  R3.g = headHU(S, P, { jawAng: P.jaw * (isCalf ? 0.55 : 0.4) });
  R3.eye = H3(S.head.eye);
  R3.er = S.head.er * hl * (1 + 0.42 * Math.min(1, browC));
  const tl = S.tail;
  const tb = T([tl.base[0], tl.base[1] + dy]);
  const bends = tl.bends.map((b, i) => {
    const t = i / (tl.bends.length - 1);
    return (
      b +
      P.tailA * (i === 0 ? 1 : 0.15) +
      P.tailB * Math.sin(Math.PI * Math.min(1, t * 1.4)) * 0.55 +
      P.tailC * t * 0.6
    );
  });
  bends[0] += tl.a0 + P.pitch;
  const tc = [tb];
  {
    let a = 0,
      p = tb;
    for (let i = 0; i < tl.seg.length; i++) {
      a += bends[i];
      p = [p[0] + Math.cos(a) * tl.seg[i], p[1] + Math.sin(a) * tl.seg[i]];
      tc.push(p);
    }
  }
  const n = tc.length;
  const bot = [],
    top = [];
  let tipT = [-1, 0];
  for (let i = 0; i < n; i++) {
    const a = tc[Math.max(0, i - 1)],
      b = tc[Math.min(n - 1, i + 1)];
    const tt = unit(subv(b, a));
    const nx = tt[1],
      ny = -tt[0];
    const t = i / (n - 1);
    const hh = tl.tip + (tl.h0 - tl.tip) * Math.pow(1 - t, 0.85);
    bot.push([tc[i][0] + nx * hh, tc[i][1] + ny * hh]);
    top.push([tc[i][0] - nx * hh, tc[i][1] - ny * hh]);
    if (i === n - 1) tipT = tt;
  }
  {
    const e = tc[n - 1],
      hh = tl.tip,
      nn = [tipT[1], -tipT[0]];
    const cap = [
      addv(e, addv(mulv(nn, hh * 0.9), mulv(tipT, hh * 0.55))),
      addv(e, mulv(tipT, hh * 1.25)),
      addv(e, addv(mulv(nn, -hh * 0.9), mulv(tipT, hh * 0.55))),
    ];
    R3.tailCap = cap;
  }
  R3.tail = { tc, bot, top };
  const L = S.legs;
  R3.legs = [];
  const cs = isCalf ? 0.5 : 1;
  const legLift = L.lift;
  for (const lg of LEGS) {
    const spec = lg.front ? L.f : L.h;
    const root0 = lg.front ? sh : hip;
    const fdEff = clamp4(lg.front ? P.kneel : P.fold, 0, 1);
    const ft = footAt(P.walk + lg.off, spec.reach, st, legLift);
    const farX = lg.far ? (lg.front ? 14 : -12) * cs : 0;
    const rootX = root0[0] + farX;
    let ax = rootX + ft.dx + (lg.front ? 6 : -2) * cs;
    let ay = -spec.fh - ft.h;
    const root = [rootX, root0[1] - 4];
    let tilt = ft.air ? 0.22 * Math.sin(Math.PI * clamp4(ft.u, 0, 1)) : 0;
    if (fdEff > 0) {
      const tx = root[0] + (lg.front ? 12 : -14) * cs;
      ax = lerp7(ax, tx + (lg.front ? 8 : 0), fdEff);
      ay = lerp7(ay, -spec.fh + 1, fdEff);
      tilt = lerp7(tilt, 0, fdEff);
    }
    const flat =
      ft.air && fdEff < 0.5 ? 1 - 0.3 * Math.pow(Math.sin(Math.PI * clamp4(ft.u, 0, 1)), 0.6) : 1;
    const shape = legShape(S, spec, root, [ax, ay], spec.bend, tilt, flat);
    const vis = 1 - 0.97 * E5.smooth(clamp4(cur * 1.3, 0, 1));
    R3.legs.push({ ...lg, spec, sh: shape, ft, root, vis });
  }
  const gH = R3.g;
  const throat = H3(gH.throat);
  let bl = S.belly.map((p) => T([p[0], p[1] + dy * 0.85]));
  const chest = [lerp7(throat[0], bl[0][0], 0.5) + S.chestBulge * 0.5, lerp7(throat[1], bl[0][1], 0.5)];
  let back = S.back.map((p) => T([p[0], p[1] + dy * 0.85]));
  const wr = gH.rim.map(H3);
  let apex = 0;
  wr.forEach((q, i) => {
    if (q[1] < wr[apex][1]) apex = i;
  });
  const bt = T([S.backTarget[0], S.backTarget[1] + dy * 0.85]);
  let best = wr.length - 1;
  for (let i = apex + 1; i < wr.length; i++)
    if (wr[i][1] >= bt[1]) {
      best = i;
      break;
    }
  const endP = wr[best];
  R3.rimW = wr;
  R3.rimEnd = best;
  R3.throat = throat;
  R3.chest = chest;
  R3.endP = endP;
  let torso = [
    throat,
    chest,
    ...bl,
    ...bot,
    ...R3.tailCap,
    ...top.slice().reverse(),
    ...back.slice(0, -1),
    endP,
  ];
  if (cur > 0) {
    const NT = 60;
    const ts = smoothPts(torso, NT);
    const eg = eggLoop(S.egg, NT);
    torso = ts.map((q, i) => lerpv(q, eg[i], cur));
    bl = bl.map((q, i) => lerpv(q, eggAt(S.egg, -0.5 - (i * (Math.PI - 0.9)) / (bl.length - 1)), cur));
    back = back.map((q, i) => lerpv(q, eggAt(S.egg, 2.79 - (i * 2.34) / (back.length - 1)), cur));
  }
  R3.torso = torso;
  R3.bellyPts = bl;
  R3.backPts = back;
  R3.curT = curT;
  return R3;
}
function frond(base, a, len, curl, leafL) {
  const N = 6;
  const stalk = [base];
  let ang = a,
    p = base;
  for (let i = 0; i < N; i++) {
    ang += curl / N;
    p = [p[0] + Math.cos(ang) * (len / N), p[1] + Math.sin(ang) * (len / N)];
    stalk.push(p);
  }
  const bones = [];
  for (let i = 1; i <= N; i++) {
    const s = stalk[i];
    const prev = stalk[i - 1];
    const dx = s[0] - prev[0],
      dy = s[1] - prev[1],
      l = Math.hypot(dx, dy) || 1;
    const ux = dx / l,
      uy = dy / l;
    const side = i % 2 ? 1 : -1;
    const ll = leafL * (1.05 - 0.55 * (i / N));
    const c = Math.cos(0.85 * side),
      sn = Math.sin(0.85 * side);
    const tip = [s[0] + (ux * c - uy * sn) * ll, s[1] + (ux * sn + uy * c) * ll];
    bones.push(prev, tip, s);
  }
  return { stalk, bones };
}
function fernMarks(R3, P, cx, out) {
  const S = R3.S;
  const H3 = R3.H;
  const sc = S.hl / 106;
  const mf = H3(S.head.mouth[0]);
  const amt = clamp4(P.food, 0, 1);
  if (amt > 0.02) {
    const a = R3.headAng + 0.85 + P.fernSw;
    const fr = frond([mf[0] - 2, mf[1] + 1], a, 50 * amt * sc, 0.5, 9 * sc);
    out.push(M.line(fr.stalk, { key: 'calf.fern', seed: cx.sd('fern'), w: 2.6, p: 0.7 }));
    out.push(M.line(fr.bones.slice(1), { seed: cx.sd('fernLeaflets'), w: 2.2, p: 0.55 }));
    out.push({
      tool: 'wax',
      pts: fr.stalk.slice(1).map((q) => [q[0] + 2, q[1] + 3]),
      w: 9 * sc + 3,
      p: 0.6,
      color: cx.col('leaf'),
      z: -7,
      seed: cx.sd('fernWax'),
    });
  }
  if (P.leaf >= 0) {
    const p = clamp4(P.leaf, 0, 1);
    const g0 = [mf[0] - 2, mf[1] + 1];
    const gy = -4;
    const yy = lerp7(g0[1], gy, Math.pow(p, 1.35));
    const xx = g0[0] + 16 * sc * p + 9 * sc * Math.sin(p * 5) * (1 - p * 0.55);
    const rot = R3.headAng + 0.85 + 1 * Math.sin(p * 5) * (1 - 0.4 * p) + 0.5 * p;
    const fr = frond([xx, yy], rot, 36 * sc, 0.5, 9 * sc);
    out.push(M.line(fr.stalk, { key: 'calf.leaf', seed: cx.sd('leaf'), w: 2.6, p: 0.7 }));
    out.push(M.line(fr.bones.slice(1), { seed: cx.sd('leafLeaflets'), w: 2.2, p: 0.55 }));
    out.push({
      tool: 'wax',
      pts: fr.stalk.slice(1).map((q) => [q[0] + 2, q[1] + 2]),
      w: 8 * sc + 3,
      p: 0.62,
      color: cx.col('leaf'),
      z: -7,
      seed: cx.sd('leafWax'),
    });
  }
}
function makeCtx(P, S) {
  const inst = M.hash(P.seed | 0, P.calf ? 77 : 13);
  return {
    inst,
    key: (n) => (n === 'body' ? (P.calf ? 'calf' : 'tri.body') : `${S.pre}.${n}`),
    sd: (n, i = 0) => M.hash(inst, M.hashStr(n), i),
    col: makeCol(P),
  };
}
function shrink(poly, k) {
  let cx = 0,
    cy = 0;
  for (const p of poly) {
    cx += p[0];
    cy += p[1];
  }
  cx /= poly.length;
  cy /= poly.length;
  return poly.map((p) => [cx + (p[0] - cx) * k, cy + (p[1] - cy) * k]);
}
function keyhole(outer, c, r, n = 14) {
  let bi = 0,
    bd = 1e9;
  outer.forEach((p, i) => {
    const d = Math.hypot(p[0] - c[0], p[1] - c[1]);
    if (d < bd) {
      bd = d;
      bi = i;
    }
  });
  const a0 = Math.atan2(outer[bi][1] - c[1], outer[bi][0] - c[0]);
  const ring2 = [];
  for (let i = 0; i <= n; i++) {
    const a = a0 + (TAU6 * i) / n;
    ring2.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]);
  }
  return [...outer.slice(0, bi + 1), ...ring2, outer[bi], ...outer.slice(bi + 1)];
}
var slicePts = (pts, a, b) =>
  pts.slice(Math.floor(a * (pts.length - 1)), Math.ceil(b * (pts.length - 1)) + 1);
function build2(P) {
  const R3 = rig(P);
  const { S } = R3;
  const isCalf = S.pre === 'calf';
  const cx = makeCtx(P, S);
  const col = cx.col;
  const H3 = R3.H,
    g = R3.g;
  const det = P.detail;
  const cur = R3.cur;
  const out = [];
  const bp7 = (name, pts, o = {}) =>
    out.push(M.line(pts, { key: cx.key(name), seed: cx.sd(name), w: 3, p: 0.7, ...o }));
  const bpx = (name, pts, o = {}) =>
    out.push(M.line(pts, { seed: cx.sd(name), w: 2.6, p: 0.55, ...o }));
  const wx3 = (name, pts, o = {}) =>
    out.push({
      tool: 'wax',
      pts,
      seed: cx.sd(name),
      w: 26,
      p: 0.55,
      ...o,
      color: col(o.color || 'marigold'),
    });
  const scrib = (name, poly, o = {}) =>
    out.push(...M.scribble(poly, { seed: cx.sd(name), ...o, color: col(o.color || 'marigold') }));
  const hatch2 = (name, poly, o = {}) => out.push(...M.hatch(poly, { seed: cx.sd(name), ...o }));
  const hu = (pts) => pts.map(H3);
  const k = isCalf ? 0.45 : 1;
  const rr = M.rng(cx.sd('layout'));
  const bellyAt = makeBellyFn([R3.throat, R3.chest, ...smoothPts(R3.bellyPts, 30)]);
  const torsoPoly = smoothPts(R3.torso, 70, true);
  {
    const wBody = isCalf ? 20 : 34;
    const tp = shrink(torsoPoly, 0.91);
    scrib('waxBody', tp, {
      color: 'marigold',
      w: wBody,
      gap: wBody * 0.86,
      angle: isCalf ? 14 : 7,
      p: 0.5,
      off: [5, 4],
      z: -10,
      coverage: 0.86,
    });
    if (!isCalf)
      scrib('waxBody2', shrink(torsoPoly, 0.84), {
        color: 'marigold',
        w: wBody * 0.8,
        gap: wBody * 1.7,
        angle: isCalf ? -30 : -24,
        p: 0.38,
        off: [-4, 5],
        z: -10,
        coverage: 0.7,
      });
    const bp2w = smoothPts(R3.bellyPts, 10);
    const lowBand = [
      ...bp2w,
      ...bp2w
        .slice()
        .reverse()
        .map((p, i, a) => [
          p[0] + 3,
          p[1] - (isCalf ? 16 : 34) * (0.7 + 0.3 * Math.sin(Math.PI * (i / (a.length - 1)))),
        ]),
    ];
    if (cur < 0.6)
      scrib('waxBelly', lowBand, {
        color: 'marigold',
        w: isCalf ? 12 : 22,
        gap: (isCalf ? 12 : 22) * 1.15,
        angle: isCalf ? -18 : -14,
        p: 0.42,
        off: [-3, 5],
        z: -9,
        coverage: 0.85,
      });
  }
  if (!isCalf) {
    const bk = smoothPts(R3.backPts, 20);
    const nStr = 3;
    for (let i = 0; i < nStr; i++) {
      const t0 = 0.12 + 0.3 * i + 0.1 * rr();
      const a = bk[Math.floor(t0 * (bk.length - 1))],
        b = bk[Math.min(bk.length - 1, Math.floor((t0 + 0.14 + 0.1 * rr()) * (bk.length - 1)))];
      const d = 14 + 10 * rr();
      wx3(
        `waxBack${i}`,
        [
          [a[0], a[1] + d],
          [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + d + 4],
          [b[0], b[1] + d + 1],
        ],
        { color: 'umber', w: 14 + 6 * rr(), p: 0.42 + 0.1 * rr(), z: -9 },
      );
    }
  } else if (cur < 0.5) {
    const bk = smoothPts(
      R3.backPts.map((p) => [p[0], p[1] + 9]),
      8,
    );
    wx3('waxBack', bk.slice(1, 6), { color: 'tangerine', w: 10, p: 0.45, z: -9 });
  }
  const frillPoly = R3.rimW.concat([H3([g.frillC[0], g.frillC[1] + 0.14])]);
  if (!isCalf) {
    scrib('waxFrill', frillPoly, {
      color: 'tangerine',
      w: 26,
      angle: -40,
      p: 0.55,
      off: [-4, 3],
      z: -9,
    });
    scrib('waxFrill2', shrink(frillPoly, 0.55), {
      color: 'rose',
      w: 18,
      angle: 60,
      p: 0.45,
      off: [3, -3],
      z: -8,
      coverage: 0.9,
    });
  } else {
    const c = g.frillC;
    const rimU = g.rim;
    const nf = 7;
    for (let i = 0; i < nf; i++) {
      const j = Math.round(lerp7(2, rimU.length - 3, (i + 0.5) / nf));
      const q = rimU[j];
      const len = 0.62 + 0.3 * rr() + (i === 2 ? 0.22 : 0);
      const a = lerpv(c, q, 0.18 + 0.1 * rr()),
        b = lerpv(c, q, len);
      const m = lerpv(a, b, 0.5);
      const bend = [(rr() - 0.5) * 0.03, (rr() - 0.5) * 0.03];
      wx3(`waxFrill${i}`, [H3(a), H3(addv(m, bend)), H3(b)], {
        color: 'tangerine',
        w: 15 + 3 * rr(),
        p: 0.6,
        z: -9,
      });
    }
    wx3('waxFrillRose', [H3([c[0] - 0.02, c[1] - 0.12]), H3([c[0] + 0.02, c[1] + 0.02])], {
      color: 'rose',
      w: 11,
      p: 0.4,
      z: -8,
    });
  }
  let headPoly = hu([
    ...S.head.shape,
    [0.6, -0.1],
    [0.3, -0.14],
    [0.05, 0.05],
    ...g.jaw.slice().reverse(),
  ]);
  if (isCalf) headPoly = keyhole(headPoly, R3.eye, R3.er * 1.18);
  scrib('waxHead', headPoly, {
    color: 'marigold',
    w: isCalf ? 13 : 24,
    gap: (isCalf ? 13 : 24) * 0.95,
    angle: 24,
    p: 0.5,
    off: [3, 4],
    z: -10,
    coverage: 0.95,
  });
  if (cur < 0.5)
    scrib(
      'waxNeck',
      [
        R3.endP,
        R3.rimW[0],
        H3([0.3, -0.02]),
        H3([0.08, 0.2]),
        R3.throat,
        [R3.endP[0] + 6, R3.endP[1] + 46 * k],
      ],
      { color: 'marigold', w: isCalf ? 12 : 24, angle: -30, p: 0.5, off: [2, 3], z: -10 },
    );
  if (!isCalf)
    wx3(
      'waxCheek',
      hu([
        [0.5, 0.2],
        [0.3, 0.25],
      ]),
      { color: 'rose', w: 16, p: 0.4, z: -8 },
    );
  {
    const b0 = S.head.hornB0,
      b1 = S.head.hornB1;
    const mid = lerpv(b0, b1, 0.5);
    const ax = (t) => H3(lerpv(mid, g.tip, t));
    if (!isCalf) {
      wx3('waxHorn', [ax(0.06), ax(0.34), ax(0.62)], { color: 'marigold', w: 24, p: 0.5, z: -8 });
      wx3('waxHornTip', [ax(0.56), ax(0.78), ax(0.95)], { color: 'rose', w: 13, p: 0.55, z: -8 });
      const fm = lerpv(mid, g.tipF, 0.7);
      wx3('waxHorn2', [H3(lerpv(mid, g.tipF, 0.5)), H3(fm)], {
        color: 'rose',
        w: 9,
        p: 0.4,
        z: -8,
        alpha: 0.9,
      });
    } else {
      wx3('waxHornTip', [ax(0.35), ax(0.85)], { color: 'rose', w: 8, p: 0.55, z: -8 });
    }
  }
  for (const l of R3.legs) {
    if (l.vis < 0.05) continue;
    const s = l.sh;
    const r = M.rng(cx.sd('legwax', l.id));
    const rv = { reveal: [0, l.vis] };
    const w1 = l.spec.w[1] * 2;
    const jit = () => [(r() - 0.5) * 6, (r() - 0.5) * 4];
    const sh = (pts, dx, dy) => pts.map((p) => [p[0] + dx, p[1] + dy]);
    if (l.far) {
      let i0 = 0;
      while (i0 < s.cl.length - 3 && s.cl[i0][1] < bellyAt(s.cl[i0][0]) + 6) i0++;
      wx3(`waxLeg${l.id}`, sh(s.cl.slice(i0), ...jit()), {
        color: 'umber',
        w: w1 * 0.78,
        p: 0.42,
        z: -9,
        ...rv,
      });
    } else {
      wx3(`waxLeg${l.id}`, sh(slicePts(s.cl, 0.12 + 0.1 * r(), 0.9), 3 + 3 * r(), 2), {
        color: 'marigold',
        w: w1 * 0.8,
        p: 0.55,
        z: -9,
        ...rv,
      });
      wx3(`waxLegB${l.id}`, sh(slicePts(s.cl, 0.4 + 0.1 * r(), 0.86), -w1 * 0.16, 5), {
        color: 'marigold',
        w: w1 * 0.5,
        p: 0.48,
        z: -9,
        ...rv,
      });
      wx3(
        `waxLegS${l.id}`,
        slicePts(s.back, 0.36 + 0.12 * r(), 0.8 - 0.08 * r()).map((p) => [
          p[0] + w1 * 0.18 + 3 * (r() - 0.5),
          p[1] + 2,
        ]),
        { color: 'umber', w: w1 * 0.26, p: 0.4 + 0.08 * r(), z: -8, ...rv },
      );
    }
  }
  bp7('body', R3.torso, { w: 3.3, p: 0.78 });
  if (cur < 0.9)
    bp7(
      'body2',
      [...R3.backPts.slice(0, -1), R3.endP].map((p) => [p[0] + 3, p[1] + 4]),
      { w: 2.4, p: 0.32, alpha: 1 - cur },
    );
  else
    bp7(
      'body2',
      eggLoop(S.egg, 22)
        .slice(4, 17)
        .map((p) => [p[0] + 2, p[1] + 3]),
      { w: 2.2, p: 0.3 },
    );
  bp7('head', hu(g.skull), { w: 3.4, p: 0.82 });
  bp7('jaw', hu(g.jaw), { w: 3.2, p: 0.74 });
  const sadC = isCalf ? curlSad(P) : 0;
  bp7('mouth', hu(sadC > 0 ? sadMouth(g.mouth, sadC) : g.mouth), { w: 2.6, p: 0.62 });
  if (g.frown && sadC < 0.98)
    bpx('frown', hu(g.frown), sadC > 0 ? { w: 2.8, p: 0.7, alpha: 1 - sadC } : { w: 2.8, p: 0.7 });
  bp7('frill', R3.rimW.slice(0, R3.rimEnd + 1), { w: 3.2, p: 0.78 });
  if (!isCalf && det > 0.3 && g.hornF.length > 2)
    out.push(M.line(hu(g.hornF), { key: 'tri.horn2', seed: cx.sd('horn2'), w: 2.9, p: 0.6 }));
  bp7('cheek', hu(g.cheek), { w: 2.4, p: 0.45 });
  {
    const n0 = H3(g.nostril);
    bpx(
      'nostril',
      [
        [n0[0] - 2, n0[1] - 2],
        [n0[0] + 1.5, n0[1] + 0.5],
        [n0[0] + 0.5, n0[1] + 3],
      ],
      { w: 2.8, p: 0.75 },
    );
  }
  if (det > 0.5) {
    const val = g.valleys;
    const pick = isCalf ? [1, 3, 5] : [1, 3, 4, 6, 8];
    for (const i of pick) {
      const v = val[i];
      if (!v) continue;
      const c = g.frillC;
      const p0 = lerpv(v, c, 0.06),
        p1 = lerpv(v, c, isCalf ? 0.3 : 0.34),
        pm = lerpv(v, c, 0.19);
      bpx(`ridge${i}`, [H3(p0), H3([pm[0] + 8e-3, pm[1] - 6e-3]), H3(p1)], { w: 2.4, p: 0.45 });
    }
    if (!isCalf) {
      const b0 = S.head.hornB0,
        b1 = S.head.hornB1,
        tip = g.tip;
      const mid = lerpv(b0, b1, 0.5);
      const half = lenv(subv(b0, b1)) * 0.5;
      const dir = subv(tip, mid);
      const dl = lenv(dir);
      const d = [dir[0] / dl, dir[1] / dl],
        nrm = [d[1], -d[0]];
      [0.18, 0.34, 0.5, 0.65].forEach((t, i) => {
        const c = addv(mid, mulv(dir, t));
        const w = half * (1 - t) * 0.74;
        bpx(
          `ring${i}`,
          [
            H3(addv(c, mulv(nrm, -w))),
            H3(addv(addv(c, mulv(d, 0.014)), mulv(nrm, 0))),
            H3(addv(c, mulv(nrm, w))),
          ],
          { w: 2.5, p: 0.5 },
        );
      });
    }
  }
  if (isCalf && det > 0.3) {
    const vs = g.valleys;
    [1, 2, 4, 5, 6].forEach((i, n) => {
      const v = vs[i];
      if (!v) return;
      const q = H3(lerpv(v, g.frillC, 0.1));
      out.push(M.dot(q[0], q[1], 1.5, { seed: cx.sd('scal', n), w: 3.2, p: 0.8 }));
    });
  }
  {
    const inside = (p) => p[1] < bellyAt(p[0]) + 2;
    const trimmed = R3.legs.map((l) => {
      const s = l.sh;
      const bk = s.back.slice(),
        fr = s.front.slice();
      while (bk.length > 3 && inside(bk[0])) bk.shift();
      while (fr.length > 3 && inside(fr[0])) fr.shift();
      return { l, pts: [...bk, ...s.foot, ...fr.slice().reverse()] };
    });
    const nearPolys = trimmed.filter((t) => !t.l.far && t.l.vis > 0.3).map((t) => t.pts);
    for (const { l, pts } of trimmed) {
      if (l.vis < 0.05) continue;
      const s = l.sh;
      const far = l.far;
      const key2 = `${S.pre}.leg.${l.id}`;
      const opt = { w: far ? 2.5 : 3.3, p: far ? 0.36 : 0.78, reveal: [0, l.vis] };
      if (!far) {
        out.push(M.line(pts, { key: key2, seed: cx.sd(`leg.${l.id}`), ...opt }));
      } else {
        const runs = runsOutside(pts, nearPolys, 5).filter((r) => r.length > 2 && M.path.length(r) > 8);
        runs.sort((a, b) => M.path.length(b) - M.path.length(a));
        runs.forEach((r, i) =>
          out.push(M.line(r, { key: i === 0 ? key2 : void 0, seed: cx.sd(`leg.${l.id}`, i), ...opt })),
        );
        if (!runs.length)
          out.push(
            M.line([pts[0], pts[pts.length - 1]], {
              key: key2,
              seed: cx.sd(`leg.${l.id}`),
              ...opt,
              alpha: 0,
            }),
          );
      }
      if (!far && det > 0.5 && l.vis > 0.6 && !isCalf) {
        const nb = s.back.length;
        const shade = [
          ...s.back.slice(1, nb - 1),
          ...s.back
            .slice(1, nb - 1)
            .map((p, i) => lerpv(p, s.front[Math.min(s.front.length - 1, i + 1)], 0.42))
            .reverse(),
        ];
        hatch2(`hLeg${l.id}`, shade, {
          angle: -58,
          gap: 9,
          len: 40,
          curve: 0.08,
          coverage: 0.9,
          p: 0.5,
        });
      }
      if (!far && det > 0.4 && l.vis > 0.6) {
        s.clefts.forEach((c, ci) => bpx(`cleft${l.id}.${ci}`, c, { w: 2.2, p: 0.5 }));
      }
      if (!far && det > 0.5 && l.vis > 0.6) {
        const kk = clamp4(Math.round(s.tk * (s.cl.length - 1)), 1, s.cl.length - 2);
        const a0 = s.back[Math.min(kk, s.back.length - 1)],
          a1 = s.front[Math.min(kk, s.front.length - 1)];
        const mid = lerpv(a0, a1, 0.4);
        bpx(
          `knee${l.id}`,
          [
            lerpv(a0, a1, 0.08),
            [mid[0] + (l.front ? -2 : 2), mid[1] + 7 * (isCalf ? 0.5 : 1)],
            lerpv(a0, a1, 0.66),
          ],
          { w: 2.3, p: 0.42 },
        );
      }
    }
  }
  {
    const band = S.hatchBand * (1 - 0.3 * cur);
    const bp22 = smoothPts(R3.bellyPts, 10);
    const bandPoly = [
      ...bp22,
      ...bp22
        .slice()
        .reverse()
        .map((p, i, a) => [
          p[0],
          p[1] - band * (0.55 + 0.45 * Math.sin(Math.PI * (i / (a.length - 1)))),
        ]),
    ];
    if (det > 0.2 && (!isCalf || det > 1))
      hatch2('hBelly', bandPoly, {
        angle: -52,
        gap: isCalf ? 8 : 11,
        len: 46,
        curve: 0.08,
        coverage: 0.72,
        p: 0.5,
      });
    if (det > 0.5 && cur < 0.5 && !isCalf) {
      const bt = R3.tail.bot;
      const tp = bt.slice(0, 4).concat(
        bt
          .slice(0, 4)
          .reverse()
          .map((p) => [p[0], p[1] - 22]),
      );
      hatch2('hTail', tp, { angle: -40, gap: 10, len: 34, coverage: 0.8, p: 0.45 });
    }
    if (det > 0.5 && cur < 0.4 && !isCalf) {
      const hl = R3.legs[0];
      const r0 = hl.root;
      bpx(
        'thigh',
        [
          [r0[0] - 34, r0[1] - 40],
          [r0[0] - 6, r0[1] - 52],
          [r0[0] + 30, r0[1] - 20],
          [r0[0] + 34, r0[1] + 10],
        ],
        { w: 2.4, p: 0.4 },
      );
      const fl = R3.legs[1];
      const f0 = fl.root;
      bpx(
        'shoulder',
        [
          [f0[0] - 30, f0[1] - 46],
          [f0[0] - 34, f0[1] - 8],
          [f0[0] - 18, f0[1] + 20],
        ],
        { w: 2.4, p: 0.4 },
      );
    }
  }
  if (isCalf && cur > 0.35) {
    const a = E5.smooth((cur - 0.35) / 0.65);
    const pts = [];
    for (let i = 0; i <= 8; i++)
      pts.push(
        eggAt(
          { ...S.egg, rx: S.egg.rx * 0.8, ry: S.egg.ry * 0.7, c: [S.egg.c[0], S.egg.c[1] + 4] },
          -2.75 + (i * 1.9) / 8,
        ),
      );
    bpx('tailcurl', pts, { w: 2.6, p: 0.55, reveal: [0, a] });
  }
  if (P.ash > 0.02) {
    const r = M.rng(cx.sd('ash'));
    const nd = Math.ceil(P.ash * (isCalf ? 5 : 7));
    for (let i = 0; i < nd; i++) {
      const t = r();
      const bpts = R3.backPts;
      const j = Math.min(bpts.length - 2, Math.floor(t * (bpts.length - 1)));
      const q = lerpv(bpts[j], bpts[j + 1], (t * (bpts.length - 1)) % 1);
      const len = (isCalf ? 9 : 22) * (0.6 + r());
      wx3(
        `ash${i}`,
        [
          [q[0] - len / 2, q[1] + 5 * k + r() * 6],
          [q[0] + len / 2, q[1] + 6 * k + r() * 6],
        ],
        { color: 'grey', w: (isCalf ? 8 : 14) * (0.7 + r() * 0.5), p: 0.55, z: -6, alpha: 0.9 },
      );
    }
    const nf = Math.ceil(P.ash * 9);
    for (let i = 0; i < nf; i++) {
      const q = H3([0.15 + r() * 0.8, -0.28 + r() * 0.2]);
      out.push(
        M.dot(q[0], q[1], 1.1 + r() * 0.7, { seed: cx.sd('fleck', i), w: 3.2, p: 0.7, color: 'deep' }),
      );
    }
  }
  eyeMarks(R3, P, cx, out, H3);
  if (isCalf) fernMarks(R3, P, cx, out);
  return out;
}
function pxPerUnit(P) {
  const sc = scaleOf(P);
  return Math.max(0.1, (Math.abs(sc.sx) + Math.abs(sc.sy)) / 2) * (P.zoom > 0 ? P.zoom : 1);
}
function pressedDot(x, y, r, key2, seed, back, fill = false) {
  const u = (n2) => M.hash(seed, n2) / 4294967296;
  if (fill) {
    const w2 = 3,
      pitch = 2.1 * back,
      rad0 = Math.max(0.6 * back, r * back - 1.2 * back);
    const turns = Math.max(1.4, rad0 / pitch),
      steps = Math.ceil(turns * 12),
      a02 = u(9) * TAU6,
      ph = u(10) * TAU6;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        a = a02 + t * turns * TAU6,
        k = (0.12 + 0.88 * t) * (1 + 0.07 * Math.sin(2 * a + ph));
      pts.push([x + Math.cos(a) * rad0 * k, y + Math.sin(a) * rad0 * k * 0.95]);
    }
    return [M.line(pts, { key: key2, seed, w: w2, p: 0.9, hand: 0.35 })];
  }
  const D = 2 * r,
    n = D < 8.8 ? 4 : 5;
  const w = Math.max(3, D / 1.75);
  const o = Math.min(1, w * 0.12) * back,
    a0 = u(9) * TAU6;
  const out = [];
  for (let q = 0; q < n; q++) {
    const a = a0 + (q / n) * TAU6,
      d = q === 0 ? 0 : o;
    out.push(
      M.dot(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, 1.5, {
        key: q ? `${key2}.${q}` : key2,
        seed: M.hash(seed, q, 5),
        w: q === 0 ? w * 1.06 : w,
        p: 0.9,
      }),
    );
  }
  return out;
}
function ringShape(seed) {
  const h = (n) => M.hash(seed, n) / 4294967296;
  return {
    ratio: 0.94 + 0.03 * h(2),
    span: ((10 + 15 * h(3)) * Math.PI) / 180,
    over: h(1) < 0.6,
    a0: -Math.PI / 2 - 0.25 - 0.55 * h(4),
    p1: TAU6 * h(5),
    p2: TAU6 * h(6),
    wob: 0.011 + 8e-3 * h(7),
  };
}
function ringPoint(rs2, er, a, drift) {
  const k = 1 + rs2.wob * Math.sin(2 * a + rs2.p1) + rs2.wob * 0.7 * Math.sin(3 * a + rs2.p2) + drift;
  return [er * k * Math.cos(a), er * rs2.ratio * k * Math.sin(a)];
}
function ringFull(rs2, er, sep) {
  const laps = 1 + ((rs2.over ? 1 : -1) * rs2.span) / TAU6;
  const n = Math.max(12, Math.round(30 * laps));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const drift = rs2.over ? sep * (t - 0.3) : -0.5 * sep * (t - 0.5);
    pts.push(ringPoint(rs2, er, rs2.a0 - TAU6 * laps * t, drift));
  }
  return pts;
}
function eyeFrame(R3) {
  const e = R3.eye,
    ang = R3.headAng;
  return (dx, dy) => rotP([e[0] + dx, e[1] + dy], e, ang);
}
function curlSad(P) {
  return P.calf ? E5.smooth(clamp4((P.curl - 0.2) / 0.35, 0, 1)) : 0;
}
function sadMouth(m, w) {
  const c = m[m.length - 1],
    n = m.length - 1;
  return m.map((q, i) => {
    const t = i / n;
    return [lerp7(q[0], c[0] + 0.15 * (1 - t), w), lerp7(q[1], c[1] - 6e-3 + 0.03 * t * t * t, w)];
  });
}
function eyeState(R3, P) {
  const adult = R3.S.pre === 'tri';
  if (adult) {
    const heavy = 0.3 * (1 - clamp4(P.brow, 0, 1));
    const cover2 = clamp4(heavy + P.sag * 0.4 + P.blink * (1 - heavy - P.sag * 0.4), 0, 1);
    return { cover: cover2, tilt: 0.2 * (1 - clamp4(P.brow, 0, 1)) - 0.1 * P.sag };
  }
  const cover = clamp4(P.sag * 0.42 + P.blink * (1 - P.sag * 0.42), 0, 1);
  return { cover, tilt: -0.2 * P.sag - 0.14 * clamp4(P.worry, 0, 1) };
}
var CALF_GAP = -2.4;
function pupilPath(pc, rp2, rings, calfMode) {
  const pts = [];
  let dir = 1;
  for (let r = 0; r < rings; r++) {
    const f = 0.95 - r * (0.86 / rings);
    const rad = rp2 * f;
    let gapC, gapH, gapped;
    if (calfMode) {
      gapC = CALF_GAP;
      const dHalf = rp2 * (0.11 + 0.2 * (1 - f));
      gapH = Math.asin(Math.min(1, dHalf / Math.max(1e-3, rad)));
      gapped = true;
    } else {
      gapC = -0.8;
      gapH = 0.72;
      gapped = f < 0.66;
    }
    const a0 = gapC + gapH,
      a1 = gapped ? gapC - gapH + TAU6 : a0 + TAU6;
    const m = Math.max(5, Math.round(10 * f + 3));
    const ring2 = [];
    for (let i = 0; i <= m; i++) {
      const a = a0 + ((a1 - a0) * i) / m;
      ring2.push([pc[0] + rad * Math.cos(a), pc[1] + rad * 1.02 * Math.sin(a)]);
    }
    if (dir < 0) ring2.reverse();
    pts.push(...ring2);
    dir = -dir;
  }
  return pts;
}
function pupilGeom(R3, P, cover) {
  const adult = R3.S.pre === 'tri';
  const er = R3.er,
    lk = P.look;
  return {
    rp: er * (adult ? 0.58 : 0.56),
    pc: [lk[0] * er * 0.34, lk[1] * er * 0.3 + (cover > 0.05 ? cover * er * 0.25 : 0)],
  };
}
function eyeMarks(R3, P, cx, out, H3) {
  const S = R3.S,
    er = R3.er;
  const adult = S.pre === 'tri';
  const F = eyeFrame(R3);
  const lk = P.look;
  const { cover, tilt } = eyeState(R3, P);
  const yc = -er + 2 * er * cover;
  const sd = cx.sd;
  const rs2 = adult ? null : ringShape(sd('ring'));
  const wc = adult
    ? Math.sqrt(Math.max(0, er * er - yc * yc))
    : er * Math.sqrt(Math.max(0, 1 - (yc / (er * rs2.ratio)) ** 2));
  const T = (dx, dy) => {
    const c = Math.cos(tilt),
      s = Math.sin(tilt);
    return F(dx * c - dy * s, dx * s + dy * c);
  };
  const kk = (n) => (adult ? `tri.${n}` : `calf.${n}`);
  const wBall = adult ? 2.8 : 3;
  const px = pxPerUnit(P);
  if (cover < 0.05) {
    if (adult)
      out.push(
        M.ellipse(R3.eye[0], R3.eye[1], er, er * 1.03, {
          key: kk('eye'),
          seed: sd('eye'),
          w: wBall,
          p: 0.8,
          rot: R3.headAng,
        }),
      );
    else
      out.push(
        M.line(
          ringFull(rs2, er, clamp4(4.2 / (er * px), 0.07, 0.18)).map(([dx, dy]) => F(dx, dy)),
          { key: kk('eye'), seed: sd('eye'), w: wBall, p: 0.8 },
        ),
      );
  } else if (cover < 0.93) {
    const pts = [];
    const n = 9;
    if (adult) {
      const aR = Math.atan2(yc, wc),
        aL = Math.PI - aR;
      for (let i = 0; i <= n; i++) {
        const a = aR + ((aL - aR) * i) / n;
        pts.push(T(er * Math.cos(a), er * 1.02 * Math.sin(a)));
      }
    } else {
      const aR = Math.asin(clamp4(yc / (er * rs2.ratio), -1, 1)),
        aL = Math.PI - aR;
      for (let i = 0; i <= n + 3; i++) {
        const a = aR + ((aL - aR) * i) / (n + 3);
        const q = ringPoint(rs2, er, a, 0);
        pts.push(T(q[0], q[1]));
      }
    }
    out.push(M.line(pts, { key: kk('eye'), seed: sd('eye'), w: wBall, p: 0.8 }));
  }
  if (cover >= 0.05) {
    const shut = cover >= 0.93;
    const w2 = shut ? er * 0.98 : wc * 1.06;
    const yy = shut ? er * 0.08 : yc;
    const bow3 = shut ? er * 0.32 : er * 0.1;
    const sadShut = !adult && shut ? curlSad(P) : 0;
    if (sadShut > 0) {
      const old5 = [
        [-w2, yy - bow3 * 0.15],
        [-w2 * 0.75, yy + bow3 * 0.325],
        [-w2 * 0.5, yy + bow3 * 0.8],
        [w2 * 0.1, yy + bow3],
        [w2, yy - bow3 * 0.1],
      ];
      const sadL = [
        [-w2 * 1, yy + 0.34 * er],
        [-w2 * 0.72, yy + 0.08 * er],
        [-w2 * 0.28, yy - 0.06 * er],
        [w2 * 0.32, yy - 0.1 * er],
        [w2 * 0.98, yy + 0.04 * er],
      ];
      out.push(
        M.line(
          old5.map((o, i) => T(lerp7(o[0], sadL[i][0], sadShut), lerp7(o[1], sadL[i][1], sadShut))),
          { key: kk('lid'), seed: sd('lid'), w: 3.3, p: 0.88 },
        ),
      );
      const tw = E5.smooth(clamp4((P.curl - 0.3) / 0.4, 0, 1));
      if (tw > 0.02) {
        const A = T(-0.35 * er, yy - 0.06 * er + 0.05 * er * tw),
          ha = R3.headAng,
          ca = Math.cos(ha),
          sa = Math.sin(ha),
          ts = (0.08 + 0.14 * tw) * er;
        const rt = (ox, oy) => [A[0] + (ox * ca - oy * sa) * ts, A[1] + (ox * sa + oy * ca) * ts];
        const drop = [
          rt(0, 0),
          rt(0.55, 1.3),
          rt(0.95, 2.25),
          rt(0.5, 2.9),
          rt(-0.45, 2.9),
          rt(-0.95, 2.25),
          rt(-0.5, 1.3),
        ];
        out.push(M.loop(drop, { key: 'calf.tear.c', seed: sd('tearc'), w: 2.6, p: 0.8, boil: 0.6 }));
      }
    } else
      out.push(
        M.line(
          [
            T(-w2, yy - bow3 * 0.15),
            T(-w2 * 0.5, yy + (shut ? bow3 * 0.8 : -bow3 * 0.5)),
            T(w2 * 0.1, yy + (shut ? bow3 : -bow3 * 0.6)),
            T(w2, yy - (shut ? bow3 * 0.1 : bow3 * 0.25)),
          ],
          { key: kk('lid'), seed: sd('lid'), w: adult ? 3.8 : 3.3, p: 0.88 },
        ),
      );
  }
  if (cover < 0.93) {
    const { rp: rp2, pc } = pupilGeom(R3, P, cover);
    const ringN = adult
      ? clamp4(Math.round((rp2 * P.s) / 1.5), 4, 14)
      : clamp4(Math.round((rp2 * P.s) / 1), 6, 26);
    const pts = pupilPath(pc, rp2, ringN, !adult);
    const c1 = Math.cos(-tilt),
      s1 = Math.sin(-tilt),
      c2 = Math.cos(tilt),
      s2 = Math.sin(tilt);
    const clipped = pts.map(([x, y]) => {
      const ux = x * c1 - y * s1;
      let uy = x * s1 + y * c1;
      if (cover > 0.02 && uy < yc + 1.5) uy = yc + 1.5;
      return F(ux * c2 - uy * s2, ux * s2 + uy * c2);
    });
    out.push(
      M.line(clipped, {
        key: kk('pupil'),
        seed: sd('pupil'),
        w: adult ? 2.6 : 2.8,
        p: 0.92,
        boil: 0.6,
      }),
    );
    const ic = F(pc[0] + 1.5, pc[1] + 2 + cover * er * 0.3);
    out.push({
      tool: 'wax',
      pts: [
        [ic[0] - 1.5, ic[1]],
        [ic[0] + 1.5, ic[1] + 1],
      ],
      w: er * 1.5 * (1 - cover * 0.35),
      p: 0.75,
      color: cx.col('tangerine'),
      z: -8,
      seed: sd('iris'),
      key: kk('iris'),
    });
    if (!adult && cover < 0.6) {
      const hs = F(pc[0] + Math.cos(CALF_GAP) * rp2 * 0.42, pc[1] + Math.sin(CALF_GAP) * rp2 * 0.42);
      out.push({
        tool: 'wax',
        pts: [
          [hs[0] - 0.6, hs[1]],
          [hs[0] + 0.6, hs[1] + 0.4],
        ],
        w: Math.max(6, er * 0.34),
        p: 0.9,
        color: cx.col('marigold'),
        z: 2,
        seed: sd('spark'),
        key: 'calf.spark',
      });
    }
  }
  if (adult) {
    const b = clamp4(P.brow, 0, 1.3);
    const hb = (u, v) => H3([S.head.eye[0] + u, S.head.eye[1] + v]);
    const rest = [
      [-0.105, -0.098],
      [-0.045, -0.122],
      [0.035, -0.126],
      [0.105, -0.098],
      [0.13, -0.078],
    ];
    const high = [
      [-0.12, -0.13],
      [-0.055, -0.235],
      [0.04, -0.295],
      [0.12, -0.245],
      [0.15, -0.195],
    ];
    const bw = rest.map((q, i) => hb(lerp7(q[0], high[i][0], b), lerp7(q[1], high[i][1], b)));
    out.push(
      M.line(bw, {
        key: 'brow',
        seed: sd('brow'),
        w: lerp7(4.2, 5.8, Math.min(1, b)),
        p: lerp7(0.85, 1, Math.min(1, b)),
      }),
    );
    if (b > 0.3) {
      const wv = clamp4((b - 0.3) / 0.55, 0, 1);
      out.push(
        M.line([hb(-0.085, -0.155), hb(-0.06, -0.178)], {
          seed: sd('wr1'),
          w: 2.4,
          p: 0.55,
          reveal: [0, wv],
        }),
      );
      out.push(
        M.line([hb(-0.04, -0.145), hb(-5e-3, -0.165), hb(0.025, -0.16)], {
          seed: sd('wr2'),
          w: 2.3,
          p: 0.5,
          reveal: [0, Math.max(0, wv * 1.3 - 0.3)],
        }),
      );
    }
    return;
  }
  const wr = P.worry,
    br = P.brow;
  const bl = -0.16 * er * br;
  const b0 = F(-0.82 * er, -1.36 * er + 0.24 * er * wr + bl),
    b1 = F(0 * er, -1.5 * er - 0.16 * er * wr + bl),
    b2 = F(0.86 * er, -1.36 * er - 0.62 * er * wr + bl * 1.2);
  out.push(
    M.line([b0, b1, b2], {
      key: 'calf.brow',
      seed: sd('brow'),
      w: lerp7(3.2, 4.6, clamp4(wr, 0, 1)),
      p: 0.85,
    }),
  );
  {
    const eyePx = er * px;
    const rf = clamp4(eyePx * 0.09, clamp4(4 + (P.s - 1), 4, 5.2), 12);
    const FR = [
      [-2.05, -0.2, 1],
      [-1.4, -0.08, 0.92],
      [-1.75, 0.52, 1.06],
    ];
    const u01 = (n, i) => M.hash(cx.inst, n, i) / 4294967296;
    FR.forEach(([dx, dy, k], i) => {
      const p = F((dx + (u01(701, i) - 0.5) * 0.1) * er, (dy + (u01(702, i) - 0.5) * 0.1) * er);
      const r = rf * k * (0.94 + 0.12 * u01(703, i));
      out.push(
        ...pressedDot(
          p[0],
          p[1],
          r,
          `calf.freckle.${i}`,
          sd('fr', i),
          1 / px,
          P.zoom > 1.25 && r >= 5.5,
        ),
      );
    });
  }
  const ch = F(1.85 * er, 1.05 * er);
  out.push({
    tool: 'wax',
    pts: [
      [ch[0] - 3, ch[1]],
      [ch[0] + 3, ch[1] + 1],
    ],
    w: er * 1.5,
    p: 0.5,
    color: cx.col('rose'),
    z: -8,
    seed: sd('blush'),
    key: 'calf.blush',
  });
}
function toWorld(P, p) {
  const sc = scaleOf(P);
  return [P.x + p[0] * sc.sx, P.y + p[1] * sc.sy];
}
function triceratops(pose = {}) {
  const P = norm2(pose);
  const sc = scaleOf(P);
  return M.xf(build2(P), { x: P.x, y: P.y, sx: Math.abs(sc.sx), sy: sc.sy, flip: P.flip });
}
function calf(pose = {}) {
  return triceratops({ ...pose, calf: true });
}
function anchors2(pose = {}) {
  const P = norm2(pose);
  const R3 = rig(P);
  const W = (p) => toWorld(P, p);
  let top = R3.rimW[0];
  for (const q of R3.rimW) if (q[1] < top[1]) top = q;
  return {
    eye: W(R3.eye),
    er: R3.er * P.s,
    nose: W(R3.H(R3.S.head.nostril)),
    mouth: W(R3.H(R3.S.head.mouth[0])),
    throat: W(R3.throat),
    head: W(R3.pivot),
    crown: W(top),
    horn: W(R3.H(R3.g.tip)),
    beak: W(R3.H(R3.S.head.beak[1])),
  };
}
var eyePos = (pose) => anchors2(pose).eye;
var nose = (pose) => anchors2(pose).nose;
var mouth = (pose) => anchors2(pose).mouth;
function faceBox(pose = {}) {
  const a = anchors2(pose);
  const c = [(a.eye[0] * 2 + a.nose[0]) / 3, (a.eye[1] * 2 + a.nose[1]) / 3 - 6 * (pose.s ?? 1)];
  return {
    x: c[0],
    y: c[1],
    r: Math.max(60 * (pose.s ?? 1), Math.hypot(a.nose[0] - a.eye[0], a.nose[1] - a.eye[1]) * 1.15),
  };
}
function eyeReflect(pose = {}, amount = 1) {
  const P = norm2({ ...pose, calf: true });
  const R3 = rig(P);
  const F = eyeFrame(R3);
  const er = R3.er;
  const sc = scaleOf(P);
  const a = clamp4(amount, 0, 1);
  const { cover, tilt } = eyeState(R3, P);
  const { rp: rp2, pc } = pupilGeom(R3, P, cover);
  const dxy = [Math.cos(CALF_GAP), Math.sin(CALF_GAP)],
    nrm = [-dxy[1], dxy[0]];
  const T = (q) => {
    const c = Math.cos(tilt),
      s = Math.sin(tilt);
    return F(q[0] * c - q[1] * s, q[0] * s + q[1] * c);
  };
  const along = (u) => {
    const t = lerp7(1.75, 0.02, u),
      bw = 0.1 * rp2 * Math.sin(Math.PI * u);
    return [pc[0] + dxy[0] * rp2 * t + nrm[0] * bw, pc[1] + dxy[1] * rp2 * t + nrm[1] * bw];
  };
  const seg2 = (u0, u1, m = 5) =>
    Array.from({ length: m + 1 }, (_, i) => T(along(lerp7(u0, u1, i / m))));
  const tail = clamp4(a / 0.8, 0, 1);
  const sd = (n) => M.hash(P.seed | 0, n);
  const ew = Math.max(1, er * Math.abs(sc.sx));
  const marks = [
    {
      tool: 'wax',
      pts: seg2(0, 1),
      w: clamp4(ew * 0.2, 7, 13),
      p: 0.95,
      color: 'scarlet',
      z: 3,
      reveal: [0, tail],
      seed: sd(4041),
      key: 'calf.reflect',
    },
    {
      tool: 'wax',
      pts: seg2(0.3, 1),
      w: clamp4(ew * 0.34, 9, 19),
      p: 1,
      color: 'scarlet',
      z: 3,
      reveal: [0, clamp4((tail - 0.3) / 0.7, 0, 1)],
      seed: sd(4042),
      key: 'calf.reflect.mid',
    },
    {
      tool: 'wax',
      pts: seg2(0.55, 1),
      w: clamp4(ew * 0.46, 11, 25),
      p: 1,
      color: 'tangerine',
      z: 4,
      reveal: [0, clamp4((tail - 0.55) / 0.45, 0, 1)],
      seed: sd(4043),
      key: 'calf.reflect.core',
    },
    {
      tool: 'wax',
      pts: [T(along(0.93)), T(along(1))],
      w: clamp4(ew * 0.52, 11, 26),
      p: 1,
      color: 'marigold',
      z: 5,
      alpha: a > 0.8 ? clamp4((a - 0.8) / 0.08, 0, 1) : 0,
      seed: sd(4044),
      key: 'calf.reflect.head',
    },
  ];
  if (a > 0.92) {
    const h = T(along(1));
    const rr = clamp4(ew * 0.36, 8, 17);
    marks.push(
      M.ellipse(h[0], h[1], rr, rr, {
        w: 2.6,
        p: 0.85,
        color: 'blue',
        z: 6,
        turns: 1.05,
        seed: sd(4045),
        key: 'calf.reflect.ring',
        alpha: clamp4((a - 0.92) / 0.06, 0, 1),
      }),
    );
  }
  return M.xf(marks, { x: P.x, y: P.y, sx: Math.abs(sc.sx), sy: sc.sy, flip: P.flip });
}
function snort(k, pose = {}) {
  const P = norm2(pose);
  const R3 = rig(P);
  const n0 = R3.H(R3.S.head.nostril);
  const dir = R3.headAng - 0.15;
  const out = [];
  [6, 13].forEach((t0, i) => {
    const age = k - t0;
    if (age < 0 || age > 14) return;
    const u = age / 14;
    const big = i ? 0.75 : 1;
    const d = 26 + 96 * E5.out(u) * big;
    const local = [n0[0] + Math.cos(dir) * d + (i ? 6 : 0), n0[1] + Math.sin(dir) * d - 26 * u - 6];
    const w = toWorld(P, local);
    out.push({ x: w[0], y: w[1], r: (30 + 38 * E5.out(u)) * big * P.s, a: 1 - u * u * u, k: age, i });
  });
  return out;
}
function snortMarks(k, pose = {}) {
  const P = norm2(pose);
  const marks = [];
  const dirx = P.flip ? -1 : 1;
  snort(k, pose).forEach((p) => {
    const r0 = p.r;
    const sdp = M.hash(P.seed | 0, 9100 + p.i * 7);
    const rnd = M.rng(sdp);
    const cloud = (cx, cy, r, n, ph) => {
      const pts = [];
      for (let j = 0; j <= n * 4; j++) {
        const t = j / (n * 4);
        const th = ph + t * TAU6 * 1.05;
        const rr = r * (0.74 + 0.3 * Math.abs(Math.sin(t * n * Math.PI))) * (0.94 + 0.12 * rnd());
        pts.push([cx + dirx * Math.cos(th) * rr * 1.12, cy + Math.sin(th) * rr * 0.88]);
      }
      return pts;
    };
    marks.push(
      M.line(cloud(p.x, p.y, r0, 6, p.i * 1.7), {
        w: 3.2,
        p: 0.68,
        alpha: p.a,
        seed: M.hash(sdp, 1),
        key: `snort.${p.i}.cloud`,
      }),
    );
    marks.push(
      M.line(cloud(p.x - dirx * r0 * 0.95, p.y + r0 * 0.28, r0 * 0.5, 5, 1 + p.i), {
        w: 2.8,
        p: 0.55,
        alpha: p.a * 0.9,
        seed: M.hash(sdp, 2),
        key: `snort.${p.i}.cloud2`,
      }),
    );
    const sp = [];
    for (let j = 0; j <= 14; j++) {
      const t = j / 14,
        a = 1.2 + t * 4.4,
        rad = r0 * (0.08 + 0.34 * t);
      sp.push([p.x + dirx * Math.cos(a) * rad, p.y + Math.sin(a) * rad]);
    }
    marks.push(
      M.line(sp, { w: 2.6, p: 0.5, alpha: p.a, seed: M.hash(sdp, 3), key: `snort.${p.i}.curl` }),
    );
    marks.push({
      tool: 'wax',
      pts: [
        [p.x - dirx * r0 * 0.7, p.y + r0 * 0.25],
        [p.x - dirx * r0 * 0.05, p.y - r0 * 0.05],
        [p.x + dirx * r0 * 0.7, p.y + r0 * 0.1],
      ],
      w: Math.max(16, r0 * 0.8),
      p: 0.34,
      color: 'grey',
      z: -6,
      alpha: p.a * 0.9,
      seed: M.hash(sdp, 4),
      key: `snort.${p.i}.dust`,
    });
    marks.push({
      tool: 'wax',
      pts: [
        [p.x - dirx * r0 * 0.4, p.y - r0 * 0.4],
        [p.x + dirx * r0 * 0.5, p.y - r0 * 0.3],
      ],
      w: Math.max(12, r0 * 0.55),
      p: 0.28,
      color: 'grey',
      z: -6,
      alpha: p.a * 0.8,
      seed: M.hash(sdp, 5),
      key: `snort.${p.i}.dust2`,
    });
  });
  const R3 = rig(P);
  const n0 = R3.H(R3.S.head.nostril);
  const dirHead = R3.headAng - 0.15;
  [6, 13].forEach((t0, i) => {
    const age = k - t0;
    if (age < 0 || age > 5) return;
    for (let j = 0; j < 3; j++) {
      const a = dirHead + (j - 1) * 0.42;
      const d0 = 10 + age * 3.5 + j,
        d1 = d0 + 13 - age;
      const A = toWorld(P, [n0[0] + Math.cos(a) * d0, n0[1] + Math.sin(a) * d0 - 2]);
      const B = toWorld(P, [n0[0] + Math.cos(a) * d1, n0[1] + Math.sin(a) * d1 - 2]);
      marks.push(
        M.line([A, B], {
          w: 2.6,
          p: 0.6,
          alpha: 1 - age / 6,
          seed: M.hash(P.seed | 0, 9140 + i * 5 + j),
          key: `snort.${i}.tick.${j}`,
        }),
      );
    }
  });
  [
    [6, 1],
    [13, 0.6],
  ].forEach(([t0, pw], i) => {
    if (k < t0 || k >= t0 + 11) return;
    const fx = toWorld(P, [R3.legs[1].sh.ankle[0] + 14, 0]);
    marks.push(
      ...dustRing({
        k: k - t0,
        x: fx[0],
        y: P.y + 4,
        r: 46 * P.s * pw,
        squash: 0.24,
        seed: 700 + (P.seed | 0) + i,
      }),
    );
  });
  return marks;
}
function sneezeAt(pose = {}) {
  return nose(pose);
}
function footfalls(k, opts = {}) {
  const len = opts.len ?? 30;
  const isCalf = !!opts.calf;
  const stride = opts.stride ?? 1;
  const S = isCalf ? CALF : ADULT;
  const cs = isCalf ? 0.5 : 1;
  const kk = Math.floor(k / 2) * 2;
  const out = [];
  for (const lg of LEGS) {
    const land = (Math.ceil((((1 - lg.off) % 1) * len) / 2) * 2) % len;
    if (((kk % len) + len) % len !== land) continue;
    const spec = lg.front ? S.legs.f : S.legs.h;
    const root = lg.front ? S.sh : S.hip;
    const x =
      root[0] +
      (lg.far ? (lg.front ? 14 : -12) * cs : 0) +
      (lg.front ? 6 : -2) * cs +
      spec.reach * stride * 0.5;
    out.push({ foot: lg.far ? 'far' : 'near', x, y: 0, k: kk, power: lg.front ? 1 : 0.75 });
  }
  return out;
}
var q2 = (k) => Math.floor(k / 2) * 2;
var cyc = (k, len) => ((k % len) + len) % len;
var act2 = (len, fn, extra = {}) => {
  fn.len = len;
  Object.assign(fn, extra);
  return fn;
};
var spr2 = (k, f = 14, d = 0.45) => E5.spring(k / 24, f, d);
function blinkAt3(k, period, at5) {
  const t = cyc(k - at5, period);
  return t === 0 ? 0.55 : t === 1 || t === 2 ? 1 : t === 3 ? 0.5 : 0;
}
var hit = (tt, a = 3.8, w = 0.36) =>
  tt >= 0 ? Math.exp(-tt / a) * Math.cos(w * tt) : tt > -4 ? -0.3 * Math.sin((Math.PI * -tt) / 4) : 0;
var actions5 = {};
function walkPose(k, len, o, calfMode) {
  const kk = q2(k);
  const ph = cyc(kk, len) / len;
  const thud = o.thud ?? 1;
  const Df = (calfMode ? 4.6 : 13) * thud,
    Dh = (calfMode ? 3.4 : 9.5) * thud;
  let bob = 0,
    nod = 0,
    flop = 0,
    pitch = 0,
    whip = 0;
  for (const lg of LEGS) {
    const tau = ((ph + lg.off) % 1) * len;
    const tt = tau < len * 0.5 ? tau : tau - len;
    const far = lg.far ? 0.6 : 1;
    const D = (lg.front ? Df : Dh) * far;
    bob += D * hit(tt);
    if (lg.front) {
      nod += far * hit(tt - 3);
      flop += far * hit(tt - 3.5, 4.2, 0.42);
      pitch += far * hit(tt - 1);
    } else {
      whip += far * hit(tt - 2, 4.4, 0.4);
      pitch -= 0.5 * far * hit(tt - 1);
    }
  }
  const rock2 = Math.sin(TAU6 * ph * 2) * (calfMode ? 0.5 : 1.2);
  const ta = (p) => Math.sin(TAU6 * (ph - p));
  return {
    walk: ph,
    stride: o.stride ?? 1,
    bob: bob + rock2,
    headAng: (calfMode ? 0.05 : 0.05) * nod * thud + (o.headAng ?? 0),
    pitch: (calfMode ? 0.014 : 0.011) * pitch * thud,
    perk: clamp4((o.perk ?? 0.1) - 0.5 * thud * flop, -0.5, 1),
    tailA: 0.1 * ta(0.08) + 0.03 * whip * thud,
    tailB: 0.13 * ta(0.2) + 0.07 * whip * thud,
    tailC: 0.15 * ta(0.32) + 0.1 * whip * thud,
    lower: o.lower ?? 0,
  };
}
var travelOf = (speed) => (k) => speed * q2(k);
var REACH_A = ADULT.legs.h.reach;
var REACH_C = CALF.legs.h.reach;
actions5.stomp = act2(
  30,
  (k, o = {}) => ({
    ...walkPose(k, 30, { thud: 1.1, ...o }, false),
    brow: o.brow ?? 0,
    jaw: 0,
    blink: blinkAt3(k, 96, 61),
  }),
  { speed: REACH_A / (WALK_D * 30), travel: travelOf(REACH_A / (WALK_D * 30)) },
);
actions5.walk = act2(
  36,
  (k, o = {}) => ({
    ...walkPose(k, 36, { thud: 0.7, ...o }, false),
    brow: o.brow ?? 0,
    jaw: 0,
    blink: blinkAt3(k, 110, 70),
  }),
  { speed: REACH_A / (WALK_D * 36), travel: travelOf(REACH_A / (WALK_D * 36)) },
);
actions5.idle = act2(48, (k, o = {}) => {
  const ph = cyc(q2(k), 48) / 48;
  return {
    bob: 1.6 * Math.sin(TAU6 * ph),
    tailA: 0.04 * Math.sin(TAU6 * (ph - 0.05)),
    tailB: 0.06 * Math.sin(TAU6 * (ph - 0.15)),
    tailC: 0.08 * Math.sin(TAU6 * (ph - 0.25)),
    perk: 0.06 + 0.04 * Math.sin(TAU6 * (ph - 0.2)),
    blink: blinkAt3(k, 96, 40),
    brow: o.brow ?? 0,
    lower: o.lower ?? 0,
    headAng: 0.015 * Math.sin(TAU6 * (ph - 0.1)),
  };
});
actions5.lowerHorns = act2(16, (k, o = {}) => {
  const to = o.to ?? 1;
  let lower;
  if (k < 4) lower = -0.22 * to * E5.smooth(k / 4);
  else lower = lerp7(-0.22 * to, to, E5.outBack(clamp4((k - 4) / 8, 0, 1), 1.7));
  const dip = E5.smooth(clamp4((k - 4) / 8, 0, 1));
  return {
    lower,
    bob:
      8 * dip * (k > 10 ? 1 - 0.5 * E5.smooth((k - 10) / 6) : 1) - 3 * (k < 4 ? E5.smooth(k / 4) : 0),
    pitch: 0.03 * dip,
    tailA: 0.05 * dip,
    tailB: 0.09 * dip,
    brow: o.brow ?? 0,
    perk: 0.1 + 0.25 * Math.max(0, spr2(k - 6, 16, 0.3) - 1) + 0,
    stride: 0,
  };
});
actions5.browRaise = act2(18, (k, o = {}) => {
  const to = o.to ?? 1;
  let b = to * E5.outBack(clamp4(k / 6, 0, 1), 2.2);
  if (k > 8) b += 0.035 * Math.sin(k * 1.9) * Math.exp(-(k - 8) / 40) * to;
  if (o.release && k > o.release) b = lerp7(b, o.settle ?? 0.25, E5.smooth((k - o.release) / 8));
  return {
    brow: clamp4(b, 0, 1.3),
    bob: 0.8 * Math.sin(k / 6),
    headAng: -0.02 * E5.smooth(clamp4(k / 6, 0, 1)),
    stride: 0,
    blink: 0,
    look: [0.5, -0.1],
  };
});
actions5.snort = act2(
  30,
  (k, o = {}) => {
    const inhale = E5.smooth(clamp4(k / 5, 0, 1));
    const dec2 = (t, a = 4, w = 0.5) => (t < 0 ? 0 : Math.exp(-t / a) * Math.cos(t * w));
    const rel = k < 20 ? 1 : 1 - E5.smooth((k - 20) / 10);
    const s1 = dec2(k - 6, 5, 0.42),
      s2 = dec2(k - 13, 3.5, 0.5);
    return {
      brow: (o.brow ?? 1) * inhale * (k < 24 ? 1 : 1 - 0.3 * E5.smooth((k - 24) / 6)),
      headAng: k < 6 ? -0.13 * inhale : 0.26 * s1 + 0.13 * s2 - 0.012 * E5.smooth((k - 6) / 8) * rel,
      bob: k < 6 ? -4.5 * inhale : 14 * s1 + 8 * s2,
      pitch: k < 6 ? -0.012 * inhale : 0.03 * s1 + 0.015 * s2,
      tailA: 0.08 * (k >= 6 ? 1 - E5.smooth((k - 6) / 10) : 0),
      tailB: 0.14 * spr2(k - 8, 18, 0.3) * rel,
      tailC: 0.2 * spr2(k - 10, 18, 0.3) * rel,
      perk: k < 6 ? 0.05 + 0.18 * inhale : 0.05 + 0.75 * Math.max(0, s1) + 0.35 * Math.max(0, s2),
      stride: 0,
      blink: blinkAt3(k, 200, 24),
    };
  },
  { puffs: [6, 13] },
);
actions5.chew = act2(12, (k) => {
  const ph = cyc(q2(k), 12) / 12;
  return {
    jaw: 0.12 + 0.16 * (0.5 - 0.5 * Math.cos(TAU6 * ph)),
    cheek: 0.5 - 0.5 * Math.cos(TAU6 * (ph - 0.1)),
    headAng: 0.02 * Math.sin(TAU6 * ph),
    lower: 0.05,
    smile: 0.1,
    stride: 0,
  };
});
actions5.calfWalk = act2(
  24,
  (k, o = {}) => ({
    ...walkPose(k, 24, { thud: 1, perk: 0.2, lower: o.lower ?? 0.1, ...o }, true),
    sag: o.sag ?? 0,
    smile: 0.4,
    look: [0.4, 0],
    blink: blinkAt3(k, 80, 44),
    ash: o.ash ?? 0,
  }),
  { speed: REACH_C / (WALK_D * 24), travel: travelOf(REACH_C / (WALK_D * 24)) },
);
actions5.graze = act2(16, (k, o = {}) => {
  const kk = q2(k);
  const ph = cyc(kk, 16) / 16;
  const c = 0.5 - 0.5 * Math.cos(TAU6 * ph);
  return {
    lower: 0.95 + 0.02 * Math.sin(TAU6 * ph * 2),
    jaw: 0.08 + 0.34 * c,
    cheek: 0.5 - 0.5 * Math.cos(TAU6 * (ph - 0.15)),
    headAng: 0.035 * Math.sin(TAU6 * (ph - 0.1)),
    perk: 0.22 + 0.12 * Math.sin(TAU6 * (ph - 0.25)),
    bob: 0.9 * Math.sin(TAU6 * ph),
    sag: 0.18,
    smile: 0.7,
    brow: 0.05 * Math.sin(TAU6 * (ph - 0.3)),
    look: [0.65, 0.55],
    food: o.food ?? 1,
    fernSw: 0.3 * Math.sin(TAU6 * ph * 2 + 0.6),
    tailA: 0.1 * Math.sin(TAU6 * (kk / 44)),
    tailB: 0.13 * Math.sin(TAU6 * ((kk - 4) / 44)),
    tailC: 0.16 * Math.sin(TAU6 * ((kk - 8) / 44)),
    blink: blinkAt3(k, 72, 40),
    stride: 0,
    ash: o.ash ?? 0,
  };
});
var grazePose = (k, o) => actions5.graze(k, o);
actions5.lookUp = act2(20, (k, o = {}) => {
  const k0 = o.k0 ?? 6;
  const g0 = grazePose(k < 4 ? k0 + k : k0 + 4, o);
  const t = clamp4((k - 4) / 12, 0, 1);
  const e = E5.outBack(t, 1.5);
  const pk = clamp4((k - 6) / 8, 0, 1);
  return {
    ...g0,
    lower: lerp7(0.95, -0.55, e),
    jaw: k < 4 ? g0.jaw : lerp7(g0.jaw, 0.36, E5.smooth((k - 4) / 3)),
    cheek: k < 4 ? g0.cheek : 0.3,
    perk: lerp7(0.3, 1, E5.outBack(pk, 2.2)),
    look: [
      lerp7(0.65, 0.3, E5.smooth(clamp4((k - 6) / 6, 0, 1))),
      lerp7(0.55, -0.85, E5.smooth(clamp4((k - 6) / 6, 0, 1))),
    ],
    sag: lerp7(0.18, 0, E5.smooth(clamp4((k - 5) / 5, 0, 1))),
    brow: 0.55 * E5.smooth(clamp4((k - 6) / 5, 0, 1)),
    smile: lerp7(0.7, -0.05, E5.smooth(clamp4((k - 4) / 6, 0, 1))),
    bob:
      lerp7(g0.bob, 0, E5.smooth(clamp4((k - 4) / 4, 0, 1))) -
      3 * Math.sin(Math.PI * clamp4((k - 4) / 12, 0, 1)),
    fernSw: lerp7(g0.fernSw, -0.1, E5.smooth(clamp4((k - 4) / 6, 0, 1))),
    tailA: g0.tailA * (1 - pk),
    tailB: g0.tailB * (1 - pk) + 0.05 * pk,
    tailC: g0.tailC * (1 - pk) + 0.1 * pk,
    blink: 0,
    food: lerp7(o.food ?? 1, 0.72, E5.smooth(clamp4((k - 4) / 12, 0, 1))),
  };
});
actions5.watchSky = act2(36, (k, o = {}) => {
  const ph = cyc(q2(k), 48) / 48;
  const lk0 = actions5.lookUp(20, o);
  return {
    ...lk0,
    jaw: lerp7(0.36, 0.5, E5.smooth(clamp4(k / 14, 0, 1))),
    bob: 0.7 * Math.sin(TAU6 * ph),
    worry: 0.75 * E5.smooth(clamp4((k - 4) / 24, 0, 1)),
    look: [0.28 + 0.05 * Math.sin(k / 9), -0.9],
    food: 0,
    leaf: E5.inOutSine(clamp4(k / 36, 0, 1)),
    tailA: 0,
    tailB: 0.04,
    tailC: 0.08,
    blink: 0,
  };
});
var SAD_SEGS = [
  [0, 24, 'walk'],
  [24, 36, 'look1'],
  [36, 60, 'walk'],
  [60, 72, 'look2'],
];
var SAD_STEP = 1 / 30;
function sadWalkState(k) {
  const cycle = Math.floor(k / 72),
    t = cyc(k, 72);
  let walked = cycle * 48;
  for (const [a, b, kind] of SAD_SEGS) {
    if (t >= b) {
      if (kind === 'walk') walked += b - a;
    } else if (t > a && kind === 'walk') walked += t - a;
  }
  return { walked, t };
}
actions5.sadWalk = act2(
  72,
  (k, o = {}) => {
    const kk = q2(k);
    const { walked, t } = sadWalkState(kk);
    const moving = SAD_SEGS.some(([a, b, kind]) => kind === 'walk' && t >= a && t < b);
    const ramp3 = (() => {
      let m = 0;
      for (const [a, b, kind] of SAD_SEGS)
        if (kind === 'walk')
          m = Math.max(m, E5.smooth(clamp4((t - a) / 4, 0, 1)) * E5.smooth(clamp4((b - t) / 5, 0, 1)));
      return m;
    })();
    const ph = walked * SAD_STEP;
    const lookA = t >= 24 && t < 36 ? (t - 24) / 12 : t >= 60 ? (t - 60) / 12 : -1;
    let look = [0.45, 0.1],
      headLift = 0,
      perk = 0.1,
      worry = 0.8,
      jaw = 0.02,
      hAng = 0,
      sink = 0;
    if (lookA >= 0) {
      const sweep2 = Math.sin(lookA * Math.PI * 2 * 1.25);
      look = [0.25 + 0.65 * sweep2, -0.15 - 0.35 * Math.sin(Math.PI * lookA)];
      headLift = E5.bump(lookA);
      perk = 0.1 + 0.35 * E5.bump(lookA);
      worry = 0.8 + 0.2 * E5.bump(lookA);
      hAng = -0.04 * E5.bump(lookA);
      sink =
        2.6 *
        E5.smooth(clamp4(lookA * 5, 0, 1)) *
        (1 - 0.6 * E5.smooth(clamp4((lookA - 0.8) * 5, 0, 1)));
    }
    let bob = 0,
      nod = 0,
      drag = 0;
    for (const lg of LEGS) {
      const tau = ((ph + lg.off) % 1) / SAD_STEP;
      const tt = tau < 15 ? tau : tau - 30;
      const far = lg.far ? 0.6 : 1;
      bob += (lg.front ? 5.4 : 3.8) * far * hit(tt, 4.2, 0.32);
      if (lg.front) nod += far * hit(tt - 3, 4.4, 0.34);
      else drag += far * hit(tt - 2, 4.4, 0.34);
    }
    bob *= ramp3;
    return {
      walk: ph,
      stride: 0.75 * ramp3,
      lower: 0.72 - 0.5 * headLift + 0.03 * nod * ramp3,
      headAng: hAng + 0.045 * nod * ramp3,
      bob: bob + sink + 0.5 * Math.sin(TAU6 * ph * 2) * ramp3,
      sag: 0.42,
      worry,
      smile: -0.9,
      perk: perk - 0.12 * nod * ramp3,
      look,
      jaw,
      tailA: 0.03 * Math.sin(kk / 12) - 0.03 * drag * ramp3,
      tailB: -0.16 + 0.04 * Math.sin((kk - 4) / 12) - 0.05 * drag * ramp3,
      tailC: -0.26 + 0.05 * Math.sin((kk - 8) / 12) - 0.06 * drag * ramp3,
      blink: blinkAt3(k, 70, 30),
      moving,
      ash: o.ash ?? 0,
    };
  },
  { travel: (k) => sadWalkState(Math.floor(k / 2) * 2).walked * 0.9 },
);
actions5.sneeze = act2(
  20,
  (k, o = {}) => {
    const inh = E5.smooth(clamp4((k - 2) / 6, 0, 1));
    const snap = k >= 9 ? 1 : 0;
    const rec = clamp4((k - 11) / 9, 0, 1);
    const sq3 = snap ? (k < 12 ? 1 : 1 - E5.outBack(rec, 2.6)) : 0;
    const stretch = inh * (1 - snap);
    return {
      lower: snap ? lerp7(0.5, 0.08, E5.smooth(rec)) : lerp7(0, -0.55, inh),
      headDx: snap ? lerp7(8, 0, E5.smooth(rec)) : -5 * inh,
      jaw: snap ? lerp7(0.8, 0.05, E5.smooth(clamp4((k - 12) / 6, 0, 1))) : 0.5 * inh,
      blink: snap ? lerp7(1, 0.55, E5.smooth(clamp4((k - 14) / 6, 0, 1))) : Math.max(0.15, 0.95 * inh),
      sy: 1 + 0.06 * stretch - 0.14 * Math.max(0, sq3),
      sx: 1 - 0.03 * stretch + 0.09 * Math.max(0, sq3),
      perk: snap ? lerp7(-0.4, 0.2, E5.smooth(clamp4((k - 11) / 9, 0, 1))) : 1 * inh,
      tailA: 0.1 * stretch,
      tailB: 0.2 * stretch - 0.2 * snap * (1 - rec),
      tailC: 0.3 * stretch - 0.3 * snap * (1 - rec),
      worry: 0.5,
      sag: 0.4 + 0.3 * snap,
      smile: -0.4,
      bob: -1.5 * stretch,
      look: [0.2, snap ? 0.4 : -0.3],
      stride: 0,
      ash: o.ash ?? 0.2,
    };
  },
  { puff: 9 },
);
actions5.lieDown = act2(36, (k, o = {}) => {
  const ant = E5.smooth(clamp4(k / 5, 0, 1));
  const kn = E5.inOut(clamp4((k - 4) / 11, 0, 1));
  const fo = E5.inOut(clamp4((k - 10) / 12, 0, 1));
  const cu = E5.inOut(clamp4((k - 16) / 19, 0, 1));
  const settle = k > 30 ? 0.7 * Math.sin(((k - 30) / 6) * Math.PI) : 0;
  const wide = E5.bump(clamp4((k - 12) / 14, 0, 1));
  const round = k > 26 ? E5.outBack(clamp4((k - 26) / 10, 0, 1), 2) : 0;
  const start = o.from || {};
  return {
    kneel: kn,
    fold: fo,
    curl: cu,
    crouch: 12 * kn + 18 * fo,
    lower: lerp7(start.lower ?? 0.72, 1, ant),
    sag: lerp7(start.sag ?? 0.75, 1, ant),
    worry: 0.6,
    smile: -0.5,
    perk: lerp7(0.1, 0, ant),
    look: [0.3, lerp7(0, 0.7, ant)],
    blink: E5.smooth(clamp4((k - 14) / 12, 0, 1)),
    tailA: 0.1 * fo,
    tailB: 0.35 * fo,
    tailC: 0.6 * fo,
    bob: 0,
    sy: 1 - 0.05 * wide + 0.03 * round * (1 - Math.min(1, settle)) - 0.02 * settle,
    sx: 1 + 0.06 * wide - 0.04 * round * 0.5,
    stride: 0,
    ash: o.ash ?? 0.2,
  };
});
actions5.curled = act2(48, (k, o = {}) => {
  const ph = cyc(q2(k), 48) / 48;
  return {
    kneel: 1,
    fold: 1,
    curl: 1,
    crouch: 30,
    lower: 1,
    sag: 1,
    blink: 1,
    smile: -0.3,
    worry: 0.5,
    bob: 0,
    sy: 1 + 0.012 * Math.sin(TAU6 * ph),
    sx: 1 - 6e-3 * Math.sin(TAU6 * ph),
    stride: 0,
    ash: o.ash ?? 0.4,
    perk: 0,
  };
});
actions5.calfIdle = act2(48, (k, o = {}) => {
  const ph = cyc(q2(k), 48) / 48;
  return {
    bob: 0.9 * Math.sin(TAU6 * ph),
    tailA: 0.1 * Math.sin(TAU6 * (ph - 0.05) * 2),
    tailB: 0.14 * Math.sin(TAU6 * (ph - 0.12) * 2),
    tailC: 0.18 * Math.sin(TAU6 * (ph - 0.2) * 2),
    perk: 0.2 + 0.1 * Math.sin(TAU6 * (ph - 0.2)),
    look: [0.5 * Math.sin(TAU6 * ph), 0.1],
    blink: blinkAt3(k, 72, 30),
    smile: 0.6,
    lower: o.lower ?? 0.1,
    sag: 0.05,
    ash: o.ash ?? 0,
  };
});
actions5.blink = act2(4, (k) => ({ blink: blinkAt3(k, 100, 0) }));
var _kit = {
  legShape,
  footAt,
  smoothPts,
  rotP,
  mixHex,
  WALK_D,
  removeLoops,
  runsOutside,
  pip,
  densify: densify2,
};

// still-here/creatures/hadrosaur.js
var E6 = M.ease;
var TAU7 = Math.PI * 2;
var {
  legShape: legShape2,
  footAt: footAt2,
  smoothPts: smoothPts2,
  rotP: rotP2,
  runsOutside: runsOutside2,
  pip: pip2,
  WALK_D: WALK_D2,
} = _kit;
var clamp5 = (x, a, b) => (x < a ? a : x > b ? b : x);
var lerp8 = (a, b, t) => a + (b - a) * t;
var lerpv2 = (a, b, t) => [lerp8(a[0], b[0], t), lerp8(a[1], b[1], t)];
var addv2 = (a, b) => [a[0] + b[0], a[1] + b[1]];
var subv2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
var mulv2 = (a, k) => [a[0] * k, a[1] * k];
var unit2 = (a) => {
  const l = Math.hypot(a[0], a[1]) || 1;
  return [a[0] / l, a[1] / l];
};
var SIZE = { w: 360, h: 165 };
var DEF3 = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  seed: 0,
  up: 0,
  walk: 0,
  stride: 0,
  bob: 0,
  pitch: 0,
  jaw: 0,
  blink: 0,
  look: [0.3, 0],
  neckSw: 0,
  headAng: 0,
  tailA: 0,
  tailB: 0,
  tailC: 0,
  hue: 0,
  lod: 0,
};
var HUES = [
  { back: 'umber', body: 'marigold', belly: 'marigold' },
  { back: 'tangerine', body: 'marigold', belly: 'marigold' },
  { back: 'umber', body: 'umber', belly: 'marigold', light: true },
  { back: 'deep', body: 'teal', belly: 'sky' },
];
var HIP = [-34, -94];
var SH = [42, -86];
var N0 = [62, -114];
var NSEG = 6;
var NLEN = 17.5;
var NECK_DOWN = [-0.25, 0.25, 0.6, 0.9, 1.05, 1.1];
var NECK_UP = [-1.3, -1.15, -0.85, -0.45, -0.1, 0.2];
var HEAD_DOWN = 0.9;
var HEAD_UP = 0.42;
var LEGS2 = [
  { id: 0, front: false, far: false, off: 0 },
  { id: 1, front: true, far: false, off: 0.25 },
  { id: 2, front: false, far: true, off: 0.5 },
  { id: 3, front: true, far: true, off: 0.75 },
];
var LEG = {
  h: { l1: 48, l2: 44, fh: 13, w: [28, 17, 12], toe: 14, reach: 40, bend: 1 },
  f: { l1: 42, l2: 38, fh: 11, w: [17, 11, 9], toe: 11, reach: 36, bend: -1 },
  lift: 24,
};
var HEAD_TOP = [
  [-9, -14],
  [6, -19],
  [22, -19],
  [38, -15],
  [50, -11],
  [59, -15],
  [69, -19],
  [77, -15],
  [81, -7],
  [81, 3],
];
var HEAD_JAW = [
  [79, 11],
  [72, 17],
  [62, 17],
  [52, 12],
  [40, 16],
  [24, 20],
  [8, 20],
  [-4, 16],
];
var HEAD_MOUTH = [
  [80, 6],
  [66, 9],
  [50, 9],
  [34, 12],
  [18, 11],
];
var HEAD_CHEEK = [
  [14, 3],
  [19, 10],
  [28, 14],
];
var HS = 1.32;
function rig2(P) {
  const R3 = { P };
  const up = clamp5(P.up, 0, 1);
  const dy = P.bob;
  const T = (p) => (P.pitch ? rotP2(p, [0, -90], P.pitch) : p);
  const hip = T([HIP[0], HIP[1] + dy]);
  const sh = T([SH[0], SH[1] + dy]);
  const n0 = T([N0[0], N0[1] + dy]);
  const heads = NECK_DOWN.map(
    (d, i) =>
      lerp8(d, NECK_UP[i], E6.inOutSine(up)) + P.neckSw * (0.4 + 0.6 * (i / (NSEG - 1))) + P.pitch,
  );
  const nc = [n0];
  for (let i = 0; i < NSEG; i++)
    nc.push([nc[i][0] + Math.cos(heads[i]) * NLEN, nc[i][1] + Math.sin(heads[i]) * NLEN]);
  const nd = [],
    nv = [];
  for (let i = 0; i <= NSEG; i++) {
    const a = nc[Math.max(0, i - 1)],
      b = nc[Math.min(NSEG, i + 1)];
    const t3 = unit2(subv2(b, a));
    const nx = t3[1],
      ny = -t3[0];
    const t = i / NSEG;
    const th = lerp8(34, 13.5, Math.pow(t, 0.75));
    nd.push([nc[i][0] + nx * th, nc[i][1] + ny * th]);
    nv.push([nc[i][0] - nx * th * 0.92, nc[i][1] - ny * th * 0.92]);
  }
  R3.neck = { nc, nd, nv };
  const hAng = lerp8(HEAD_DOWN, HEAD_UP, E6.inOutSine(up)) + P.headAng + P.pitch + P.neckSw * 0.2;
  const hp = nc[NSEG];
  const ca = Math.cos(hAng),
    sa = Math.sin(hAng);
  const H3 = (p) => [hp[0] + (p[0] * ca - p[1] * sa) * HS, hp[1] + (p[0] * sa + p[1] * ca) * HS];
  R3.H = H3;
  R3.hAng = hAng;
  const ja = P.jaw * 0.42;
  const hinge = [6, 8];
  const jr = (p) => {
    const w = clamp5((p[0] - 4) / 24, 0, 1);
    return rotP2(p, hinge, ja * w);
  };
  R3.headTop = HEAD_TOP.map(H3);
  R3.headJaw = HEAD_JAW.map((p) => H3(jr(p)));
  R3.mouth = HEAD_MOUTH.map((p, i) => {
    const q = jr(p);
    return H3(i === HEAD_MOUTH.length - 1 ? [q[0], q[1] - 1.5] : q);
  });
  R3.cheek = HEAD_CHEEK.map(H3);
  R3.eye = H3([27, -6]);
  R3.nostril = H3([61, -9]);
  R3.bill = H3([81, 0]);
  const tb = T([-64, -110 + dy]);
  const tcs = [tb];
  {
    const seg2 = [24, 23, 22, 21, 20, 19];
    const bends = [0, -0.03, -0.03, -0.01, 0.02, 0.05, 0.06];
    let a = Math.PI - 0.07 + P.pitch,
      p = tb;
    for (let i = 0; i < seg2.length; i++) {
      a += bends[i] + (i === 0 ? P.tailA : i < 4 ? P.tailB * 0.4 : P.tailC * 0.45);
      p = [p[0] + Math.cos(a) * seg2[i], p[1] + Math.sin(a) * seg2[i]];
      tcs.push(p);
    }
  }
  const n = tcs.length;
  const tdor = [],
    tven = [];
  let tipT = [-1, 0];
  for (let i = 0; i < n; i++) {
    const a = tcs[Math.max(0, i - 1)],
      b = tcs[Math.min(n - 1, i + 1)];
    const t3 = unit2(subv2(b, a));
    const nx = t3[1],
      ny = -t3[0];
    const t = i / (n - 1);
    const hh = 8 + 18 * Math.pow(1 - Math.pow(t, 1.6), 0.9);
    tven.push([tcs[i][0] + nx * hh, tcs[i][1] + ny * hh]);
    tdor.push([tcs[i][0] - nx * hh, tcs[i][1] - ny * hh]);
    if (i === n - 1) tipT = t3;
  }
  {
    const e = tcs[n - 1],
      hh = 8,
      nn = [tipT[1], -tipT[0]];
    R3.tailCap = [
      addv2(e, addv2(mulv2(nn, hh * 0.9), mulv2(tipT, hh * 0.5))),
      addv2(e, mulv2(tipT, hh * 1.25)),
      addv2(e, addv2(mulv2(nn, -hh * 0.9), mulv2(tipT, hh * 0.5))),
    ];
  }
  R3.tail = { tcs, tdor, tven };
  R3.legs = [];
  for (const lg of LEGS2) {
    const spec = lg.front ? LEG.f : LEG.h;
    const root0 = lg.front ? sh : hip;
    const ft = footAt2(P.walk + lg.off, spec.reach, P.stride, LEG.lift);
    const farX = lg.far ? (lg.front ? 12 : -10) : 0;
    const rootX = root0[0] + farX;
    const ankle = [rootX + ft.dx + (lg.front ? 4 : -2), -spec.fh - ft.h];
    const tilt = ft.air ? 0.2 * Math.sin(Math.PI * clamp5(ft.u, 0, 1)) : 0;
    const shape = legShape2(null, spec, [rootX, root0[1] - 4], ankle, spec.bend, tilt);
    R3.legs.push({ ...lg, spec, sh: shape, ft });
  }
  const back = [
    [14, -153],
    [-16, -166],
    [-46, -169],
    [-68, -152],
    [-76, -132],
  ].map((p) => T([p[0], p[1] + dy]));
  const belly = [
    [-74, -84],
    [-42, -60],
    [6, -50],
    [48, -66],
  ].map((p) => T([p[0], p[1] + dy]));
  R3.back = back;
  R3.belly = belly;
  R3.contour = [
    ...R3.headTop.slice().reverse(),
    ...nd.slice().reverse(),
    ...back,
    ...tdor,
    ...R3.tailCap,
    ...tven.slice().reverse(),
    ...belly,
    ...nv,
    ...R3.headJaw.slice().reverse(),
  ];
  return R3;
}
function bellyFn(R3) {
  const pts = smoothPts2([...R3.tail.tven.slice(0, 3).reverse(), ...R3.belly, R3.neck.nv[0]], 30).sort(
    (a, b) => a[0] - b[0],
  );
  return (x) => {
    if (x <= pts[0][0]) return pts[0][1];
    if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
    for (let i = 0; i < pts.length - 1; i++)
      if (x <= pts[i + 1][0])
        return lerp8(pts[i][1], pts[i + 1][1], (x - pts[i][0]) / (pts[i + 1][0] - pts[i][0] || 1));
    return pts[pts.length - 1][1];
  };
}
function legStrokes(R3) {
  const bAt = bellyFn(R3);
  const inside = (p) => p[1] < bAt(p[0]) + 2;
  return R3.legs.map((l) => {
    const s = l.sh;
    const bk = s.back.slice(),
      fr = s.front.slice();
    while (bk.length > 3 && inside(bk[0])) bk.shift();
    while (fr.length > 3 && inside(fr[0])) fr.shift();
    return { l, pts: [...bk, ...s.foot, ...fr.slice().reverse()] };
  });
}
function build3(P) {
  const R3 = rig2(P);
  const inst = M.hash(P.seed | 0, 2027);
  const sd = (n, i = 0) => M.hash(inst, M.hashStr(n), i);
  const lod = clamp5(P.lod, 0, 1);
  const hue = HUES[(((P.hue | 0) % 4) + 4) % 4];
  const out = [];
  const wBp = lerp8(3.2, 2.2, lod),
    pBp = lerp8(0.76, 0.46, lod);
  const bp7 = (name, pts, o = {}) =>
    out.push(M.line(pts, { key: `had.${name}`, seed: sd(name), w: wBp, p: pBp, ...o }));
  const bpx = (name, pts, o = {}) =>
    out.push(M.line(pts, { seed: sd(name), w: wBp * 0.8, p: pBp * 0.7, ...o }));
  const wx3 = (name, pts, o = {}) =>
    out.push({ tool: 'wax', pts, seed: sd(name), w: 26, p: 0.5, z: -10, ...o });
  const scrib = (name, poly2, o = {}) =>
    out.push(...M.scribble(poly2, { seed: sd(name), z: -10, ...o }));
  const hatch2 = (name, poly2, o = {}) => out.push(...M.hatch(poly2, { seed: sd(name), ...o }));
  const rr = M.rng(sd('layout'));
  const bAt = bellyFn(R3);
  const poly = smoothPts2(R3.contour, 70, true);
  let cx0 = 0,
    cy0 = 0;
  poly.forEach((p) => {
    cx0 += p[0];
    cy0 += p[1];
  });
  cx0 /= poly.length;
  cy0 /= poly.length;
  const inner = poly.map((p) => [cx0 + (p[0] - cx0) * 0.92, cy0 + (p[1] - cy0) * 0.92]);
  scrib('waxBody', inner, {
    color: hue.body,
    w: 34,
    gap: 30,
    angle: 14,
    p: lerp8(hue.light ? 0.3 : 0.5, 0.3, lod),
    off: [4, 4],
    coverage: 0.9,
  });
  if (lod < 0.9) {
    const bk = [...R3.back.slice().reverse(), ...R3.tail.tdor.slice(0, 5)];
    const sp = smoothPts2(bk, 40);
    const stripes = lod < 0.5 ? 5 : 3;
    for (let i = 0; i < stripes; i++) {
      const t = 0.1 + (0.8 * i) / Math.max(1, stripes - 1) + 0.04 * (rr() - 0.5);
      const q = sp[Math.min(sp.length - 1, Math.floor(t * (sp.length - 1)))];
      const len = 24 + 12 * rr() - i * 1.5;
      wx3(
        `stripe${i}`,
        [
          [q[0] + 3, q[1] + 6],
          [q[0] - 5 + i + 3 * rr(), q[1] + 6 + len],
        ],
        { color: hue.back, w: 10 + 3 * rr(), p: 0.45, z: -9 },
      );
    }
    wx3(
      'waxBelly',
      smoothPts2(R3.belly, 8)
        .slice(1, 7)
        .map((p) => [p[0], p[1] - 12]),
      { color: hue.belly, w: 24, p: 0.42, z: -9 },
    );
    wx3('waxBill', [R3.H([66, -2]), R3.H([76, 2])], {
      color: hue.back === 'deep' ? 'sky' : 'tangerine',
      w: 12,
      p: 0.42,
      z: -8,
    });
  }
  for (const l of R3.legs) {
    if (lod > 0.8 && l.far) continue;
    const r = M.rng(sd('legw', l.id));
    const s = l.sh;
    const w1 = l.spec.w[1] * 2;
    if (l.far) {
      let i0 = 0;
      while (i0 < s.cl.length - 3 && s.cl[i0][1] < bAt(s.cl[i0][0]) + 6) i0++;
      wx3(`waxLeg${l.id}`, s.cl.slice(i0), { color: hue.back, w: w1 * 0.8, p: 0.4, z: -9 });
    } else {
      wx3(
        `waxLeg${l.id}`,
        s.cl
          .slice(Math.floor(0.12 * s.cl.length), Math.ceil(0.9 * s.cl.length))
          .map((p) => [p[0] + 3 * r(), p[1] + 2]),
        { color: hue.body, w: w1 * 0.78, p: 0.5, z: -9 },
      );
    }
  }
  out.push(M.loop(R3.contour, { key: 'had.body', seed: sd('body'), w: wBp, p: pBp + 0.04 }));
  if (lod < 0.5) {
    const b2 = [...R3.neck.nd.slice().reverse().slice(1, 6), ...R3.back.map((p) => p)].map((p) => [
      p[0] + 3,
      p[1] + 4,
    ]);
    bp7('body2', b2, { w: 2.3, p: 0.3 });
  }
  {
    const strokes = legStrokes(R3);
    const nearPolys = strokes.filter((t) => !t.l.far).map((t) => t.pts);
    for (const { l, pts } of strokes) {
      if (lod > 0.55 && l.far) continue;
      const opt = { w: l.far ? 2.3 : wBp, p: l.far ? 0.34 : pBp };
      if (!l.far) bp7(`leg.${l.id}`, pts, opt);
      else {
        const runs = runsOutside2(pts, nearPolys, 5)
          .filter((q) => q.length > 2 && M.path.length(q) > 8)
          .sort((a, b) => M.path.length(b) - M.path.length(a));
        runs.forEach((q, i) =>
          out.push(
            M.line(q, {
              key: i === 0 ? `had.leg.${l.id}` : void 0,
              seed: sd(`leg.${l.id}`, i),
              ...opt,
            }),
          ),
        );
      }
      if (lod < 0.5 && !l.far) {
        const s = l.sh;
        const nb = s.back.length;
        const shade = [
          ...s.back.slice(1, nb - 1),
          ...s.back
            .slice(1, nb - 1)
            .map((p, i) => lerpv2(p, s.front[Math.min(s.front.length - 1, i + 1)], 0.4))
            .reverse(),
        ];
        hatch2(`hLeg${l.id}`, shade, {
          angle: -58,
          gap: 9,
          len: 34,
          curve: 0.08,
          coverage: 0.8,
          p: 0.45,
        });
      }
    }
  }
  const e = R3.eye;
  const lid = clamp5(P.blink, 0, 1);
  if (lod < 0.85) {
    out.push(
      M.ellipse(e[0], e[1], 4.6, Math.max(0.5, 4.6 * (1 - lid)), {
        key: 'had.eye',
        seed: sd('eye'),
        w: 2.4,
        p: pBp,
        rot: R3.hAng,
      }),
    );
    if (lid < 0.7)
      out.push(
        M.dot(e[0] + P.look[0] * 1.6, e[1] + P.look[1] * 1.4, 2.7 * (1 - lid), {
          key: 'had.pupil',
          seed: sd('pupil'),
          w: 3.6,
        }),
      );
  } else out.push(M.dot(e[0], e[1], 2.6, { key: 'had.pupil', seed: sd('pupil'), w: 3.8 }));
  if (lod < 0.7) {
    bp7('mouth', R3.mouth, { w: 2.3, p: 0.55 });
    bpx('cheek', R3.cheek, { w: 2.1, p: 0.4 });
  }
  if (lod < 0.5) {
    const n0 = R3.nostril;
    bpx(
      'nostril',
      [
        [n0[0] - 1.6, n0[1] - 1],
        [n0[0] + 1.6, n0[1] + 1.2],
      ],
      { w: 2.8, p: 0.7 },
    );
    [2, 4].forEach((i) => {
      const a = R3.neck.nd[i],
        b = R3.neck.nv[i];
      {
        const m = lerpv2(a, b, 0.4);
        bpx(`fold${i}`, [lerpv2(a, b, 0.12), [m[0] + 4, m[1] + 4], lerpv2(a, b, 0.62)], {
          w: 2.1,
          p: 0.38,
        });
      }
    });
    const bel = smoothPts2(R3.belly, 10);
    const band = [
      ...bel,
      ...bel
        .slice()
        .reverse()
        .map((p, i, a) => [p[0], p[1] - 24 * (0.55 + 0.45 * Math.sin(Math.PI * (i / (a.length - 1))))]),
    ];
    hatch2('hBelly', band, { angle: -55, gap: 10, len: 40, curve: 0.08, coverage: 0.7, p: 0.5 });
    const tv = R3.tail.tven;
    hatch2(
      'hTail',
      [
        ...tv.slice(0, 4),
        ...tv
          .slice(0, 4)
          .reverse()
          .map((p) => [p[0], p[1] - 18]),
      ],
      { angle: -40, gap: 10, len: 30, coverage: 0.75, p: 0.42 },
    );
    const r0 = R3.legs[0].sh.cl[0];
    bpx(
      'thigh',
      [
        [r0[0] - 26, r0[1] - 34],
        [r0[0] - 4, r0[1] - 42],
        [r0[0] + 26, r0[1] - 14],
        [r0[0] + 26, r0[1] + 12],
      ],
      { w: 2.2, p: 0.38 },
    );
  }
  return out;
}
function norm3(pose) {
  const P = { ...DEF3, ...pose };
  if (!Array.isArray(P.look)) P.look = [0.3, 0];
  if (Array.isArray(pose.tail)) {
    P.tailA = pose.tail[0] || 0;
    P.tailB = pose.tail[1] || 0;
    P.tailC = pose.tail[2] || 0;
  }
  if (pose.phase !== void 0 && pose.walk === void 0) P.walk = pose.phase;
  return P;
}
function hadrosaur(pose = {}) {
  const P = norm3(pose);
  return M.xf(build3(P), { x: P.x, y: P.y, s: P.s, flip: P.flip });
}
var toWorldPts = (P, pts) => pts.map((p) => [P.x + p[0] * P.s * (P.flip ? -1 : 1), P.y + p[1] * P.s]);
function mouthAt(pose = {}) {
  const P = norm3(pose);
  const R3 = rig2(P);
  return toWorldPts(P, [R3.bill])[0];
}
function silhouette(pose = {}) {
  const P = norm3(pose);
  const R3 = rig2(P);
  const body = smoothPts2(R3.contour, 80, true);
  const legs = legStrokes(R3)
    .filter((t) => !t.l.far)
    .map((t) => t.pts);
  return [body, ...legs].map((pl) => toWorldPts(P, pl));
}
var q22 = (k) => Math.floor(k / 2) * 2;
var cyc2 = (k, len) => ((k % len) + len) % len;
var act3 = (len, fn, extra = {}) => {
  fn.len = len;
  Object.assign(fn, extra);
  return fn;
};
var dec = (t, a = 4, w = 0.5) => (t < 0 ? 0 : Math.exp(-t / a) * Math.cos(t * w));
function blinkAt4(k, period, at5) {
  const t = cyc2(k - at5, period);
  return t === 0 ? 0.55 : t === 1 || t === 2 ? 1 : t === 3 ? 0.5 : 0;
}
var actions6 = {};
function grazeUp(t) {
  if (t < 52) return 0;
  if (t < 64) return Math.min(1.12, E6.outBack((t - 52) / 12, 1.6));
  if (t < 82) return 1;
  return 1 - E6.inOut((t - 82) / 14);
}
actions6.graze = act3(96, (k, o = {}) => {
  const kk = q22(k);
  const t = cyc2(kk, 96);
  const up = grazeUp(t);
  const chewing = t < 58 || t > 88;
  const ph = cyc2(kk, 12) / 12;
  const c = 0.5 - 0.5 * Math.cos(TAU7 * ph);
  const scan2 = t >= 64 && t < 82 ? Math.sin(((t - 64) / 18) * Math.PI * 2) : 0;
  const cw = chewing ? 1 - clamp5(up, 0, 1) : 0;
  return {
    up: clamp5(up, 0, 1.1),
    jaw: chewing ? 0.06 + 0.32 * c : 0.05 + 0.1 * c * Math.max(0, 1 - (t - 58) / 14),
    headAng: chewing ? 0.11 * Math.sin(TAU7 * ph) : 0.05 * scan2,
    // chewing moves the whole animal: the neck pumps, the shoulders bob, the tail flicks on the beat (visible at herd size)
    neckSw:
      0.15 * Math.sin(TAU7 * (ph - 0.15)) * cw +
      (t >= 52 && t < 68 ? -0.14 * Math.sin(((t - 52) / 16) * Math.PI) : 0),
    look: [0.5 + 0.4 * scan2, up > 0.5 ? -0.05 : 0.5],
    bob: 2.6 * cw * Math.sin(TAU7 * (ph - 0.1)) + 0.9 * Math.sin((TAU7 * cyc2(kk, 48)) / 48),
    tailA: 0.05 * Math.sin((TAU7 * kk) / 60),
    tailB: 0.08 * Math.sin((TAU7 * (kk - 5)) / 60) + 0.06 * cw * Math.sin(TAU7 * (ph - 0.3)),
    tailC: 0.1 * Math.sin((TAU7 * (kk - 10)) / 60) + 0.1 * cw * Math.sin(TAU7 * (ph - 0.45)),
    blink: blinkAt4(k, 80, 34 + (o.seedBlink || 0)),
    stride: 0,
  };
});
actions6.notice = act3(14, (k) => {
  const e = E6.outBack(clamp5((k - 2) / 8, 0, 1), 1.9);
  return {
    up: clamp5(e, 0, 1.1),
    jaw: 0.28 - 0.1 * E6.smooth(clamp5((k - 2) / 6, 0, 1)),
    neckSw: -0.16 * Math.sin(clamp5((k - 2) / 9, 0, 1) * Math.PI),
    headAng: 0.05 * dec(k - 8, 3, 0.7),
    look: [
      0.3,
      -0.7 * E6.smooth(clamp5((k - 6) / 6, 0, 1)) + 0.5 * (1 - E6.smooth(clamp5((k - 2) / 4, 0, 1))),
    ],
    bob: -1.5 * E6.smooth(clamp5(k / 6, 0, 1)),
    tailB: 0.1 * E6.smooth(clamp5((k - 2) / 8, 0, 1)),
    tailC: 0.16 * dec(k - 4, 5, 0.5),
    blink: 0,
    stride: 0,
  };
});
actions6.alert = act3(30, (k) => {
  const kk = q22(k);
  const ph = cyc2(kk, 30) / 30;
  return {
    up: 1,
    jaw: 0.06,
    bob: 0.8 * Math.sin(TAU7 * ph),
    neckSw: 0.03 * Math.sin(TAU7 * (ph - 0.1)),
    headAng: 0.02 * Math.sin(TAU7 * (ph - 0.2)),
    look: [0.3 + 0.2 * Math.sin(TAU7 * ph), -0.6],
    tailB: 0.05 * Math.sin(TAU7 * ph),
    tailC: 0.12 * Math.sin(TAU7 * (ph * 2 - 0.2)),
    blink: blinkAt4(k, 60, 22),
    stride: 0,
  };
});
var WALK_SPEED = LEG.h.reach / (WALK_D2 * 36);
actions6.walk = act3(
  36,
  (k, o = {}) => {
    const kk = q22(k);
    const ph = cyc2(kk, 36) / 36;
    const ta = (p) => Math.sin(TAU7 * (ph - p));
    return {
      walk: ph,
      stride: 1,
      up: o.up ?? 0.42,
      bob: 2.2 * Math.sin(TAU7 * ph * 2),
      neckSw: 0.09 * ta(0.05),
      headAng: 0.04 * ta(0.15),
      jaw: 0.06,
      look: [0.4, 0.1],
      blink: blinkAt4(k, 90, 50),
      tailA: 0.06 * ta(0.06),
      tailB: 0.1 * ta(0.16),
      tailC: 0.12 * ta(0.28),
    };
  },
  { speed: WALK_SPEED, travel: (k) => WALK_SPEED * q22(k) },
);
actions6.idle = act3(60, (k, o = {}) => {
  const kk = q22(k);
  const ph = cyc2(kk, 60) / 60;
  const chew = cyc2(kk, 15) / 15;
  return {
    up: o.up ?? 0.6,
    jaw: 0.06 + 0.18 * (0.5 - 0.5 * Math.cos(TAU7 * chew)),
    bob: 0.9 * Math.sin(TAU7 * ph),
    neckSw: 0.05 * Math.sin(TAU7 * (ph - 0.1)),
    headAng: 0.03 * Math.sin(TAU7 * ph * 2),
    look: [0.6 * Math.sin(TAU7 * ph), 0.05],
    blink: blinkAt4(k, 66, 30),
    tailA: 0.04 * Math.sin(TAU7 * ph),
    tailB: 0.07 * Math.sin(TAU7 * (ph - 0.1)),
    tailC: 0.09 * Math.sin(TAU7 * (ph - 0.2)),
    stride: 0,
  };
});
function herd(n, seed = 1, opts = {}) {
  const r = M.rng((seed | 0) * 7919 + 13);
  const [x0, y0, x1, y1] = opts.box ?? [110, 640, 970, 850];
  const sMin = opts.sMin ?? 0.5,
    sMax = opts.sMax ?? 0.85;
  const nRows = clamp5(Math.ceil(n / 3), 1, 4);
  const counts = Array.from(
    { length: nRows },
    (_, i) => Math.floor(n / nRows) + (i >= nRows - (n % nRows) ? 1 : 0),
  );
  const out = [];
  let id = 0;
  counts.forEach((cnt, row) => {
    const depthRow = nRows === 1 ? 0.5 : row / (nRows - 1);
    const stagger = row % 2 ? 0.5 : 0;
    for (let j = 0; j < cnt; j++) {
      const slot = (j + 0.5 + (stagger ? 0.35 : -0.15)) / cnt;
      const depth = clamp5(depthRow + (r() - 0.5) * 0.12, 0, 1);
      const sc = lerp8(sMin, sMax, depth) * (0.94 + 0.12 * r());
      const x = lerp8(x0, x1, clamp5(slot + ((r() - 0.5) * 0.3) / cnt, 0.04, 0.98));
      const y = lerp8(y0, y1, depth);
      const it = {
        id: id++,
        x,
        y,
        s: sc,
        flip: r() < 0.4,
        seed: 100 + id * 17 + (seed | 0),
        hue: [0, 0, 1, 1, 2, 3][Math.floor(r() * 6)],
        lod: clamp5(lerp8(opts.lodFar ?? 0.85, 0, Math.pow(depth, 0.7)) + (r() - 0.5) * 0.1, 0, 1),
        t0: Math.floor(r() * 96),
        rate: 0.9 + 0.2 * r(),
        pitch: (r() - 0.5) * 0.05,
        mode: 'graze',
      };
      out.push(it);
    }
  });
  out.sort((a, b) => a.y - b.y);
  out.forEach((it, i) => {
    it.id = i;
  });
  return out;
}
function occlude(m, polys, boxes) {
  if (!m.pts || m.pts.length < 2) return [m];
  let x0 = 1e9,
    y0 = 1e9,
    x1 = -1e9,
    y1 = -1e9;
  for (const p of m.pts) {
    if (p[0] < x0) x0 = p[0];
    if (p[0] > x1) x1 = p[0];
    if (p[1] < y0) y0 = p[1];
    if (p[1] > y1) y1 = p[1];
  }
  const pad = m.tool === 'wax' ? (m.w || 26) * 0.5 : 2;
  const hit2 = polys.filter(
    (_, i) =>
      !(
        x1 + pad < boxes[i][0] ||
        x0 - pad > boxes[i][2] ||
        y1 + pad < boxes[i][1] ||
        y0 - pad > boxes[i][3]
      ),
  );
  if (!hit2.length) return [m];
  const runs = runsOutside2(m.pts, hit2, 4);
  if (runs.length === 1 && runs[0].length >= m.pts.length) return [m];
  const cut = m.tool === 'wax' ? pad * 0.8 : 0;
  const pieces = [];
  runs.forEach((run, i) => {
    let pts = run;
    if (cut > 0) {
      let a = 0,
        b = pts.length - 1,
        acc = 0;
      while (a < b && acc < cut) {
        acc += Math.hypot(pts[a + 1][0] - pts[a][0], pts[a + 1][1] - pts[a][1]);
        a++;
      }
      acc = 0;
      while (b > a && acc < cut) {
        acc += Math.hypot(pts[b][0] - pts[b - 1][0], pts[b][1] - pts[b - 1][1]);
        b--;
      }
      pts = pts.slice(a, b + 1);
    }
    if (pts.length < 2 || M.path.length(pts) < 3) return;
    pieces.push({
      ...m,
      pts,
      closed: false,
      key: i === 0 ? m.key : void 0,
      seed: (m.seed || 0) + i * 101,
      reveal: void 0,
    });
  });
  return pieces;
}
function herdFrame(list, k, opts = {}) {
  const per = list.map((it, i) => {
    const nf =
      typeof opts.notice === 'function'
        ? opts.notice(it, i)
        : Array.isArray(opts.notice)
          ? opts.notice[i]
          : void 0;
    const mode = opts.mode ?? it.mode ?? 'graze';
    let pose;
    if (nf !== void 0 && nf !== null && k >= nf) {
      const kn = k - nf;
      pose =
        kn < actions6.notice.len
          ? actions6.notice(kn)
          : actions6.alert(kn - actions6.notice.len + 30 * 4 + (it.t0 % 30));
    } else {
      const kk = Math.round(k * it.rate + it.t0);
      pose =
        mode === 'walk' ? actions6.walk(kk) : mode === 'idle' ? actions6.idle(kk) : actions6.graze(kk);
    }
    const P = {
      ...pose,
      x: it.x,
      y: it.y,
      s: it.s,
      flip: it.flip,
      seed: it.seed,
      hue: it.hue,
      lod: it.lod,
      pitch: (pose.pitch || 0) + it.pitch,
    };
    return { P, marks: hadrosaur(P) };
  });
  if (opts.occlude === false || per.length < 2) return per.flatMap((q) => q.marks);
  const sil = per.map((q) => silhouette(q.P));
  const boxOf = (pl) => {
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (const p of pl) {
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    return [a, b, c, d];
  };
  const boxes = sil.map((pls) => pls.map(boxOf));
  const out = [];
  per.forEach((q, i) => {
    const polys = [],
      pb = [];
    for (let j = i + 1; j < per.length; j++) {
      sil[j].forEach((pl, m) => {
        polys.push(pl);
        pb.push(boxes[j][m]);
      });
    }
    if (!polys.length) {
      out.push(...q.marks);
      return;
    }
    for (const m of q.marks) out.push(...occlude(m, polys, pb));
  });
  return out;
}

// still-here/creatures/hatchling.js
init_engine();
init_egg();
var E7 = M.ease;
var TAU8 = Math.PI * 2;
var { clamp01: clamp014, lerp: lerp9 } = E7;
var smooth6 = E7.smooth;
var cl3 = (x, a, b) => (x < a ? a : x > b ? b : x);
var add = (a, b) => [a[0] + b[0], a[1] + b[1]];
var mul = (a, k) => [a[0] * k, a[1] * k];
var dirOf = (a) => [Math.cos(a), Math.sin(a)];
var lerp22 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
var cr1 = (p0, p1, p2, p3, t) =>
  0.5 *
  (2 * p1 +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t * t * t);
function ribbon(J, per, sgn = 1) {
  const n = J.length;
  const S = [],
    RT = [],
    RB = [];
  for (let i = 0; i < n - 1; i++) {
    const a = J[Math.max(0, i - 1)],
      b = J[i],
      c = J[i + 1],
      d = J[Math.min(n - 1, i + 2)];
    for (let k = 0; k < per; k++) {
      const t = k / per;
      S.push([cr1(a.p[0], b.p[0], c.p[0], d.p[0], t), cr1(a.p[1], b.p[1], c.p[1], d.p[1], t)]);
      RT.push(Math.max(0.8, cr1(a.rt, b.rt, c.rt, d.rt, t)));
      RB.push(Math.max(0.8, cr1(a.rb, b.rb, c.rb, d.rb, t)));
    }
  }
  S.push(J[n - 1].p.slice());
  RT.push(J[n - 1].rt);
  RB.push(J[n - 1].rb);
  const T = S.map((p, i) => {
    const a = S[Math.max(0, i - 1)],
      b = S[Math.min(S.length - 1, i + 1)];
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  });
  const UP = T.map((t) => [sgn * t[1], -sgn * t[0]]);
  return { S, T, UP, RT, RB, per, sgn };
}
function rp(R3, i, f) {
  const k = cl3(i, 0, R3.S.length - 1),
    lo = Math.floor(k),
    hi = Math.min(R3.S.length - 1, lo + 1),
    u = k - lo;
  const s = lerp22(R3.S[lo], R3.S[hi], u),
    up = lerp22(R3.UP[lo], R3.UP[hi], u);
  const r = f >= 0 ? lerp9(R3.RT[lo], R3.RT[hi], u) : lerp9(R3.RB[lo], R3.RB[hi], u);
  return [s[0] + up[0] * r * f, s[1] + up[1] * r * f];
}
function outlineOf(R3, o = {}) {
  const n = R3.S.length;
  const capEnd = o.capEnd !== false,
    capStart = !!o.capStart;
  const top = [],
    bot = [];
  const fold = (arr, T) => {
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      if (!out.length) {
        out.push(arr[i]);
        continue;
      }
      const l = out[out.length - 1];
      const d = (arr[i][0] - l[0]) * T[i][0] + (arr[i][1] - l[1]) * T[i][1];
      if (d > 0.9 || i === arr.length - 1) out.push(arr[i]);
    }
    return out;
  };
  for (let i = 0; i < n; i++) {
    top.push([R3.S[i][0] + R3.UP[i][0] * R3.RT[i], R3.S[i][1] + R3.UP[i][1] * R3.RT[i]]);
    bot.push([R3.S[i][0] - R3.UP[i][0] * R3.RB[i], R3.S[i][1] - R3.UP[i][1] * R3.RB[i]]);
  }
  const topF = fold(top, R3.T),
    botF = fold(bot, R3.T);
  const capAt = (e, sgn, m) => {
    const c = R3.S[e],
      up = R3.UP[e],
      t = R3.T[e];
    const rc = (R3.RT[e] + R3.RB[e]) / 2;
    const pts = [];
    for (let k = 1; k < m; k++) {
      const ph = (k / m) * Math.PI;
      const rr = lerp9(R3.RT[e], R3.RB[e], k / m);
      pts.push([
        c[0] + up[0] * Math.cos(ph) * rr + t[0] * sgn * Math.sin(ph) * rc,
        c[1] + up[1] * Math.cos(ph) * rr + t[1] * sgn * Math.sin(ph) * rc,
      ]);
    }
    return pts;
  };
  const cap = capEnd ? capAt(n - 1, 1, 9) : [];
  const capS = capStart ? capAt(0, -1, 9) : [];
  return {
    top: topF,
    bot: botF,
    cap,
    capS,
    all: capS.slice().reverse().concat(topF, cap, botF.slice().reverse()),
  };
}
function tube(pts, radii, capStart = true) {
  const n = pts.length;
  const nrm = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)],
      b = pts[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1;
    return [dy / l, -dx / l];
  });
  const L = pts.map((p, i) => [p[0] + nrm[i][0] * radii[i], p[1] + nrm[i][1] * radii[i]]);
  const Rr = pts.map((p, i) => [p[0] - nrm[i][0] * radii[i], p[1] - nrm[i][1] * radii[i]]);
  const e = n - 1,
    d = [-nrm[e][1], nrm[e][0]];
  const endCap = [];
  for (let k = 1; k < 4; k++) {
    const a = (k / 4) * Math.PI;
    endCap.push([
      pts[e][0] + nrm[e][0] * Math.cos(a) * radii[e] - d[0] * Math.sin(a) * radii[e],
      pts[e][1] + nrm[e][1] * Math.cos(a) * radii[e] - d[1] * Math.sin(a) * radii[e],
    ]);
  }
  const startCap = [];
  if (capStart) {
    const d0 = [nrm[0][1], -nrm[0][0]];
    for (let k = 1; k < 4; k++) {
      const a = (k / 4) * Math.PI;
      startCap.push([
        pts[0][0] - nrm[0][0] * Math.cos(a) * radii[0] - d0[0] * Math.sin(a) * radii[0],
        pts[0][1] - nrm[0][1] * Math.cos(a) * radii[0] - d0[1] * Math.sin(a) * radii[0],
      ]);
    }
  }
  return L.concat(endCap, Rr.slice().reverse(), startCap);
}
function inPoly(pt, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i],
      b = poly[j];
    if (
      a[1] > pt[1] !== b[1] > pt[1] &&
      pt[0] < ((b[0] - a[0]) * (pt[1] - a[1])) / (b[1] - a[1]) + a[0]
    )
      c = !c;
  }
  return c;
}
function clipPoly(marks, poly, keep = 'out') {
  const out = [];
  for (const m of marks) {
    const pts = densify(m.closed ? m.pts.concat([m.pts[0]]) : m.pts, 4);
    let cur = [],
      n = 0;
    const flush = () => {
      if (cur.length >= 2)
        out.push({
          ...m,
          pts: cur,
          closed: false,
          key: m.key ? (n++ ? `${m.key}~${n}` : m.key) : void 0,
        });
      cur = [];
    };
    for (const p of pts) {
      const ok = inPoly(p, poly) === (keep === 'in');
      if (ok) cur.push(p);
      else flush();
    }
    flush();
  }
  for (const m of out) if (m.key === void 0) delete m.key;
  return out;
}
var HIP_H = 74;
var LT = 56;
var LN = 30;
var HEAD_R = 38;
var FOOT_LEN = 46;
var L1 = 44;
var L2 = 42;
function rig3(P) {
  const t = P.t ?? 0;
  const breath = Math.sin((t * TAU8) / 46) * 1.3 * (P.breathe ?? 1);
  const look = P.look ?? [0, 0];
  const face = cl3(P.face ?? (P.turn !== void 0 ? 1 - P.turn : 1), -1, 1);
  const turn = 1 - Math.abs(face);
  const sgn = face < 0 ? -1 : 1;
  const hipP = P.hip ?? HIP_H;
  const hipH = hipP + 12 * clamp014((hipP - 40) / 34);
  const pelvis = [-28 + (P.pelvisX ?? 0), -hipH];
  const aT = -0.03 + (P.lean ?? 0);
  const chest = add(pelvis, mul(dirOf(aT), LT)).map((v, i) => v + (i ? -breath : 0));
  const aN = -0.95 + (P.neck ?? 0);
  const lnk = LN * (P.neckLen ?? 1);
  const Hc = add(chest, mul(dirOf(aN), lnk));
  const aHraw = -0.05 + (P.head ?? 0) + look[1] * 0.4;
  const aH = aHraw * (1 - 0.85 * turn);
  const hd = [sgn * Math.cos(aH), Math.sin(aH)],
    hu = [sgn * Math.sin(aH), -Math.cos(aH)];
  const sf = lerp9(1, 0.16, Math.pow(turn, 1.3));
  const drop = clamp014(P.mouth ?? 0);
  const Hb = add(Hc, mul(hd, -6));
  const rw = smooth6((turn - 0.45) / 0.55);
  const Hs = add(add(Hc, mul(hd, 21 * sf * (1 - 0.5 * rw))), mul(hu, -5 * turn * (1 - 0.5 * rw)));
  const Hn = add(add(Hc, mul(hd, 37 * sf * (1 - 0.6 * rw))), mul(hu, -9 * turn * (1 - 0.65 * rw)));
  const tphase = (P.tailPhase ?? 0) + t / 52;
  const tamp = P.tailAmp ?? 0.05;
  const tcurl = P.tail ?? 0;
  const base = Math.PI + 0.03 + (P.lean ?? 0) * 0.75 + 0.02 * Math.sin((t * TAU8) / 61);
  const mid = add(pelvis, mul(dirOf(aT), LT * 0.5));
  const neckMid = add(chest, mul(dirOf(aN), lnk * 0.5));
  const JB = [
    { p: pelvis, rt: 26, rb: 25 },
    { p: mid, rt: 34, rb: 31 },
    { p: chest, rt: 29, rb: 28 },
    { p: neckMid, rt: 19, rb: 24 },
    { p: Hc, rt: 16, rb: 18 },
  ];
  const R3 = ribbon(JB, 4);
  const t0 = add(pelvis, mul(dirOf(base), 10));
  const tailPts = [t0];
  {
    let aa = base;
    for (let i = 0; i < 5; i++) {
      aa +=
        [-0.1, -0.04, 0.09, 0.2, 0.3][i] +
        tcurl * (0.5 + 0.22 * i) * 0.35 +
        tamp * Math.sin(TAU8 * (tphase - 0.1 * i)) * (0.55 + 0.25 * i);
      tailPts.push(add(tailPts[i], mul(dirOf(aa), [34, 26, 22, 18, 14][i])));
    }
  }
  const JT = [
    { p: tailPts[0], rt: 14, rb: 15 },
    { p: tailPts[1], rt: 11.5, rb: 12.5 },
    { p: tailPts[2], rt: 8, rb: 8.6 },
    { p: tailPts[3], rt: 5.6, rb: 6 },
    { p: tailPts[4], rt: 3.6, rb: 3.6 },
    { p: tailPts[5], rt: 1.4, rb: 1.4 },
  ];
  const RT = ribbon(JT.slice().reverse(), 3);
  const JH = [
    { p: Hb, rt: 35, rb: 35 },
    { p: Hc, rt: HEAD_R, rb: HEAD_R - 1 },
    { p: Hs, rt: lerp9(32 + 4 * turn, 36, rw), rb: lerp9(28 + 10 * drop + 4 * turn, 35, rw) },
    { p: Hn, rt: lerp9(23 + 6 * turn, 34, rw), rb: lerp9(18 + 14 * drop + 6 * turn, 32, rw) },
  ];
  const RH = ribbon(JH, 4, sgn);
  return {
    P,
    t,
    breath,
    look,
    face,
    turn,
    sgn,
    pelvis,
    chest,
    aT,
    aN,
    aH,
    hd,
    hu,
    sf,
    Hc,
    Hs,
    Hn,
    mid,
    R: R3,
    RT,
    RH,
    drop,
    rw,
  };
}
function gait(ph, stride, run) {
  const stance = run ? 0.42 : 0.62;
  const sx = 40 * stride * (run ? 1.3 : 1);
  const lift = (run ? 38 : 17) * Math.min(1.2, stride);
  const p = ((ph % 1) + 1) % 1;
  if (p < stance) {
    const u2 = p / stance;
    return {
      x: lerp9(sx * 0.5, -sx * 0.5, u2),
      y: 0,
      pitch: lerp9(0.05, -0.35, u2 * u2) * Math.min(1, stride),
    };
  }
  const u = (p - stance) / (1 - stance);
  return {
    x: lerp9(-sx * 0.5, sx * 0.5, E7.inOutSine(u)),
    y: -lift * Math.sin(Math.PI * Math.pow(u, 0.8)),
    pitch: lerp9(-0.45, 0.25, u) * Math.min(1, stride),
  };
}
function selfIntersects(poly) {
  const n = poly.length;
  const ccw = (a, b, c) => (c[1] - a[1]) * (b[0] - a[0]) > (b[1] - a[1]) * (c[0] - a[0]);
  const cross2 = (a, b, c, d) => ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
  for (let i = 0; i < n; i++) {
    const a = poly[i],
      b = poly[(i + 1) % n];
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (cross2(a, b, poly[j], poly[(j + 1) % n])) return true;
    }
  }
  return false;
}
function legChain(hipPt, knee, ankle, ball, toe, k = 1) {
  const pts = [],
    rad = [];
  const seg2 = (a, b, n, r0, r1, bulge, bow3, first) => {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1,
      nx = dy / l,
      ny = -dx / l;
    for (let i = first ? 0 : 1; i <= n; i++) {
      const t = i / n,
        sn = Math.sin(Math.PI * t);
      pts.push([a[0] + dx * t + nx * bow3 * sn, a[1] + dy * t + ny * bow3 * sn]);
      rad.push((r0 + (r1 - r0) * t + bulge * sn) * k);
    }
  };
  seg2(hipPt, knee, 4, 20, 12.5, 3.2, 3.6, true);
  seg2(knee, ankle, 4, 12.2, 6.6, 2.4, -3, false);
  seg2(ankle, ball, 2, 6.6, 10, 0, 0, false);
  seg2(ball, toe, 2, 10, 5, 0, 0, false);
  return { pts, rad };
}
function untangle(poly) {
  const segX = (a, b, c, d) => {
    const r = [b[0] - a[0], b[1] - a[1]],
      q = [d[0] - c[0], d[1] - c[1]],
      den = r[0] * q[1] - r[1] * q[0];
    if (Math.abs(den) < 1e-9) return null;
    const t = ((c[0] - a[0]) * q[1] - (c[1] - a[1]) * q[0]) / den,
      u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
    return t > 0 && t < 1 && u > 0 && u < 1 ? [a[0] + r[0] * t, a[1] + r[1] * t] : null;
  };
  let pts = poly.slice();
  for (let iter = 0; iter < 24; iter++) {
    let hit2 = null;
    const n = pts.length;
    for (let i = 0; i < n - 1 && !hit2; i++)
      for (let j = i + 2; j < n - 1; j++) {
        const x = segX(pts[i], pts[i + 1], pts[j], pts[j + 1]);
        if (x) {
          hit2 = [i, j, x];
          break;
        }
      }
    if (!hit2) break;
    pts = pts.slice(0, hit2[0] + 1).concat([hit2[2]], pts.slice(hit2[1] + 1));
  }
  return pts;
}
function legMarks(g, side, P, body, over = null) {
  const near = side === 'n';
  const stride = P.stride ?? 0;
  const run = (P.run ?? 0) > 0.5;
  const ph = (P.step ?? 0) + (near ? 0 : 0.5);
  const ov = near ? P.footN : P.footF;
  const hipPt = add(g.pelvis, near ? [12, 9] : [5, 8]);
  let ax, ay, fp;
  if (ov) {
    ax = ov[0];
    ay = ov[1] - 13;
    fp = ov[2] ?? 0;
  } else {
    const gc = gait(ph, stride, run);
    ax = g.pelvis[0] + 28 + gc.x + (near ? 3 : -9);
    ay = gc.y - 13;
    fp = gc.pitch;
  }
  let dx = ax - hipPt[0],
    dy = ay - hipPt[1];
  let dd = Math.hypot(dx, dy);
  const reach = L1 + L2 - 1.5,
    rmin = 0.55 * (L1 + L2);
  if (dd > reach) {
    ax = hipPt[0] + (dx / dd) * reach;
    ay = hipPt[1] + (dy / dd) * reach;
  } else if (dd < rmin) {
    if (dd < 1e-3) {
      dx = 0;
      dy = 1;
      dd = 1;
    }
    ax = hipPt[0] + (dx / dd) * rmin;
    ay = hipPt[1] + (dy / dd) * rmin;
  }
  const ankle = [ax, ay];
  const knee = M.iso.ik2(hipPt, ankle, L1, L2, 1);
  const ball = add(ankle, mul(dirOf(fp + 0.16), FOOT_LEN * 0.6));
  const toe = add(ankle, mul(dirOf(fp + 0.13), FOOT_LEN));
  const key2 = `hatch.leg${side}`;
  const wL = near ? 3.4 : 2.8,
    pL = near ? 0.8 : 0.42,
    sd = near ? 61 : 62;
  const a1 = [hipPt[0] - knee[0], hipPt[1] - knee[1]],
    a2 = [ankle[0] - knee[0], ankle[1] - knee[1]];
  const cosK = (a1[0] * a2[0] + a1[1] * a2[1]) / (Math.hypot(...a1) * Math.hypot(...a2) || 1);
  const knA = Math.acos(cl3(cosK, -1, 1));
  const ch = legChain(hipPt, knee, ankle, ball, toe);
  let poly = untangle(tube(ch.pts, ch.rad, false));
  let list, polys;
  if (knA < 1.05 || selfIntersects(poly.concat([poly[0]]).length > 2 ? poly : poly)) {
    const pT = tube(ch.pts.slice(0, 5), ch.rad.slice(0, 5), true),
      pS0 = tube(ch.pts.slice(4, 9), ch.rad.slice(4, 9), true),
      pF0 = tube(ch.pts.slice(8), ch.rad.slice(8), true);
    const cs = (pg, hide) =>
      hide.reduce((m, h) => clipPoly(m, h, 'out'), [M.line(pg, { w: wL, p: pL, hand: 0.6 })]);
    list = [
      M.line(pT, { key: `${key2}.thigh`, w: wL, p: pL, seed: sd, hand: 0.7 }),
      ...cs(pS0, [pT]).map((m, i) => ({
        ...m,
        key: `${key2}.shin${i ? '~' + i : ''}`,
        seed: sd + 20 + i,
      })),
      ...cs(pF0, [pT, pS0]).map((m, i) => ({
        ...m,
        key: i ? `${key2}~${i}` : key2,
        seed: sd + 40 + i,
      })),
    ];
    polys = [pT, pS0, pF0];
  } else {
    list = [M.line(poly, { key: key2, w: wL, p: pL, seed: sd, hand: 0.7 })];
    polys = [poly];
  }
  const tt = dirOf(fp + 0.13);
  const tk = (ang, len, i, w) =>
    M.line(
      [
        add(ball, mul([-tt[1], tt[0]], 3.5 * (1 - i * 0.9))),
        add(ball, mul(dirOf(fp + 0.13 + ang), len)),
      ],
      { key: `${key2}.toe${i ? i : ''}`, w, p: near ? 0.6 : 0.32, seed: sd + 2 + i, hand: 0.4 },
    );
  list.push(
    tk(0.02, FOOT_LEN * 0.4, 0, 2.5),
    tk(0.4, FOOT_LEN * 0.3, 1, 2.4),
    tk(-0.3, FOOT_LEN * 0.31, 2, 2.4),
  );
  if (near && knA > 1.3) {
    const f0 = lerp22(knee, ankle, 0.3),
      f1 = lerp22(knee, ankle, 0.62);
    list.push(
      M.line([add(f0, [-6, -1]), add(f1, [-3, 1])], {
        key: `${key2}.flick`,
        w: 2.4,
        p: 0.42,
        seed: sd + 7,
        hand: 0.3,
      }),
    );
  }
  list = clipPoly(list, body, 'out');
  if (over) for (const pg of over) list = clipPoly(list, pg, 'out');
  return { marks: list, knee, ankle, toe, hip: hipPt, polys };
}
function armMarks(g, side, P) {
  const near = side === 'n';
  const sw5 = (near ? P.armN : P.armF) ?? 0;
  const up = P.armUp ?? 0;
  const R3 = g.R;
  const shoulder = rp(R3, 2 * R3.per + 0.5, near ? -0.58 : -0.66);
  const a0 = 1.3 - up * 2.7 + sw5 - (g.aT + 0.2) * 0.4;
  const a1 = a0 - 1.05 + (P.armBend ?? 0);
  const elbow = add(shoulder, mul(dirOf(a0), 18));
  const wrist = add(elbow, mul(dirOf(a1), 16));
  const claw = add(wrist, mul(dirOf(a1 + 0.35), 8)),
    claw2 = add(wrist, mul(dirOf(a1 - 0.2), 8)),
    claw3 = add(wrist, mul(dirOf(a1 + 0.8), 6.5));
  const w = near ? 4.6 : 3.6;
  const list = [
    M.line([shoulder, elbow, wrist], {
      key: `hatch.arm${side}`,
      w,
      p: near ? 0.85 : 0.45,
      seed: near ? 71 : 72,
      hand: 0.5,
    }),
  ];
  list.push(
    M.line([wrist, claw], {
      key: `hatch.arm${side}.c1`,
      w: 2.8,
      p: near ? 0.75 : 0.4,
      seed: near ? 73 : 74,
      hand: 0.3,
    }),
  );
  list.push(
    M.line([add(wrist, [0, 1]), claw2], {
      key: `hatch.arm${side}.c2`,
      w: 2.8,
      p: near ? 0.75 : 0.4,
      seed: near ? 75 : 76,
      hand: 0.3,
    }),
  );
  list.push(
    M.line([add(wrist, [0.5, 0.5]), claw3], {
      key: `hatch.arm${side}.c3`,
      w: 2.6,
      p: near ? 0.7 : 0.36,
      seed: near ? 77 : 78,
      hand: 0.3,
    }),
  );
  return list;
}
function pressedDot2(x, y, r, key2, seed, back, fill = false) {
  const u = (n2) => M.hash(seed, n2) / 4294967296;
  if (fill) {
    const w2 = 3,
      pitch = 2.1 * back,
      rad0 = Math.max(0.6 * back, r * back - 1.2 * back);
    const turns = Math.max(1.4, rad0 / pitch),
      steps = Math.ceil(turns * 12),
      a02 = u(9) * TAU8,
      ph = u(10) * TAU8;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        a = a02 + t * turns * TAU8,
        k = (0.12 + 0.88 * t) * (1 + 0.07 * Math.sin(2 * a + ph));
      pts.push([x + Math.cos(a) * rad0 * k, y + Math.sin(a) * rad0 * k * 0.95]);
    }
    return [M.line(pts, { key: key2, seed, w: w2, p: 0.9, hand: 0.35 })];
  }
  const D = 2 * r,
    n = D < 8.8 ? 4 : 5;
  const w = Math.max(3, D / 1.75);
  const o = Math.min(1, w * 0.12) * back,
    a0 = u(9) * TAU8;
  const out = [];
  for (let q = 0; q < n; q++) {
    const a = a0 + (q / n) * TAU8,
      d = q === 0 ? 0 : o;
    out.push(
      M.dot(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, 1.5, {
        key: q ? `${key2}.${q}` : key2,
        seed: M.hash(seed, q, 5),
        w: q === 0 ? w * 1.06 : w,
        p: 0.9,
      }),
    );
  }
  return out;
}
var circlePoly = (c, r, n = 18) =>
  Array.from({ length: n }, (_, i) => [
    c[0] + Math.cos((i / n) * TAU8) * r,
    c[1] + Math.sin((i / n) * TAU8) * r,
  ]);
function faceMarks(g, P, headPoly) {
  const { Hc, hd, hu, turn, aH, sf, sgn } = g;
  const at5 = (f, u) => [Hc[0] + hd[0] * f + hu[0] * u, Hc[1] + hd[1] * f + hu[1] * u];
  const look = P.look ?? [0, 0];
  const marks = [];
  const blink = clamp014(P.blink ?? 0);
  const squeeze = clamp014(P.squeeze ?? 0);
  const happy = clamp014(P.happy ?? 0);
  const eo = clamp014(P.eyeOpen ?? 1);
  const openN = (1 - Math.max(blink, P.wink ?? 0)) * (1 - squeeze) * eo;
  const openF = (1 - blink) * (1 - squeeze) * eo;
  const cross2 = clamp014(P.cross ?? 0);
  const pupil = P.pupil ?? 0.66;
  const rotE = sgn * aH;
  const T = turn;
  const fade2 = (ms, a) => (a >= 0.999 ? ms : a < 0.03 ? [] : M.fade(ms, a));
  const aFront = smooth6((T - 0.35) / 0.3),
    aProf = 1 - aFront;
  const discs = [];
  const nF = lerp9(11, -17, T),
    nU = 6,
    nR = lerp9(16.5, 13.5, T);
  const nearC = at5(nF, nU);
  const lkN = [cl3(look[0] + cross2 * 0.55 * sgn, -1, 1), look[1]];
  marks.push(
    ...eyeball({
      cx: nearC[0],
      cy: nearC[1],
      r: nR,
      rot: rotE,
      look: lkN,
      open: openN,
      squeeze,
      happy,
      flipX: sgn < 0,
      key: 'hatch.eye',
      seed: 5,
      lid: P.lid ?? 0,
      pupil,
    }),
  );
  discs.push(circlePoly(nearC, nR + 4.5));
  const farAmt = smooth6((T - 0.12) / 0.4);
  if (farAmt > 0.05) {
    const fF = lerp9(34, 17, T),
      fU = lerp9(11, 6, T);
    const farC = at5(fF, fU);
    const fr2 = lerp9(9, 13.5, T) * (0.5 + 0.5 * farAmt);
    const lkF = [cl3(look[0] - cross2 * 0.55 * sgn, -1, 1), look[1]];
    marks.push(
      ...eyeball({
        cx: farC[0],
        cy: farC[1],
        r: fr2,
        rot: rotE,
        look: lkF,
        open: openF,
        squeeze,
        happy,
        flipX: sgn > 0,
        key: 'hatch.eyeF',
        seed: 6,
        faint: lerp9(0.9, 0.05, smooth6(T)),
        pupil,
      }),
    );
    discs.push(circlePoly(farC, fr2 + 3.5));
  }
  {
    const px = Math.max(0.1, P.s ?? 1) * (P.zoom > 0 ? P.zoom : 1);
    const rf = cl3(nR * px * 0.09, 4.2, 12);
    const dots = (list, base, place8, a) => {
      if (a < 0.03) return [];
      const cxy = list.reduce((s, q) => [s[0] + q[0] / list.length, s[1] + q[1] / list.length], [0, 0]);
      const spread = Math.max(1, (2 * rf + 3.5) / (9.5 * px));
      return fade2(
        list.flatMap(([f, u, k], i) => {
          const q = [cxy[0] + (f - cxy[0]) * spread, cxy[1] + (u - cxy[1]) * spread];
          const c = place8(q[0], q[1]),
            rj = rf * k;
          return pressedDot2(
            c[0],
            c[1],
            rj,
            `hatch.freckle.${i}`,
            M.hash(base, i),
            1 / px,
            P.zoom > 1.25 && rj >= 5.5,
          );
        }),
        a,
      );
    };
    marks.push(
      ...dots(
        [
          [-32, -13.5, 1.05],
          [-21.5, -15.5, 0.95],
          [-27, -26, 1],
        ],
        2101,
        (f, u) => at5(nF + f, nU + u),
        aProf,
      ),
    );
    marks.push(
      ...dots(
        [
          [-35.5, -11.5, 1.05],
          [-26, -12.5, 0.95],
          [-29.5, -21, 1],
        ],
        2102,
        (f, u) => at5(f, u),
        aFront,
      ),
    );
  }
  const noseP = at5(37 * sf + 8, lerp9(6, -3, T));
  marks.push(
    ...fade2([M.dot(noseP[0], noseP[1], 2.4, { key: 'hatch.nostril', p: 0.95, seed: 90 })], aProf),
  );
  const smile = clamp014(P.smile ?? 0.35),
    md = clamp014(P.mouth ?? 0),
    oh = clamp014(P.oh ?? 0);
  const front = 37 * sf + 17;
  let prof = [],
    fr = [];
  if (oh > 0.25) {
    const cF = lerp9(front - 9.5, 4, smooth6(T)),
      sx = lerp9(1, 0.62, smooth6(T));
    const c = at5(cF, -12);
    const rx = (5.2 + 3.6 * oh) * sx,
      ry = 6.4 + 5.2 * oh;
    prof.push(
      M.ellipse(c[0], c[1], rx, ry, { rot: rotE, w: 3.3, p: 0.85, key: 'hatch.mouth', seed: 91 }),
    );
    const mp = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * TAU8;
      return [c[0] + Math.cos(a) * rx * 0.78, c[1] + Math.sin(a) * ry * 0.78];
    });
    prof.push(
      ...M.hatch(mp, {
        angle: 70 + (rotE * 180) / Math.PI,
        gap: 3.2,
        len: ry * 2,
        key: 'hatch.mouthDark',
        seed: 94,
        p: 0.6,
      }),
    );
    const tg = [c[0] - Math.sin(rotE) * ry * 0.42, c[1] + Math.cos(rotE) * ry * 0.42];
    prof.push(
      ...M.scribble(
        { cx: tg[0], cy: tg[1], rx: rx * 0.6, ry: ry * 0.34 },
        { color: 'rose', w: 7, gap: 4, p: 0.7, key: 'hatch.tongue', seed: 92, off: [0.5, 0.5] },
      ),
    );
    prof = clipPoly(prof, headPoly, 'in');
    const c2 = at5(0, -26);
    fr.push(
      M.ellipse(c2[0], c2[1], 5 + 3 * oh, 5 + 5 * oh, {
        w: 3.3,
        p: 0.85,
        key: 'hatch.mouth',
        seed: 91,
      }),
    );
    fr.push(
      ...M.scribble(
        { cx: c2[0], cy: c2[1], rx: 5 + 3 * oh, ry: 5 + 5 * oh },
        { color: 'rose', w: 8, gap: 5, p: 0.6, key: 'hatch.tongue', seed: 92, off: [1, 1] },
      ),
    );
  } else if (md > 0.06) {
    const upperTip = at5(front + 1, -5);
    const gape = at5(6, -16 + smile * 2 - 3 * md);
    const lowerTip = at5(front - 3, -(8 + 15 * md));
    const upMid = at5(front * 0.55, -12 - 2 * md);
    const loMid = at5(front * 0.5, -(13 + 16 * md));
    prof.push(M.line([upperTip, upMid, gape], { key: 'hatch.mouth', w: 3.3, p: 0.85, seed: 91 }));
    prof.push(
      M.line([gape, loMid, lowerTip], { key: 'hatch.mouthLow', w: 3, p: 0.6, seed: 93, hand: 0.6 }),
    );
    prof.push(
      ...M.scribble([upperTip, upMid, gape, loMid, lowerTip], {
        color: 'rose',
        w: 8,
        gap: 5.5,
        p: 0.6,
        key: 'hatch.tongue',
        seed: 92,
        off: [1.5, 1.5],
      }),
    );
    prof.push(
      ...M.hatch([gape, upMid, at5(front * 0.5, -(11 + 8 * md)), at5(4, -(13 + 8 * md))], {
        angle: 65,
        gap: 6,
        len: 14,
        key: 'hatch.mouthDark',
        seed: 94,
        p: 0.55,
      }),
    );
    if (md > 0.3)
      [0.32, 0.66].forEach((t, i) => {
        const a = lerp22(upperTip, upMid, t);
        prof.push(
          M.line([a, add(a, add(mul(g.hd, -1), mul(g.hu, -5.5)))], {
            key: `hatch.tooth.${i}`,
            w: 2.4,
            p: 0.7,
            seed: 96 + i,
            hand: 0.3,
          }),
        );
      });
    const rx = 17 + 5 * md,
      ry = 3 + 12 * md,
      cy = -22.5;
    const D = [];
    D.push(
      at5(-rx, cy + 1.5),
      at5(-rx * 0.5, cy - 0.5),
      at5(0, cy - 1.2),
      at5(rx * 0.5, cy - 0.5),
      at5(rx, cy + 1.5),
    );
    for (let q = 1; q < 8; q++) {
      const th = (q / 8) * Math.PI;
      D.push(at5(rx * Math.cos(th), cy + 1.5 - ry * Math.sin(th)));
    }
    fr.push(M.loop(D, { w: 3.4, p: 0.86, key: 'hatch.mouth', seed: 91 }));
    fr.push(
      ...M.scribble(
        { cx: at5(0, cy - ry * 0.45)[0], cy: at5(0, cy - ry * 0.45)[1], rx: rx * 0.66, ry: ry * 0.5 },
        { color: 'rose', w: 9, gap: 6, p: 0.62, key: 'hatch.tongue', seed: 92, off: [1.5, 1.5] },
      ),
    );
    if (md > 0.15)
      [-6.5, 6].forEach((x, i) =>
        fr.push(
          M.line([at5(x, cy - 0.6), at5(x + 0.4, cy - 4.8)], {
            key: `hatch.tooth.${i}`,
            w: 2.4,
            p: 0.7,
            seed: 96 + i,
            hand: 0.3,
          }),
        ),
      );
  } else {
    const s2 = smile;
    prof.push(
      M.line(
        [
          at5(front - 1, -7),
          at5(front * 0.72, -13.5 - s2),
          at5(front * 0.35, -15.5 - s2 * 1.5),
          at5(10, -15 + s2 * 3),
          at5(5, -12.5 + s2 * 8),
          at5(3, -9.5 + s2 * 12),
        ],
        { key: 'hatch.mouth', w: 3.3, p: 0.85, seed: 91 },
      ),
    );
    [0.6, 0.47].forEach((t, i) => {
      const f0 = front * t,
        u0 = -13.6 - s2 - (0.72 - t) * 9 * (1 + 0.4 * s2);
      prof.push(
        M.line([at5(f0, u0 + 0.6), at5(f0 - 0.8, u0 - 4.4)], {
          key: `hatch.tooth.${i}`,
          w: 2.3,
          p: 0.7,
          seed: 96 + i,
          hand: 0.3,
        }),
      );
    });
    const k = 0.55 + 0.45 * s2;
    fr.push(
      M.line(
        [
          at5(-20, -22 + 1.5 * (1 - k)),
          at5(-14, -27.5),
          at5(-7, -30.4),
          at5(0, -31.2),
          at5(7, -30.4),
          at5(14, -27.5),
          at5(20, -22 + 1.5 * (1 - k)),
        ],
        { key: 'hatch.mouth', w: 3.3, p: 0.85, seed: 91 },
      ),
    );
    fr.push(
      M.line([at5(-20, -22), at5(-23.5, -19.5)], {
        key: 'hatch.mouthTick.0',
        w: 2.6,
        p: 0.7,
        seed: 97,
        hand: 0.3,
      }),
    );
    fr.push(
      M.line([at5(20, -22), at5(23.5, -19.5)], {
        key: 'hatch.mouthTick.1',
        w: 2.6,
        p: 0.7,
        seed: 98,
        hand: 0.3,
      }),
    );
  }
  marks.push(...fade2(prof, aProf), ...fade2(fr, aFront));
  const blushAt = (c, rx, ry, key2, seed, a) => {
    const poly = Array.from({ length: 12 }, (_, i) => [
      c[0] + Math.cos((i / 12) * TAU8) * rx,
      c[1] + Math.sin((i / 12) * TAU8) * ry,
    ]);
    return fade2(
      crayonFill(poly, {
        color: 'rose',
        w: 9,
        gap: 4.6,
        angle: 28,
        p: 0.4 + 0.3 * clamp014(P.blush ?? 0.4),
        key: key2,
        seed,
        off: [2, 1],
        chain: [3, 5],
        skip: 0.05,
        inset: 0.15,
      }),
      a,
    );
  };
  marks.push(...blushAt(at5(-14, -11), 10, 6.5, 'hatch.blush', 95, aProf));
  if (aFront > 0.05) marks.push(...blushAt(at5(26, -13), 8, 6, 'hatch.blushB', 99, aFront));
  marks.discs = discs;
  return marks;
}
var clipMany = (marks, polys, keep = 'out') => {
  let m = marks;
  for (const pg of polys) if (pg && pg.length > 2) m = clipPoly(m, pg, keep);
  return m;
};
function assemble(P) {
  const g = rig3(P);
  const { R: R3, RH, RT } = g;
  const marks = [];
  const headOut = outlineOf(RH, { capStart: true, capEnd: true });
  const bodyOut = outlineOf(R3, { capStart: true, capEnd: false });
  const tailOut = outlineOf(RT, { capEnd: false });
  const legN = legMarks(g, 'n', P, bodyOut.all);
  const legF = legMarks(g, 'f', P, bodyOut.all, legN.polys);
  const thigh = null;
  let capMarks = [],
    capPoly = null;
  const face = g.face;
  const capK = Math.max(
    smooth6((0.9 - Math.abs(face)) / 0.5) * (1 - smooth6((0.35 - Math.abs(face)) / 0.35)),
    smooth6((Math.abs(P.head ?? 0) + Math.max(0, -(P.look?.[1] ?? 0)) * 0.3 - 0.2) / 0.3),
  );
  if ((P.cap ?? 1) > 0.01) {
    const slide = 10 * capK * (1 - clamp014(P.capPop ?? 0));
    const base = add(
      add(g.Hc, mul(g.hu, HEAD_R - 8 + (P.capDy ?? 0))),
      add(mul(g.hd, -slide + (P.capDx ?? 0)), [0, 0]),
    );
    const cp = {
      x: base[0],
      y: base[1],
      s: lerp9(0.78, 0.7, capK),
      rot: g.aH - 0.16 + g.sgn * (P.capRot ?? 0),
      flip: g.sgn < 0,
      capOn: 1,
      pop: P.capPop ?? 0,
    };
    capMarks = shellCap(cp);
    capPoly = shellCapPoly(cp);
  }
  const faceM = faceMarks(g, P, headOut.all);
  if (capMarks.length) capMarks = clipMany(capMarks, faceM.discs);
  const hideHead = capPoly ? [capPoly] : [];
  const bodyLoop = bodyOut.top.slice().reverse().concat(bodyOut.capS, bodyOut.bot);
  marks.push(
    ...clipMany(
      [M.line(bodyLoop, { key: 'hatch.body', w: 3.6, p: 0.86, seed: 1, hand: 1 })],
      [headOut.all, thigh, ...hideHead],
    ),
  );
  const tailLoop = tailOut.top.concat(tailOut.bot.slice().reverse());
  marks.push(
    ...clipMany(
      [M.line(tailLoop, { key: 'hatch.tail', w: 3.4, p: 0.84, seed: 5, hand: 1 })],
      [bodyOut.all],
    ),
  );
  marks.push(
    ...clipMany(
      [M.loop(headOut.all, { key: 'hatch.head', w: 3.6, p: 0.88, seed: 3, hand: 0.9 })],
      hideHead,
    ),
  );
  const back = bodyOut.top
    .slice(0, Math.floor(bodyOut.top.length * 0.8))
    .map(([x, y]) => [x + 1.4, y - 2.6]);
  marks.push(
    ...clipMany(
      [M.line(back.reverse(), { key: 'hatch.body2', w: 2.5, p: 0.3, seed: 2, reveal: [0.05, 0.85] })],
      [headOut.all, ...hideHead],
    ),
  );
  marks.push(
    ...clipMany(
      [
        M.line(
          headOut.top.map(([x, y]) => [x - 1.8 * g.sgn, y - 2.6]),
          { key: 'hatch.head2', w: 2.5, p: 0.3, seed: 4, reveal: [0.1, 0.8] },
        ),
      ],
      hideHead,
    ),
  );
  const per = R3.per;
  const iP = 0;
  {
    const lower = [],
      upper = [];
    for (let i = 1; i <= 11.6; i += 0.8) {
      lower.push(rp(R3, i, -0.98));
      upper.push(rp(R3, i + 0.4 * Math.sin(i * 1.7), 0.02 - 0.16 * Math.sin(i * 2.3 + 1)));
    }
    const region = lower.concat(upper.reverse());
    const bl = crayonFill(region, {
      color: 'marigold',
      w: 20,
      gap: 7,
      angle: 30,
      p: 0.58,
      key: 'hatch.belly',
      seed: 111,
      off: [3, 3],
      chain: [6, 12],
      skip: 0.03,
      inset: 0.14,
      cross: 1,
    });
    marks.push(...clipMany(bl, [thigh, headOut.all]));
  }
  [iP + 4, iP + 6.3, iP + 8, iP + 10.4].forEach((i, n) => {
    const a = rp(R3, i, -0.97),
      b = rp(R3, i + 2.2, -0.66),
      c = rp(R3, i + 1.2, -0.84);
    marks.push(
      ...clipMany(
        [
          M.line([a, [c[0] + 1.5, c[1] + 0.6], b], {
            key: `hatch.belly.h.${n}`,
            w: 2.8,
            p: 0.55,
            seed: 130 + n,
            hand: 0.5,
          }),
        ],
        [thigh, headOut.all],
      ),
    );
  });
  if (g.turn < 0.6)
    for (let n = 0; n < 4; n++) {
      const i = 5.2 + n * 0.9;
      marks.push(
        ...M.fade(
          [
            M.line([rp(RH, i, -0.96), rp(RH, i + 0.9, -0.7)], {
              key: `hatch.jaw.${n}`,
              w: 2.6,
              p: 0.5,
              seed: 150 + n,
              hand: 0.4,
            }),
          ],
          1 - smooth6(g.turn / 0.6),
        ),
      );
    }
  for (let n = 0; n < 3; n++) {
    const a = rp(R3, 0.6 + n * 1.1, -0.95),
      b = rp(R3, 0.2 + n * 1.1, -0.55);
    marks.push(
      ...clipMany(
        [M.line([a, b], { key: `hatch.rump.${n}`, w: 2.6, p: 0.45, seed: 160 + n, hand: 0.4 })],
        [thigh],
      ),
    );
  }
  marks.push(...legF.marks, ...legN.marks);
  marks.push(...clipPoly(armMarks(g, 'n', P), headOut.all, 'out'));
  if ((P.armFar ?? 0) > 0.5) marks.push(...clipMany(armMarks(g, 'f', P), [bodyOut.all, headOut.all]));
  marks.push(...faceM);
  marks.push(...capMarks);
  if (Math.abs(P.flick ?? 0) > 0.05) {
    const sg = Math.sign(P.flick),
      m = Math.abs(P.flick);
    for (let i = 0; i < 3; i++) {
      const p0 = [g.Hc[0] + sg * (54 + i * 8), g.Hc[1] - 14 + i * 20],
        p1 = [p0[0] + sg * (9 + 8 * m), p0[1] - 5 + i * 5.5];
      marks.push(
        M.line([p0, p1], {
          key: `hatch.flick.${i}`,
          w: 2.3,
          p: 0.55,
          seed: 170 + i,
          hand: 0.3,
          boil: 0.5,
        }),
      );
    }
  }
  const sil = [headOut.all, bodyOut.all, tailLoop, ...legN.polys, ...legF.polys];
  if (capPoly) sil.push(capPoly);
  return { marks, sil, g };
}
function place4(list, P) {
  let out2 = list;
  const sq3 = P.squash ?? 1;
  if (sq3 !== 1) out2 = M.xf(out2, { sy: sq3, sx: 1 / Math.sqrt(sq3), ox: 0, oy: 0 });
  if (P.rot) out2 = M.xf(out2, { rot: P.rot, ox: 0, oy: -70 });
  const flip = !!P.flip;
  const fwd = (P.fwd ?? 0) * (flip ? -1 : 1);
  return M.xf(out2, { x: P.x + fwd, y: P.y - (P.lift ?? 0), s: P.s, flip, salt: P.salt });
}
function hatchling(pose = {}) {
  const P = { x: 540, y: 780, s: 1, ...pose };
  const { marks } = assemble(P);
  let placed = place4(marks, P);
  if (P.rimWorld && (P.rimOn ?? 1) > 0.5) {
    const drop = (P.rimDrop ?? 0) * (P.s ?? 1);
    placed = clipAbove(
      placed,
      drop ? P.rimWorld.map(([x, y]) => [x, y >= 9e4 ? y : y + drop]) : P.rimWorld,
    );
  }
  if ((P.alpha ?? 1) < 1) placed = M.fade(placed, P.alpha);
  return placed;
}
function silhouette2(pose = {}) {
  const P = { x: 540, y: 780, s: 1, ...pose };
  const { sil } = assemble(P);
  return sil.map((poly) => place4([{ tool: 'bp', pts: poly.map((p) => p.slice()) }], P)[0].pts);
}
function peekAt(eggPose = {}) {
  const s = eggPose.s ?? 1;
  const ex = eggPose.x ?? 540,
    ey = eggPose.y ?? 710;
  const rim = eggRim({ ...eggPose, wobble: eggPose.wobble ?? 0 });
  const a = rim[1],
    b = rim[rim.length - 2];
  const flip = !!eggPose.flip;
  const kL = 140 * s,
    kR = 46 * s;
  const left = flip ? kR : kL,
    right = flip ? kL : kR;
  const skirt = [
    [a[0] - left, 1e5],
    [a[0] - left + 0.02, a[1]],
    [a[0], a[1]],
    ...rim.slice(2, -2),
    [b[0], b[1]],
    [b[0] + right, b[1]],
    [b[0] + right + 0.02, 1e5],
  ];
  return { x: ex + 18 * s, y: ey - 24 * s, s, flip, rimWorld: skirt };
}
var BASE = {
  hip: HIP_H,
  lean: 0,
  neck: 0,
  head: 0,
  look: [0, 0],
  face: 1,
  blink: 0,
  wink: 0,
  squeeze: 0,
  happy: 0,
  mouth: 0,
  smile: 0.35,
  oh: 0,
  cross: 0,
  blush: 0.4,
  armN: 0,
  armF: 0,
  armUp: 0,
  armBend: 0,
  tail: 0,
  tailAmp: 0.05,
  tailPhase: 0,
  fwd: 0,
  lift: 0,
  rot: 0,
  squash: 1,
  cap: 1,
  capPop: 0,
  pelvisX: 0,
  footN: [1, 0, 0.05],
  footF: [-13, 0, 0.05],
  stride: 0,
  step: 0,
  run: 0,
  pupil: 0.66,
  eyeOpen: 1,
};
var mixv = (a, b, u) => {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * u;
  if (Array.isArray(a) && Array.isArray(b)) return a.map((v, i) => mixv(v, b[i], u));
  return u < 0.5 ? a : b;
};
var EASES = {
  lin: (u) => u,
  in: E7.inQuad,
  out: E7.outQuad,
  inOut: E7.smooth,
  back: (u) => E7.outBack(u, 2.2),
  backSoft: (u) => E7.outBack(u, 1.2),
  cubIn: E7.in,
  cubOut: E7.out,
  snap: (u) => (u < 0.999 ? 0 : 1),
  hold: (u) => (u < 1 ? 0 : 1),
};
function track(k, keys, base = BASE) {
  const full = (p) => ({ ...base, ...p });
  if (k <= keys[0][0]) return full(keys[0][1]);
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, p0] = keys[i],
      [t1, p1, e] = keys[i + 1];
    if (k <= t1) {
      const u = EASES[e || 'inOut']((k - t0) / (t1 - t0));
      const A = full(p0),
        B = full(p1),
        out = {};
      for (const key2 of Object.keys(B)) out[key2] = mixv(A[key2], B[key2], u);
      return out;
    }
  }
  return full(keys[keys.length - 1][1]);
}
var blinkAt5 = (k, list) => {
  for (const f of list) {
    if (k === f) return 0.8;
    if (k === f + 1) return 1;
    if (k === f + 2) return 0.35;
  }
  return 0;
};
var REST_HC = rig3({}).Hc;
function withT(p, k, extra = {}) {
  return { ...p, t: k, ...extra };
}
var inEgg = (p) => ({
  ...p,
  lean: (p.lean ?? 0) - 0.38,
  neck: (p.neck ?? 0) - 0.42,
  neckLen: 1.25,
  lift: (p.lift ?? 0) - 26,
  armUp: Math.max(p.armUp ?? 0, 0.15),
});
var prone = {
  hip: 40,
  lean: 0.16,
  neck: 0.7,
  head: 0.55,
  look: [0.5, 0.6],
  mouth: 0,
  smile: 0.1,
  armN: 1.7,
  armF: 1.5,
  armBend: 0.2,
  footN: [-46, -6, 0.9],
  footF: [-30, -4, 0.8],
  tail: -0.1,
  tailAmp: 0.02,
  eyeOpen: 0.9,
};
var crouch = {
  hip: 50,
  lean: 0.3,
  neck: 0.42,
  head: -0.3,
  look: [0.9, 0.1],
  footN: [14, 0, 0.05],
  footF: [-6, 0, 0.05],
  armN: 0.5,
  armF: 0.4,
  armBend: 0.2,
  tail: 0.5,
  pupil: 0.8,
  smile: 0.2,
  cross: 0,
};
function zipPath2(kk) {
  const K = [
    [0, -330, -250],
    [7, -150, -235],
    [13, 30, -230],
    [17, 120, -170],
    [21, 160, -128],
    [23, 168, -140],
    [29, 520, -300],
  ];
  const kc = cl3(kk, 0, 29);
  for (let i = 0; i < K.length - 1; i++)
    if (kc <= K[i + 1][0]) {
      const u = smooth6((kc - K[i][0]) / (K[i + 1][0] - K[i][0]));
      return [lerp9(K[i][1], K[i + 1][1], u), lerp9(K[i][2], K[i + 1][2], u) + 6 * Math.sin(kc * 1.9)];
    }
  return [520, -300];
}
function localTarget(pose, world) {
  const s = pose.s ?? 1,
    fl = pose.flip ? -1 : 1;
  return [((world[0] - (pose.x ?? 540)) / s) * fl, (world[1] - (pose.y ?? 780)) / s];
}
var actions7 = {
  // head pops out of the egg over the rim (rise with overshoot), stares at the viewer, blinks twice (f12, f18), then spots something
  peek: (k) =>
    withT(
      inEgg(
        track(k, [
          [0, { lift: -20, face: 0, smile: 0.55, look: [0, 0.1], head: 0.05 }],
          [6, { lift: 98, face: 0, smile: 0.6, look: [0, 0], head: -0.04 }, 'back'],
          [10, { lift: 86, face: 0.03, smile: 0.5, head: 0 }],
          [15, { lift: 86, face: 0.05, head: -0.22, neck: -0.05, look: [0.15, -0.1], smile: 0.6 }],
          [19, { lift: 87, face: 0.1, head: 0.04, look: [0, 0.05] }],
          [23, { lift: 86, face: 0.45, head: -0.16, look: [0.95, -0.55], smile: 0.3, mouth: 0.12 }],
        ]),
      ),
      k,
      { blink: blinkAt5(k, [12, 18]) },
    ),
  // the head follows opts.target (function k -> [x,y] in LOCAL coords, or a point); eyes lead, head lags 4 frames; eyes cross when it's close
  followDragonfly: (k, opts = {}) => {
    const tg = opts.target ?? zipPath2;
    const at5 = typeof tg === 'function' ? tg : () => tg;
    const eT = at5(k),
      hT = at5(k - 4);
    const ex = eT[0] - (REST_HC[0] + 10),
      ey = eT[1] - (REST_HC[1] + 6);
    const dist = Math.hypot(eT[0] - REST_HC[0], eT[1] - REST_HC[1]);
    const hx = hT[0] - REST_HC[0],
      hy = hT[1] - REST_HC[1];
    const cross2 = smooth6((175 - dist) / 90);
    const face = cl3(hx / 75, -1, 1);
    const look = [cl3(ex / 80, -1, 1), cl3(ey / 80, -1, 1)];
    return withT(
      inEgg({
        ...BASE,
        lift: 86 + 3 * Math.sin(k * 0.55),
        face,
        look,
        cross: cross2,
        head: cl3(hy / 220, -0.5, 0.3) - 0.05,
        neck: cl3(hy / 320, -0.3, 0.2),
        mouth: 0,
        oh: cross2 > 0.4 ? 0.7 : 0,
        smile: 0.3,
        tailAmp: 0.14,
        armUp: 0.25 * cross2,
        lean: cl3(hx / 900, -0.1, 0.1),
      }),
      k,
      { blink: blinkAt5(k, [26]) },
    );
  },
  // 20 f: anticipation head-back (6 f), the SMEAR (f7: stretched, head already going forward), the SNAP (f8, squashed), settle; the shell cap pops off f6..f19 and lands back on
  sneeze: (k) =>
    withT(
      inEgg(
        track(k, [
          [0, { head: 0, lean: 0, smile: 0.3 }],
          [
            3,
            { head: -0.4, neck: -0.25, lean: -0.1, mouth: 0.35, blink: 0.25, armUp: 0.1, hip: 76 },
            'out',
          ],
          [
            6,
            {
              head: -0.62,
              neck: -0.32,
              lean: -0.16,
              mouth: 0.7,
              squeeze: 0.7,
              oh: 0,
              armUp: 0.2,
              hip: 79,
              look: [0, -0.6],
            },
            'inOut',
          ],
          [
            7,
            {
              head: 0.06,
              neck: 0.1,
              lean: 0.06,
              mouth: 1,
              squeeze: 1,
              armUp: 0.05,
              hip: 73,
              squash: 1.15,
              smile: 0,
              look: [0, 0.1],
            },
            'snap',
          ],
          [
            8,
            {
              head: 0.62,
              neck: 0.5,
              lean: 0.34,
              mouth: 1,
              squeeze: 1,
              armUp: 0,
              hip: 66,
              squash: 0.9,
              smile: 0,
            },
            'snap',
          ],
          [
            10,
            {
              head: 0.55,
              neck: 0.4,
              lean: 0.3,
              mouth: 0.8,
              squeeze: 1,
              hip: 60,
              squash: 0.8,
              look: [0, 0.4],
            },
            'out',
          ],
          [
            11,
            { head: 0.36, neck: 0.26, lean: 0.2, mouth: 0.5, squeeze: 0.9, hip: 68, squash: 0.95 },
            'inOut',
          ],
          [
            13,
            { head: 0.2, neck: 0.12, lean: 0.1, mouth: 0.2, squeeze: 0.8, hip: 76, squash: 1.08 },
            'back',
          ],
          [
            16,
            {
              head: -0.06,
              neck: 0,
              lean: 0.02,
              mouth: 0,
              squeeze: 0,
              hip: 73,
              squash: 0.98,
              smile: 0.2,
              look: [0.2, 0.1],
            },
          ],
          [19, { head: 0.02, lean: 0, hip: 74, squash: 1, smile: 0.4, look: [0.5, 0] }],
        ]),
      ),
      k,
      {
        lift: 60 + (k >= 7 && k <= 15 ? 26 * Math.sin(Math.PI * Math.min(1, (k - 6) / 10)) : 0),
        capPop: clamp014((k - 6) / 13),
        blink: blinkAt5(k, [16]),
        tailAmp: 0.05 + (k > 8 ? 0.1 * Math.exp(-(k - 8) * 0.2) : 0),
      },
    ),
  // wobbly scramble up and over the egg rim, tipping out head first (ends nose-down in the air; faceplant continues).
  // rimDrop slides the rim clip down from f16 so the legs and belly come out from behind the shell gradually instead of popping
  climbOut: (k) =>
    withT(
      track(k, [
        [
          0,
          {
            lift: 86,
            lean: -0.05,
            armUp: 0.9,
            neck: -0.2,
            head: -0.2,
            mouth: 0.15,
            look: [0.3, -0.4],
            footN: [1, 0, 0.05],
            footF: [-13, 0, 0.05],
          },
        ],
        [
          5,
          {
            lift: 104,
            hip: 80,
            armUp: 1,
            lean: -0.05,
            neck: -0.25,
            footN: [14, -20, 0.5],
            footF: [-4, -6, 0],
            mouth: 0.3,
            look: [0.5, -0.5],
          },
          'out',
        ],
        [
          8,
          {
            lift: 121,
            fwd: 6,
            hip: 74,
            armUp: 0.95,
            lean: 0.12,
            footN: [8, -28, 0.55],
            footF: [-14, -16, -0.1],
            mouth: 0.35,
            look: [0.55, -0.2],
            tail: -0.5,
          },
        ],
        [
          11,
          {
            lift: 122,
            fwd: 20,
            hip: 66,
            lean: 0.35,
            armUp: 0.85,
            footN: [-2, -34, 0.6],
            footF: [-24, -26, -0.3],
            rot: 0.12,
            mouth: 0.4,
            head: 0.1,
            neck: 0.1,
            look: [0.6, 0.1],
            tail: -1.2,
          },
        ],
        [
          16,
          {
            lift: 136,
            fwd: 52,
            hip: 62,
            lean: 0.45,
            armUp: 0.4,
            footN: [-14, -46, 0.9],
            footF: [-36, -40, -0.4],
            rot: 0.45,
            mouth: 0.6,
            oh: 0,
            head: 0.2,
            neck: 0.2,
            look: [0.3, 0.8],
            tail: -1.7,
          },
        ],
        [
          21,
          {
            lift: 140,
            fwd: 96,
            hip: 60,
            lean: 0.4,
            armUp: 0.2,
            footN: [-30, -58, 1],
            footF: [-50, -52, 0.4],
            rot: 0.72,
            mouth: 0.8,
            head: 0.2,
            look: [0, 1],
            squeeze: 0.3,
            tail: -1.9,
          },
        ],
        [
          26,
          {
            lift: 98,
            fwd: 134,
            hip: 60,
            lean: 0.4,
            armUp: 0.1,
            armN: -0.6,
            footN: [-34, -64, 0.8],
            footF: [-56, -60, 0.5],
            rot: 0.86,
            mouth: 0.9,
            squeeze: 0.6,
            tail: -1.5,
          },
          'in',
        ],
        [
          29,
          {
            lift: 46,
            fwd: 150,
            hip: 60,
            lean: 0.4,
            armN: -0.9,
            armF: -0.9,
            footN: [-34, -64, 0.8],
            footF: [-56, -60, 0.5],
            rot: 0.9,
            mouth: 0.9,
            squeeze: 1,
            tail: -1.2,
          },
          'in',
        ],
      ]),
      k,
      {
        tailAmp: k >= 10 && k <= 24 ? 0.03 : 0.1,
        rimOn: k < 24 ? 1 : 0,
        rimDrop: Math.max(0, k - 16) * 45,
      },
    ),
  // lands nose first, slaps down flat (squash + rebound), lies stunned. ~f0-3 drop, f4-6 slap, rest
  faceplant: (k) =>
    withT(
      track(k, [
        [
          0,
          {
            lift: 46,
            fwd: 0,
            rot: 0.9,
            hip: 60,
            lean: 0.4,
            neck: 0.3,
            head: 0.3,
            armN: -0.9,
            armF: -0.9,
            footN: [-34, -64, 0.8],
            footF: [-56, -60, 0.5],
            mouth: 0.9,
            squeeze: 1,
            tail: -1.2,
          },
        ],
        [
          3,
          {
            lift: 0,
            fwd: 12,
            rot: 0.75,
            squash: 0.78,
            hip: 58,
            lean: 0.45,
            neck: 0.5,
            head: 0.5,
            armN: 1.2,
            armF: 1,
            footN: [-40, -40, 0.8],
            footF: [-60, -34, 0.5],
            mouth: 0.5,
            squeeze: 1,
            tail: -0.5,
          },
          'in',
        ],
        [
          5,
          {
            lift: 0,
            fwd: 22,
            rot: 0.2,
            squash: 0.68,
            hip: 46,
            lean: 0.2,
            neck: 0.6,
            head: 0.5,
            armN: 1.5,
            armF: 1.3,
            footN: [-44, -6, 0.5],
            footF: [-62, -8, 0.5],
            mouth: 0.2,
            squeeze: 1,
          },
          'in',
        ],
        [8, { lift: 3, fwd: 24, rot: 0.06, squash: 1.06, ...prone, squeeze: 0.7 }, 'back'],
        [11, { lift: 0, fwd: 24, rot: 0.02, squash: 0.98, ...prone, squeeze: 0, eyeOpen: 0.8 }],
        [15, { lift: 0, fwd: 24, rot: 0, ...prone, look: [0.6, 0.3], eyeOpen: 1 }],
      ]),
      k,
      { blink: blinkAt5(k, [12]), tailAmp: 0.02 },
    ),
  // pushes up on its arms, rear first, wobbles, overshoots, stands
  getUp: (k) =>
    withT(
      track(k, [
        [0, { ...prone }],
        [
          4,
          {
            ...prone,
            hip: 47,
            lean: 0.34,
            neck: 0.4,
            head: 0.1,
            armN: 1.4,
            armF: 1.3,
            footN: [2, 0, 0.1],
            footF: [-14, 0, 0.1],
            look: [0.2, 0.6],
            mouth: 0.15,
            eyeOpen: 1,
          },
          'in',
        ],
        [
          8,
          {
            hip: 66,
            lean: 0.36,
            neck: 0.3,
            head: -0.1,
            armN: 0.6,
            armF: 0.6,
            footN: [8, 0, 0.05],
            footF: [-10, 0, 0.05],
            mouth: 0.15,
            look: [0.5, 0.2],
            smile: 0.1,
          },
          'out',
        ],
        [
          11,
          {
            hip: 82,
            lean: -0.05,
            neck: -0.1,
            head: -0.05,
            armUp: 0.3,
            footN: [11, 0, 0.05],
            footF: [-8, 0, 0.05],
            look: [0.3, 0],
            smile: 0.2,
            pelvisX: 5,
          },
          'back',
        ],
        [14, { hip: 72, lean: 0.06, pelvisX: -3, smile: 0.25, look: [0.6, 0] }],
        [17, { hip: 74, lean: 0, pelvisX: 0, look: [0.1, 0], smile: 0.4 }],
      ]),
      k,
      { fwd: 24, blink: blinkAt5(k, [9]), tailAmp: 0.1 },
    ),
  // full-body shake-off: a hard, decaying whole-body rotation and shudder, tail whip, jaw flap; the shell cap lags two frames behind
  // the head and swings the other way (follow-through), and dust flicks fly off at the extremes
  shake: (k) => {
    const ph = (kk) => kk * 2.3;
    const A = (kk) => (kk < 0 ? 0 : Math.exp(-kk * 0.11) * (kk >= 1 ? 1 : 0.3));
    const a = A(k);
    const rotAt = (kk) => 0.32 * Math.sin(ph(kk)) * A(kk);
    const flick2 =
      Math.abs(Math.sin(ph(k))) > 0.86 && k < 10 ? Math.sign(Math.sin(ph(k))) * (0.4 + 0.6 * a) : 0;
    return withT(
      {
        ...BASE,
        fwd: 24,
        rot: rotAt(k),
        squash: 1 + 0.06 * Math.sin(ph(k) * 2) * a,
        pelvisX: 12 * Math.sin(ph(k) + 1.2) * a,
        head: 0.5 * Math.sin(ph(k) + 0.5) * a,
        squeeze: k < 9 ? 0.9 : 0,
        mouth: 0.2 + 0.14 * Math.sin(ph(k) * 2) * a,
        tailAmp: 0.4 * a + 0.05,
        tailPhase: k / 3.2,
        armN: 0.6 * Math.sin(ph(k) + 2) * a,
        armF: -0.6 * Math.sin(ph(k) + 2) * a,
        hip: 74 - 4 * a,
        smile: 0.2,
        look: [0.3 * Math.sin(ph(k)), 0],
        neck: 0.12 * Math.sin(ph(k)) * a,
        capRot: -0.55 * rotAt(k - 2) - 0.25 * Math.sin(ph(k - 2) + 0.5) * A(k - 2),
        capDx: 6 * Math.sin(ph(k - 2) + 0.5) * A(k - 2),
        capDy: 2 * Math.abs(Math.sin(ph(k - 2))) * A(k - 2),
        flick: flick2,
      },
      k,
      { blink: blinkAt5(k, [11]) },
    );
  },
  // turns to the viewer and grins (cheeky): the smile opens into a wide D with tongue and teeth from f10 to f20, a wink, tail wag
  grin: (k) =>
    withT(
      track(k, [
        [0, { face: 1, look: [0.4, 0], smile: 0.35, fwd: 24 }],
        [3, { face: 1, head: -0.05, look: [0.2, 0], smile: 0.3, hip: 70, fwd: 24 }, 'out'],
        [
          8,
          { face: 0, head: -0.06, look: [0, 0], smile: 1, hip: 76, fwd: 24, lean: -0.05, blush: 0.9 },
          'back',
        ],
        [
          11,
          { face: 0, head: -0.08, look: [0, 0], smile: 1, mouth: 0.34, hip: 75, fwd: 24, blush: 1 },
          'out',
        ],
        [15, { face: 0, head: -0.1, look: [0, 0], smile: 1, mouth: 0.3, hip: 74, fwd: 24, blush: 1 }],
        [
          18,
          {
            face: 0,
            head: -0.14,
            look: [0, 0],
            smile: 1,
            mouth: 0.34,
            hip: 72,
            fwd: 24,
            blush: 1,
            wink: 1,
          },
          'out',
        ],
        [
          21,
          {
            face: 0,
            head: -0.08,
            look: [0, 0],
            smile: 1,
            mouth: 0.22,
            hip: 76,
            fwd: 24,
            blush: 1,
            wink: 0,
          },
          'back',
        ],
        [23, { face: 0, head: -0.06, look: [0, 0], smile: 1, mouth: 0.08, hip: 74, fwd: 24, blush: 1 }],
      ]),
      k,
      { tailAmp: 0.22, tailPhase: k / 5, blink: blinkAt5(k, [10]) },
    ),
  // cat-pounce stalk: crouch, locked eyes, butt wiggle (rear bobs, pelvis sways, tail whips), then coils
  stalk: (k) => {
    const c = track(k, [
      [0, { hip: 70, lean: 0.05, neck: 0.1, head: -0.1, look: [0.9, -0.2] }],
      [5, crouch, 'out'],
      [18, { ...crouch, hip: 46, lean: 0.34 }],
      [23, { ...crouch, hip: 40, lean: 0.42, neck: 0.5, head: -0.34, tail: 0.8 }, 'in'],
    ]);
    const w = k >= 5 ? clamp014((k - 5) / 4) : 0;
    const wig = Math.sin((k - 5) * (TAU8 / 6)) * w * (k > 18 ? 0.55 : 1);
    return withT(
      {
        ...c,
        hip: c.hip + 5 * wig,
        pelvisX: 5 * Math.cos((k - 5) * (TAU8 / 6)) * w,
        tailAmp: 0.3 * w + 0.05,
        tailPhase: k / 6,
        fwd: 0,
        pupil: 0.66 + 0.16 * w,
      },
      k,
      { blink: blinkAt5(k, [21]) },
    );
  },
  // coil (f4), spring (f5 is the stretched smear, f6 the full extension), flight arc, belly-flop miss (f15), forward tumble (f16..29, a
  // slow 13-frame somersault), lands dazed (f30) and wobbles. root motion: fwd ~ 220, lift arc, rot. 34 frames
  pounce: (k) => {
    const c = track(k, [
      [0, { ...crouch, hip: 40, lean: 0.42 }],
      [4, { ...crouch, hip: 34, lean: 0.5, squash: 0.86, armN: 0.9, tail: 0.9, pupil: 0.85 }, 'out'],
      [
        5,
        {
          hip: 50,
          lean: 0.24,
          neck: 0.1,
          head: -0.02,
          squash: 1.17,
          armN: 0.15,
          armF: 0.1,
          footN: [-22, -4, 0.4],
          footF: [-38, -2, 0.3],
          mouth: 0.4,
          look: [1, -0.1],
          pupil: 0.85,
          tail: 0.75,
        },
        'snap',
      ],
      [
        6,
        {
          hip: 62,
          lean: 0.02,
          neck: -0.1,
          head: -0.05,
          squash: 1.06,
          armN: -0.7,
          armF: -0.6,
          footN: [-36, -8, 0.6],
          footF: [-52, -4, 0.5],
          mouth: 0.6,
          look: [1, -0.2],
          pupil: 0.85,
          tail: 0.5,
        },
        'out',
      ],
      [
        10,
        {
          hip: 58,
          lean: 0.06,
          neck: 0.05,
          head: 0.02,
          armN: -0.8,
          armF: -0.7,
          footN: [-60, -22, 0.9],
          footF: [-74, -14, 0.7],
          mouth: 0.9,
          look: [1, 0.2],
          pupil: 0.9,
          tail: 0.4,
        },
        'inOut',
      ],
      [
        14,
        {
          hip: 58,
          lean: 0.22,
          neck: 0.25,
          head: 0.25,
          armN: -0.9,
          armF: -0.8,
          footN: [-62, -26, 1],
          footF: [-76, -18, 0.8],
          mouth: 1,
          look: [0.7, 0.8],
          pupil: 0.9,
          tail: 0.3,
        },
        'inOut',
      ],
      [
        15,
        {
          hip: 46,
          lean: 0.25,
          neck: 0.5,
          head: 0.45,
          squash: 0.7,
          armN: 1.3,
          armF: 1.1,
          footN: [-34, 0, 0.5],
          footF: [-52, 0, 0.4],
          mouth: 0.4,
          squeeze: 1,
          look: [0.5, 0.8],
        },
        'snap',
      ],
      [
        18,
        {
          hip: 56,
          lean: 0.42,
          neck: 0.4,
          head: 0.5,
          squash: 1.1,
          armN: 1,
          armF: 1,
          footN: [-20, -22, 0.9],
          footF: [-40, -30, 0.9],
          mouth: 0.3,
          squeeze: 0.7,
          look: [0, 0.6],
        },
        'back',
      ],
      [
        27,
        {
          hip: 52,
          lean: 0.5,
          neck: 0.5,
          head: 0.5,
          armN: 1,
          armF: 1,
          footN: [-2, -40, 1],
          footF: [-24, -42, 1],
          mouth: 0.5,
          squeeze: 0.3,
          look: [0.5, 0.5],
          tail: 0.8,
        },
        'inOut',
      ],
      [
        30,
        {
          hip: 58,
          lean: 0.14,
          squash: 0.84,
          footN: [1, 0, 0.1],
          footF: [-13, 0, 0.1],
          mouth: 0,
          smile: 0.1,
          eyeOpen: 0.8,
          blush: 0.9,
        },
        'snap',
      ],
      [
        32,
        {
          hip: 68,
          lean: 0.04,
          squash: 1.04,
          footN: [1, 0, 0.05],
          footF: [-13, 0, 0.05],
          smile: 0.15,
          eyeOpen: 0.85,
          blush: 1,
        },
        'back',
      ],
      [
        33,
        {
          hip: 70,
          lean: 0.03,
          squash: 1,
          footN: [1, 0, 0.05],
          footF: [-13, 0, 0.05],
          smile: 0.15,
          eyeOpen: 0.85,
          blush: 1,
        },
      ],
    ]);
    let fwd = 0,
      lift = 0,
      rot = 0;
    if (k >= 5 && k <= 14) {
      const u = clamp014((k - 4.5) / 9.5);
      fwd = 190 * E7.out(u);
      lift = 62 * 4 * clamp014((k - 5) / 9) * (1 - clamp014((k - 5) / 9)) + 3 * smooth6((k - 4) / 1.5);
      rot = lerp9(-0.55, 0.5, E7.inOutSine(u)) * smooth6((k - 4) / 2);
    } else if (k > 14) {
      const tu = clamp014((k - 16) / 13);
      fwd = 190 + 30 * clamp014((k - 14) / 15);
      rot = k < 16 ? 0.3 : k <= 29 ? 0.4 + (TAU8 - 0.4) * E7.inOutSine(tu) : 0;
      lift = k >= 16 && k < 30 ? 18 * Math.sin(Math.PI * tu) + 4 * (1 - tu) : 0;
      if (k === 29) rot = TAU8;
    }
    const dizzy =
      k >= 30
        ? { look: [0.7 * Math.cos(k * 1.5), 0.5 * Math.sin(k * 1.5)], pelvisX: 3 * Math.sin(k * 2.2) }
        : {};
    return withT({ ...c, fwd, lift, rot, ...dizzy }, k, { tailAmp: 0.14 });
  },
  // run cycle, 12 f, poses on twos, leaning forward and driving off the toes, real bounce (low on the stance, high in the flight),
  // streaming tail, panting grin. Ground speed: actions.run.speed u per frame at s = 1 (lock the feet to the ground with it)
  run: (k) => {
    const kk = k - (k % 2);
    const step = (kk % 12) / 12;
    const bob = Math.cos((step - 0.46) * TAU8 * 2);
    return withT(
      {
        ...BASE,
        footN: null,
        footF: null,
        stride: 1.3,
        run: 1,
        step,
        hip: 70 + 4.5 * bob,
        lean: 0.3,
        neck: 0.06,
        head: -0.16,
        look: [0.6, -0.05],
        lift: 5.5 * (0.5 + 0.5 * bob),
        squash: 1 + 0.035 * bob,
        armN: 0.8 * Math.sin(step * TAU8),
        armF: -0.8 * Math.sin(step * TAU8),
        armBend: 0.3,
        tail: 0.6,
        tailAmp: 0.09,
        tailPhase: step * 2,
        mouth: 0.3,
        smile: 0.7,
        pupil: 0.72,
        rot: 0.025 * Math.sin(step * TAU8 * 2),
      },
      kk,
      {},
    );
  },
  // running, toe catches (f4), arms fly, cartwheels through the air (f5..24), lands in a squash (f25), sheepish recovery
  trip: (k) => {
    const kk = k - (k % 2);
    const gaitOn = k < 5;
    const step = ((kk + 6) % 12) / 12;
    const c = track(k, [
      [0, { lean: 0.24, hip: 66, head: -0.12, look: [0.6, 0], mouth: 0.3, smile: 0.7, armBend: 0.3 }],
      [
        4,
        {
          lean: 0.32,
          hip: 66,
          head: -0.1,
          look: [0.6, 0.4],
          mouth: 0.4,
          footN: [-2, 0, 0.3],
          footF: [-30, -10, 0.2],
        },
      ],
      [
        6,
        {
          lean: 0.6,
          hip: 64,
          head: 0.1,
          look: [0.7, 0.7],
          mouth: 0.9,
          armUp: 0.8,
          footN: [-6, 0, 0.6],
          footF: [-50, -30, 0.5],
          oh: 0,
          eyeOpen: 1,
          pupil: 0.55,
        },
        'out',
      ],
      [
        12,
        {
          lean: 0.5,
          hip: 60,
          neck: 0.2,
          head: 0.2,
          look: [0.3, 0.9],
          mouth: 1,
          armUp: 0.9,
          armBend: 0.5,
          footN: [-30, -40, 0.8],
          footF: [-44, -50, 0.9],
          pupil: 0.5,
        },
        'inOut',
      ],
      [
        18,
        {
          lean: 0.3,
          hip: 60,
          neck: 0.1,
          head: 0.1,
          look: [0, 0.8],
          mouth: 0.8,
          armUp: 0.7,
          footN: [-24, -50, 0.4],
          footF: [-46, -40, 0.6],
          squeeze: 0.4,
        },
        'inOut',
      ],
      [
        24,
        {
          lean: 0.5,
          hip: 62,
          head: 0.3,
          look: [0.4, 0.6],
          mouth: 0.6,
          armUp: 0.3,
          footN: [-6, -14, 0.5],
          footF: [-24, -10, 0.4],
          squeeze: 1,
        },
        'inOut',
      ],
      [
        25,
        {
          lean: 0.2,
          hip: 46,
          head: 0.5,
          squash: 0.58,
          mouth: 0.4,
          armUp: 0,
          armN: 1.3,
          armF: 1.1,
          footN: [-16, 0, 0.3],
          footF: [-40, 0, 0.3],
          squeeze: 1,
          look: [0.4, 0.6],
        },
        'snap',
      ],
      [
        27,
        {
          lean: 0.12,
          hip: 60,
          head: 0.4,
          squash: 1.1,
          mouth: 0.1,
          footN: [-4, 0, 0.1],
          footF: [-24, 0, 0.1],
          squeeze: 0.4,
          armN: 0.8,
          look: [-0.3, 0.3],
        },
        'back',
      ],
      [
        30,
        {
          lean: 0.06,
          hip: 70,
          head: 0.1,
          squash: 0.98,
          mouth: 0,
          smile: 0.2,
          blush: 1,
          footN: [4, 0, 0.1],
          footF: [-16, 0, 0.1],
          look: [-0.5, -0.1],
          eyeOpen: 0.8,
        },
        'inOut',
      ],
    ]);
    let out = c;
    if (gaitOn)
      out = {
        ...c,
        footN: null,
        footF: null,
        stride: 1.5,
        run: 1,
        step,
        armN: 0.8 * Math.sin(step * TAU8),
        armF: -0.8 * Math.sin(step * TAU8),
        tail: 0.6,
      };
    const fl = clamp014((k - 5) / 20);
    const rot = k < 5 ? 0.02 : lerp9(0.05, TAU8 + 0.05, E7.inOutSine(fl));
    const lift = k < 5 ? 3 : k <= 25 ? 96 * 4 * fl * (1 - fl) : 0;
    const fwd =
      k < 5
        ? 0
        : 205 * (k <= 25 ? E7.out(fl) * 0.85 + 0.15 * fl : 1) +
          (k > 25 ? 16 * clamp014((k - 25) / 5) : 0);
    return withT(
      { ...out, fwd, lift: Math.max(0, lift), rot: k >= 26 ? 0 : rot, tailAmp: 0.12 },
      kk < 5 ? kk : k,
      { blink: blinkAt5(k, [28]) },
    );
  },
  // tilts the head up, jaw drops, eyes widen (a giant appears); holds and trembles
  lookUp: (k) =>
    withT(
      track(k, [
        [0, { look: [0.3, 0], smile: 0.3 }],
        [3, { head: 0.05, look: [0.2, -0.2], hip: 72, lean: 0.03, smile: 0.1 }, 'out'],
        [
          10,
          {
            head: -0.78,
            neck: -0.32,
            lean: -0.16,
            look: [0.15, -1],
            mouth: 0.5,
            armUp: 0.2,
            hip: 77,
            pupil: 0.55,
            smile: 0,
          },
          'back',
        ],
        [
          15,
          {
            head: -0.84,
            neck: -0.34,
            lean: -0.18,
            look: [0.1, -1],
            mouth: 1,
            armUp: 0.35,
            hip: 78,
            pupil: 0.5,
            tail: -0.3,
            smile: 0,
          },
          'inOut',
        ],
        [
          23,
          {
            head: -0.86,
            neck: -0.34,
            lean: -0.18,
            look: [0.1, -1],
            mouth: 1,
            armUp: 0.35,
            hip: 78,
            pupil: 0.5,
            tail: -0.3,
            smile: 0,
          },
        ],
      ]),
      k,
      { pelvisX: k > 15 ? 1.2 * Math.sin(k * 2.3) : 0, tailAmp: 0.03, blink: blinkAt5(k, [20]) },
    ),
  // scared scramble: quick short steps, low, head turned to the viewer with a squeak, arms up. root motion fwd 0..80
  squeak: (k) => {
    const kk = k - (k % 2);
    const step = ((kk * 1.4) % 12) / 12;
    const a = smooth6(k / 3);
    return withT(
      {
        ...BASE,
        footN: null,
        footF: null,
        stride: 1.2,
        run: 1,
        step,
        hip: 66 + 3 * Math.cos(step * TAU8 * 2),
        lean: -0.05 + 0.25 * a,
        neck: 0.1,
        face: 1 - a,
        head: -0.22,
        look: [0.1, -0.8],
        oh: 0.85 * a,
        smile: 0,
        armUp: 0.7,
        armBend: 0.4,
        tail: 0.4,
        tailAmp: 0.2,
        tailPhase: step * 2,
        pupil: 0.55,
        fwd: 84 * E7.inOut(k / 17),
        lift: 2,
        squeeze: 0,
        blush: 0.2,
      },
      kk,
      { blink: 0 },
    );
  },
  // boop-tumble: flat squash on the boop (f0..3), rolls up in a ball (ONE full turn, f4..22, so it ends upright), unrolls with arms up,
  // lands from a small hop (f23..28) and sits delighted (f29)
  rolled: (k) => {
    const tuck = {
      lean: 0.6,
      hip: 56,
      neck: 0.5,
      head: 0.7,
      squash: 1,
      armN: 1,
      armF: 1,
      mouth: 0,
      happy: 1,
      smile: 1,
      footN: [16, -34, 0.9],
      footF: [4, -36, 0.9],
      tail: 0.8,
      blush: 1,
    };
    const c = track(k, [
      [0, { lean: 0, smile: 0.5, look: [-0.6, -0.4], cross: 0.4 }],
      [
        2,
        {
          lean: -0.2,
          head: 0.1,
          squash: 0.8,
          mouth: 0.4,
          cross: 0.6,
          oh: 0,
          look: [-0.8, 0.2],
          pelvisX: 6,
          tail: -0.5,
        },
        'out',
      ],
      [5, tuck, 'back'],
      [20, { ...tuck, armN: 1.2, armF: 1.2, mouth: 0.6 }, 'lin'],
      [
        22,
        {
          lean: 0.3,
          hip: 64,
          neck: 0.2,
          head: 0.2,
          armUp: 0.6,
          mouth: 0.8,
          happy: 1,
          smile: 1,
          footN: [8, -16, 0.5],
          footF: [-6, -18, 0.4],
          tail: 0.4,
          blush: 1,
        },
        'inOut',
      ],
      [
        23,
        {
          lean: 0.1,
          hip: 66,
          neck: 0,
          head: -0.1,
          armUp: 0.95,
          mouth: 0.8,
          happy: 1,
          smile: 1,
          footN: [1, 0, 0.05],
          footF: [-13, 0, 0.05],
          squash: 0.84,
          blush: 1,
        },
        'out',
      ],
      [
        25,
        { lean: -0.02, hip: 76, armUp: 1, mouth: 0.8, happy: 1, smile: 1, squash: 1.08, blush: 1 },
        'out',
      ],
      [
        27,
        { lean: 0.06, hip: 68, armUp: 0.9, mouth: 0.7, happy: 1, smile: 1, squash: 0.9, blush: 1 },
        'in',
      ],
      [
        29,
        { lean: 0, hip: 74, armUp: 0.7, mouth: 0.6, happy: 1, smile: 1, squash: 1, blush: 1 },
        'back',
      ],
    ]);
    const roll = k < 4 ? 0 : E7.inOutSine(clamp014((k - 4) / 18));
    const ball = smooth6((k - 3) / 3) * (1 - smooth6((k - 20) / 2.5));
    const rot = k < 4 ? -0.15 * smooth6(k / 3) : k >= 22 ? 0 : TAU8 * roll;
    const hop2 = k >= 23 && k <= 27 ? 15 * Math.sin((Math.PI * (k - 23)) / 4) : 0;
    return withT({ ...c, rot, fwd: 90 * roll, lift: -24 * ball + hop2 }, k, { tailAmp: 0.08 });
  },
};
actions7.peek.len = 24;
actions7.followDragonfly.len = 30;
actions7.sneeze.len = 20;
actions7.climbOut.len = 30;
actions7.faceplant.len = 16;
actions7.getUp.len = 18;
actions7.shake.len = 14;
actions7.grin.len = 24;
actions7.stalk.len = 24;
actions7.pounce.len = 34;
actions7.run.len = 12;
actions7.trip.len = 30;
actions7.lookUp.len = 24;
actions7.squeak.len = 18;
actions7.rolled.len = 30;
actions7.run.speed = (40 * 1.3 * 1.3) / (0.42 * 12);
actions7.climbOut.end = { fwd: 150, lift: 46, rot: 0.9 };
actions7.faceplant.start = { fwd: 0, lift: 46, rot: 0.9 };
actions7.faceplant.end = { fwd: 24, lift: 0, rot: 0 };
actions7.getUp.end = { fwd: 24 };
actions7.pounce.end = { fwd: 220 };
actions7.trip.end = { fwd: 221 };
actions7.squeak.end = { fwd: 84 };
actions7.rolled.end = { fwd: 90 };
var morphKeymap = (() => {
  const km = {
    'egg.shell': 'hatch.body',
    'egg.shell2': 'hatch.body2',
    'egg.shell2b': 'hatch.head2',
    'egg.eye.ring': 'hatch.eye.ring',
    'egg.eye.ring2': 'hatch.eye.ring2',
    'egg.eye.iris': 'hatch.eye.iris',
    'egg.lid.shell': 'cap.shell',
    'egg.lid.shell2': 'cap.shade.0',
  };
  for (let i = 0; i < 3; i++) km[`egg.speck.${i}`] = `hatch.freckle.${i}`;
  for (let i = 0; i < 12; i++) km[`egg.wax.${i}`] = `hatch.belly.${i}`;
  for (let i = 0; i < 16; i++) km[`egg.eye.pupil.${i}`] = `hatch.eye.pupil.${i}`;
  for (let i = 0; i < 12; i++) km[`egg.shade.${i}`] = `hatch.belly.h.${i % 4}`;
  return km;
})();
var morphOpts = { keymap: morphKeymap, wave: 0.25 };
var STRIP_S = 3.4;
var STRIP_XY = { x: 540, y: 800 };
function mk2(name, opts) {
  const f = (i) => hatchling({ ...actions7[name](i, opts), x: STRIP_XY.x, y: STRIP_XY.y, s: STRIP_S });
  return f;
}
var strip_shake = mk2('shake');
var strip_grin = mk2('grin');
var strip_stalk = mk2('stalk');
var strip_run = mk2('run');
var strip_lookUp = mk2('lookUp');
function t01(u, eggPose = {}, pose = {}) {
  const ep = { x: 540, y: 760, s: 1, ...eggPose };
  const s = pose.s ?? 1.9 * ep.s;
  const A = egg(ep);
  const B = hatchling({ ...actions7.getUp(17), x: ep.x, y: ep.y - 150 * ep.s + 87 * s, s, ...pose });
  if (u <= 0) return A;
  if (u >= 1) return B;
  const mapped = A.filter((m) => morphKeymap[m.key]);
  const rest = A.filter((m) => !morphKeymap[m.key]);
  const a = 1 - smooth6(u / 0.3);
  return [...M.morph(mapped, B, u, morphOpts), ...(a > 0.02 ? M.fade(rest, a) : [])];
}

// still-here/creatures/mammal.js
init_engine();
var E8 = M.ease;
var TAU9 = Math.PI * 2;
var cl4 = E8.clamp;
var lerp10 = E8.lerp;
var rotp3 = (p, a, o = [0, 0]) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    x = p[0] - o[0],
    y = p[1] - o[1];
  return [o[0] + x * c - y * s, o[1] + x * s + y * c];
};
var on23 = (k) => Math.floor(k / 2) * 2;
var spr3 = (k, f = 16, d = 0.5) => E8.spring(k / 24, f, d);
var SC3 = 1;
var setScale3 = (s) => {
  SC3 = Math.max(0.5, s || 1);
};
var sw3 = () => cl4(1 + 0.16 * (SC3 - 1), 0.85, 1.5);
function bp4(pts, o = {}) {
  return M.line(pts, { ...o, w: (o.w ?? 3) * sw3(), p: o.p ?? 0.72 });
}
function loopbp(pts, o = {}) {
  return M.loop(pts, { ...o, w: (o.w ?? 3) * sw3(), p: o.p ?? 0.72 });
}
var waxW3 = (w) => Math.max(8, w * Math.pow(SC3, 0.4));
var fillWax3 = (poly, o) =>
  M.scribble(poly, { ...o, w: waxW3(o.w), gap: ((o.gap ?? o.w * 0.78) * Math.pow(SC3, 0.4)) / SC3 });
var fillHatch = (poly, o) =>
  M.hatch(poly, { ...o, gap: Math.max(6, (o.gap ?? 7.5) / SC3), len: o.len ?? 24 });
function disc2(x, y, r, key2, o = {}) {
  const { hl = 0, ...rest } = o;
  const pitch = 2.3 / SC3,
    w = 3 * sw3();
  const turns = Math.max(1.2, (r - 1.2 / SC3) / pitch);
  const steps = Math.ceil(turns * 10);
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      a = 0.9 + t * turns * TAU9,
      rad = Math.max(0.2, (r - 1.4 / SC3) * t);
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad * 0.96]);
  }
  const opt = { w, p: 0.92, key: key2, hand: 0.3, ...rest };
  if (!hl || r * SC3 < 5.2) return M.line(pts, opt);
  const hx = x + hl * 0.34 * r,
    hy = y - 0.4 * r,
    rh = (Math.max(1.4, 0.2 * r * SC3) + w * 0.5) / SC3;
  const pieces = [];
  let cur = [];
  for (const q of pts) {
    if (Math.hypot(q[0] - hx, q[1] - hy) < rh) {
      if (cur.length > 1) pieces.push(cur);
      cur = [];
    } else cur.push(q);
  }
  if (cur.length > 1) pieces.push(cur);
  if (!pieces.length) return M.line(pts, opt);
  return pieces.map((pc, i) => M.line(pc, { ...opt, key: i ? `${key2}.${i}` : key2 }));
}
var blob4 = (x, y, wWorld, key2) => M.dot(x, y, 1.5, { w: wWorld * Math.pow(SC3, 0.4), key: key2 });
function clipX(marks, cutX) {
  if (cutX === void 0 || cutX === null) return marks;
  const out = [];
  const plen = (a) => {
    let l = 0;
    for (let i = 1; i < a.length; i++) l += Math.hypot(a[i][0] - a[i - 1][0], a[i][1] - a[i - 1][1]);
    return l;
  };
  for (const m of M.merge(marks)) {
    const pts = m.closed ? m.pts.concat([m.pts[0]]) : m.pts;
    if (pts.every((q) => q[0] >= cutX)) {
      out.push(m);
      continue;
    }
    let cur = [],
      n = 0;
    const flush = () => {
      if (cur.length >= 2 && plen(cur) >= 6) {
        out.push({ ...m, closed: false, pts: cur, key: m.key ? (n ? `${m.key}~${n}` : m.key) : m.key });
        n++;
      }
      cur = [];
    };
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i],
        ain = a[0] >= cutX;
      if (i > 0) {
        const b = pts[i - 1],
          bin = b[0] >= cutX;
        if (ain !== bin) {
          const t = (cutX - b[0]) / (a[0] - b[0]);
          const q = [cutX, b[1] + (a[1] - b[1]) * t];
          if (ain) {
            cur = [q];
          } else {
            cur.push(q);
            flush();
          }
        }
      }
      if (ain) cur.push(a);
    }
    flush();
  }
  return out;
}
function edges(spine2) {
  const up = [],
    dn = [];
  for (let i = 0; i < spine2.length; i++) {
    const a = spine2[Math.max(0, i - 1)].p,
      b = spine2[Math.min(spine2.length - 1, i + 1)].p;
    let tx = b[0] - a[0],
      ty = b[1] - a[1];
    const l = Math.hypot(tx, ty) || 1;
    tx /= l;
    ty /= l;
    const nx = -ty,
      ny = tx;
    const s = spine2[i];
    up.push([s.p[0] + nx * s.up, s.p[1] + ny * s.up]);
    dn.push([s.p[0] - nx * s.dn, s.p[1] - ny * s.dn]);
  }
  return { up, dn };
}
var DEF4 = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  dx: 0,
  dy: 0,
  crouch: 0,
  pitch: 0,
  squash: 1,
  breath: 0,
  headUp: 0,
  nose: 0,
  whisk: 0,
  mouth: 0,
  cheek: 0,
  ear: 0,
  eye: 1,
  blink: 0,
  gazeX: 0,
  gazeY: 0,
  handsUp: 0,
  step: 0,
  stride: 0,
  tailT: 0,
  tailAmp: 3,
  tailUp: 0,
  puffT: -1,
  sweat: 0,
  cutX: null,
};
var SA = [
  [-19, -12],
  [-22, -22],
  [-16, -31],
  [-4, -36],
  [10, -37],
  [22, -37],
  [33, -32],
  [43, -24],
  [51, -17],
];
var SB = [
  [51, -16],
  [44, -13],
  [35, -12],
  [28, -11],
  [20, -10],
  [8, -8],
  [-6, -7],
  [-16, -8],
  [-20, -12],
];
var HEAD_PIVOT = [18, -27];
var HIND_PIVOT = [-16, 0];
function shrewRig(p) {
  const cr = p.crouch,
    dy = 3.6 * cr,
    br = p.breath * 0.5;
  const A = SA.map(([x, y]) => [x, y + dy]);
  const B = SB.map(([x, y]) => [x, y + dy]);
  A[3][1] -= br;
  A[4][1] -= br;
  const c = p.cheek,
    mo = p.mouth;
  B[1] = [B[1][0] - 1 * mo, B[1][1] + 5.2 * mo];
  B[2] = [B[2][0] + 1.2 * c, B[2][1] + 2.4 * c + 8.4 * mo];
  B[3] = [B[3][0] - 0.8 * c, B[3][1] + 2 * c + 3 * mo];
  A[6] = [A[6][0], A[6][1] - 0.5 * c];
  A[7] = [A[7][0], A[7][1] - 1 * c];
  const piv = [HEAD_PIVOT[0], HEAD_PIVOT[1] + dy];
  const HR = (q) => rotp3(q, -p.headUp, piv);
  const PR = (q) => (p.pitch ? rotp3(q, -p.pitch, HIND_PIVOT) : q);
  const headA = [5, 6, 7, 8],
    headB = [0, 1, 2, 3];
  for (const i of headA) A[i] = HR(A[i]);
  for (const i of headB) B[i] = HR(B[i]);
  A[8] = [A[8][0], A[8][1] - p.nose * 1.7];
  B[0] = [B[0][0], B[0][1] - p.nose * 1.7];
  A[7] = [A[7][0], A[7][1] - p.nose * 0.6];
  const headPt = (q) => PR(HR([q[0], q[1] + dy]));
  const bodyPt = (q) => PR([q[0], q[1] + dy]);
  for (let i = 0; i < 9; i++) {
    A[i] = PR(A[i]);
    B[i] = PR(B[i]);
  }
  return { p, A, B, headPt, bodyPt, PR, dy };
}
function earMarks(rg) {
  const { p, headPt } = rg;
  const out = [];
  const lift = p.ear;
  const c = headPt([19 - 2 * Math.max(0, -lift), -41 - 2.4 * lift + 2.5 * Math.max(0, -lift)]);
  const rot = -0.15 - 0.9 * Math.max(0, -lift);
  const R03 = 6.4 * (1 + 0.1 * lift);
  const pts = [];
  for (let i = 0; i <= 9; i++) {
    const a = rot + Math.PI * 0.95 + (i / 9) * Math.PI * 1.75;
    pts.push([c[0] + Math.cos(a) * R03 * 0.86, c[1] + Math.sin(a) * R03]);
  }
  out.push(bp4(pts, { key: 'shrew.ear.0', w: 2.8, p: 0.76 }));
  out.push(
    ...fillWax3(
      [
        [c[0] - 3.5, c[1] - 4],
        [c[0] + 3.5, c[1] - 4],
        [c[0] + 3.5, c[1] + 4],
        [c[0] - 3.5, c[1] + 4],
      ],
      { color: 'rose', w: 8, gap: 7, p: 0.5, angle: 75, key: 'shrew.wax.ear', off: [1.2, 1] },
    ),
  );
  out.push(
    bp4(
      [
        [c[0] + 5.5, c[1] + 2.5],
        [c[0] + 9, c[1] - 4.5 - lift],
        [c[0] + 12.5, c[1] + 1.5],
      ],
      { key: 'shrew.ear.f', w: 2.2, p: 0.4 },
    ),
  );
  return out;
}
function shrewEye(rg) {
  const { p, headPt } = rg;
  const c = headPt([34.5, -24.5]);
  const r = 5.5 * p.eye;
  const out = [];
  if (p.blink > 0.85) {
    out.push(
      bp4(
        [
          [c[0] - r, c[1]],
          [c[0], c[1] + 1.6],
          [c[0] + r, c[1]],
        ],
        { key: 'shrew.eye', w: 2.8, p: 0.8 },
      ),
    );
  } else {
    out.push(
      M.ellipse(c[0], c[1], r, r * (1 - 0.85 * p.blink), {
        w: 2.4 * sw3(),
        p: 0.78,
        key: 'shrew.eye',
        boil: 0.6,
      }),
    );
    if (p.blink < 0.6)
      out.push(
        disc2(
          c[0] + 0.9 + p.gazeX * r * 0.28,
          c[1] + 0.7 + p.gazeY * r * 0.28,
          3.4 * p.eye * (1 - 0.5 * p.blink),
          'shrew.pupil',
          { boil: 0.5, hl: p.blink < 0.25 ? 1 : 0 },
        ),
      );
  }
  return out;
}
var gait2 = (ph, stride) => {
  const u = ((ph % 1) + 1) % 1;
  if (u < 0.55) return [lerp10(stride / 2, -stride / 2, u / 0.55), 0];
  const w = (u - 0.55) / 0.45;
  return [lerp10(-stride / 2, stride / 2, E8.inOut(w)), -5 * Math.sin(Math.PI * w)];
};
function limbPoints(rg) {
  const { p, headPt, bodyPt } = rg;
  const cr = p.crouch,
    st = p.step,
    hu = p.handsUp;
  const L = {};
  for (const [tag, hx, off] of [
    ['N', -11, 0.5],
    ['F', -5, 0],
  ]) {
    const g = gait2(st + off, p.stride);
    L['hind' + tag] = { hip: bodyPt([hx, -9.5]), foot: [hx + 1 + g[0], -0.6 + g[1]] };
  }
  const mouth3 = headPt([31, -8]);
  for (const [tag, sx, off] of [
    ['N', 15, 0],
    ['F', 19, 0.5],
  ]) {
    const g = gait2(st + off, p.stride);
    const down = [sx + 5 + g[0], -0.6 + g[1]];
    const m = [mouth3[0] - (tag === 'N' ? 1 : 4), mouth3[1] + 4 + (tag === 'N' ? 0 : 1.5)];
    L['hand' + tag] = {
      sh: bodyPt([sx - 3, -10]),
      foot: [lerp10(down[0], m[0], hu), lerp10(down[1], m[1], hu)],
      down: hu < 0.5,
    };
  }
  return L;
}
function legMarks2(rg) {
  const { p } = rg;
  const out = [];
  const L = limbPoints(rg);
  for (const [tag, dark] of [
    ['N', 1],
    ['F', 0],
  ]) {
    const l = L['hind' + tag];
    const knee = M.iso.ik2(l.hip, l.foot, 5.2, 5.6, -1);
    out.push(
      bp4([l.hip, knee, l.foot, [l.foot[0] + 7, l.foot[1] + 0.2]], {
        key: 'shrew.foot' + tag,
        w: 2.6,
        p: dark ? 0.72 : 0.42,
      }),
    );
  }
  for (const [tag, dark] of [
    ['N', 1],
    ['F', 0],
  ]) {
    const l = L['hand' + tag];
    const el = M.iso.ik2(l.sh, l.foot, 6.2, 6.2, l.down ? 1 : -1);
    out.push(bp4([l.sh, el, l.foot], { key: 'shrew.hand' + tag, w: 2.5, p: dark ? 0.72 : 0.42 }));
    const dir = Math.atan2(l.foot[1] - el[1], l.foot[0] - el[0]);
    for (let f = -1; f <= 1; f++) {
      const a = dir + f * 0.55;
      out.push(
        bp4([l.foot, [l.foot[0] + Math.cos(a) * 3.4, l.foot[1] + Math.sin(a) * 3.4]], {
          key: `shrew.hand${tag}.f${f + 1}`,
          w: 2,
          p: dark ? 0.72 : 0.42,
        }),
      );
    }
  }
  return out;
}
function tailPoints(rg) {
  const { p, A } = rg;
  const r0 = [A[0][0] - 0.5, A[0][1] + 1];
  const pts = [r0];
  const n = 7;
  let ang = Math.PI + 0.32 - p.tailUp;
  for (let i = 1; i <= n; i++) {
    ang += 0.11 * Math.sin(p.tailT * 0.5 + i * 0.75) * (p.tailAmp / 3) - 0.015;
    const q = pts[i - 1];
    pts.push([
      q[0] + Math.cos(ang) * 6.4,
      q[1] + Math.sin(ang) * 6.4 + 0.9 * Math.sin(p.tailT * 0.5 - i * 0.9) * (p.tailAmp / 3) * (i / n),
    ]);
  }
  return pts;
}
function cloudPts(c, r, n, ph = 0) {
  const pts = [],
    steps = n * 7;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * TAU9 + ph,
      rr = r * (0.8 + 0.3 * Math.abs(Math.sin((n * a) / 2)));
    pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr * 0.88]);
  }
  return pts;
}
function puffMarks(rg) {
  const { p, headPt } = rg;
  if (p.puffT < 0 || p.puffT > 16) return [];
  const M0 = headPt([49, -11]);
  const age = p.puffT;
  const fade2 = age <= 10 ? 1 : cl4(1 - (age - 10) / 6, 0, 1);
  const out = [];
  for (let i = 0; i < 3; i++) {
    const a = age - i * 2.2;
    if (a <= 0) continue;
    const t = cl4(a / 12, 0, 1),
      e = E8.out(t);
    const c = [M0[0] + 9 + (12 + 13 * i) * e, M0[1] - 4 - (6 + 6 * i) * e];
    const r = 4.6 + (7.4 + 2.8 * i) * e;
    const cp = cloudPts(c, r, 5 + (i % 2), i * 1.3);
    if (i < 2)
      out.push(
        ...fillWax3(cp, {
          color: 'rose',
          w: 9,
          gap: 7,
          p: 0.5,
          angle: 50 + i * 30,
          key: 'shrew.puff.wax.' + i,
          off: [2, 1.6],
        }).map((mk3) => ({ ...mk3, alpha: fade2 * 0.9 })),
      );
    out.push(M.loop(cp, { w: 3.3 * sw3(), p: 0.8, key: 'shrew.puff.' + i, alpha: fade2 }));
  }
  for (let i = 0; i < 3; i++) {
    const a = age - 0.5 - i * 0.8;
    if (a <= 0 || age > 10) continue;
    const vx = 4.4 + i * 0.9,
      vy = -3.6 + i * 1.1;
    out.push(
      M.dot(M0[0] + 3 + vx * a, M0[1] + vy * a + 0.36 * a * a, 1.5, {
        w: 5.5 + i,
        key: 'shrew.spit.' + i,
        alpha: cl4(1.2 - a / 9, 0, 1),
      }),
    );
  }
  return out;
}
function cheekMarks(rg) {
  const { p, headPt } = rg;
  const c = p.cheek;
  if (c < 0.05) return [];
  const cc = [27 - 0.8 * c, -15.2 + 1.4 * c + 2.6 * p.mouth],
    rx = 5 + 9 * c,
    ry = 4.4 + 7 * c;
  const at5 = (a) => headPt([cc[0] + Math.cos(a) * rx, cc[1] + Math.sin(a) * ry]);
  const arc3 = [],
    steps = 9;
  for (let i = 0; i <= steps; i++) arc3.push(at5(-0.55 + (i / steps) * (Math.PI + 1.55 + 0.9 * c)));
  const out = [bp4(arc3, { key: 'shrew.cheek', w: 2.9, p: 0.72 })];
  const poly = [];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU9;
    poly.push(at5(a));
  }
  out.push(
    ...fillWax3(poly, {
      color: 'rose',
      w: 9,
      gap: 6,
      p: 0.5 + 0.15 * c,
      angle: 58,
      key: 'shrew.wax.cheek',
      off: [1.6, 1.8],
    }),
  );
  return out;
}
function shrew(pose = {}) {
  const p = { ...DEF4, ...pose };
  setScale3(p.s);
  const rg = shrewRig(p);
  const { A, B, headPt } = rg;
  const m = [];
  m.push(bp4(A, { key: 'shrew.back', w: 3.2, p: 0.8 }));
  m.push(bp4(B, { key: 'shrew.belly', w: 3, p: 0.74 }));
  m.push(
    bp4(
      A.slice(2, 7).map(([x, y], i) => [x + 1.5, y - 1.2 + (i % 2) * 0.7]),
      { key: 'shrew.back2', w: 2.1, p: 0.34, color: 'light', reveal: [0.1, 0.85] },
    ),
  );
  const cap = [
    A[1],
    A[2],
    A[3],
    A[4],
    A[5],
    A[6],
    A[7],
    headPt([38, -20]),
    headPt([26, -19]),
    rg.PR([10, -20 + rg.dy]),
    rg.PR([-10, -16 + rg.dy]),
    rg.PR([-19, -15 + rg.dy]),
  ];
  m.push(
    ...fillWax3(cap, {
      color: 'umber',
      w: 10,
      gap: 7,
      p: 0.5,
      angle: -32,
      key: 'shrew.wax.body',
      off: [-2, 2],
    }),
  );
  m.push(
    ...fillHatch(
      [
        B[3],
        B[4],
        B[5],
        B[6],
        B[7],
        rg.PR([-14, -14 + rg.dy]),
        rg.PR([0, -15 + rg.dy]),
        rg.PR([16, -16 + rg.dy]),
      ],
      { angle: -28, gap: 7, len: 16, p: 0.45, key: 'shrew.hatch.belly', coverage: 0.85 },
    ),
  );
  m.push(...earMarks(rg));
  m.push(...shrewEye(rg));
  m.push(...cheekMarks(rg));
  const N = A[8],
    S1 = headPt([40, -17]);
  m.push({
    tool: 'wax',
    color: 'rose',
    pts: [
      [N[0] - 4.2, N[1] - 0.2],
      [N[0] + 0.8, N[1] + 0.6],
    ],
    w: 8.5,
    p: 0.78,
    key: 'shrew.wax.nose',
  });
  m.push(blob4(N[0] - 0.6, N[1] - 0.6, 3.6, 'shrew.nose'));
  const wa = -p.headUp;
  [-0.62, -0.08, 0.46].forEach((a, i) => {
    const aa = a + p.whisk * (i === 1 ? 0.6 : 1) + wa;
    const b = [S1[0] - 1, S1[1] + 0.6 + (i - 1) * 0.9];
    const len = 21 - i * 1.5;
    const e = [b[0] + Math.cos(aa) * len, b[1] + Math.sin(aa) * len];
    m.push(
      bp4([b, [(b[0] + e[0]) / 2 + 0.5, (b[1] + e[1]) / 2 - 1.3], e], {
        key: 'shrew.whisker.' + i,
        w: 1.8,
        p: 0.42,
      }),
    );
  });
  const mo = p.mouth;
  const mb = [B[1][0] + 1.5, B[1][1] - 0.6 - 5 * mo],
    mm = [B[2][0] + 4, B[2][1] - 1.8 - 8.4 * mo],
    me = [B[2][0] - 3, B[2][1] - 3.2 - 8 * mo];
  m.push(bp4([mb, mm, me, [me[0] - 1.8, me[1] - 1.6]], { key: 'shrew.mouth', w: 2.2, p: 0.62 }));
  if (mo > 0.35) {
    m.push(
      bp4(
        [
          [mb[0] - 0.5, mb[1] + 3.4 * mo],
          [mm[0], mm[1] + 6.2 * mo],
          [me[0] + 1, me[1] + 5 * mo],
        ],
        { key: 'shrew.mouth2', w: 2, p: 0.5 },
      ),
    );
    m.push({
      tool: 'wax',
      color: 'rose',
      pts: [
        [me[0] + 1, me[1] + 4 * mo],
        [mm[0] - 1, mm[1] + 4.6 * mo],
        [mb[0] - 2, mb[1] + 3.6 * mo],
      ],
      w: waxW3(9),
      p: 0.75,
      key: 'shrew.wax.tongue',
      alpha: cl4((mo - 0.3) * 2, 0, 1),
    });
  }
  if (p.sweat > 0.05) {
    const c = headPt([26, -50]);
    m.push(
      bp4(
        [
          [c[0], c[1] - 4 * p.sweat],
          [c[0] + 2.6 * p.sweat, c[1] + 1],
          [c[0], c[1] + 3.4 * p.sweat],
          [c[0] - 2.6 * p.sweat, c[1] + 1],
          [c[0], c[1] - 4 * p.sweat],
        ],
        { key: 'shrew.sweat', w: 2, p: 0.55, alpha: p.sweat },
      ),
    );
  }
  m.push(...legMarks2(rg));
  m.push(bp4(tailPoints(rg), { key: 'shrew.tail', w: 2.5, p: 0.66 }));
  m.push(...puffMarks(rg));
  return place5(clipX(m, p.cutX), p);
}
function place5(marks, p) {
  let all = M.merge(marks);
  if (p.squash !== void 0 && p.squash !== 1)
    all = M.xf(all, { sx: 1 / Math.sqrt(p.squash), sy: p.squash });
  const sgn = p.flip ? -1 : 1;
  return M.xf(all, {
    x: p.x + sgn * p.dx * p.s,
    y: p.y + p.dy * p.s,
    s: p.s,
    flip: p.flip,
    salt: p.salt,
  });
}
function anchors3(pose = {}) {
  const p = { ...DEF4, ...pose };
  const rg = shrewRig(p);
  const { A, B, headPt } = rg;
  const L = limbPoints(rg);
  const mo = p.mouth,
    lift = p.ear;
  const earC = headPt([19 - 2 * Math.max(0, -lift), -41 - 2.4 * lift + 2.5 * Math.max(0, -lift)]);
  const tail = tailPoints(rg);
  const local = {
    nose: A[8],
    mouth: [B[1][0] + 1.5, B[1][1] - 0.6 - 5 * mo + 2.6 * mo],
    pawN: L.handN.foot,
    pawF: L.handF.foot,
    hold: [(L.handN.foot[0] + L.handF.foot[0]) / 2, (L.handN.foot[1] + L.handF.foot[1]) / 2],
    eye: headPt([34.5, -24.5]),
    earTop: [earC[0], earC[1] - 6.4 * (1 + 0.1 * lift)],
    cheek: headPt([26.2, -13.8]),
    tailTip: tail[tail.length - 1],
    cut: [p.cutX ?? 0, 0],
  };
  const out = placePoints2(local, p);
  out.pawR = out.pawN;
  out.pawL = out.pawF;
  out.cut = p.cutX === null || p.cutX === void 0 ? null : out.cut[0];
  return out;
}
function placePoints2(local, p) {
  const names = Object.keys(local);
  let mk3 = [{ tool: 'bp', pts: names.map((n) => local[n]) }];
  if (p.squash !== void 0 && p.squash !== 1)
    mk3 = M.xf(mk3, { sx: 1 / Math.sqrt(p.squash), sy: p.squash });
  const sgn = p.flip ? -1 : 1;
  mk3 = M.xf(mk3, {
    x: p.x + sgn * (p.dx || 0) * p.s,
    y: p.y + (p.dy || 0) * p.s,
    s: p.s,
    flip: p.flip,
  });
  const out = {};
  names.forEach((n, i) => {
    out[n] = mk3[0].pts[i];
  });
  return out;
}
function footPath(phase, stride, lift, duty = 0.6) {
  const u = ((phase % 1) + 1) % 1;
  if (u < duty) return [lerp10(stride / 2, -stride / 2, u / duty), 0];
  const w = (u - duty) / (1 - duty);
  return [lerp10(-stride / 2, stride / 2, E8.inOut(w)), -lift * Math.sin(Math.PI * w)];
}
function legTube(hip, foot, l1, l2, bend, w0, w1, hoof) {
  const k = M.iso.ik2(hip, foot, l1, l2, bend);
  const d = [foot[0] - hip[0], foot[1] - hip[1]];
  const back = [
    [hip[0] - w0, hip[1]],
    [k[0] - (w0 + w1) / 2 - 0.5, k[1]],
    [foot[0] - w1, foot[1] - 2],
  ];
  const toe = [
    [foot[0] - w1 - 0.5, foot[1] + 0.2],
    [foot[0] + w1 + hoof, foot[1] + 0.2],
  ];
  const front = [
    [foot[0] + w1, foot[1] - 3],
    [k[0] + (w0 + w1) / 2 + 0.5, k[1]],
    [hip[0] + w0, hip[1]],
  ];
  return { back, toe, front, knee: k };
}
function beastContour(spec) {
  const { up, dn } = edges(spec.spine);
  const n = spec.spine.length;
  const pts = [];
  for (let i = 0; i < n; i++) pts.push(up[i]);
  if (spec.tailStub) for (const q of spec.tailStub) pts.push(q);
  const lower = [];
  for (let i = n - 1; i >= 0; i--) lower.push(dn[i]);
  const legs = spec.legs.filter((l) => l.near).sort((a, b) => a.hip[0] - b.hip[0]);
  const tubes = legs.map((l) => ({
    l,
    t: legTube(l.hip, l.foot, l.l1, l.l2, l.bend, l.w0, l.w1, l.hoof ?? 4),
  }));
  const yAt = (x) => {
    for (let i = 0; i < lower.length - 1; i++) {
      const a = lower[i],
        b = lower[i + 1];
      if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0])
        return lerp10(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
    }
    return spec.spine[Math.floor(n / 2)].p[1] + 20;
  };
  const used = /* @__PURE__ */ new Set();
  const lowPts = [];
  for (let i = 0; i < lower.length; i++) {
    const q = lower[i];
    for (const { l, t } of tubes) {
      if (used.has(l)) continue;
      if (q[0] >= l.hip[0] - l.w0 - 1) {
        used.add(l);
        const yb = yAt(l.hip[0]);
        lowPts.push([l.hip[0] - l.w0, yb], ...t.back, ...t.toe, ...t.front, [l.hip[0] + l.w0, yb]);
      }
    }
    let inside = false;
    for (const { l } of tubes)
      if (q[0] > l.hip[0] - l.w0 - 1 && q[0] < l.hip[0] + l.w0 + 1) inside = true;
    if (!inside) lowPts.push(q);
  }
  return pts.concat(lowPts);
}
function beastFarLegs(spec, opts = {}) {
  const out = [];
  spec.legs
    .filter((l) => !l.near)
    .forEach((l, i) => {
      const t = legTube(l.hip, l.foot, l.l1, l.l2, l.bend, l.w0 * 0.85, l.w1 * 0.85, l.hoof ?? 4);
      out.push(
        bp4([t.back[0], ...t.back.slice(1), ...t.toe, ...t.front, t.front[t.front.length - 1]], {
          key: 'accent.far.' + i,
          w: 2.3,
          p: 0.36,
        }),
      );
    });
  return out;
}
function insetPoly(poly, d) {
  const cx = poly.reduce((a, q) => a + q[0], 0) / poly.length,
    cy = poly.reduce((a, q) => a + q[1], 0) / poly.length;
  return poly.map(([x, y]) => {
    const dx = x - cx,
      dy = y - cy,
      l = Math.hypot(dx, dy) || 1,
      k = Math.max(0.35, (l - d) / l);
    return [cx + dx * k, cy + dy * k];
  });
}
function deer(pose = {}) {
  const p = { x: 0, y: 0, s: 1, flip: false, phase: 0, headDown: 0, breath: 0, ...pose };
  setScale3(p.s);
  const ph = p.phase;
  const bob = 1.6 * Math.sin(ph * TAU9 * 2 + 0.5);
  const hd = p.headDown;
  const raw = [
    { p: [104, -118], up: 2.6, dn: 2.8 },
    // nose
    { p: [94, -124], up: 6, dn: 5.5 },
    // muzzle
    { p: [80, -134], up: 9.5, dn: 9 },
    // head
    { p: [66, -137], up: 9, dn: 9.5 },
    // poll
    { p: [54, -124], up: 12, dn: 12.5 },
    // neck
    { p: [42, -108], up: 14, dn: 14 },
    // neck base
    { p: [24, -98 + bob], up: 17, dn: 27 },
    // withers
    { p: [-8, -96 + bob], up: 17, dn: 28 },
    // back
    { p: [-38, -95 + bob], up: 17, dn: 27 },
    // loin
    { p: [-58, -88 + bob], up: 15, dn: 20 },
    // rump
  ];
  for (let i = 0; i < 4; i++) raw[i].p = [raw[i].p[0] - 2.9, raw[i].p[1] + 3.5];
  const pv = [34, -110 + bob];
  for (let i = 0; i < 6; i++) raw[i].p = rotp3(raw[i].p, 0.75 * hd * (i < 5 ? 1 : 0.4), pv);
  const spine2 = raw;
  const stride = 44,
    lift = 22;
  const mk3 = (hip, off, near, l1, l2, bend) => {
    const g = footPath(ph + off, stride, lift);
    return {
      hip: [hip[0], hip[1] + bob * 0.5],
      foot: [hip[0] + 4 + g[0], g[1] - 0.5],
      l1,
      l2,
      bend,
      w0: 9,
      w1: 3.6,
      near,
      hoof: 3.5,
    };
  };
  const legs = [
    mk3([-44, -70], 0, true, 39, 39, -1),
    mk3([28, -72], 0.25, true, 38, 40, 1),
    mk3([-38, -70], 0.5, false, 39, 39, -1),
    mk3([34, -72], 0.75, false, 38, 40, 1),
  ];
  const spec = {
    spine: spine2,
    legs,
    tailStub: [
      [-64, -88 + bob],
      [-68, -78 + bob],
      [-62, -80 + bob],
    ],
  };
  const { up, dn } = edges(spine2);
  const m = [loopbp(beastContour(spec), { key: 'silhouette', w: 3.3, p: 0.78 })];
  const H3 = spine2[2].p,
    pk = spine2[3].p;
  m.push(disc2(H3[0] + 6, H3[1] - 1, 3.2, 'accent.eye', { hl: 1 }));
  m.push(
    bp4(
      [
        [H3[0] + 2, H3[1] - 7],
        [H3[0] + 9, H3[1] - 5],
      ],
      { key: 'accent.brow', w: 1.9, p: 0.4 },
    ),
  );
  m.push(
    bp4(
      [
        [pk[0] - 3, pk[1] - 6],
        [pk[0] - 18, pk[1] - 17],
        [pk[0] - 6, pk[1] - 10],
        [pk[0] - 2, pk[1] - 4],
      ],
      { key: 'accent.ear', w: 2.6, p: 0.6 },
    ),
  );
  m.push(
    bp4(
      [
        [pk[0] + 3, pk[1] - 8],
        [pk[0] - 2, pk[1] - 26],
        [pk[0] + 2, pk[1] - 40],
      ],
      { key: 'accent.antler.0', w: 2.7, p: 0.72 },
    ),
  );
  m.push(
    bp4(
      [
        [pk[0] - 1, pk[1] - 19],
        [pk[0] + 8, pk[1] - 27],
        [pk[0] + 15, pk[1] - 34],
      ],
      { key: 'accent.antler.1', w: 2.4, p: 0.62 },
    ),
  );
  m.push(
    bp4(
      [
        [pk[0] - 1, pk[1] - 29],
        [pk[0] - 10, pk[1] - 37],
      ],
      { key: 'accent.antler.2', w: 2.3, p: 0.55 },
    ),
  );
  m.push(
    bp4(
      [
        [pk[0] + 1, pk[1] - 33],
        [pk[0] + 8, pk[1] - 44],
      ],
      { key: 'accent.antler.3', w: 2.2, p: 0.5 },
    ),
  );
  const bodyPoly = insetPoly([...up.slice(5, 10), ...dn.slice(5, 10).reverse()], 7);
  m.push(
    ...fillWax3(bodyPoly, {
      color: 'umber',
      w: 14,
      gap: 9,
      p: 0.5,
      angle: 8,
      key: 'accent.wax',
      off: [-2, 2],
    }),
  );
  m.push(
    ...fillWax3(
      [
        [-30, -78],
        [4, -76],
        [6, -69],
        [-28, -69],
      ],
      { color: 'marigold', w: 9, gap: 8, p: 0.45, angle: 8, key: 'accent.wax2', off: [2, 3] },
    ),
  );
  m.push(...beastFarLegs(spec));
  return placeBeast(m, p);
}
function placeBeast(marks, p) {
  const sgn = p.flip ? -1 : 1;
  return M.xf(M.merge(marks), {
    x: p.x + sgn * (p.dx || 0) * p.s,
    y: p.y + (p.dy || 0) * p.s,
    s: p.s,
    flip: p.flip,
    salt: p.salt,
  });
}
function mammoth(pose = {}) {
  const p = { x: 0, y: 0, s: 1, flip: false, phase: 0, trunk: 0, breath: 0, ...pose };
  setScale3(p.s);
  const ph = p.phase;
  const bob = 2.2 * Math.sin(ph * TAU9 * 2 + 0.3);
  const sx = p.trunk * 16;
  const upper = [
    [128 + sx, -20],
    [138 + sx, -30],
    [134 + sx * 0.8, -46],
    [127 + sx * 0.4, -66],
    [123, -90],
    [120, -112],
    [111, -138],
    [93, -158],
    [68, -168],
    [42, -176 + bob],
    [10, -180 + bob],
    [-24, -172 + bob],
    [-58, -154 + bob],
    [-88, -128 + bob],
    [-102, -102 + bob],
  ];
  const tailStub = [
    [-108, -92 + bob],
    [-110, -78 + bob],
    [-103, -84 + bob],
  ];
  const stride = 42,
    lift = 14;
  const mk3 = (hip, off, near, bend) => {
    const g = footPath(ph + off, stride, lift, 0.7);
    return {
      hip: [hip[0], hip[1] + bob * 0.4],
      foot: [hip[0] + 6 + g[0], g[1] - 0.5],
      l1: 36,
      l2: 36,
      bend,
      w0: 17,
      w1: 12,
      near,
      hoof: 6,
    };
  };
  const legs = [
    mk3([-62, -74], 0, true, -1),
    mk3([52, -78], 0.25, true, 1),
    mk3([-46, -74], 0.5, false, -1),
    mk3([66, -78], 0.75, false, 1),
  ];
  const hem = [];
  for (let x = -94, i = 0; x < 84; x += 12, i++)
    hem.push([x, -66 + bob + (i % 2 ? 9 : -2) + Math.sin(i * 1.9) * 3 - Math.max(0, (x - 40) / 6)]);
  const low = [];
  const tubes = legs
    .filter((l) => l.near)
    .sort((a, b) => a.hip[0] - b.hip[0])
    .map((l) => ({ l, t: legTube(l.hip, l.foot, l.l1, l.l2, l.bend, l.w0, l.w1, l.hoof) }));
  for (const q of hem) {
    for (const { l } of tubes)
      if (q[0] > l.hip[0] - l.w0 - 8 && q[0] < l.hip[0] + l.w0 + 8) {
        q.skip = true;
      }
  }
  const done = /* @__PURE__ */ new Set();
  for (const q of hem) {
    for (const { l, t } of tubes)
      if (!done.has(l) && q[0] >= l.hip[0] - l.w0 - 8) {
        done.add(l);
        const yb = l.hip[1] + 2;
        low.push([l.hip[0] - l.w0, yb], ...t.back, ...t.toe, ...t.front, [l.hip[0] + l.w0, yb]);
      }
    if (!q.skip) low.push(q);
  }
  const inner = [
    [92, -86],
    [104, -100],
    [110, -84],
    [113, -62],
    [118, -42],
    [124, -26],
  ];
  const contour = [...upper, ...tailStub, ...low, ...inner];
  const m = [loopbp(contour, { key: 'silhouette', w: 3.5, p: 0.8 })];
  m.push(disc2(101, -128, 3.4, 'accent.eye', { hl: 1 }));
  m.push(
    bp4(
      [
        [91, -139],
        [104, -135],
      ],
      { key: 'accent.brow', w: 2.6, p: 0.62 },
    ),
  );
  const t0 = [108, -102];
  m.push(
    bp4(
      [
        t0,
        [126 + sx * 0.2, -100],
        [146 + sx * 0.3, -108],
        [158 + sx * 0.3, -128],
        [158 + sx * 0.3, -146],
      ],
      { key: 'accent.tusk', w: 3.4, p: 0.78 },
    ),
  );
  m.push(
    bp4(
      [
        [107, -95],
        [128, -92],
        [148, -99],
        [156 + sx * 0.3, -115],
      ],
      { key: 'accent.tusk2', w: 2.1, p: 0.4 },
    ),
  );
  m.push(
    bp4(
      [
        [124 + sx * 0.4, -62],
        [129 + sx * 0.5, -70],
      ],
      { key: 'accent.trunk.ring0', w: 2.2, p: 0.5 },
    ),
  );
  m.push(
    bp4(
      [
        [120 + sx * 0.2, -82],
        [125, -90],
      ],
      { key: 'accent.trunk.ring1', w: 2.2, p: 0.5 },
    ),
  );
  for (let i = 0; i < 9; i++) {
    const x = -84 + i * 19 + Math.sin(i * 2.3) * 4,
      y0 = -104 + bob - (x > 30 ? 12 : 0) + Math.sin(i * 1.7) * 6;
    m.push(
      bp4(
        [
          [x, y0],
          [x - 4 + Math.sin(i + ph * 6) * 2, y0 + 20 + (i % 3) * 6],
        ],
        { key: 'accent.hair.' + i, w: 2.4, p: 0.5, hand: 0.7 },
      ),
    );
  }
  m.push(
    ...fillHatch(
      [
        [-70, -144],
        [-20, -160],
        [30, -168],
        [10, -134],
        [-40, -124],
      ],
      { angle: -55, gap: 9, len: 26, p: 0.42, key: 'accent.hatch' },
    ),
  );
  m.push(
    ...fillWax3(
      [
        [-90, -108],
        [-60, -138],
        [-26, -156],
        [10, -164],
        [44, -160],
        [64, -148],
        [70, -130],
        [36, -122],
        [-20, -120],
        [-68, -108],
      ],
      { color: 'umber', w: 16, gap: 12, p: 0.5, angle: 18, key: 'accent.wax', off: [-3, 3] },
    ),
  );
  m.push(
    ...fillWax3(
      [
        [74, -150],
        [96, -146],
        [108, -128],
        [92, -118],
        [74, -126],
      ],
      { color: 'umber', w: 10, gap: 8, p: 0.42, angle: 60, key: 'accent.wax2', off: [2, 2] },
    ),
  );
  m.push(...beastFarLegs({ legs }));
  return placeBeast(m, p);
}
function mouseRabbit(pose = {}) {
  const p = { x: 0, y: 0, s: 1, flip: false, hop: 0, air: 0, ears: 0, blink: 0, ...pose };
  setScale3(p.s);
  const st = p.hop;
  const crouch2 = 1 - st;
  const lift = p.air;
  const y0 = -lift;
  const spine2 = [
    { p: [40 + 6 * st, -24 + 4 * st + y0], up: 2.4, dn: 2.4 },
    // nose
    { p: [30 + 5 * st, -29 + 5 * st + y0], up: 5.5, dn: 5 },
    { p: [20 + 3 * st, -33 + 5 * st + y0], up: 8.5, dn: 8 },
    // head
    { p: [7 + 1 * st, -33 + 3 * st + y0], up: 10, dn: 10 },
    // neck
    { p: [-8 - 2 * st, -32 + 2 * st + y0], up: 13, dn: 12 },
    // back
    { p: [-24 - 5 * st, -28 + 1 * st + y0], up: 15, dn: 12 },
    // haunch
    { p: [-34 - 8 * st, -22 + y0], up: 9, dn: 7 },
    // rump
  ];
  const hindFoot = [-20 - 22 * st * (lift > 1 ? 1 : 0.5), -0.5 + (lift > 1 ? -lift * 0.7 : 0)];
  const frontFoot = [16 + 22 * st * (lift > 1 ? 1 : 0.4), -0.5 + (lift > 1 ? -lift * 0.9 : 0)];
  const legs = [
    {
      hip: [-20 - 4 * st, -12 + y0],
      foot: hindFoot,
      l1: 15,
      l2: 15,
      bend: -1,
      w0: 9,
      w1: 3,
      near: true,
      hoof: 8,
    },
    {
      hip: [12 + 2 * st, -14 + y0],
      foot: frontFoot,
      l1: 12,
      l2: 12,
      bend: 1,
      w0: 4.5,
      w1: 2.6,
      near: true,
      hoof: 3.5,
    },
    {
      hip: [-12, -12 + y0],
      foot: [hindFoot[0] + 4, hindFoot[1]],
      l1: 15,
      l2: 15,
      bend: -1,
      w0: 8,
      w1: 3,
      near: false,
      hoof: 7,
    },
  ];
  const spec = {
    spine: spine2,
    legs,
    tailStub: [
      [-40 - 8 * st, -24 + y0],
      [-44 - 8 * st, -20 + y0],
      [-38 - 8 * st, -17 + y0],
    ],
  };
  const m = [loopbp(beastContour(spec), { key: 'silhouette', w: 3.2, p: 0.78 })];
  const H3 = spine2[2].p;
  m.push(disc2(H3[0] + 5, H3[1] - 1.5, 3.3, 'accent.eye', { hl: 1 }));
  const e = 0.5 * p.ears;
  m.push(
    loopbp(
      [
        [H3[0] - 6, H3[1] - 6],
        [H3[0] - 12 - 6 * e, H3[1] - 26],
        [H3[0] - 7, H3[1] - 42 + 4 * e],
        [H3[0] - 1, H3[1] - 26],
        [H3[0] - 1, H3[1] - 8],
      ],
      { key: 'accent.ear', w: 2.8, p: 0.7 },
    ),
  );
  m.push(
    loopbp(
      [
        [H3[0] + 3, H3[1] - 7],
        [H3[0] + 3 + 3 * e, H3[1] - 26],
        [H3[0] + 7, H3[1] - 39 + 3 * e],
        [H3[0] + 10, H3[1] - 24],
        [H3[0] + 8, H3[1] - 8],
      ],
      { key: 'accent.ear2', w: 2.5, p: 0.55 },
    ),
  );
  const tl = spec.tailStub[1];
  m.push(M.circle(tl[0] - 3, tl[1] - 1, 4.8, { w: 2.6, p: 0.6, key: 'accent.tail' }));
  m.push(
    ...fillWax3(
      [
        [-38, -40],
        [4, -47],
        [28, -38],
        [30, -14],
        [-30, -10],
      ].map(([x, y]) => [x, y + y0]),
      { color: 'umber', w: 18, gap: 15, p: 0.5, angle: 14, key: 'accent.wax', off: [-3, 3] },
    ),
  );
  m.push(
    ...fillWax3(
      [
        [H3[0] - 8, H3[1] - 30],
        [H3[0] - 3, H3[1] - 30],
        [H3[0] - 3, H3[1] - 12],
        [H3[0] - 8, H3[1] - 12],
      ],
      { color: 'rose', w: 8, gap: 7, p: 0.5, angle: 80, key: 'accent.wax.ear', off: [1, 0] },
    ),
  );
  m.push(...beastFarLegs(spec));
  return placeBeast(m, p);
}
function shrewSilhouette(pose = {}) {
  const p = { ...DEF4, ...pose };
  setScale3(p.s);
  const rg = shrewRig(p);
  const { A, B, headPt } = rg;
  const L = limbPoints(rg);
  const tube2 = (hip, foot, l1, l2, bend, w0, w1, hoof) => {
    const t = legTube(hip, foot, l1, l2, bend, w0, w1, hoof);
    return [
      [hip[0] + w0, hip[1] - 1],
      ...t.front.slice().reverse(),
      ...t.toe.slice().reverse(),
      ...t.back.slice().reverse(),
      [hip[0] - w0, hip[1] - 1],
    ];
  };
  const hand = L.handN,
    hind = L.hindN;
  const tailP = tailPoints(rg);
  const under = tailP.slice(1, 7),
    over = tailP
      .slice(1, 6)
      .reverse()
      .map(([x, y]) => [x, y - 1.6]);
  const pts = [
    ...A,
    ...B.slice(0, 4),
    ...tube2(
      [hand.sh[0], B[4][1] + 1],
      [Math.max(hand.foot[0], hand.sh[0]), hand.foot[1]],
      6.2,
      6.2,
      1,
      3.2,
      1.7,
      3,
    ),
    ...B.slice(5, 6),
    ...tube2([hind.hip[0], B[6][1] + 1], hind.foot, 5.2, 5.6, -1, 5.5, 2.2, 6),
    B[7],
    ...under,
    ...over,
  ];
  const m = [loopbp(pts, { key: 'silhouette', w: 3.1, p: 0.78 })];
  const c = headPt([34.5, -24.5]);
  m.push(disc2(c[0] + 0.9, c[1] + 0.7, 3.6, 'accent.eye', { hl: 1 }));
  m.push({
    tool: 'wax',
    color: 'rose',
    pts: [
      [A[8][0] - 4.2, A[8][1] - 0.2],
      [A[8][0] + 0.8, A[8][1] + 0.6],
    ],
    w: 8.5,
    p: 0.78,
    key: 'accent.nose',
  });
  m.push(
    ...fillWax3(
      [A[1], A[3], A[5], A[6], headPt([26, -19]), rg.PR([-10, -16 + rg.dy]), rg.PR([-19, -15 + rg.dy])],
      { color: 'umber', w: 10, gap: 7, p: 0.5, angle: -32, key: 'accent.wax', off: [-2, 2] },
    ),
  );
  return place5(m, p);
}
var mammal = shrew;
var mammalMorphSet = { shrew: shrewSilhouette, mouseRabbit, deer, mammoth };
var blinkAt6 = (k, at5) => {
  const d = on23(k) - on23(at5);
  return d === -2 ? 0.55 : d === 0 ? 1 : d === 2 ? 0.45 : 0;
};
var nz2 = (k, seed) => Math.sin(k * 1.7 + seed) * 0.5 + Math.sin(k * 3.1 + seed * 2) * 0.5;
var idle = (k) => {
  const c = ((k % 48) + 48) % 48,
    q = on23(c);
  return {
    breath: Math.sin((c / 48) * TAU9),
    nose: nz2(q, 1) * 0.5,
    whisk: 0.05 * nz2(q, 4),
    blink: blinkAt6(q, 30),
    tailT: c,
    tailAmp: 2.5,
    headUp: 0.05 + 0.02 * Math.sin((c / 48) * TAU9),
    ear: 0.2 * Math.sin((c / 24) * TAU9),
  };
};
function peekOut(k) {
  k = cl4(k, 0, 30);
  const pushes = [
    [0, 3, 0, 0.34],
    [7, 10, 0.34, 0.6],
    [16, 21, 0.6, 1],
  ];
  let u = 0;
  for (const [a, b, u0, u1] of pushes) {
    if (k >= b) u = u1;
    else if (k > a) {
      u = lerp10(u0, u1, E8.inOut((k - a) / (b - a)));
      break;
    } else break;
  }
  const dx = lerp10(-46, 0, u);
  const settle = k > 21 ? spr3(k - 21, 16, 0.5) : 0;
  const sn = on23(k);
  return {
    dx,
    cutX: -6 - dx,
    nose: nz2(sn, 2) * (k < 22 ? 1 : 0.6),
    whisk: 0.12 * nz2(sn, 5),
    headUp: 0.1 + 0.16 * (k > 3 && k < 7 ? 1 : 0) + 0.1 * settle,
    eye: 1 + 0.35 * settle,
    ear: 0.4 + 0.5 * (k > 7 && k < 12 ? 1 : 0),
    crouch: 0.35 * (1 - settle),
    blink: blinkAt6(sn, 24),
    tailT: k,
    tailAmp: 2,
    breath: Math.sin(k * 0.4) * 0.5,
  };
}
peekOut.cut = -6;
function sniff(k) {
  k = ((k % 8) + 8) % 8;
  const q = on23(k);
  const v = [1, -0.4, 1, -0.6][q / 2];
  return {
    nose: v,
    whisk: 0.16 * v,
    headUp: 0.14 + 0.05 * v,
    ear: 0.5 + 0.2 * v,
    eye: 1.1,
    crouch: 0.1,
    mouth: 0,
    tailT: k,
  };
}
function findBeetle(k) {
  k = cl4(k, 0, 22);
  const q = on23(k);
  const freeze = k >= 4 ? E8.outBack(cl4((k - 4) / 2, 0, 1), 1.6) : 0;
  const lean = k >= 7 ? E8.outBack(cl4((k - 7) / 3, 0, 1), 1.3) : 0;
  const wig = k >= 11 ? Math.sin((k - 11) * 1.6) * (1 - cl4((k - 18) / 6, 0, 1) * 0.3) : 0;
  const sn = k < 4 ? [1, -0.4][(q / 2) % 2] : 0;
  return {
    nose: sn,
    whisk: 0.14 * sn + 0.2 * freeze,
    eye: 1 + 0.5 * freeze,
    ear: 0.3 + 0.7 * freeze,
    headUp: 0.1 - 0.42 * lean,
    crouch: 0.75 * lean,
    pitch: -0.05 * lean + 0.03 * wig,
    dx: 4 * lean,
    handsUp: 0,
    gazeX: 0.6 * freeze,
    gazeY: 0.6 * freeze,
    tailUp: 0.4 * lean + 0.1 * wig,
    tailT: k * 2.2,
    tailAmp: 3 + 3 * lean,
    squash: 1 - 0.05 * lean,
    breath: 0,
  };
}
function eat(k, opts = {}) {
  const c = ((k % 12) + 12) % 12,
    q = on23(c),
    i = q / 2;
  const stuff = opts.cheek ?? 0.6;
  const chew = [0, 1, 0.2, 1, 0.05, 0.9][i];
  return {
    handsUp: 1,
    headUp: -0.32 + 0.09 * (chew * 2 - 1),
    mouth: 0.9 * chew,
    cheek: cl4(stuff * (0.58 + 0.42 * chew) + 0.06, 0, 1),
    blink: 0.42,
    eye: 1 + 0.04 * chew,
    ear: -0.1 + 0.3 * chew,
    nose: 0.4 * (chew * 2 - 1),
    tailT: c * 2,
    tailAmp: 2,
    crouch: 0.3 + 0.08 * chew,
    breath: 0,
    whisk: 0.1 * chew,
    squash: 1 - 0.035 * chew,
    dy: -2 * chew,
  };
}
function burp(k) {
  k = cl4(k, 0, 22);
  const inflate = E8.inOut(cl4(k / 4, 0, 1));
  const pop = k >= 4 && k < 8 ? 1 : 0;
  const since = k >= 4 ? k - 4 : 0;
  const rebound = k >= 4 ? spr3(since, 18, 0.32) : 0;
  const guilty = E8.smooth(cl4((k - 8) / 3, 0, 1));
  const look = guilty * (Math.sin(Math.max(0, k - 9) * 0.7) > 0 ? 1 : -1) * (k > 9 ? 1 : 0);
  const squashK = k < 4 ? 1 + 0.03 * inflate : k < 8 ? 0.9 + 0.02 * (k - 4) : 1 - 0.1 * (1 - rebound);
  return {
    cheek: k < 4 ? E8.lerp(0.6, 1, inflate) : 1 * (1 - E8.smooth(cl4((k - 4) / 3, 0, 1))),
    mouth: pop * 1 + (k >= 8 && k < 10 ? 0.3 : 0),
    puffT: k >= 4 ? since : -1,
    pitch: k >= 4 ? -0.12 * (1 - rebound) - 0.02 : 0,
    headUp: 0.3 * pop - 0.2 * (1 - guilty) * (k < 4 ? 1 : 0),
    eye: k < 4 ? 1 + 0.35 * inflate : 1 + 0.6 * pop - 0.15 * guilty + 0.25 * (k >= 8 && k < 10 ? 1 : 0),
    gazeX: look * 0.9,
    gazeY: 0.2 * guilty,
    ear: k < 4 ? 0.6 * inflate : -0.9 * guilty + 0.8 * pop,
    handsUp: k < 4 ? 1 - 0.4 * inflate : guilty,
    sweat: guilty * cl4((k - 12) / 4, 0, 1),
    crouch: 0.25 * guilty + 0.15 * (k < 4 ? inflate : 0),
    blink: blinkAt6(k, 19),
    squash: squashK,
    tailT: k,
    tailAmp: 1.5 + 2 * pop,
    dy: pop ? -1.5 : 0,
    whisk: 0.3 * pop,
  };
}
function scurry(k) {
  k = ((k % 8) + 8) % 8;
  const q = on23(k) / 2;
  const ext = q % 2 === 1;
  const step = q / 4;
  return {
    step,
    stride: 19,
    crouch: ext ? 0.05 : 0.6,
    headUp: ext ? -0.02 : -0.13,
    pitch: ext ? -0.05 : 0.06,
    nose: ext ? 0.7 : -0.4,
    whisk: ext ? 0.12 : 0,
    dx: ext ? 3 : -1.5,
    dy: ext ? -4 : 0,
    eye: 1.05,
    squash: ext ? 1.09 : 0.9,
    tailT: k * 3,
    tailAmp: 4,
    tailUp: ext ? 0.05 : 0.4,
    ear: ext ? -0.35 : 0.2,
    breath: 0,
  };
}
scurry.travel = 22;
var actions8 = {
  idle,
  peekOut,
  sniff,
  findBeetle,
  eat,
  burp,
  scurry,
  hopRabbit: (k) => {
    k = ((k % 14) + 14) % 14;
    let hop2 = 0,
      air = 0,
      dx = 0;
    if (k < 3) {
      hop2 = -0.15 * E8.inOut(k / 3);
    } else if (k <= 9) {
      const u = (k - 3) / 6;
      air = 22 * 4 * u * (1 - u);
      hop2 = 0.95 * Math.sin(Math.PI * cl4(u * 1.1, 0, 1));
      dx = 34 * E8.out(u);
    } else {
      const s = spr3(k - 9.5, 16, 0.4);
      hop2 = -0.2 * (1 - s);
      dx = 34 + 6 * E8.out(cl4((k - 9) / 3, 0, 1));
    }
    return { hop: hop2, air, dx, ears: k >= 3 && k <= 9 ? 1 : 0 };
  },
  deerWalk: (k) => ({ phase: (((k % 24) + 24) % 24) / 24, headDown: 0 }),
  mammothWalk: (k) => ({ phase: (((k % 48) + 48) % 48) / 48, trunk: Math.sin((k / 48) * TAU9) * 0.5 }),
};
idle.len = 48;
peekOut.len = 30;
sniff.len = 8;
findBeetle.len = 22;
eat.len = 12;
burp.len = 22;
scurry.len = 8;
actions8.hopRabbit.len = 14;
actions8.hopRabbit.travel = 40;
actions8.deerWalk.len = 24;
actions8.deerWalk.travel = 48;
actions8.mammothWalk.len = 48;
actions8.mammothWalk.travel = 60;
var draw = (pose, x, y, s) => shrew({ ...pose, x, y, s, salt: `${x},${y}` });
var still = (pose) => ({ ...pose, dx: 0, dy: 0, cutX: null });
function parade() {
  return M.merge(
    shrewSilhouette({ x: 90, y: 300, s: 1.6 }),
    mouseRabbit({ x: 300, y: 300, s: 1.4, hop: 0 }),
    deer({ x: 620, y: 300, s: 1, phase: 0.1 }),
    mammoth({ x: 300, y: 700, s: 0.9, phase: 0.3 }),
  );
}
function stripOf(action, len, s = 5.5) {
  return (i, n = len) => draw(still(actions8[action](Math.floor((i * len) / n))), 500, 760, s);
}
var strip_sniff = stripOf('sniff', 8);
var strip_beetle = stripOf('findBeetle', 22);
var strip_eat = stripOf('eat', 12);
var strip_burp = stripOf('burp', 22);
var strip_scurry = stripOf('scurry', 8);

// still-here/creatures/plants.js
init_engine();
var eggMod = null;
try {
  eggMod = await Promise.resolve().then(() => (init_egg(), egg_exports));
} catch (e) {
  eggMod = null;
}
var TAU10 = Math.PI * 2;
var { ease: ease2 } = M;
var clamp6 = (x, a, b) => (x < a ? a : x > b ? b : x);
var lerp11 = (a, b, t) => a + (b - a) * t;
var sm = (t) => {
  t = clamp6(t, 0, 1);
  return t * t * (3 - 2 * t);
};
var rs = (a, b, x) => sm((x - a) / (b - a));
var hash3 = M.hash;
var hashStr2 = M.hashStr;
function place6(marks, pose) {
  const s = pose.s ?? 1;
  const salt = hash3(pose.seed ?? 0, 20907, pose.salt !== void 0 ? hashStr2(String(pose.salt)) : 0);
  const wk = clamp6(Math.pow(s, 0.7), 0.5, 2.4);
  const moved = M.xf(M.merge(marks), { x: pose.x ?? 0, y: pose.y ?? 0, s, flip: !!pose.flip });
  const zb = pose.z,
    light = pose.ink === 'light';
  return moved.map((m, i) => {
    const o = { ...m, seed: hash3(salt, m.key ? hashStr2(String(m.key)) : m.seed | 0 || i) | 0 };
    if (o.tool === 'wax') o.w = Math.max(8, (m.w ?? 26) * wk);
    if (zb !== void 0 && m.z === void 0) o.z = m.tool === 'wax' ? zb : zb + 0.5;
    if (light && m.tool !== 'wax' && (m.color === void 0 || m.color === 'blue')) o.color = 'light';
    return o;
  });
}
function windVals(P, phase = 0) {
  let sw5 = P.sway ?? 0,
    tp = P.swayTip ?? sw5;
  const wind = P.wind ?? (P.t !== void 0 ? 0.18 : 0);
  if (P.t !== void 0 && wind) {
    const tt = (Math.floor(P.t / 2) * 2) / 24;
    sw5 += wind * Math.sin(TAU10 * (tt * 0.5 + phase));
    tp += wind * 1.35 * Math.sin(TAU10 * ((tt - 0.17) * 0.5 + phase));
  }
  return [sw5, tp];
}
function spine(base, th0, L, n, kap, headOff) {
  const pts = [[base[0], base[1]]],
    ang = [];
  const ds = L / n;
  let th = th0;
  for (let i = 0; i < n; i++) {
    const sMid = (i + 0.5) * ds;
    th += kap(sMid) * ds;
    const a = th + (headOff ? headOff(sMid) : 0);
    ang.push(a);
    const p = pts[i];
    pts.push([p[0] + Math.cos(a) * ds, p[1] + Math.sin(a) * ds]);
  }
  ang.push(ang[n - 1]);
  return { pts, ang, L, n };
}
function at2(sp, s) {
  const f = clamp6(s / sp.L, 0, 1) * sp.n;
  const i = Math.min(sp.n - 1, Math.floor(f)),
    u = f - i;
  const a = sp.pts[i],
    b = sp.pts[i + 1];
  return { x: lerp11(a[0], b[0], u), y: lerp11(a[1], b[1], u), a: lerp11(sp.ang[i], sp.ang[i + 1], u) };
}
function slice(sp, s0, s1, m) {
  const out = [];
  for (let i = 0; i <= m; i++) {
    const q = at2(sp, lerp11(s0, s1, i / m));
    out.push([q.x, q.y]);
  }
  return out;
}
function leaflets(sp, o) {
  const {
    P,
    f0 = 0.1,
    lmax,
    prof,
    mature = () => 1,
    sweep: sweep2 = 1,
    sweepIn = 0.25,
    inner = 1,
    droop = 0.2,
    jit,
    phase = 0.32,
  } = o;
  const L = sp.L,
    d = (L * (1 - f0 - 0.02)) / P;
  const out = [];
  for (let i = 0; i < P; i++) {
    const q = (i + 0.5) / P,
      s = L * f0 + i * d,
      m = mature(s);
    for (const [sd, sOff] of [
      [-1, 0],
      [1, d * phase],
    ]) {
      const len =
        lmax * prof(q) * m * (jit ? jit[sd < 0 ? 'L' : 'R'][i] : 1) * (sd === inner ? 0.82 : 1);
      if (len < 1.6) continue;
      const b = at2(sp, s + sOff);
      const sw5 = sweep2 + (sd === inner ? sweepIn : 0) + (jit && jit.sw ? jit.sw[i] : 0);
      const tx = Math.cos(b.a),
        ty = Math.sin(b.a),
        nx = -Math.sin(b.a) * sd,
        ny = Math.cos(b.a) * sd;
      const ax = [tx * Math.cos(sw5) + nx * Math.sin(sw5), ty * Math.cos(sw5) + ny * Math.sin(sw5)];
      const pv = [tx * Math.sin(sw5) - nx * Math.cos(sw5), ty * Math.sin(sw5) - ny * Math.cos(sw5)];
      const ret = at2(sp, s + sOff + clamp6(len * 0.15, 2.2, 6.5));
      out.push({
        i,
        sd,
        len,
        q,
        b,
        ax,
        pv,
        ret: [ret.x, ret.y],
        tip: [b.x + ax[0] * len, b.y + ax[1] * len + len * droop * 0.5],
        droop,
      });
    }
  }
  return out;
}
function inkLeaflets(sp, recs) {
  if (!recs.length) return null;
  const pts = [];
  for (const R3 of recs) {
    const hw = R3.len * 0.11 * (1 - 0.35 * R3.q) + 0.6;
    const mid = (f, sgn) => [
      R3.b.x + R3.ax[0] * R3.len * f + R3.pv[0] * hw * sgn,
      R3.b.y + R3.ax[1] * R3.len * f + R3.pv[1] * hw * sgn + R3.len * R3.droop * 0.5 * f * f,
    ];
    if (!pts.length) pts.push([R3.b.x - Math.cos(R3.b.a) * 3, R3.b.y - Math.sin(R3.b.a) * 3]);
    pts.push(
      [R3.b.x, R3.b.y],
      mid(0.48, -1),
      R3.tip,
      [R3.tip[0] + R3.ax[0] * 1.6, R3.tip[1] + R3.ax[1] * 1.6],
      mid(0.5, 0.9),
      R3.ret,
    );
  }
  return pts;
}
function waxLeaflets(recs, o = {}) {
  const { scale = 0.9, sides = [-1, 1], dx = 0, dy = 0, minLen = 5 } = o;
  const pts = [];
  for (const R3 of recs) {
    if (!sides.includes(R3.sd) || R3.len < minLen) continue;
    const j = o.jit ? o.jit(R3) : 1;
    pts.push(
      [R3.b.x + dx, R3.b.y + dy],
      [
        R3.b.x + R3.ax[0] * R3.len * scale * j + dx,
        R3.b.y + R3.ax[1] * R3.len * scale * j + R3.len * R3.droop * 0.45 + dy,
      ],
      [R3.ret[0] + dx, R3.ret[1] + dy],
    );
  }
  return pts.length >= 3 ? pts : null;
}
var lobeProf = (q) => Math.pow(Math.sin(Math.PI * Math.pow(clamp6(q, 0, 1), 0.72)), 0.75);
function offset2(pts, dx, dy) {
  return pts.map((p) => [p[0] + dx, p[1] + dy]);
}
function leafJit(r, n, lo = 0.8, hi = 1.2, skip = 0.11, swj = 0.15) {
  const len = () => (r() < skip ? r.range(0.32, 0.5) : r.range(lo, hi));
  return {
    L: Array.from({ length: n }, len),
    R: Array.from({ length: n }, len),
    sw: Array.from({ length: n }, () => r.range(-swj, swj)),
  };
}
function horsetail(pose = {}) {
  const P = pose,
    pre = P.key ?? 'horsetail';
  const r = M.rng(hash3(P.seed ?? 0, 101));
  const n = clamp6(Math.round(P.n ?? 4), 2, 7);
  const grow2 = clamp6(P.grow ?? 1, 0, 1);
  const marks = [],
    wax2 = [];
  for (let i = 0; i < n; i++) {
    const c = (n - 1) / 2;
    const cx = (i - c) * 14 + r.range(-6, 6);
    const Hfull = (132 - Math.abs(i - c) * 17) * r.range(0.82, 1.14);
    const lean = r.range(-0.16, 0.2);
    const nj = 4 + r.int(2);
    const jit = Array.from({ length: nj }, () => r.range(-0.03, 0.03));
    const barbL = Array.from({ length: nj }, () => r.range(0.8, 1.25));
    const both = Array.from({ length: nj }, () => r() < 0.7);
    const tipLean = r.range(-0.02, 0.05);
    const [sw5, tp] = windVals(P, 0.12 * i);
    const gi = ease2.out(clamp6(grow2 * 1.25 - i * 0.07, 0, 1));
    const H3 = Math.max(2, Hfull * gi);
    const S = (q) => {
      const b = 0.3 * H3 * Math.pow(q, 1.7) * (sw5 * (1 - Math.pow(q, 1.5)) + tp * Math.pow(q, 1.5));
      return [cx + lean * H3 * q + b, -H3 * q];
    };
    const pts = [S(0)];
    let q0 = 0;
    for (let j = 0; j < nj; j++) {
      const qj = clamp6(0.2 + 0.68 * (j / (nj - 1)) ** 1.25 + jit[j], 0.12, 0.93);
      pts.push(S(lerp11(q0, qj, 0.55)));
      const len = (14 - 8 * qj) * barbL[j] * (0.4 + 0.6 * gi);
      const st = S(qj),
        st2 = S(qj + 0.012);
      const up = -len * 0.62;
      if (both[j])
        pts.push(
          [st[0] - 1, st[1] + 1],
          [st[0] - len * 0.9, st[1] + up],
          [st[0] + 0.5, st[1] - 1],
          [st[0] + len * 0.95, st[1] + up * 0.9],
          [st2[0], st2[1]],
        );
      else {
        const sd = r() < 0.5 ? -1 : 1;
        pts.push([st[0] - 1, st[1] + 1], [st[0] + sd * len, st[1] + up], [st2[0], st2[1]]);
      }
      q0 = qj + 0.012;
    }
    const top = S(1),
      pre1 = S(0.955),
      cw = 4.2;
    pts.push(
      S(0.94),
      [pre1[0] - cw, pre1[1] - 3],
      [top[0] - cw * 0.6 + tipLean * 40, top[1] - 10],
      [top[0] + tipLean * 40, top[1] - 17],
      [top[0] + cw * 0.7, top[1] - 8],
      [pre1[0] + cw, pre1[1] - 2],
    );
    marks.push(M.line(pts, { key: `${pre}.${i}`, w: 3, p: 0.7, reveal: [0, gi > 0.01 ? 1 : 0] }));
    if (i === Math.floor(c))
      marks.push(
        M.line(
          [S(0.02), S(0.25), S(0.55), S(0.86)].map((p) => [p[0] + 2.5, p[1]]),
          { key: `${pre}.r${i}`, w: 2.4, p: 0.35, color: 'light', reveal: [0, gi > 0.01 ? 1 : 0] },
        ),
      );
    {
      const a = S(0.06),
        b = S(0.5 * gi + 0.2),
        d = S(0.9);
      wax2.push(
        M.line(offset2([a, [b[0] + 3, b[1]], [d[0] + 5, d[1]]], 6 + (i % 2) * -10, 6), {
          tool: 'wax',
          color: i % 2 === 0 ? 'leaf' : 'deep',
          w: 13,
          p: 0.55,
          key: `${pre}.c${i}`,
          reveal: [0, gi > 0.01 ? 1 : 0],
        }),
      );
    }
  }
  return place6([wax2, marks], P);
}
function fern(pose = {}) {
  const P = pose,
    pre = P.key ?? 'fern';
  const r = M.rng(hash3(P.seed ?? 0, 200));
  const n = clamp6(Math.round(P.n ?? 3), 2, 5);
  const grow2 = clamp6(P.grow ?? 1, 0, 1);
  const marks = [],
    wax2 = [];
  for (let i = 0; i < n; i++) {
    const fan = (i - (n - 1) / 2) / ((n - 1) / 2);
    const th0 = -Math.PI / 2 + fan * 0.74 + r.range(-0.12, 0.12);
    const Lfull = (136 - Math.abs(fan) * 30) * r.range(0.86, 1.14);
    const arch3 = (fan === 0 ? r.sign() : Math.sign(fan)) * r.range(0.35, 0.75);
    const gi = ease2.out(clamp6(grow2 * 1.25 - i * 0.06, 0, 1));
    const L = Math.max(4, Lfull * gi);
    const [sw5, tp] = windVals(P, 0.11 * i);
    const bx = fan * 13 + r.range(-5, 5);
    const sp = spine(
      [bx, 0],
      th0,
      L,
      18,
      (s) => (arch3 / L) * (0.5 + 1 * (s / L)),
      (s) => 0.24 * (sw5 * (1 - (s / L) ** 1.5) + tp * (s / L) ** 1.5) * (s / L),
    );
    const Pn = 7;
    const jit = leafJit(r, Pn, 0.82, 1.2, 0.12, 0.16);
    const inner = arch3 > 0 ? 1 : -1;
    const recs = leaflets(sp, {
      P: Pn,
      f0: 0.2,
      lmax: 0.25 * L,
      prof: lobeProf,
      sweep: 0.95,
      sweepIn: 0.2,
      inner,
      droop: 0.3,
      jit,
      phase: 0.07,
    });
    const fb = inkLeaflets(sp, recs);
    const pts = fb
      ? [
          [bx - 1, 1],
          ...slice(sp, 0, 0.2 * L, 1).slice(1),
          ...fb,
          (() => {
            const q = at2(sp, L);
            return [q.x, q.y - 2];
          })(),
        ]
      : [
          [bx, 0],
          [bx, -3],
        ];
    marks.push(
      M.line(pts, { key: `${pre}.${i}`, w: 2.8, p: 0.62, reveal: [0, fb && gi > 0.02 ? 1 : 0] }),
    );
    const zz = waxLeaflets(recs, { scale: 0.86, dx: 5, dy: 4, minLen: 4 });
    const col = i % 2 ? 'leaf' : 'deep';
    wax2.push(
      M.line(
        zz || [
          [bx, 0],
          [bx, -3],
        ],
        {
          tool: 'wax',
          color: col,
          w: 13,
          p: 0.62,
          key: `${pre}.c${i}`,
          reveal: [0, zz && gi > 0.02 ? 1 : 0],
        },
      ),
    );
  }
  return place6([wax2, marks], P);
}
function grassTuft(pose = {}) {
  const P = pose,
    pre = P.key ?? 'grass';
  const r = M.rng(hash3(P.seed ?? 0, 300));
  const nb = clamp6(Math.round(P.n ?? 5), 3, 7);
  const grow2 = clamp6(P.grow ?? 1, 0, 1);
  const marks = [];
  for (let i = 0; i < nb; i++) {
    const f = (i - (nb - 1) / 2) / ((nb - 1) / 2);
    const Hfull = (70 + r.range(-10, 28)) * (1 - Math.abs(f) * 0.28);
    const H3 = Math.max(3, Hfull * ease2.out(clamp6(grow2 * 1.3 - i * 0.05, 0, 1)));
    const th0 = -Math.PI / 2 + f * 0.5 + r.range(-0.1, 0.1);
    const bend = (f === 0 ? r.sign() : Math.sign(f)) * r.range(0.45, 1.2);
    const [sw5, tp] = windVals(P, 0.09 * i);
    const sp = spine(
      [f * 10 + r.range(-2, 2), 0],
      th0,
      H3,
      6,
      (s) => (bend / H3) * (0.3 + 1.4 * (s / H3)),
      (s) => 0.35 * (sw5 * (1 - s / H3) + tp * (s / H3)) * (s / H3),
    );
    marks.push(
      M.line(sp.pts, { key: `${pre}.${i}`, w: 3.2, p: 0.74, reveal: [0, Hfull * grow2 > 3 ? 1 : 0] }),
    );
  }
  marks.push(
    M.line(
      [
        [-40, -2],
        [-6, 2],
        [36, -1],
      ],
      { key: `${pre}.g`, w: 2.4, p: 0.38, color: 'light' },
    ),
  );
  const wax2 = [
    M.line(
      [
        [-22, -4],
        [-12, -28],
        [-2, -52],
      ],
      {
        tool: 'wax',
        color: 'leaf',
        w: 22,
        p: 0.62,
        key: `${pre}.c0`,
        reveal: [0, grow2 > 0.05 ? 1 : 0],
      },
    ),
    M.line(
      [
        [9, -3],
        [16, -26],
        [28, -44],
      ],
      {
        tool: 'wax',
        color: 'deep',
        w: 17,
        p: 0.55,
        key: `${pre}.c1`,
        reveal: [0, grow2 > 0.2 ? 1 : 0],
      },
    ),
    M.line(
      [
        [-6, -2],
        [1, -18],
        [-4, -34],
      ],
      {
        tool: 'wax',
        color: 'marigold',
        w: 12,
        p: 0.42,
        key: `${pre}.c2`,
        reveal: [0, grow2 > 0.35 ? 1 : 0],
      },
    ),
  ];
  return place6([wax2, marks], P);
}
function blob5(r, cx, cy, rx, ry, n, jitter, flatBottom = 0.7) {
  const a0 = r.range(0, TAU10);
  const pts = [];
  for (let j = 0; j < n; j++) {
    const a = a0 + (j / n) * TAU10;
    const k = 1 + r.range(-jitter, jitter);
    const sn = Math.sin(a);
    pts.push([cx + Math.cos(a) * rx * k, cy + sn * ry * k * (sn > 0 ? flatBottom : 1)]);
  }
  return pts;
}
function pebble(pose = {}) {
  const P = pose,
    pre = P.key ?? 'pebble';
  const r = M.rng(hash3(P.seed ?? 0, 400));
  const rx = 34 * r.range(0.9, 1.1),
    ry = 22 * r.range(0.9, 1.1);
  const cy = -ry * 0.72;
  const pts = blob5(r, 0, cy, rx, ry, 8, 0.09);
  const marks = [];
  marks.push(M.loop(pts, { key: `${pre}.o`, w: 3.4, p: 0.78 }));
  marks.push(
    M.line(
      [
        [-rx * 0.62, cy - ry * 0.35],
        [-rx * 0.28, cy - ry * 0.7],
        [rx * 0.12, cy - ry * 0.74],
      ],
      { key: `${pre}.hi`, w: 2.4, p: 0.35, color: 'light' },
    ),
  );
  const shadow = [
    [rx * 0.2, cy + ry * 0.05],
    [rx * 0.95, cy - ry * 0.1],
    [rx * 0.8, cy + ry * 0.62],
    [-rx * 0.4, cy + ry * 0.66],
  ];
  marks.push(M.hatch(shadow, { angle: -62, gap: 7, len: 20, p: 0.5, key: `${pre}.h`, seed: 11 }));
  const wax2 = [
    M.line(
      [
        [-rx * 0.6, cy - 2],
        [0, cy - 1],
        [rx * 0.7, cy + 1],
      ],
      { tool: 'wax', color: 'grey', w: 28, p: 0.42, key: `${pre}.c` },
    ),
  ];
  return place6([wax2, marks], P);
}
function rock(pose = {}) {
  const P = pose,
    pre = P.key ?? 'rock';
  const r = M.rng(hash3(P.seed ?? 0, 500));
  const v = [
    [-62, 0],
    [-68, -20],
    [-48, -52],
    [-14, -74],
    [26, -70],
    [58, -44],
    [70, -12],
    [64, 0],
  ].map(([x, y]) => [x * r.range(0.94, 1.06) + r.range(-3, 3), y === 0 ? 0 : y * r.range(0.93, 1.07)]);
  const marks = [];
  marks.push(
    M.line([[v[0][0] + 10, 2], ...v, [v[7][0] - 14, 3]], { key: `${pre}.o`, w: 3.8, p: 0.82 }),
  );
  marks.push(
    M.line(
      [v[1], v[2], v[3], v[4], v[5]].map(([x, y]) => [x + 2.5, y + 2.5]),
      { key: `${pre}.o2`, w: 2.5, p: 0.36, color: 'light' },
    ),
  );
  marks.push(
    M.line([v[3], [v[3][0] + 10, v[3][1] + 30], [v[3][0] - 2, v[3][1] + 52], [v[3][0] + 14, -4]], {
      key: `${pre}.f`,
      w: 3,
      p: 0.6,
    }),
  );
  marks.push(
    M.line(
      [
        [v[5][0] - 2, v[5][1] + 4],
        [24, -34],
        [16, -22],
      ],
      { key: `${pre}.k`, w: 2.4, p: 0.5 },
    ),
  );
  const shade = [
    [v[3][0] + 16, -60],
    [v[5][0] - 2, v[5][1] + 6],
    [v[6][0] - 2, -8],
    [v[7][0] - 6, -1],
    [v[3][0] + 22, -6],
  ];
  marks.push(M.hatch(shade, { angle: -58, gap: 8, len: 34, p: 0.52, key: `${pre}.h`, seed: 5 }));
  const wax2 = [
    M.line(
      [
        [-54, -16],
        [-8, -30],
        [42, -22],
      ],
      { tool: 'wax', color: 'grey', w: 40, p: 0.42, key: `${pre}.c0` },
    ),
    M.line(
      [
        [-20, -50],
        [10, -58],
        [34, -50],
      ],
      { tool: 'wax', color: 'umber', w: 22, p: 0.35, key: `${pre}.c1` },
    ),
    M.line(
      [
        [-58, -36],
        [-42, -48],
        [-24, -60],
      ],
      { tool: 'wax', color: 'deep', w: 14, p: 0.5, key: `${pre}.moss` },
    ),
  ];
  return place6([wax2, marks], P);
}
function bigFrond(pose = {}) {
  const P = pose,
    id = P.id ?? 0;
  const pre = P.key ?? `frond.${id}`;
  const r = M.rng(hash3(P.seed ?? 0, 600 + id * 7));
  const u = clamp6(P.unfurl ?? 1, 0, 1);
  const L = 250 * (P.len ?? 1);
  const arch3 = 1.45 * (P.arch ?? 1) * r.range(0.9, 1.1);
  const lean = (P.lean ?? 0) + r.range(-0.06, 0.06);
  const th0 = -Math.PI / 2 - 0.22 + lean;
  const e = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
  const lMin = 0.05 * L;
  const U = (L - lMin) * (0.3 + 0.7 * e);
  const ell = L - U;
  const turns = 1.55 * Math.pow(1 - u, 0.85) + 0.13;
  const bl = Math.min(0.09 * L, 0.5 * ell);
  const [sw5, tp] = windVals(P, 0.05 * id);
  const kap = (s) => {
    const ka = (arch3 / L) * (0.75 + 0.5 * (s / L));
    const x = clamp6((s - U) / ell, 0, 1);
    const kc = ((turns * TAU10) / ell) * (0.4 + 1.2 * x);
    return lerp11(ka, kc, rs(U - bl, U + 1e-4, s));
  };
  const sp = spine(
    [0, 0],
    th0,
    L,
    64,
    kap,
    (s) => 0.2 * (sw5 * (1 - (s / L) ** 1.4) + tp * (s / L) ** 1.4) * (s / L),
  );
  const marks = [],
    wax2 = [];
  const mk3 = (pts, o) => M.line(pts, o);
  marks.push(mk3(slice(sp, 0, L, 40), { key: pre, w: 3.7, p: 0.82 }));
  const Pn = 11;
  const jit = leafJit(r, Pn, 0.8, 1.2, 0.11, 0.15);
  const PS = P.pin || {};
  const mature = (s) => rs(0, 0.3 * L, U - s);
  const recs = leaflets(sp, {
    P: PS.P ?? Pn,
    f0: 0.12,
    lmax: (PS.lmax ?? 0.235) * L,
    prof: lobeProf,
    mature,
    sweep: PS.sweep ?? 1,
    sweepIn: PS.sweepIn ?? 0.25,
    droop: PS.droop ?? 0.25,
    jit,
    phase: PS.phase ?? 0.32,
  });
  const fb = inkLeaflets(sp, recs);
  marks.push(
    mk3(
      fb || [
        [0, 0],
        [0.5, -0.5],
      ],
      { key: `${pre}.p`, w: 2.6, p: 0.58, reveal: [0, fb ? 1 : 0] },
    ),
  );
  const zz0 = waxLeaflets(recs, { scale: 0.88, dx: 5, dy: 4, minLen: 4 });
  const zz1 = waxLeaflets(recs, { scale: 0.55, dx: -3, dy: 5, minLen: 6, sides: [P.flip ? -1 : 1] });
  wax2.push(
    M.line(
      zz0 || [
        [0, 0],
        [0.5, -0.5],
      ],
      { tool: 'wax', color: 'leaf', w: 14, p: 0.62, key: `${pre}.w0`, reveal: [0, zz0 ? 1 : 0] },
    ),
  );
  wax2.push(
    M.line(
      zz1 || [
        [0, 0],
        [0.5, -0.5],
      ],
      { tool: 'wax', color: 'deep', w: 10, p: 0.5, key: `${pre}.w1`, reveal: [0, zz1 ? 1 : 0] },
    ),
  );
  wax2.push(
    M.line(offset2(slice(sp, 0.1 * L, L * 0.985, 22), 4, 3), {
      tool: 'wax',
      color: 'leaf',
      w: 9,
      p: 0.55,
      key: `${pre}.w2`,
    }),
  );
  return place6([wax2, marks], { ...P, z: P.z ?? 3 });
}
function cycad(pose = {}) {
  const P = pose,
    pre = P.key ?? 'cycad';
  const r = M.rng(hash3(P.seed ?? 0, 800));
  const nf = clamp6(Math.round(P.n ?? 7), 5, 10);
  const grow2 = clamp6(P.grow ?? 1, 0, 1);
  const marks = [],
    wax2 = [];
  const eg = ease2.out(grow2);
  const Ht = 104 * (0.35 + 0.65 * eg);
  const bulge = r.range(4, 9),
    lean = r.range(-6, 8);
  const tw = (q) => 25 - 5 * q + bulge * Math.sin(Math.PI * Math.pow(q, 0.8)) * 0.6;
  const tc = (q) => [lean * q * q, -Ht * q];
  const ql = [0, 0.18, 0.4, 0.62, 0.82, 1];
  const left = ql.map((q) => [tc(q)[0] - tw(q) - (q < 0.1 ? 8 : 0), tc(q)[1]]);
  const right = ql.map((q) => [tc(q)[0] + tw(q) + (q < 0.1 ? 9 : 0), tc(q)[1]]);
  marks.push(M.line([[left[0][0] - 6, 3], ...left], { key: `${pre}.trunk.l`, w: 4.2, p: 0.85 }));
  marks.push(M.line([[right[0][0] + 5, 3], ...right], { key: `${pre}.trunk.r`, w: 4.2, p: 0.85 }));
  const kH = Ht / 104;
  const fullPoly = (sc) => [
    ...ql.map((q) => [-(tw(q) + (q < 0.1 ? 8 : 0)) * sc + lean * q * q, -104 * q]),
    ...ql
      .slice()
      .reverse()
      .map((q) => [(tw(q) + (q < 0.1 ? 9 : 0)) * sc + lean * q * q, -104 * q]),
  ];
  const squash = (ms) => M.merge(ms).map((m) => ({ ...m, pts: m.pts.map(([x, y]) => [x, y * kH]) }));
  marks.push(
    squash(
      M.cross(fullPoly(0.86), {
        angle: -50 + r.range(-8, 8),
        cross: 80 + r.range(-8, 8),
        gap: r.range(11, 16),
        len: 26,
        p: 0.5,
        key: `${pre}.trunk.h`,
        seed: 7,
      }),
    ),
  );
  const top = tc(1);
  const bias = r.range(-0.28, 0.28),
    dead = r.int(nf);
  for (let i = 0; i < nf; i++) {
    const fan = (i - (nf - 1) / 2) / ((nf - 1) / 2);
    const isDead = i === dead && nf >= 6;
    const th0 =
      -Math.PI / 2 +
      fan * 1.35 +
      bias +
      r.range(-0.12, 0.12) +
      (isDead ? 0.15 * Math.sign(fan || 1) : 0);
    const Lfull = (150 - 46 * (1 - Math.abs(fan))) * r.range(0.76, 1.24) * (isDead ? 0.55 : 1);
    const arch3 =
      (fan === 0 ? r.sign() : Math.sign(fan)) *
      (0.45 + 1.15 * Math.abs(fan)) *
      r.range(0.9, 1.15) *
      (isDead ? 1.5 : 1);
    const gi = ease2.out(clamp6(grow2 * 1.3 - 0.25 - i * 0.03, 0, 1));
    const L = Math.max(4, Lfull * gi);
    const [sw5, tp] = windVals(P, 0.06 * i);
    const sp = spine(
      [top[0] + fan * 9, top[1] + 2],
      th0,
      L,
      20,
      (s) => (arch3 / L) * (0.4 + 1.2 * (s / L)),
      (s) => 0.2 * (sw5 * (1 - (s / L) ** 1.5) + tp * (s / L) ** 1.5) * (s / L),
    );
    const Pn = 8;
    const jit = leafJit(r, Pn, 0.82, 1.18, 0.1, 0.1);
    const inner = arch3 > 0 ? 1 : -1;
    const recs = leaflets(sp, {
      P: Pn,
      f0: 0.12,
      lmax: (isDead ? 0.15 : 0.165) * L,
      prof: (q) => Math.pow(Math.sin(Math.PI * Math.pow(q, 0.85)), 0.5),
      sweep: 1.15,
      sweepIn: 0.15,
      inner,
      droop: isDead ? 0.5 : 0.12,
      jit,
      phase: 0.1,
    });
    const fb = inkLeaflets(sp, recs);
    const pts = fb
      ? [
          [sp.pts[0][0], sp.pts[0][1] + 1],
          ...slice(sp, 0, 0.12 * L, 1).slice(1),
          ...fb,
          (() => {
            const q = at2(sp, L);
            return [q.x, q.y];
          })(),
        ]
      : [sp.pts[0], [sp.pts[0][0], sp.pts[0][1] - 3]];
    marks.push(
      M.line(pts, { key: `${pre}.f.${i}`, w: 2.8, p: 0.6, reveal: [0, fb && gi > 0.02 ? 1 : 0] }),
    );
    if (i % 2 === 0 || nf <= 6 || isDead) {
      const zz = waxLeaflets(recs, { scale: 0.86, dx: 5, dy: 4, minLen: 4 });
      wax2.push(
        M.line(zz || [sp.pts[0], [sp.pts[0][0], sp.pts[0][1] - 3]], {
          tool: 'wax',
          color: isDead ? 'umber' : i % 4 === 0 ? 'deep' : 'leaf',
          w: 13,
          p: 0.66,
          key: `${pre}.c.${i}`,
          reveal: [0, zz && gi > 0.02 ? 1 : 0],
        }),
      );
    }
  }
  wax2.push(
    squash(
      M.scribble(fullPoly(0.8), {
        color: 'umber',
        w: 18,
        gap: 14,
        angle: 100,
        p: 0.55,
        key: `${pre}.trunk.c`,
        seed: 5,
        off: [5, 3],
      }),
    ),
  );
  return place6([wax2, marks], P);
}
function sprout(pose = {}) {
  const P = pose,
    pre = P.key ?? 'sprout';
  const g = Math.max(0, P.growth ?? 1);
  const z = P.z ?? 3;
  const Lmax = 210;
  const ell = Math.max(3, Lmax * Math.min(g, 1.08));
  const gc = clamp6(g, 0, 1);
  const turnsFull = lerp11(1.25, 0.9, gc);
  const cLen = Math.min(ell * 0.6, 92);
  const turns = turnsFull * rs(4, 64, ell);
  const lean = P.lean ?? 0.07;
  const [sw5, tp] = windVals(P, 0.3);
  const stemEnd = Math.max(1e-4, ell - cLen);
  const kap = (s) => {
    const ks = (0.55 / Lmax) * Math.sin((s / Lmax) * TAU10 * 0.9 + 0.5);
    const x = clamp6((s - stemEnd) / cLen, 0, 1);
    const kc = ((turns * TAU10) / cLen) * (0.4 + 1.2 * x);
    return lerp11(ks, kc, rs(stemEnd - 14, stemEnd + 1e-3, s));
  };
  const sp = spine(
    [0, 0],
    -Math.PI / 2 + lean,
    ell,
    44,
    kap,
    (s) => 0.16 * (sw5 * (1 - (s / ell) ** 1.4) + tp * (s / ell) ** 1.4) * (s / ell),
  );
  const marks = [];
  marks.push(
    M.line(slice(sp, 0, ell, 22), {
      tool: 'wax',
      color: P.color ?? 'leaf',
      w: 15 + 4 * gc,
      p: 0.86,
      key: pre,
      z,
      reveal: [0, g > 2e-3 ? 1 : 0],
      boil: 0.8,
    }),
  );
  const leaf2 = (s, sd, big, k) => {
    const b = at2(sp, s * ell);
    const grown = rs(0.55 + k * 0.14, 0.88 + k * 0.14, g);
    const l = big * grown;
    const dir = b.a + sd * 1.2;
    const t = [Math.cos(dir), Math.sin(dir)],
      n = [-t[1] * sd, t[0] * sd];
    const pts = [
      [b.x, b.y],
      [b.x + t[0] * l * 0.45 + n[0] * l * 0.1, b.y + t[1] * l * 0.45 + n[1] * l * 0.1 - l * 0.06],
      [b.x + t[0] * l * 0.8, b.y + t[1] * l * 0.8 + l * 0.12],
      [b.x + t[0] * l, b.y + t[1] * l + l * 0.32],
    ];
    return M.line(pts, {
      tool: 'wax',
      color: 'leaf',
      w: 15,
      p: 0.85,
      key: `${pre}.l${k}`,
      z,
      reveal: [0, grown > 0.02 ? 1 : 0],
    });
  };
  marks.push(leaf2(0.26, -1, 42, 0), leaf2(0.42, 1, 38, 1));
  return place6(marks, P);
}
function seasonState(p) {
  const st = { xr: [0, 1], xa: 1, yr: [0, 0], ya: 1, or: [0, 1], oa: 1 };
  if (p < 0.9) {
    const q = p / 0.9;
    st.yr = p <= 0 ? [0, 0] : [0, sm(q)];
    st.xa = 1 - rs(0.7, 1, q);
  } else if (p < 1.2) {
    st.xr = [0, 0];
    st.yr = [0, 1];
  } else if (p < 1.78) {
    const q = (p - 1.2) / 0.58;
    st.xr = [0, 0];
    st.yr = [rs(0.25, 0.95, q) * 0.85, 1];
    st.ya = 1 - rs(0.7, 1, q);
    st.oa = 1 - rs(0.5, 1, q);
    if (q >= 0.999) {
      st.yr = [0, 0];
      st.or = [0, 0];
    }
  } else if (p < 2.22) {
    st.xr = [0, 0];
    st.yr = [0, 0];
    st.or = [0, 0];
  } else {
    const q = (p - 2.22) / 0.78;
    st.xr = [0, sm(q)];
    st.or = [0, sm(q)];
  }
  return st;
}
var revOk = (rv) => (rv[1] - rv[0] > 4e-3 ? rv : [0, 0]);
function serpentine(cx, cy, rx, ry, rows, r, tilt, size) {
  const pts = [];
  const jitters = Array.from({ length: rows * 2 }, () => r.range(0.82, 1.1));
  const jy = Array.from({ length: rows }, () => r.range(-0.05, 0.05));
  const ct = Math.cos(tilt),
    st = Math.sin(tilt);
  for (let j = 0; j < rows; j++) {
    const v = -1 + (2 * (j + 0.5)) / rows + jy[j];
    const half = rx * Math.sqrt(Math.max(0.04, 1 - v * v)) * size;
    const y = v * ry * 0.92 * size;
    const a = j % 2 === 0 ? [-half * jitters[j * 2], y] : [half * jitters[j * 2], y];
    const b = j % 2 === 0 ? [half * jitters[j * 2 + 1], y] : [-half * jitters[j * 2 + 1], y];
    for (const q of [a, b]) pts.push([cx + q[0] * ct - q[1] * st, cy + q[0] * st + q[1] * ct]);
  }
  return pts;
}
function scallop(cx, cy, rx, ry, lobes, phase, size, turns = 0.92) {
  const n = lobes * 4,
    pts = [];
  for (let i = 0; i <= n; i++) {
    const a = phase + (i / n) * TAU10 * turns;
    const k = 1 + 0.13 * Math.sin(a * lobes - phase * lobes);
    pts.push([cx + Math.cos(a) * rx * size * k, cy + Math.sin(a) * ry * size * k]);
  }
  return pts;
}
function clump(o) {
  const r = M.rng(o.seed);
  const gcol = r() < 0.5 ? 'deep' : 'leaf';
  const rows = 6;
  const tilt = r.range(-0.18, 0.18);
  const ptsX = serpentine(o.cx, o.cy, o.rx, o.ry, rows, r, tilt, o.size);
  const ptsY = serpentine(
    o.cx + r.range(-5, 5),
    o.cy + r.range(-4, 4),
    o.rx * 0.95,
    o.ry * 0.95,
    rows,
    r,
    -tilt,
    o.size,
  );
  const lobes = 5 + r.int(3);
  const ptsO = scallop(o.cx, o.cy, o.rx * 0.98, o.ry * 0.98, lobes, r.range(0, TAU10), o.size);
  const st = seasonState(o.p);
  const vis = o.size > 0.03;
  const gold = o.tang ? 'tangerine' : 'marigold';
  const w = clamp6(o.rx * 0.5, 16, 34);
  return [
    M.line(offset2(ptsX, 5, 4), {
      tool: 'wax',
      color: gcol,
      w,
      p: 0.62,
      key: `${o.key}.g`,
      reveal: vis ? revOk(st.xr) : [0, 0],
      alpha: st.xa,
    }),
    M.line(offset2(ptsY, -4, 5), {
      tool: 'wax',
      color: gold,
      w,
      p: 0.66,
      key: `${o.key}.y`,
      reveal: vis ? revOk(st.yr) : [0, 0],
      alpha: st.ya,
      z: -9,
    }),
    M.line(ptsO, {
      color: 'light',
      w: 2.6,
      p: 0.5,
      key: `${o.key}.o`,
      reveal: vis ? revOk(st.or) : [0, 0],
      alpha: st.oa,
    }),
  ];
}
function tree(pose = {}) {
  const P = pose,
    pre = P.key ?? 'tree';
  const g = clamp6(P.growth ?? 1, 0, 1);
  const season = clamp6(P.season ?? 0, 0, 3);
  const wipe = P.wipe ?? 0.3;
  const r = M.rng(hash3(P.seed ?? 0, 700));
  const [sw5, tp] = windVals(P, 0.2);
  const eg = ease2.out(g);
  const Hf = 340,
    egH = ease2.out(clamp6(g * 1.7, 0, 1)),
    H3 = Hf * (0.2 + 0.8 * egH);
  const wig = [0, r.range(-16, 16), r.range(-20, 20), r.range(-14, 14), r.range(-8, 14)];
  const trunkX = (q) => {
    const f = clamp6(q, 0, 1) * 4,
      i = Math.min(3, Math.floor(f));
    return lerp11(wig[i], wig[i + 1], sm(f - i)) * (H3 / Hf);
  };
  const C2 = (q) => [trunkX(q) + 0.13 * H3 * q * q * (sw5 * (1 - q) + tp * q), -H3 * q];
  const Wd = (q) =>
    lerp11(58, 20, Math.pow(q, 0.62)) *
    (0.3 + 0.7 * eg) *
    (q < 0.09 ? 1 + 0.55 * Math.pow((0.09 - q) / 0.09, 2) : 1);
  const nrm = (q) => {
    const a = C2(Math.max(0, q - 0.02)),
      b = C2(Math.min(1, q + 0.02));
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      l = Math.hypot(dx, dy) || 1;
    return [-dy / l, dx / l];
  };
  const edge = (q, sd) => {
    const c = C2(q),
      n = nrm(q),
      w = Wd(q) * 0.5;
    return [c[0] + n[0] * w * sd, c[1] + n[1] * w * sd];
  };
  const marks = [],
    wax2 = [];
  const qs = [0.03, 0.14, 0.27, 0.42, 0.57, 0.72, 0.86];
  const gnd = Wd(0) * 0.5;
  const lead = C2(1),
    tipL = edge(0.965, -1),
    tipR = edge(0.965, 1);
  marks.push(
    M.line([[-gnd - 16, 3], ...qs.map((q) => edge(q, -1)), tipL, [lead[0] - 1.5, lead[1] - 3]], {
      key: `${pre}.trunk.l`,
      w: 4.4,
      p: 0.86,
    }),
  );
  marks.push(
    M.line([[gnd + 14, 4], ...qs.map((q) => edge(q, 1)), tipR, [lead[0] + 1.5, lead[1] - 3]], {
      key: `${pre}.trunk.r`,
      w: 4.4,
      p: 0.86,
    }),
  );
  marks.push(
    M.line([edge(0.86, -0.3), C2(0.93), [lead[0], lead[1] - 8]], {
      key: `${pre}.trunk.leader`,
      w: 3.6,
      p: 0.78,
    }),
  );
  for (let j = 0; j < 5; j++) {
    const q0 = 0.05 + j * 0.11 + r.range(0, 0.04),
      q1 = q0 + r.range(0.05, 0.09);
    const a = edge(q0, 0.35),
      b = edge((q0 + q1) / 2, 0.5),
      c = edge(q1, 0.3);
    marks.push(
      M.line([a, b, c], { key: `${pre}.bark.${j}`, w: 2.6, p: 0.5, color: j % 2 ? 'blue' : 'light' }),
    );
  }
  const BR = [
    { q: 0.5, ang: -0.62, len: 300, bend: 0.85, thr: 0.18, main: true },
    { q: 0.34, ang: -2.55, len: 170, bend: -0.5, thr: 0.28 },
    { q: 0.7, ang: -1.15, len: 150, bend: 0.4, thr: 0.38 },
    { q: 0.82, ang: -2.05, len: 118, bend: -0.35, thr: 0.48 },
    { q: 0.25, ang: -0.1, len: 125, bend: 0.95, thr: 0.08 },
  ];
  const tips = [];
  BR.forEach((b, bi) => {
    const ext = rs(b.thr, b.thr + 0.34, g);
    const L = Math.max(3, b.len * ext * (0.55 + 0.45 * eg));
    const on = ext > 0.01;
    const base = C2(b.q);
    const jit = r.range(-0.08, 0.08);
    const sp = spine(
      base,
      b.ang + jit,
      L,
      12,
      (s) => (b.bend / b.len) * (0.3 + 1.4 * (s / L)),
      (s) => 0.16 * (sw5 * (1 - s / L) + tp * (s / L)) * (s / L),
    );
    if (b.main) {
      const wB = (s) => lerp11(20, 6, Math.pow(s / L, 0.8)) * (0.4 + 0.6 * eg);
      const ed = (sd) => {
        const o = [];
        for (let i = 0; i <= 8; i++) {
          const s = (i / 8) * 0.94 * L,
            q = at2(sp, s),
            w = wB(s) * 0.5 * sd;
          o.push([q.x + Math.sin(q.a) * w, q.y - Math.cos(q.a) * w]);
        }
        return o;
      };
      const tipP = at2(sp, L);
      const top = ed(1),
        bot = ed(-1);
      marks.push(
        M.line([...top, [tipP.x, tipP.y]], {
          key: `${pre}.branch`,
          w: 4.2,
          p: 0.85,
          reveal: [0, on ? 1 : 0],
        }),
      );
      marks.push(
        M.line([[bot[0][0], bot[0][1]], ...bot.slice(1), [tipP.x - 2, tipP.y + 2]], {
          key: `${pre}.branch.b`,
          w: 3.8,
          p: 0.8,
          reveal: [0, on ? 1 : 0],
        }),
      );
    } else {
      marks.push(
        M.line(slice(sp, 0, L, 8), { key: `${pre}.b${bi}`, w: 3.6, p: 0.78, reveal: [0, on ? 1 : 0] }),
      );
    }
    const tw = [];
    for (const [f, sd, len] of [
      [0.5, 1, 0.34],
      [0.78, -1, 0.3],
    ]) {
      const q = at2(sp, f * L);
      const ts = spine(
        [q.x, q.y],
        q.a + sd * (b.ang < -1.6 ? -1 : 1) * 0.75,
        len * L,
        5,
        (s) => (0.6 / (len * L)) * (b.bend > 0 ? 1 : -1) * (s / (len * L)),
        null,
      );
      tw.push(ts);
      marks.push(
        M.line(ts.pts, {
          key: `${pre}.t${bi}.${sd > 0 ? 'a' : 'b'}`,
          w: 2.8,
          p: 0.62,
          reveal: [0, on && ext > 0.35 ? 1 : 0],
        }),
      );
    }
    const tip = at2(sp, L);
    tips.push({ x: tip.x, y: tip.y, a: tip.a, big: b.main ? 1.15 : 0.9, ext, bi, gate: b.thr + 0.07 });
    if (b.main) {
      tips.push({
        x: tw[0].pts[5][0],
        y: tw[0].pts[5][1],
        a: 0,
        big: 0.75,
        ext,
        bi: 10,
        gate: b.thr + 0.15,
      });
      tips.push({
        x: tw[1].pts[5][0],
        y: tw[1].pts[5][1],
        a: 0,
        big: 0.7,
        ext,
        bi: 11,
        gate: b.thr + 0.19,
      });
    }
    if (bi === 1)
      tips.push({
        x: tw[0].pts[5][0],
        y: tw[0].pts[5][1],
        a: 0,
        big: 0.7,
        ext,
        bi: 12,
        gate: b.thr + 0.15,
      });
  });
  const topC = C2(1);
  tips.push({
    x: topC[0],
    y: topC[1],
    a: -Math.PI / 2,
    big: 1,
    ext: rs(0.3, 0.7, g),
    bi: 20,
    gate: 0.62,
    mini: 0.34,
  });
  const xs = tips.map((t) => t.x),
    xmin = Math.min(...xs),
    xmax = Math.max(...xs),
    span = Math.max(1, xmax - xmin);
  const clumps = [],
    bares = [];
  tips.forEach((t, i) => {
    const cr = M.rng(hash3(P.seed ?? 0, 740 + i));
    const rx = 62 * t.big * cr.range(0.9, 1.1),
      ry = 46 * t.big * cr.range(0.9, 1.1);
    const gateK = ease2.outBack(rs(t.gate, t.gate + 0.22, g), 1.5);
    const size = (t.mini ? Math.max(gateK, t.mini * rs(0.02, 0.09, g)) : gateK) * (0.62 + 0.38 * eg);
    const phase = (t.x - xmin) / span;
    const prog = clamp6(season + (0.5 - phase) * wipe * 1.6 * Math.sin((Math.PI * season) / 3), 0, 3);
    const cx = t.x + cr.range(-4, 4),
      cy = t.y - ry * 0.35;
    clumps.push(
      clump({
        cx,
        cy,
        rx,
        ry,
        size,
        p: prog,
        key: `${pre}.c${i}`,
        seed: hash3(P.seed ?? 0, 900 + i),
        tang: i % 3 === 1,
      }),
    );
    const f = (k, l) => [t.x + Math.cos(t.a + k) * l * t.big, t.y + Math.sin(t.a + k) * l * t.big];
    const fk = cr.range(-0.2, 0.2);
    bares.push(
      M.line([f(-0.55 + fk, 34), f(-0.25 + fk, 14), [t.x, t.y], f(0.5 + fk, 22), f(0.75 + fk, 30)], {
        key: `${pre}.bt${i}`,
        w: 2.6,
        p: 0.55,
        reveal: [0, t.ext > 0.4 ? 1 : 0],
      }),
    );
    if (i % 2 === 0) {
      for (let k = 0; k < 2; k++) {
        const fr = M.rng(hash3(P.seed ?? 0, 990 + i * 3 + k));
        const fp = clamp6((season - 1.1 - phase * 0.25 - k * 0.12) / 1, 0, 1);
        const x0 = cx + fr.range(-rx * 0.6, rx * 0.6),
          y0 = cy + fr.range(0, ry * 0.5);
        const fx = x0 + fr.range(-30, 30) * fp + Math.sin(fp * TAU10 * 1.5 + k) * 12,
          fy = y0 + (H3 * 0.45 + 60) * fp * fp + 30 * fp;
        const vis = fp > 0.02 && fp < 0.985 && size > 0.4;
        bares.push(
          M.line(
            [
              [fx - 7, fy - 3],
              [fx, fy + 1],
              [fx + 7, fy - 1],
            ],
            {
              tool: 'wax',
              color: k ? 'tangerine' : 'marigold',
              w: 12,
              p: 0.8,
              key: `${pre}.fl${i}.${k}`,
              z: -8,
              reveal: [0, vis ? 1 : 0],
              alpha: 1 - rs(0.85, 0.98, fp),
            },
          ),
        );
      }
    }
  });
  marks.push(...bares);
  wax2.push(...clumps);
  wax2.push(
    M.line(
      offset2(
        qs.slice(0, 6).map((q) => edge(q, 0.12 + 0.12 * Math.sin(q * 9))),
        4,
        0,
      ),
      { tool: 'wax', color: 'umber', w: 22 + 10 * eg, p: 0.5, key: `${pre}.trunk.c` },
    ),
  );
  return place6([wax2, marks], P);
}
function leafLoop(x, y, ang, len, key2, o = {}) {
  const w = len * 0.24,
    c = Math.cos(ang),
    s = Math.sin(ang);
  const R3 = ([u, v]) => [x + u * c - v * s, y + u * s + v * c];
  return M.loop(
    [R3([len * 0.5, 0]), R3([len * 0.05, -w]), R3([-len * 0.5, 0.5]), R3([len * 0.05, w * 0.9])],
    { key: key2, w: 2.6, p: 0.6, color: 'blue', ...o },
  );
}
function leaf(pose = {}) {
  const P = pose,
    pre = P.key ?? 'leaf';
  const r = M.rng(hash3(P.seed ?? 0, 1700));
  const len = P.len ?? 46,
    curl = P.curl ?? 0.3,
    rot = P.rot ?? 0;
  const cr = Math.cos(rot),
    sr = Math.sin(rot);
  const R3 = ([x, y]) => [x * cr - y * sr, x * sr + y * cr];
  const mid = (u) => [len * u, -curl * len * 0.2 * Math.sin(Math.PI * u * 0.9) * 1];
  const half = (u) =>
    len * 0.2 * Math.pow(Math.sin(Math.PI * Math.pow(clamp6(u, 0, 1), 0.75)), 0.85) + 0.5;
  const side = (u, sd) => {
    const m = mid(u);
    return [m[0] - sd * 0.1 * half(u) * curl, m[1] + sd * half(u)];
  };
  const jit = () => r.range(-1.2, 1.2);
  const outline = [
    mid(0.02),
    side(0.22, -1),
    side(0.5, -1),
    side(0.8, -1),
    [len * 1.02, mid(1)[1]],
    side(0.8, 1),
    side(0.5, 1),
    side(0.22, 1),
  ].map(([x, y]) => R3([x + jit(), y + jit()]));
  const marks = [M.loop(outline, { key: pre, w: 2.8, p: 0.7 })];
  marks.push(
    M.line(
      [-0.08, 0.3, 0.6, 0.9].map((u) => R3(mid(u))),
      { key: `${pre}.v`, w: 2.2, p: 0.5, color: 'light' },
    ),
  );
  const wax2 = [
    M.line(
      [0.12, 0.36, 0.6, 0.82].map((u) => {
        const m = mid(u);
        return R3([m[0] + 4, m[1] + 3]);
      }),
      { tool: 'wax', color: P.color ?? 'leaf', w: clamp6(len * 0.42, 14, 26), p: 0.8, key: `${pre}.w` },
    ),
  ];
  return place6([wax2, marks], P);
}
function treeBranch(pose = {}) {
  const P = pose,
    pre = P.key ?? 'tree.branch';
  const kTop = P.key ? `${P.key}.branch` : 'tree.branch',
    kBot = `${kTop}.b`;
  const r = M.rng(hash3(P.seed ?? 0, 1100));
  const season = clamp6(P.season ?? 0, 0, 3);
  const pe = ease2.inOut(clamp6(P.part ?? 0, 0, 1));
  const [sw5, tp] = windVals(P, 0.4);
  const b0 = P.bounce ?? 0,
    b1 = P.bounceLag ?? b0;
  const bell = (x, c, wdt) => Math.exp(-Math.pow((x - c) / wdt, 2));
  const D = (x, y) => [
    0,
    b0 * bell(x, 0, 240) +
      (b1 - b0) * bell(x, -60, 420) * 0.8 +
      5 * tp * clamp6((-x - 60) / 300, 0, 1) -
      3 * sw5 * clamp6((x - 60) / 500, 0, 1),
  ];
  const dp = ([x, y]) => {
    const d = D(x, y);
    return [x + d[0], y + d[1]];
  };
  const XT = -340;
  const rawY = (x) =>
    -0.035 * x +
    21 * bell(x, -205, 95) -
    12 * bell(x, 330, 120) -
    9 * rs(-250, XT, x) +
    2.6 * M.noise1(x / 55, 3);
  const y00 = rawY(0);
  const yt = (x) => rawY(x) - y00;
  const th = (x) => {
    const u = clamp6((580 - x) / 920, 0, 1);
    let t = lerp11(50, 10.5, Math.pow(u, 0.68));
    t += 12 * bell(x, -100, 36) + 10 * bell(x, 140, 34) + 5 * bell(x, 68, 26) + 4 * bell(x, -250, 22);
    t *= 1 + 0.08 * M.noise1(x / 70, 9);
    t *= 1 - 0.5 * rs(-300, XT, x);
    return Math.max(3.5, t);
  };
  const yb = (x) => yt(x) + th(x) + 3.4 * M.noise1(x / 46, 21) + 5 * bell(x, -30, 150) * 0.8;
  const xsA = [];
  for (let x = 580; x > XT + 10; x -= 60) xsA.push(x);
  const top = [...xsA.map((x) => dp([x, yt(x)])), dp([XT, yt(XT)])];
  const tipP = dp([XT - 4, yt(XT) + th(XT) * 0.7]);
  const bot = xsA.map((x) => dp([x, yb(x)]));
  const marks = [],
    wax2 = [];
  marks.push(M.line(top, { key: kTop, w: 4.4, p: 0.88 }));
  marks.push(M.line([...bot, tipP], { key: kBot, w: 4, p: 0.82 }));
  marks.push(
    M.line(
      top.slice(1, 8).map(([x, y]) => [x + 3, y + 3.5]),
      { key: `${pre}.pass2`, w: 2.4, p: 0.34, color: 'light' },
    ),
  );
  [
    [520, 0],
    [430, 1],
    [330, 0],
    [240, 1],
    [150, 0],
    [-60, 1],
    [-140, 0],
    [-210, 1],
  ].forEach(([x, k], j) => {
    const y0 = yt(x) + th(x) * (0.4 + 0.25 * k);
    marks.push(
      M.line([dp([x, y0]), dp([x + 16, y0 + 5]), dp([x + 34, y0 + 2])], {
        key: `${pre}.bark.${j}`,
        w: 2.4,
        p: 0.5,
        color: j % 2 ? 'blue' : 'light',
      }),
    );
  });
  const kc = dp([120, yt(120) + th(120) * 0.45]);
  marks.push(M.ellipse(kc[0], kc[1], 11, 7, { key: `${pre}.knot`, w: 2.6, p: 0.62, rot: -0.15 }));
  marks.push(
    M.ellipse(kc[0] + 1, kc[1], 4.5, 2.6, { key: `${pre}.knot2`, w: 2.2, p: 0.5, rot: -0.15 }),
  );
  const band = (xa, xb, f0) => {
    const up = [],
      dn = [];
    for (let i = 0; i <= 5; i++) {
      const x = lerp11(xa, xb, i / 5);
      up.push([x, yt(x) + th(x) * f0]);
      dn.push([x, yb(x) - 1]);
    }
    return [...up, ...dn.reverse()];
  };
  for (const [xa, xb, j] of [
    [560, 330, 0],
    [200, 30, 1],
    [-90, -250, 2],
  ]) {
    marks.push(
      M.hatch(band(xa, xb, 0.66), {
        angle: -58,
        gap: 7.5,
        len: 16,
        p: 0.5,
        key: `${pre}.sh${j}`,
        seed: 30 + j,
      }).map((m) => ({ ...m, pts: m.pts.map(dp) })),
    );
  }
  const twig = (key2, x, y, ang, len, bend, m = 6, thick = 0) => {
    const base = dp([x, y]);
    const sp = spine(base, ang, len, m, (s) => (bend / len) * (0.4 + 1.2 * (s / len)), null);
    marks.push(M.line(sp.pts, { key: key2, w: 3.6, p: 0.74 }));
    if (thick) {
      const e = [0, 0.14, 0.3, 0.46].map((f, i) => {
        const q = at2(sp, f * len);
        return [
          q.x + Math.sin(q.a) * thick * (1 - f / 0.52) * 1,
          q.y - Math.cos(q.a) * thick * (1 - f / 0.52),
        ];
      });
      marks.push(M.line(e, { key: `${key2}.e`, w: 3, p: 0.6 }));
    }
    return sp;
  };
  const tA = twig(`${pre}.twig.a`, -100, yt(-100) + 1, -2.15, 140, -0.6, 6, 5.5);
  const fA = at2(tA, 0.55 * tA.L);
  const tA2 = twig(`${pre}.twig.a2`, fA.x, fA.y, fA.a + 0.75, 70, 0.4, 4);
  const fA2 = at2(tA, 0.8 * tA.L);
  const tA3 = twig(`${pre}.twig.a3`, fA2.x, fA2.y, fA2.a - 0.8, 50, -0.3, 4);
  const tB = twig(`${pre}.twig.b`, 140, yt(140) + 1, -1.3, 105, 0.75, 5, 5);
  const tC = twig(`${pre}.twig.c`, 70, yb(70) - 3, 1.25, 84, -0.7, 5);
  const tipA = at2(tA, tA.L),
    tipA2 = at2(tA2, tA2.L),
    tipA3 = at2(tA3, tA3.L),
    tipB = at2(tB, tB.L),
    tipC = at2(tC, tC.L);
  {
    const sx = -168,
      b = dp([sx, yb(sx) - 2]),
      a = 2.15,
      ca = Math.cos(a),
      sa = Math.sin(a),
      na = [-sa, ca];
    marks.push(
      M.line(
        [
          [b[0] + na[0] * 4.5, b[1] + na[1] * 4.5],
          [b[0] + na[0] * 3.6 + ca * 17, b[1] + na[1] * 3.6 + sa * 17],
          [b[0] + na[0] * 3 + ca * 36, b[1] + na[1] * 3 + sa * 36],
        ],
        { key: `${pre}.stub`, w: 3.4, p: 0.78 },
      ),
    );
    marks.push(
      M.line(
        [
          [b[0] - na[0] * 4.5, b[1] - na[1] * 4.5],
          [b[0] - na[0] * 3.8 + ca * 13, b[1] - na[1] * 3.8 + sa * 13],
          [b[0] - na[0] * 3 + ca * 24, b[1] - na[1] * 3 + sa * 24],
          [b[0] + na[0] * 3 + ca * 36 + 3, b[1] + na[1] * 3 + sa * 36 - 2],
        ],
        { key: `${pre}.stub.b`, w: 3, p: 0.66 },
      ),
    );
  }
  const nestC = [0, -30];
  const CL = [
    { c: [tipA.x - 3, tipA.y - 9], rx: 58, ry: 42, leaves: 4 },
    { c: [tipA2.x + 3, tipA2.y - 7], rx: 40, ry: 30, leaves: 3 },
    { c: [tipA3.x - 4, tipA3.y - 5], rx: 34, ry: 26, leaves: 2 },
    { c: [tipB.x + 4, tipB.y - 9], rx: 60, ry: 44, leaves: 4 },
    { c: [tipC.x, tipC.y + 9], rx: 42, ry: 32, leaves: 3 },
    { c: [XT - 3, yt(XT) + 1], rx: 40, ry: 28, leaves: 3 },
  ];
  CL.forEach((c, i) => {
    const p = clamp6(
      season + (0.5 - i / (CL.length - 1)) * 0.3 * 1.6 * Math.sin((Math.PI * season) / 3),
      0,
      3,
    );
    const vx = c.c[0] - nestC[0],
      vy = c.c[1] - nestC[1],
      vd = Math.hypot(vx, vy) || 1;
    const sh = 46 * pe * (0.55 + 0.45 * Math.exp(-Math.pow(vd / 240, 2)));
    const cc = [c.c[0] + (vx / vd) * sh, c.c[1] + (vy / vd) * sh * 0.8];
    wax2.push(
      clump({
        cx: cc[0],
        cy: cc[1],
        rx: c.rx,
        ry: c.ry,
        size: 1,
        p,
        key: `${pre}.c${i}`,
        seed: hash3(P.seed ?? 0, 1200 + i),
        tang: i % 2 === 1,
      }),
    );
    const st = seasonState(p);
    for (let k = 0; k < c.leaves; k++) {
      const a = r.range(0, TAU10),
        rr = r.range(0.75, 1.05);
      marks.push(
        leafLoop(
          cc[0] + Math.cos(a) * c.rx * rr,
          cc[1] + Math.sin(a) * c.ry * rr,
          a + r.range(-0.5, 0.5),
          r.range(24, 32),
          `${pre}.leaf.${i}.${k}`,
          { reveal: revOk(st.or), alpha: st.oa },
        ),
      );
    }
  });
  [
    [556, 412, 0.72, 24],
    [384, 248, 0.2, 18],
    [196, 96, 0.8, 15],
    [-14, -140, 0.3, 12],
    [-172, -292, 0.78, 10],
  ].forEach(([xa, xb, f, w], j) => {
    const pts = Array.from({ length: 5 }, (_, i) => {
      const x = lerp11(xa, xb, i / 4);
      return dp([x, yt(x) + th(x) * (f + 0.05 * M.noise1(x / 40, 5 + j)) + 1.5 * (j % 2 ? -1 : 1)]);
    });
    wax2.push(
      M.line(pts, { tool: 'wax', color: 'umber', w, p: 0.52 + 0.05 * (j % 3), key: `${pre}.u${j}` }),
    );
  });
  return place6([wax2, marks], P);
}
function nest(pose = {}) {
  const P = pose,
    pre = P.key ?? 'nest';
  const r = M.rng(hash3(P.seed ?? 0, 1300));
  const marks = [],
    wax2 = [];
  const cy = -18,
    RX2 = 66,
    RY2 = 27;
  const yFront = (x) => cy + RY2 * Math.sqrt(Math.max(0, 1 - Math.pow(x / RX2, 2)));
  marks.push(
    M.line(
      [
        [-190, 74],
        [-120, 64],
        [-56, 52],
        [4, 44],
      ],
      { key: `${pre}.fork.a`, w: 4.4, p: 0.86 },
    ),
  );
  marks.push(
    M.line(
      [
        [-190, 100],
        [-116, 88],
        [-44, 72],
        [10, 62],
      ],
      { key: `${pre}.fork.a2`, w: 3.4, p: 0.7 },
    ),
  );
  marks.push(
    M.line(
      [
        [-2, 42],
        [56, 50],
        [112, 34],
        [160, -2],
      ],
      { key: `${pre}.fork.b`, w: 3.8, p: 0.82 },
    ),
  );
  marks.push(
    M.line(
      [
        [10, 62],
        [66, 66],
        [124, 52],
        [168, 20],
      ],
      { key: `${pre}.fork.b2`, w: 3, p: 0.6 },
    ),
  );
  marks.push(
    M.line(
      [
        [-112, 62],
        [-134, 30],
        [-160, 8],
      ],
      { key: `${pre}.fork.t`, w: 3, p: 0.6 },
    ),
  );
  const rimPts = (a0, a1, n = 5) =>
    Array.from({ length: n }, (_, i) => {
      const a = lerp11(a0, a1, i / (n - 1));
      return [RX2 * Math.cos(a), cy - RY2 * Math.sin(a) * 0.98];
    });
  marks.push(M.line(rimPts(Math.PI * 0.99, Math.PI * 0.64), { key: `${pre}.rim.0`, w: 2.8, p: 0.6 }));
  marks.push(M.line(rimPts(Math.PI * 0.34, Math.PI * 0.01), { key: `${pre}.rim.1`, w: 2.8, p: 0.6 }));
  let viaEgg = null;
  if (P.nestEggMarks) {
    marks.push(M.merge(P.nestEggMarks));
  } else if (
    P.egg !== false &&
    eggMod &&
    typeof eggMod.nestEgg === 'function' &&
    typeof eggMod.clipAbove === 'function' &&
    P.builtinEgg !== true
  ) {
    try {
      const es = 0.26;
      const raw = eggMod.nestEgg({
        x: 2,
        y: 26,
        s: es,
        wobble: P.eggWobble ?? 0,
        nest: 0,
        salt: 'nest',
      });
      const rim = Array.from({ length: 13 }, (_, i) => {
        const x = lerp11(-RX2, RX2, i / 12);
        return [x, yFront(x)];
      });
      const clipped = eggMod.clipAbove(raw, [[-400, rim[0][1]], ...rim, [400, rim[12][1]]]);
      const ok =
        clipped.length > 3 &&
        clipped.every(
          (m) =>
            m &&
            Array.isArray(m.pts) &&
            m.pts.every((q) => Number.isFinite(q[0]) && Number.isFinite(q[1])),
        );
      if (ok)
        viaEgg = clipped.map((m) =>
          m.tool === 'wax' ? { ...m, w: Math.max(8, (m.w ?? 26) * 0.5), z: m.z ?? -9 } : m,
        );
    } catch (e) {
      viaEgg = null;
    }
    if (viaEgg) marks.push(viaEgg);
  }
  if (!P.nestEggMarks && !viaEgg && P.egg !== false) {
    const h = 76,
      a = h * 0.36,
      b = h / 2,
      ex = 2,
      ey = -54,
      wob2 = P.eggWobble ?? 0;
    const cw = Math.cos(wob2),
      sw_ = Math.sin(wob2);
    const place22 = (x, y) => {
      const yy = y - b;
      return [ex + x * cw - yy * sw_, ey + b + x * sw_ + yy * cw];
    };
    const arc3 = [];
    for (let i = 0; i <= 44; i++) {
      const t = Math.PI + (i / 44) * TAU10;
      const p = place22(a * Math.sin(t) * (1 - 0.15 * Math.cos(t)), -b * Math.cos(t) + b);
      if (p[1] < yFront(p[0]) - 1) arc3.push(p);
    }
    marks.push(
      M.line(
        arc3.length > 3
          ? arc3
          : [
              [0, -2],
              [1, -3],
            ],
        { key: `${pre}.egg.o`, w: 3, p: 0.74, reveal: [0, arc3.length > 3 ? 1 : 0] },
      ),
    );
    for (let k = 0; k < 9; k++) {
      const sr = M.rng(hash3(P.seed ?? 0, 1400 + k));
      const t = sr.range(0.25, TAU10 - 0.25),
        rr = sr.range(0.2, 0.72);
      const lx = a * Math.sin(t) * (1 - 0.15 * Math.cos(t)) * rr,
        ly = -b * Math.cos(t) * rr + b;
      const q = place22(lx, ly);
      const dm = M.dot(q[0], q[1], 1.9, { key: `${pre}.spk.${k}`, p: 0.9 });
      marks.push(q[1] < yFront(q[0]) - 6 ? dm : { ...dm, reveal: [0, 0] });
    }
  }
  marks.push(
    M.line(
      Array.from({ length: 7 }, (_, i) => {
        const a = lerp11(0.02, Math.PI - 0.02, i / 6);
        return [RX2 * Math.cos(a), cy + RY2 * Math.sin(a)];
      }).reverse(),
      { key: `${pre}.rim.f`, w: 3.4, p: 0.8 },
    ),
  );
  const NT = 9;
  for (let j = 0; j < NT; j++) {
    const f = (j + r.range(0, 0.9)) / NT;
    const d = lerp11(RY2 + 2, 66, f);
    const rxj = RX2 * (1.06 - 0.5 * Math.pow(f, 1.6)) * r.range(0.92, 1.04);
    const a0 = r.range(0.03, 0.36) * Math.PI,
      a1 = r.range(0.66, 0.98) * Math.PI;
    const tilt = r.range(-0.2, 0.2);
    const pts = Array.from({ length: 5 }, (_, i) => {
      const a = lerp11(a0, a1, i / 4);
      const x = rxj * Math.cos(a),
        y = d * Math.sin(a);
      return [x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)];
    });
    marks.push(
      M.line(j % 2 ? pts : pts.reverse(), {
        key: `${pre}.twig.${j}`,
        w: j % 3 === 0 ? 3 : 2.5,
        p: 0.38 + 0.28 * r(),
        color: j % 4 === 3 ? 'light' : 'blue',
      }),
    );
  }
  for (let j = 0; j < 5; j++) {
    const x0 = lerp11(-0.7, 0.7, (j + r.range(0.1, 0.9)) / 5) * RX2,
      sd = j % 2 ? 1 : -1;
    const y0 = yFront(x0) + 1;
    marks.push(
      M.line(
        [
          [x0, y0],
          [x0 + sd * 15, y0 + 20],
          [x0 + sd * 28 + r.range(-4, 4), y0 + 38 - Math.abs(x0) * 0.25],
        ],
        { key: `${pre}.twig.x${j}`, w: 2.4, p: 0.5, color: j % 2 ? 'blue' : 'light' },
      ),
    );
  }
  marks.push(
    M.line(
      [
        [-56, cy + 4],
        [-84, cy - 14],
        [-116, cy - 30],
      ],
      { key: `${pre}.twig.s0`, w: 2.8, p: 0.6 },
    ),
  );
  marks.push(
    M.line(
      [
        [50, cy + 14],
        [84, cy + 8],
        [118, cy - 8],
      ],
      { key: `${pre}.twig.s1`, w: 2.8, p: 0.6 },
    ),
  );
  marks.push(
    M.line(
      [
        [-34, cy + 46],
        [-70, cy + 60],
        [-100, cy + 58],
      ],
      { key: `${pre}.twig.s2`, w: 2.6, p: 0.5 },
    ),
  );
  [
    [34, 0.14, 0.84, 22, 5],
    [46, 0.2, 0.78, 20, -4],
    [58, 0.3, 0.7, 16, 3],
  ].forEach(([d, u0, u1, w, dx], j) => {
    const rxj = RX2 * (1 - 0.5 * Math.pow((d - RY2) / 40, 1.6));
    const pts = Array.from({ length: 5 }, (_, i) => {
      const a = lerp11(u0, u1, i / 4) * Math.PI;
      return [rxj * Math.cos(a) + dx, cy + d * Math.sin(a)];
    });
    wax2.push(M.line(pts, { tool: 'wax', color: 'umber', w, p: 0.55, key: `${pre}.c${j}` }));
  });
  wax2.push(
    M.line(
      [
        [-46, cy + 14],
        [-6, cy + 26],
        [40, cy + 20],
      ],
      { tool: 'wax', color: 'marigold', w: 14, p: 0.5, key: `${pre}.straw` },
    ),
  );
  return place6([wax2, marks], P);
}
function sky(pose = {}) {
  const P = pose;
  const amount = clamp6(P.amount ?? 1, 0, 1);
  const t = P.t ?? 0;
  const x0 = P.x0 ?? -90,
    x1 = P.x1 ?? 1170,
    y0 = P.y0 ?? -20,
    y1 = P.y1 ?? 600;
  const W = x1 - x0;
  const z = P.z ?? -12;
  const N = 14;
  const r = M.rng(hash3(P.seed ?? 0, 1500));
  const out = [];
  for (let i = 0; i < N; i++) {
    const f = i / (N - 1);
    const y = lerp11(y0, y1, (i + 0.5) / N) + r.range(-14, 14);
    const pick = r();
    const hz = i >= N - 2;
    const color = hz
      ? 'tangerine'
      : f < 0.3
        ? pick < 0.7
          ? 'rose'
          : 'marigold'
        : pick < 0.7
          ? 'marigold'
          : 'rose';
    const len0 = r() < 0.55 ? r.range(0.86, 1.04) : r.range(0.45, 0.8);
    const xa = x0 + r.range(0, 0.26) * W - 20,
      xb = xa + len0 * W;
    const slope = r.range(-30, 24);
    const w = hz ? r.range(32, 40) : r.range(30, 44);
    const pr = hz ? (i === N - 1 ? 0.55 : 0.4) : r.range(0.35, 0.55);
    const nP = 6;
    const ph = r.range(0, TAU10),
      amp = r.range(5, 11);
    const drift = (0.16 + 0.12 * r()) * t * (i % 2 ? 1 : -0.7) * 0.35;
    const bob = 3.2 * Math.sin(t / 68 + i * 1.7);
    const ya = r.range(-6, 6),
      yb = r.range(-6, 6);
    const at5 = (u) => [
      lerp11(xa, xb, u) + drift,
      y + slope * (u - 0.5) + amp * Math.sin(u * TAU10 * 1.3 + ph) + bob,
    ];
    const pts = Array.from({ length: nP }, (_, k) => {
      const q = at5(k / (nP - 1));
      return [q[0], q[1] + (k === 0 ? ya : k === nP - 1 ? yb : 0)];
    });
    const over = r.range(20, 40),
      u0 = r.range(0.25, 0.5),
      dy2 = r.range(5, 12) * (r() < 0.5 ? -1 : 1);
    const pts2 = [0, 0.3, 0.6, 1].map((k) => {
      const q = at5(lerp11(u0, 1, k));
      return [q[0] + (k === 1 ? over : 0), q[1] + dy2 + (k === 1 ? yb * 0.5 : 0)];
    });
    const rank = i / (N - 1);
    const e = ease2.inOut(clamp6((amount - rank * 0.55) / 0.45, 0, 1));
    const rv = [0, e > 2e-3 ? e : 0];
    const e2 = clamp6((e - u0 - 0.12) / (1 - u0 - 0.12), 0, 1),
      rv2 = [0, e2 > 2e-3 ? e2 : 0];
    out.push(M.line(pts, { tool: 'wax', color, w, p: pr, key: `sky.${i}`, reveal: rv, z }));
    out.push(
      M.line(pts2, {
        tool: 'wax',
        color: i >= N - 5 && !hz ? 'tangerine' : color,
        w: w * 0.7,
        p: i >= N - 5 && !hz ? 0.2 : 0.25,
        key: `sky.${i}.b`,
        reveal: rv2,
        z,
      }),
    );
  }
  const dy = P.y ?? 0;
  return dy ? out.map((m) => ({ ...m, pts: m.pts.map(([x, y]) => [x, y + dy]) })) : out;
}
function rain(pose = {}) {
  const P = pose;
  const density = clamp6(P.density ?? 1, 0, 1);
  const t = Math.floor((P.t ?? 0) / 2) * 2;
  const x0 = P.x0 ?? -160,
    y0 = P.y0 ?? -60,
    x1 = P.x1 ?? 1120,
    y1 = P.y1 ?? 1140;
  const slant = P.slant ?? 0.32;
  const N = 320;
  const r = M.rng(hash3(P.seed ?? 0, 1600));
  const out = [];
  const H3 = y1 - y0,
    Wd = x1 - x0;
  for (let i = 0; i < N; i++) {
    const wax2 = i % 6 === 5;
    const len = wax2 ? r.range(90, 150) : r.range(44, 104);
    const speed = r.range(0.8, 1.25) * 17;
    const bx = x0 + r() * Wd,
      by = r() * (H3 + len * 2);
    const gate = r();
    const cyc3 = H3 + len * 2;
    const yy = ((by + t * speed) % cyc3) - len;
    const y = y0 + yy;
    const x = bx + slant * (yy + len) - slant * (H3 * 0.5);
    const inn = rs(-len, 0.1 * H3, yy) * (1 - rs(0.9 * H3, H3 + len * 0.5, yy));
    const dx = slant * len * r.range(0.9, 1.1),
      wob2 = r.range(-4, 4);
    const pts = [
      [x + dx, y + len],
      [x + dx * 0.5 + wob2, y + len * 0.5],
      [x, y],
    ];
    const vis = gate < density && inn > 0.05;
    out.push(
      M.line(
        pts,
        wax2
          ? {
              tool: 'wax',
              color: 'sky',
              w: 12.5,
              p: 0.74,
              key: `rain.${i}`,
              reveal: [0, vis ? 1 : 0],
              alpha: inn * 0.85,
              z: -6,
            }
          : {
              color: 'light',
              w: 2.4,
              p: 0.24,
              boil: 0.5,
              key: `rain.${i}`,
              reveal: [0, vis ? 1 : 0],
              alpha: inn,
            },
      ),
    );
  }
  return out;
}
function act4(len, fn) {
  fn.len = len;
  return fn;
}
var ring = (t, decay, hz) => (t <= 0 ? 0 : Math.exp(-decay * t) * Math.cos(TAU10 * hz * t));
var actions9 = {
  /** a slow wind sway, cycles every 48 frames (held on twos). The tip lags the base by ~2 frames and swings a little wider. */
  sway: act4(48, (k, o = {}) => {
    const amp = o.amp ?? 1,
      ph = o.phase ?? 0;
    const f = (kk) => {
      const q = (Math.floor(kk / 2) * 2) / 48 + ph;
      return 0.62 * Math.sin(TAU10 * q) + 0.18 * Math.sin(TAU10 * 2 * q + 1.3);
    };
    return { sway: amp * f(k), swayTip: amp * 1.2 * f(k - 3) };
  }),
  /** a runner brushes past: shoved away (dir +1 pushes right), springs back with overshoot and settles; tip lags */
  whip: act4(20, (k, o = {}) => {
    const dir = o.dir ?? 1,
      amp = o.amp ?? 1;
    const f = (kk) => {
      const t = kk / 24;
      return t <= 0 ? 0 : sm(t / 0.07) * ring(t, 4.6, 1.6);
    };
    return { sway: dir * amp * 0.95 * f(k), swayTip: dir * amp * 1.45 * f(k - 1.6) };
  }),
  /** a fiddlehead opens (bigFrond.unfurl), the tip flicks once it is open */
  unfurl: act4(40, (k, o = {}) => {
    const e = clamp6(k / 32, 0, 1);
    const u = 1 - Math.pow(1 - e, 2.2);
    const t = Math.max(0, k - 30) / 24;
    return { unfurl: u, sway: 0, swayTip: (o.flick ?? 0.7) * ring(t, 5, 2.2) * (k > 30 ? 1 : 0) };
  }),
  /** grows from nothing with a small overshoot (sprout.growth / tuft grow) */
  grow: act4(48, (k) => {
    const e = clamp6(k / 42, 0, 1);
    const g = ease2.outBack(e, 1.1);
    return {
      growth: g,
      grow: clamp6(g, 0, 1),
      t: k,
      swayTip: 0.5 * ring(Math.max(0, k - 40) / 24, 5, 2) * (k > 40 ? 1 : 0),
    };
  }),
  /** the tree grows 0 -> 1 */
  treeGrow: act4(72, (k) => ({ growth: clamp6(k / 71, 0, 1) })),
  /** green -> gold -> bare -> green in three quick turns of about 14.7 frames */
  seasons: act4(44, (k) => {
    const q = clamp6(k / 44, 0, 0.9999) * 3,
      i = Math.floor(q);
    return { season: i + rs(0.1, 0.92, q - i) };
  }),
  /** rain falls: pass k as the clock */
  rainfall: act4(24, (k) => ({ t: k })),
};

// still-here/creatures/pterosaur.js
init_engine();

// still-here/creatures/sauropod.js
init_engine();
var TAU11 = Math.PI * 2;
var clamp7 = (x, a, b) => (x < a ? a : x > b ? b : x);
var lerp12 = (a, b, t) => a + (b - a) * t;
var sm2 = (t) => {
  t = clamp7(t, 0, 1);
  return t * t * (3 - 2 * t);
};
var mod1 = (x) => x - Math.floor(x);
var kit = {
  clamp: clamp7,
  lerp: lerp12,
  sm: sm2,
  mod1,
  TAU: TAU11,
  rot(p, a, o = [0, 0]) {
    const c = Math.cos(a),
      s = Math.sin(a),
      dx = p[0] - o[0],
      dy = p[1] - o[1];
    return [o[0] + dx * c - dy * s, o[1] + dx * s + dy * c];
  },
  add(a, b) {
    return [a[0] + b[0], a[1] + b[1]];
  },
  mix(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  },
  /** smooth curve through pts, n points evenly spaced along it */
  dense(pts, n) {
    return M.path.smooth(pts, n);
  },
  plen(pts) {
    return M.path.length(pts);
  },
  /** cumulative fraction 0..1 along a polyline, per vertex */
  ufrac(pts) {
    const c = M.path.length(pts) || 1;
    let acc = 0;
    const out = [0];
    for (let i = 1; i < pts.length; i++) {
      acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      out.push(acc / c);
    }
    return out;
  },
  /** left/right unit normals (left = up for a line running left to right) */
  normals(pts) {
    const n = pts.length,
      out = new Array(n);
    for (let i = 0; i < n; i++) {
      const a = pts[Math.max(0, i - 1)],
        b = pts[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0],
        dy = b[1] - a[1];
      const l = Math.hypot(dx, dy) || 1;
      dx /= l;
      dy /= l;
      out[i] = [dy, -dx];
    }
    return out;
  },
  /** a tube around a centre line: edges L (left of travel) and R, half width wf(u) */
  tube(center, wf, o = {}) {
    const u = kit.ufrac(center),
      nr = kit.normals(center);
    const L = [],
      R3 = [],
      n = center.length;
    const rad = new Array(n).fill(1e9),
      turn = new Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) {
      const a = center[i - 1],
        b = center[i],
        c = center[i + 1];
      const h0 = Math.atan2(b[1] - a[1], b[0] - a[0]),
        h1 = Math.atan2(c[1] - b[1], c[0] - b[0]);
      let d = h1 - h0;
      while (d > Math.PI) d -= TAU11;
      while (d < -Math.PI) d += TAU11;
      const ds = (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) / 2;
      if (Math.abs(d) > 1e-4) rad[i] = ds / Math.abs(d);
      turn[i] = d;
    }
    for (let i = 0; i < n; i++) {
      const w = wf(u[i], i),
        r = Math.min(rad[Math.max(0, i - 1)], rad[i], rad[Math.min(n - 1, i + 1)]) * 0.8;
      const tl = Math.min(turn[i], turn[Math.max(0, i - 1)], turn[Math.min(n - 1, i + 1)]) < -1e-4,
        tr = Math.max(turn[i], turn[Math.max(0, i - 1)], turn[Math.min(n - 1, i + 1)]) > 1e-4;
      const wl = tl && !tr ? Math.min(w, r) : w,
        wr = tr && !tl ? Math.min(w, r) : w;
      L.push([center[i][0] + nr[i][0] * wl, center[i][1] + nr[i][1] * wl]);
      R3.push([center[i][0] - nr[i][0] * wr, center[i][1] - nr[i][1] * wr]);
    }
    return { L, R: R3, u, nr, c: center, wf };
  },
  /** point, tangent and normal on a tube at fraction u */
  tubeAt(t, u) {
    const n = t.c.length;
    let i = 1;
    while (i < n - 1 && t.u[i] < u) i++;
    const u0 = t.u[i - 1],
      u1 = t.u[i],
      f = u1 > u0 ? clamp7((u - u0) / (u1 - u0), 0, 1) : 0;
    const p = kit.mix(t.c[i - 1], t.c[i], f);
    let tx = t.c[i][0] - t.c[i - 1][0],
      ty = t.c[i][1] - t.c[i - 1][1];
    const l = Math.hypot(tx, ty) || 1;
    tx /= l;
    ty /= l;
    return { p, t: [tx, ty], n: [ty, -tx], w: t.wf(u, i) };
  },
  /** sub-polyline of pts between fractions a..b of its length (dense enough for aim points) */
  slice(pts, a, b, n = 8) {
    const L = M.path.length(pts),
      out = [];
    for (let i = 0; i < n; i++) {
      const q = M.path.at(pts, L * lerp12(a, b, i / (n - 1)));
      out.push([q[0], q[1]]);
    }
    return out;
  },
  /** first intersection of polyline A (scanned from its start) with polyline B: {i, j, p} or null */
  firstCross(A, B) {
    for (let i = 0; i + 1 < A.length; i++) {
      for (let j = 0; j + 1 < B.length; j++) {
        const [x1, y1] = A[i],
          [x2, y2] = A[i + 1],
          [x3, y3] = B[j],
          [x4, y4] = B[j + 1];
        const d = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
        if (Math.abs(d) < 1e-9) continue;
        const t = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / d,
          u = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / d;
        if (t >= 0 && t <= 1 && u >= 0 && u <= 1)
          return { i, j, p: [x1 + t * (x2 - x1), y1 + t * (y2 - y1)] };
      }
    }
    return null;
  },
  inside(p, poly) {
    let c = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i],
        b = poly[j];
      if (a[1] > p[1] !== b[1] > p[1] && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0])
        c = !c;
    }
    return c;
  },
  /** distance from p to the edges of a closed polygon */
  distToPoly(p, poly) {
    let best = 1e18;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[j],
        b = poly[i],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        l2 = dx * dx + dy * dy;
      const t = l2 > 1e-9 ? clamp7(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2, 0, 1) : 0;
      const d = Math.hypot(p[0] - (a[0] + dx * t), p[1] - (a[1] + dy * t));
      if (d < best) best = d;
    }
    return best;
  },
  /**
   * Trim a limb edge (running from the hip outwards) so that it starts where it LEAVES the torso polygon: a leg that
   * swings forward of the chest starts on the chest outline instead of floating in mid-air.
   */
  entryTrim(edge, poly) {
    if (!poly || edge.length < 2) return edge;
    let i = 0;
    while (i < edge.length && kit.inside(edge[i], poly)) i++;
    if (i === 0) return edge;
    if (i >= edge.length) return edge.slice(-2);
    let a = edge[i - 1],
      b = edge[i];
    for (let k = 0; k < 9; k++) {
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (kit.inside(m, poly)) a = m;
      else b = m;
    }
    return [a, ...edge.slice(i)];
  },
  /** apply the placement of a creature (x, y, s, flip) to points: [[x,y],...] -> world */
  xfPts(pts, o = {}) {
    const s = o.s ?? 1,
      sx = o.flip ? -s : s,
      x = o.x ?? 0,
      y = o.y ?? 0;
    return pts.map((p) => [x + p[0] * sx, y + p[1] * s]);
  },
  /** the parts of a polyline that lie OUTSIDE all the polygons (for hiding far legs behind near legs). Returns polylines. */
  clipOutside(pts, polys, step = 6, pad = 3) {
    const L = M.path.length(pts);
    if (L < 1) return [];
    const n = Math.max(4, Math.round(L / step) + 1),
      s = M.path.resample(pts, n);
    const hid = s.map((p) => polys.some((q) => kit.inside(p, q)));
    const runs = [];
    let cur = [];
    for (let i = 0; i < n; i++) {
      if (!hid[i]) cur.push(s[i]);
      else if (cur.length) {
        runs.push(cur);
        cur = [];
      }
    }
    if (cur.length) runs.push(cur);
    return runs.filter((r) => r.length >= 3 || (r.length === 2 && step * 2 > pad * 3));
  },
  /**
   * HIDDEN-LINE REMOVAL. marks: the drawing of the animal that stands BEHIND (Mark[] or nested); polys: world polygons of what stands in
   * front (silhouette(pose) of a sauropod / stegosaurus / pterosaur; concat several). Returns Mark[] where every stroke is cut where it
   * would be covered: ballpoint lines end at the silhouette, wax strokes stop a little short of it (o.pad, default 0.3 x the crayon width),
   * like a person colouring up to a line. Marks that are not touched are returned unchanged. Split pieces keep the key
   * (`key`, `key~1`, `key~2`, ...). Apply it BEFORE M.reveal / M.morph; draw the front animal after the hidden one.
   */
  hideBehind(marks, polys, o = {}) {
    const list = M.merge(marks);
    if (!polys || !polys.length) return list;
    const bb = polys.map((q) => {
      let x0 = 1e9,
        y0 = 1e9,
        x1 = -1e9,
        y1 = -1e9;
      for (const p of q) {
        if (p[0] < x0) x0 = p[0];
        if (p[0] > x1) x1 = p[0];
        if (p[1] < y0) y0 = p[1];
        if (p[1] > y1) y1 = p[1];
      }
      return [x0, y0, x1, y1];
    });
    const out = [];
    for (const m of list) {
      const pts = m.pts;
      if (!pts || pts.length < 2) {
        out.push(m);
        continue;
      }
      const wax2 = m.tool === 'wax';
      const pad = o.pad ?? (wax2 ? Math.max(3, (m.w ?? 26) * 0.3) : 0);
      let x0 = 1e9,
        y0 = 1e9,
        x1 = -1e9,
        y1 = -1e9;
      for (const p of pts) {
        if (p[0] < x0) x0 = p[0];
        if (p[0] > x1) x1 = p[0];
        if (p[1] < y0) y0 = p[1];
        if (p[1] > y1) y1 = p[1];
      }
      const cand = polys.filter(
        (q, i) =>
          x1 >= bb[i][0] - pad && x0 <= bb[i][2] + pad && y1 >= bb[i][1] - pad && y0 <= bb[i][3] + pad,
      );
      if (!cand.length) {
        out.push(m);
        continue;
      }
      const hidden = (p) => {
        for (const q of cand) {
          if (kit.inside(p, q)) return true;
          if (pad > 0 && kit.distToPoly(p, q) < pad) return true;
        }
        return false;
      };
      const len = M.path.length(pts);
      const dense = M.path.smooth(pts, Math.max(6, Math.round(len / (wax2 ? 6 : 3.5)) + 1));
      const hid = dense.map(hidden);
      if (!hid.some(Boolean)) {
        out.push(m);
        continue;
      }
      const edge = (vis, hid_) => {
        let a = vis,
          b = hid_;
        for (let k = 0; k < 6; k++) {
          const mm = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
          if (hidden(mm)) b = mm;
          else a = mm;
        }
        return a;
      };
      const runs = [];
      let cur = [];
      for (let i = 0; i < dense.length; i++) {
        if (!hid[i]) {
          if (!cur.length && i > 0) cur.push(edge(dense[i], dense[i - 1]));
          cur.push(dense[i]);
        } else if (cur.length) {
          cur.push(edge(dense[i - 1], dense[i]));
          runs.push(cur);
          cur = [];
        }
      }
      if (cur.length) runs.push(cur);
      let j = 0;
      for (const run of runs) {
        if (run.length < 2 || M.path.length(run) < (wax2 ? 8 : 4)) continue;
        out.push({
          ...m,
          pts: run,
          closed: false,
          key: m.key ? (j ? `${m.key}~${j}` : m.key) : void 0,
        });
        j++;
      }
    }
    return out;
  },
  /**
   * Cross-contour hatching along a tube, laid like a hand: bundles of strokes, uneven pitch, slanted, bowed.
   * o: n (number of strokes, FIXED so nothing pops), u0,u1, side (+1 left edge, -1 right edge, 0 both), d0 (start depth as
   * fraction of half width, 0.95 = at the edge), d1 (end depth, 0.35), slant (along-tangent shift as fraction of length),
   * bow, seed, p, w, color, key, minLen.  A stroke that would be shorter than minLen becomes an invisible stub (alpha 0)
   * so the number of marks never changes between frames.
   */
  bandHatch(t, o) {
    const r = M.rng(o.seed ?? 1),
      n = o.n ?? 8,
      u0 = o.u0 ?? 0,
      u1 = o.u1 ?? 1,
      side = o.side ?? 1;
    const pos = [];
    let acc = 0,
      bl = 3 + Math.floor(r() * 3),
      inb = 0;
    for (let j = 0; j < n; j++) {
      acc += 0.78 + 0.5 * r();
      if (++inb >= bl) {
        acc += 0.5 + 0.7 * r();
        inb = 0;
        bl = 3 + Math.floor(r() * 4);
      }
      pos.push(acc);
    }
    const tot = acc + 0.6;
    const out = [];
    for (let j = 0; j < n; j++) {
      const u = lerp12(u0, u1, pos[j] / tot);
      const q = kit.tubeAt(t, u);
      const sd = side === 0 ? (j % 2 ? 1 : -1) : side;
      const d0 = (o.d0 ?? 0.95) + (r() - 0.5) * 0.12,
        d1 = (o.d1 ?? 0.35) + (r() - 0.5) * 0.3;
      const sl = (o.slant ?? 0.35) * (0.7 + 0.6 * r()),
        bow3 = (o.bow ?? 0.12) * (r() < 0.5 ? -1 : 1) * (0.5 + r());
      const a = [q.p[0] + q.n[0] * sd * q.w * d0, q.p[1] + q.n[1] * sd * q.w * d0];
      const b0 = [q.p[0] + q.n[0] * sd * q.w * d1, q.p[1] + q.n[1] * sd * q.w * d1];
      const len = Math.hypot(b0[0] - a[0], b0[1] - a[1]);
      const rd = r(),
        pr = r();
      const seed = M.hash(o.seed ?? 1, j, 77);
      if (len < (o.minLen ?? 5)) {
        out.push(
          M.line([a, [a[0] + 0.8, a[1] + 0.6]], {
            w: o.w ?? 3,
            p: 0.3,
            color: o.color,
            hand: 0.5,
            seed,
            alpha: 0,
          }),
        );
        continue;
      }
      const b = [b0[0] + q.t[0] * sl * len, b0[1] + q.t[1] * sl * len];
      const mid = [(a[0] + b[0]) / 2 + q.t[0] * bow3 * len, (a[1] + b[1]) / 2 + q.t[1] * bow3 * len];
      const pts = rd < 0.1 ? [b, mid, a] : [a, mid, b];
      out.push(
        M.line(pts, {
          w: o.w ?? 3,
          p: clamp7((o.p ?? 0.5) + (pr - 0.5) * 0.2, 0.2, 1),
          color: o.color,
          hand: 0.5,
          boil: o.boil ?? 1,
          seed,
          alpha: o.alpha,
        }),
      );
    }
    return out;
  },
};
var WALK_SPEED2 = 1.9556;
var STRIDE = 60;
var A_STEP = 44;
var DUTY = 0.75;
var NECK_LAG = 4;
var LEGS3 = [
  // id, hip joint, land phase, neutral foot x, near side?, front?, half widths (top, knee, ankle), lift (u), bone lengths
  // (front legs are longer than hind legs: the back slopes up to the shoulder, the Brachiosaurus tell)
  {
    id: 'HN',
    hip: [-112, -282],
    land: 0,
    x0: -102,
    near: true,
    front: false,
    hw: [60, 46, 39],
    lift: 24,
    l: [140, 140],
  },
  {
    id: 'FN',
    hip: [102, -314],
    land: 0.25,
    x0: 122,
    near: true,
    front: true,
    hw: [56, 43, 37],
    lift: 30,
    l: [162, 162],
  },
  {
    id: 'HF',
    hip: [-92, -282],
    land: 0.5,
    x0: -64,
    near: false,
    front: false,
    hw: [56, 44, 37],
    lift: 24,
    l: [140, 140],
  },
  {
    id: 'FF',
    hip: [88, -314],
    land: 0.75,
    x0: 78,
    near: false,
    front: true,
    hw: [52, 41, 35],
    lift: 30,
    l: [162, 162],
  },
];
var PAD = 17;
var BACK = [
  [-180, -306],
  [-166, -340],
  [-126, -360],
  [-62, -362],
  [0, -370],
  [52, -392],
];
var TOPS = [
  [100, -416],
  [150, -403],
  [196, -366],
];
var BELLY = [
  [196, -366],
  [213, -316],
  [213, -262],
  [193, -219],
  [150, -190],
  [85, -172],
  [10, -167],
  [-60, -172],
  [-125, -188],
  [-168, -222],
  [-186, -262],
  [-182, -280],
];
var DEF5 = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  seed: 1,
  key: 'sauro',
  neck: 1,
  lower: 0,
  look: 0,
  sway: 0,
  mouth: 0,
  blink: 0,
  boop: 0,
  breath: 0,
  dip: 0,
  pitch: 0,
  crop: false,
  far: 0,
  detail: 1,
  dx: 0,
  brow: 0,
  leaf: 0,
};
function resolve(pose) {
  const p = { ...DEF5, ...pose };
  if (p.gait === void 0) p.gait = pose.walk === void 0 ? 0 : 1;
  p.walk = pose.walk ?? 0;
  if (p.dipN === void 0) p.dipN = p.dip;
  return p;
}
kit.footState = function footState(L, ph, gait3, liftOv = 0, A = A_STEP, duty = DUTY) {
  const q = mod1(ph - L.land);
  let x,
    lift = 0,
    sw5 = -1,
    pitch = 0;
  if (q < duty) {
    x = L.x0 + A * (1 - (2 * q) / duty);
    if (q < 0.03) pitch = -0.1 * (1 - q / 0.03);
  } else {
    const tau = (q - duty) / (1 - duty);
    x = L.x0 - A + 2 * A * sm2(tau);
    lift = L.lift * Math.pow(Math.sin(Math.PI * Math.pow(tau, 0.85)), 0.8);
    sw5 = tau;
    pitch = 0.42 * (1 - sm2(clamp7(tau * 2.2, 0, 1))) - 0.12 * sm2(clamp7((tau - 0.7) / 0.3, 0, 1));
  }
  x = L.x0 + (x - L.x0) * gait3;
  lift *= gait3;
  pitch *= gait3;
  return {
    x,
    lift: lift + liftOv,
    sw: sw5,
    pitch: pitch + (liftOv > 0 ? 0.2 * Math.min(1, liftOv / 40) : 0),
  };
};
var footState2 = (L, ph, g, lo) => kit.footState(L, ph, g, lo, A_STEP, DUTY);
var bobOf = (ph) => 2.6 * Math.cos(TAU11 * 4 * ph) + 1.4 * Math.cos(TAU11 * 2 * ph);
var HEAD_AX = 0.42;
var HS2 = 1.32;
function neckChain(P, base, solveT) {
  const N = 14,
    Ln = 436 * (0.96 + 0.08 * M.rng(P.seed * 7 + 3)());
  const raise = clamp7(P.neck, 0, 1.15);
  const up = { h0: -1.15, h1: -0.35, S: -0.2 },
    lo = { h0: -0.2, h1: 0.6, S: 0 };
  const h0 = lerp12(lo.h0, up.h0, raise),
    h1 = lerp12(lo.h1, up.h1, raise),
    S = lerp12(lo.S, up.S, raise);
  const make = (par) => {
    const pts = [[base[0], base[1]]];
    let x = base[0],
      y = base[1];
    const hs = [];
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N,
        q = par(u);
      let h =
        q[0] +
        (q[1] - q[0]) * Math.pow(u, 1.55) +
        q[2] * Math.sin(TAU11 * u) +
        P.sway * Math.sin(TAU11 * ((P.swayT ?? 0) - (P.swayLag ?? 0.04) * u)) * (0.3 + 0.7 * u);
      h += lagWave(P, u);
      hs.push(h);
      x += Math.cos(h) * (Ln / N);
      y += Math.sin(h) * (Ln / N);
      pts.push([x, y]);
    }
    return { pts, hs, Ln };
  };
  let out = make(() => [h0, h1, S]);
  if (solveT) {
    const nose2 = (a02, a12, Sx2) => noseOf(make(() => [a02, a12, Sx2]));
    let a0 = -0.55,
      a1 = 1.2,
      Sx = -0.05;
    for (let it = 0; it < 14; it++) {
      const p = nose2(a0, a1, Sx),
        ex = solveT[0] - p[0],
        ey = solveT[1] - p[1];
      if (Math.hypot(ex, ey) < 0.6) break;
      const e = 0.02,
        pa = nose2(a0 + e, a1, Sx),
        pb = nose2(a0, a1 + e, Sx);
      const j00 = (pa[0] - p[0]) / e,
        j10 = (pa[1] - p[1]) / e,
        j01 = (pb[0] - p[0]) / e,
        j11 = (pb[1] - p[1]) / e;
      const det = j00 * j11 - j01 * j10 || 1e-6;
      const da = (ex * j11 - ey * j01) / det,
        db = (-ex * j10 + ey * j00) / det;
      a0 += clamp7(da, -0.4, 0.4);
      a1 += clamp7(db, -0.4, 0.4);
    }
    const tA = clamp7(P.lower, -0.4, 1.25),
      tB = clamp7(P.lowerH ?? P.lower, -0.4, 1.35);
    out = make((u) => {
      const t = lerp12(tA, tB, sm2((u - 0.08) / 0.92));
      return [lerp12(h0, a0, t), lerp12(h1, a1, t), lerp12(S, Sx, clamp7(t, 0, 1))];
    });
  }
  return out;
}
function noseOf(chain) {
  const e = chain.pts[chain.pts.length - 1],
    h = chain.hs[chain.hs.length - 1] + HEAD_AX;
  const c = Math.cos(h),
    sn = Math.sin(h),
    x = 66 * HS2,
    y = 3.5 * HS2;
  return [e[0] + x * c - y * sn, e[1] + x * sn + y * c];
}
function lagWave(P, u) {
  const dl = (NECK_LAG * u * (P.spd ?? 1)) / STRIDE;
  return (bobOf(P.walk - dl) - bobOf(P.walk)) * 8e-3 * P.gait * (0.4 + 1.6 * u);
}
function rig4(P) {
  const ph = P.walk,
    g = P.gait;
  const bob = bobOf(ph) * g + P.dip;
  const rgt = {};
  rgt.bob = bob;
  const pv = P.pitch,
    cs = Math.cos(pv),
    sn = Math.sin(pv);
  const B = (p) => {
    const dx = p[0],
      dy = p[1] + 250;
    return [dx * cs - dy * sn, dx * sn + dy * cs - 250 + bob];
  };
  rgt.B = B;
  rgt.legs = LEGS3.map((L) => {
    const lo = P.lift ? P.lift[L.id] || 0 : 0;
    const f = footState2(L, ph, g, lo);
    const hip = B(L.hip);
    const foot = [f.x, -f.lift];
    const ankle = [foot[0], foot[1] - PAD];
    const knee = M.iso.ik2(hip, ankle, L.l[0], L.l[1], 1);
    return { L, f, hip, knee, ankle, foot };
  });
  return rgt;
}
kit.legShape = function legShape3(lg, bellyY2, PAD3, sc = 1, torso = null) {
  const { L, hip, knee, ankle, f } = lg;
  const c = M.path.smooth([hip, knee, ankle], 14);
  const t = kit.tube(c, (u) =>
    u < 0.5 ? lerp12(L.hw[0], L.hw[1], u / 0.5) : lerp12(L.hw[1], L.hw[2], (u - 0.5) / 0.5),
  );
  const cutTop = torso
    ? (edge) => kit.entryTrim(edge, torso)
    : (edge) => {
        const i = edge.findIndex((p) => p[1] >= bellyY2(p[0]) - 4);
        return i <= 0 ? edge : edge.slice(Math.max(0, i - 1));
      };
  const front = cutTop(t.L),
    back = cutTop(t.R);
  const a = ankle,
    hw = L.hw[2];
  const tr = (x, y) => kit.rot([a[0] + x, a[1] + y], f.pitch, [a[0], a[1] + PAD3]);
  const pad = [
    tr(hw + 1, 0),
    tr(hw + 9 * sc, 6 * sc),
    tr(hw + 17 * sc, 12 * sc),
    tr(hw + 17 * sc, PAD3 + 1),
    tr(hw + 6 * sc, PAD3 + 2),
    tr(-hw + 6 * sc, PAD3 + 2),
    tr(-hw - 4 * sc, PAD3 - 3 * sc),
    tr(-hw - 2 * sc, 5 * sc),
  ];
  const stroke3 = [...front, ...pad, ...back.slice().reverse()];
  const poly = [...t.L, ...pad, ...t.R.slice().reverse()];
  const crease = [
    tr(hw + 6 * sc, 4 * sc),
    tr(hw + 17 * sc, 8 * sc),
    tr(hw + 12 * sc, 11 * sc),
    tr(hw + 19 * sc, 14.5 * sc),
    tr(hw + 13 * sc, 17.5 * sc),
    tr(hw + 15 * sc, 20 * sc),
  ];
  return { stroke: stroke3, front, back, pad, poly, tube: t, c, crease };
};
function neckAndHead(P, base, solveT, yShift) {
  const neck = neckChain(P, base, solveT);
  const hE = neck.hs[neck.hs.length - 1] + HEAD_AX;
  const b = P.boop;
  if (b) {
    const fwd = b > 0 ? 46 * b : 46 * b,
      lift = b < 0 ? -b * 46 : 0;
    const dirA = hE * 0.4,
      dx = Math.cos(dirA),
      dy = Math.sin(dirA);
    neck.pts = neck.pts.map((p, i) => {
      const u = i / (neck.pts.length - 1),
        w = Math.pow(u, 2.6);
      return [p[0] + dx * fwd * w, p[1] + dy * fwd * w - lift * w];
    });
  }
  if (P.dipN !== P.dip)
    neck.pts = neck.pts.map((p, i) => {
      const u = i / (neck.pts.length - 1);
      return [p[0], p[1] + (P.dipN - P.dip) * u * u];
    });
  if (yShift)
    neck.pts = neck.pts.map((p, i) => {
      const u = i / (neck.pts.length - 1);
      return [p[0], p[1] + yShift * u * u];
    });
  const nsm = M.path.smooth(neck.pts, 22);
  const lowA = clamp7((1 - Math.min(1, P.neck)) * 0.8 + Math.max(0, P.lower), 0, 1);
  const nt = kit.tube(
    nsm,
    (u) => 12 + (42 - 12 * lowA) * Math.pow(1 - u, 2.2 + lowA * 0.8) + 5 * (1 - u),
  );
  neck.tube = nt;
  const E13 = nsm[nsm.length - 1];
  const eh = Math.atan2(
    nsm[nsm.length - 1][1] - nsm[nsm.length - 3][1],
    nsm[nsm.length - 1][0] - nsm[nsm.length - 3][0],
  );
  const ha = eh + HEAD_AX + P.look + (b < 0 ? b * 0.42 : b * 0.22);
  const H3 = (x, y) => {
    const c = Math.cos(ha),
      sn = Math.sin(ha);
    x *= HS2;
    y *= HS2;
    return [E13[0] + x * c - y * sn, E13[1] + x * sn + y * c];
  };
  return { neck, nsm, nt, E: E13, ha, H: H3 };
}
function build4(P) {
  const rg = rig4(P),
    B = rg.B;
  const far = P.far,
    det = P.detail;
  const key2 = P.key;
  const s = P.s;
  const wpx = (u) => u / s;
  const inkP = lerp12(1, 0.62, far),
    waxP = lerp12(1, 0.6, far);
  const inkC = far > 0.35 ? 'light' : void 0;
  const marks = [];
  const wax2 = [];
  const wmin2 = (w) => Math.max(8, w);
  const breath = P.breath;
  const hump = (M.rng(P.seed * 5 + 1)() - 0.5) * 8;
  const backL = BACK.map((p, i) => (i === 2 ? [p[0], p[1] - hump] : p));
  const backTail = backL.map(B);
  const bellyPts = BELLY.map((p, i) => {
    const w =
      i === 1
        ? -breath
        : i === 3
          ? breath * 1.5
          : i >= 4 && i <= 6
            ? breath * 2.5
            : i === 7
              ? breath * 2
              : 0;
    return B([p[0], p[1] + w]);
  });
  const torsoTop = [...backTail, ...TOPS.map(B)];
  const torsoPoly = [...torsoTop, ...bellyPts.slice(1)];
  const bellyY2 = (x) => {
    let best = x > bellyPts[1][0] ? bellyPts[1][1] : bellyPts[bellyPts.length - 2][1];
    for (let i = 0; i + 1 < bellyPts.length; i++) {
      const a = bellyPts[i],
        b = bellyPts[i + 1];
      if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0])
        best = a[1] + ((x - a[0]) / (b[0] - a[0])) * (b[1] - a[1]);
    }
    return best;
  };
  const legShapes = rg.legs.map((lg) => kit.legShape(lg, bellyY2, PAD, 1, torsoPoly));
  const nearPolys = [];
  rg.legs.forEach((lg, i) => {
    if (lg.L.near) nearPolys.push(legShapes[i].poly);
  });
  const legMarks4 = (lg, sh) => {
    const id = lg.L.id,
      near = lg.L.near;
    const o = {
      w: near ? 3.3 : 2.7,
      p: (near ? 0.78 : 0.62) * inkP,
      key: `${key2}.leg.${id}`,
      color: near ? inkC : 'light',
    };
    if (near) return [M.line(sh.stroke, o)];
    const runs = kit.clipOutside(sh.stroke, nearPolys, 6);
    return runs.map((run, i) => M.line(run, { ...o, key: `${key2}.leg.${id}.${i}` }));
  };
  const farLegs = [],
    nearLegs = [];
  rg.legs.forEach((lg, i) => {
    (lg.L.near ? nearLegs : farLegs).push(...legMarks4(lg, legShapes[i]));
  });
  let neck = null,
    head = null,
    tail = null;
  const polys = [torsoPoly, ...legShapes.map((sh) => sh.poly)];
  const anch = {};
  if (!P.crop) {
    const base = B([150, -386]);
    let solveT = null,
      gy = null;
    if (P.lower !== 0 || (P.lowerH ?? 0) !== 0) {
      if (P.target) {
        const xw = P.x + P.dx * s * (P.flip ? -1 : 1);
        solveT = [((P.target[0] - xw) / s) * (P.flip ? -1 : 1), (P.target[1] - P.y) / s];
      } else solveT = [450, -28];
      gy = solveT[1] + 1.5;
    }
    let nh = neckAndHead(P, base, solveT);
    if (gy !== null) {
      const over = nh.H(67, 3)[1] - gy;
      if (over > 0) nh = neckAndHead(P, base, solveT, -over);
    }
    neck = nh.neck;
    const { nt, E: E13, ha, H: H3 } = nh;
    const mo = clamp7(P.mouth, 0, 1) * 0.62;
    const hinge = [20, 8];
    const jaw = (x, y) => {
      const q = kit.rot([x, y], mo, hinge);
      return H3(q[0], q[1]);
    };
    const ntLast = nt.L[nt.L.length - 1];
    const headTop = [
      ntLast,
      H3(6, -19),
      H3(17, -29),
      H3(30, -31),
      H3(41, -23),
      H3(51, -14),
      H3(61, -8),
      H3(67, -1),
    ];
    const chin = [jaw(63, 8), jaw(50, 12.5), jaw(32, 14), jaw(14, 12)];
    const hook = H3(26, 7),
      ramp3 = sm2(mo / 0.1);
    const lip = (x, y) => {
      const q = jaw(x, y);
      return [lerp12(hook[0], q[0], ramp3), lerp12(hook[1], q[1], ramp3)];
    };
    const mouth3 = [H3(66, 3), H3(48, 6.5), H3(31, 8.5), hook, lip(31, 9), lip(48, 9.5), lip(63, 7)];
    head = { H: H3, headTop, chin, mouth: mouth3, E: E13, ha, jaw };
    const tb = B([-180, -292]);
    const TN = 12,
      TL = 270;
    const tpts = [[tb[0], tb[1]]];
    let tx = tb[0],
      ty = tb[1];
    for (let i = 0; i < TN; i++) {
      const u = (i + 0.5) / TN;
      const lagF = (6 * u) / STRIDE;
      const wave =
        0.16 * Math.sin(TAU11 * (0.9 * u - (P.walk - lagF) * 2)) * u * P.gait +
        0.06 * Math.sin(TAU11 * (0.8 * u) - P.breath * 0.5 + P.seed) * u;
      const h = Math.PI - 0.62 + 1.25 * Math.pow(u, 1.5) + wave + P.pitch;
      tx += Math.cos(h) * (TL / TN);
      ty += Math.sin(h) * (TL / TN);
      tpts.push([tx, ty]);
    }
    const tsm = M.path.smooth(tpts, 16);
    const tt = kit.tube(tsm, (u) => 2 + 20 * Math.pow(1 - u, 1.4));
    tail = { tube: tt };
    polys.push([...nt.L, ...nt.R.slice().reverse()]);
    polys.push([...headTop, ...chin, nt.R[nt.R.length - 1]]);
    polys.push([...tt.L, ...tt.R.slice().reverse()]);
    anch.nose = H3(68, 1);
    anch.mouth = H3(64, 6);
    anch.eye = H3(31, -13);
    anch.head = H3(30, 0);
    anch.neckBase = base;
    anch.tailTip = tsm[tsm.length - 1];
  } else {
    anch.nose = anch.mouth = anch.eye = anch.head = null;
    anch.neckBase = null;
    anch.tailTip = null;
  }
  anch.back = B([0, -370]);
  anch.hip = B([-112, -300]);
  anch.belly = B([0, -168]);
  rg.legs.forEach((lg) => {
    anch['foot' + lg.L.id] = [lg.foot[0], lg.foot[1]];
  });
  const inkW = 3.2;
  if (!P.crop) {
    const nt = neck.tube;
    const spine2 = [...backTail, ...nt.L.slice(0, -1), ...head.headTop];
    marks.push(M.line(spine2, { key: `${key2}.spine`, w: inkW, p: 0.8 * inkP, color: inkC }));
    marks.push(
      M.line(
        kit.slice(nt.L, 0.12, 0.98, 9).map((p, i) => [p[0] + 2.5, p[1] + 1.2 + (i % 2)]),
        { key: `${key2}.spine2`, w: 2.4, p: 0.3 * inkP, color: inkC },
      ),
    );
    marks.push(
      M.line(
        kit
          .slice(M.path.smooth(backTail, 12), 0.1, 0.92, 6)
          .map((p, i) => [p[0] + 2.2, p[1] + 2.4 + (i % 2) * 0.8]),
        { key: `${key2}.back2`, w: 2.3, p: 0.28 * inkP, color: inkC },
      ),
    );
    marks.push(
      M.line(
        kit
          .slice(M.path.smooth(bellyPts.slice(3, 10), 12), 0.05, 0.9, 6)
          .map((p, i) => [p[0] - 2.4, p[1] - 3 - (i % 2) * 0.7]),
        { key: `${key2}.belly2`, w: 2.3, p: 0.28 * inkP, color: inkC },
      ),
    );
    const Rr = nt.R.slice().reverse(),
      chestLine = bellyPts.slice(0, 6);
    const cx = kit.firstCross(Rr.slice(Math.floor(Rr.length * 0.3)), chestLine);
    let throat;
    if (cx) {
      const off0 = Math.floor(Rr.length * 0.3);
      throat = [
        ...head.chin,
        ...Rr.slice(0, Math.max(3, off0 + cx.i - 1)),
        cx.p,
        ...bellyPts.slice(cx.j + 2),
      ];
    } else throat = [...head.chin, ...Rr, ...bellyPts.slice(1)];
    marks.push(M.line(throat, { key: `${key2}.throat`, w: inkW, p: 0.78 * inkP, color: inkC }));
    const tt = tail.tube;
    marks.push(
      M.line([...tt.L, ...tt.R.slice().reverse().slice(1)], {
        key: `${key2}.tail`,
        w: inkW - 0.3,
        p: 0.72 * inkP,
        color: inkC,
      }),
    );
    marks.push(M.line(head.mouth, { key: `${key2}.mouth`, w: 2.6, p: 0.7 * inkP, color: inkC }));
    const ec = head.H(31, -13);
    const blink = clamp7(P.blink, 0, 1);
    marks.push(
      M.ellipse(ec[0], ec[1], 5.4, 5.4 * (1 - 0.85 * blink), {
        key: `${key2}.eye`,
        w: 2.4,
        p: 0.8 * inkP,
        rot: head.ha,
        color: inkC,
      }),
    );
    const pc = head.H(33, -12);
    marks.push(M.dot(pc[0], pc[1], 2.8 * (1 - 0.8 * blink), { key: `${key2}.pupil`, p: 0.95 }));
    {
      const br = clamp7(P.brow, -1, 1),
        lift = lerp12(-1.5, 5.5, (br + 1) / 2) - 2,
        tilt = br * 0.25;
      const a0 = head.H(24.5, -13 - lift * 0.4 + (br < 0 ? 3.5 * -br : 0)),
        a1 = head.H(31, -19.5 - lift),
        a2 = head.H(38.5, -15.5 - lift * 0.55 - tilt * 6);
      marks.push(M.line([a0, a1, a2], { key: `${key2}.lid`, w: 2.4, p: 0.7 * inkP, color: inkC }));
    }
    const nc1 = head.H(47, -9),
      nc2 = head.H(53, -7.2);
    marks.push(
      M.line([nc1, [(nc1[0] + nc2[0]) / 2, (nc1[1] + nc2[1]) / 2 - 0.8], nc2], {
        key: `${key2}.nostril`,
        w: 2.6,
        p: 0.85 * inkP,
        color: inkC,
      }),
    );
    if (P.leaf > 0.02) {
      const l = clamp7(P.leaf, 0, 1),
        a = head.jaw(60, 9);
      const tip = [a[0] + 10 * l, a[1] + 21 * l],
        side = [a[0] + 15 * l, a[1] + 8 * l];
      marks.push(
        M.line([a, [a[0] + 8 * l, a[1] + 10 * l], tip, [a[0] + 3 * l, a[1] + 15 * l], a], {
          key: `${key2}.leaf`,
          w: 2.4,
          p: 0.7 * inkP,
          color: inkC,
        }),
      );
      marks.push(
        M.line([a, side, [tip[0] + 5 * l, tip[1] - 4 * l]], {
          key: `${key2}.leaf2`,
          w: 2.2,
          p: 0.55 * inkP,
          color: inkC,
        }),
      );
      wax2.push(
        M.line(
          [
            [a[0] + 3, a[1] + 6],
            [tip[0] + 3, tip[1] - 3],
          ],
          { tool: 'wax', color: 'leaf', w: wmin2(9 + 4 * l), p: 0.62 * waxP, key: `${key2}.leafw` },
        ),
      );
    }
  } else {
    marks.push(M.line(torsoTop, { key: `${key2}.back`, w: inkW, p: 0.8 * inkP, color: inkC }));
    marks.push(M.line(bellyPts, { key: `${key2}.throat`, w: inkW, p: 0.78 * inkP, color: inkC }));
  }
  marks.push(...nearLegs, ...farLegs);
  rg.legs.forEach((lg, i) => {
    if (lg.L.near)
      marks.push(
        M.line(legShapes[i].crease, {
          key: `${key2}.toe.${lg.L.id}`,
          w: 2.3,
          p: 0.6 * inkP,
          color: inkC,
        }),
      );
  });
  const dsc = clamp7(P.s, 0.4, 1.4);
  const hatchN = (n) => (det <= 0 ? 0 : Math.max(1, Math.round(n * det * dsc)));
  const hk = `${key2}.h`;
  const hopt = { w: 3, p: 0.5 * inkP, color: inkC };
  const hatch2 = [];
  const bellyPoly = [
    [212, -290],
    [205, -246],
    [186, -216],
    [148, -194],
    [85, -177],
    [10, -172],
    [-60, -176],
    [-125, -192],
    [-165, -224],
    [-178, -252],
    [-135, -226],
    [-60, -212],
    [10, -205],
    [85, -210],
    [150, -226],
    [196, -258],
  ];
  const bellyHatch = M.hatch(bellyPoly, {
    angle: -30,
    gap: wpx(9.5 * clamp7(P.s, 0.6, 2.4) ** 0.55),
    len: 55,
    curve: 0.1,
    drift: 9,
    p: 0.52 * inkP,
    seed: P.seed * 3 + 11,
    color: inkC,
    coverage: clamp7(0.35 + det * 0.65, 0, 1),
  });
  bellyHatch.forEach((m) => {
    m.pts = m.pts.map(B);
  });
  hatch2.push(...bellyHatch);
  rg.legs.forEach((lg, i) => {
    const sh = legShapes[i];
    hatch2.push(
      ...kit.bandHatch(sh.tube, {
        ...hopt,
        n: hatchN(lg.L.near ? (P.crop ? 12 : 8) : 0),
        u0: 0.4,
        u1: 0.86,
        side: -1,
        d0: 0.92,
        d1: 0.12,
        slant: 0.55,
        bow: 0.06,
        seed: P.seed * 3 + 20 + i,
        p: (lg.L.near ? 0.5 : 0.35) * inkP,
      }),
    );
  });
  rg.legs.forEach((lg, i) => {
    if (!lg.L.near) return;
    hatch2.push(
      ...kit.bandHatch(legShapes[i].tube, {
        ...hopt,
        n: P.crop ? 4 : 3,
        u0: 0.56,
        u1: 0.72,
        side: 1,
        d0: 0.96,
        d1: 0.42,
        slant: -0.1,
        bow: 0.25,
        minLen: 4,
        seed: P.seed * 3 + 40 + i,
        p: 0.5 * inkP,
      }),
    );
  });
  if (!P.crop) {
    hatch2.push(
      ...kit.bandHatch(neck.tube, {
        ...hopt,
        n: hatchN(11),
        u0: 0.08,
        u1: 0.96,
        side: -1,
        d0: 0.95,
        d1: 0.3,
        slant: 0.3,
        seed: P.seed * 3 + 30,
        p: 0.5 * inkP,
      }),
    );
    hatch2.push(
      ...kit.bandHatch(tail.tube, {
        ...hopt,
        n: hatchN(6),
        u0: 0.05,
        u1: 0.7,
        side: -1,
        d0: 0.9,
        d1: 0.2,
        slant: 0.35,
        seed: P.seed * 3 + 31,
        p: 0.45 * inkP,
      }),
    );
  }
  hatch2.forEach((m, i) => {
    m.key = `${hk}${i}`;
  });
  marks.push(...hatch2);
  const waxW5 = clamp7(32 * Math.pow(clamp7(P.s, 0.3, 2.2), 0.72), 14, 44);
  const wp = { color: 'teal', w: waxW5, p: 0.62 * waxP };
  const wr = M.rng(P.seed * 17 + 5);
  const off = [(wr() - 0.5) * 12, 4 + wr() * 6];
  {
    const topPts = [...backL, ...TOPS];
    const botPts = BELLY.slice(2, 11).sort((a, b) => a[0] - b[0]);
    const topY = (x) => interpY(topPts, x);
    const botY = (x) => interpY(botPts, x);
    const nR = clamp7(Math.round((0.64 * 190 * P.s) / (waxW5 * 0.92)), 2, 6),
      fr = Array.from({ length: nR }, (_, i) => 0.08 + (0.62 * i) / Math.max(1, nR - 1));
    const rowsAll = fr.map((f, ri) => {
      const xL = -168 + 95 * f * f * 1.6 + (wr() - 0.5) * 46,
        xR = 196 - 70 * f * f * 1.4 + (wr() - 0.7) * 58;
      const slope = (wr() - 0.5) * 16,
        n = 7,
        pts = [];
      const bulge = ri === 0 ? 1 : 0;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1),
          x = lerp12(xL, xR, u);
        const y =
          topY(x) +
          f * (botY(x) - topY(x)) +
          Math.sin(i * 1.7 + ri) * 3 +
          slope * (u - 0.5) -
          bulge * 24 * Math.sin(Math.PI * clamp7((u - 0.2) / 0.55, 0, 1));
        pts.push([x, y]);
      }
      return {
        pts: ri % 2 ? pts.slice().reverse() : pts,
        w: waxW5 * (0.8 + 0.42 * wr()),
        p: (0.58 + 0.1 * wr()) * waxP,
      };
    });
    const chain = (rs2) => {
      const pts = [];
      rs2.forEach((r, i) => {
        if (i) {
          const l = pts[pts.length - 1],
            pl = pts[pts.length - 2],
            dir = Math.sign(l[0] - pl[0]) || 1;
          pts.push([l[0] + dir * (7 + 8 * wr()), (l[1] + r.pts[0][1]) / 2]);
        }
        pts.push(...r.pts);
      });
      return pts;
    };
    const place8 = (pts) =>
      pts.map((p) => {
        const q = B(p);
        return [q[0] + off[0], q[1] + off[1]];
      });
    const hooked = (pts) => {
      const n = pts.length,
        nz3 = (a, b) => {
          const dx = b[0] - a[0],
            dy = b[1] - a[1],
            l = Math.hypot(dx, dy) || 1;
          return [dx / l, dy / l];
        };
      const d0 = nz3(pts[0], pts[1]),
        d1 = nz3(pts[n - 2], pts[n - 1]),
        sa = wr() < 0.5 ? 1 : -1,
        sb = wr() < 0.5 ? 1 : -1;
      const s0 = [pts[0][0] - d0[0] * 16 - d0[1] * 10 * sa, pts[0][1] - d0[1] * 16 + d0[0] * 10 * sa];
      const e1 = [
        pts[n - 1][0] + d1[0] * 15 - d1[1] * 8 * sb,
        pts[n - 1][1] + d1[1] * 15 + d1[0] * 8 * sb,
      ];
      return [s0, ...pts, e1];
    };
    const groups =
      nR > 3
        ? [rowsAll.slice(0, 2), rowsAll.slice(2, 4), rowsAll.slice(4)].filter((g) => g.length)
        : [rowsAll.slice(0, 1), rowsAll.slice(1)].filter((g) => g.length);
    let gi = 0;
    groups.forEach((g, gk) => {
      const wAvg = g.reduce((a, r) => a + r.w, 0) / g.length,
        pAvg = g.reduce((a, r) => a + r.p, 0) / g.length;
      const pts = chain(g);
      if (gk === groups.length - 1 && nR >= 4 && pts.length > 8) {
        const cut = pts.length - 5;
        wax2.push(
          M.line(place8(hooked(pts.slice(0, cut + 1))), {
            tool: 'wax',
            color: 'teal',
            w: wmin2(wAvg),
            p: pAvg,
            key: `${key2}.w${gi++}`,
          }),
        );
        wax2.push(
          M.line(place8(hooked(pts.slice(cut - 1).map((p, i) => [p[0], p[1] + 5]))), {
            tool: 'wax',
            color: 'teal',
            w: wmin2(wAvg * 0.9),
            p: pAvg * 0.82,
            key: `${key2}.w${gi++}`,
          }),
        );
      } else
        wax2.push(
          M.line(place8(hooked(pts)), {
            tool: 'wax',
            color: 'teal',
            w: wmin2(wAvg),
            p: pAvg,
            key: `${key2}.w${gi++}`,
          }),
        );
      const e = pts[pts.length - 1],
        e2 = pts[pts.length - 2],
        dir = Math.sign(e[0] - e2[0]) || 1;
      wax2.push(
        M.line(
          place8([
            [e[0] + dir * 8, e[1] - 4],
            [e[0] + dir * 22, e[1] - 7 + wr() * 6],
            [e[0] + dir * 36, e[1] - 10 + wr() * 9],
          ]),
          { tool: 'wax', color: 'teal', w: wmin2(wAvg * 0.55), p: 0.24 * waxP, key: `${key2}.wf${gk}` },
        ),
      );
    });
  }
  if (!P.crop) {
    const nt = neck.tube;
    const nA = kit.slice(nt.c, 0, 0.985, 10).map((p, i) => {
      const q = kit.tubeAt(nt, (i / 9) * 0.985);
      return [p[0] + q.n[0] * q.w * 0.35 + off[0] * 0.4, p[1] + q.n[1] * q.w * 0.35 + off[1] * 0.4];
    });
    wax2.push(
      M.line(nA, { tool: 'wax', ...wp, w: wmin2(waxW5 * 0.8), key: `${key2}.wn`, p: 0.66 * waxP }),
    );
    const nB = kit.slice(nt.c, 0.05, 0.6, 6).map((p) => [p[0] - 5 + off[0] * 0.3, p[1] + 2]);
    wax2.push(
      M.line(nB, { tool: 'wax', ...wp, w: wmin2(waxW5 * 0.68), key: `${key2}.wn2`, p: 0.5 * waxP }),
    );
    const tt = tail.tube;
    const tA = kit.slice(tt.c, 0, 0.6, 6).map((p) => [p[0] + off[0] * 0.3, p[1] - 3]);
    wax2.push(
      M.line(tA, { tool: 'wax', ...wp, w: wmin2(waxW5 * 0.75), key: `${key2}.wt`, p: 0.58 * waxP }),
    );
  }
  marks.push(...wax2);
  return { marks, rg, legShapes, neck, head, tail, polys, anch };
}
function interpY(pts, x) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i],
      b = pts[i + 1];
    if (x >= a[0] && x <= b[0]) return lerp12(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1));
  }
  return pts[pts.length - 1][1];
}
var placeOf = (P) => ({ x: P.x + P.dx * P.s * (P.flip ? -1 : 1), y: P.y, s: P.s, flip: P.flip });
function sauropod(pose = {}) {
  const P = resolve(pose);
  const { marks } = build4(P);
  return M.xf(marks, { ...placeOf(P), salt: `sauro${P.seed}${P.key}` });
}
function silhouette3(pose = {}) {
  const P = resolve(pose),
    { polys } = build4(P),
    pl = placeOf(P);
  return polys.map((q) => kit.xfPts(q, pl));
}
function anchors4(pose = {}) {
  const P = resolve(pose),
    { anch } = build4(P),
    pl = placeOf(P),
    out = {};
  for (const k of Object.keys(anch)) out[k] = anch[k] ? kit.xfPts([anch[k]], pl)[0] : null;
  return out;
}
function sauropodParts(pose = {}) {
  const all = M.merge(sauropod(pose));
  const k = `${pose.key ?? 'sauro'}.spine`;
  return { spine: all.find((m) => m.key === k), rest: all.filter((m) => m.key !== k) };
}
var ez = M.ease;
var lerpN = lerp12;
var actions10 = {
  /** slow 4-beat walk. k=0 is a foot-fall (hind near foot lands); a foot lands every 15 frames (speed 1) */
  walk(k, o = {}) {
    const sp = o.speed ?? 1,
      kk = (o.twos ? 2 * Math.floor(k / 2) : k) * sp;
    const ph = kk / STRIDE + (o.phase ?? 0);
    return {
      walk: ph,
      gait: 1,
      spd: sp,
      dx: WALK_SPEED2 * kk,
      neck: o.neck ?? 1,
      sway: 0.05,
      swayT: ph * 2,
      swayLag: (0.04 * sp) / 1,
      breath: Math.sin(TAU11 * ph * 2),
    };
  },
  idle(k) {
    const t = k / 96;
    const bl = Math.max(0, 1 - Math.abs(k - 58) / 3);
    return {
      walk: 0,
      gait: 0,
      neck: 0.97 + 0.03 * Math.sin(TAU11 * (t - 0.06)),
      sway: 0.035,
      swayT: t,
      breath: Math.sin(TAU11 * t),
      blink: bl,
      mouth: 0,
    };
  },
  /** the neck rises and falls (S3 herd); the head lags the base by 4 frames */
  sway(k, o = {}) {
    const t = k / 96 + (o.phase ?? 0);
    return {
      walk: 0,
      gait: 0,
      neck: 0.92,
      sway: 0.16,
      swayT: t,
      swayLag: 4 / 96,
      breath: Math.sin(TAU11 * t),
      look: 0.06 * Math.sin(TAU11 * (t - 4 / 96)),
    };
  },
  /**
   * The neck's base swoops to pose.target, the head trails 4 frames behind it and overshoots (a whip), two sniffs, a wind-up (the head goes up ~70 u and
   * hangs there 3 frames), then the BOOP: contact at k = 62, rebound with overshoot, and the neck rises. len 96
   */
  sniff(k, o = {}) {
    k = k * (o.speed ?? 1);
    const low = (kk) => {
      if (kk < 8) return -0.16 * ez.outQuad(clamp7(kk / 8, 0, 1));
      if (kk < 30) return lerpN(-0.16, 1, ez.inOutSine((kk - 8) / 22));
      if (kk < 76) return 1;
      return 1 - ez.inOutSine(clamp7((kk - 76) / 20, 0, 1));
    };
    const lowH = (kk) => {
      if (kk < 8) return -0.2 * ez.outQuad(clamp7(kk / 8, 0, 1));
      if (kk < 30) return lerpN(-0.2, 1, ez.outBack((kk - 8) / 22, 1.9));
      if (kk < 76) return 1;
      return 1 - ez.inOutSine(clamp7((kk - 76) / 22, 0, 1));
    };
    const lower = low(k),
      lowerH = lowH(k - 4);
    let boop = 0,
      look = 0,
      mouth3 = 0;
    if (k >= 32 && k < 47) look = 0.11 * Math.sin((k - 32) * 1.05) * Math.min(1, (47 - k) / 8);
    if (k >= 47 && k < 57) boop = -1 * ez.outQuad((k - 47) / 10);
    else if (k >= 57 && k < 61) boop = -1 - 0.03 * (k - 57);
    else if (k >= 61 && k < 62) boop = -0.15;
    else if (k >= 62 && k < 63) boop = 1;
    else if (k >= 63) boop = 1 - ez.outBack(clamp7((k - 62) / 13, 0, 1), 2.4);
    if (k >= 62 && k < 74) mouth3 = 0.3 * Math.sin((Math.PI * (k - 62)) / 12);
    return {
      walk: 0,
      gait: 0,
      neck: 1,
      lower: clamp7(lower, -0.4, 1.1),
      lowerH: clamp7(lowerH, -0.4, 1.3),
      look,
      boop,
      mouth: mouth3,
      breath: Math.sin((TAU11 * k) / 48),
      sway: 0.02,
      swayT: k / 96,
    };
  },
  /** head lifts to look at the sky (S5) */
  turnUp(k) {
    const e = ez.outBack(clamp7(k / 26, 0, 1), 1.3);
    const hold = sm2((k - 20) / 12);
    const bump2 = Math.pow(Math.sin(Math.PI * clamp7(k / 34, 0, 1)), 2);
    return {
      walk: 0,
      gait: 0,
      neck: 1 + 0.12 * bump2,
      look: -0.8 * e,
      lower: -0.16 * e,
      mouth: 0,
      breath: Math.sin((TAU11 * k) / 40),
      sway: 0.02 + 0.03 * hold,
      swayT: k / 48,
    };
  },
  /** head low in front, chewing: 6 chews per 48 f (jaw travel ~15 u at s = 1), the head squashes on every chew, a leaf bit every 3rd chew */
  graze(k) {
    const ph = (k % 8) / 8;
    const ch = Math.pow(Math.abs(Math.sin(Math.PI * ph)), 0.85);
    const kk = k % 24;
    const leaf2 = kk < 5 ? sm2(kk / 5) : kk < 12 ? 1 : kk < 16 ? 1 - sm2((kk - 12) / 4) : 0;
    return {
      walk: 0,
      gait: 0,
      neck: 0.6,
      lower: 1,
      mouth: 0.46 * ch,
      breath: Math.sin((TAU11 * k) / 48),
      sway: 0.02,
      swayT: k / 48,
      look: 0.03 - 0.075 * ch,
      dipN: 3.5 * (1 - ch),
      leaf: leaf2,
    };
  },
  /** foreground giant: near front foot lifts, hangs, SLAMS at k = 16 (contact, on ones), body drops and settles */
  stamp(k, o = {}) {
    k = k * (o.speed ?? 1);
    let lift = 0;
    if (k < 5) lift = 5 * ez.inOut(k / 5);
    else if (k < 12) lift = lerpN(5, 62, ez.out((k - 5) / 7));
    else if (k < 14) lift = 62 + 3 * Math.sin(((k - 12) / 2) * Math.PI);
    else if (k < 16) lift = 62 * (1 - ez.in((k - 14) / 2));
    const dipAt = (kk) => {
      if (kk < 0) return 0;
      if (kk < 16) return -3.5 * ez.inOut(Math.min(1, kk / 9));
      return 12 * (1 - ez.spring((kk - 16) / 24, 12, 0.33));
    };
    const dip = dipAt(k),
      dipN = dipAt(k - 4);
    const pitch = 0.018 * (dip / 12);
    return { walk: 0, gait: 0, neck: 1, lift: { FN: lift }, dip, dipN, pitch, breath: 0, sway: 0 };
  },
};
actions10.walk.len = 60;
actions10.idle.len = 96;
actions10.sway.len = 96;
actions10.sniff.len = 96;
actions10.sniff.boop = 62;
actions10.turnUp.len = 40;
actions10.graze.len = 48;
actions10.stamp.len = 40;
actions10.stamp.hit = 16;
function footfalls2(k, o = {}) {
  const s = o.s ?? 1,
    fl = o.flip ? -1 : 1,
    X = o.x ?? 0,
    Y = o.y ?? 0;
  if ((o.action ?? 'walk') === 'stamp') {
    const hit2 = actions10.stamp.hit / (o.speed ?? 1);
    return Math.abs(k - hit2) < 0.5
      ? [{ x: X + fl * s * (LEGS3[1].x0 + 6), y: Y, leg: 'FN', power: 1 }]
      : [];
  }
  const sp = o.speed ?? 1,
    ph0 = o.phase ?? 0;
  const q23 = (kk) => (o.twos ? 2 * Math.floor(kk / 2) : kk);
  const ph = (q23(k) * sp) / STRIDE + ph0,
    php = (q23(k - 1) * sp) / STRIDE + ph0;
  const out = [];
  for (const L of LEGS3) {
    if (Math.floor(ph - L.land) > Math.floor(php - L.land)) {
      const x = X + fl * s * (WALK_SPEED2 * q23(k) * sp + L.x0 + A_STEP);
      out.push({ x, y: Y, leg: L.id, power: L.front ? 1 : 0.8 });
    }
  }
  return out;
}

// still-here/creatures/pterosaur.js
var TAU12 = Math.PI * 2;
var { clamp: clamp8, lerp: lerp13, sm: sm3, mod1: mod12 } = kit;
var ez2 = M.ease;
var L_WING = 138;
var CAM = { a: 0.36, b: 0.58 };
var DEF6 = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  seed: 1,
  key: 'ptero',
  flap: 0,
  soar: 0,
  flex: 0,
  bank: 0,
  rot: 0,
  dive: 0,
  mouth: 0,
  blink: 0,
  lift: 0,
  far: 0,
  detail: 1,
  dx: 0,
  dy: 0,
};
var PHI_TOP = 0.98;
var PHI_BOT = -1.05;
function elev(c) {
  c = mod12(c);
  if (c < 2 / 3) {
    const u2 = c / (2 / 3);
    const over = -0.1 * Math.exp(-c * 26);
    return lerp13(PHI_BOT, PHI_TOP, 1 - Math.pow(1 - ez2.inOutSine(u2), 1.15)) + over;
  }
  const u = (c - 2 / 3) / (1 / 3);
  return lerp13(PHI_TOP, PHI_BOT, ez2.inOut(Math.pow(u, 0.9)));
}
var bodyRise = (c) => 8 * Math.cos(TAU12 * (c - 0.1));
var wmin = (w) => Math.max(8, w);
var pr3 = (v) => [v[0] - CAM.a * v[2], -(v[1] + CAM.b * v[2])];
var dir3 = (sw5, el, side) => [
  -Math.sin(sw5),
  Math.cos(sw5) * Math.sin(el),
  side * Math.cos(sw5) * Math.cos(el),
];
function build5(P) {
  const key2 = P.key,
    s = P.s,
    r = M.rng(P.seed * 71 + 3);
  const far = P.far,
    det = P.detail;
  const inkP = lerp13(1, 0.62, far),
    waxP = lerp13(1, 0.6, far),
    inkC = far > 0.35 ? 'light' : void 0;
  const lw = lerp13(2.3, 3.2, clamp8((s - 0.4) / 0.6, 0, 1));
  const waxW5 = clamp8(22 * Math.pow(clamp8(s, 0.35, 2), 0.72), 11, 32);
  const c0 = P.flap,
    soar = clamp8(P.soar, 0, 1),
    dive = clamp8(P.dive, 0, 1);
  const marks = [];
  const soarBob =
    2 * Math.sin(TAU12 * (P.flap * 0.5 + P.seed * 0.11)) + 1.5 * Math.sin(TAU12 * (P.flex + 0.2));
  const rise = lerp13(bodyRise(c0), soarBob, soar) + P.lift;
  const B = (p) => [p[0], p[1] - rise];
  const Hd = (p) => [p[0], p[1] - lerp13(bodyRise(c0 - 0.08) * 0.55, 0, soar) - P.lift * 0.6];
  const pitch =
    P.rot +
    lerp13(
      -0.05 * Math.cos(TAU12 * (c0 - 0.12)),
      0.03 + 0.05 * Math.sin(TAU12 * (P.flex - 0.1)),
      soar,
    ) +
    dive * 0.5;
  const flexS = Math.sin(TAU12 * P.flex),
    flexC = Math.sin(TAU12 * (P.flex - 0.22));
  const wing = (side) => {
    const near = side > 0;
    const ph = c0 + (near ? 0 : 0.035);
    const bank = -P.bank * 0.35 * side;
    const soarArm = 0.55 + 0.05 * Math.sin(TAU12 * (P.flap * 0.5 + P.seed * 0.1)) + 0.1 * flexS;
    const soarFin = 0.4 + 0.22 * flexC;
    let elA = lerp13(elev(ph), soarArm, soar) + bank;
    let elF = lerp13(elev(ph - 0.07) * 0.9 - 0.05, soarFin, soar) + bank * 1.2;
    elA = lerp13(elA, -0.3, dive);
    elF = lerp13(elF, -0.55, dive);
    const swA = -0.36 + 0.9 * dive - 0.05 * soar * flexS,
      swF = 0.72 + 0.5 * dive + 0.12 * soar * flexC;
    const lenA = 0.37 * L_WING * (1 - 0.22 * dive) * (near ? 1 : 0.82),
      lenF = 0.8 * L_WING * (1 - 0.32 * dive) * (near ? 1 : 0.82);
    const Sh = [-8, 8, side * 6];
    const Wr = [Sh[0], Sh[1], Sh[2]].map((v, i) => v + lenA * dir3(swA, elA, side)[i]);
    const Tp = [Wr[0], Wr[1], Wr[2]].map((v, i) => v + lenF * dir3(swF, elF, side)[i]);
    const Hp = [-50, -2, side * 14];
    const S2 = B(pr3(Sh)),
      W2 = B(pr3(Wr)),
      T2 = B(pr3(Tp)),
      H22 = B(pr3(Hp));
    const n = 4,
      ed = (f) => {
        const x = lerp13(T2[0], H22[0], f),
          y = lerp13(T2[1], H22[1], f);
        const dx = H22[0] - T2[0],
          dy = H22[1] - T2[1],
          l = Math.hypot(dx, dy) || 1;
        let nx = -dy / l,
          ny = dx / l;
        if ((W2[0] - x) * nx + (W2[1] - y) * ny > 0) {
          nx = -nx;
          ny = -ny;
        }
        const bulge = 0.06 * l * Math.sin(Math.PI * f);
        return [x + nx * bulge, y + ny * bulge];
      };
    const te = [],
      rays = [];
    for (let j = 0; j < n; j++) {
      const a = ed(j / n),
        b = ed((j + 1) / n);
      rays.push(a);
      const md = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const pull2 = (near ? 0.13 : 0.08) + 0.03 * ((j + P.seed) % 3);
      te.push(a, [lerp13(md[0], W2[0], pull2), lerp13(md[1], W2[1], pull2)]);
    }
    te.push(H22);
    return { S: S2, W: W2, T: Tp && T2, te, rays, H: H22, near };
  };
  const nearW = wing(1),
    farW = wing(-1);
  const torso = [
    [36, -2],
    [32, 10],
    [14, 22],
    [-10, 23],
    [-34, 14],
    [-58, 8],
    [-38, -4],
    [-16, -17],
    [8, -21],
    [26, -17],
  ].map(B);
  const headBase = Hd([46, -24]);
  const ha =
    -0.03 +
    0.1 * Math.sin(TAU12 * (c0 - 0.1)) * (1 - soar) +
    0.04 * Math.sin(TAU12 * (P.flex + 0.3)) * soar;
  const HS3 = 0.92;
  const H3 = (x, y) => {
    const c = Math.cos(ha),
      sn = Math.sin(ha);
    x *= HS3;
    y *= HS3;
    return [headBase[0] + x * c - y * sn, headBase[1] + x * sn + y * c];
  };
  const mo = clamp8(P.mouth, 0, 1) * 0.5,
    hinge = [8, 3];
  const jaw = (x, y) => {
    const q = kit.rot([x, y], mo, hinge);
    return H3(q[0], q[1]);
  };
  const crestTip = H3(-64, -34 + 3 * Math.sin(TAU12 * (c0 - 0.2)));
  const headLine = [
    crestTip,
    H3(-38, -29),
    H3(-12, -21),
    H3(10, -12),
    H3(26, -9),
    H3(52, -5),
    H3(76, -2),
    H3(88, 1),
    jaw(87, 5),
    jaw(64, 5),
    jaw(40, 6),
    jaw(20, 8),
    jaw(4, 11),
  ];
  const crestLine = [crestTip, H3(-40, -21), H3(-18, -12), H3(-2, -8)];
  const beakLine = [H3(88, 3), H3(64, 3.6), H3(32, 3.2)];
  if (mo > 0.06) beakLine.splice(2, 1, jaw(32, 3.8), jaw(60, 4.8), jaw(82, 4.8));
  const torsoLine = [
    H3(4, 11),
    Hd([45, -9]),
    torso[0],
    torso[1],
    torso[2],
    torso[3],
    torso[4],
    torso[5],
    torso[6],
    torso[7],
    torso[8],
    torso[9],
    Hd([34, -24]),
    H3(-2, -8),
  ];
  const outline = [...headLine, ...torsoLine, ...crestLine.slice().reverse()];
  const wingLoop = (w) => [w.S, w.W, w.T, ...w.te];
  const farLoop = wingLoop(farW),
    nearLoop = wingLoop(nearW);
  marks.push(
    M.line([farW.T, ...farW.te], { key: `${key2}.wingF`, w: lw * 0.8, p: 0.55 * inkP, color: 'light' }),
  );
  marks.push(
    M.line([farW.S, farW.W, farW.T], {
      key: `${key2}.armF`,
      w: lw * 0.85,
      p: 0.62 * inkP,
      color: 'light',
    }),
  );
  const nearPoly = M.path.smooth([...nearLoop, nearLoop[0]], 40);
  kit.clipOutside(M.path.smooth(torsoLine, 60), [nearPoly], 5).forEach((run, i) =>
    marks.push(
      M.line(run, {
        key: i ? `${key2}.body.${i}` : `${key2}.body`,
        w: lw,
        p: 0.8 * inkP,
        color: inkC,
      }),
    ),
  );
  marks.push(
    M.line([B([-36, 15]), B([-52, 23]), B([-64, 32]), B([-68, 30])], {
      key: `${key2}.leg`,
      w: 2.4,
      p: 0.6 * inkP,
      color: inkC,
    }),
  );
  const ec = H3(17, -3),
    bl = clamp8(P.blink, 0, 1);
  marks.push(
    M.ellipse(ec[0], ec[1], 5.6, 5.6 * (1 - 0.85 * bl), {
      key: `${key2}.eye`,
      w: 2.3,
      p: 0.85 * inkP,
      rot: ha,
      color: inkC,
    }),
  );
  const pc = H3(18.6, -2.2);
  marks.push(
    M.dot(pc[0], pc[1], 2.2, {
      key: `${key2}.pupil`,
      p: 1,
      w: Math.max(4.5, 6.2 * s * (1 - 0.8 * bl)),
    }),
  );
  marks.push(M.line(beakLine, { key: `${key2}.beak`, w: 2.2, p: 0.6 * inkP, color: inkC }));
  marks.push(
    M.line([nearW.T, ...nearW.te], { key: `${key2}.wingN`, w: lw * 1.1, p: 0.85 * inkP, color: inkC }),
  );
  marks.push(
    M.line([nearW.S, nearW.W, nearW.T], {
      key: `${key2}.armN`,
      w: lw * 1.15,
      p: 0.92 * inkP,
      color: inkC,
    }),
  );
  marks.push(
    M.line([nearW.W, lerpPt(nearW.W, nearW.rays[1], 0.5, -2), nearW.rays[1]], {
      key: `${key2}.rib0`,
      w: 2,
      p: 0.5 * inkP,
      color: inkC,
    }),
  );
  marks.push(
    M.line([nearW.W, lerpPt(nearW.W, nearW.rays[2], 0.5, 2), nearW.rays[2]], {
      key: `${key2}.rib1`,
      w: 2,
      p: 0.5 * inkP,
      color: inkC,
    }),
  );
  marks.push(M.line(headLine, { key: `${key2}.head`, w: lw * 1.05, p: 0.85 * inkP, color: inkC }));
  marks.push(M.line(crestLine, { key: `${key2}.crest`, w: lw * 0.95, p: 0.78 * inkP, color: inkC }));
  const wax2 = [];
  const membrane = (w, sc, k0, lightK) => {
    const lead = [w.S, w.W, w.T],
      trail2 = [w.T, ...w.te.filter((_, i) => i % 2 === 0)];
    const depths = det > 0.5 ? [0.2, 0.46, 0.72] : [0.3, 0.62];
    depths.forEach((dp, j) => {
      const pts = [];
      for (let i = 0; i < 5; i++) {
        const f = lerp13(0.3, 0.9 - 0.08 * j, i / 4);
        const le = pathAt(lead, f),
          te = pathAt(trail2, 1 - f * 0.92),
          q = lerpPt(le, te, dp * (1 - 0.25 * f));
        pts.push([q[0] + 3 + r() * 3, q[1] + 3 + r() * 3]);
      }
      wax2.push(
        M.line(j % 2 ? pts.reverse() : pts, {
          tool: 'wax',
          color: 'sky',
          w: wmin(waxW5 * sc * 0.9),
          p: (0.6 - lightK * 0.12) * waxP,
          key: `${key2}.w.${k0}${j}`,
        }),
      );
    });
  };
  membrane(nearW, 1, 'n', 0);
  membrane(farW, 0.85, 'f', 1);
  wax2.push(
    M.line(
      [H3(2, -12), H3(-24, -20), H3(-52, -27)].map((p) => [p[0] + 1.5, p[1] + 4]),
      { tool: 'wax', color: 'tangerine', w: wmin(waxW5 * 0.72), p: 0.7 * waxP, key: `${key2}.w.crest` },
    ),
  );
  wax2.push(
    M.line(
      [B([28, 0]), B([8, 9]), B([-14, 10]), B([-38, 5])].map((p) => [p[0] + 2, p[1] + 3]),
      { tool: 'wax', color: 'marigold', w: wmin(waxW5 * 0.9), p: 0.62 * waxP, key: `${key2}.w.chest` },
    ),
  );
  marks.push(...wax2);
  const hopt = { w: 3, p: 0.5 * inkP, color: inkC };
  const armC = M.path.smooth([nearW.S, nearW.W, nearW.T], 14);
  const at_ = kit.tube(armC, (u) => 22 * Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1 - 0.45 * u) + 3);
  const mid = kit.tubeAt(at_, 0.3);
  const cen = kit.mix(nearW.S, nearW.H, 0.5);
  const sideSign = (cen[0] - mid.p[0]) * mid.n[0] + (cen[1] - mid.p[1]) * mid.n[1] >= 0 ? 1 : -1;
  const nH = det > 0.3 ? Math.max(2, Math.round(6 * clamp8(s, 0.5, 1.3) * det)) : 0;
  const hs = kit.bandHatch(at_, {
    ...hopt,
    n: nH,
    u0: 0.1,
    u1: 0.62,
    side: sideSign,
    d0: 0.15,
    d1: 0.95,
    slant: 0.5,
    bow: 0.1,
    seed: P.seed * 3 + 1,
    minLen: 4,
  });
  hs.forEach((m, i) => {
    m.key = `${key2}.h${i}`;
  });
  marks.push(...hs);
  const polys = [
    M.path.smooth([...nearLoop, nearLoop[0]], 24),
    M.path.smooth([...farLoop, farLoop[0]], 24),
    M.path.smooth([...outline, outline[0]], 40),
  ];
  const anch = {
    beak: H3(88, 1),
    eye: ec,
    head: H3(40, -2),
    crest: crestTip,
    body: B([0, 0]),
    tailStub: B([-58, 8]),
    wingTipN: nearW.T,
    wingTipF: farW.T,
    wristN: nearW.W,
    wristF: farW.W,
  };
  return { marks, pitch, polys, anch };
}
function lerpPt(a, b, t, bulge = 0) {
  const x = lerp13(a[0], b[0], t),
    y = lerp13(a[1], b[1], t);
  return bulge ? [x, y + bulge] : [x, y];
}
function pathAt(pts, f) {
  const q = M.path.at(pts, M.path.length(pts) * clamp8(f, 0, 1));
  return [q[0], q[1]];
}
function place7(P) {
  return { x: P.x + P.dx * P.s * (P.flip ? -1 : 1), y: P.y + P.dy * P.s, s: P.s, flip: P.flip };
}
var rotPts = (pts, a) => {
  const c = Math.cos(a),
    s = Math.sin(a);
  return pts.map((p) => [p[0] * c - p[1] * s, p[0] * s + p[1] * c]);
};
function pterosaur(pose = {}) {
  const P = { ...DEF6, ...pose };
  const { marks, pitch } = build5(P);
  const rotd = M.xf(marks, { rot: pitch });
  return M.xf(rotd, { ...place7(P), salt: `ptero${P.seed}${P.key}` });
}
function silhouette4(pose = {}) {
  const P = { ...DEF6, ...pose },
    { polys, pitch } = build5(P),
    pl = place7(P);
  return polys.map((q) => kit.xfPts(rotPts(q, pitch), pl));
}
function anchors5(pose = {}) {
  const P = { ...DEF6, ...pose },
    { anch, pitch } = build5(P),
    pl = place7(P),
    out = {};
  for (const k of Object.keys(anch)) out[k] = kit.xfPts(rotPts([anch[k]], pitch), pl)[0];
  return out;
}
var actions11 = {
  flap(k, o = {}) {
    const sp = o.speed ?? 1;
    return { flap: (k * sp) / 24 + (o.phase ?? 0), soar: 0, bank: o.bank ?? 0, dx: o.dx0 ?? 0 };
  },
  /**
   * gliding, but alive: the wrists flex, the body pitches, the bank swings the two wings in opposite directions and
   * every 96 frames the bird gives one lazy half-flap (k = 30..54)
   */
  soar(k, o = {}) {
    const t = mod12(k / 96 + (o.phase ?? 0)),
      kk = t * 96;
    const u = clamp8((kk - 30) / 24, 0, 1),
      env = kk >= 30 && kk < 54 ? Math.sin(Math.PI * u) : 0;
    return {
      flap: u * 0.98,
      soar: 1 - 0.6 * env,
      flex: t * 2,
      bank: 0.8 * Math.sin(TAU12 * t) + 0.25 * Math.sin(TAU12 * t * 3),
      rot: 0.06 * Math.sin(TAU12 * (t + 0.25)),
    };
  },
  glide(k, o = {}) {
    const kk = mod12(k / 72) * 72;
    let soar = 0,
      flap;
    if (kk < 48) {
      flap = kk / 24;
      soar = 0;
    } else {
      const u = (kk - 48) / 24;
      flap = 2 + 0;
      soar = ez2.smooth(Math.min(1, u * 3)) * (1 - ez2.smooth(clamp8((u - 0.85) / 0.15, 0, 1)));
    }
    return {
      flap: flap + (o.phase ?? 0),
      soar,
      flex: kk / 72,
      bank: 0.3 * Math.sin(TAU12 * (k / 72)),
      rot: -0.04 * Math.cos(TAU12 * (kk / 24)) * (1 - soar),
    };
  },
  /** panicked take-off: fast flaps, nose up, climbing away. dx/dy are the displacement since k = 0 (add them to your path or ignore them) */
  startle(k, o = {}) {
    const sp = 1.7,
      e = ez2.outQuad(clamp8(k / 30, 0, 1));
    return {
      flap: (k * sp) / 24 + (o.phase ?? 0),
      soar: 0,
      rot: -0.28 - 0.1 * e,
      lift: 4,
      mouth: 0.25 + 0.2 * Math.sin(k * 1.3),
      bank: 0.1,
      dx: 3.2 * k,
      dy: -(1.6 * k + (6 * e * k) / 10),
    };
  },
  dive(k) {
    const u = clamp8(k / 30, 0, 1);
    const d = u < 0.35 ? ez2.outQuad(u / 0.35) : 1 - ez2.inOutSine((u - 0.35) / 0.65);
    return { flap: 0, soar: 0.6, dive: d, rot: 0.6 * d, bank: 0 };
  },
};
actions11.flap.len = 24;
actions11.soar.len = 96;
actions11.glide.len = 72;
actions11.startle.len = 24;
actions11.dive.len = 30;
function pterosaurs(n = 5, seed = 1) {
  const r = M.rng(seed * 1009 + 7),
    out = [];
  for (let i = 0; i < n; i++) {
    const rank = Math.ceil(i / 2),
      side = i === 0 ? 0 : i % 2 ? 1 : -1;
    const jx = (r() - 0.5) * 50,
      jy = (r() - 0.5) * 36;
    const sc = i === 0 ? 1 : side > 0 ? 0.82 - 0.06 * rank : 0.58 - 0.04 * rank;
    out.push({
      seed: seed * 17 + i * 5 + 1,
      x: -rank * (210 + r() * 50) + jx,
      y: side * rank * (105 + r() * 35) - rank * 24 * r() + jy,
      s: Math.max(0.3, sc) * (0.94 + 0.12 * r()),
      phase: r(),
      soar: i > 1 && r() < 0.28 ? 1 : 0,
      bank: (r() - 0.5) * 0.5,
      rot: (r() - 0.5) * 0.12,
      flip: false,
      far: side < 0 ? 0.45 : 0,
    });
  }
  return out;
}
function flock(k, poses2, o = {}) {
  const sc = o.s ?? 1,
    fl = o.flip ? -1 : 1,
    mode = o.mode ?? 'flap';
  return M.merge(
    poses2.map((p, i) => {
      const a =
        mode === 'glide'
          ? actions11.glide(k + p.phase * 72)
          : mode === 'startle'
            ? actions11.startle(k, { phase: p.phase })
            : actions11.flap(k, { phase: p.phase, speed: o.speed });
      const soarMix = mode === 'flap' && p.soar ? actions11.soar(k + p.phase * 96) : null;
      const base = soarMix || a;
      return pterosaur({
        ...a,
        ...(soarMix || {}),
        seed: p.seed,
        x: (o.x ?? 0) + fl * p.x * sc,
        y: (o.y ?? 0) + p.y * sc,
        s: p.s * sc,
        flip: !!o.flip !== !!p.flip,
        bank: (base.bank || 0) + p.bank,
        rot: (base.rot || 0) + p.rot,
        key: `ptero${i}`,
        far: p.far,
        detail: p.s < 0.5 ? 0.4 : 1,
      });
    }),
  );
}

// still-here/creatures/raptor.js
init_engine();

// still-here/creatures/trex.js
init_engine();
var E9 = M.ease;
var PI = Math.PI;
var hash4 = M.hash;
var cl5 = (x, a, b) => (x < a ? a : x > b ? b : x);
var lerp14 = (a, b, t) => a + (b - a) * t;
var vadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
var vsub = (a, b) => [a[0] - b[0], a[1] - b[1]];
var vmul = (a, k) => [a[0] * k, a[1] * k];
var vlen = (a) => Math.hypot(a[0], a[1]);
var vunit = (a) => {
  const l = vlen(a) || 1;
  return [a[0] / l, a[1] / l];
};
var vleft = (d) => [d[1], -d[0]];
var vmix = (a, b, t) => [lerp14(a[0], b[0], t), lerp14(a[1], b[1], t)];
var vrot = (p, a, o = [0, 0]) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    dx = p[0] - o[0],
    dy = p[1] - o[1];
  return [o[0] + dx * c - dy * s, o[1] + dx * s + dy * c];
};
var STRIDE2 = 230;
var SIZE2 = { h: 650, w: 900 };
var DUTY2 = 0.56;
var DEF7 = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  seed: 1,
  phase: 0,
  stride: 0,
  lift: 1,
  stance: 0,
  bob: 0,
  pitch: 0,
  squash: 1,
  neck: [0, 0, 0],
  nx: 0,
  ny: 0,
  head: 0,
  jaw: 0,
  throat: 0,
  chest: 0,
  tail: [0, 0, 0],
  armReach: 0.9,
  armAngle: 0.95,
  fingers: 0,
  fw: 0,
  shrug: 0,
  blink: 0,
  look: [0, 0],
  brow: 0,
  nostril: 0,
  detail: 1,
  fluff: 1,
  wax: 1,
};
var arr3 = (a) => (Array.isArray(a) ? [a[0] || 0, a[1] || 0, a[2] || 0] : [a || 0, a || 0, a || 0]);
function norm4(pose) {
  const P = { ...DEF7, ...pose };
  P.neck = arr3(P.neck);
  P.tail = arr3(P.tail);
  P.look = Array.isArray(P.look) ? P.look : [0, 0];
  return P;
}
function crSample(ctrl, per) {
  const n = ctrl.length,
    D = ctrl[0].length,
    out = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = ctrl[Math.max(0, i - 1)],
      p1 = ctrl[i],
      p2 = ctrl[i + 1],
      p3 = ctrl[Math.min(n - 1, i + 2)];
    for (let j = 0; j < per; j++) {
      const t = j / per,
        t2 = t * t,
        t3 = t2 * t,
        q = new Array(D);
      for (let d = 0; d < D; d++)
        q[d] =
          0.5 *
          (2 * p1[d] +
            (-p0[d] + p2[d]) * t +
            (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 +
            (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3);
      out.push(q);
    }
  }
  out.push(ctrl[n - 1].slice());
  return out;
}
function at3(arr, t) {
  const n = arr.length;
  t = cl5(t, 0, n - 1);
  const i = Math.min(n - 2, Math.floor(t)),
    f = t - i;
  return [lerp14(arr[i][0], arr[i + 1][0], f), lerp14(arr[i][1], arr[i + 1][1], f)];
}
var sub = (arr, i0, i1) => {
  const o = [];
  for (let i = i0; i <= i1; i++) o.push(arr[i]);
  return o;
};
var rev = (a) => a.slice().reverse();
var sharp = (p, d = [1, 0]) => [
  [p[0] - d[0] * 0.8, p[1] - d[1] * 0.8],
  [p[0] + d[0] * 0.8, p[1] + d[1] * 0.8],
];
var TAIL_UP = [88, 78, 62, 45, 28, 14, 4];
var TAIL_DN = [60, 54, 44, 34, 23, 12, 4];
var TAIL_REST = [-0.16, -0.07, 0.05, 0.15, 0.2, 0.16];
var TAIL_SEG = 54;
var R0 = [-78, -344];
var TORSO = [
  [-78, -344, 88, 68],
  [22, -350, 108, 150],
  [126, -372, 74, 142],
];
var NECK_H = [-0.95, -1.25, -1.25, -0.95, -0.6];
var NECK_SEG = 42;
var NECK_UP2 = [64, 52, 46, 42, 39];
var NECK_DN = [104, 76, 58, 51, 46];
var L12 = 162;
var L22 = 168;
var L3 = 84;
var TOE = 62;
var FOOT_R = 19;
var SIL = { head: 1.16, neck: 1.22, tail: 1.3, leg: 1.2 };
var SKULL = [
  [-16, -34],
  [2, -76],
  [44, -98],
  [92, -108],
  [138, -101],
  [184, -86],
  [234, -68],
  [274, -48],
  [298, -26],
  [305, -4],
  [299, 16],
];
var LIP_U = [
  [299, 16],
  [270, 28],
  [230, 34],
  [190, 38],
  [150, 38],
  [110, 40],
  [78, 47],
  [62, 44],
  [56, 36],
];
var LIP_L = [
  [78, 52],
  [122, 55],
  [180, 55],
  [232, 53],
  [272, 50],
  [289, 47],
];
var JAW_B = [
  [296, 58],
  [289, 76],
  [252, 93],
  [198, 105],
  [138, 111],
  [84, 109],
  [40, 92],
];
var HINGE = [64, 54];
var EYE = [110, -62];
var NOSTRIL = [270, -33];
function rig5(P) {
  const seedv = ((P.seed * 2654435761) >>> 0) / 4294967296;
  const droop = (seedv - 0.5) * 0.05;
  const tb = P.tail;
  const tail = [[R0[0], R0[1]]];
  let acc = 0;
  for (let i = 0; i < 6; i++) {
    const bend = tb[0] + (i >= 2 ? tb[1] : 0) + (i >= 4 ? tb[2] : 0);
    const h = PI + TAIL_REST[i] + droop + bend;
    tail.push([tail[i][0] + Math.cos(h) * TAIL_SEG, tail[i][1] + Math.sin(h) * TAIL_SEG]);
    acc += h;
  }
  const C2 = [TORSO[2][0], TORSO[2][1]];
  const nb = P.neck;
  const neck = [C2];
  const nhead = [];
  for (let i = 0; i < 5; i++) {
    const bend = nb[0] + (i >= 2 ? nb[1] : 0) + (i >= 4 ? nb[2] : 0);
    const h = NECK_H[i] + bend * (i < 2 ? 0.8 : 1);
    nhead.push(h);
    neck.push([neck[i][0] + Math.cos(h) * NECK_SEG, neck[i][1] + Math.sin(h) * NECK_SEG]);
  }
  for (let i = 1; i < neck.length; i++) {
    const wgt = Math.pow(i / 5, 1.6);
    neck[i] = [neck[i][0] + P.nx * wgt, neck[i][1] + P.ny * wgt];
  }
  const ctrl = [];
  const kT = P._sil ? SIL.tail : 1,
    kN = P._sil ? SIL.neck : 1;
  for (let i = 6; i >= 0; i--)
    ctrl.push([tail[i][0], tail[i][1], TAIL_UP[i] * (i < 5 ? kT : 1), TAIL_DN[i] * (i < 5 ? kT : 1)]);
  ctrl[6] = [R0[0], R0[1], TORSO[0][2], TORSO[0][3]];
  for (let i = 1; i < TORSO.length; i++) ctrl.push(TORSO[i].slice());
  ctrl[8][3] += 12 * P.chest;
  ctrl[8][2] += 5 * P.chest;
  ctrl[7][3] += 6 * P.chest;
  for (let i = 1; i < neck.length; i++) {
    const swell = P.throat * (i >= 3 ? 20 : 8);
    ctrl.push([
      neck[i][0],
      neck[i][1],
      NECK_UP2[i - 1] * kN - 3 * P.shrug,
      NECK_DN[i - 1] * kN + swell,
    ]);
  }
  const piv = R0;
  for (const c of ctrl) {
    const q = vrot([c[0], c[1]], P.pitch, piv);
    c[0] = q[0];
    c[1] = q[1] + P.bob;
  }
  const PER = 4;
  const S = crSample(ctrl, PER);
  const N = S.length;
  const cen = [],
    top = [],
    bot = [],
    nrm = [];
  for (let i = 0; i < N; i++) {
    const a = S[Math.max(0, i - 1)],
      b = S[Math.min(N - 1, i + 1)];
    const tg = vunit([b[0] - a[0], b[1] - a[1]]);
    const nl = vleft(tg);
    cen.push([S[i][0], S[i][1]]);
    nrm.push(nl);
    top.push([S[i][0] + nl[0] * S[i][2], S[i][1] + nl[1] * S[i][2]]);
    bot.push([S[i][0] - nl[0] * S[i][3], S[i][1] - nl[1] * S[i][3]]);
  }
  const cp = (u) => {
    const q = at3(cen, u * PER);
    return q;
  };
  for (const edge of [top, bot]) {
    for (let pass = 0; pass < 3; pass++) {
      for (let i = 1; i < N - 1; i++) {
        const dx = edge[i][0] - edge[i - 1][0],
          dy = edge[i][1] - edge[i - 1][1];
        const tx = cen[i][0] - cen[i - 1][0],
          ty = cen[i][1] - cen[i - 1][1];
        if (dx * tx + dy * ty < 0.2 * Math.hypot(dx, dy) * Math.hypot(tx, ty)) {
          edge[i] = [edge[i - 1][0] + tx * 0.35, edge[i - 1][1] + ty * 0.35];
        }
      }
    }
  }
  const Eh = [ctrl[13][0], ctrl[13][1]];
  const restEnd = NECK_H[4];
  const dh = nhead[4] - restEnd;
  const thetaH = 0.03 + P.head + 0.55 * dh + P.pitch * 0.55;
  const hs = (1 + (seedv - 0.5) * 0.06) * (P._sil ? SIL.head : 1);
  const H3 = (p) => {
    const q = vrot([p[0] * hs, p[1] * hs], thetaH);
    return [Eh[0] + q[0], Eh[1] + q[1]];
  };
  const jawAng = P.jaw * 0.92;
  const J = (p) => H3(vrot(p, jawAng, HINGE));
  const hipS = at3(cen, 6.5 * PER),
    hipN = nrm[Math.round(6.5 * PER)];
  const Hip = [hipS[0] - hipN[0] * 30, hipS[1] - hipN[1] * 30];
  const legs = ['near', 'far'].map((which) => {
    const far = which === 'far';
    const ph = P.phase + (far ? 0.5 : 0);
    const st = footState3(ph, far ? -38 : 34, P);
    const bx = st.x,
      by = -FOOT_R + 0 - st.h;
    const a = st.a;
    const ankle = [bx - Math.cos(a) * L3, by - Math.sin(a) * L3];
    const hp = far ? [Hip[0] - 20, Hip[1] + 6] : Hip;
    const knee = M.iso.ik2(hp, ankle, L12, L22, 1);
    return { which, hp, knee, ankle, ball: [bx, by], a, planted: st.h === 0 };
  });
  const ai = 8.9 * PER;
  const armRoot0 = vmix(at3(bot, ai), at3(cen, ai), 0.16);
  const shoulder = [armRoot0[0], armRoot0[1] - 8 * P.shrug];
  const AS = P.armScale || 1;
  const AL1 = ARM_L1 * AS,
    AL2 = ARM_L2 * AS;
  const reach = lerp14(ARM_L1 * 0.5, AL1 + AL2 - 1, cl5(P.armReach, 0, 1));
  let aang = P.armAt
    ? Math.atan2(P.armAt[1] - shoulder[1], P.armAt[0] - shoulder[0])
    : P.armAngle + P.pitch;
  const place8 = (a) => {
    const wr = [shoulder[0] + Math.cos(a) * reach, shoulder[1] + Math.sin(a) * reach];
    return { wrist: wr, elbow: M.iso.ik2(shoulder, wr, AL1, AL2, -1) };
  };
  let arm = place8(aang);
  if (P.armGuard > 0) {
    const jp = [...LIP_L.map(J), ...JAW_B.map(J), J([40, 92]), bot[N - 6], bot[N - 3]];
    const gapOf = (a) => {
      const q = place8(a);
      const G2 = armGeom({ P, shoulder, elbow: q.elbow, wrist: q.wrist });
      return Math.min(distPoly(G2.tip1, jp), distPoly(G2.tip2, jp), distPoly(q.wrist, jp));
    };
    if (gapOf(aang) < P.armGuard) {
      let lo = aang,
        hi = aang + 1.3;
      if (gapOf(hi) < P.armGuard) aang = hi;
      else {
        for (let i = 0; i < 9; i++) {
          const mid = (lo + hi) / 2;
          if (gapOf(mid) >= P.armGuard) hi = mid;
          else lo = mid;
        }
        aang = hi;
      }
      arm = place8(aang);
    }
  }
  const wrist = arm.wrist,
    elbow = arm.elbow;
  return {
    P,
    seedv,
    S,
    N,
    PER,
    cen,
    top,
    bot,
    nrm,
    ctrl,
    Eh,
    thetaH,
    hs,
    H: H3,
    J,
    jawAng,
    Hip,
    legs,
    shoulder,
    elbow,
    wrist,
    aang,
    cp,
    tail,
    neck,
  };
}
var ARM_L1 = 50;
var ARM_L2 = 43;
var FING_A = 42;
var FING_B = 37;
function armGeom(R3) {
  const { P, shoulder, elbow, wrist } = R3;
  const AS = P.armScale || 1;
  const d1 = vunit(vsub(elbow, shoulder)),
    d2 = vunit(vsub(wrist, elbow));
  const n1 = vleft(d1),
    n2 = vleft(d2),
    nE = vunit(vadd(n1, n2));
  const fa = Math.atan2(d2[1], d2[0]);
  const sp = 0.5 + 0.27 * P.fingers;
  const f1a = fa + sp * 0.5 + 0.28 * Math.sin(P.fw),
    f2a = fa - sp * 0.9 + 0.28 * Math.sin(P.fw + 1.9);
  const tip1 = vadd(wrist, [Math.cos(f1a) * FING_A * AS, Math.sin(f1a) * FING_A * AS]);
  const tip2 = vadd(wrist, [Math.cos(f2a) * FING_B * AS, Math.sin(f2a) * FING_B * AS]);
  return { d1, d2, n1, n2, nE, fa, f1a, f2a, tip1, tip2 };
}
function armOutline(R3) {
  const { P, shoulder, elbow, wrist } = R3;
  const AS = P.armScale || 1;
  const G2 = armGeom(R3);
  const { n1, n2, nE, f1a, f2a, tip1, tip2 } = G2;
  const wS = 16.5 * AS,
    wE = 14 * AS,
    wW = 13 * AS,
    hw = 8.2 * AS;
  const d1 = [Math.cos(f1a), Math.sin(f1a)],
    d2 = [Math.cos(f2a), Math.sin(f2a)];
  const l1 = FING_A * AS,
    l2 = FING_B * AS;
  const nn1 = vleft(d1),
    nn2 = vleft(d2);
  const mid = vunit(vadd(d1, d2));
  const half = cl5(Math.abs(f1a - f2a) / 2, 0.25, 1.2);
  const crotch = vadd(wrist, vmul(mid, cl5(hw / Math.sin(half), 9 * AS, 21 * AS)));
  const path2 = [
    vsub(shoulder, vmul(n1, wS)),
    vsub(elbow, vmul(nE, wE)),
    vsub(wrist, vmul(n2, wW)),
    ...sharp(tip1, d1),
    crotch,
    ...sharp(tip2, d2),
    vadd(wrist, vmul(n2, wW)),
    vadd(elbow, vmul(nE, wE)),
    vadd(shoulder, vmul(n1, wS)),
  ];
  const pt = (d, n, along, side) => vadd(vadd(wrist, vmul(d, along)), vmul(n, side));
  const claws = [
    [
      pt(d1, nn1, l1 - 17 * AS, 0.8 * AS),
      pt(d1, nn1, l1 - 8 * AS, 1.6 * AS),
      pt(d1, nn1, l1 - 0.5 * AS, 3.6 * AS),
      pt(d1, nn1, l1 + 3.5 * AS, 8.4 * AS),
    ],
    [
      pt(d2, nn2, l2 - 17 * AS, -0.8 * AS),
      pt(d2, nn2, l2 - 8 * AS, -1.6 * AS),
      pt(d2, nn2, l2 - 0.5 * AS, -3.6 * AS),
      pt(d2, nn2, l2 + 3.5 * AS, -8.4 * AS),
    ],
  ];
  const knuckles = [
    [pt(d1, nn1, 0.5 * l1, 5.5 * AS), pt(d1, nn1, 0.55 * l1, -2.5 * AS)],
    [pt(d2, nn2, 0.5 * l2, -5.5 * AS), pt(d2, nn2, 0.55 * l2, 2.5 * AS)],
  ];
  const region = [
    vsub(shoulder, vmul(n1, wS - 4)),
    vsub(elbow, vmul(nE, wE - 3.5)),
    vsub(wrist, vmul(n2, wW - 2.5)),
    crotch,
    vadd(wrist, vmul(n2, wW - 2.5)),
    vadd(elbow, vmul(nE, wE - 3.5)),
    vadd(shoulder, vmul(n1, wS - 4)),
  ];
  const fingerWax = [
    [pt(d1, nn1, 0.12 * l1, 1), pt(d1, nn1, 0.5 * l1, 1.2 * AS), pt(d1, nn1, 0.8 * l1, 1.6 * AS)],
    [pt(d2, nn2, 0.12 * l2, -1), pt(d2, nn2, 0.5 * l2, -1.2 * AS), pt(d2, nn2, 0.8 * l2, -1.6 * AS)],
  ];
  return { path: path2, claws, knuckles, region, fingerWax, n1, n2, nE, crotch };
}
function distPoly(p, poly) {
  let best = 1e9;
  for (let i = 0; i < poly.length - 1; i++) {
    const a = poly[i],
      b = poly[i + 1],
      ab = vsub(b, a),
      l2 = ab[0] * ab[0] + ab[1] * ab[1] || 1;
    const t = cl5(((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / l2, 0, 1);
    best = Math.min(best, vlen(vsub(p, vadd(a, vmul(ab, t)))));
  }
  return best;
}
function armGap(pose) {
  const R3 = rig5(norm4(pose));
  const { bot, N } = R3;
  const G2 = armGeom(R3),
    jp = [...LIP_L.map(R3.J), ...JAW_B.map(R3.J), R3.J([40, 92]), bot[N - 6], bot[N - 3]];
  return Math.min(distPoly(G2.tip1, jp), distPoly(G2.tip2, jp), distPoly(R3.wrist, jp));
}
var ARM_GAP = 60;
function footState3(p, cx, P) {
  p = ((p % 1) + 1) % 1;
  const stride = P.stride;
  const SLs = STRIDE2;
  const half = (SLs * DUTY2) / 2;
  const stand = cx + (cx > 0 ? 1 : -1) * P.stance * 0.5;
  let x, h, a;
  if (p < DUTY2) {
    const q = p / DUTY2;
    x = cx + half - SLs * p;
    h = 0;
    a = 0.5 + 0.55 * E9.smooth((q - 0.72) / 0.28);
    if (q > 0.9) h = 6 * E9.smooth((q - 0.9) / 0.1);
  } else {
    const u = (p - DUTY2) / (1 - DUTY2);
    const ue = E9.inOutSine(u);
    x = cx - half + 2 * half * ue;
    const ph = Math.sin(PI * Math.pow(u, 0.78));
    h = 6 * (1 - u) + P.lift * 84 * ph;
    a = lerp14(1.05, 0.5, E9.smooth(u * 1.25)) + 0.25 * ph;
  }
  return { x: lerp14(stand, x, stride), h: h * stride, a: lerp14(0.5, a, stride) };
}
function stroke(pts, key2, o = {}) {
  return M.line(pts, { key: key2, w: 3.5, p: 0.78, ...o });
}
function ln(pts, key2, seed, o = {}) {
  return M.line(pts, { key: key2, seed, w: 2.6, p: 0.55, hand: 0.5, ...o });
}
function edgeHatch(edge, inner, i0, i1, o) {
  const r = M.rng(o.seed),
    out = [];
  const spacing = o.spacing || 15;
  const keep = o.keep ?? 1;
  const G2 = o.gap || 11;
  let t = i0 + r() * 0.3,
    inB = 0,
    bl = 3 + Math.floor(r() * 3),
    k = 0;
  const bow3 = o.bow ?? (r() < 0.5 ? -1 : 1);
  let cSlant = (o.slant ?? 0.6) + (r() - 0.5) * 0.5,
    cLen = 0.6 + 0.8 * r();
  const tick = (tt, slant, lenK, kk) => {
    const e = at3(edge, tt),
      c = at3(inner, tt);
    const dv = vsub(c, e),
      dl = vlen(dv) || 1,
      du = vmul(dv, 1 / dl);
    const tg = vunit(vsub(at3(edge, tt + 0.5), at3(edge, tt - 0.5)));
    const phase = (tt - i0) / Math.max(1e-6, i1 - i0);
    const envl = o.env ? o.env(phase) : 0.55 + 0.45 * Math.sin(PI * phase);
    const start = vadd(e, vmul(du, 3 + r() * 5));
    const dirv = vunit(vadd(du, vmul(tg, slant)));
    const L = lerp14(o.l0, o.l1, r()) * envl * lenK;
    if (L <= 6) return;
    const end = vadd(start, vmul(dirv, L));
    const mid = vadd(vmix(start, end, 0.5), vmul(vleft(dirv), bow3 * L * 0.13));
    out.push(
      ln([start, mid, end], o.key ? `${o.key}.${kk}` : void 0, hash4(o.seed, kk, 17), {
        p: lerp14(0.45, 0.7, r()),
        w: o.w || 2.6,
      }),
    );
  };
  while (t < i1) {
    if (r() <= keep) tick(t, cSlant + (r() - 0.5) * 0.16, cLen * (0.85 + 0.3 * r()), k);
    else {
      r();
      r();
      r();
    }
    k++;
    let step = G2 * (0.7 + 0.4 * r());
    if (++inB >= bl) {
      step += G2 * (1 + 1 * r());
      inB = 0;
      bl = 3 + Math.floor(r() * 3);
      cSlant = (o.slant ?? 0.6) + (r() - 0.5) * 0.5;
      cLen = 0.6 + 0.8 * r();
      if (r() < 0.3 && r() <= keep) {
        tick(t + (step * 0.5) / spacing, (r() - 0.5) * 1.6, 1.4 + 0.3 * r(), k + 500);
      }
    }
    t += step / spacing;
  }
  return out;
}
function zigEdge(edge, inner, i0, i1, v0, v1, o) {
  const r = M.rng(o.seed),
    out = [];
  const spacing = o.spacing || 15;
  const off = o.off || [(r() - 0.5) * 12, (r() - 0.5) * 12];
  const stepIdx = (o.step || 16) / spacing;
  const ns = hash4(o.seed, 7);
  const lift = o.lift || [6, 10];
  const nextLim = () => lift[0] + Math.floor(r() * (lift[1] - lift[0] + 1));
  let t = i0,
    up = r() < 0.5,
    pts = [],
    nz3 = 0,
    lim = nextLim(),
    n = 0;
  const crisp = (q) => {
    if (q.length < 3) return q;
    const o2 = [q[0]];
    for (let i = 1; i < q.length - 1; i++) {
      const a = vunit(vsub(q[i], q[i - 1])),
        b = vunit(vsub(q[i + 1], q[i]));
      o2.push(vsub(q[i], vmul(a, 3)), q[i], vadd(q[i], vmul(b, 3)));
    }
    o2.push(q[q.length - 1]);
    return o2;
  };
  const flush = () => {
    if (pts.length >= 2)
      out.push(
        M.line(crisp(pts), {
          tool: 'wax',
          color: o.color,
          w: (o.w || 26) * (0.9 + 0.2 * r()),
          p: (o.p ?? 0.55) + (r() - 0.5) * 0.12,
          seed: hash4(o.seed, n),
          key: o.key ? `${o.key}.${n}` : void 0,
          z: o.z ?? -10,
        }),
      );
    n++;
    pts = [];
    nz3 = 0;
    lim = nextLim();
  };
  const bUp = v1 - 0.01,
    bDn = v0 + 0.03,
    mid = (bUp + bDn) / 2,
    half = (bUp - bDn) / 2;
  while (t <= i1 + 0.01) {
    const e = at3(edge, t),
      c = at3(inner, t);
    const A = 1 + 0.4 * M.noise1(t * 0.22, ns),
      Pm = 1 + 0.4 * M.noise1(t * 0.19 + 9.3, ns);
    const v = (up ? mid + half * A : mid - half * A) + (r() - 0.5) * 0.22;
    pts.push([
      lerp14(e[0], c[0], v) + off[0] + (r() - 0.5) * 5,
      lerp14(e[1], c[1], v) + off[1] + (r() - 0.5) * 5,
    ]);
    nz3++;
    t += stepIdx * Pm * (up ? 1.05 : 0.14) * (0.75 + 0.5 * r());
    up = !up;
    if (nz3 >= lim) {
      flush();
      t -= stepIdx * 0.6;
      up = r() < 0.5;
    }
  }
  flush();
  return out;
}
function trex(pose = {}) {
  const P = norm4(pose);
  const R3 = rig5(P);
  const marks = buildMarks(R3, { silhouette: false });
  return M.xf(marks, { x: P.x, y: P.y, s: P.s, flip: P.flip, salt: 'trex' + (P.seed | 0), sy: void 0 });
}
function visibleRuns(path2, poly, step = 7) {
  const P2 = [...poly, poly[0]];
  const inside = (q) => {
    let c = false;
    for (let i = 0, j = P2.length - 1; i < P2.length; j = i++) {
      const a = P2[i],
        b = P2[j];
      if (a[1] > q[1] !== b[1] > q[1] && q[0] < ((b[0] - a[0]) * (q[1] - a[1])) / (b[1] - a[1]) + a[0])
        c = !c;
    }
    return c;
  };
  const dense = [];
  for (let i = 0; i < path2.length - 1; i++) {
    const a = path2[i],
      b = path2[i + 1],
      n = Math.max(1, Math.ceil(vlen(vsub(b, a)) / step));
    for (let j = 0; j < n; j++) dense.push(vmix(a, b, j / n));
  }
  dense.push(path2[path2.length - 1]);
  const runs = [];
  let cur = [];
  for (const q of dense) {
    if (inside(q)) {
      if (cur.length) {
        runs.push(cur);
        cur = [];
      }
    } else cur.push(q);
  }
  if (cur.length) runs.push(cur);
  return runs.filter((rp2) => rp2.length >= 3 && rp2.length * step >= 2 * step);
}
function bellyY(bel, x) {
  const n = bel.length;
  if (x <= bel[0][0]) return bel[0][1];
  if (x >= bel[n - 1][0]) return bel[n - 1][1];
  let lo = 0,
    hi = n - 1;
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1;
    if (bel[m][0] <= x) lo = m;
    else hi = m;
  }
  const f = (x - bel[lo][0]) / (bel[hi][0] - bel[lo][0] || 1);
  return lerp14(bel[lo][1], bel[hi][1], f);
}
function clipEdge(edge, bel) {
  let i0 = -1;
  for (let i = 0; i < edge.length; i++)
    if (edge[i][1] > bellyY(bel, edge[i][0]) + 0.5) {
      i0 = i;
      break;
    }
  if (i0 < 0)
    return { cross: [edge[0][0], bellyY(bel, edge[0][0])], rest: edge.slice(1), inside: true };
  if (i0 === 0) return { cross: [edge[0][0], bellyY(bel, edge[0][0])], rest: edge.slice(1) };
  let a = edge[i0 - 1],
    b = edge[i0];
  for (let k = 0; k < 14; k++) {
    const m = vmix(a, b, 0.5);
    if (m[1] > bellyY(bel, m[0])) b = m;
    else a = m;
  }
  const cross2 = vmix(a, b, 0.5);
  return { cross: cross2, rest: edge.slice(i0) };
}
function legOutline(R3, leg, bel) {
  const { hp, knee, ankle, ball } = leg;
  const d1 = vunit(vsub(knee, hp)),
    d2 = vunit(vsub(ankle, knee)),
    d3 = vunit(vsub(ball, ankle));
  const n1 = vleft(d1),
    n2 = vleft(d2),
    n3 = vleft(d3);
  const nK = vunit(vadd(n1, n2)),
    nA = vunit(vadd(n2, n3));
  const far = leg.which === 'far';
  const k = (far ? 0.86 : 1.1) * (R3.P._sil ? SIL.leg : 1);
  const tp = (t) => vadd(hp, vmul(vsub(knee, hp), t));
  const sp = (t) => vadd(knee, vmul(vsub(ankle, knee), t));
  const Lf = [
    vadd(tp(-0.3), vmul(n1, 62 * k)),
    vadd(tp(0.05), vmul(n1, 66 * k)),
    vadd(tp(0.45), vmul(n1, 58 * k)),
    vadd(knee, vmul(nK, 46 * k * (far ? 1 : 1.06))),
    vadd(sp(0.5), vmul(n2, 38 * k * (far ? 1 : 1.15))),
    vadd(ankle, vmul(nA, 27 * k * (far ? 1 : 1.1))),
    vadd(ball, vmul(n3, FOOT_R)),
  ];
  const Rt = [
    vadd(tp(-0.3), vmul(n1, -58 * k)),
    vadd(tp(0.05), vmul(n1, -62 * k)),
    vadd(tp(0.45), vmul(n1, -54 * k)),
    vadd(knee, vmul(nK, -40 * k * (far ? 1 : 1.06))),
    vadd(sp(0.5), vmul(n2, -34 * k * (far ? 1 : 1.15))),
    vadd(ankle, vmul(nA, -28 * k * (far ? 1 : 1.1))),
    vadd(ball, vmul(n3, -FOOT_R)),
  ];
  Rt[5] = vadd(Rt[5], vmul(d3, -8));
  const td = vunit(vrot(d3, -0.34)),
    nt = vleft(td);
  const T = (f, s) => vadd(ball, vadd(vmul(td, f), vmul(nt, s)));
  const toes = [
    T(30, 9),
    ...sharp(T(TOE - 6, 7), td),
    T(36, 3),
    ...sharp(T(TOE + 6, -3), td),
    T(36, -6),
    ...sharp(T(TOE - 8, -12), td),
    T(8, -FOOT_R - 1),
  ];
  const cf = clipEdge(Lf, bel),
    cb = clipEdge(Rt, bel);
  const path2 = [cf.cross, ...cf.rest, ...toes, ...rev(cb.rest), cb.cross];
  return { path: path2, Lf, Rt, td, nt, F: cf.cross, B: cb.cross };
}
function buildMarks(R3, opt) {
  const P = R3.P,
    out = [];
  const { S, N, PER, cen, top, bot, nrm, H: H3, J } = R3;
  const sd = P.seed | 0;
  const detail = P.detail;
  const jaw = P.jaw;
  const push = (...m) => {
    for (const x of m) if (x) out.push(x);
  };
  const iR = 6 * PER;
  const iC = 8 * PER;
  const iE = N - 1;
  const near = R3.legs[0],
    far = R3.legs[1];
  const bel = sub(bot, 0, iC + 3);
  const nearOut = legOutline(R3, near, bel);
  const Hh = (arr) => arr.map(H3);
  const skull = Hh(SKULL);
  const lipU = Hh(LIP_U);
  const lipL = LIP_L.map(J);
  const jawB = JAW_B.map(J);
  const angle = J([40, 92]);
  const mouthCorner = H3([70, 48]);
  const topPts = [...sub(top, 0, iE - 1), ...skull, ...lipU];
  push(stroke(topPts, 'trex.back', { w: 3.7, p: 0.8 }));
  const throat = sub(bot, iC + 1, iE - 2).reverse();
  const belly = [];
  for (let i = iC; i >= 0; i--) {
    if (bot[i][0] > nearOut.F[0] + 5) belly.push(bot[i]);
    else break;
  }
  const tailU = [];
  for (let i = 0; i <= iC; i++) {
    if (bot[i][0] < nearOut.B[0] - 5) tailU.push(bot[i]);
    else break;
  }
  tailU.reverse();
  const underPts = [...lipL, ...jawB, angle, ...throat, ...belly, ...nearOut.path, ...tailU];
  push(stroke(underPts, 'trex.under', { w: 3.6, p: 0.78 }));
  {
    const p2 = [];
    for (let i = iC - 3; i <= iE - 1; i++) p2.push(vadd(top[i], vmul(nrm[i], 4.5)));
    for (const q of skull.slice(0, 7)) p2.push(vadd(q, [1.5, -3.5]));
    push(ln(p2, 'trex.pass2', 991, { color: 'light', w: 2.5, p: 0.42 }));
    const b2 = [];
    for (let i = iC - 12; i <= iC + 3; i++) b2.push(vadd(bot[i], vmul(nrm[i], -4)));
    push(ln(b2, 'trex.pass2b', 992, { color: 'light', w: 2.4, p: 0.4 }));
  }
  {
    const lipAtUp = (x) => lipAtU(x),
      lipAtLo = (x) => lipAtL(x);
    const tooth = (r, row2, x0, x1, base, k, front) => {
      const lipF = row2 === 'u' ? lipAtUp : lipAtLo;
      const xm = (x0 + x1) / 2 + (r() - 0.5) * 3;
      const sl = (lipF(xm + 3) - lipF(xm - 3)) / 6;
      let hgt = base * (0.65 + 0.7 * r()) * (front ? 1.4 : 1);
      hgt = Math.min(hgt, row2 === 'u' ? 54 : 30);
      const lean = (r() - 0.5) * 0.4 - sl * 0.9;
      const dy = row2 === 'u' ? 1 : -1;
      const ux = lean * dy * -1,
        uy = dy;
      const ul = Math.hypot(ux, uy);
      const tip = [xm + (ux / ul) * hgt, lipF(xm) + (uy / ul) * hgt];
      return { a: [x0, lipF(x0)], tip, b: [x1, lipF(x1)] };
    };
    const row = (id, x0s, x1s, nT, baseA, baseB, tr, missing) => {
      const r = M.rng(hash4(sd, id, 5150)),
        teeth = [];
      const width = x0s - x1s;
      let x = x0s,
        i = 0;
      while (x > x1s + 6 && i < 14) {
        const pitch = (width / nT) * (0.75 + 0.5 * r());
        const xn = Math.max(x1s, x - pitch);
        const u = 1 - (x - x1s) / width;
        const base = lerp14(baseA, baseB, Math.pow(cl5(u, 0, 1), 0.8));
        const t = tooth(r, id, x, xn, base, i, i < 3 && id === 'u');
        if (missing && missing.includes(i) && r() < 2)
          t.tip = [(t.a[0] + t.b[0]) / 2, (t.a[1] + t.b[1]) / 2 + (id === 'u' ? 1 : -1) * 3];
        teeth.push(t);
        x = xn;
        i++;
      }
      const cuts = [];
      const nCut = 1 + Math.floor(r() * 2);
      for (let c = 0; c < nCut; c++) cuts.push(2 + Math.floor(r() * (teeth.length - 3)));
      cuts.sort((p1, p2) => p1 - p2);
      const strokes = [];
      let cur = [],
        ci = 0;
      teeth.forEach((t, j) => {
        if (cur.length === 0) cur.push(tr(t.a));
        cur.push(tr(t.tip), tr([t.tip[0] + 0.8, t.tip[1] + (id === 'u' ? 0.5 : -0.5)]), tr(t.b));
        if (j === cuts[ci] && j < teeth.length - 1) {
          strokes.push(cur);
          cur = [];
          ci++;
        }
      });
      if (cur.length) {
        const last = teeth[teeth.length - 1],
          lipF = id === 'u' ? lipAtUp : lipAtLo;
        cur.push(tr([last.b[0] - 6, lipF(last.b[0] - 6) + (id === 'u' ? -1.5 : 1.5)]));
        strokes.push(cur);
      }
      return strokes;
    };
    const upper = row('u', 289, 112, 8 + (sd % 2), 32, 18, H3, null);
    upper.forEach((pts, j) =>
      push(stroke(pts, j ? `trex.teeth.u.${j}` : 'trex.teeth.u', { w: 3, p: 0.75 })),
    );
    if (jaw > 0.12) {
      const lower = row('l', 286, 120, 7, 17, 10, J, [1 + (sd % 3), 4]);
      lower.forEach((pts, j) =>
        push(
          stroke(pts, j ? `trex.teeth.l.${j}` : 'trex.teeth.l', {
            w: 2.9,
            p: 0.72,
            reveal: [0, cl5(jaw * 3.2, 0, 1)],
          }),
        ),
      );
    }
    if (jaw > 0.22) {
      for (let i = 0; i < 4; i++) {
        const x = 84 + i * 17;
        const u = H3([x, lipAtU(x) + 8]),
          l = J([x + 4, lipAtL(x + 4) - 8]);
        const gap = vlen(vsub(l, u));
        if (gap > 30)
          push(
            ln(
              [vmix(u, l, 0.12), vmix(u, l, 0.34 + 0.05 * i), vmix(u, l, 0.5 + 0.06 * i)],
              `trex.mouth.${i}`,
              hash4(sd, 400 + i),
              { p: 0.72, w: 2.8, hand: 0.6, reveal: [0, cl5((jaw - 0.22) * 3, 0, 1)] },
            ),
          );
      }
    }
    if (P.wax > 0 && jaw > 0.3) {
      const region = [
        [92, 58],
        [128, 38],
        [186, 30],
        [238, 34],
        [268, 46],
        [246, 58],
        [170, 62],
      ].map(J);
      const tg = M.scribble(region, {
        color: 'rose',
        w: 15,
        angle: 6,
        p: 0.65,
        seed: 3100 + sd,
        key: 'trex.tongue',
        off: [2, 4],
      });
      push(tg.map((m) => ({ ...m, alpha: cl5((jaw - 0.3) * 4, 0, 1) })));
    }
  }
  {
    const blink = P.blink;
    const ec = H3(EYE);
    const look = P.look;
    const er = 22;
    const ry = er * (1 - 0.92 * blink);
    const ang = R3.thetaH;
    if (blink < 0.85) {
      push(
        M.ellipse(ec[0], ec[1], er, Math.max(1.5, ry), {
          rot: ang,
          key: 'trex.eye',
          w: 3,
          p: 0.85,
          seed: 1200,
        }),
      );
      if (P.wax > 0) {
        const ir = 16 * (1 - 0.7 * blink),
          ic = [ec[0] + look[0] * 3, ec[1] + look[1] * 2.5],
          zz = [];
        for (let j = 0, dirn = 1; j < 5; j++, dirn = -dirn) {
          const v = -ir * 0.8 + (j * 1.6 * ir) / 4,
            hw = Math.sqrt(Math.max(0, ir * ir - v * v)) * 0.95;
          const A = vrot([-hw * dirn, v], ang),
            B = vrot([hw * dirn, v], ang);
          zz.push(vadd(ic, A), vadd(ic, B));
        }
        push(
          M.line(zz, {
            tool: 'wax',
            color: 'tangerine',
            w: 11,
            key: 'trex.iris',
            p: 1,
            z: -8,
            seed: 1202,
            hand: 0.4,
          }),
        );
      }
      const pr = 9.4 * (1 - 0.7 * blink);
      const pc = [ec[0] + 2.4 + look[0] * 7.5, ec[1] + 2 + look[1] * 5.5];
      push(M.dot(pc[0], pc[1], pr, { key: 'trex.pupil', p: 1, seed: 1201 }));
      if (P.wax > 0 && blink < 0.5) {
        push(
          M.line(
            [
              [pc[0] - 9, pc[1] - 4],
              [pc[0] - 6.5, pc[1] - 9],
              [pc[0] - 3.5, pc[1] - 10.5],
            ],
            {
              tool: 'wax',
              color: '#F5F0E3',
              w: 10,
              key: 'trex.eyehi',
              p: 1,
              z: 2,
              seed: 1203,
              hand: 0.2,
            },
          ),
        );
      }
    } else {
      const a = vrot([-er - 2, 2], ang),
        b = vrot([er + 2, 2], ang);
      push(ln([vadd(ec, a), vadd(ec, [0, 4]), vadd(ec, b)], 'trex.eye', 1200, { w: 3.4, p: 0.85 }));
    }
    const bw = P.brow;
    const brow = [
      [72, -60],
      [90, -82],
      [116, -92],
      [146, -84 + 16 * bw],
      [168, -62 + 30 * bw],
    ].map(H3);
    if (bw < -0.05) {
      brow[0] = H3([70, -60 + 8 * bw]);
      brow[1] = H3([90, -84 + 10 * bw]);
    }
    push(stroke(brow, 'trex.brow', { w: 5.2, p: 0.9, color: 'deep', seed: 1210 }));
    const ns = H3(NOSTRIL);
    push(M.dot(ns[0], ns[1], 5.4 + 2.6 * P.nostril, { key: 'trex.nostril', p: 1, seed: 1220 }));
    if (detail > 0.3)
      push(
        ln([H3([132, -42]), H3([124, -18]), H3([104, 4])], 'trex.cheek', 1230, {
          color: 'light',
          w: 2.4,
          p: 0.4,
        }),
      );
  }
  if (P.smear && P.smearA > 0.12) {
    const v = P.smear,
      a = P.smearA;
    const v0 = [v[0], v[1]],
      v1 = [v[2], v[3]],
      v2 = [v[4], v[5]];
    const back = (arr, vv, k) => arr.map((q) => vsub(q, vmul(vv, k)));
    push(
      ln(back(skull.slice(2, 9), v1, 0.5), 'trex.smear.a', 9001, {
        color: 'light',
        w: 3,
        p: 0.55,
        alpha: 0.85 * a,
        hand: 0.8,
      }),
    );
    push(
      ln(back(jawB.slice(0, 6), v2, 0.5), 'trex.smear.b', 9002, {
        color: 'light',
        w: 3,
        p: 0.55,
        alpha: 0.85 * a,
        hand: 0.8,
      }),
    );
    const anchor = H3([100, -96]),
      dir = vunit(v0),
      nrmv = vleft(dir);
    for (let j = -1; j <= 1; j++) {
      const st = vadd(vsub(anchor, vmul(v0, 0.12)), vmul(nrmv, j * 24 - 6));
      const en = vsub(st, vmul(v0, 0.55 + 0.12 * j));
      const mid = vadd(vmix(st, en, 0.5), vmul(nrmv, 4 + j * 2));
      push(
        ln([st, mid, en], `trex.smear.${j + 2}`, 9010 + j, {
          w: 2.9,
          p: 0.62,
          alpha: a * 0.8,
          hand: 0.7,
        }),
      );
    }
  }
  {
    const fo = legOutline(R3, far, bel);
    visibleRuns(fo.path, nearOut.path, 7).forEach((rp2, ri) => {
      push(
        ln(rp2, ri ? `trex.legfar.${ri}` : 'trex.legfar', 1300 + ri, {
          w: 3,
          p: 0.72,
          color: 'light',
          hand: 0.9,
          z: -1,
        }),
      );
    });
  }
  {
    const hp = near.hp;
    const f = nearOut.F,
      b = nearOut.B;
    const arch3 = [f, vadd(hp, [40, -30]), vadd(hp, [2, -52]), vadd(hp, [-40, -28]), b];
    push(ln(arch3, 'trex.thigh', 1310, { w: 2.8, p: 0.6 }));
  }
  {
    const { shoulder, elbow, wrist } = R3;
    const A = armOutline(R3);
    push(stroke(A.path, 'trex.arm', { w: 3.7, p: 0.88, z: -0.5 }));
    A.claws.forEach((c, i) =>
      push(ln(c, `trex.arm.claw.${i}`, 1420 + i + sd, { w: 4, p: 0.95, hand: 0.3, z: -0.4 })),
    );
    A.knuckles.forEach((c, i) =>
      push(ln(c, `trex.arm.crease.${i}`, 1425 + i + sd, { w: 2.3, p: 0.55, hand: 0.3, z: -0.4 })),
    );
    if (P.wax > 0 && detail > 0.2) {
      push(
        M.scribble(A.region, {
          color: 'tangerine',
          w: 10,
          gap: 7.5,
          angle: 55,
          p: 0.85,
          seed: 1400 + sd,
          key: 'trex.arm.c',
          off: [-2, 2],
        }),
      );
      push(
        M.line(
          [vadd(shoulder, vmul(A.n1, 3)), vadd(elbow, vmul(A.nE, -1)), vadd(wrist, vmul(A.n2, 1))],
          {
            tool: 'wax',
            color: 'tangerine',
            w: 9,
            p: 0.8,
            seed: 1410 + sd,
            key: 'trex.arm.c2',
            z: -9.5,
            hand: 0.5,
          },
        ),
      );
      A.fingerWax.forEach((f, i) =>
        push(
          M.line(f, {
            tool: 'wax',
            color: 'tangerine',
            w: 8.5,
            p: 0.8,
            seed: 1412 + i + sd,
            key: `trex.arm.cf.${i}`,
            z: -9.5,
            hand: 0.4,
          }),
        ),
      );
    }
    if (detail > 0.5) {
      const dE = vunit(vsub(wrist, elbow));
      const base = vadd(vmix(elbow, wrist, 0.35), vmul(A.n2, -11));
      for (let i = 0; i < 2; i++) {
        const b = vadd(vadd(base, vmul(dE, i * 11)), vmul(A.n2, 1));
        push(
          ln([b, vadd(b, vadd(vmul(A.n2, 9), vmul(dE, -5)))], `trex.arm.cshade.${i}`, 1430 + i + sd, {
            w: 2.4,
            p: 0.55,
            z: -0.4,
          }),
        );
      }
    }
  }
  const keep = clampKeep(detail, P.s);
  if (detail > 0) {
    push(
      edgeHatch(bot, cen, iC - 10, iC + 2, {
        seed: 2001 + sd,
        key: 'trex.hb.belly',
        l0: 26,
        l1: 56,
        gap: 14,
        slant: 0.7,
        keep,
        spacing: 15,
      }),
    );
    push(
      edgeHatch(bot, cen, iC + 2, iE - 4, {
        seed: 2002 + sd,
        key: 'trex.hb.throat',
        l0: 20,
        l1: 36,
        gap: 14,
        slant: 0.6,
        keep,
        spacing: 15,
      }),
    );
    push(
      edgeHatch(bot, cen, 1 * PER, iR - 6, {
        seed: 2003 + sd,
        key: 'trex.hb.tail',
        l0: 16,
        l1: 36,
        gap: 15,
        slant: 0.5,
        keep,
        spacing: 15,
      }),
    );
    {
      const { Rt, Lf } = nearOut;
      const hb = edgeHatch(Rt.slice(0, 4), Lf.slice(0, 4), 0.2, 2.6, {
        seed: 2004 + sd,
        key: 'trex.hb.thigh',
        l0: 18,
        l1: 32,
        gap: 14,
        slant: -0.4,
        keep,
        spacing: 60,
      });
      push(hb);
    }
    {
      const jb = [angle, ...jawB.slice().reverse()];
      const jin = jb.map((p, i) => vmix(p, J([160, 60]), 0.35));
      push(
        edgeHatch(jb, jin, 0.3, jb.length - 1.2, {
          seed: 2005 + sd,
          key: 'trex.hb.jaw',
          l0: 14,
          l1: 26,
          gap: 13,
          slant: -0.5,
          keep,
          spacing: 32,
        }),
      );
    }
    push(
      edgeHatch(top, cen, iC + 4, iE - 5, {
        seed: 2006 + sd,
        key: 'trex.hb.nape',
        l0: 10,
        l1: 22,
        gap: 18,
        slant: 0.5,
        keep: keep * 0.7,
        spacing: 15,
      }),
    );
  }
  if (P.fluff > 0) {
    const r = M.rng(hash4(sd, 55));
    let k = 0,
      inC = 0,
      cN = 4 + Math.floor(r() * 3),
      cLen = 0.7 + 0.6 * r();
    for (let t = iC + 3; t < iE - 2;) {
      const e = top[Math.round(t)],
        nn = nrm[Math.round(t)];
      const tg = vunit(
        vsub(top[Math.min(N - 1, Math.round(t) + 1)], top[Math.max(0, Math.round(t) - 1)]),
      );
      const L = (12 + r() * 9) * cLen;
      push(
        ln(
          [
            vadd(e, vmul(nn, -2)),
            vadd(vadd(e, vmul(nn, L * 0.6)), vmul(tg, -L * 0.55)),
            vadd(vadd(e, vmul(nn, L)), vmul(tg, -L * 0.9)),
          ],
          `trex.fl.${k}`,
          hash4(sd, 60 + k),
          { w: 2.3, p: 0.5 },
        ),
      );
      k++;
      t += 1.6 + 0.5 * r();
      if (++inC >= cN) {
        inC = 0;
        cN = 4 + Math.floor(r() * 3);
        cLen = 0.7 + 0.6 * r();
        t += 2.5 + 3 * r();
      }
    }
    for (let t = iR + 2; t < iC; t += 2.6) {
      const e = top[Math.round(t)],
        nn = nrm[Math.round(t)];
      const L = 10 + r() * 8;
      push(
        ln(
          [vadd(e, vmul(nn, -1)), vadd(e, vmul(nn, L)), vadd(vadd(e, vmul(nn, L * 1.5)), [-8, 0])],
          `trex.fl.${k}`,
          hash4(sd, 60 + k),
          { w: 2.3, p: 0.5 },
        ),
      );
      k++;
    }
  }
  if (P.wax > 0) {
    const ws = clampW(P.s);
    const st = ws * 0.62,
      sp = 15;
    push(
      zigEdge(bot, cen, iR + 2, iC + 6, -0.1, 0.5, {
        seed: 3001 + sd,
        key: 'trex.wax.belly.0',
        color: 'tangerine',
        w: ws,
        step: st,
        spacing: sp,
        p: 0.6,
      }),
    );
    push(
      zigEdge(bot, cen, iC + 4, iE - 3, -0.1, 0.55, {
        seed: 3002 + sd,
        key: 'trex.wax.belly.1',
        color: 'tangerine',
        w: ws * 0.9,
        step: st,
        spacing: sp,
        p: 0.58,
      }),
    );
    push(
      zigEdge(bot, cen, 1 * PER, iR - 4, -0.1, 0.45, {
        seed: 3003 + sd,
        key: 'trex.wax.belly.2',
        color: 'tangerine',
        w: ws * 0.75,
        step: st,
        spacing: sp,
        p: 0.5,
      }),
    );
    push(
      zigEdge(top, cen, 0.5 * PER, iE - 2, -0.06, 0.48, {
        seed: 3010 + sd,
        key: 'trex.wax.back.0',
        color: 'teal',
        w: ws * 1.05,
        step: st * 1.1,
        spacing: sp,
        p: 0.6,
      }),
    );
    push(
      zigEdge(top, cen, iR - 2, iE - 4, -0.05, 0.22, {
        seed: 3011 + sd,
        key: 'trex.wax.back.1',
        color: 'deep',
        w: ws * 0.7,
        step: st * 1.3,
        spacing: sp,
        p: 0.5,
      }),
    );
    {
      const hp = [
        [0, -84],
        [60, -100],
        [120, -108],
        [190, -86],
        [250, -62],
        [296, -30],
        [286, -10],
        [220, -30],
        [150, -50],
        [80, -46],
        [10, -40],
      ].map(H3);
      push(
        M.scribble(hp, {
          color: 'teal',
          w: ws * 0.85,
          gap: ws * 0.7,
          angle: 12 + P.pitch * 57,
          p: 0.6,
          seed: 3020 + sd,
          key: 'trex.wax.head',
        }),
      );
    }
    {
      const k1 = near.knee,
        an = near.ankle;
      push(
        M.line(
          [
            vadd(vmix(k1, an, 0.12), [1, 3]),
            vadd(vmix(k1, an, 0.5), [-2, 2]),
            vadd(vmix(k1, an, 0.95), [0, 1]),
          ],
          {
            tool: 'wax',
            color: 'teal',
            w: clampW(P.s) * 0.55,
            p: 0.5,
            seed: 3040 + sd,
            key: 'trex.wax.shin',
            z: -10,
          },
        ),
      );
    }
    {
      const hp = near.hp,
        k = near.knee;
      const c1 = vadd(hp, [22, 22]),
        c2 = vmix(hp, k, 0.7);
      push(
        M.scribble([vadd(c1, [-40, -20]), vadd(c1, [50, -22]), vadd(c2, [30, 8]), vadd(c2, [-36, 4])], {
          color: 'teal',
          w: ws * 0.85,
          gap: ws * 0.7,
          angle: 70,
          p: 0.55,
          seed: 3030 + sd,
          key: 'trex.wax.thigh',
        }),
      );
    }
  }
  return out;
}
var lipAtU = (x) => {
  const A = LIP_U.slice(0, 7);
  for (let i = 0; i < A.length - 1; i++) {
    const a = A[i],
      b = A[i + 1];
    if (x <= a[0] && x >= b[0]) return lerp14(a[1], b[1], (a[0] - x) / (a[0] - b[0]));
  }
  return A[A.length - 1][1];
};
var lipAtL = (x) => {
  const A = LIP_L;
  for (let i = 0; i < A.length - 1; i++)
    if (x >= A[i][0] && x <= A[i + 1][0])
      return lerp14(A[i][1], A[i + 1][1], (x - A[i][0]) / (A[i + 1][0] - A[i][0]));
  return A[A.length - 1][1];
};
function clampKeep(detail, s) {
  return cl5(detail * Math.min(1, s / 0.6), 0, 1);
}
function clampW(s) {
  return cl5(30 * Math.pow(Math.min(1, s), 0.55), 12, 30);
}
var seg = (k, a, b) => cl5((k - a) / (b - a), 0, 1);
var sq = (k) => Math.round(k) - (((Math.round(k) % 2) + 2) % 2);
var mixv2 = (a, b, t) =>
  Array.isArray(a) ? a.map((v, i) => lerp14(v, b[i] ?? 0, t)) : lerp14(a, b, t);
function mixPose(A, B, t) {
  const o = {};
  for (const key2 of /* @__PURE__ */ new Set([...Object.keys(A), ...Object.keys(B)])) {
    const a = A[key2] ?? DEF7[key2],
      b = B[key2] ?? DEF7[key2];
    if (typeof a === 'number' || Array.isArray(a)) o[key2] = mixv2(a, b, t);
    else o[key2] = t < 0.5 ? a : b;
  }
  return o;
}
var bumpEnv = (u, up = 0.4, hold = 0.2) =>
  u <= 0 || u >= 1
    ? 0
    : u < up
      ? E9.outBack(u / up, 1.6)
      : u < up + hold
        ? 1
        : 1 - E9.inOut((u - up - hold) / (1 - up - hold));
function alive(k, amp = 1) {
  const b = Math.sin((k / 44) * PI * 2);
  return {
    chest: (0.42 + 0.34 * b) * amp,
    nostril: 0.15 + 0.3 * Math.max(0, b) * amp,
    tail: [8e-3 * Math.sin(k / 17), 0.02 * Math.sin(k / 15 - 0.6), 0.035 * Math.sin(k / 13 - 1.2)],
    bob: 1.6 * b * amp,
  };
}
var REST = {
  neck: [0, 0, 0],
  nx: 0,
  ny: 0,
  head: 0,
  jaw: 0,
  throat: 0,
  chest: 0.4,
  tail: [0, 0, 0],
  pitch: 0,
  bob: 0,
  brow: 0.35,
  blink: 0,
  look: [0.25, 0],
  armReach: 0.9,
  armAngle: 0.95,
  shrug: 0,
  nostril: 0.2,
};
var ARM_TRIES = [
  { a: 1, amp: 0.72, aim: -0.05, fl: 0.14, per: 2.7, dj: 0.4, eff: 0.35 },
  { a: 8, amp: 0.88, aim: -0.13, fl: 0.21, per: 2.3, dj: -0.3, eff: 0.6 },
  { a: 15, amp: 1, aim: -0.22, fl: 0.27, per: 2.9, dj: 0.2, eff: 0.85 },
  { a: 22, amp: 1.12, aim: -0.3, fl: 0.32, per: 2.4, dj: -0.2, eff: 1 },
];
var ARM_REST_ANG = 0.95;
var ARM_TUCK = 1.42;
function hermite(t, K) {
  const n = K.length;
  if (t <= K[0][0]) return K[0][1];
  if (t >= K[n - 1][0]) return K[n - 1][1];
  let i = 0;
  while (i < n - 2 && t > K[i + 1][0]) i++;
  const [t0, v0] = K[i],
    [t1, v1] = K[i + 1];
  const tan = (j) => {
    const a = K[Math.max(0, j - 1)],
      b = K[Math.min(n - 1, j + 1)];
    return (b[1] - a[1]) / (b[0] - a[0] || 1);
  };
  const h = t1 - t0,
    u = (t - t0) / h,
    u2 = u * u,
    u3 = u2 * u;
  return (
    (2 * u3 - 3 * u2 + 1) * v0 +
    (u3 - 2 * u2 + u) * h * tan(i) +
    (-2 * u3 + 3 * u2) * v1 +
    (u3 - u2) * h * tan(i + 1)
  );
}
function armAttempt(k, tries) {
  let i = -1;
  tries.forEach((T2, j) => {
    if (k >= T2.a) i = j;
  });
  const last = tries.length - 1;
  if (i < 0)
    return {
      T: tries[0],
      i: 0,
      t: -1,
      R: 0,
      W: 0,
      pre: E9.inOut(seg(k, tries[0].a - 1, tries[0].a)),
      post: 0,
      t1: 3,
      t2: 4.6,
    };
  const T = tries[i],
    t = k - T.a;
  const len = i < last ? tries[i + 1].a - T.a : 7;
  const sh = T.dj * 0.6,
    t2 = 4.4 + sh,
    t1 = 3 + sh;
  const R3 = hermite(t, [
    [0, 0],
    [1 + sh, 0.28],
    [2 + sh, 0.86],
    [3 + sh, 1.13],
    [4 + sh, 1.03],
    [4.4 + sh, 1],
    [5 + sh * 0.5, 0.72],
    [6, 0.22],
    [6.5, -0.07],
    [len, 0],
  ]);
  const W = E9.smooth(seg(t, 1.5, 2.6)) * (1 - E9.smooth(seg(t, t2 - 0.3, t2 + 0.9)));
  const post = i === last ? E9.smooth(seg(t, len, len + 3)) : 0;
  return { T, i, t, R: R3, W, pre: 1, post, t1, t2 };
}
function armEffort(k, tries) {
  const pts = tries.map((T) => [T.a + 3.5, T.eff]);
  if (k <= pts[0][0]) return pts[0][1] * E9.smooth(seg(k, tries[0].a - 1, pts[0][0]));
  for (let i = 0; i < pts.length - 1; i++)
    if (k <= pts[i + 1][0])
      return lerp14(pts[i][1], pts[i + 1][1], E9.smooth(seg(k, pts[i][0], pts[i + 1][0])));
  return pts[pts.length - 1][1];
}
function armActing(k, fr, tries) {
  const { T, R: R3, W, t, pre, post } = fr;
  const e = cl5(R3, 0, 1),
    tuck = (1 - e) * pre * (1 - post);
  const ef = armEffort(k, tries);
  const lag = armAttempt(Math.max(0, k - 2), tries),
    e2 = cl5(lag.R, 0, 1);
  const flail = T.fl * T.amp * W * Math.sin((2 * PI * (t - 1.2)) / T.per);
  const base = lerp14(ARM_REST_ANG, ARM_TUCK, pre * (1 - post));
  const ang = base + (T.aim - ARM_TUCK) * R3 + flail;
  const reachFull = 0.72 + 0.12 * T.amp;
  const rc = cl5(
    lerp14(0.9, 0.42, pre * (1 - post)) +
      (reachFull - 0.42) * R3 -
      0.1 * T.amp * W * Math.sin((2 * PI * (t - 1.2)) / T.per + 1.7),
    0.3,
    1,
  );
  const squeeze = 0.5 * ef * Math.sin(PI * seg(t, 1.6, 4.6));
  const P = {
    armReach: rc,
    armAngle: ang,
    armScale: 1 + 0.15 * e,
    fingers: e,
    fw: k * 2.8 + 1.5 * Math.sin(k * 1.1),
    shrug: cl5(0.6 * tuck + 0.25 * e * ef, 0, 1),
    nx: 10 * ef + 6 * tuck * ef - 16 * e,
    ny: 10 * ef + 8 * tuck * ef - 46 * e,
    head: 0.03 * ef - 0.12 * e,
    neck: [0.03 * ef - 0.06 * e, 0.03 * ef - 0.06 * e, 0.02 * ef - 0.05 * e],
    pitch: 0.05 * ef * e,
    bob: -5 * e * ef + 5 * tuck * ef,
    tail: [0.1 * e2 * ef, 0.16 * e2 * ef, 0.2 * e2 * ef],
    jaw: 0.02 + 0.2 * e * Math.pow(ef, 0.7),
    brow: 0.35 + 0.65 * e,
    blink: squeeze,
    chest: 0.15 + 0.7 * e,
    nostril: 0.7 * e,
    throat: 0.15 * e * ef,
    look: [0.5, 0.9 * Math.min(1, e + 0.4)],
  };
  P.armGuard = ARM_GAP;
  return P;
}
var ROAR_WIND = {
  ...REST,
  neck: [-0.34, -0.26, -0.34],
  head: -0.3,
  nx: -28,
  ny: 10,
  chest: 1.2,
  pitch: -0.055,
  bob: 16,
  tail: [-0.12, -0.16, -0.18],
  jaw: 0.14,
  brow: 0.8,
  armReach: 0.35,
  armAngle: 0.9,
  shrug: 0.5,
  blink: 0.25,
  nostril: 1,
  throat: 0.2,
  look: [0.4, -0.2],
};
var ROAR_POSE = {
  ...REST,
  neck: [0.1, 0.1, 0.02],
  head: -0.22,
  nx: 78,
  ny: -30,
  chest: 0.25,
  pitch: 0.03,
  bob: 8,
  tail: [0.17, 0.22, 0.3],
  jaw: 1,
  throat: 1,
  brow: 1,
  armReach: 0.55,
  armAngle: 0.7,
  shrug: 0.2,
  blink: 0.55,
  nostril: 1,
  look: [0.5, -0.4],
};
var ROAR_DRIFT = 0.35;
function roarBase(k) {
  const creep = 5 * cl5(k - 4.5, 0, 3.1);
  let P;
  if (k < 7.5) {
    P = mixPose(REST, ROAR_WIND, E9.inOut(seg(k, 0, 7.6)) * 0.94 + 0.06 * seg(k, 0, 7.5));
    P.nx -= creep;
    P.head -= 0.012 * cl5(k - 4.5, 0, 3.1);
    P.ny += 1.5 * Math.sin(k * 2.6) * seg(k, 5, 8);
  } else if (k < 22) {
    const L = hermite(k, [
      [7, 0],
      [8, 0.5],
      [9, 1.12],
      [10, 1.03],
      [11.5, 1],
    ]);
    P = mixPose({ ...ROAR_WIND, nx: ROAR_WIND.nx - creep }, ROAR_POSE, L);
    const h = Math.max(0, k - 10.5),
      fade2 = Math.exp(-h / 9);
    P.bob += 2.4 * fade2 * Math.sin((2 * PI * h) / 3.1 + 0.4) + 1.1 * Math.sin((2 * PI * h) / 4.7);
    P.nx += ROAR_DRIFT * h + 2.4 * fade2 * Math.sin((2 * PI * h) / 3.7 + 1);
    P.ny += 1.8 * Math.sin((2 * PI * h) / 2.7 + 2) * fade2;
    P.jaw = clamp9(
      lerp14(ROAR_WIND.jaw, 1.06, E9.outBack(seg(k, 7.7, 10.2), 1.1)) -
        (k >= 11 ? 0.035 * Math.sin((2 * PI * h) / 3.3) : 0),
      0,
      1.08,
    );
    P.chest = k < 9 ? lerp14(1.2, 1.3, seg(k, 7.5, 9)) : lerp14(1.3, 0.25, E9.smooth(seg(k, 9, 21)));
  } else {
    const t = E9.spring((k - 22) / 24, 11, 0.42);
    P = mixPose({ ...ROAR_POSE, nx: ROAR_POSE.nx + ROAR_DRIFT * 11.5 }, REST, cl5(t, -0.2, 1.25));
    P.jaw = Math.max(0, 1 - E9.smooth(seg(k, 22, 27.5)) * 1.03);
    P.chest = 0.4 + 0.5 * Math.exp(-(k - 22) / 5) * Math.sin((k - 22) * 0.5);
  }
  return P;
}
var actions12 = {
  /** stomp cycle, 24 f. Near foot lands at k = 0, far foot at k = 12 (half beat). opts: len (cycle frames), power (bob/stomp weight), ones (do not hold on twos) */
  walk(k, o = {}) {
    const len = o.len || 24,
      pw = o.power ?? 1;
    const kq = o.ones ? k : sq(k);
    const ph = (((kq % len) + len) % len) / len;
    const psi = ph % 0.5;
    const imp = Math.exp(-psi * 15);
    const c = (lag, m = 1) => Math.cos(4 * PI * (ph - lag)) * m;
    const bob = pw * (6 * c(0) + 8 * imp);
    return {
      phase: ph,
      stride: o.stride ?? 1,
      lift: 1 + 0.25 * (pw - 1),
      bob,
      pitch: pw * 0.02 * c(0.06),
      neck: [pw * 0.015 * c(0.09), pw * 0.025 * c(0.13), pw * 0.03 * c(0.17)],
      nx: pw * 5 * c(0.15),
      ny: pw * (3 * c(0.14) + 4 * imp),
      head: pw * 0.035 * c(0.2),
      tail: [pw * 0.05 * c(0.06), pw * 0.09 * c(0.13), pw * 0.13 * c(0.21)],
      jaw: 0.03 + 0.06 * imp,
      throat: 0.15 * imp,
      chest: 0.35 + 0.3 * imp,
      armReach: 0.9 - 0.08 * c(0.1),
      armAngle: 0.95 + 0.12 * c(0.08),
      fw: 4 * PI * ph,
      shrug: 0.25 * imp,
      brow: 0.45,
      look: [0.4, 0.05],
      nostril: 0.25 + 0.4 * imp,
      blink: 0,
    };
  },
  /** slower, heavier stomp for the herd/ostinato: same as walk with more weight */
  stomp(k, o = {}) {
    return actions12.walk(k, { power: 1.45, ...o });
  },
  /** wind-up 0-8 (head rears back, chest fills, and keeps creeping back), LUNGE 8-9 on ones (the head travels ~180 u a frame, the jaw snaps open a beat behind it,
   *  a smear of speed lines on the lunge frames), ROAR hold 10-22 (a slow drift and a non-aliasing shudder, chest deflating), settle 22-34. Plays on ones. */
  roar(k) {
    const P = roarBase(k);
    if (k >= 7.6 && k <= 10.6) {
      const A = rig5(norm4(P)),
        B = rig5(norm4(roarBase(k - 1)));
      const pts = [
        [302, -8],
        [150, -104],
        [262, 82],
      ];
      const v = pts.map((q) => vsub(A.H(q), B.H(q)));
      const str = cl5(Math.hypot(v[0][0], v[0][1]) / 150, 0, 1);
      if (str > 0.12) {
        P.smear = [v[0][0], v[0][1], v[1][0], v[1][1], v[2][0], v[2][1]];
        P.smearA = str;
      }
    }
    return P;
  },
  /** just standing and being enormous: breathing, a slow look, one blink at k = 30, tail-tip twitch. loops over 48 f */
  stare(k) {
    const kk = ((k % 48) + 48) % 48;
    const a = alive(kk);
    const b = kk >= 30 && kk < 36 ? [0, 0.6, 1, 0.8, 0.3, 0][kk - 30] : 0;
    return {
      ...REST,
      ...a,
      blink: b,
      look: [0.35 + 0.15 * Math.sin((kk / 48) * PI * 2), 0.05],
      brow: 0.5,
      head: 0.01 * Math.sin((kk / 48) * PI * 2),
      nx: 2 * Math.sin((kk / 48) * PI * 2 - 0.5),
    };
  },
  idle(k) {
    return actions12.stare(k);
  },
  /** the arm gag, 36 f: four frantic attempts on the snout (each 7 f on ones: tuck, fling with overshoot, flail with scrabbling fingers, recoil with an under-swing),
   *  the effort grows every try (head leans in, tail lifts), each try is different in size and timing, then the defeated slump from k = 29.
   *  The hand is kept >= ARM_GAP u clear of the jaw: the snout is always just out of reach. Attempts start at k = 1, 8, 15, 22 (actions.tinyArms.attempts). */
  tinyArms(k) {
    const kk = Math.max(0, k);
    const fr = armAttempt(kk, ARM_TRIES);
    let P = { ...REST, ...armActing(kk, fr, ARM_TRIES) };
    const slump = E9.smooth(seg(k, 29, 34.5));
    if (slump > 0) {
      const S_ = {
        ...REST,
        armReach: 0.68,
        armAngle: 1.5,
        armGuard: ARM_GAP,
        shrug: -0.2,
        head: 0.3,
        nx: 10,
        ny: 44,
        neck: [0.2, 0.15, 0.2],
        chest: 0,
        pitch: 0.035,
        bob: 12,
        tail: [-0.2, -0.24, -0.26],
        jaw: 0.07,
        brow: -1,
        blink: 0.5,
        look: [0.15, 0.9],
        nostril: 0,
        throat: 0,
        armScale: 1,
        fingers: 0,
      };
      P = mixPose(P, S_, slump);
    }
    return P;
  },
  /** one attempt to scratch the snout, 24 f: tuck, fling, flail (kept short of the jaw), puzzled blink and a shrug */
  scratch(k) {
    const kk = Math.max(0, k);
    const T1 = [{ a: 2, amp: 1, aim: -0.16, fl: 0.24, per: 2.6, dj: 0.3, eff: 0.7 }];
    const fr = armAttempt(kk, T1);
    const P = { ...REST, ...alive(kk, 0.7), ...armActing(kk, fr, T1) };
    P.brow = 0.5 - 1.3 * seg(k, 15, 20);
    P.blink = k >= 19 && k < 24 ? [0, 0.8, 1, 0.5, 0][k - 19] : P.blink;
    P.shrug = Math.max(P.shrug, 0.5 * Math.sin(PI * seg(k, 14, 22)));
    return P;
  },
  /** 30 f: nose down and forward to the ground, three sniffs (nostrils flare, chest hitches, the head creeps forward), back up */
  sniff(k) {
    const down = E9.inOut(seg(k, 0, 8)) * (1 - E9.inOut(seg(k, 24, 30)));
    const pulse = (a) => Math.max(0, Math.sin(PI * seg(k, a, a + 4)));
    const p1 = pulse(9),
      p2 = pulse(14),
      p3 = pulse(19);
    const sn = p1 + p2 + p3;
    const creep =
      8 * E9.smooth(seg(k, 9, 13)) + 8 * E9.smooth(seg(k, 14, 18)) + 8 * E9.smooth(seg(k, 19, 23));
    return {
      ...REST,
      ...alive(k, 0.6),
      pitch: 0.06 * down,
      nx: (52 + creep) * down - 4 * sn,
      ny: 96 * down + 7 * sn,
      head: 0.3 * down + 0.03 * sn,
      neck: [0.1 * down, 0.14 * down, 0.2 * down],
      chest: 0.5 + 0.55 * Math.min(1, sn),
      nostril: Math.min(1, 0.3 + sn),
      bob: 6 * down,
      tail: [0.04 * down, 0.08 * down, 0.1 * down + 0.05 * sn],
      look: [0.3, 0.8 * down],
      brow: 0.15,
      jaw: 0.02,
      fw: k,
    };
  },
  /** 24 f: curious head tilt (nose dips, neck folds), brow lifts, hold, a slow blink, back */
  tilt(k) {
    const t = E9.outBack(seg(k, 0, 8), 1.4) * (1 - E9.inOut(seg(k, 18, 24)));
    return {
      ...REST,
      ...alive(k, 0.6),
      head: 0.32 * t,
      neck: [0.05 * t, 0.14 * t, 0.18 * t],
      nx: 8 * t,
      ny: 14 * t,
      brow: 0.35 - 1.1 * t,
      look: [0.5, 0.2 * t],
      blink: k >= 12 && k < 18 ? [0, 0.7, 1, 1, 0.5, 0][k - 12] : 0,
      pitch: 0.012 * t,
    };
  },
  /** 6 f blink for the profile eye */
  blink(k) {
    const b = k >= 0 && k < 6 ? [0, 0.6, 1, 0.8, 0.3, 0][Math.floor(k)] : 0;
    return { blink: b };
  },
  /** 8 f blink for eyeClose(): pass the result to eyeClose({ ...actions.eyeBlink(k), x, y, r }) */
  eyeBlink(k) {
    const b = k >= 0 && k < 8 ? [0, 0.35, 0.9, 1, 0.8, 0.45, 0.15, 0][Math.floor(k)] : 0;
    return { blink: b };
  },
};
actions12.walk.len = 24;
actions12.stomp.len = 24;
actions12.roar.len = 34;
actions12.stare.len = 48;
actions12.idle.len = 48;
actions12.tinyArms.len = 36;
actions12.scratch.len = 24;
actions12.sniff.len = 30;
actions12.tilt.len = 24;
actions12.blink.len = 6;
actions12.eyeBlink.len = 8;
actions12.roar.jawOpenFrame = 8;
actions12.roar.peakFrame = 9;
actions12.tinyArms.attempts = [1, 8, 15, 22];
function clamp9(x, a, b) {
  return cl5(x, a, b);
}
function walkSpeed(s = 1, len = 24) {
  return (STRIDE2 * s) / len;
}
function footfalls3(k, o = {}) {
  const len = o.len || 24,
    pw = o.power ?? 1;
  const kk = ((Math.round(k) % len) + len) % len;
  const out = [];
  const P = norm4({ stride: 1 });
  if (kk === 0) out.push({ foot: 'near', x: footState3(0, 34, P).x + 30, y: 0, power: pw });
  if (kk === len / 2) out.push({ foot: 'far', x: footState3(0, -38, P).x + 30, y: 0, power: 0.9 * pw });
  return out;
}
function mouthTip(R3) {
  const a = R3.H([301, 16]),
    b = R3.J([294, 54]);
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, R3.thetaH + R3.jawAng * 0.5];
}
function mouth2(pose = {}) {
  const P = norm4(pose);
  const R3 = rig5(P);
  const [mx, my] = mouthTip(R3);
  const q = M.xf(
    [
      {
        tool: 'bp',
        pts: [
          [mx, my],
          [mx + 1, my],
        ],
      },
    ],
    { x: P.x, y: P.y, s: P.s, flip: P.flip },
  );
  return q[0].pts[0];
}
function soundArcs2(k, pose = {}, opts = {}) {
  const P = norm4(pose);
  const out = [];
  const t0 = 9,
    every = 2,
    life = 20;
  for (let i = 0; i < 9; i++) {
    const ke = t0 + i * every;
    const age = k - ke;
    if (age < 0 || age > life) continue;
    const R3 = rig5(norm4({ ...actions12.roar(ke), x: 0, y: 0, s: 1 }));
    const [mx, my, dir] = mouthTip(R3);
    const u = age / life;
    const rad = 20 + 340 * E9.out(u);
    const span = lerp14(0.6, 0.36, u) - 0.012 * i;
    const cx = mx + 8,
      cy = my - 4;
    const d0 = dir - 0.12;
    const bold = i < 3;
    const r = M.rng(hash4(7300, i));
    out.push(
      M.arc(cx, cy, rad, d0 - span, d0 + span, {
        key: `arc.${i}`,
        w: bold ? 4.4 - 1.2 * u : 3.2 - 1.2 * u,
        p: bold ? 0.95 - 0.2 * u : 0.75 - 0.35 * u,
        color: bold || u <= 0.5 ? 'blue' : 'light',
        alpha: 1 - E9.in(u) * 0.9,
        seed: 7100 + i,
        reveal: [0, 1 - 0.25 * E9.in(u)],
      }),
    );
    if (i < 2) {
      const a0 = d0 - span * 0.85,
        a1 = d0 + span * 0.85,
        sp = [];
      for (let j = 0; j <= 7; j++) {
        const a = lerp14(a0, a1, j / 7);
        sp.push([cx + Math.cos(a) * (rad + 16) + 8, cy + Math.sin(a) * (rad + 16) - 5]);
      }
      out.push(
        M.line(sp, {
          tool: 'wax',
          color: 'marigold',
          w: 30,
          p: 0.4,
          key: `arc.${i}.w`,
          seed: 7150 + i,
          z: -10,
          alpha: 1 - E9.in(u),
        }),
      );
    }
    if (age < 6 && i % 2 === 0) {
      const nT = 5 + Math.floor(r() * 3);
      for (let j = 0; j < nT; j++) {
        const a = d0 + ((j - (nT - 1) / 2) / ((nT - 1) / 2)) * span * 0.95 + (r() - 0.5) * 0.06;
        const r0 = rad + 12 + r() * 6,
          r1 = r0 + (10 + r() * 22) * (1 - age / 7);
        out.push(
          M.line(
            [
              [cx + Math.cos(a) * r0, cy + Math.sin(a) * r0],
              [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1],
            ],
            { key: `arc.${i}.t${j}`, w: 2.8, p: 0.65, seed: 7200 + i * 9 + j, alpha: 1 - age / 6 },
          ),
        );
      }
    }
  }
  if (opts.dust !== false) {
    const kd = k - 9;
    if (kd >= 0 && kd <= 11) {
      const R3 = rig5(norm4({ ...actions12.roar(9), x: 0, y: 0, s: 1 }));
      R3.legs.forEach((lg, li) => {
        const fx = lg.ball[0] + 20,
          r = M.rng(hash4(7400, li));
        const puffs = [
          [-30, 0, 0],
          [26, -6, 1],
          [-6, -16, 2],
        ];
        puffs.forEach(([dx, dy, delay], pj) => {
          const ag = kd - delay;
          if (ag < 0) return;
          const uu = ag / 9;
          if (uu > 1) return;
          const rr = 8 + (16 + 8 * r()) * E9.out(uu);
          const cxp = fx + dx * (1 + 0.8 * E9.out(uu)),
            cyp = -6 + dy - 10 * E9.out(uu);
          out.push(
            M.arc(cxp, cyp, rr, PI + 0.2, PI * 2 - 0.2 + 0.3 * r(), {
              key: `dust.${li}.${pj}`,
              w: 2.8,
              p: 0.6 - 0.3 * uu,
              seed: 7420 + li * 5 + pj,
              alpha: 1 - E9.in(uu) * 0.9,
            }),
          );
        });
      });
    }
  }
  return M.xf(out, { x: P.x, y: P.y, s: P.s, flip: P.flip, salt: 'arcs' + (P.seed | 0) });
}
var SKULL_S = [
  [-18, -30],
  [-6, -72],
  [26, -101],
  [64, -118],
  [104, -126],
  [138, -116],
  [164, -96],
  [192, -90],
  [228, -78],
  [262, -60],
  [290, -38],
  [307, -14],
  [308, 8],
];
var JAW_S = [
  [298, 60],
  [291, 80],
  [254, 98],
  [198, 110],
  [138, 116],
  [84, 113],
  [40, 94],
];
var MOUTH_CORNER = [66, 50];
function yAtX(poly, x) {
  if (x <= poly[0][0]) return poly[0][1];
  for (let i = 0; i < poly.length - 1; i++)
    if (x <= poly[i + 1][0])
      return lerp14(poly[i][1], poly[i + 1][1], (x - poly[i][0]) / (poly[i + 1][0] - poly[i][0] || 1));
  return poly[poly.length - 1][1];
}
function sillMouth(R3, sd) {
  const { H: H3, J, jawAng } = R3;
  const r = M.rng(hash4(sd, 8300));
  const LU = LIP_U.slice(0, 7).slice().reverse();
  const LL = LIP_L.map((q) => vrot(q, jawAng, HINGE));
  const gapAt = (x) => Math.max(6, yAtX(LL, x) - yAtX(LU, x));
  const bU = [116, 146, 176, 206, 238, 266, 293].map((x, i) => x + (i && i < 6 ? (r() - 0.5) * 8 : 0));
  const hU = [20, 30, 36, 36, 32, 34];
  const up = [];
  for (let i = 0; i < 6; i++) {
    const x0 = bU[i],
      x1 = bU[i + 1],
      xm = (x0 + x1) / 2 + (r() - 0.5) * 4;
    const hgt = Math.min(hU[i] * (0.88 + 0.24 * r()), 0.86 * gapAt(xm));
    const lean = (r() - 0.5) * 0.3 * hgt + 3;
    if (i === 0) up.push(H3([x0, yAtX(LU, x0)]));
    up.push(...sharp(H3([xm + lean, yAtX(LU, xm) + hgt]), [1, 0]), H3([x1, yAtX(LU, x1)]));
  }
  const cL = [275, 241, 210, 178, 146];
  const low = [];
  low.push(J([292, lipAtL(289) + 2]));
  cL.forEach((xc, i) => {
    const w = 15 + 2 * r();
    const gL = Math.max(6, gapAt(xc));
    const hgt = Math.min((14 + 5 * r()) * (i === 0 ? 1.15 : 1), 0.42 * gL);
    const lean = (r() - 0.5) * 0.3 * hgt - 2;
    const yl = (x) => lipAtL(Math.min(289, Math.max(80, x)));
    low.push(
      J([xc + w, yl(xc + w)]),
      ...sharp(J([xc + lean, yl(xc) - hgt]), [-1, 0]),
      J([xc - w, yl(xc - w)]),
    );
  });
  const apex = H3(MOUTH_CORNER);
  return { low, apex, up };
}
function smallTrex(pose = {}, opts = {}) {
  const P = norm4({ armReach: 1, ...pose });
  P.detail = 0;
  P.fluff = 0;
  P._sil = 1;
  P.jaw = Math.max(P.jaw, 0.16);
  const sd = P.seed | 0;
  const R3 = rig5(P);
  const { N, PER, top, bot, cen, nrm, H: H3, J } = R3;
  const iC = 8 * PER,
    iE = N - 1;
  const bel = sub(bot, 0, iC + 3);
  const legs = R3.legs
    .map((lg) => ({ lg, out: legOutline(R3, lg, bel) }))
    .sort((a, b) => a.lg.ball[0] - b.lg.ball[0]);
  const B = legs[0].out,
    A = legs[1].out;
  const skull = SKULL_S.slice().reverse().map(H3);
  const backRun = sub(top, 0, iE - 1).reverse();
  const tailU = [];
  for (let i = 0; i <= iC; i++) {
    if (bot[i][0] < B.B[0] - 5) tailU.push(bot[i]);
    else break;
  }
  const crotch = vmix(B.F, A.B, 0.5);
  const crotchUp = [crotch[0], crotch[1] - 10];
  let j0 = iC;
  for (let i = iC; i >= 0; i--) {
    if (bot[i][0] > A.F[0] + 5) j0 = i;
    else break;
  }
  const run = sub(bot, j0, iE - 2);
  let ia = 0,
    da = 1e9;
  for (let i = 1; i < run.length - 1; i++) {
    const d = vlen(vsub(run[i], R3.shoulder));
    if (d < da) {
      da = d;
      ia = i;
    }
  }
  const armPath = armOutline(R3).path.slice(1, 10);
  const under = [...run.slice(0, ia), ...armPath, ...run.slice(ia + 1)];
  const jaw = [J([40, 94]), ...JAW_S.slice().reverse().map(J)];
  const mth = sillMouth(R3, sd);
  const pts = [
    ...skull,
    ...backRun,
    ...tailU,
    ...rev(B.path),
    crotchUp,
    ...rev(A.path),
    ...under,
    ...jaw,
    ...mth.low,
    mth.apex,
    ...mth.up,
  ];
  const marks = [M.loop(pts, { key: 'silhouette', w: 3.9, p: 0.85, seed: 8800 })];
  if (opts.eye !== false) {
    const ec = H3(EYE);
    marks.push(M.dot(ec[0] + 2, ec[1] + 1, 7.5, { key: 'silhouette.eye', p: 1, seed: 8801 }));
  }
  {
    const ns = H3(NOSTRIL);
    marks.push(M.dot(ns[0] + 6, ns[1] - 6, 5.6, { key: 'silhouette.nostril', p: 1, seed: 8802 }));
    marks.push(
      M.line([H3([136, -40]), H3([128, -14]), H3([104, 8])], {
        key: 'silhouette.cheek',
        w: 2.8,
        p: 0.55,
        seed: 8803,
        hand: 0.6,
      }),
    );
    const hp = legs[1].lg.hp;
    marks.push(
      M.line([A.F, vadd(hp, [46, -30]), vadd(hp, [4, -58]), vadd(hp, [-44, -30]), B.B], {
        key: 'silhouette.thigh',
        w: 3,
        p: 0.65,
        seed: 8804,
        hand: 0.7,
      }),
    );
    const ci = Math.min(iE - 6, iC + 6);
    for (let t = 0; t < 3; t++) {
      const i = ci + t * 2,
        e = bot[i],
        nn = nrm[i];
      marks.push(
        M.line([vadd(e, vmul(nn, -6)), vadd(e, vmul(nn, -26 - 6 * t))], {
          key: `silhouette.chest.${t}`,
          w: 2.6,
          p: 0.55,
          seed: 8810 + t,
          hand: 0.6,
        }),
      );
    }
  }
  if (opts.wax) {
    const ws = clampW(P.s);
    marks.push(
      ...zigEdge(bot, cen, 2 * PER, iC + 4, -0.1, 0.5, {
        seed: 8810,
        key: 'silhouette.w.belly',
        color: 'tangerine',
        w: ws,
        step: ws * 0.62,
        spacing: 15,
        p: 0.6,
      }),
    );
    marks.push(
      ...zigEdge(bot, cen, iC + 4, iE - 3, -0.1, 0.55, {
        seed: 8812,
        key: 'silhouette.w.chest',
        color: 'tangerine',
        w: ws * 0.9,
        step: ws * 0.62,
        spacing: 15,
        p: 0.6,
      }),
    );
    marks.push(
      ...zigEdge(top, cen, 1 * PER, iE - 4, -0.06, 0.48, {
        seed: 8820,
        key: 'silhouette.w.back',
        color: 'teal',
        w: ws,
        step: ws * 0.7,
        spacing: 15,
        p: 0.6,
      }),
    );
    const cap = [
      [0, -92],
      [60, -108],
      [120, -112],
      [190, -88],
      [250, -62],
      [298, -30],
      [288, -10],
      [220, -34],
      [150, -56],
      [80, -52],
      [10, -44],
    ].map(H3);
    marks.push(
      ...M.scribble(cap, {
        color: 'teal',
        w: ws * 0.85,
        gap: ws * 0.7,
        angle: 12 + P.pitch * 57,
        p: 0.6,
        seed: 8830,
        key: 'silhouette.w.head',
      }),
    );
    marks.push(
      ...M.scribble(armOutline(R3).region, {
        color: 'tangerine',
        w: 9,
        gap: 7,
        angle: 55,
        p: 0.8,
        seed: 8840,
        key: 'silhouette.w.arm',
      }),
    );
  }
  return M.xf(marks, { x: P.x, y: P.y, s: P.s, flip: P.flip, salt: 'small' + (P.seed | 0) });
}
function discZigPts(cx, cy, r, seed, keep) {
  const w = Math.max(30, r * 0.19);
  const rr = M.rng(hash4(seed, 61));
  const passes = [
    { rot: -0.2, gap: w * 0.66, jit: 0.08 },
    { rot: 0.95, gap: w * 1.5, jit: 0.2 },
    { rot: -0.72, gap: w * 1.8, jit: 0.2 },
  ];
  const all = [];
  passes.forEach((ps, pi) => {
    const ca = Math.cos(ps.rot),
      sa = Math.sin(ps.rot);
    const pts = [];
    let dir = pi % 2 === 0 ? 1 : -1;
    for (let v = -r + ps.gap * 0.3; v < r; v += ps.gap * (1 - ps.jit + 2 * ps.jit * rr())) {
      const half = Math.sqrt(Math.max(0, r * r - v * v));
      const n = 24;
      let lo = null,
        hi = null;
      for (let i = 0; i <= n; i++) {
        const u = -half + (2 * half * i) / n;
        const wx3 = cx + u * ca - v * sa,
          wy = cy + u * sa + v * ca;
        if (!keep || keep(wx3, wy)) {
          if (lo === null) lo = u;
          hi = u;
        }
      }
      if (lo === null) continue;
      const ov = 5 + 8 * rr();
      const a = lo - (lo <= -half + 1 ? ov : 0),
        c = hi + (hi >= half - 1 ? ov : 0);
      const vv = v + (rr() - 0.5) * 4;
      const P1 = [cx + a * ca - vv * sa, cy + a * sa + vv * ca],
        P2 = [cx + c * ca - vv * sa, cy + c * sa + vv * ca];
      if (dir > 0) pts.push(P1, P2);
      else pts.push(P2, P1);
      dir = -dir;
    }
    all.push(...pts);
  });
  if (all.length < 2) return all;
  const crisp = [all[0]];
  for (let i = 1; i < all.length - 1; i++) {
    const a = vunit(vsub(all[i], all[i - 1])),
      c = vunit(vsub(all[i + 1], all[i]));
    crisp.push(vsub(all[i], vmul(a, 4)), all[i], vadd(all[i], vmul(c, 4)));
  }
  crisp.push(all[all.length - 1]);
  return crisp;
}
function sunDisc(cx = 540, cy = 540, r = 90, o = {}) {
  const seed = o.seed ?? 3;
  const w = Math.max(30, r * 0.19);
  return [
    M.line(discZigPts(cx, cy, r, seed), {
      tool: 'wax',
      color: o.color ?? 'tangerine',
      w: o.w ?? w,
      p: o.p ?? 0.7,
      key: 'sun.disc',
      seed: hash4(seed, 1),
      z: -10,
      hand: 0.8,
    }),
  ];
}
function eyeClose(pose = {}) {
  const cx = pose.x ?? 540,
    cy = pose.y ?? 540,
    r = pose.r ?? 260;
  const b = cl5(pose.blink ?? 0, 0, 1);
  const look = pose.look || [0, 0];
  const seed = pose.seed ?? 3;
  const skin = pose.skin ?? 1;
  const out = [];
  const be = E9.smooth(b);
  const W = 1.28 * r;
  const yc = cy + 0.08 * r;
  const apex0 = cy - r * 1.09;
  const apex = cy - r * lerp14(1.09, -0.02, be);
  const lidY = (px) => {
    const q = (px - cx) / W;
    return apex + q * q * (yc - apex);
  };
  const rr = M.rng(hash4(seed, 62));
  const w = Math.max(30, r * 0.19);
  {
    const zpts = discZigPts(cx, cy, r, seed, (wx3, wy) => wy >= lidY(wx3));
    if (zpts.length >= 2)
      out.push(
        M.line(zpts, {
          tool: 'wax',
          color: 'tangerine',
          w,
          p: 0.7,
          key: 'eye.iris',
          seed: hash4(seed, 1),
          z: -10,
          hand: 0.8,
        }),
      );
  }
  {
    const ring2 = [];
    const a0 = 0.5 + seed * 0.3;
    for (let i = 0; i <= 26; i++) {
      const a = a0 + (i / 26) * 4.6;
      const rad = r * (0.74 + 0.05 * Math.sin(i * 1.7));
      ring2.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad]);
    }
    const vis = ring2.filter((p) => p[1] >= lidY(p[0]));
    if (vis.length >= 3)
      out.push(
        M.line(vis, {
          tool: 'wax',
          color: 'scarlet',
          w: w * 0.5,
          p: 0.35,
          key: 'eye.iris.red',
          seed: hash4(seed, 2),
          z: -9,
          alpha: 0.6,
        }),
      );
  }
  {
    const px = cx + look[0] * r * 0.12,
      py = cy + look[1] * r * 0.08;
    const Hh = r * 0.86,
      hw0 = r * 0.15;
    const pw2 = Math.max(60, r * 0.25);
    const lens = (v) => {
      const q = Math.abs(v) / Hh;
      return Math.pow(Math.max(0, 1 - q * q), 0.7);
    };
    const passes = [
      { cols: [-0.4, 0.4, -0.05], span: 0.5, w: pw2 * 1.08, key: 'eye.pupil', z: -5.5 },
      { cols: [0.3, -0.3], span: 0.68, w: pw2 * 0.92, key: 'eye.pupil.2', z: -5.4 },
      { cols: [-0.2, 0.2], span: 0.82, w: pw2 * 0.74, key: 'eye.pupil.3', z: -5.3 },
      { cols: [0.1, -0.08], span: 0.94, w: pw2 * 0.56, key: 'eye.pupil.4', z: -5.2 },
      { cols: [0], span: 1.06, w: pw2 * 0.34, key: 'eye.pupil.5', z: -5.1 },
    ];
    passes.forEach((ps, pass) => {
      const pp = [];
      const nn = 8;
      ps.cols.forEach((c, ci) => {
        const down = (ci + pass) % 2 === 0;
        for (let i = 0; i <= nn; i++) {
          const t = down ? i / nn : 1 - i / nn;
          const v = (-1 + 2 * t) * Hh * ps.span;
          const wy = py + v;
          const x = px + c * hw0 * lens(v) + (rr() - 0.5) * 2 + Math.sin(t * 5 + ci) * 1.2;
          if (wy < lidY(x)) {
            continue;
          }
          pp.push([x, wy]);
        }
      });
      if (pp.length >= 2)
        out.push(
          M.line(pp, {
            tool: 'wax',
            color: 'black',
            w: ps.w,
            p: 1,
            key: ps.key,
            seed: hash4(seed, 3 + pass * 40),
            z: ps.z,
            hand: 0.4,
          }),
        );
    });
    const hx = cx - r * 0.42,
      hy = cy - r * 0.44;
    if (hy > lidY(hx) + 20)
      out.push(
        M.line(
          [
            [hx - r * 0.05, hy + r * 0.02],
            [hx - r * 0.02, hy - r * 0.05],
            [hx + r * 0.05, hy - r * 0.04],
            [hx + r * 0.06, hy + r * 0.03],
            [hx - r * 0.02, hy + r * 0.06],
          ],
          {
            tool: 'wax',
            color: '#F5F0E3',
            w: r * 0.095,
            p: 0.95,
            key: 'eye.hi',
            seed: hash4(seed, 4),
            z: -4,
            hand: 0.4,
          },
        ),
      );
    const nf = 13;
    for (let i = 0; i < nf; i++) {
      const a = (i / nf) * PI * 2 + (rr() - 0.5) * 0.25;
      const r0 = r * (0.36 + 0.1 * rr()),
        r1 = r * (0.78 + 0.12 * rr());
      const p0 = [cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 * 1.02],
        p1 = [cx + Math.cos(a + 0.05) * r1, cy + Math.sin(a + 0.05) * r1];
      if (Math.abs(Math.cos(a)) < 0.2) continue;
      if (p1[1] < lidY(p1[0]) + 6 || p0[1] < lidY(p0[0]) + 6) continue;
      const mid = [(p0[0] + p1[0]) / 2 + (rr() - 0.5) * 8, (p0[1] + p1[1]) / 2 + (rr() - 0.5) * 8];
      out.push(
        M.line([p0, mid, p1], {
          key: `eye.fib.${i}`,
          w: 2.5,
          p: 0.5,
          color: 'light',
          hand: 0.6,
          seed: hash4(seed, 100 + i),
        }),
      );
    }
  }
  if (b < 0.02) {
    out.push(M.circle(cx, cy, r + 7, { key: 'eye.rim', w: 4.4, p: 0.92, seed: hash4(seed, 5) }));
  } else {
    const arcPts = [];
    for (let i = 0; i <= 60; i++) {
      const a = (i / 60) * PI * 2 + PI * 0.5;
      const p = [cx + Math.cos(a) * (r + 7), cy + Math.sin(a) * (r + 7)];
      if (p[1] >= lidY(p[0]) - 1) arcPts.push(p);
      else if (arcPts.length) break;
    }
    if (arcPts.length >= 2)
      out.push(M.line(arcPts, { key: 'eye.rim', w: 4.4, p: 0.9, seed: hash4(seed, 5) }));
    else
      out.push(
        M.line(
          [
            [cx - 4, cy + 4],
            [cx + 4, cy + 4],
          ],
          { key: 'eye.rim', w: 3, p: 0.5, seed: hash4(seed, 5), alpha: 0 },
        ),
      );
  }
  const lidPts = [];
  for (let i = 0; i <= 18; i++) {
    const px = cx - W + (2 * W * i) / 18;
    lidPts.push([px, lidY(px)]);
  }
  out.push(M.line(lidPts, { key: 'eye.lid', w: 7, p: 0.95, color: 'deep', seed: hash4(seed, 6) }));
  out.push(
    M.line(lidPts.map((p, i) => [p[0] + 4, p[1] - 8 - 3 * Math.sin(i)]).slice(2, 16), {
      key: 'eye.lid2',
      w: 3,
      p: 0.5,
      color: 'light',
      seed: hash4(seed, 7),
    }),
  );
  {
    const lo = [];
    for (let i = 0; i <= 14; i++) {
      const px = cx - W * 0.98 + (2 * W * 0.98 * i) / 14;
      const q = (px - cx) / W;
      lo.push([px, yc + (1 - q * q) * r * 1.02]);
    }
    out.push(M.line(lo, { key: 'eye.lower', w: 4.4, p: 0.8, seed: hash4(seed, 8) }));
  }
  {
    const by = apex0 + be * r * 0.16 - r * 0.3;
    const bp7 = [];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const px = cx - W * 1.05 + 2 * W * 1.05 * t;
      const q = (px - cx) / (W * 1.05);
      bp7.push([px, by + q * q * r * 0.62 + t * 0.3 * r * 0.22]);
    }
    out.push(M.line(bp7, { key: 'eye.brow', w: 9, p: 0.92, color: 'deep', seed: hash4(seed, 9) }));
  }
  if (skin > 0) {
    const put = (sx, sy, sz, rot, k2, tail) => {
      if (sx < 26 || sx > 1054 || sy < 26 || sy > 1054) return;
      const a0 = PI + 0.35 + rot,
        a1 = PI * 2 - 0.35 + rot;
      out.push(
        M.arc(sx, sy, sz, a0, a1, {
          key: `eye.sc.${k2}`,
          w: 2.8,
          p: 0.5,
          color: 'light',
          seed: hash4(seed, 300 + k2),
          hand: 0.6,
        }),
      );
      if (tail) {
        const ta = a1 + 0.05;
        out.push(
          M.line(
            [
              [sx + Math.cos(ta) * sz, sy + Math.sin(ta) * sz],
              [sx + Math.cos(ta) * sz * 1.5 + 3, sy + Math.sin(ta) * sz * 1.5 + 5],
            ],
            {
              key: `eye.sc.${k2}t`,
              w: 2.4,
              p: 0.45,
              color: 'light',
              seed: hash4(seed, 340 + k2),
              hand: 0.5,
            },
          ),
        );
      }
    };
    let k = 0;
    const sc = (x, y, size) => put(x, y, size, (rr() - 0.5) * 1.6, k++, rr() < 0.3);
    const patch = (x0, y0, rows, per, size, tilt) => {
      for (let ro = 0; ro < rows; ro++)
        for (let c = 0; c < per - (ro % 2); c++) {
          if (rr() < 0.18) continue;
          const z = size * (0.8 + 0.45 * rr());
          sc(
            x0 + (c + (ro % 2) * 0.5) * size * 1.55 + (rr() - 0.5) * 5,
            y0 + ro * size * 0.85 + (rr() - 0.5) * 5 + c * tilt,
            z,
          );
        }
    };
    patch(cx - W - r * 0.42, yc - r * 0.05, 3, 3, 19, 4);
    patch(cx + W + r * 0.1, yc - r * 0.1, 3, 3, 16, -5);
    patch(cx - r * 0.5, cy + r * 1.36, 2, 4, 17, 2);
    patch(cx + r * 0.25, apex - r * 0.58, 2, 3, 20, -3);
    const browY = (px) => {
      const q = (px - cx) / (W * 1.05),
        t = (px - (cx - W * 1.05)) / (2 * W * 1.05);
      return apex0 + be * r * 0.16 - r * 0.3 + q * q * r * 0.62 + t * 0.3 * r * 0.22;
    };
    for (const sgn of [-1, 1]) {
      const bundles = [
        [0.6 + rr() * 0.04, 3],
        [0.8 + rr() * 0.04, 2],
      ];
      let ci = 0;
      for (const [t0, n] of bundles) {
        for (let j = 0; j < n; j++) {
          const t = t0 + j * (0.028 + 0.012 * rr());
          const px = cx + sgn * W * t * 1.02;
          const y0 = lidY(px) - 8,
            yb = browY(px) + 12;
          const gap = y0 - yb;
          if (gap < 26) continue;
          const len = gap * (0.4 + 0.6 * rr()),
            ang = (rr() - 0.5) * 0.52;
          const x1 = px + Math.sin(ang) * len + sgn * 6,
            y1 = y0 - Math.cos(ang) * len;
          out.push(
            M.line(
              [
                [px, y0],
                [lerp14(px, x1, 0.5) + sgn * (7 + 5 * rr()), lerp14(y0, y1, 0.5)],
                [x1, y1],
              ],
              {
                key: `eye.cr.${sgn > 0 ? 'r' : 'l'}${ci++}`,
                w: 2.8,
                p: 0.6,
                seed: hash4(seed, 700 + ci + (sgn > 0 ? 20 : 0)),
                hand: 0.5,
              },
            ),
          );
        }
      }
    }
    for (const sgn of [-1, 1]) {
      const q = [],
        ai = sgn < 0 ? 0 : 1;
      const r0 = W * 1.04 + 8;
      const a0 = sgn < 0 ? PI + 0.06 : -0.06,
        span = 0.85;
      for (let j = 0; j <= 6; j++) {
        const t = j / 6,
          a = a0 + (sgn < 0 ? span : -span) * t;
        q.push([
          cx + Math.cos(a) * r0 + sgn * 6,
          yc + Math.sin(a) * r0 * 0.98 - r * 0.02 + Math.sin(t * 3 + ai) * 4,
        ]);
      }
      if (q.every((p2) => p2[1] > 34 && p2[1] < 1046 && p2[0] > 20 && p2[0] < 1060))
        out.push(
          M.line(q, {
            tool: 'wax',
            color: sgn < 0 ? 'teal' : 'deep',
            w: 44,
            p: 0.45,
            key: `eye.skin.${ai}`,
            seed: hash4(seed, 500 + ai),
            z: -11,
            alpha: skin,
          }),
        );
    }
  }
  return out;
}
var REEL = [
  ['walk', 24],
  ['roar', 34],
  ['tinyArms', 36],
  ['sniff', 30],
  ['tilt', 24],
  ['stare', 48],
];
var REEL_LEN = REEL.reduce((a, [, l]) => a + l, 0);
var eyeSheet = () => eyeClose({ x: 540, y: 540, r: 260 });
var smallSheet = () => {
  const out = [];
  [0, 1, 2, 3].forEach((i) => {
    const p = [actions12.stare(0), actions12.tilt(9), actions12.roar(14), actions12.walk(6)][i];
    out.push(...smallTrex({ ...p, x: (i % 2) * 540 + 260, y: Math.floor(i / 2) * 540 + 460, s: 0.5 }));
  });
  return out;
};
var _kit2 = {
  visibleRuns,
  bellyY,
  clipEdge,
  crSample,
  at: at3,
  sub,
  rev,
  sharp,
  edgeHatch,
  zigEdge,
  ln,
  stroke,
  mixPose,
  bumpEnv,
  seg,
  sq,
  vadd,
  vsub,
  vmul,
  vlen,
  vunit,
  vleft,
  vmix,
  vrot,
  lerp: lerp14,
  cl: cl5,
};

// still-here/creatures/raptor.js
var {
  visibleRuns: visibleRuns2,
  clipEdge: clipEdge2,
  crSample: crSample2,
  at: at4,
  sub: sub2,
  rev: rev2,
  sharp: sharp2,
  edgeHatch: edgeHatch2,
  zigEdge: zigEdge2,
  ln: ln2,
  stroke: stroke2,
  sq: sq2,
  vadd: vadd2,
  vsub: vsub2,
  vmul: vmul2,
  vlen: vlen2,
  vunit: vunit2,
  vleft: vleft2,
  vmix: vmix2,
  vrot: vrot2,
  lerp: lerp15,
  cl: cl6,
} = _kit2;
var E10 = M.ease;
var PI2 = Math.PI;
var hash5 = M.hash;
var SIZE3 = { w: 220, h: 135 };
var TAIL_SEG2 = 17;
var TAIL_UP2 = [17, 13, 9.5, 6.5, 4, 1.5];
var TAIL_DN2 = [14, 10.5, 7.5, 5, 3, 1.5];
var TAIL_REST2 = [0.08, 0.06, 0.04, 0, -0.03];
var R02 = [-8, -106];
var TORSO2 = [
  [-8, -106, 20, 18],
  [26, -111, 26, 25],
  [58, -106, 19, 21],
];
var NECK_H2 = [-0.75, -0.35, -0.05];
var NECK_SEG2 = 15;
var NECK_UP3 = [12, 9.5, 8.5];
var NECK_DN2 = [14, 10.5, 9];
var SKULL2 = [
  [-6, -6],
  [6, -14],
  [22, -16],
  [38, -11],
  [50, -5],
  [55, 0],
];
var LIP_U2 = [
  [55, 0],
  [46, 4],
  [30, 5],
  [14, 5],
  [4, 3],
];
var LIP_L2 = [
  [8, 8],
  [26, 9],
  [44, 9],
  [54, 6],
];
var JAW_B2 = [
  [56, 9],
  [48, 15],
  [30, 18],
  [12, 16],
  [1, 11],
];
var HINGE2 = [8, 6];
var EYE2 = [27, -5.5];
var L13 = 52;
var L23 = 54;
var L32 = 34;
var TOE2 = 17;
var DUTY3 = 0.36;
var DEF8 = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  seed: 1,
  phase: 0,
  stride: 1,
  sl: 170,
  bob: 0,
  pitch: 0,
  head: 0,
  jaw: 0.5,
  tail: 0,
  neck: 0,
  leap: 0,
  fl: 0,
  wind: 1,
  hue: 0,
  blink: 0,
  detail: 1,
  wax: 1,
};
var norm5 = (p) => ({ ...DEF8, ...p });
var PALETTES = [
  { back: 'tangerine', belly: 'marigold', tips: ['umber', 'tangerine', 'umber'], head: 'tangerine' },
  // no scarlet: scarlet first appears at the comet (S6, f600)
  { back: 'umber', belly: 'marigold', tips: ['marigold', 'tangerine', 'marigold'], head: 'umber' },
  { back: 'marigold', belly: 'tangerine', tips: ['teal', 'deep', 'teal'], head: 'tangerine' },
];
function footState4(p, cx, P) {
  p = ((p % 1) + 1) % 1;
  const SL = P.sl;
  const half = (SL * DUTY3) / 2;
  let x, h, a;
  if (p < DUTY3) {
    const q = p / DUTY3;
    x = cx + half - SL * p;
    h = 0;
    a = 0.55 + 0.6 * E10.smooth((q - 0.7) / 0.3);
  } else {
    const u = (p - DUTY3) / (1 - DUTY3);
    x = cx - half + 2 * half * E10.inOutSine(u);
    const ph = Math.sin(PI2 * Math.pow(u, 0.8));
    h = 40 * ph;
    a = lerp15(1.25, 0.55, E10.smooth(u * 1.15)) + 0.2 * ph;
  }
  const st = P.stride;
  return { x: lerp15(cx, x, st), h: h * st, a: lerp15(0.5, a, st) };
}
function leapFeet(u, near) {
  const K = near
    ? [
        [-22, -10, 0.5],
        [84, -46, 0.16],
        [74, -9, 0.5],
      ]
    : [
        [-48, -34, 0.9],
        [62, -30, 0.3],
        [50, -11, 0.5],
      ];
  const t = u < 0.5 ? E10.inOut(u / 0.5) : E10.inOut((u - 0.5) / 0.5);
  const A = u < 0.5 ? K[0] : K[1],
    B = u < 0.5 ? K[1] : K[2];
  return { x: lerp15(A[0], B[0], t), by: lerp15(A[1], B[1], t), a: lerp15(A[2], B[2], t) };
}
function rig6(P) {
  const seedv = ((P.seed * 2654435761) >>> 0) / 4294967296;
  const lp = P.leap;
  const tail = [[R02[0], R02[1]]];
  for (let i = 0; i < 5; i++) {
    const bend = P.tail * (0.4 + 0.15 * i);
    const h = PI2 + TAIL_REST2[i] + bend + (seedv - 0.5) * 0.03;
    tail.push([tail[i][0] + Math.cos(h) * TAIL_SEG2, tail[i][1] + Math.sin(h) * TAIL_SEG2]);
  }
  const C2 = [TORSO2[2][0], TORSO2[2][1]];
  const neck = [C2];
  let hEnd = 0;
  for (let i = 0; i < 3; i++) {
    const h = NECK_H2[i] + P.neck * (i + 1) * 0.5;
    hEnd = h;
    neck.push([neck[i][0] + Math.cos(h) * NECK_SEG2, neck[i][1] + Math.sin(h) * NECK_SEG2]);
  }
  const ctrl = [];
  for (let i = 5; i >= 0; i--) ctrl.push([tail[i][0], tail[i][1], TAIL_UP2[i], TAIL_DN2[i]]);
  ctrl[5] = [R02[0], R02[1], TORSO2[0][2], TORSO2[0][3]];
  ctrl.push(TORSO2[1].slice(), TORSO2[2].slice());
  for (let i = 1; i < neck.length; i++)
    ctrl.push([neck[i][0], neck[i][1], NECK_UP3[i - 1], NECK_DN2[i - 1]]);
  const pit = P.pitch;
  for (const c of ctrl) {
    const q = vrot2([c[0], c[1]], pit, R02);
    c[0] = q[0];
    c[1] = q[1] + P.bob;
  }
  const PER = 4;
  const S = crSample2(ctrl, PER);
  const N = S.length;
  const cen = [],
    top = [],
    bot = [],
    nrm = [];
  for (let i = 0; i < N; i++) {
    const a = S[Math.max(0, i - 1)],
      b = S[Math.min(N - 1, i + 1)];
    const tg = vunit2([b[0] - a[0], b[1] - a[1]]),
      nl = vleft2(tg);
    cen.push([S[i][0], S[i][1]]);
    nrm.push(nl);
    top.push([S[i][0] + nl[0] * S[i][2], S[i][1] + nl[1] * S[i][2]]);
    bot.push([S[i][0] - nl[0] * S[i][3], S[i][1] - nl[1] * S[i][3]]);
  }
  const Eh = [ctrl[ctrl.length - 1][0], ctrl[ctrl.length - 1][1]];
  const thetaH = 0.05 + P.head + 0.5 * (hEnd - NECK_H2[2]) + pit * 0.5;
  const H3 = (p) => {
    const q = vrot2(p, thetaH);
    return [Eh[0] + q[0], Eh[1] + q[1]];
  };
  const jawAng = P.jaw * 0.75;
  const J = (p) => H3(vrot2(p, jawAng, HINGE2));
  const hipS = at4(cen, 5.4 * PER);
  const Hip = [hipS[0] + 6, hipS[1] + 10];
  const legs = ['near', 'far'].map((which) => {
    const far = which === 'far';
    let bx, by, a;
    const st = footState4(P.phase + (far ? 0.5 : 0), far ? -8 : 10, P);
    bx = st.x;
    by = -7 - st.h;
    a = st.a;
    if (lp > 0) {
      const lf = leapFeet(lp, !far);
      const w = E10.smooth(cl6(lp / 0.12, 0, 1)) * (1 - E10.smooth(cl6((lp - 0.88) / 0.12, 0, 1)));
      bx = lerp15(bx, lf.x, w);
      by = lerp15(by, lf.by, w);
      a = lerp15(a, lf.a, w);
    }
    const ankle = [bx - Math.cos(a) * L32, by - Math.sin(a) * L32];
    const hp = far ? [Hip[0] - 4, Hip[1] + 2] : Hip;
    const knee = M.iso.ik2(hp, ankle, L13, L23, 1);
    return { which, hp, knee, ankle, ball: [bx, by], a };
  });
  const sh0 = at4(cen, 7.3 * PER),
    shN = nrm[Math.round(7.3 * PER)];
  const shoulder = [sh0[0] - shN[0] * 7, sh0[1] - shN[1] * 7];
  const reach = lp > 0 ? 0.95 : 0.7 + 0.1 * Math.sin(P.fl);
  const aang = lp > 0 ? lerp15(0.8, -0.45, E10.smooth(lp)) : 0.72 + 0.16 * Math.sin(P.fl * 1.3);
  const AL1 = 25,
    AL2 = 22;
  const wrist = [
    shoulder[0] + Math.cos(aang + pit) * lerp15(12, AL1 + AL2 - 1, reach),
    shoulder[1] + Math.sin(aang + pit) * lerp15(12, AL1 + AL2 - 1, reach),
  ];
  const elbow = M.iso.ik2(shoulder, wrist, AL1, AL2, -1);
  return {
    P,
    S,
    N,
    PER,
    cen,
    top,
    bot,
    nrm,
    ctrl,
    Eh,
    thetaH,
    H: H3,
    J,
    jawAng,
    Hip,
    legs,
    shoulder,
    elbow,
    wrist,
    tail: ctrl.slice(0, 6),
    seedv,
    aang,
  };
}
function streamer(base, ang, len, o = {}) {
  const pts = [base];
  const fl = o.flutter ?? 0.2,
    ph = o.phase ?? 0,
    curl = o.curl ?? 0;
  let p = base;
  for (let i = 1; i <= 4; i++) {
    const t = i / 4;
    const a = ang + curl * t + fl * Math.sin(ph + t * 3.1) * t;
    p = [p[0] + Math.cos(a) * len * 0.25, p[1] + Math.sin(a) * len * 0.25];
    pts.push(p);
  }
  return pts;
}
function raptor(pose = {}) {
  const P = norm5(pose);
  const R3 = rig6(P);
  const marks = build6(R3);
  return M.xf(marks, { x: P.x, y: P.y, s: P.s, flip: P.flip, salt: 'rap' + (P.seed | 0) });
}
function build6(R3) {
  const P = R3.P,
    out = [];
  const { N, PER, cen, top, bot, nrm, H: H3, J } = R3;
  const sd = P.seed | 0;
  const pal = PALETTES[((P.hue % 3) + 3) % 3];
  const push = (...m) => {
    for (const x of m) if (x) out.push(x);
  };
  const iR = 5 * PER,
    iC = 7 * PER,
    iE = N - 1;
  const fl = P.fl,
    wind = P.wind;
  const near = R3.legs[0],
    far = R3.legs[1];
  {
    const lipAt = (arr, x) => {
      for (let i = 0; i < arr.length - 1; i++) {
        const a = arr[i],
          b = arr[i + 1];
        if ((x - a[0]) * (x - b[0]) <= 0) return lerp15(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1));
      }
      return arr[arr.length - 1][1];
    };
    const tu = [];
    const n = 6;
    for (let i = 0; i < n; i++) {
      const x0 = 52 - (i * 36) / n,
        x1 = 52 - ((i + 1) * 36) / n,
        xm = (x0 + x1) / 2;
      if (i === 0) tu.push(H3([x0, lipAt(LIP_U2, x0)]));
      tu.push(H3([xm, lipAt(LIP_U2, xm) + 8 - i * 0.6]), H3([x1, lipAt(LIP_U2, x1)]));
    }
    push(stroke2(tu, 'rap.teeth.u', { w: 2.4, p: 0.75 }));
    if (P.jaw > 0.15) {
      const tl = [];
      for (let i = 0; i < 5; i++) {
        const x0 = 50 - (i * 32) / 5,
          x1 = 50 - ((i + 1) * 32) / 5,
          xm = (x0 + x1) / 2;
        if (i === 0) tl.push(J([x0, lipAt(LIP_L2, x0)]));
        tl.push(J([xm, lipAt(LIP_L2, xm) - 7]), J([x1, lipAt(LIP_L2, x1)]));
      }
      push(stroke2(tl, 'rap.teeth.l', { w: 2.3, p: 0.72, reveal: [0, cl6(P.jaw * 3, 0, 1)] }));
    }
  }
  {
    const ec = H3(EYE2);
    const b = P.blink;
    if (b < 0.8) {
      push(
        M.ellipse(ec[0], ec[1], 4.2, Math.max(1.2, 4.2 * (1 - 0.9 * b)), {
          rot: R3.thetaH,
          key: 'rap.eye',
          w: 2.6,
          p: 0.85,
          seed: 5001,
        }),
      );
      push(
        M.dot(ec[0] + 0.9, ec[1] + 0.5, 2.5 * (1 - 0.6 * b), { key: 'rap.pupil', p: 1, seed: 5002 }),
      );
    } else
      push(
        ln2([vadd2(ec, [-6, 1]), vadd2(ec, [0, 3]), vadd2(ec, [6, 1])], 'rap.eye', 5001, {
          w: 2.8,
          p: 0.8,
        }),
      );
    push(
      stroke2([H3([18, -12.5]), H3([27, -13.5]), H3([35, -9.5])], 'rap.brow', {
        w: 4.2,
        p: 0.95,
        color: 'deep',
        seed: 5003,
      }),
    );
    const ns = H3([49, -6.5]);
    push(M.dot(ns[0], ns[1], 2.2, { key: 'rap.nostril', p: 1, seed: 5004 }));
  }
  const bel = sub2(bot, 0, iC + 3);
  let nearPath = null;
  {
    const leg = (lg, far2) => {
      const { hp, knee, ankle, ball } = lg;
      const d1 = vunit2(vsub2(knee, hp)),
        d2 = vunit2(vsub2(ankle, knee)),
        d3 = vunit2(vsub2(ball, ankle));
      const n1 = vleft2(d1),
        n2 = vleft2(d2),
        n3 = vleft2(d3);
      const nK = vunit2(vadd2(n1, n2)),
        nA = vunit2(vadd2(n2, n3));
      const k = far2 ? 0.85 : 1;
      const tp = (t) => vadd2(hp, vmul2(vsub2(knee, hp), t));
      const sp = (t) => vadd2(knee, vmul2(vsub2(ankle, knee), t));
      const L = [
        vadd2(tp(-0.4), vmul2(n1, 17 * k)),
        vadd2(tp(0.1), vmul2(n1, 19 * k)),
        vadd2(tp(0.55), vmul2(n1, 14 * k)),
        vadd2(knee, vmul2(nK, 10 * k)),
        vadd2(sp(0.5), vmul2(n2, 7 * k)),
        vadd2(ankle, vmul2(nA, 5.5 * k)),
        vadd2(ball, vmul2(n3, 4.6)),
      ];
      const Rr = [
        vadd2(tp(-0.4), vmul2(n1, -16 * k)),
        vadd2(tp(0.1), vmul2(n1, -18 * k)),
        vadd2(tp(0.55), vmul2(n1, -13 * k)),
        vadd2(knee, vmul2(nK, -9 * k)),
        vadd2(sp(0.5), vmul2(n2, -7 * k)),
        vadd2(ankle, vmul2(nA, -6.5 * k)),
        vadd2(ball, vmul2(n3, -4.6)),
      ];
      const td = vunit2(vrot2(d3, -0.3));
      const T = (f, s2) => vadd2(ball, vadd2(vmul2(td, f), vmul2(vleft2(td), s2)));
      const toes = [
        T(6, 3),
        ...sharp2(T(TOE2 + 3, 2), td),
        T(9, -1),
        ...sharp2(T(TOE2 + 1, -3), td),
        T(4, -4.6),
      ];
      const cf = clipEdge2(L, bel),
        cb = clipEdge2(Rr, bel);
      return {
        path: [cf.cross, ...cf.rest, ...toes, ...rev2(cb.rest), cb.cross],
        td,
        ball,
        F: cf.cross,
        B: cb.cross,
        L,
        Rr,
      };
    };
    const lf = leg(far, true),
      ln_ = leg(near, false);
    nearPath = ln_;
    visibleRuns2(lf.path, ln_.path, 4).forEach((rp2, ri) =>
      push(
        ln2(rp2, ri ? `rap.legfar.${ri}` : 'rap.legfar', 5100 + ri * 3, {
          w: 2.8,
          p: 0.68,
          color: 'light',
          hand: 0.8,
          z: -1,
        }),
      ),
    );
    for (const [tag, o2] of [
      ['near', ln_],
      ['far', lf],
    ]) {
      const td = o2.td,
        nT = vleft2(td),
        b = o2.ball;
      const air = b[1] < -9,
        sc = (air ? 1.15 : 0.78) * (tag === 'near' ? 1 : 0.85);
      const base = vadd2(b, vadd2(vmul2(td, 5), vmul2(nT, 3)));
      const c = [
        base,
        vadd2(base, vadd2(vmul2(nT, 7 * sc), vmul2(td, 4 * sc))),
        vadd2(base, vadd2(vmul2(nT, 12 * sc), vmul2(td, 2.5 * sc))),
        vadd2(base, vadd2(vmul2(nT, 14 * sc), vmul2(td, -3 * sc))),
        vadd2(base, vadd2(vmul2(nT, 12.5 * sc), vmul2(td, -8 * sc))),
      ];
      push(
        ln2(c, tag === 'near' ? 'rap.claw' : 'rap.claw.f', 5110 + (tag === 'far' ? 1 : 0), {
          w: tag === 'near' ? (air ? 4.4 : 3.6) : 3.2,
          p: 1,
          color: 'deep',
          hand: 0.3,
        }),
      );
    }
    R3._legpaths = { near: ln_, far: lf };
  }
  const skull = SKULL2.map(H3),
    lipU = LIP_U2.map(H3),
    lipL = LIP_L2.map(J),
    jawB = JAW_B2.map(J);
  push(stroke2([...sub2(top, 0, iE - 1), ...skull, ...lipU], 'rap.back', { w: 3.3, p: 0.8 }));
  {
    const angle = J([1, 11]);
    const throat = sub2(bot, iC + 1, iE - 1).reverse();
    const belly = [];
    for (let i = iC; i >= 0; i--) {
      if (bot[i][0] > nearPath.F[0] + 2) belly.push(bot[i]);
      else break;
    }
    const tailU = [];
    for (let i = 0; i <= iC; i++) {
      if (bot[i][0] < nearPath.B[0] - 2) tailU.push(bot[i]);
      else break;
    }
    tailU.reverse();
    push(
      stroke2([...lipL, ...jawB, angle, ...throat, ...belly, ...nearPath.path, ...tailU], 'rap.under', {
        w: 3.3,
        p: 0.8,
      }),
    );
  }
  {
    const { shoulder, elbow, wrist } = R3;
    const d2 = vunit2(vsub2(wrist, elbow)),
      fa = Math.atan2(d2[1], d2[0]);
    const armPts = [vadd2(shoulder, [0, -1]), vadd2(elbow, [0, 1.5]), wrist];
    push(ln2(armPts, 'rap.arm', 5200, { w: 4, p: 0.92, hand: 0.5 }));
    for (let j = 0; j < 2; j++) {
      const a = fa + (j ? -0.4 : 0.34);
      push(
        ln2(
          [
            wrist,
            vadd2(wrist, [Math.cos(a) * 8, Math.sin(a) * 8]),
            vadd2(wrist, [Math.cos(a) * 13, Math.sin(a) * 13 + 1.5]),
          ],
          `rap.arm.f${j}`,
          5210 + j,
          { w: 3.2, p: 0.95, hand: 0.4 },
        ),
      );
    }
    const nS = 4;
    for (let j = 0; j < nS; j++) {
      const t = 0.15 + (j / (nS - 1)) * 0.85;
      const base = vmix2(elbow, wrist, t);
      const back = lerp15(2, PI2 + 0.2, wind);
      const ang =
        back +
        (j - 1.5) * 0.2 * (0.5 + 0.5 * wind) -
        0.1 * wind * (j / (nS - 1)) +
        0.1 * Math.sin(fl * 1.2 + j * 1.1);
      const len = (58 - Math.abs(j - 1.5) * 5 - j * 2) * (0.62 + 0.38 * wind);
      const pts = streamer(base, ang, len, { flutter: 0.28, phase: fl * 1.2 + j * 1.1, curl: -0.16 });
      push(ln2(pts, `rap.fw.${j}`, 5220 + j, { w: 2.7, p: 0.7, hand: 0.7 }));
      if (P.wax > 0)
        push(
          M.line(pts.slice(2), {
            tool: 'wax',
            color: pal.tips[j % 3],
            w: 12,
            p: 0.6,
            key: `rap.wax.fw.${j}`,
            seed: 5240 + j + sd * 7,
            z: -9,
          }),
        );
    }
  }
  {
    const tip = R3.ctrl[0],
      pre = R3.ctrl[1];
    const dirAng = Math.atan2(tip[1] - pre[1], tip[0] - pre[0]);
    const nF = 5;
    for (let j = 0; j < nF; j++) {
      const spread = (j - (nF - 1) / 2) * 0.27;
      const ang = dirAng + spread + 0.06 * wind;
      const len = (58 - Math.abs(j - 2) * 6) * (0.75 + 0.25 * wind);
      const base = vmix2([pre[0], pre[1]], [tip[0], tip[1]], 0.55 + (j % 2) * 0.4);
      const pts = streamer(base, ang, len, {
        flutter: 0.22,
        phase: fl * 1.1 + j * 0.8,
        curl: 0.1 * (j - 2) * 0.5,
      });
      push(ln2(pts, `rap.ft.${j}`, 5300 + j, { w: 2.5, p: 0.62, hand: 0.7 }));
      if (P.wax > 0)
        push(
          M.line(pts.slice(1), {
            tool: 'wax',
            color: pal.tips[(j + 1) % 3],
            w: 14,
            p: 0.55,
            key: `rap.wax.ft.${j}`,
            seed: 5340 + j + sd * 5,
            z: -9,
          }),
        );
    }
    const cr = H3([2, -13]);
    for (let j = 0; j < 3; j++) {
      const a = R3.thetaH + PI2 + 0.55 - j * 0.32 + 0.12 * Math.sin(fl + j);
      push(
        ln2(
          [
            cr,
            vadd2(cr, [Math.cos(a) * 10, Math.sin(a) * 10 - 1]),
            vadd2(cr, [Math.cos(a + 0.1) * 19, Math.sin(a + 0.1) * 19 - 2]),
          ],
          `rap.crest.${j}`,
          5400 + j,
          { w: 2.4, p: 0.7 },
        ),
      );
    }
  }
  if (P.detail > 0) {
    const keep = P.detail;
    push(
      edgeHatch2(bot, cen, iR, iC + 1, {
        seed: 5501 + sd,
        key: 'rap.hb.belly',
        l0: 9,
        l1: 18,
        gap: 8.5,
        slant: 0.7,
        keep,
        spacing: 4.2,
        w: 2.3,
      }),
    );
    push(
      edgeHatch2(bot, cen, 1, iR - 2, {
        seed: 5502 + sd,
        key: 'rap.hb.tail',
        l0: 5,
        l1: 10,
        gap: 9,
        slant: 0.5,
        keep: keep * 0.8,
        spacing: 4.2,
        w: 2.2,
      }),
    );
    const lp = R3._legpaths.near;
    push(
      edgeHatch2(lp.Rr.slice(0, 4), lp.L.slice(0, 4), 0.1, 2.5, {
        seed: 5503 + sd,
        key: 'rap.hb.thigh',
        l0: 7,
        l1: 13,
        gap: 8.5,
        slant: -0.4,
        keep,
        spacing: 22,
        w: 2.3,
      }),
    );
  }
  if (P.wax > 0) {
    const ww = 17;
    push(
      zigEdge2(top, cen, 1.2 * PER, iE - 4, -0.08, 0.68, {
        seed: 5601 + sd,
        key: 'rap.wax.back',
        color: pal.back,
        w: ww,
        step: ww * 0.42,
        spacing: 4.2,
        p: 0.62,
        lift: [4, 6],
      }),
    );
    push(
      zigEdge2(bot, cen, iR - 2, iC + 3, -0.1, 0.62, {
        seed: 5602 + sd,
        key: 'rap.wax.belly',
        color: pal.belly,
        w: ww * 0.9,
        step: ww * 0.42,
        spacing: 4.2,
        p: 0.55,
        lift: [4, 6],
      }),
    );
    const hp = [
      [0, -12],
      [22, -15],
      [44, -9],
      [52, -2],
      [40, -2],
      [20, -4],
      [4, -3],
    ].map(H3);
    push(
      M.scribble(hp, {
        color: pal.head,
        w: 9,
        gap: 6.5,
        angle: 12,
        p: 0.6,
        seed: 5610 + sd,
        key: 'rap.wax.head',
      }),
    );
  }
  return out;
}
var actions13 = {
  /** 12-f sprint cycle held on twos (6 drawings). opts: sl (stride length in local u), power */
  sprint(k, o = {}) {
    const kq = sq2(k);
    const ph = (((kq % 12) + 12) % 12) / 12;
    const c = (lag, m = 1) => Math.cos(4 * PI2 * (ph - lag)) * m;
    return {
      phase: ph,
      stride: 1,
      sl: o.sl ?? 170,
      bob: 6 * c(0.18) * (o.power ?? 1),
      pitch: 0.16 + 0.03 * c(0.1),
      head: -0.08 + 0.08 * c(0.2),
      neck: 0.05 * c(0.15),
      tail: 0.1 + 0.06 * c(0.28),
      jaw: 0.55 + 0.12 * c(0.1),
      fl: kq * 1.15,
      wind: 1,
    };
  },
  /** 18-f pounce: crouch (0-3), launch, tucked claws-forward apex, landing. leap goes 0..1 */
  leap(k, o = {}) {
    const u = cl6(k / 18, 0, 1);
    const arc3 = 4 * u * (1 - u);
    return {
      phase: 0,
      stride: 1,
      sl: o.sl ?? 170,
      leap: u,
      pitch: lerp15(0.12, -0.32, E10.smooth(u)) + 0.35 * E10.smooth((u - 0.6) / 0.4),
      bob: (u < 0.15 ? 8 * (1 - u / 0.15) : 0) - 8 * arc3,
      head: lerp15(-0.1, 0.2, u),
      tail: lerp15(0.1, 0.35, arc3),
      jaw: 0.5 + 0.5 * arc3,
      fl: k * 0.9,
      wind: 0.6 + 0.4 * (1 - arc3),
    };
  },
  /** 40-f standing breath with a head twitch (for the moment before the sprint) */
  idle(k) {
    const kk = ((k % 40) + 40) % 40;
    const b = Math.sin((kk / 40) * PI2 * 2);
    return {
      phase: 0,
      stride: 0,
      bob: 1.2 * b,
      pitch: 0.04,
      head: 0.1 * Math.sin((kk / 40) * PI2 * 4),
      jaw: 0.1 + 0.04 * Math.max(0, b),
      tail: 0.04 * Math.sin(kk / 9),
      fl: kk * 0.3,
      wind: 0.2,
      blink: kk >= 30 && kk < 34 ? [0, 0.8, 1, 0.4][kk - 30] : 0,
    };
  },
};
actions13.sprint.len = 12;
actions13.leap.len = 18;
actions13.idle.len = 40;
function pack(k, n = 3, seed = 1, o = {}) {
  const dir = o.dir ?? 1,
    out = [];
  for (let i = 0; i < n; i++) {
    const r = M.rng(hash5(seed, i, 91));
    const rr = [r(), r(), r(), r(), r()];
    const s = (o.s ?? 1.7) * (0.9 + 0.1 * i + 0.05 * rr[0]);
    const speed = (o.speed ?? 21) * (0.92 + 0.16 * rr[1]);
    const x0 = (o.x0 ?? (dir > 0 ? -230 : 1310)) - dir * (i * (150 + 60 * rr[2]));
    const baseY = (o.y ?? 880) + (i - (n - 1) / 2) * 34;
    const leapAt = (o.leapAt ?? [20, 32, 44])[i % 3] + Math.round(rr[3] * 4);
    const lu = (k - leapAt) / 18;
    const leaping = lu > 0 && lu < 1 && o.leaps !== false;
    const arc3 = leaping ? 4 * lu * (1 - lu) : 0;
    const boost = leaping ? 1.15 : 1;
    const leapDone = cl6((k - leapAt) / 18, 0, 1);
    const x = x0 + dir * speed * (k + 0.15 * 18 * leapDone);
    const sl = (speed * 12) / s;
    const off = 2 * Math.floor(rr[4] * 6);
    const sp = actions13.sprint(k + off, { sl });
    const base = { ...sp, sl };
    const pose = leaping ? { ...base, ...actions13.leap(k - leapAt, { sl }), sl } : base;
    out.push({
      ...pose,
      x,
      y: baseY - arc3 * 95 * s * 0.6,
      s,
      flip: dir < 0,
      seed: 11 + i * 7 + seed * 3,
      hue: (i + seed) % 3,
      groundY: baseY,
      shadow: 1 - 0.6 * arc3,
    });
  }
  return out;
}
function packMarks(k, n = 3, seed = 1, o = {}) {
  return pack(k, n, seed, o).flatMap((p) => raptor(p));
}

// still-here/creatures/robin.js
init_engine();
var E11 = M.ease;
var TAU13 = Math.PI * 2;
var D2R = Math.PI / 180;
var cl7 = E11.clamp;
var rotp4 = (p, a, o = [0, 0]) => {
  const c = Math.cos(a),
    s = Math.sin(a),
    x = p[0] - o[0],
    y = p[1] - o[1];
  return [o[0] + x * c - y * s, o[1] + x * s + y * c];
};
var on24 = (k) => Math.floor(k / 2) * 2;
var DEF9 = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  dx: 0,
  dy: 0,
  pitch: 0.14,
  crouch: 0,
  lift: 0,
  squash: 1,
  breath: 0,
  puff: 0,
  headYaw: 0,
  headRot: 0,
  headDx: 0,
  headDy: 0,
  beak: 0,
  eye: 1,
  blink: 0,
  gazeX: 0,
  gazeY: 0,
  brow: 0,
  wingOpen: 0,
  wingFlap: 0,
  wingBlur: 0,
  wingVel: 0,
  tail: 0,
  tailBend: 0,
  tailFan: 0,
  tuck: 0,
  footX: 0,
  song: 0,
  songT: -1,
  songT2: -1,
  accents: true,
  zoom: 1,
};
var SC4 = 1;
var setScale4 = (s) => {
  SC4 = Math.max(0.5, s || 1);
};
var sw4 = () => cl7(1 + 0.16 * (SC4 - 1), 0.85, 1.5);
function bp5(pts, o = {}) {
  return M.line(pts, { ...o, w: (o.w ?? 3.2) * sw4(), p: o.p ?? 0.72 });
}
function wax(pts, color, w, p, o = {}) {
  return { tool: 'wax', color, pts, w, p, ...o };
}
var waxW4 = (w) => Math.max(8, w * Math.pow(SC4, 0.4));
var fillWax4 = (poly, o) =>
  M.scribble(poly, { ...o, w: waxW4(o.w), gap: ((o.gap ?? o.w * 0.78) * Math.pow(SC4, 0.4)) / SC4 });
function disc3(x, y, r, key2, o = {}) {
  const { hl = 0, ...rest } = o;
  const pitch = 2.3 / SC4,
    w = 3.1 * sw4();
  const turns = Math.max(1.2, (r - 1.2 / SC4) / pitch);
  const steps = Math.ceil(turns * 10);
  const a0 = 0.9;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      a = a0 + t * turns * TAU13,
      rad = Math.max(0.2, (r - 1.4 / SC4) * t);
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad * 0.96]);
  }
  const opt = { w, p: 0.92, key: key2, hand: 0.3, ...rest };
  if (!hl || r * SC4 < 5.2) return M.line(pts, opt);
  const hx = x + hl * 0.34 * r,
    hy = y - 0.4 * r,
    rh = (Math.max(1.4, 0.2 * r * SC4) + w * 0.5) / SC4;
  const pieces = [];
  let cur = [];
  for (const q of pts) {
    if (Math.hypot(q[0] - hx, q[1] - hy) < rh) {
      if (cur.length > 1) pieces.push(cur);
      cur = [];
    } else cur.push(q);
  }
  if (cur.length > 1) pieces.push(cur);
  if (!pieces.length) return M.line(pts, opt);
  return pieces.map((pc, i) => M.line(pc, { ...opt, key: i ? `${key2}.${i}` : key2 }));
}
var fillHatch2 = (poly, o) =>
  M.hatch(poly, { ...o, gap: Math.max(6, (o.gap ?? 8.5) / SC4), len: o.len ?? 30 });
function rig7(p) {
  const cy = -(58 - 13 * p.crouch) - p.lift;
  const ang = -p.pitch;
  const C2 = [0, cy];
  const chest = (q) => {
    if (q[0] <= 6) return q;
    const k = (q[0] - 6) / 46;
    return [q[0] + (p.puff * 6 + p.breath * 1.6) * k, q[1] + p.breath * 0.6 * k];
  };
  const B = (q) => {
    const r = rotp4(chest(q), ang);
    return [C2[0] + r[0], C2[1] + r[1]];
  };
  const R3 = 22 * (1 + 0.05 * p.puff);
  const Pv = [22, -18],
    Hc0 = [38, -36];
  const hr = rotp4(Hc0, p.headRot, Pv);
  const Hb = [hr[0] + p.headDx, hr[1] + p.headDy];
  const H3 = B(Hb);
  const headAng = ang + p.headRot;
  const HP = (q) => {
    const r = rotp4(q, headAng);
    return [H3[0] + r[0], H3[1] + r[1]];
  };
  const yaw = p.headYaw;
  const dir = Math.cos(yaw) >= 0 ? 1 : -1;
  const cosY = Math.abs(Math.cos(yaw));
  return { p, C: C2, ang, B, R: R3, H: H3, HP, headAng, yaw, dir, cosY, Pv };
}
function headArcs(rg) {
  const { cosY, dir } = rg;
  const g0 = 0.3 * cosY,
    g1 = 0.36 * cosY;
  const NJ = 235 * D2R;
  const chin = 52 * D2R;
  const steps = (a, b) => {
    const n = Math.max(2, Math.ceil(Math.abs(b - a) / 0.5));
    return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  };
  if (dir > 0) {
    const thetaC2 = 0.05;
    return { A: steps(NJ, TAU13 + thetaC2 - g0), B: steps(thetaC2 + g1, chin), thetaC: thetaC2 };
  }
  const thetaC = Math.PI - 0.05;
  return { A: [NJ, NJ + 0.12], B: steps(thetaC + g1 + 0, TAU13 + chin), thetaC };
}
function eyes(rg) {
  const { p, R: R3, yaw, dir } = rg;
  const out = [];
  for (const [side, phi] of [
    [1, yaw + 1.05],
    [-1, yaw - 1.05],
  ]) {
    const z = Math.sin(phi);
    if (z > 0.1) out.push({ side, z, x: 0.8 * R3 * Math.cos(phi), y: -0.12 * R3 });
  }
  return out;
}
var BEAK_L = 18;
var BODY_BACK = [
  [-36, -7],
  [-31, -19],
  [-17, -29],
  [1, -35],
  [12, -40],
];
var BODY_BELLY = [
  [57, -6],
  [58, 8],
  [50, 23],
  [34, 32],
  [10, 36],
  [-14, 33],
  [-29, 21],
  [-36, 4],
];
var BREAST = [
  [36, -16],
  [55, -14],
  [62, 4],
  [54, 24],
  [34, 31],
  [19, 8],
];
var TAIL_ROOT = [-34, -4];
var TAIL_SEG3 = [15, 16, 16];
var HIPS = { F: [-12, 30], N: [4, 31] };
function beakGeom(rg) {
  const { p, R: R3, yaw, dir } = rg;
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw);
  const bx = 0.94 * R3 * cy,
    by = 0.06 * R3;
  const open = p.beak;
  const tipx = (0.94 * R3 + BEAK_L) * cy,
    tipy = by + 1.8;
  const A1 = [bx, by - 5.6],
    A2 = [bx, by + 5.2],
    Am = [bx + 0.4 * dir, by + 0.6];
  const tipU = rotp4([tipx, tipy], -0.1 * open * dir, Am);
  const tipL = rotp4([tipx, tipy + 0.6], 0.62 * open * dir, [Am[0], Am[1] + 1]);
  return { cy, sy, bx, by, open, A1, A2, Am, tipU, tipL };
}
function beakMarks(rg) {
  const { p, R: R3, HP, dir } = rg;
  const { cy, sy, bx, by, open, A1, A2, Am, tipU, tipL } = beakGeom(rg);
  const wS = 4.5 * Math.abs(sy);
  const A1w = [A1[0] - wS * 0.5, A1[1]],
    A2w = [A2[0] + wS * 0.5, A2[1]];
  const out = [];
  if (Math.abs(sy) > 0.3 && open < 0.15) {
    out.push(
      bp5(
        [
          HP(A1w),
          HP([(A1[0] + tipU[0]) / 2, (A1[1] + tipU[1]) / 2 - 0.9]),
          HP(tipU),
          HP([(tipL[0] + A2[0]) / 2, (tipL[1] + A2[1]) / 2 + 0.6]),
          HP(A2w),
        ],
        { key: 'robin.beakU', w: 3, p: 0.8 },
      ),
    );
  } else {
    out.push(
      bp5([HP(A1w), HP([(A1[0] + tipU[0]) / 2, (A1[1] + tipU[1]) / 2 - 0.9]), HP(tipU), HP(Am)], {
        key: 'robin.beakU',
        w: 3,
        p: 0.8,
      }),
    );
    out.push(
      bp5([HP(Am), HP([(tipL[0] + A2[0]) / 2, (tipL[1] + A2[1]) / 2 + 0.6]), HP(tipL), HP(A2w)], {
        key: 'robin.beakL',
        w: 3,
        p: 0.7,
      }),
    );
  }
  const m0 = HP([bx + 3 * dir, by - 1.5]),
    m1 = HP([bx + (BEAK_L - 3) * cy, by + 1.5 + 2.2 * open]);
  out.push(wax([m0, m1], 'marigold', 9, 0.6, { key: 'robin.beakwax' }));
  return out;
}
var EYE_R = 7.8;
function pressedDot3(x, y, r, key2, seed, back, fill = false) {
  const u = (n2) => M.hash(seed, n2) / 4294967296;
  if (fill) {
    const w2 = 3,
      pitch = 2.1 * back,
      rad0 = Math.max(0.6 * back, r * back - 1.2 * back);
    const turns = Math.max(1.4, rad0 / pitch),
      steps = Math.ceil(turns * 12),
      a02 = u(9) * TAU13,
      ph = u(10) * TAU13;
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps,
        a = a02 + t * turns * TAU13,
        k = (0.12 + 0.88 * t) * (1 + 0.07 * Math.sin(2 * a + ph));
      pts.push([x + Math.cos(a) * rad0 * k, y + Math.sin(a) * rad0 * k * 0.95]);
    }
    return [M.line(pts, { key: key2, seed, w: w2, p: 0.9, hand: 0.35 })];
  }
  const D = 2 * r,
    n = D < 8.8 ? 4 : 5;
  const w = Math.max(3, D / 1.75);
  const o = Math.min(1, w * 0.12) * back,
    a0 = u(9) * TAU13;
  const out = [];
  for (let q = 0; q < n; q++) {
    const a = a0 + (q / n) * TAU13,
      d = q === 0 ? 0 : o;
    out.push(
      M.dot(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.85, 1.5, {
        key: q ? `${key2}.${q}` : key2,
        seed: M.hash(seed, q, 5),
        w: q === 0 ? w * 1.06 : w,
        p: 0.9,
      }),
    );
  }
  return out;
}
function ringShape2(seed) {
  const h = (n) => M.hash(seed, n) / 4294967296;
  return {
    ratio: 0.94 + 0.03 * h(2),
    span: ((10 + 15 * h(3)) * Math.PI) / 180,
    a0: -Math.PI / 2 - 0.25 - 0.55 * h(4),
    p1: TAU13 * h(5),
    p2: TAU13 * h(6),
    wob: 0.011 + 8e-3 * h(7),
  };
}
function ringPts(rs2, rx, ry) {
  const laps = 1 - rs2.span / TAU13,
    n = Math.max(12, Math.round(30 * laps)),
    pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = rs2.a0 - TAU13 * laps * t;
    const k =
      1 +
      rs2.wob * Math.sin(2 * a + rs2.p1) +
      rs2.wob * 0.7 * Math.sin(3 * a + rs2.p2) -
      0.03 * (t - 0.5);
    pts.push([rx * k * Math.cos(a), ry * rs2.ratio * k * Math.sin(a)]);
  }
  return pts;
}
function eyeMarks2(rg) {
  const { p, HP, headAng, dir } = rg;
  const out = [];
  eyes(rg).forEach((e, i) => {
    const r = EYE_R * p.eye;
    const c = HP([e.x, e.y]);
    const fz = 0.5 + 0.5 * e.z;
    const far = e.z < 0.3;
    if (p.blink > 0.88) {
      out.push(
        bp5([HP([e.x - r * fz, e.y + 0.5]), HP([e.x, e.y + 2.8]), HP([e.x + r * fz, e.y + 0.5])], {
          key: 'robin.eye' + i,
          w: 3,
          p: 0.8,
        }),
      );
    } else {
      const rs2 = ringShape2(M.hashStr('robin.eye' + i)),
        cr = Math.cos(headAng),
        sr = Math.sin(headAng);
      out.push(
        M.line(
          ringPts(rs2, r * fz, r * (1 - 0.9 * p.blink)).map(([x, y]) => [
            c[0] + x * cr - y * sr,
            c[1] + x * sr + y * cr,
          ]),
          { w: 2.9 * sw4(), p: 0.8, key: 'robin.eye' + i, boil: 0.6 },
        ),
      );
      if (p.blink < 0.6) {
        const gx = p.gazeX * r * 0.32 * dir,
          gy = p.gazeY * r * 0.3;
        const pc = HP([e.x + (1.2 * dir * p.eye + gx) * fz, e.y + 1 * p.eye + gy]);
        const pr = 4.9 * p.eye * (0.75 + 0.25 * fz) * (1 - 0.6 * p.blink);
        out.push(
          disc3(pc[0], pc[1], pr, 'robin.pupil' + i, {
            boil: 0.5,
            hl: p.blink < 0.25 && !far ? dir : 0,
          }),
        );
      }
    }
    if (far) return;
    if (p.brow) {
      const b0 = HP([e.x - 9 * fz, e.y - r - 3.5 - p.brow * 2]),
        b1 = HP([e.x + 9 * fz, e.y - r - 3.5 + p.brow * 3]);
      out.push(bp5([b0, b1], { key: 'robin.brow' + i, w: 2.6, p: 0.6 }));
    }
    {
      const zoom = p.zoom > 0 ? p.zoom : 1;
      const eyePx = r * SC4 * zoom;
      const rf = cl7(eyePx * 0.09, cl7(4 + 0.4 * (SC4 - 1), 4, 4.8), 12);
      const spread = Math.max(1, (2 * rf + 5) / (8.8 * SC4 * zoom));
      const FRK = [
        [-4.6, 11.4, 1],
        [4.4, 12, 0.94],
        [-0.1, 16.6, 1.05],
      ];
      FRK.forEach(([fx, fy, kf], j) => {
        const gx = (fx + 0.1) * spread - 0.1,
          gy = (fy - 13.33) * spread + 13.33;
        const q = HP([e.x + dir * gx * (0.45 + 0.55 * e.z), e.y + gy * p.eye * 0.95]);
        const rj = rf * kf;
        out.push(
          ...pressedDot3(
            q[0],
            q[1],
            rj,
            `robin.freckle.${j}${i ? 'b' : ''}`,
            M.hash(1301, j, i),
            1 / (SC4 * zoom),
            zoom > 1.25 && rj >= 5.5,
          ),
        );
      });
    }
  });
  return out;
}
function wingMarks2(rg, ghost = 0) {
  const { p } = rg;
  const open = p.wingOpen;
  const flap = cl7(p.wingFlap + ghost * p.wingVel * 0.9, -1, 1);
  const S = [9, -20];
  const phi = E11.lerp(Math.PI - 0.13, Math.PI + 1.3 * flap, open);
  const L = E11.lerp(45, 70, open) * (1 - 0.22 * open * (1 - Math.abs(flap)));
  const fw = E11.lerp(15, 25, open);
  const d = [Math.cos(phi), Math.sin(phi)],
    n = [d[1], -d[0]];
  const lp = (f, bow3 = 0) => [S[0] + d[0] * L * f + n[0] * bow3, S[1] + d[1] * L * f + n[1] * bow3];
  const feather = (f, w) => {
    const b = lp(f, -1);
    return [b[0] + n[0] * fw * w, b[1] + n[1] * fw * w];
  };
  const lead = [lp(0), lp(0.3, -2.4), lp(0.62, -2.6), lp(1)];
  const trail2 = [
    lp(1),
    feather(0.93, 0.62),
    feather(0.78, 0.92),
    feather(0.6, 1),
    feather(0.42, 0.92),
    feather(0.24, 0.72),
    lp(0.06, 0),
  ];
  const out = [];
  const key2 = 'robin.wing' + (ghost ? '.g' + ghost : '');
  const spread = open > 0.8;
  out.push(
    bp5(lead.concat(trail2.slice(1)), {
      key: key2 + '.o',
      w: ghost ? (spread ? 2.7 : 2.3) : 3 + (spread ? 1 : 0.5 * open),
      p: ghost ? (spread ? 0.6 : 0.4) : spread ? 0.85 : 0.72,
      alpha: ghost ? (spread ? 0.8 : 0.55) : 1,
    }),
  );
  if (!ghost) {
    out.push(
      bp5([lp(0.12), feather(0.42, 0.45), feather(0.8, 0.5)], { key: key2 + '.r1', w: 2.4, p: 0.5 }),
    );
    out.push(
      bp5([feather(0.3, 0.55), feather(0.6, 0.62), feather(0.9, 0.35)], {
        key: key2 + '.r2',
        w: 2.2,
        p: 0.45,
      }),
    );
    out.push(
      ...fillWax4([lead[0], lead[3], trail2[3], trail2[5]], {
        color: 'umber',
        w: 14,
        gap: 12,
        p: 0.5,
        angle: 12,
        key: key2 + '.wax',
      }),
    );
  }
  return out;
}
function tailShape(p) {
  const t0 = Math.PI - 0.02 + p.tail;
  const fan = 0.75 + 0.85 * p.tailFan;
  const pts = [TAIL_ROOT],
    ang = [];
  let a = t0;
  for (let i = 0; i < 3; i++) {
    a += (p.tailBend * (i + 1)) / 3;
    ang.push(a);
    const q = pts[i];
    pts.push([q[0] + Math.cos(a) * TAIL_SEG3[i], q[1] + Math.sin(a) * TAIL_SEG3[i]]);
  }
  const half = [6.5, 9.5 * fan, 12.5 * fan, 14.5 * fan];
  const nrm = (i) => {
    const aa = ang[Math.min(i, 2)];
    return [Math.sin(aa), -Math.cos(aa)];
  };
  const top = pts.map((q, i) => {
    const n = nrm(i);
    return [q[0] - n[0] * half[i], q[1] - n[1] * half[i]];
  });
  const bot = pts.map((q, i) => {
    const n = nrm(i);
    return [q[0] + n[0] * half[i], q[1] + n[1] * half[i]];
  });
  const ex = [Math.cos(a), Math.sin(a)];
  const notch = [(top[3][0] + bot[3][0]) / 2 - ex[0] * 4.5, (top[3][1] + bot[3][1]) / 2 - ex[1] * 4.5];
  const tipT = [top[3][0] + ex[0] * 2.5, top[3][1] + ex[1] * 2.5],
    tipB = [bot[3][0] + ex[0] * 1.5, bot[3][1] + ex[1] * 1.5];
  return { pts, top, bot, tipT, tipB, notch, a };
}
function tailMarks(rg) {
  const t = tailShape(rg.p);
  const out = [
    bp5([t.top[0], t.top[1], t.top[2], t.tipT, t.notch, t.tipB, t.bot[2], t.bot[1], t.bot[0]], {
      key: 'robin.tail',
      w: 3,
      p: 0.72,
    }),
  ];
  out.push(
    bp5(
      [
        t.pts[0],
        t.pts[1],
        t.pts[2],
        [t.pts[3][0] - Math.cos(t.a) * 2, t.pts[3][1] - Math.sin(t.a) * 2],
      ],
      { key: 'robin.tail2', w: 2.2, p: 0.42 },
    ),
  );
  out.push(
    ...fillWax4([t.top[0], t.tipT, t.tipB, t.bot[0]], {
      color: 'umber',
      w: 12,
      gap: 13,
      p: 0.45,
      angle: 0,
      key: 'robin.tailwax',
    }),
  );
  return out;
}
function legPoints(rg, tag) {
  const { p, B } = rg;
  const hip = B(HIPS[tag]);
  const ground = [(tag === 'N' ? 10 : -6) + p.footX, -0.5];
  const tucked = [hip[0] - 15, hip[1] + 20];
  const foot = [E11.lerp(ground[0], tucked[0], p.tuck), E11.lerp(ground[1], tucked[1], p.tuck)];
  const knee = M.iso.ik2(hip, foot, 19, 20, -1);
  return { hip, knee, foot };
}
function legMarks3(rg) {
  const { p } = rg;
  const out = [];
  for (const tag of ['F', 'N']) {
    const dark = tag === 'N' ? 1 : 0;
    const { hip, knee, foot } = legPoints(rg, tag);
    out.push(
      bp5([[hip[0] - 0.5, hip[1] - 3], knee, foot], {
        key: `robin.leg${tag}`,
        w: 2.8,
        p: dark ? 0.72 : 0.5,
      }),
    );
    const curl = p.tuck;
    const t1 = [foot[0] + 12 * (1 - 0.45 * curl), foot[1] + 0.3 + 5 * curl];
    const t2 = [foot[0] + 8.5 * (1 - 0.3 * curl), foot[1] - 3.4 * (1 - curl) + 3 * curl];
    const t3 = [foot[0] - 8 * (1 - 0.4 * curl), foot[1] - 0.2 + 3 * curl];
    out.push(bp5([t1, foot, t3], { key: `robin.toe${tag}a`, w: 2.6, p: dark ? 0.7 : 0.45 }));
    out.push(bp5([foot, t2], { key: `robin.toe${tag}b`, w: 2.4, p: dark ? 0.6 : 0.4 }));
  }
  return out;
}
function songMarks(rg) {
  const { p, HP, R: R3, yaw } = rg;
  const out = [];
  if (p.song <= 0) return out;
  const base = HP([(0.94 * R3 + BEAK_L + 3) * Math.cos(yaw), 2]);
  const ah = rg.headAng + (rg.dir > 0 ? 0 : Math.PI);
  [p.songT, p.songT2].forEach((age, gi) => {
    if (age < 0 || age > 14) return;
    const u = age / 14;
    for (let i = 0; i < 3; i++) {
      const r = 8 + i * 10 + 14 * E11.out(u);
      const sp = 0.5 + i * 0.09;
      out.push(
        M.arc(base[0], base[1], r, ah - sp, ah + sp, {
          w: 2.6,
          p: 0.6,
          key: `robin.song.${gi}.${i}`,
          alpha: cl7(1.25 - u, 0, 1) * p.song,
          reveal: [0, cl7(0.45 + u * 2.4 - i * 0.18, 0, 1)],
        }),
      );
    }
  });
  return out;
}
function placeAll(marks, p) {
  let all = M.merge(marks);
  if (p.squash !== 1) all = M.xf(all, { sx: 1 / Math.sqrt(p.squash), sy: p.squash });
  const sgn = p.flip ? -1 : 1;
  return M.xf(all, {
    x: p.x + sgn * p.dx * p.s,
    y: p.y + p.dy * p.s,
    s: p.s,
    flip: p.flip,
    salt: p.salt,
  });
}
function robin(pose = {}) {
  const p = { ...DEF9, ...pose };
  setScale4(p.s);
  const rg = rig7(p);
  const { B, HP, H: H3, R: R3, C: C2, ang, headAng, dir } = rg;
  const marks = [];
  const arcs = headArcs(rg);
  const ha = (a) => HP([R3 * Math.cos(a), R3 * 0.96 * Math.sin(a)]);
  const back = BODY_BACK.map(B);
  const strokeA = back.concat(arcs.A.map(ha));
  const belly = BODY_BELLY.map(B);
  const strokeB = arcs.B.map(ha).concat(belly);
  marks.push(bp5(strokeA, { key: 'robin.back', w: 3.4, p: 0.78 }));
  marks.push(bp5(strokeB, { key: 'robin.belly', w: 3.3, p: 0.75 }));
  marks.push(
    bp5(
      strokeA.slice(3).map(([x, y], i) => [x + 1.7, y - 1.2 + (i % 2) * 0.6]),
      { key: 'robin.back2', w: 2.3, p: 0.36, color: 'light', reveal: [0.1, 0.8] },
    ),
  );
  marks.push(
    bp5(
      belly.slice(0, 5).map(([x, y]) => [x + 2, y + 1.2]),
      { key: 'robin.belly2', w: 2.2, p: 0.34, color: 'light', reveal: [0.05, 0.9] },
    ),
  );
  const bodyLocal = [];
  bodyLocal.push(
    ...fillHatch2(
      [
        [-24, 21],
        [16, 27],
        [28, 33],
        [8, 38],
        [-20, 33],
      ],
      { angle: -28, gap: 7.5, len: 26, curve: 0.16, p: 0.5, key: 'robin.hb', coverage: 0.85 },
    ),
  );
  bodyLocal.push(
    ...fillWax4(
      [
        [-36, -12],
        [-28, -30],
        [0, -39],
        [18, -42],
        [20, -20],
        [-6, -12],
        [-30, -6],
      ],
      { color: 'umber', w: 15, gap: 15, p: 0.46, angle: 14, key: 'robin.back.wax', off: [-3, -2] },
    ),
  );
  bodyLocal.push(
    ...fillWax4(BREAST, {
      color: 'tangerine',
      w: 20,
      gap: 13,
      p: 0.42,
      angle: -58,
      key: 'robin.breast.u',
      off: [4, 2],
    }),
  );
  bodyLocal.push(
    ...fillWax4(
      BREAST.map(([x, y]) => [x + 1, y - 1]),
      { color: 'scarlet', w: 17, gap: 11, p: 0.62, angle: -66, key: 'robin.breast', off: [5, 3] },
    ),
  );
  const wingList = wingMarks2(rg);
  const ghosts = p.wingBlur > 0.05 ? [wingMarks2(rg, 1)] : [];
  const bodyPlaced = M.xf(M.merge(bodyLocal, wingList, ghosts, tailMarks(rg)), {
    rot: ang,
    x: C2[0],
    y: C2[1],
  });
  const blur = [];
  if (p.wingBlur > 0.05) {
    const S = B([9, -20]);
    for (let i = 0; i < 2; i++) {
      const phi0 = Math.PI + 1.3 * cl7(p.wingFlap, -1, 1) + ang;
      const a0 = phi0 + p.wingVel * (0.55 + i * 0.14),
        a1 = phi0 + p.wingVel * 0.06;
      blur.push(
        M.arc(S[0], S[1], 44 + i * 13, Math.min(a0, a1), Math.max(a0, a1), {
          w: 2.4,
          p: 0.42,
          alpha: p.wingBlur * (0.95 - i * 0.22),
          key: 'robin.blur.' + i,
        }),
      );
    }
  }
  const fx = 4 * dir;
  const headLocal = [];
  headLocal.push(
    ...fillWax4(
      [
        [fx - 2, -3],
        [fx + 15, -2],
        [fx + 17, 10],
        [fx + 3, 19],
        [fx - 9, 10],
      ],
      { color: 'scarlet', w: 13, gap: 11, p: 0.55, angle: -50, key: 'robin.face', off: [4, 3] },
    ),
  );
  headLocal.push(
    ...fillWax4(
      [
        [-17, -6],
        [-13, -19],
        [2, -22],
        [11, -15],
        [5, -8],
      ],
      { color: 'umber', w: 12, gap: 11, p: 0.45, angle: 20, key: 'robin.crown', off: [-2, -2] },
    ),
  );
  const headPlaced = M.xf(headLocal, { rot: headAng, x: H3[0], y: H3[1] });
  marks.push(bodyPlaced, headPlaced, blur, legMarks3(rg), beakMarks(rg), eyeMarks2(rg), songMarks(rg));
  return placeAll(marks, p);
}
function anchors6(pose = {}) {
  const p = { ...DEF9, ...pose };
  const rg = rig7(p);
  const { B, HP, R: R3 } = rg;
  const g = beakGeom(rg);
  const tipU = HP(g.tipU),
    am = HP(g.Am);
  const ev = eyes(rg).sort((a, b) => b.z - a.z)[0];
  const t = tailShape(p);
  const local = {
    beakTip: tipU,
    beakMid: [(tipU[0] + am[0]) / 2, (tipU[1] + am[1]) / 2 + 1.2],
    eye: ev ? HP([ev.x, ev.y]) : HP([0, -2]),
    head: rg.H,
    headTop: HP([0, -R3]),
    breast: B([50, 8]),
    feetN: legPoints(rg, 'N').foot,
    feetF: legPoints(rg, 'F').foot,
    tailTip: B([(t.tipT[0] + t.tipB[0]) / 2, (t.tipT[1] + t.tipB[1]) / 2]),
  };
  return placePoints3(local, p);
}
function placePoints3(local, p) {
  const names = Object.keys(local);
  let mk3 = [{ tool: 'bp', pts: names.map((n) => local[n]) }];
  if (p.squash !== void 0 && p.squash !== 1)
    mk3 = M.xf(mk3, { sx: 1 / Math.sqrt(p.squash), sy: p.squash });
  const sgn = p.flip ? -1 : 1;
  mk3 = M.xf(mk3, { x: p.x + sgn * p.dx * p.s, y: p.y + p.dy * p.s, s: p.s, flip: p.flip });
  const out = {};
  names.forEach((n, i) => {
    out[n] = mk3[0].pts[i];
  });
  return out;
}
function robinSilhouette(pose = {}) {
  const p = { ...DEF9, ...pose };
  setScale4(p.s);
  const rg = rig7(p);
  const { B, HP, R: R3 } = rg;
  const arcs = headArcs(rg);
  const ha = (a) => HP([R3 * Math.cos(a), R3 * 0.96 * Math.sin(a)]);
  const cy = Math.cos(rg.yaw);
  const tip = HP([(0.94 * R3 + BEAK_L) * cy, 0.06 * R3 + 1.8]);
  const A1 = HP([0.94 * R3 * cy, 0.06 * R3 - 5.6]),
    A2 = HP([0.94 * R3 * cy, 0.06 * R3 + 5.2]);
  const headTop = [];
  for (let a = TAU13 + arcs.thetaC - 0.3 * rg.cosY; a >= 235 * D2R; a -= 0.5) headTop.push(ha(a));
  headTop.push(ha(235 * D2R));
  const back = BODY_BACK.slice().reverse().map(B);
  const t = tailShape(p);
  const tail = [t.top[1], t.top[2], t.tipT, t.notch, t.tipB, t.bot[2], t.bot[1]].map(B);
  const legTube2 = (tag) => {
    const { hip, knee: k, foot: f } = legPoints(rg, tag);
    const w = 2.4;
    return [
      [hip[0] - w, hip[1] - 2],
      [k[0] - w, k[1]],
      [f[0] - w - 1.5, f[1] - 1],
      [f[0] - 3, f[1] + 0.2],
      [f[0] + 14, f[1] + 0.2],
      [f[0] + 12, f[1] - 3.4],
      [f[0] + w, f[1] - 4],
      [k[0] + w, k[1]],
      [hip[0] + w, hip[1] - 2],
    ];
  };
  const bellyBack = [
    [-36, 4],
    [-29, 21],
    [-14, 33],
  ].map(B);
  const between = B([-4, 34]);
  const front = [
    [16, 35],
    [34, 32],
    [50, 23],
    [58, 8],
    [57, -6],
  ].map(B);
  const chin = ha(52 * D2R);
  const pts = [
    tip,
    A1,
    ...headTop,
    ...back,
    ...tail,
    ...bellyBack,
    ...legTube2('F'),
    between,
    ...legTube2('N'),
    ...front,
    chin,
    A2,
  ];
  const marks = [M.loop(pts, { key: 'silhouette', w: 3.7 * sw4(), p: 0.8 })];
  if (p.accents !== false) {
    const e = eyes(rg)[0];
    if (e) {
      const c = HP([e.x, e.y]);
      marks.push(disc3(c[0], c[1], 5, 'silhouette.eye'));
    }
    marks.push(
      ...fillWax4(BREAST.map(B), {
        color: 'scarlet',
        w: 17,
        gap: 11,
        p: 0.6,
        angle: -66,
        key: 'silhouette.breast',
        off: [5, 3],
      }),
    );
  }
  return placeAll(marks, p);
}
var spr4 = (k, f = 16, d = 0.5) => E11.spring(k / 24, f, d);
var blinkAt7 = (k, at5) => {
  const d = on24(k) - on24(at5);
  return d === -2 ? 0.55 : d === 0 ? 1 : d === 2 ? 0.45 : 0;
};
var slowBlink = (k, at5) => {
  const d = on24(k) - on24(at5);
  return d === 0 ? 0.55 : d === 2 || d === 4 ? 1 : d === 6 ? 0.5 : 0;
};
var SNAPS = [5, 22, 40];
var snapAmt = (c, period = 48) => {
  let a = 0;
  for (const s0 of SNAPS) {
    const d = (((c - s0) % period) + period) % period;
    if (d < 4) a = Math.max(a, d === 0 ? 0.7 : 1);
  }
  return a;
};
var idle2 = (k) => {
  const c = ((k % 48) + 48) % 48;
  const q = on24(c);
  const sn = snapAmt(q);
  return {
    breath: Math.sin((c / 48) * TAU13),
    blink: blinkAt7(q, 34),
    headDx: 0.7 * Math.sin((c / 48) * TAU13 + 1) + 1.2 * sn,
    headYaw: 0.05 + 0.03 * Math.sin((c / 48) * TAU13) + 0.16 * sn,
    headRot: -0.05 * sn,
    tail: 0.02 * Math.sin((c / 24) * TAU13) + 0.1 * Math.sin((q / 48) * TAU13 * 3 + 1) * (0.4 + sn),
  };
};
function flutterIn(k) {
  k = cl7(k, 0, 30);
  const TD = 23;
  const u = cl7(k / TD, 0, 1);
  const eo = 1 - Math.pow(1 - u, 2.2);
  const sx = -250,
    sy = -170;
  const dx = sx * (1 - eo);
  const arc3 = -34 * Math.sin(Math.PI * u) * (1 - u);
  const dy = sy * (1 - Math.pow(u, 1.6)) + arc3;
  const flying = k < TD + 1;
  const down = Math.floor(k / 2) % 2 === 1;
  const flare = E11.smooth(cl7((k - 12) / 8, 0, 1));
  const flapB = flying ? (down ? E11.lerp(-0.62, -0.42, flare) : E11.lerp(0.9, 1, flare)) : 0;
  const bob = 4.5 * (1 - E11.smooth(cl7((k - 15) / 8, 0, 1)));
  const bodyLift = flying ? bob * (down ? 1.5 : 0) : 0;
  const lands = k - TD;
  let squash = 1,
    crouch2 = 0,
    lift = 0;
  if (lands >= 0) {
    const s = spr4(lands, 15, 0.32);
    crouch2 = 0.75 * (1 - s);
    squash = 1 - 0.2 * (1 - s);
    lift = 6 * Math.max(0, Math.sin(cl7(lands / 5, 0, 1) * Math.PI)) * (lands < 6 ? 1 : 0);
  }
  const wingOpen = flying ? 1 : E11.lerp(1, 0, E11.out(cl7(lands / 5, 0, 1)));
  return {
    dx,
    dy,
    pitch:
      E11.lerp(0.06, 0.95, flare) - (lands >= 0 ? (0.95 - 0.14) * E11.out(cl7(lands / 6, 0, 1)) : 0),
    wingOpen,
    wingFlap: flying ? flapB : 0.6 * (1 - E11.out(cl7(lands / 4, 0, 1))),
    wingBlur: flying ? 0.9 : 0,
    wingVel: flying ? (down ? 1 : -1) : 0,
    tuck: flying ? 1 - flare : 0,
    tail: flying ? -0.5 * flare - 0.1 : 0.55 * Math.max(0, 1 - lands / 5) * (lands >= 0 ? 1 : 0),
    tailFan: flare,
    tailBend: flying
      ? 0.3 * (down ? -1 : 1) * (1 - 0.6 * flare)
      : -0.3 * (1 - E11.out(cl7(lands / 8, 0, 1))),
    crouch: crouch2,
    squash,
    lift: flying ? bodyLift : lift,
    headDy: flying ? 0.6 * bodyLift : 0,
    headYaw: 0.1,
    headRot: flying ? -0.2 * flare : 0.2 * Math.max(0, 1 - lands / 6),
    beak: flying && k > 4 && k < 9 ? 0.6 : 0,
    eye: 1.1,
    breath: 0,
    blink: 0,
  };
}
function hop(k) {
  k = cl7(k, 0, 13);
  let crouch2 = 0,
    lift = 0,
    dx = 0,
    tuck = 0,
    squash = 1,
    pitch = 0.14,
    tail = 0,
    headRot = 0,
    headDy = 0,
    wingOpen = 0,
    wingFlap = 0,
    headDx = 0;
  if (k < 3) {
    const u = E11.inOut(k / 3);
    crouch2 = 0.9 * u;
    squash = 1 - 0.12 * u;
    pitch = 0.14 + 0.26 * u;
    tail = -0.2 * u;
    headRot = -0.3 * u;
    headDy = 2 * u;
  } else if (k <= 9) {
    const u = (k - 3) / 6;
    lift = 26 * 4 * u * (1 - u);
    dx = 22 * E11.out(u);
    tuck = E11.smooth(cl7(u * 3, 0, 1)) * (1 - E11.smooth(cl7((u - 0.7) / 0.3, 0, 1)));
    squash = 1 + 0.09 * Math.sin(Math.PI * cl7(u * 1.4, 0, 1));
    pitch = 0.4 - 0.3 * u;
    tail = -0.05 + 0.3 * E11.smooth(u);
    headRot = -0.25 * (1 - u);
    wingOpen = 0.35 * Math.sin(Math.PI * u) + 0;
    wingFlap = 0.7 * Math.sin(Math.PI * u * 2);
  } else {
    const s = spr4(k - 9.5, 16, 0.4);
    dx = 22 + 4 * E11.out(cl7((k - 9) / 3, 0, 1));
    crouch2 = 0.9 * (1 - s);
    squash = 1 - 0.14 * (1 - s);
    pitch = 0.14 + 0.16 * (1 - s);
    tail = 0.4 * (1 - E11.out(cl7((k - 9) / 4, 0, 1)));
    headRot = 0.2 * (1 - s);
    headDy = 2 * (1 - s);
  }
  return {
    crouch: crouch2,
    lift,
    dx,
    tuck,
    squash,
    pitch,
    tail,
    tailBend: -0.6 * tail,
    headRot,
    headDy,
    headDx,
    wingOpen,
    wingFlap,
    wingBlur: 0,
    eye: 1.05,
    headYaw: 0.08,
  };
}
hop.travel = 26;
hop.len = 14;
function headCock(k) {
  k = Math.max(0, k);
  const amt = k >= 8 ? 1 : [0.3, 1.18, 1.05, 1, 1, 1, 1, 1][k];
  const drift = 0.02 * Math.sin(k * 0.9);
  return {
    headRot: 0.66 * amt + drift,
    headYaw: 0.42 * amt,
    headDy: 4.5 * amt,
    headDx: 3 * amt,
    eye: 1 + 0.32 * amt,
    gazeY: 0.3 * amt,
    gazeX: 0.25 * amt,
    crouch: 0.1 * amt,
    pitch: 0.14 - 0.08 * amt,
    tail: 0.08 * amt,
    brow: -0.4 * amt,
    breath: Math.sin(k * 0.5) * 0.4,
  };
}
function headCockRelease(k) {
  k = cl7(k, 0, 6);
  const a = 1 - E11.outBack(k / 3.2, 1.2);
  const amt = k >= 4 ? 0 : a;
  return {
    headRot: 0.66 * amt,
    headYaw: 0.42 * amt,
    headDy: 4.5 * amt,
    headDx: 3 * amt,
    eye: 1 + 0.32 * amt,
    crouch: 0.1 * amt,
    pitch: 0.14 - 0.08 * amt,
  };
}
function stare(k) {
  k = Math.max(0, k);
  const back = k < 4 ? -Math.sin(Math.PI * (k / 4)) * 0.4 : 0;
  const u = E11.outBack(cl7((k - 3) / 4, 0, 1), 1.3);
  const hold = cl7((k - 8) / 4, 0, 1);
  const q = on24(k);
  const bl = k >= 20 ? slowBlink(k % 36, 20) : 0;
  return {
    headYaw: 0.42 * u + 0.02 * Math.sin(k * 0.31) * hold,
    headRot: -0.05 * u + 0.08 * back + 0.02 * Math.sin(k * 0.37 + 1) * hold,
    headDx:
      2 * u - 3 * (k < 4 ? Math.sin(Math.PI * (k / 4)) : 0) + (1.2 + 1.2 * Math.sin(k * 0.45)) * hold,
    headDy: 0.7 * Math.sin(k * 0.6 + 2) * hold,
    eye: 1 + 0.4 * u + 0.03 * Math.sin(q * 0.9) * hold,
    gazeX: 0,
    gazeY: 0,
    blink: bl,
    brow: 0.5 * u,
    pitch: 0.14 + 0.03 * u + 0.012 * Math.sin(k * 0.3) * hold,
    breath: Math.sin(k * 0.35) * 0.5,
    puff: 0.15 * u,
    tail: 0.05 * Math.sin(k * 0.27) * hold,
    tailBend: 0.06 * Math.sin(k * 0.27 - 0.8) * hold,
  };
}
function peck(k) {
  k = cl7(k, 0, 11);
  const raise = k < 2 ? E11.out(k / 2) : k < 4 ? 1 - E11.inOut((k - 2) / 2) : 0;
  let d = 0;
  if (k >= 2 && k < 5) d = E11.in((k - 2) / 3);
  else if (k >= 5 && k < 7) d = 1;
  else if (k >= 7) d = Math.max(0, 1 - E11.outBack(cl7((k - 7) / 4, 0, 1), 1.3) + (k >= 10 ? 0 : 0));
  const tap = k === 5 ? 0.6 : k === 6 ? 2.2 : k === 7 ? 0.8 : 0;
  return {
    pitch: 0.14 + 0.18 * raise - 0.2 * d,
    crouch: 0.22 * d,
    headRot: -0.3 * raise + 0.85 * d,
    headDx: 24 * d - 3 * raise,
    headDy: 32 * d - 2 * raise + tap,
    tail: 0.55 * d - 0.15 * raise,
    tailBend: 0.35 * d,
    dx: 10 * d,
    beak: k >= 4 && k <= 6 ? 0.35 : 0,
    headYaw: 0.05,
    eye: 1 + 0.1 * d,
  };
}
var CHIRP_AMP = [0.85, 1, 1.25];
function chirp(k, opts = {}) {
  k = cl7(k, 0, 17);
  const notes = opts.notes || [0, 6, 12];
  let open = 0,
    tilt = 0,
    hit2 = 0,
    amp = 1;
  notes.forEach((n, i) => {
    const d = k - n;
    if (d >= 0 && d < 5) {
      const a = CHIRP_AMP[i] ?? 1;
      open = Math.max(open, [0.55, 1, 1, 0.6, 0.2][d] * Math.min(1, a));
      if ([0.5, 1, 1, 0.7, 0.3][d] * a >= tilt) {
        tilt = [0.5, 1, 1, 0.7, 0.3][d] * a;
        amp = a;
      }
    }
    if (d >= 0 && d < 3) hit2 = Math.max(hit2, [1, 0.7, 0.25][d] * (CHIRP_AMP[i] ?? 1));
  });
  const ages = notes.map((n) => k - n).filter((d) => d >= 0);
  const age = ages.length ? ages[ages.length - 1] : -1,
    age2 = ages.length > 1 ? ages[ages.length - 2] : -1;
  return {
    beak: open,
    headRot: -0.34 * tilt,
    headDy: -1.5 * tilt,
    puff: 0.5 * Math.min(1.3, tilt),
    pitch: 0.14 + 0.12 * tilt,
    song: Math.min(1, 0.8 + 0.2 * amp),
    songT: age,
    songT2: age2,
    eye: 1,
    blink: k > 14 ? blinkAt7(k, 15) : 0,
    tail: 0.14 * tilt + 0.09 * hit2,
    tailBend: -0.1 * hit2,
    headYaw: 0.1,
    breath: 0,
    crouch: 0.05 * (1 - tilt),
    lift: 1.6 * hit2,
  };
}
function tailFlick(k) {
  k = cl7(k, 0, 8);
  const v =
    k < 1
      ? 0
      : k < 2
        ? 0.6
        : k < 3
          ? 1
          : k < 4
            ? 0.75
            : k < 5
              ? 0.1
              : k < 6
                ? -0.18
                : k < 7
                  ? -0.06
                  : 0;
  return { tail: 0.6 * v, tailBend: -0.35 * v, pitch: 0.14 + 0.03 * v, headYaw: 0.2 };
}
function lookAround(k) {
  k = ((k % 44) + 44) % 44;
  const keys = [
    [0, 0.1],
    [7, 0.1],
    [9, 2.35],
    [21, 2.35],
    [23, 1.05],
    [31, 1.05],
    [33, 0.1],
    [44, 0.1],
  ];
  let yaw = 0.1;
  for (let i = 0; i < keys.length - 1; i++) {
    const [k0, y0] = keys[i],
      [k1, y1] = keys[i + 1];
    if (k >= k0 && k <= k1) {
      const u = k1 - k0 <= 2 ? E11.outBack(cl7((k - k0) / (k1 - k0), 0, 1), 1.6) : 0;
      yaw = E11.lerp(y0, y1, k1 - k0 <= 2 ? u : 0);
      if (k1 - k0 > 2) yaw = y0;
      break;
    }
  }
  const dip = k >= 8 && k < 12 ? Math.sin(((k - 8) / 4) * Math.PI) * 2 : 0;
  return {
    headYaw: yaw,
    headDx: yaw > 2 ? -3 : 0,
    headRot: yaw > 2 ? -0.1 : 0,
    headDy: -dip,
    eye: 1.05,
    blink: blinkAt7(on24(k), 36),
    pitch: 0.14 + 0.02 * Math.sin((k / 44) * TAU13),
    breath: Math.sin((k / 44) * TAU13 * 2) * 0.6,
    tail: yaw > 2 ? 0.06 : 0,
  };
}
var actions14 = {
  idle: idle2,
  flutterIn,
  hop,
  headCock,
  headCockRelease,
  stare,
  peck,
  chirp,
  tailFlick,
  lookAround,
};
idle2.len = 48;
flutterIn.len = 30;
hop.len = 14;
headCock.len = 8;
headCockRelease.len = 6;
stare.len = 26;
peck.len = 12;
chirp.len = 18;
tailFlick.len = 8;
lookAround.len = 44;
var draw2 = (pose, x, y, s) => robin({ ...pose, x, y, s, salt: `${x},${y}` });
var still2 = (pose) => ({ ...pose, dx: 0, dy: 0 });
function trace() {
  const out = [];
  for (let k = 0; k <= 30; k += 3) out.push(draw2(actions14.flutterIn(k), 820, 830, 1));
  return M.merge(out);
}
function stripOf2(action, len, s = 3.4) {
  return (i, n = len) => draw2(still2(actions14[action](Math.floor((i * len) / n))), 500, 880, s);
}
var strip_hop = stripOf2('hop', 14);
var strip_headCock = stripOf2('headCock', 8);
var strip_stare = stripOf2('stare', 26);
var strip_peck = stripOf2('peck', 12);
var strip_chirp = stripOf2('chirp', 18);
var strip_look = stripOf2('lookAround', 44);
var strip_tail = stripOf2('tailFlick', 8);
function poses(name, ks, s = 2.2) {
  return M.merge(
    ks.map((k, i) => draw2(still2(actions14[name](k)), 200 + i * (880 / ks.length), 760, s)),
  );
}
function silhouette5(s = 3) {
  return robinSilhouette({ x: 540, y: 800, s });
}

// still-here/creatures/skeleton.js
init_engine();
var TAU14 = Math.PI * 2;
var E12 = M.ease;
var c012 = E12.clamp01;
var lerp16 = E12.lerp;
var H2 = (...a) => M.hash(...a) || 1;
var R2 = (...a) => M.rng(H2(...a));
var bp6 = (pts, o = {}) => M.line(pts, { w: 3.2, p: 0.68, ...o });
var wx2 = (pts, color, w, p, seed, o = {}) =>
  M.line(pts, { tool: 'wax', color, w, p, seed: H2(seed), ...o });
function clipAbove2(marks, gy) {
  const out = [];
  const vis = (p) => p[1] <= gy(p[0]);
  for (const m of marks) {
    let P = m.pts;
    if (m.closed) P = [...P, P[0]];
    if (P.every(vis)) {
      out.push(m);
      continue;
    }
    const runs = [];
    let run = [];
    const cross2 = (a, b) => {
      let lo = 0,
        hi = 1;
      for (let i = 0; i < 14; i++) {
        const t2 = (lo + hi) / 2;
        const q = [lerp16(a[0], b[0], t2), lerp16(a[1], b[1], t2)];
        if (vis(a) ? vis(q) : !vis(q)) lo = t2;
        else hi = t2;
      }
      const t = (lo + hi) / 2;
      return [lerp16(a[0], b[0], t), lerp16(a[1], b[1], t)];
    };
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      if (i === 0) {
        if (vis(p)) run.push(p);
        continue;
      }
      const a = P[i - 1];
      if (vis(a) && vis(p)) run.push(p);
      else if (vis(a) && !vis(p)) {
        run.push(cross2(a, p));
        runs.push(run);
        run = [];
      } else if (!vis(a) && vis(p)) {
        run = [cross2(a, p), p];
      }
    }
    if (run.length) runs.push(run);
    let piece = 0;
    for (const r of runs) {
      let L = 0;
      for (let i = 1; i < r.length; i++) L += Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1]);
      if (r.length < 2 || L < 5) continue;
      const c = { ...m, pts: r, closed: false, seed: H2(m.seed || 1, piece) };
      if (m.key) c.key = piece ? `${m.key}.c${piece}` : m.key;
      out.push(c);
      piece++;
    }
  }
  return out;
}
function stations(path2, n, jit, rg) {
  const L = M.path.length(path2);
  const gaps = [];
  let tot = 0;
  for (let i = 0; i < n; i++) {
    const g = 1 + (rg() - 0.5) * 2 * jit;
    gaps.push(g);
    tot += g;
  }
  const out = [0];
  let acc = 0;
  for (let i = 0; i < n; i++) {
    acc += gaps[i];
    out.push((acc / tot) * L);
  }
  return out;
}
function vertebra(x, y, w, h, ang, seed, o = {}) {
  const rg = R2(seed, 61);
  const ca = Math.cos(ang),
    sa = Math.sin(ang);
  const T = (u, v) => [x + u * ca - v * sa, y + u * sa + v * ca];
  const j = () => (rg() - 0.5) * 1.6;
  const pts = [
    T(-w / 2 + 2, -h / 2 + j()),
    T(w / 2 - 2, -h / 2 + j()),
    T(w / 2 + j(), -h / 2 + 3),
    T(w / 2 + j(), h / 2 - 3),
    T(w / 2 - 2, h / 2 + j()),
    T(-w / 2 + 2, h / 2 + j()),
    T(-w / 2 + j(), h / 2 - 3),
    T(-w / 2 + j(), -h / 2 + 3),
  ];
  const out = [M.loop(pts, { w: o.w ?? 2.5, p: o.p ?? 0.6, seed: H2(seed, 62), boil: 0.7 })];
  if (o.tick !== false) {
    const th = (o.tickH ?? 9) * (0.7 + 0.6 * rg());
    out.push(
      bp6(
        [
          T(rg() * 3 - 1.5, -h / 2),
          T((rg() - 0.3) * 4, -h / 2 - th * 0.55),
          T((rg() - 0.2) * 6, -h / 2 - th),
        ],
        { w: 2.2, p: 0.55, seed: H2(seed, 63), boil: 0.6 },
      ),
    );
  }
  if (o.down)
    out.push(
      bp6(
        [
          T(rg() * 2 - 1, h / 2),
          T((rg() - 0.5) * 3, h / 2 + o.down * 0.5),
          T((rg() - 0.3) * 4, h / 2 + o.down * (0.8 + 0.4 * rg())),
        ],
        { w: 2, p: 0.5, seed: H2(seed, 66), boil: 0.6 },
      ),
    );
  return out;
}
function vertebrae(path2, count, sz, seed, o = {}) {
  const rg = R2(seed, 64);
  const S = stations(path2, count, 0.22, rg);
  const out = [];
  for (let i = 0; i < count; i++) {
    const t = i / Math.max(1, count - 1);
    const A = M.path.at(path2, (S[i] + S[i + 1]) / 2);
    const [w, h] = sz(t);
    if (o.skip && rg() < o.skip) continue;
    out.push(
      ...vertebra(
        A[0],
        A[1] + (rg() - 0.5) * 2.5,
        w * (0.9 + 0.2 * rg()),
        h * (0.9 + 0.2 * rg()),
        A[2] + (rg() - 0.5) * 0.12,
        H2(seed, i, 65),
        {
          tickH: o.tickHFn ? o.tickHFn(t) : (o.tickH ?? 9),
          tick: o.tick,
          w: o.w,
          p: o.p,
          down: o.downFn && i % 2 === 0 ? o.downFn(t) : 0,
        },
      ),
    );
  }
  return out;
}
function boneOutline(p0, p1, wid, o = {}) {
  const dx = p1[0] - p0[0],
    dy = p1[1] - p0[1],
    L = Math.hypot(dx, dy) || 1;
  const ux = dx / L,
    uy = dy / L,
    nx = -uy,
    ny = ux;
  const a = wid / 2,
    kr = wid * (o.knob ?? 0.72),
    kr1 = wid * (o.knob1 ?? o.knob ?? 0.72);
  const P = (u, v) => [p0[0] + ux * u + nx * v, p0[1] + uy * u + ny * v];
  const sag = o.sag ?? 0.85;
  return [
    P(-kr * 0.5, kr),
    P(kr * 0.9, a * 1.05),
    P(L * 0.5, a * sag),
    P(L - kr1 * 0.9, a * 1.05),
    P(L + kr1 * 0.5, kr1),
    P(L + kr1 * 0.6, -kr1),
    P(L - kr1 * 0.9, -a * 1.05),
    P(L * 0.5, -a * sag),
    P(kr * 0.9, -a * 1.05),
    P(-kr * 0.5, -kr),
  ];
}
var boneMark = (p0, p1, wid, key2, seed, o = {}) =>
  M.loop(boneOutline(p0, p1, wid, o), {
    w: o.w ?? 3,
    p: o.p ?? 0.66,
    key: key2,
    seed: H2(seed, 5),
    boil: 0.8,
  });
function boneTint(pts, w, seed, o = {}) {
  return wx2(pts, o.color ?? 'grey', w, o.p ?? 0.24, seed, { z: o.z ?? -10, ...o.mark });
}
function spindle2(pts, color, w, p, seed, o = {}) {
  const P = M.path.smooth(pts, 33);
  return [
    [0, 1, 0.45],
    [0.12, 0.88, 0.74],
    [0.28, 0.72, 1],
  ].map(([a, b, wf], i) => {
    const i0 = Math.floor(a * 32),
      i1 = Math.max(i0 + 3, Math.ceil(b * 32));
    const m = wx2(
      P.slice(i0, i1 + 1).map(([x, y]) => [x, y + (i - 1) * 2.5]),
      color,
      Math.max(8, w * wf),
      p * (1 - 0.06 * i),
      H2(seed, i, 95),
      { z: o.z ?? -8, alpha: o.alpha },
    );
    if (o.key) m.key = i === 0 ? o.key : `${o.key}.l${i}`;
    if (o.alpha === void 0) delete m.alpha;
    return m;
  });
}
function ribPath(x0, yb, h, lean = 0, curl = 0.6, reach = 1, bend = 1) {
  const N = 48;
  let th = -Math.PI / 2 - lean;
  let x = 0,
    y = 0;
  const raw = [[0, 0]];
  const A = 5 * reach * bend;
  for (let i = 0; i < N; i++) {
    const u = (i + 0.5) / N;
    let kap = A * (0.1 + 1.55 * u * u);
    if (u > 0.74) kap += (3 + 60 * curl) * Math.pow((u - 0.74) / 0.26, 2);
    th += kap / N;
    x += Math.cos(th) / N;
    y += Math.sin(th) / N;
    raw.push([x, y]);
  }
  let top = 0;
  for (const p of raw) if (p[1] < top) top = p[1];
  const sc = h / Math.max(1e-6, -top);
  return raw.map(([px, py]) => [x0 + px * sc, yb + py * sc]);
}
var PROFILE = [0.5, 0.72, 0.88, 0.97, 1, 0.96, 0.86, 0.72, 0.56, 0.42];
function ribSet(o) {
  const n = Math.max(6, Math.min(12, o.n ?? 10));
  const Hh = o.H ?? 310;
  const curl = o.curl ?? 0.35;
  const rg = R2(o.seed ?? 0, 3);
  const dx = o.dx ?? 27;
  const list = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const pf = t * (PROFILE.length - 1);
    const a = Math.floor(pf),
      b = Math.min(PROFILE.length - 1, a + 1);
    const prof = lerp16(PROFILE[a], PROFILE[b], pf - a);
    list.push({
      i,
      x: -((n - 1) * dx) / 2 - 8 + i * dx + (rg() - 0.5) * dx * 0.16,
      h: Hh * prof * (0.92 + 0.16 * rg()),
      lean: lerp16(0.2, -0.1, t) + (rg() - 0.5) * 0.2,
      reach: (0.9 + 0.2 * (1 - Math.abs(t - 0.45))) * (0.85 + 0.3 * rg()),
      curl,
    });
  }
  return list;
}
function moundFn(settle, seed, x0 = -470, x1 = 540) {
  const ns = H2(seed, 71);
  return (x) => {
    const u = (x - x0) / (x1 - x0);
    const env = Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, u)))), 0.8);
    return (
      -settle *
      env *
      (22 + 36 * (0.5 + 0.5 * M.noise1(x * 0.011, ns)) + 10 * M.noise1(x * 0.04, ns + 1))
    );
  };
}
function moundMarks(settle, seed, gy, x0 = -470, x1 = 540) {
  if (settle <= 0.01) return [];
  const marks = [];
  const grow2 = c012(settle * 4);
  const crest = [];
  for (let x = x0; x <= x1; x += 30) crest.push([x, gy(x) + 1]);
  marks.push(
    bp6(crest, {
      w: 3,
      p: 0.55,
      key: 'ash.mound',
      seed: H2(seed, 72),
      hand: 1.1,
      reveal: [0, E12.out(grow2)],
    }),
  );
  const layer = (f) => crest.map(([x, y]) => [x, lerp16(y + 6, 8, f)]);
  [
    [0.14, 22, 0.34],
    [0.42, 30, 0.42],
    [0.72, 30, 0.36],
  ].forEach(([f, w, p], q) =>
    marks.push(
      ...spindle2(layer(f), 'grey', w, p, H2(seed, 73, q), { z: -8, alpha: grow2, key: `ash.wax${q}` }),
    ),
  );
  marks.push(
    ...spindle2(
      layer(0.88).map(([x, y]) => [x + 16, y]),
      'black',
      15,
      0.3,
      H2(seed, 74),
      { z: -8, alpha: grow2 * 0.85, key: 'ash.dark' },
    ),
  );
  const rg = R2(seed, 75);
  for (let x = x0 + 30; x < x1 - 20; x += 20 + rg() * 26) {
    const y0 = gy(x),
      h = (6 + 13 * rg()) * (0.4 + 0.6 * settle);
    if (y0 > -3) continue;
    marks.push(
      bp6(
        [
          [x, y0 + 4],
          [x + (rg() - 0.5) * 6, y0 - h * 0.5],
          [x + (rg() - 0.5) * 10, y0 - h],
        ],
        { w: 2.4, p: 0.42, seed: H2(seed, x | 0, 76), boil: 0.6, alpha: grow2 },
      ),
    );
  }
  return marks;
}
function ribMarks(set, yb, o) {
  const {
    curl,
    bend,
    seed,
    snap = -1,
    far = 3,
    tint = true,
    root = true,
    bone = 0,
    boneColor = 'grey',
  } = o;
  const marks = [];
  set.forEach((r, i) => {
    const pts = ribPath(r.x, yb, r.h, r.lean, curl, r.reach, bend);
    const n = pts.length;
    const isSnap = i === snap;
    const cut = isSnap ? Math.floor(n * 0.52) : n;
    let main = pts.slice(0, cut);
    if (isSnap) {
      const b = main[main.length - 1],
        a3 = main[main.length - 4];
      const tl = Math.hypot(b[0] - a3[0], b[1] - a3[1]) || 1,
        tx = (b[0] - a3[0]) / tl,
        ty = (b[1] - a3[1]) / tl,
        nx = -ty,
        ny = tx;
      const J = (u, v) => {
        const q = [b[0] + tx * u + nx * v, b[1] + ty * u + ny * v];
        return [q, [q[0] + 1.2, q[1] + 1]];
      };
      main = [...main, ...J(5, 6), ...J(10, -5), ...J(15, 5), ...J(21, 0)];
    }
    if (far && i % far === 1)
      marks.push(
        bp6(ribPath(r.x + 18, yb - 10, r.h * 0.84, r.lean, curl, r.reach, bend), {
          w: 2.4,
          p: 0.32,
          color: 'light',
          key: `ribs2.${i}`,
          seed: H2(seed, i, 12),
          hand: 0.9,
        }),
      );
    marks.push(
      bp6(main, {
        w: root ? 2.9 : 3.5,
        p: root ? 0.7 : 0.78,
        key: `ribs.${i}`,
        seed: H2(seed, i, 14),
        hand: 1,
      }),
    );
    if (root)
      marks.push(
        bp6(
          main.slice(0, Math.floor(main.length * 0.6)).map(([x, y]) => [x + 0.5, y]),
          { w: 4.3, p: 0.82, key: `ribs.r${i}`, seed: H2(seed, i, 18), hand: 0.8 },
        ),
      );
    marks.push(
      M.ellipse(r.x + 1, yb - 4, 6.5, 5, {
        rot: 0.3,
        w: 2.5,
        p: 0.6,
        seed: H2(seed, i, 17),
        boil: 0.6,
      }),
    );
    const k1 = Math.floor(cut * 0.4);
    marks.push(
      bp6(
        pts.slice(2, k1).map(([px, py]) => [px + 5, py + 3]),
        { w: 2.2, p: 0.38, color: 'light', key: `ribs.l${i}`, seed: H2(seed, i, 15), hand: 0.9 },
      ),
    );
    if (isSnap) {
      const sub3 = pts.slice(cut - 1);
      const a0 = sub3[0],
        a1 = sub3[sub3.length - 1];
      const rot = 0.34 - Math.atan2(a1[1] - a0[1], a1[0] - a0[0]);
      const c = Math.cos(rot),
        s = Math.sin(rot);
      const org = [r.x + 30, yb - 8];
      marks.push(
        bp6(
          sub3.map(([x, y]) => [
            org[0] + (x - a0[0]) * c - (y - a0[1]) * s,
            org[1] + (x - a0[0]) * s + (y - a0[1]) * c,
          ]),
          { w: 3.3, p: 0.72, key: `ribs.f${i}`, seed: H2(seed, i, 19) },
        ),
      );
    }
    if (tint && (i % 2 === 0 || bone > 0.4))
      marks.push(
        boneTint(
          pts.slice(0, Math.floor(cut * lerp16(0.6, 0.92, bone))).map(([x, y]) => [x + 5, y + 2]),
          lerp16(13, 24, bone),
          H2(seed, i, 13),
          { p: lerp16(0.26, 0.82, bone), z: bone > 0.2 ? -7 : -10, color: boneColor },
        ),
      );
  });
  return marks;
}
function ribs(o = {}) {
  const { settle = 0, seed = 0, curl = 0.35 } = o;
  const Hh = o.H ?? 310;
  const bend = o.bend ?? 1;
  const set = ribSet({ ...o, H: Hh, curl, seed });
  const sink = settle * 0.34 * Hh;
  const gy = moundFn(settle, seed, -260, 260);
  const yb = -18 + sink;
  const marks = ribMarks(set, yb, {
    curl,
    bend,
    seed,
    far: 2,
    root: true,
    bone: o.bone ?? 0,
    boneColor: o.boneColor ?? 'grey',
  });
  const clipped = settle > 0 ? clipAbove2(marks, gy) : marks;
  const out = [...clipped, ...(o.mound === false ? [] : moundMarks(settle, seed, gy, -260, 260))];
  return finish2(out, o);
}
function arch2(o = {}) {
  const { settle = 0.45, seed = 0 } = o;
  const Hh = o.H ?? 330;
  const curl = o.curl ?? 0.05;
  const bend = o.bend ?? 0.66;
  const n = Math.max(6, Math.min(12, o.n ?? 9));
  const set = ribSet({ ...o, n, H: Hh, dx: 40, curl, seed });
  const snap = o.snap ?? n - 3;
  const big = o.skull === 'big';
  const sc = big ? 1.35 : 1.1;
  const sink = settle * 0.34 * Hh;
  const yb = -16 + sink;
  const x0 = set[0].x - 90,
    x1 = set[n - 1].x + 66;
  const xEnd = x1 + 46 + 190 * sc;
  const gy = moundFn(settle, seed, -270, xEnd + 40);
  const bone = o.bone ?? 0,
    bc = o.boneColor ?? 'grey';
  const marks = ribMarks(set, yb, { curl, bend, seed, snap, far: 3, bone, boneColor: bc });
  const spine2 = [];
  for (let q = 0; q <= 8; q++) {
    const x = lerp16(x0, x1, q / 8);
    spine2.push([x, yb + 5 + 3 * Math.sin(q * 1.1 + seed)]);
  }
  marks.push(bp6(spine2, { w: 3, p: 0.7, key: 'spine', seed: H2(seed, 26) }));
  marks.push(
    ...vertebrae(
      spine2,
      Math.round((x1 - x0) / 20),
      (t) => [lerp16(17, 21, Math.sin(Math.PI * t)), lerp16(12, 15, Math.sin(Math.PI * t))],
      seed,
    ),
  );
  const skX = x1 + 46;
  const neck = [
    [x1, yb + 6],
    [x1 + 15, yb - 2],
    [x1 + 32, yb - 17],
    [skX, -10 + sink * 0.3 - 30 * sc],
  ];
  marks.push(bp6(neck, { w: 3, p: 0.7, key: 'spine.neck', seed: H2(seed, 28) }));
  marks.push(
    ...vertebrae(neck, 4, (t) => [lerp16(19, 13, t), lerp16(14, 10, t)], H2(seed, 29), { tickH: 7 }),
  );
  if (bone > 0.2)
    marks.push(
      boneTint(
        spine2.map(([x, y]) => [x, y - 2]),
        lerp16(8, 20, bone),
        H2(seed, 30),
        { p: lerp16(0.26, 0.8, bone), z: -7, color: bc },
      ),
    );
  if (o.skull !== false)
    marks.push(
      ...M.xf(skullMarks(o.jaw ?? 0.45, seed, bone, bc), {
        x: skX,
        y: -10 + sink * 0.3 + 6 * settle,
        s: sc,
        rot: 0.04,
      }),
    );
  const clipped = settle > 0 ? clipAbove2(marks, gy) : marks;
  const out = [...clipped, ...(o.mound === false ? [] : moundMarks(settle, seed, gy, -270, xEnd + 40))];
  return finish2(out, o);
}
function skullMarks(jaw, seed, bone = 0, bc = 'grey') {
  const m = [];
  const J = [26, -26];
  const up = [
    [2, -56],
    [10, -78],
    [34, -92],
    [64, -98],
    [92, -93],
    [122, -87],
    [154, -81],
    [180, -72],
    [190, -58],
    [188, -46],
  ];
  m.push(bp6(up, { w: 3.6, p: 0.8, key: 'skull.top', seed: H2(seed, 31), hand: 0.9 }));
  m.push(
    bp6(
      [
        [2, -56],
        [-2, -42],
        [6, -30],
        [20, -24],
        [40, -32],
        [68, -40],
      ],
      { w: 3.2, p: 0.7, key: 'skull.back', seed: H2(seed, 32) },
    ),
  );
  const tp = [];
  const t0 = 184,
    t1 = 76,
    nT = 9;
  for (let i = 0; i <= nT; i++) {
    const x = lerp16(t0, t1, i / nT);
    const len = 8 + 9 * Math.sin(Math.PI * (0.15 + 0.7 * (i / nT))) * (0.85 + 0.3 * R2(seed, 33, i)());
    tp.push([x, -45 + (t0 - x) * 0.025], [x - 1.5, -45 + (t0 - x) * 0.025]);
    tp.push(
      [x - (t0 - t1) / nT / 2, -45 + (t0 - x) * 0.025 + len],
      [x - (t0 - t1) / nT / 2 - 1, -45 + (t0 - x) * 0.025 + len],
    );
  }
  m.push(bp6(tp, { w: 2.9, p: 0.7, key: 'skull.teeth.up', seed: H2(seed, 34), hand: 0.6 }));
  const ang = jaw * 0.62;
  const ca = Math.cos(ang),
    sa = Math.sin(ang);
  const rot = ([x, y]) => [
    J[0] + (x - J[0]) * ca - (y - J[1]) * sa,
    J[1] + (x - J[0]) * sa + (y - J[1]) * ca,
  ];
  const lo = [
    [J[0], -30],
    [34, -14],
    [70, -5],
    [118, -3],
    [160, -12],
    [182, -30],
    [184, -40],
  ].map(rot);
  m.push(bp6(lo, { w: 3.4, p: 0.76, key: 'skull.jaw', seed: H2(seed, 35), hand: 0.9 }));
  const lt = [];
  for (let i = 0; i <= 7; i++) {
    const x = lerp16(176, 84, i / 7),
      yv = -41 + (176 - x) * 0;
    const len = 6 + 5 * Math.sin(Math.PI * (0.1 + 0.8 * (i / 7)));
    lt.push(rot([x, yv]), rot([x - 1.2, yv]), rot([x - 6.5, yv - len]), rot([x - 7.5, yv - len]));
  }
  m.push(bp6(lt, { w: 2.5, p: 0.62, key: 'skull.teeth.lo', seed: H2(seed, 36), hand: 0.6 }));
  m.push(
    bp6([rot([J[0] + 2, -30]), rot([70, -38]), rot([118, -40]), rot([176, -40])], {
      w: 2.4,
      p: 0.42,
      color: 'light',
      seed: H2(seed, 37),
    }),
  );
  m.push(M.ellipse(70, -72, 15, 14, { w: 3.2, p: 0.78, key: 'skull.eye', seed: H2(seed, 38) }));
  m.push(M.dot(73, -69, 7, { w: 3.2, p: 0.9, seed: H2(seed, 39), key: 'skull.pupil' }));
  m.push(
    M.loop(
      [
        [104, -78],
        [143, -72],
        [124, -53],
      ],
      { w: 3, p: 0.66, key: 'skull.window', seed: H2(seed, 40) },
    ),
  );
  m.push(
    M.ellipse(167, -76, 7, 4.5, {
      rot: 0.2,
      w: 2.6,
      p: 0.6,
      key: 'skull.nostril',
      seed: H2(seed, 41),
      boil: 0.6,
    }),
  );
  m.push(
    bp6(
      [
        [50, -88],
        [68, -95],
        [90, -90],
      ],
      { w: 2.6, p: 0.5, seed: H2(seed, 42) },
    ),
  );
  m.push(
    ...M.hatch(
      [
        [38, -66],
        [58, -84],
        [90, -82],
        [96, -60],
        [80, -52],
        [40, -50],
      ],
      { angle: -55, gap: 8, len: 22, p: 0.4, seed: H2(seed, 43) },
    ),
  );
  m.push(
    ...M.hatch(
      [
        [12, -40],
        [50, -46],
        [66, -40],
        [40, -30],
        [14, -26],
      ],
      { angle: -35, gap: 8, len: 24, p: 0.4, seed: H2(seed, 44) },
    ),
  );
  m.push(
    wx2(
      [
        [10, -70],
        [60, -82],
        [120, -70],
        [175, -58],
      ],
      bc,
      lerp16(34, 46, bone),
      lerp16(0.24, 0.85, bone),
      H2(seed, 45),
      { z: bone > 0.2 ? -7 : -10 },
    ),
  );
  m.push(
    wx2(
      [
        [18, -38],
        [70, -30],
        [130, -20],
        [172, -30],
      ].map(rot),
      bc,
      lerp16(22, 32, bone),
      lerp16(0.22, 0.85, bone),
      H2(seed, 46),
      { z: bone > 0.2 ? -7 : -10 },
    ),
  );
  return m;
}
function skeleton(o = {}) {
  if (o.arch || o.view === 'arch') return arch2(o);
  const { settle = 0, seed = 0, jaw = 0.3, curl = 0.05 } = o;
  const sink = settle * 105;
  const gy = moundFn(settle, seed);
  const marks = [];
  const tail = [
    [-420, -66],
    [-370, -44],
    [-310, -30],
    [-250, -25],
    [-190, -30],
    [-150, -40],
  ];
  const back = [
    [-150, -40],
    [-100, -26],
    [-40, -20],
    [20, -22],
    [80, -24],
    [130, -30],
  ];
  const neck = [
    [130, -30],
    [175, -40],
    [215, -60],
    [255, -70],
    [286, -62],
    [306, -42],
  ];
  marks.push(
    bp6([...tail, ...back.slice(1)], { w: 3, p: 0.7, key: 'spine', seed: H2(seed, 51), hand: 1 }),
  );
  marks.push(bp6(neck, { w: 3, p: 0.7, key: 'spine.neck', seed: H2(seed, 52), hand: 1 }));
  marks.push(
    ...vertebrae(
      tail,
      16,
      (t) => [lerp16(7, 21, Math.pow(t, 0.8)), lerp16(6, 15, Math.pow(t, 0.8))],
      H2(seed, 53),
      { skip: 0.1, tickHFn: (t) => lerp16(6, 20, t), downFn: (t) => lerp16(4, 13, t) },
    ),
  );
  marks.push(...vertebrae(back, 8, () => [22, 16], H2(seed, 56), { tickH: 12 }));
  marks.push(
    ...vertebrae(neck, 9, (t) => [lerp16(22, 13, t), lerp16(15, 10, t)], H2(seed, 57), { tickH: 8 }),
  );
  const set = ribSet({ n: 9, H: o.H ?? 300, dx: 32, curl, seed });
  marks.push(
    ...M.xf(
      ribMarks(set, -18, {
        curl,
        bend: 0.72,
        seed,
        far: 3,
        snap: o.snap ?? -1,
        bone: o.bone ?? 0,
        boneColor: o.boneColor ?? 'grey',
      }),
      { x: 84, y: -6 },
    ),
  );
  const skullGroup = M.xf(skullMarks(jaw, seed, o.bone ?? 0, o.boneColor ?? 'grey'), {
    x: 300,
    y: 28 + sink * 0.3,
    rot: -0.05,
  });
  marks.push(boneMark([148, -46], [176, -30], 8, 'arm.humerus', seed, { knob: 0.8 }));
  marks.push(boneMark([176, -30], [205, -36], 6.5, 'arm.forearm', seed, { knob: 0.8 }));
  marks.push(
    bp6(
      [
        [205, -36],
        [222, -44],
        [230, -38],
      ],
      { w: 2.6, p: 0.6, key: 'arm.claw0', seed: H2(seed, 60) },
    ),
  );
  marks.push(
    bp6(
      [
        [206, -34],
        [224, -32],
        [229, -25],
      ],
      { w: 2.6, p: 0.6, key: 'arm.claw1', seed: H2(seed, 61) },
    ),
  );
  const ilium = [
    [-222, -58],
    [-198, -88],
    [-156, -96],
    [-122, -80],
    [-114, -56],
    [-136, -42],
    [-174, -38],
    [-206, -43],
  ];
  marks.push(M.loop(ilium, { w: 3.3, p: 0.72, key: 'pelvis', seed: H2(seed, 62) }));
  marks.push(boneMark([-150, -46], [-112, -10], 12, 'pelvis.pubis', seed, { knob: 0.95, knob1: 1.15 }));
  const hip = [-172, -66],
    knee = [-118, -158],
    ankle = [-94, -72];
  marks.push(boneMark(hip, knee, 26, 'leg.femur', seed, { knob: 0.95 }));
  marks.push(boneMark(knee, ankle, 17, 'leg.tibia', seed, { knob: 0.9 }));
  marks.push(boneMark(ankle, [-82, -6], 12, 'leg.meta', seed, { knob: 0.85 }));
  for (let i = 0; i < 3; i++) {
    const f0 = [-82, -8],
      f1 = [-64 + i * 13, -3 + i * 3 - 3];
    marks.push(
      bp6([f0, [lerp16(f0[0], f1[0], 0.5), lerp16(f0[1], f1[1], 0.5) - 5], f1], {
        w: 2.8,
        p: 0.65,
        key: `leg.toe${i}`,
        seed: H2(seed, 64, i),
      }),
    );
    marks.push(
      bp6([f1, [f1[0] + 8, f1[1] + 2], [f1[0] + 11, f1[1] + 7]], {
        w: 2.5,
        p: 0.6,
        seed: H2(seed, 65, i),
      }),
    );
  }
  marks.push(
    boneTint(
      [
        [-205, -68],
        [-160, -74],
        [-124, -64],
      ],
      22,
      H2(seed, 68),
      { p: 0.24, color: o.boneColor ?? 'grey' },
    ),
  );
  marks.push(
    boneTint([hip, [-140, -118], knee], 18, H2(seed, 69), { p: 0.24, color: o.boneColor ?? 'grey' }),
  );
  const sunk = settle > 0 ? [...M.xf(marks, { y: sink }), ...skullGroup] : [...marks, ...skullGroup];
  const clipped = settle > 0 ? clipAbove2(sunk, gy) : sunk;
  return finish2([...clipped, ...(o.mound === false ? [] : moundMarks(settle, seed, gy))], o);
}
function finish2(marks, o) {
  let list = M.merge(marks);
  if (o.draw !== void 0 && o.draw < 1) {
    list = [...list.filter((m) => m.tool !== 'wax'), ...list.filter((m) => m.tool === 'wax')];
    list = M.reveal(list, 0, c012(o.draw), { lift: 6 });
  }
  return M.xf(list, { x: o.x ?? 0, y: o.y ?? 0, s: o.s ?? 1, flip: !!o.flip });
}
var act5 = (len, fn) => Object.assign(fn, { len });
var actions15 = {
  settle: act5(60, (k, o = {}) => ({
    settle: lerp16(o.from ?? 0, o.to ?? 1, E12.inOut(c012(k / 60))),
    jaw: 0.3 + 0.2 * E12.inOut(c012(k / 60)),
  })),
  jawDrop: act5(36, (k) => ({ jaw: 0.3 + 0.55 * E12.outBack(c012(k / 30), 1.2) })),
  unfurl: act5(40, (k, o = {}) => ({
    curl: lerp16(o.from ?? 0.05, 1, E12.inOut(c012(k / 40))),
    bend: lerp16(o.bendFrom ?? 0.66, 1, E12.inOut(c012(k / 40))),
  })),
};

// still-here/creatures/stegosaurus.js
init_engine();
var TAU15 = Math.PI * 2;
var { clamp: clamp10, lerp: lerp17, sm: sm4, mod1: mod13 } = kit;
var REF = 0.86;
var LOCAL_SPEED = 1.2222;
var WALK_SPEED3 = LOCAL_SPEED * REF;
var STRIDE3 = 48;
var A_STEP2 = 22;
var DUTY4 = 0.75;
var PAD2 = 9;
var LEGS4 = [
  {
    id: 'HN',
    hip: [-38, -80],
    land: 0,
    x0: -40,
    near: true,
    front: false,
    hw: [21, 15, 12],
    lift: 13,
    l: [38.5, 38.5],
  },
  {
    id: 'FN',
    hip: [46, -70],
    land: 0.25,
    x0: 54,
    near: true,
    front: true,
    hw: [17, 13, 11],
    lift: 12,
    l: [32, 32],
  },
  {
    id: 'HF',
    hip: [-24, -80],
    land: 0.5,
    x0: -18,
    near: false,
    front: false,
    hw: [19, 14, 11],
    lift: 13,
    l: [38.5, 38.5],
  },
  {
    id: 'FF',
    hip: [34, -70],
    land: 0.75,
    x0: 30,
    near: false,
    front: true,
    hw: [16, 12, 10],
    lift: 12,
    l: [32, 32],
  },
];
var DEF10 = {
  x: 0,
  y: 0,
  s: 1,
  flip: false,
  seed: 1,
  key: 'steg',
  headLow: 0,
  look: 0,
  mouth: 0,
  blink: 0,
  breath: 0,
  tail: 0,
  tailWave: 0,
  dip: 0,
  rock: 1,
  far: 0,
  detail: 1,
  dx: 0,
};
var bobOf2 = (ph) => 1.6 * Math.cos(TAU15 * 4 * ph) + 1 * Math.cos(TAU15 * 2 * ph);
function interpY2(pts, x) {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 0; i + 1 < pts.length; i++) {
    const a = pts[i],
      b = pts[i + 1];
    if (x >= a[0] && x <= b[0]) return lerp17(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1));
  }
  return pts[pts.length - 1][1];
}
function build7(P) {
  const key2 = P.key,
    s = P.s,
    r = M.rng(P.seed * 97 + 5);
  const ph = P.walk,
    g = P.gait,
    bob = bobOf2(ph) * g + P.dip;
  const B = (p) => [p[0], p[1] + bob];
  const far = P.far,
    det = P.detail,
    wpx = (u) => u / s;
  const inkP = lerp17(1, 0.62, far),
    waxP = lerp17(1, 0.6, far),
    inkC = far > 0.35 ? 'light' : void 0;
  const dsc = clamp10(s, 0.5, 1.5);
  const hatchN = (n) => (det <= 0 ? 0 : Math.max(1, Math.round(n * det * dsc)));
  const waxW5 = clamp10(24 * Math.pow(clamp10(s, 0.4, 2.2), 0.72), 12, 34);
  const marks = [];
  const wax2 = [];
  const wmin2 = (w) => Math.max(8, w);
  let anchSpike = null;
  const breath = P.breath;
  const backPts = [
    [-66, -101],
    [-51, -121],
    [-20, -137],
    [14, -132],
    [46, -117],
    [74, -100],
    [96, -88],
  ].map(B);
  const bellyPts = [
    [110, -46],
    [96, -56],
    [78, -58],
    [52, -48],
    [16, -43],
    [-22, -45 + breath],
    [-52, -54],
    [-66, -70],
  ].map(B);
  const bellyY2 = (x) => interpY2(bellyPts.slice().reverse(), x);
  const legs = LEGS4.map((L) => {
    const f = kit.footState(L, ph, g, 0, A_STEP2, DUTY4);
    const hip = B(L.hip),
      foot = [f.x, -f.lift],
      ankle = [foot[0], foot[1] - PAD2];
    const knee = M.iso.ik2(hip, ankle, L.l[0], L.l[1], 1);
    return { L, f, hip, knee, ankle, foot };
  });
  const torsoPoly = [...backPts, ...bellyPts];
  const shapes = legs.map((lg) => kit.legShape(lg, bellyY2, PAD2, 0.55, torsoPoly));
  const nearPolys = legs.map((lg, i) => (lg.L.near ? shapes[i].poly : null)).filter(Boolean);
  const nb = B([84, -74]);
  const lowA = clamp10(P.headLow, 0, 1.1);
  const nh0 = lerp17(0.12, 0.85, lowA),
    nh1 = lerp17(0.35, 1.15, lowA);
  const nK = 3,
    nLen = 26 + lowA * 6;
  const npts = [nb];
  let nx = nb[0],
    ny = nb[1];
  for (let i = 0; i < nK; i++) {
    const u = (i + 0.5) / nK,
      h = lerp17(nh0, nh1, u) + 0.05 * Math.sin(TAU15 * (P.tailWave * 0.5 + u * 0.4)) * g;
    nx += Math.cos(h) * nLen;
    ny += Math.sin(h) * nLen;
    npts.push([nx, ny]);
  }
  const nsm = M.path.smooth(npts, 9);
  const nt = kit.tube(nsm, (u) => 21 - 9 * u + 3 * Math.sin(Math.PI * u));
  const E13 = nsm[nsm.length - 1];
  const eh = Math.atan2(
    nsm[nsm.length - 1][1] - nsm[nsm.length - 3][1],
    nsm[nsm.length - 1][0] - nsm[nsm.length - 3][0],
  );
  const ha = eh + 0.34 + P.look;
  const HS3 = 1.05;
  const H3 = (x, y) => {
    const c = Math.cos(ha),
      sn = Math.sin(ha);
    x *= HS3;
    y *= HS3;
    return [E13[0] + x * c - y * sn, E13[1] + x * sn + y * c];
  };
  const mo = clamp10(P.mouth, 0, 1) * 0.5,
    hinge = [10, 6];
  const jaw = (x, y) => {
    const q = kit.rot([x, y], mo, hinge);
    return H3(q[0], q[1]);
  };
  const headTop = [H3(-4, -12), H3(8, -16), H3(21, -14), H3(32, -8), H3(41, 0), H3(45, 7)];
  const chin = [jaw(44, 9), jaw(34, 12), jaw(20, 13), jaw(6, 12), jaw(-3, 9)];
  const mouth3 = [H3(44, 8), H3(33, 8), H3(19, 8)];
  if (mo > 0.06) mouth3.splice(2, 1, jaw(19, 8), jaw(33, 9.5), jaw(43, 9.5));
  const tb = B([-66, -86]);
  const TN = 7,
    TL = 98;
  const tpts = [tb];
  let tx = tb[0],
    ty = tb[1];
  for (let i = 0; i < TN; i++) {
    const u = (i + 0.5) / TN;
    const wave =
      0.13 * Math.sin(TAU15 * (0.7 * u - P.tailWave)) * u * (0.3 + 0.7 * g) +
      0.05 * Math.sin(TAU15 * (0.5 * u + P.seed * 0.13 - P.breath * 0.05)) * u;
    const h = Math.PI - 0.12 + 0.62 * u * u - 0.85 * P.tail * (0.25 + 0.75 * u) + wave;
    tx += Math.cos(h) * (TL / TN);
    ty += Math.sin(h) * (TL / TN);
    tpts.push([tx, ty]);
  }
  const tsm = M.path.smooth(tpts, 12);
  const tt = kit.tube(tsm, (u) => 1.6 + 16.4 * Math.pow(1 - u, 1.25));
  const tailTop = tt.R,
    tailBot = tt.L;
  const inkW = 3.1;
  const spine2 = [
    tailBot[tailBot.length - 1],
    ...tailTop.slice().reverse(),
    ...backPts,
    ...nt.L.slice(1),
    ...headTop,
  ];
  marks.push(M.line(spine2, { key: `${key2}.spine`, w: inkW, p: 0.8 * inkP, color: inkC }));
  const belly = [...chin, ...nt.R.slice().reverse(), ...bellyPts, ...tailBot.slice(0, -1)];
  marks.push(M.line(belly, { key: `${key2}.belly`, w: inkW, p: 0.76 * inkP, color: inkC }));
  marks.push(M.line(mouth3, { key: `${key2}.mouth`, w: 2.4, p: 0.7 * inkP, color: inkC }));
  const ec = H3(20, -3),
    bl = clamp10(P.blink, 0, 1);
  marks.push(
    M.ellipse(ec[0], ec[1], 4.2, 4.2 * (1 - 0.85 * bl), {
      key: `${key2}.eye`,
      w: 2.2,
      p: 0.8 * inkP,
      rot: ha,
      color: inkC,
    }),
  );
  const pc = H3(21.5, -2);
  marks.push(M.dot(pc[0], pc[1], 2.1 * (1 - 0.8 * bl), { key: `${key2}.pupil`, p: 0.95 }));
  legs.forEach((lg, i) => {
    const near = lg.L.near,
      sh = shapes[i];
    const o = {
      w: near ? 3.1 : 2.6,
      p: (near ? 0.78 : 0.6) * inkP,
      key: `${key2}.leg.${lg.L.id}`,
      color: near ? inkC : 'light',
    };
    if (near) marks.push(M.line(sh.stroke, o));
    else
      kit
        .clipOutside(sh.stroke, nearPolys, 5)
        .forEach((run, j) => marks.push(M.line(run, { ...o, key: `${key2}.leg.${lg.L.id}.${j}` })));
  });
  const dorsal = M.path.smooth(
    [B([102, -86]), ...backPts.slice().reverse().slice(0, 6), ...tailTop.slice(0, 5)].map((p) => [
      p[0],
      p[1],
    ]),
    60,
  );
  const nPl = 9,
    plates = [],
    platesF = [];
  const pw = M.rng(P.seed * 41 + 9);
  const rockAmp = 0.05 * P.rock;
  const dLen = M.path.length(dorsal);
  const heights = [26, 38, 52, 64, 70, 62, 46, 34, 22];
  for (let i = 0; i < nPl; i++) {
    const f = 0.1 + 0.8 * (i / (nPl - 1)),
      jit = (pw() - 0.5) * 0.03,
      hj = 0.9 + 0.2 * pw();
    const q = M.path.at(dorsal, dLen * (f + jit));
    const tan = [Math.cos(q[2]), Math.sin(q[2])];
    let up = [tan[1], -tan[0]];
    if (up[1] > 0) up = [-up[0], -up[1]];
    const sway =
      rockAmp * Math.sin(TAU15 * (ph * 2 - i * 0.09)) * g +
      0.02 * Math.sin(TAU15 * (P.breath * 0.1 + i * 0.3));
    const lean = 0.2 + sway;
    for (const far_ of [false, true]) {
      const h = heights[i] * hj * (far_ ? 0.82 : 1) * (far_ ? 1 : 1);
      const base = [q[0] - (far_ ? tan[0] * 0 : 0), q[1]];
      let ax = up[0] * Math.cos(lean) + tan[0] * Math.sin(lean),
        ay = up[1] * Math.cos(lean) + tan[1] * Math.sin(lean);
      const bw = h * 0.46;
      const off2 = far_ ? [tan[0] * (dLen * 0.05) * 1, -6] : [0, 0];
      const c0 = [base[0] + off2[0], base[1] + off2[1]];
      const at5 = (a_, b_) => [c0[0] + tan[0] * b_ + ax * a_, c0[1] + tan[1] * b_ + ay * a_];
      const P0 = at5(-5, -bw * 0.95),
        P1 = at5(h * 0.42, -bw * 1.12),
        P2a = at5(h * 0.97, -bw * 0.06),
        P2 = at5(h, bw * 0.02),
        P2b = at5(h * 0.97, bw * 0.1),
        P3 = at5(h * 0.4, bw * 1),
        P4 = at5(-5, bw * 0.9);
      (far_ ? platesF : plates).push({
        pts: [P0, P1, P2a, P2, P2b, P3, P4],
        base: c0,
        ax,
        ay,
        h,
        bw,
        tan,
        up,
      });
    }
  }
  const nearPoly = plates.map((p) => M.path.smooth([...p.pts, p.pts[0]], 14));
  platesF.forEach((p, i) => {
    if (i % 2 === 1 && det < 0.6) return;
    kit
      .clipOutside(M.path.smooth(p.pts, 12), nearPoly, 5)
      .forEach((run, j) =>
        marks.push(
          M.line(run, { key: `${key2}.plateF.${i}.${j}`, w: 2.5, p: 0.55 * inkP, color: 'light' }),
        ),
      );
  });
  plates.forEach((p, i) =>
    marks.push(M.line(p.pts, { key: `${key2}.plate.${i}`, w: 3.2, p: 0.8 * inkP, color: inkC })),
  );
  const wpl = { tool: 'wax', color: 'marigold', w: wmin2(waxW5 * 0.85), p: 0.66 * waxP };
  plates.forEach((p, i) => {
    const o2 = [3 + pw() * 3, 3 + pw() * 4];
    if (s < 0.5 && i % 2 === 1) return;
    const a = [p.base[0] + p.ax * p.h * 0.12 + o2[0], p.base[1] + p.ay * p.h * 0.12 + o2[1]],
      b = [p.base[0] + p.ax * p.h * 0.72 + o2[0] * 0.6, p.base[1] + p.ay * p.h * 0.72 + o2[1] * 0.6];
    wax2.push(
      M.line([a, [(a[0] + b[0]) / 2 + p.tan[0] * 2, (a[1] + b[1]) / 2], b], {
        ...wpl,
        key: `${key2}.w.pl${i}`,
      }),
    );
    if (p.h > 50 && s >= 0.5) {
      const c = [p.base[0] + p.ax * p.h * 0.55 + 2, p.base[1] + p.ay * p.h * 0.55 + 2],
        d = [p.base[0] + p.ax * p.h * 0.9 + 2, p.base[1] + p.ay * p.h * 0.9 + 1];
      wax2.push(
        M.line([c, d], {
          ...wpl,
          color: 'tangerine',
          w: wmin2(waxW5 * 0.6),
          p: 0.6 * waxP,
          key: `${key2}.w.tip${i}`,
        }),
      );
    }
  });
  const spikePolys = [];
  {
    const fan = [
      [0.58, -72, 34],
      [0.72, -46, 38],
      [0.86, -22, 34],
      [0.985, 4, 26],
    ];
    const mkSpike = (u, ang, len, nearK, j) => {
      const q = kit.tubeAt(tt, u),
        up = q.n[1] < 0 ? q.n : [-q.n[0], -q.n[1]];
      const a = (ang * Math.PI) / 180,
        tdir = q.t;
      const dir = [
        tdir[0] * Math.cos(a) - up[0] * Math.sin(a),
        tdir[1] * Math.cos(a) - up[1] * Math.sin(a),
      ];
      const base = [q.p[0] + up[0] * q.w * 0.92, q.p[1] + up[1] * q.w * 0.92];
      const nrm = [-dir[1], dir[0]],
        w = Math.max(3.2, q.w * 0.55 + 2.4);
      const tip = [base[0] + dir[0] * len, base[1] + dir[1] * len];
      const mid = [(base[0] + tip[0]) / 2, (base[1] + tip[1]) / 2];
      const pts = [
        [base[0] - nrm[0] * w, base[1] - nrm[1] * w],
        [mid[0] - nrm[0] * w * 0.35, mid[1] - nrm[1] * w * 0.35],
        tip,
        [mid[0] + nrm[0] * w * 0.5, mid[1] + nrm[1] * w * 0.5],
        [base[0] + nrm[0] * w, base[1] + nrm[1] * w],
      ];
      return { pts, base, tip, dir };
    };
    const near = fan.map(([u, ang, len], j) => mkSpike(u, ang, len * (0.92 + 0.16 * r()), true, j));
    near.forEach((sp) => spikePolys.push(M.path.smooth([...sp.pts, sp.pts[0]], 10)));
    const farFan = [
      [0.66, -58, 26],
      [0.8, -33, 28],
      [0.93, -8, 22],
    ];
    farFan.forEach(([u, ang, len], j) => {
      const sp = mkSpike(u, ang, len * (0.9 + 0.2 * r()), false, j);
      kit
        .clipOutside(M.path.smooth(sp.pts, 10), spikePolys, 3, 2)
        .forEach((run, i) =>
          marks.push(
            M.line(run, { key: `${key2}.spikeF.${j}.${i}`, w: 2.3, p: 0.5 * inkP, color: 'light' }),
          ),
        );
    });
    near.forEach((sp, j) => {
      marks.push(M.line(sp.pts, { key: `${key2}.spike.${j}`, w: 3, p: 0.8 * inkP, color: inkC }));
      if (j < 3 && s > 0.6 * REF)
        wax2.push(
          M.line(
            [sp.base, sp.tip].map((p) => [p[0] + 3, p[1] + 3]),
            {
              tool: 'wax',
              color: 'marigold',
              w: wmin2(waxW5 * 0.5),
              p: 0.55 * waxP,
              key: `${key2}.w.sp${j}`,
            },
          ),
        );
    });
    anchSpike = near[0].tip;
  }
  const hatch2 = [];
  const hopt = { w: 3, p: 0.5 * inkP, color: inkC };
  const bellyPoly = [
    [100, -50],
    [80, -55],
    [52, -46],
    [16, -41],
    [-22, -43],
    [-52, -52],
    [-66, -70],
    [-52, -66],
    [-22, -58],
    [16, -55],
    [52, -60],
    [80, -66],
  ];
  const bellyHatch = M.hatch(bellyPoly, {
    angle: -32,
    gap: wpx(8.5),
    len: 36,
    curve: 0.1,
    drift: 9,
    p: 0.5 * inkP,
    seed: P.seed * 3 + 5,
    color: inkC,
    coverage: clamp10(0.4 + det * 0.6, 0, 1),
  });
  bellyHatch.forEach((m) => {
    m.pts = m.pts.map(B);
  });
  hatch2.push(...bellyHatch);
  legs.forEach((lg, i) =>
    hatch2.push(
      ...kit.bandHatch(shapes[i].tube, {
        ...hopt,
        n: hatchN(lg.L.near ? 5 : 0),
        u0: 0.3,
        u1: 0.8,
        side: -1,
        d0: 0.9,
        d1: 0.15,
        slant: 0.5,
        bow: 0.06,
        seed: P.seed * 3 + 20 + i,
      }),
    ),
  );
  hatch2.push(
    ...kit.bandHatch(tt, {
      ...hopt,
      n: hatchN(5),
      u0: 0.05,
      u1: 0.6,
      side: 1,
      d0: 0.9,
      d1: 0.2,
      slant: 0.4,
      seed: P.seed * 3 + 31,
    }),
  );
  hatch2.push(
    ...kit.bandHatch(nt, {
      ...hopt,
      n: hatchN(4),
      u0: 0.1,
      u1: 0.8,
      side: -1,
      d0: 0.9,
      d1: 0.2,
      slant: 0.4,
      seed: P.seed * 3 + 32,
    }),
  );
  hatch2.forEach((m, i) => {
    m.key = `${key2}.h${i}`;
  });
  marks.push(...hatch2);
  const wr = M.rng(P.seed * 17 + 3);
  const off = [(wr() - 0.5) * 8, 3 + wr() * 4];
  const backY = (x) =>
    interpY2(
      [
        [-66, -101],
        [-51, -121],
        [-20, -137],
        [14, -132],
        [46, -117],
        [74, -100],
        [96, -88],
      ],
      x,
    );
  const bY = (x) =>
    interpY2(
      [
        [-68, -74],
        [-52, -54],
        [-22, -45],
        [16, -43],
        [52, -48],
        [78, -58],
        [96, -56],
      ],
      x,
    );
  const nR = clamp10(Math.round((0.6 * 70 * s) / (waxW5 * 0.9)), 2, 4);
  const rows = Array.from({ length: nR }, (_, ri) => {
    const f = 0.12 + (0.5 * ri) / Math.max(1, nR - 1);
    const xL = -60 + 14 * ri + (wr() - 0.5) * 12,
      xR = 90 - 20 * ri + (wr() - 0.5) * 12;
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const x = lerp17(xL, xR, i / 5);
      pts.push([x, backY(x) + f * (bY(x) - backY(x)) + Math.sin(i * 1.6 + ri) * 2]);
    }
    return ri % 2 ? pts.reverse() : pts;
  });
  const chain = [];
  rows.forEach((rw, i) => {
    if (i) {
      const l = chain[chain.length - 1],
        pl = chain[chain.length - 2],
        d = Math.sign(l[0] - pl[0]) || 1;
      chain.push([l[0] + d * 8, (l[1] + rw[0][1]) / 2]);
    }
    chain.push(...rw);
  });
  wax2.push(
    M.line(
      chain.map((p) => {
        const q = B(p);
        return [q[0] + off[0], q[1] + off[1]];
      }),
      { tool: 'wax', color: 'leaf', w: wmin2(waxW5), p: 0.6 * waxP, key: `${key2}.w.body` },
    ),
  );
  wax2.push(
    M.line(
      kit.slice(nt.c, 0, 0.9, 5).map((p) => [p[0] + off[0], p[1] + off[1] + 2]),
      { tool: 'wax', color: 'leaf', w: wmin2(waxW5 * 0.75), p: 0.55 * waxP, key: `${key2}.w.neck` },
    ),
  );
  wax2.push(
    M.line(
      kit.slice(tt.c, 0, 0.8, 5).map((p) => [p[0] + off[0] * 0.5, p[1] + 1]),
      { tool: 'wax', color: 'leaf', w: wmin2(waxW5 * 0.7), p: 0.55 * waxP, key: `${key2}.w.tail` },
    ),
  );
  legs.forEach((lg, i) => {
    if (!lg.L.near) return;
    const q0 = kit.tubeAt(shapes[i].tube, 0.34),
      q1 = kit.tubeAt(shapes[i].tube, 0.7);
    wax2.push(
      M.line(
        [q0.p, q1.p].map((p) => [p[0] + off[0], p[1]]),
        { tool: 'wax', color: 'leaf', w: wmin2(waxW5 * 0.7), p: 0.5 * waxP, key: `${key2}.w.leg${i}` },
      ),
    );
  });
  marks.push(...wax2);
  const polys = [
    torsoPoly,
    ...shapes.map((sh) => sh.poly),
    [...nt.L, ...nt.R.slice().reverse()],
    [...headTop, ...chin, nt.R[nt.R.length - 1]],
    [...tt.L, ...tt.R.slice().reverse()],
  ];
  platesF.forEach((p) => polys.push(M.path.smooth([...p.pts, p.pts[0]], 14)));
  plates.forEach((p) => polys.push(M.path.smooth([...p.pts, p.pts[0]], 14)));
  polys.push(...spikePolys);
  const anch = {
    nose: H3(46, 8),
    mouth: H3(40, 8),
    eye: ec,
    head: H3(22, 0),
    neckBase: nb,
    back: B([-20, -137]),
    tailTip: tsm[tsm.length - 1],
    spikes: anchSpike,
    belly: B([0, -44]),
    plateTop: plates.reduce((a, p) => {
      const t = [p.base[0] + p.ax * p.h, p.base[1] + p.ay * p.h];
      return !a || t[1] < a[1] ? t : a;
    }, null),
  };
  legs.forEach((lg) => {
    anch['foot' + lg.L.id] = [lg.foot[0], lg.foot[1]];
  });
  return { marks, polys, anch };
}
function resolveP(pose) {
  const P = { ...DEF10, ...pose };
  P.walk = pose.walk ?? 0;
  if (pose.gait === void 0) P.gait = pose.walk === void 0 ? 0 : 1;
  P.s = P.s * REF;
  return P;
}
var placeOf2 = (P) => ({ x: P.x + P.dx * P.s * (P.flip ? -1 : 1), y: P.y, s: P.s, flip: P.flip });
function stegosaurus(pose = {}) {
  const P = resolveP(pose);
  const { marks } = build7(P);
  return M.xf(marks, { ...placeOf2(P), salt: `steg${P.seed}${P.key}` });
}
function silhouette6(pose = {}) {
  const P = resolveP(pose),
    { polys } = build7(P),
    pl = placeOf2(P);
  return polys.map((q) => kit.xfPts(q, pl));
}
function anchors7(pose = {}) {
  const P = resolveP(pose),
    { anch } = build7(P),
    pl = placeOf2(P),
    out = {};
  for (const k of Object.keys(anch)) out[k] = anch[k] ? kit.xfPts([anch[k]], pl)[0] : null;
  return out;
}
var ez3 = M.ease;
var actions16 = {
  plod(k, o = {}) {
    const sp = o.speed ?? 1,
      kk = k * sp,
      ph = kk / STRIDE3 + (o.phase ?? 0);
    return {
      walk: ph,
      gait: 1,
      dx: LOCAL_SPEED * kk,
      tailWave: ph * 2 - 5 / STRIDE3,
      headLow: 0.15 + 0.08 * Math.sin(TAU15 * (ph * 2 - 0.08)),
      breath: Math.sin(TAU15 * ph * 2),
    };
  },
  idle(k) {
    const t = k / 72,
      bl = Math.max(0, 1 - Math.abs(k - 50) / 3);
    return {
      walk: 0,
      gait: 0,
      headLow: 0.12 + 0.04 * Math.sin(TAU15 * t),
      breath: Math.sin(TAU15 * t),
      tailWave: t,
      blink: bl,
      rock: 0.7,
    };
  },
  graze(k) {
    const ch = Math.pow(Math.abs(Math.sin((k / 60) * TAU15 * 3)), 0.85);
    return {
      walk: 0,
      gait: 0,
      headLow: 1,
      mouth: 0.42 * ch,
      look: 0.03 - 0.06 * ch,
      breath: Math.sin((TAU15 * k) / 60),
      tailWave: k / 60,
      rock: 0.6,
    };
  },
  tailSwing(k) {
    let tail;
    if (k < 8) tail = -0.85 * ez3.inOut(k / 8);
    else if (k < 14) tail = lerp17(-0.85, 1.5, ez3.in((k - 8) / 6));
    else tail = 1.5 - 1.5 * ez3.spring(((k - 14) / 26) * 1, 11, 0.32);
    return { walk: 0, gait: 0, tail: clamp10(tail, -1, 1.7), headLow: 0.15, breath: 0, tailWave: 0 };
  },
};
actions16.plod.len = 48;
actions16.idle.len = 72;
actions16.graze.len = 60;
actions16.tailSwing.len = 40;
actions16.tailSwing.hit = 14;
function footfalls4(k, o = {}) {
  const s = o.s ?? 1,
    fl = o.flip ? -1 : 1,
    sp = o.speed ?? 1,
    ph0 = o.phase ?? 0;
  const ph = (k * sp) / STRIDE3 + ph0,
    php = ((k - 1) * sp) / STRIDE3 + ph0,
    out = [];
  for (const L of LEGS4)
    if (Math.floor(ph - L.land) > Math.floor(php - L.land))
      out.push({
        x: (o.x ?? 0) + fl * s * REF * (LOCAL_SPEED * k * sp + L.x0 + A_STEP2),
        y: o.y ?? 0,
        leg: L.id,
        power: L.front ? 0.5 : 0.6,
      });
  return out;
}

// still-here.mjs
function createHand(options = {}) {
  const canvas =
    options.canvas ||
    ((w, h) => {
      const c = globalThis.document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    });
  const size = options.size ?? 1080;
  let ink;
  function render(marks, f = 0, cam2, transparent = false) {
    if (!ink) ink = createInkwell({ createCanvas: canvas, size });
    const result = ink.render(composeMarks(flatten(marks), { size, f, cam: cam2 }), f);
    if (!transparent) return result;
    const t = result.getContext('2d'),
      im = t.getImageData(0, 0, size, size),
      d = im.data,
      bg = [245, 240, 227];
    for (let i = 0; i < d.length; i += 4) {
      let a = 0;
      for (let k = 0; k < 3; k++)
        a = Math.max(a, 1 - d[i + k] / bg[k], (d[i + k] - bg[k]) / (255 - bg[k]));
      if (a > 0) for (let k = 0; k < 3; k++) d[i + k] = bg[k] + (d[i + k] - bg[k]) / a;
      d[i + 3] = a * 255;
    }
    t.putImageData(im, 0, 0);
    return result;
  }
  return {
    canvas,
    M,
    render,
    composeMarks,
    flatten,
    bugs: { beetle, worm, moth, beetleAnchors, wormAnchors, mothAnchors, actions },
    dragonfly: { dragonfly, anchors, zipPath, zigzagPath, trail, actions: actions2, zipTrace },
    egg: {
      rotPt,
      densify,
      clipAbove,
      fillEllipse,
      crayonFill,
      spiralFill,
      eyeball,
      popArc,
      egg,
      nestEgg,
      eggRim,
      shellCap,
      shellCapPoly,
      actions: actions3,
    },
    fx: {
      ashDab,
      ashStreak,
      dustPuff,
      dustRing,
      soundArcs,
      sparkle,
      impactFlash,
      impactKeymap,
      cometToImpact,
      shockRing,
      CHAOS_N,
      fireScribble,
      fireToAsh,
      chaosKeymap,
      sootCloud,
      ASH_STREAKS,
      ASH_FLECKS,
      ashFall,
      ashPile,
      ashFleck,
      embers,
      comet,
      speedLines,
      shellShards,
      leafBits,
      sneezePuff,
      actions: actions4,
    },
    hadrosaur: { SIZE, hadrosaur, mouthAt, silhouette, actions: actions6, herd, herdFrame },
    hatchling: {
      rig: rig3,
      hatchling,
      silhouette: silhouette2,
      peekAt,
      localTarget,
      actions: actions7,
      morphKeymap,
      morphOpts,
      t01,
    },
    mammal: {
      shrew,
      anchors: anchors3,
      deer,
      mammoth,
      mouseRabbit,
      shrewSilhouette,
      mammal,
      mammalMorphSet,
      actions: actions8,
      parade,
    },
    plants: {
      horsetail,
      fern,
      grassTuft,
      pebble,
      rock,
      bigFrond,
      cycad,
      sprout,
      tree,
      leaf,
      treeBranch,
      nest,
      sky,
      rain,
      actions: actions9,
    },
    pterosaur: {
      pterosaur,
      silhouette: silhouette4,
      anchors: anchors5,
      actions: actions11,
      pterosaurs,
      flock,
    },
    raptor: { SIZE: SIZE3, raptor, actions: actions13, pack, packMarks },
    robin: {
      robin,
      anchors: anchors6,
      robinSilhouette,
      actions: actions14,
      trace,
      poses,
      silhouette: silhouette5,
    },
    sauropod: {
      WALK_SPEED: WALK_SPEED2,
      sauropod,
      silhouette: silhouette3,
      anchors: anchors4,
      sauropodParts,
      actions: actions10,
      footfalls: footfalls2,
    },
    skeleton: { ribPath, ribs, arch: arch2, skeleton, actions: actions15 },
    stegosaurus: {
      WALK_SPEED: WALK_SPEED3,
      stegosaurus,
      silhouette: silhouette6,
      anchors: anchors7,
      actions: actions16,
      footfalls: footfalls4,
    },
    trex: {
      STRIDE: STRIDE2,
      SIZE: SIZE2,
      armGap,
      ARM_GAP,
      trex,
      actions: actions12,
      walkSpeed,
      footfalls: footfalls3,
      mouth: mouth2,
      soundArcs: soundArcs2,
      smallTrex,
      sunDisc,
      eyeClose,
      eyeSheet,
      smallSheet,
    },
    triceratops: {
      defaults,
      blend,
      triceratops,
      calf,
      anchors: anchors2,
      eyePos,
      nose,
      mouth,
      faceBox,
      eyeReflect,
      snort,
      snortMarks,
      sneezeAt,
      footfalls,
      actions: actions5,
    },
  };
}
export { createHand };
