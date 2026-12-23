// Inkloop · orizuru. See references/drawing.md for coordinates and controls.
// orizuru.mjs
function createHand(options = {}) {
  const canvas =
    options.canvas ||
    ((w, h) => {
      const c = globalThis.document.createElement('canvas');
      c.width = w;
      c.height = h;
      return c;
    });
  const document = { createElement: () => canvas(1, 1) };
  const DOMMatrix = options.matrix || globalThis.DOMMatrix;
  const TAU = Math.PI * 2,
    W = 1080,
    H = 1080,
    CX = 540,
    CY = 540;
  const FPS = 24,
    BPM = 72,
    SPB = 60 / BPM,
    BEATS = 83;
  const SEED = options.seed ?? 11;
  function rng(s) {
    let a = ((s | 0) + 2654435769) | 0;
    return () => {
      a = (a + 1831565813) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const rr = (R, a, b) => a + R() * (b - a);
  const ri = (R, a, b) => Math.floor(a + R() * (b - a + 1));
  const pick = (R, arr) => arr[Math.floor(R() * arr.length)];
  function lat(ix, iy, s) {
    let h =
      Math.imul(ix | 0, 668265261) ^
      Math.imul(iy | 0, 374761393) ^
      Math.imul((s | 0) + SEED, 2654435761);
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const h01 = (a, b = 0, c = 0) => lat(a, b, (c | 0) + 9173);
  function noise(x, y, s = 0) {
    const ix = Math.floor(x),
      iy = Math.floor(y),
      fx = x - ix,
      fy = y - iy,
      u = fx * fx * (3 - 2 * fx),
      v = fy * fy * (3 - 2 * fy),
      a = lat(ix, iy, s),
      b = lat(ix + 1, iy, s),
      c = lat(ix, iy + 1, s),
      d = lat(ix + 1, iy + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, s = 0, o = 4) {
    let t = 0,
      amp = 0.5,
      f = 1,
      n = 0;
    for (let i = 0; i < o; i++) {
      t += noise(x * f, y * f, s + i * 31) * amp;
      n += amp;
      amp *= 0.5;
      f *= 2.03;
    }
    return t / n;
  }
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ramp = (x, a, b) => clamp((x - a) / (b - a));
  const smooth = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
  const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3);
  const easeIn = (t) => Math.pow(clamp(t), 3);
  const easeIO = (t) => ((t = clamp(t)), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const backOut = (t, c = 1.7) => ((t = clamp(t) - 1), 1 + (c + 1) * t * t * t + c * t * t);
  const pulse = (x, at, len = 0.25) => (x < at ? 0 : Math.exp(-(x - at) / len));
  const win = (x, a, b) => x >= a && x < b;
  const b2t = (b) => b * SPB,
    t2b = (t) => t / SPB,
    b2f = (b) => b * SPB * FPS,
    f2b = (f) => f / FPS / SPB;
  const PAPER = [244, 238, 223],
    PAPERW = [250, 247, 238],
    INK = [26, 27, 46],
    PENCIL = [70, 116, 198],
    NIGHT = [26, 17, 12],
    VERM = [222, 62, 42],
    EYE = [198, 34, 30],
    GOLD = [240, 178, 56],
    TAN = [212, 164, 96],
    BAND = [78, 52, 36],
    PEACH = [246, 150, 96],
    ROSE = [234, 108, 126],
    LEAF = [86, 148, 94],
    SKY = [148, 198, 230],
    DUSK = [240, 122, 92],
    TEAL = [36, 150, 156],
    PLUM = [108, 58, 110],
    FL_G = [96, 255, 168],
    FL_M = [255, 74, 196],
    FL_C = [96, 214, 255],
    FL_W = [236, 246, 255],
    WING = [190, 202, 214];
  const CRANEP = [252, 250, 243],
    CRANEB = [244, 240, 230],
    WOOD = [176, 120, 72],
    WOODD = [112, 70, 40],
    WALL = [236, 226, 204],
    SKYM = [188, 214, 234],
    SKYD = [150, 190, 222],
    SKYG = [246, 206, 150],
    DUSKR = [230, 140, 110],
    NIGHTB = [44, 52, 92],
    MOON = [250, 244, 214],
    RIVER = [118, 170, 184],
    RIVERD = [64, 110, 128],
    REED = [132, 150, 84],
    LOTUS = [236, 150, 170],
    STORM = [112, 120, 140],
    RAINC = [150, 170, 196],
    TANCHO = [30, 28, 34],
    CROWN = [214, 40, 40],
    MIST = [214, 222, 226],
    HILL = [150, 170, 170],
    HILLD = [96, 120, 124],
    LAMP = [255, 214, 140],
    BLU = [120, 165, 255];
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mixc = (a, b, t) => [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
  const shade = (c, k) => [c[0] * (1 - k), c[1] * (1 - k), c[2] * (1 - k)];
  const tint = (c, k) => [c[0] + (255 - c[0]) * k, c[1] + (255 - c[1]) * k, c[2] + (255 - c[2]) * k];
  function hsl(h, s, l) {
    h = ((h % 1) + 1) % 1;
    const f = (n) => {
      const k = (n + h * 12) % 12;
      return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
    return [f(0) * 255, f(8) * 255, f(4) * 255];
  }
  function filmColor(d) {
    const nm = d * 1e3,
      n = 1.33;
    let r = 0,
      g = 0,
      b = 0;
    for (const [lam, wr, wg, wb] of [
      [680, 1, 0, 0],
      [610, 0.9, 0.35, 0],
      [560, 0.25, 1, 0],
      [510, 0, 0.8, 0.45],
      [470, 0, 0.25, 1],
      [430, 0.3, 0, 0.8],
    ]) {
      const I = 0.5 - 0.5 * Math.cos((4 * Math.PI * n * nm) / lam);
      r += I * wr;
      g += I * wg;
      b += I * wb;
    }
    const k = Math.exp(-nm / 1400);
    return [
      lerp(200, clamp(r / 1.5) * 255, k),
      lerp(200, clamp(g / 1.6) * 255, k),
      lerp(205, clamp(b / 1.5) * 255, k),
    ];
  }
  function plen(P) {
    let d = 0;
    for (let i = 1; i < P.length; i++) d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    return d;
  }
  function resample(P, step) {
    if (P.length < 2) return P.slice();
    const out = [[P[0][0], P[0][1]]];
    let carry = 0;
    for (let i = 1; i < P.length; i++) {
      const ax = P[i - 1][0],
        ay = P[i - 1][1],
        bx = P[i][0],
        by = P[i][1],
        d = Math.hypot(bx - ax, by - ay);
      let s = step - carry;
      while (s <= d) {
        out.push([ax + ((bx - ax) * s) / d, ay + ((by - ay) * s) / d]);
        s += step;
      }
      carry = d - (s - step);
    }
    const l = P[P.length - 1],
      e = out[out.length - 1];
    if (Math.hypot(l[0] - e[0], l[1] - e[1]) > step * 0.25) out.push([l[0], l[1]]);
    return out;
  }
  function chaikin(P, closed, it = 1) {
    for (; it > 0; it--) {
      const n = P.length,
        o = [];
      if (n < 3) return P;
      if (!closed) o.push(P[0]);
      for (let i = 0; i < (closed ? n : n - 1); i++) {
        const a = P[i],
          b = P[(i + 1) % n];
        o.push(
          [a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25],
          [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75],
        );
      }
      if (!closed) o.push(P[n - 1]);
      P = o;
    }
    return P;
  }
  function spline(P, closed = false, seg = 8) {
    const n = P.length;
    if (n < 3) return P.slice();
    const o = [];
    const get = (i) => (closed ? P[(i + n) % n] : P[clamp(i, 0, n - 1)]);
    const last = closed ? n : n - 1;
    for (let i = 0; i < last; i++) {
      const p0 = get(i - 1),
        p1 = get(i),
        p2 = get(i + 1),
        p3 = get(i + 2);
      for (let s = 0; s < seg; s++) {
        const t = s / seg,
          t2 = t * t,
          t3 = t2 * t;
        o.push([
          0.5 *
            (2 * p1[0] +
              (-p0[0] + p2[0]) * t +
              (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
              (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
          0.5 *
            (2 * p1[1] +
              (-p0[1] + p2[1]) * t +
              (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
              (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
        ]);
      }
    }
    if (!closed) o.push(P[n - 1].slice());
    return o;
  }
  function ellipse(cx, cy, rx, ry, rot = 0, n = 48, a0 = 0, a1 = TAU) {
    const o = [],
      co = Math.cos(rot),
      sn = Math.sin(rot),
      full = Math.abs(a1 - a0 - TAU) < 1e-6,
      m = full ? n : n + 1;
    for (let i = 0; i < m; i++) {
      const t = a0 + ((a1 - a0) * i) / n,
        x = Math.cos(t) * rx,
        y = Math.sin(t) * ry;
      o.push([cx + x * co - y * sn, cy + x * sn + y * co]);
    }
    return o;
  }
  const close = (P) => P.concat([P[0]]);
  function xf(P, x, y, s = 1, rot = 0) {
    const co = Math.cos(rot),
      sn = Math.sin(rot);
    return P.map((p) => [x + (p[0] * co - p[1] * sn) * s, y + (p[0] * sn + p[1] * co) * s]);
  }
  const xf1 = (p, x, y, s = 1, rot = 0) => [
    x + (p[0] * Math.cos(rot) - p[1] * Math.sin(rot)) * s,
    y + (p[0] * Math.sin(rot) + p[1] * Math.cos(rot)) * s,
  ];
  function bbox(P) {
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (const p of P) {
      if (p[0] < a) a = p[0];
      if (p[0] > c) c = p[0];
      if (p[1] < b) b = p[1];
      if (p[1] > d) d = p[1];
    }
    return [a, b, c, d];
  }
  function inPoly(P, x, y) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const a = P[i],
        b = P[j];
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function lerpPts(A, B, t) {
    return A.map((p, i) => [lerp(p[0], B[i][0], t), lerp(p[1], B[i][1], t)]);
  }
  function pathOf(g, P, closed = true) {
    g.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]);
    if (closed) g.closePath();
  }
  function along(P, t) {
    const L = plen(P);
    let want = clamp(t) * L;
    for (let i = 1; i < P.length; i++) {
      const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      if (want <= d || i === P.length - 1) {
        const k = d ? clamp(want / d) : 0;
        return {
          x: lerp(P[i - 1][0], P[i][0], k),
          y: lerp(P[i - 1][1], P[i][1], k),
          a: Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]),
        };
      }
      want -= d;
    }
    return { x: P[0][0], y: P[0][1], a: 0 };
  }
  let BOIL = 0,
    KEY = 0,
    UNDRAW = null,
    DARKSCENE = false;
  function hand(k) {
    return rng(Math.imul(k + 1, 2654435761) ^ Math.imul(BOIL + 7, 40503) ^ Math.imul(SEED, 977));
  }
  function normalAt(P, i) {
    const a = P[Math.max(0, i - 1)],
      b = P[Math.min(P.length - 1, i + 1)];
    let nx = a[1] - b[1],
      ny = b[0] - a[0];
    const l = Math.hypot(nx, ny) || 1;
    return [nx / l, ny / l];
  }
  function wander(P, R, amp, scale = 90) {
    const n = P.length,
      o = new Array(n),
      s0 = R() * 900,
      s1 = R() * 900;
    let d = 0;
    for (let i = 0; i < n; i++) {
      if (i) d += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      const [nx, ny] = normalAt(P, i),
        off = amp * ((noise(d / scale, s0) - 0.5) * 2 + (noise(d / (scale * 0.21), s1) - 0.5) * 0.45);
      o[i] = [P[i][0] + nx * off, P[i][1] + ny * off];
    }
    return o;
  }
  function undrawPts(P) {
    if (!UNDRAW) return P;
    const e = UNDRAW.e;
    return P.map((p) => [lerp(p[0], UNDRAW.x, e), lerp(p[1], UNDRAW.y, e)]);
  }
  function pen(g, P0, o = {}) {
    const k = KEY++;
    if (!P0 || P0.length < 2) return;
    let prog = (o.prog ?? 1) * (UNDRAW ? 1 - UNDRAW.u : 1);
    if (prog <= 0) return;
    const R = hand(o.k ?? k);
    let P = resample(P0, o.step ?? 3.2);
    if (P.length < 2) P = [P0[0], P0[P0.length - 1]];
    if ((o.wob ?? 0.8) > 0) P = wander(P, R, o.wob ?? 0.8, o.scale ?? 80);
    if (prog < 1) P = P.slice(0, Math.max(2, Math.ceil(P.length * prog)));
    P = undrawPts(P);
    const n = P.length,
      w = (o.w ?? 2.2) * (UNDRAW ? 1 - UNDRAW.e * 0.6 : 1),
      L = new Array(n),
      Rt = new Array(n),
      ta = o.taper ?? 0.1,
      land = o.land ?? 0.25,
      ns = R() * 99;
    for (let i = 0; i < n; i++) {
      const t = n > 1 ? i / (n - 1) : 0;
      let pr =
        (1 + land * Math.exp(-t * 14)) *
        (t > 1 - ta ? 0.35 + (0.65 * (1 - t)) / ta : 1) *
        (t < ta * 0.4 ? 0.6 + (0.4 * t) / (ta * 0.4) : 1);
      if (o.press) pr *= o.press(t);
      const hw = Math.max(0.2, w * 0.5 * pr * (1 + (noise(i * 0.13, ns) - 0.5) * 0.3));
      const [nx, ny] = normalAt(P, i);
      L[i] = [P[i][0] + nx * hw, P[i][1] + ny * hw];
      Rt[i] = [P[i][0] - nx * hw, P[i][1] - ny * hw];
    }
    g.beginPath();
    g.moveTo(L[0][0], L[0][1]);
    for (let i = 1; i < n; i++) g.lineTo(L[i][0], L[i][1]);
    for (let i = n - 1; i >= 0; i--) g.lineTo(Rt[i][0], Rt[i][1]);
    g.closePath();
    g.fillStyle = rgb(o.col || INK, o.a ?? 1);
    g.fill();
    if (o.head && prog < 1 && !UNDRAW) {
      const e = P[n - 1];
      g.beginPath();
      g.arc(e[0], e[1], w * 1.1, 0, TAU);
      g.fill();
    }
  }
  function lines(g, segs, o = {}) {
    const k = KEY++;
    const R = hand(o.k ?? k),
      j = o.jit ?? 0.6,
      prog = (o.prog ?? 1) * (UNDRAW ? 1 - UNDRAW.u : 1);
    if (prog <= 0) return;
    const cnt = Math.ceil(segs.length * prog);
    g.beginPath();
    for (let s = 0; s < cnt; s++) {
      const P = undrawPts(segs[s]);
      if (!P || P.length < 2) continue;
      g.moveTo(P[0][0] + (R() - 0.5) * j, P[0][1] + (R() - 0.5) * j);
      for (let i = 1; i < P.length; i++) g.lineTo(P[i][0] + (R() - 0.5) * j, P[i][1] + (R() - 0.5) * j);
    }
    g.strokeStyle = rgb(o.col || INK, o.a ?? 0.9);
    g.lineWidth = o.w ?? 1.1;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.stroke();
  }
  function pencil(g, P0, o = {}) {
    const k = KEY++;
    if (!P0 || P0.length < 2) return;
    let prog = (o.prog ?? 1) * (UNDRAW ? 1 - UNDRAW.u : 1);
    if (prog <= 0) return;
    const R = hand(o.k ?? k);
    let P = resample(P0, o.step ?? 6);
    if (P.length < 2) P = P0.slice();
    const over = o.over ?? 9;
    if (over > 0 && !o.closed && P.length >= 2) {
      const a = P[0],
        b = P[1],
        c = P[P.length - 2],
        d = P[P.length - 1];
      const la = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1,
        ld = Math.hypot(d[0] - c[0], d[1] - c[1]) || 1,
        oa = over * rr(R, 0.3, 1),
        od = over * rr(R, 0.3, 1);
      P = [[a[0] + ((a[0] - b[0]) / la) * oa, a[1] + ((a[1] - b[1]) / la) * oa]].concat(P, [
        [d[0] + ((d[0] - c[0]) / ld) * od, d[1] + ((d[1] - c[1]) / ld) * od],
      ]);
    }
    P = wander(P, R, o.wob ?? 0.5, 160);
    if (prog < 1) P = P.slice(0, Math.max(2, Math.ceil(P.length * prog)));
    P = undrawPts(P);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    pathOf(g, P, false);
    g.strokeStyle = rgb(o.col || PENCIL, o.a ?? 0.5);
    g.lineWidth = o.w ?? 1.2;
    g.stroke();
    if (o.double !== false) {
      const dx = (R() - 0.5) * 1.6,
        dy = (R() - 0.5) * 1.6;
      g.beginPath();
      pathOf(
        g,
        P.map((p) => [p[0] + dx, p[1] + dy]),
        false,
      );
      g.strokeStyle = rgb(o.col || PENCIL, (o.a ?? 0.5) * 0.35);
      g.lineWidth = (o.w ?? 1.2) * 0.7;
      g.stroke();
    }
  }
  function compass(g, cx, cy, r, o = {}) {
    const a0 = o.a0 ?? 0,
      a1 = o.a1 ?? TAU,
      ry = o.ry ?? r;
    pencil(
      g,
      ellipse(
        cx,
        cy,
        r,
        ry,
        o.rot ?? 0,
        Math.max(16, Math.round(r * 0.5)),
        a0,
        a1 + (o.a1 === void 0 ? 0.12 : 0),
      ),
      { over: 0, ...o, closed: true },
    );
    if (o.center !== false) cross(g, cx, cy, o.cs ?? 5, o);
  }
  function cross(g, x, y, s = 5, o = {}) {
    pencil(
      g,
      [
        [x - s, y],
        [x + s, y],
      ],
      { over: 0, double: false, ...o, w: (o.w ?? 1.2) * 0.8 },
    );
    pencil(
      g,
      [
        [x, y - s],
        [x, y + s],
      ],
      { over: 0, double: false, ...o, w: (o.w ?? 1.2) * 0.8 },
    );
  }
  function dim(g, x0, y0, x1, y1, o = {}) {
    const a = Math.atan2(y1 - y0, x1 - x0),
      nx = -Math.sin(a),
      ny = Math.cos(a),
      off = o.off ?? 14,
      t = o.tick ?? 5;
    const A = [x0 + nx * off, y0 + ny * off],
      B = [x1 + nx * off, y1 + ny * off];
    pencil(g, [A, B], { over: 4, ...o });
    for (const p of [A, B])
      pencil(
        g,
        [
          [p[0] - nx * t - Math.cos(a) * t * 0.6, p[1] - ny * t - Math.sin(a) * t * 0.6],
          [p[0] + nx * t + Math.cos(a) * t * 0.6, p[1] + ny * t + Math.sin(a) * t * 0.6],
        ],
        { over: 0, double: false, ...o },
      );
  }
  function arrow(g, x0, y0, x1, y1, o = {}) {
    const f = o.pen ? pen : pencil,
      a = Math.atan2(y1 - y0, x1 - x0),
      s = o.head ?? 12;
    f(
      g,
      [
        [x0, y0],
        [x1, y1],
      ],
      { over: 0, ...o },
    );
    for (const sd of [-1, 1])
      f(
        g,
        [
          [x1, y1],
          [x1 - Math.cos(a + sd * 0.42) * s, y1 - Math.sin(a + sd * 0.42) * s],
        ],
        { over: 0, double: false, ...o },
      );
  }
  function spot(g, P0, col, o = {}) {
    const k = KEY++;
    if (!P0 || P0.length < 3) return;
    const R = hand(o.k ?? k),
      mis = o.mis ?? 2.4;
    let P = o.raw ? P0 : wander(resample(close(P0), o.step ?? 7), R, o.wob ?? 1.1, 60);
    const dx = (R() - 0.5) * 2 * mis,
      dy = (R() - 0.5) * 2 * mis;
    let a = o.a ?? 0.9;
    if (UNDRAW) {
      a *= 1 - UNDRAW.u;
      P = undrawPts(P);
    }
    if (a <= 0) return;
    const op = o.op ?? 'multiply';
    g.save();
    g.globalCompositeOperation = op;
    g.translate(dx, dy);
    g.beginPath();
    pathOf(g, P);
    g.fillStyle = o.fill || rgb(col, a);
    g.fill();
    const tooth = (o.tooth ?? 0.3 + 0.32 * h01(k, 4)) * Math.min(1, a * 1.4);
    if (tooth > 0.05 && !o.fill) {
      const darkTooth = op === 'screen' || op === 'lighter' || (op !== 'multiply' && DARKSCENE);
      const pat = g.createPattern(toothTile((k & 1) + (darkTooth ? 2 : 0)), 'repeat'),
        sc = 0.7 + 0.6 * h01(k, 5);
      pat.setTransform(
        new DOMMatrix()
          .translateSelf(h01(k, BOIL, 1) * 192, h01(k, BOIL, 2) * 192)
          .rotateSelf(h01(k, 3) * 80 - 40)
          .scaleSelf(sc, sc),
      );
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha *= tooth;
      g.fillStyle = pat;
      g.fill();
    }
    g.restore();
  }
  const TOOTH = [];
  function toothTile(i) {
    if (TOOTH[i]) return TOOTH[i];
    const S = 192,
      c = document.createElement('canvas');
    c.width = c.height = S;
    const x = c.getContext('2d'),
      R = rng(701 + i),
      col = i >= 2 ? NIGHT : PAPERW;
    x.lineCap = 'round';
    for (let k = 0; k < 440; k++) {
      const px = R() * S,
        py = R() * S,
        L = 4 + R() * 12,
        an = (i & 1 ? 0.62 : -0.9) + (R() - 0.5) * 0.7,
        w = 0.5 + R() * 1.3,
        al = 0.18 + R() * 0.62;
      x.strokeStyle = rgb(col, al.toFixed(2));
      x.lineWidth = w;
      for (const ox of [-S, 0, S])
        for (const oy of [-S, 0, S]) {
          x.beginPath();
          x.moveTo(px + ox, py + oy);
          x.lineTo(px + ox + Math.cos(an) * L, py + oy + Math.sin(an) * L);
          x.stroke();
        }
    }
    for (let k = 0; k < 300; k++) {
      x.fillStyle = rgb(col, (0.3 + R() * 0.6).toFixed(2));
      const s = 0.6 + R() * 1.4;
      x.fillRect(R() * S, R() * S, s, s);
    }
    TOOTH[i] = c;
    return c;
  }
  function hatch(g, P, o = {}) {
    const [x0, y0, x1, y1] = bbox(P),
      ang = o.ang ?? -0.75,
      sp = o.sp ?? 7,
      tone = o.tone,
      st = o.st ?? 6;
    const cx = (x0 + x1) / 2,
      cy = (y0 + y1) / 2,
      diag = Math.hypot(x1 - x0, y1 - y0) / 2 + sp,
      dx = Math.cos(ang),
      dy = Math.sin(ang),
      px = -dy,
      py = dx;
    const segs = [];
    const k = KEY;
    for (let i = -Math.ceil(diag / sp); i <= Math.ceil(diag / sp); i++) {
      const off = i * sp,
        thr = tone ? h01(i, k, 7) * 0.8 + 0.1 : 0;
      let run = null;
      for (let s = -diag; s <= diag; s += st) {
        const x = cx + px * off + dx * s,
          y = cy + py * off + dy * s;
        const ok = (!tone || tone(x, y) > thr) && (o.noclip || inPoly(P, x, y));
        if (ok) {
          if (!run) {
            run = [[x, y]];
            segs.push(run);
          } else run.push([x, y]);
        } else run = null;
      }
    }
    g.save();
    if (o.clip !== false) {
      g.beginPath();
      pathOf(g, P);
      g.clip();
    }
    lines(
      g,
      segs.filter((s) => s.length > 1),
      { w: o.w ?? 1, col: o.col, a: o.a ?? 0.8, jit: o.jit ?? 0.5, prog: o.prog },
    );
    g.restore();
  }
  function flowLines(P, field, o = {}) {
    const sep = o.sep ?? 9,
      step = o.step ?? 3,
      minL = o.min ?? 10,
      maxN = o.maxN ?? 220,
      [x0, y0, x1, y1] = bbox(P);
    const cs = sep,
      grid = /* @__PURE__ */ new Map(),
      out = [];
    const key = (x, y) => ((x / cs) | 0) + ',' + ((y / cs) | 0);
    const free = (x, y, d) => {
      const gx = (x / cs) | 0,
        gy = (y / cs) | 0;
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          const c = grid.get(gx + i + ',' + (gy + j));
          if (c) {
            for (const q of c) if ((q[0] - x) ** 2 + (q[1] - y) ** 2 < d * d) return false;
          }
        }
      return true;
    };
    const seedR = rng(o.seed ?? 7);
    const seeds = [];
    for (let y = y0; y <= y1; y += sep * 1.1)
      for (let x = x0; x <= x1; x += sep * 1.1) seeds.push([x + seedR() * sep, y + seedR() * sep]);
    for (let i = seeds.length - 1; i > 0; i--) {
      const j = Math.floor(seedR() * (i + 1));
      [seeds[i], seeds[j]] = [seeds[j], seeds[i]];
    }
    for (const [sx, sy] of seeds) {
      if (!inPoly(P, sx, sy) || !free(sx, sy, sep)) continue;
      const line = [[sx, sy]];
      for (const dir of [1, -1]) {
        let x = sx,
          y = sy;
        for (let n = 0; n < maxN; n++) {
          const a = field(x, y);
          x += Math.cos(a) * step * dir;
          y += Math.sin(a) * step * dir;
          if (!inPoly(P, x, y) || !free(x, y, sep * 0.5)) break;
          dir > 0 ? line.push([x, y]) : line.unshift([x, y]);
        }
      }
      if (line.length * step < minL) continue;
      for (const p of line) {
        const kk = key(p[0], p[1]);
        let c = grid.get(kk);
        if (!c) grid.set(kk, (c = []));
        c.push(p);
      }
      out.push(line);
    }
    return out;
  }
  function stipple(g, P, tone, o = {}) {
    const k = o.k ?? KEY++,
      [x0, y0, x1, y1] = bbox(P),
      n = o.n ?? Math.round(((x1 - x0) * (y1 - y0)) / (o.sp ?? 5) ** 2),
      r = o.r ?? 1.2,
      Rn = rng(k * 7919 + 13),
      Rb = hand(k),
      jit = o.jit ?? 0.6;
    let a = o.a ?? 0.9;
    if (UNDRAW) a *= 1 - UNDRAW.u;
    if (a <= 0) return;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const x = x0 + Rn() * (x1 - x0),
        y = y0 + Rn() * (y1 - y0),
        pass = Rn(),
        rs = 0.6 + Rn() * 0.8;
      if (o.clip !== false && !inPoly(P, x, y)) continue;
      if (pass > tone(x, y)) continue;
      const q = undrawPts([[x + (Rb() - 0.5) * jit, y + (Rb() - 0.5) * jit]])[0],
        s = r * rs;
      g.rect(q[0] - s / 2, q[1] - s / 2, s, s);
    }
    g.fillStyle = rgb(o.col || INK, a);
    g.fill();
  }
  const SPRITES = /* @__PURE__ */ new Map();
  function sprite(col, hard = 0.25) {
    const key = col.join(',') + hard;
    let s = SPRITES.get(key);
    if (s) return s;
    s = document.createElement('canvas');
    s.width = s.height = 64;
    const c = s.getContext('2d'),
      gr = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, rgb(tint(col, 0.6), 1));
    gr.addColorStop(hard, rgb(col, 0.55));
    gr.addColorStop(0.55, rgb(col, 0.16));
    gr.addColorStop(1, rgb(col, 0));
    c.fillStyle = gr;
    c.fillRect(0, 0, 64, 64);
    SPRITES.set(key, s);
    return s;
  }
  function glow(g, x, y, r, col, a = 1, hard) {
    if (UNDRAW) {
      a *= 1 - UNDRAW.u;
      [x, y] = undrawPts([[x, y]])[0];
      r *= 1 - UNDRAW.e * 0.6;
    }
    a = Math.min(1, a);
    if (a <= 0.03 || r <= 0.6) return;
    const k =
        (Math.round(x * 3.1) * 73856093) ^
        (Math.round(y * 3.7) * 19349663) ^
        (Math.round(r * 5) * 83492791),
      R = rng(k ^ Math.imul(BOIL + 3, 40503));
    const n = Math.min(260, Math.round(4 + r * 0.9 * a + r * r * 6e-3 * a));
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const d = r * Math.pow(R(), 0.8) * 0.92,
        t = R() * TAU,
        s = (0.7 + R() * 1.5) * (1 - (0.6 * d) / r) * Math.min(1.6, 0.6 + r / 60);
      g.rect(x + Math.cos(t) * d - s / 2, y + Math.sin(t) * d - s / 2, s, s);
    }
    g.fillStyle = rgb(col, 0.35 + 0.6 * a);
    g.fill();
    if (r > 5 && r < 150) {
      const m = Math.min(14, Math.round(4 + r / 9)),
        segs = [];
      for (let i = 0; i < m; i++) {
        const t = (i / m) * TAU + R() * 0.35,
          r0 = r * (0.2 + R() * 0.08),
          r1 = r * (0.42 + R() * 0.3) * (i % 2 ? 0.62 : 1);
        segs.push([
          [x + Math.cos(t) * r0, y + Math.sin(t) * r0],
          [x + Math.cos(t) * r1, y + Math.sin(t) * r1],
        ]);
      }
      lines(g, segs, {
        w: Math.max(0.8, Math.min(2.4, r * 0.035)),
        col: tint(col, 0.35),
        a: 0.3 + 0.65 * a,
        jit: 0.5,
      });
    }
    const cr = Math.max(0.9, r * (hard ? 0.15 : 0.1));
    g.beginPath();
    g.arc(x + (R() - 0.5) * 0.8, y + (R() - 0.5) * 0.8, cr, 0, TAU);
    g.fillStyle = rgb(tint(col, 0.75), 0.5 + 0.5 * a);
    g.fill();
  }
  function dot(g, x, y, r, col, a = 1) {
    if (UNDRAW) {
      a *= 1 - UNDRAW.u;
      [x, y] = undrawPts([[x, y]])[0];
      r *= 1 - UNDRAW.e * 0.6;
    }
    if (a <= 0 || r <= 0) return;
    g.beginPath();
    g.arc(x, y, Math.max(0.3, r), 0, TAU);
    g.fillStyle = rgb(col, a);
    g.fill();
  }
  function isolines(field, x0, y0, x1, y1, cell, levels) {
    const nx = Math.ceil((x1 - x0) / cell),
      ny = Math.ceil((y1 - y0) / cell),
      v = new Float32Array((nx + 1) * (ny + 1));
    for (let j = 0; j <= ny; j++)
      for (let i = 0; i <= nx; i++) v[j * (nx + 1) + i] = field(x0 + i * cell, y0 + j * cell);
    const out = levels.map(() => []);
    for (let li = 0; li < levels.length; li++) {
      const L = levels[li],
        segs = out[li];
      for (let j = 0; j < ny; j++)
        for (let i = 0; i < nx; i++) {
          const a = v[j * (nx + 1) + i],
            b = v[j * (nx + 1) + i + 1],
            c = v[(j + 1) * (nx + 1) + i + 1],
            d = v[(j + 1) * (nx + 1) + i];
          const idx = (a > L ? 8 : 0) | (b > L ? 4 : 0) | (c > L ? 2 : 0) | (d > L ? 1 : 0);
          if (idx === 0 || idx === 15) continue;
          const X = x0 + i * cell,
            Y = y0 + j * cell,
            e = (p, q) => (L - p) / (q - p || 1e-9);
          const T = [X + cell * e(a, b), Y],
            Rr = [X + cell, Y + cell * e(b, c)],
            B = [X + cell * e(d, c), Y + cell],
            Lf = [X, Y + cell * e(a, d)];
          const S = {
            1: [[Lf, B]],
            2: [[B, Rr]],
            3: [[Lf, Rr]],
            4: [[T, Rr]],
            5: [
              [Lf, T],
              [B, Rr],
            ],
            6: [[T, B]],
            7: [[Lf, T]],
            8: [[Lf, T]],
            9: [[T, B]],
            10: [
              [T, Rr],
              [Lf, B],
            ],
            11: [[T, Rr]],
            12: [[Lf, Rr]],
            13: [[B, Rr]],
            14: [[Lf, B]],
          }[idx];
          for (const s of S) segs.push(s);
        }
    }
    return out;
  }
  function hexCells(rx, ry, size) {
    const out = [],
      h = (size * Math.sqrt(3)) / 2;
    for (let j = -Math.ceil(ry / h) - 1; j <= Math.ceil(ry / h) + 1; j++)
      for (let i = -Math.ceil(rx / size) - 1; i <= Math.ceil(rx / size) + 1; i++) {
        const x = (i + (j & 1) * 0.5) * size,
          y = j * h;
        if ((x / rx) ** 2 + (y / ry) ** 2 > 1) continue;
        out.push({ x, y, d: Math.hypot(x / rx, y / ry), a: Math.atan2(y, x) });
      }
    out.sort((p, q) => p.d - q.d);
    return out;
  }
  function hexPath(g, x, y, r, rot = 0) {
    for (let i = 0; i < 6; i++) {
      const a = rot + (i / 6) * TAU + Math.PI / 6,
        px = x + Math.cos(a) * r,
        py = y + Math.sin(a) * r;
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    g.closePath();
  }
  const GLY = {
    o: {
      w: 0.62,
      s: [
        [
          [0.5, 0.52],
          [0.36, 0.44],
          [0.16, 0.5],
          [0.08, 0.72],
          [0.18, 0.96],
          [0.4, 1],
          [0.54, 0.82],
          [0.52, 0.58],
          [0.4, 0.46],
        ],
      ],
    },
    p: {
      w: 0.62,
      s: [
        [
          [0.1, 0.46],
          [0.08, 1.34],
        ],
        [
          [0.1, 0.62],
          [0.28, 0.46],
          [0.5, 0.52],
          [0.56, 0.76],
          [0.44, 0.98],
          [0.22, 1],
          [0.1, 0.9],
        ],
      ],
    },
    u: {
      w: 0.6,
      s: [
        [
          [0.08, 0.46],
          [0.08, 0.84],
          [0.2, 1],
          [0.4, 0.94],
          [0.5, 0.72],
        ],
        [
          [0.5, 0.46],
          [0.5, 0.94],
          [0.58, 1.02],
        ],
      ],
    },
    s: {
      w: 0.52,
      s: [
        [
          [0.46, 0.5],
          [0.28, 0.44],
          [0.1, 0.54],
          [0.2, 0.7],
          [0.4, 0.78],
          [0.46, 0.92],
          [0.26, 1.02],
          [0.06, 0.94],
        ],
      ],
    },
    5: {
      w: 0.56,
      s: [
        [
          [0.46, 0.1],
          [0.14, 0.1],
          [0.1, 0.5],
        ],
        [
          [0.1, 0.5],
          [0.32, 0.42],
          [0.5, 0.58],
          [0.5, 0.84],
          [0.3, 1.02],
          [0.06, 0.92],
        ],
      ],
    },
    '.': {
      w: 0.2,
      s: [
        [
          [0.08, 0.94],
          [0.11, 1],
          [0.09, 1.03],
        ],
      ],
    },
    ' ': { w: 0.36, s: [] },
  };
  function write(g, text, x, y, sz, o = {}) {
    let px = x;
    const n = text.length;
    let i = 0;
    for (const ch of text) {
      const gl = GLY[ch] || GLY[' '];
      for (const st of gl.s)
        pen(
          g,
          spline(
            st.map((p) => [px + p[0] * sz, y + (p[1] - 1) * sz]),
            false,
            4,
          ),
          {
            w: o.w ?? sz * 0.07,
            col: o.col,
            a: o.a,
            wob: sz * 0.012,
            prog: clamp((o.prog ?? 1) * n - i),
            taper: 0.2,
            land: 0.35,
          },
        );
      px += (gl.w + 0.12) * sz;
      i++;
    }
    return px - x;
  }
  const SCENES = [];
  const TOTAL_B = 83,
    TOTALF = Math.round(b2f(TOTAL_B));
  const SHIFTS = { '54-flight.js': -8, '56-sky.js': 4, '58-river.js': 4, '60-home.js': 4 };
  let SCENE_SHIFT = 0;
  function scene(name, b0, b1, draw, o = {}) {
    const sh = o.shift ?? SCENE_SHIFT;
    const sc = {
      name,
      b0: b0 + sh,
      b1: b1 + sh,
      shift: sh,
      fs: Math.round(b2f(sh)),
      f0: Math.round(b2f(b0 + sh)),
      f1: Math.round(b2f(b1 + sh)),
      draw,
      dark: false,
      grain: true,
      ...o,
    };
    SCENES.push(sc);
    return sc;
  }
  function sceneAt(f) {
    let hit = null;
    for (const s of SCENES) if (f >= s.f0 && f < s.f1) hit = s;
    return hit;
  }
  const LAYERS = /* @__PURE__ */ new Map();
  let FRAME = 0,
    SCALE = 1,
    RENDERING = false;
  function layer(key, fn, o = {}) {
    const w = o.w ?? W,
      h = o.h ?? H,
      ox = o.ox ?? 0,
      oy = o.oy ?? 0,
      sc = Math.min(SCALE, o.max ?? 2);
    let L = LAYERS.get(key);
    if (!L || L.sc !== sc) {
      const cv = document.createElement('canvas');
      cv.width = Math.max(1, Math.ceil(w * sc));
      cv.height = Math.max(1, Math.ceil(h * sc));
      const c = cv.getContext('2d');
      c.setTransform(sc, 0, 0, sc, -ox * sc, -oy * sc);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      const k0 = KEY,
        b0 = BOIL,
        u0 = UNDRAW;
      KEY = o.k0 ?? (h01(key.length, key.charCodeAt(0), key.charCodeAt(key.length - 1)) * 1e6) | 0;
      if (o.boil !== void 0) BOIL = o.boil;
      UNDRAW = null;
      try {
        fn(c);
      } finally {
        KEY = k0;
        BOIL = b0;
        UNDRAW = u0;
      }
      L = { cv, sc, w, h, ox, oy };
      LAYERS.set(key, L);
    }
    L.used = FRAME;
    return L;
  }
  function drawLayer(g, L, a = 1) {
    if (a <= 0) return;
    const pa = g.globalAlpha;
    g.globalAlpha = pa * a;
    g.drawImage(L.cv, L.ox, L.oy, L.w, L.h);
    g.globalAlpha = pa;
  }
  function dropLayer(k) {
    const L = LAYERS.get(k);
    if (L && L.cv) {
      L.cv.width = 0;
      L.cv.height = 0;
    }
    LAYERS.delete(k);
  }
  function evictLayers() {
    for (const [k, L] of LAYERS) if (Math.abs(FRAME - L.used) > 60) dropLayer(k);
    if (LAYERS.size > 48) {
      const arr = [...LAYERS.entries()].sort(
        (a, b) => Math.abs(FRAME - b[1].used) - Math.abs(FRAME - a[1].used),
      );
      for (let i = 0; i < arr.length - 40; i++) dropLayer(arr[i][0]);
    }
  }
  const MEMO = /* @__PURE__ */ new Map();
  function memo(key, fn) {
    if (!MEMO.has(key)) MEMO.set(key, fn());
    return MEMO.get(key);
  }
  function cam(g, x, y, z, rot, fn) {
    g.save();
    g.translate(CX, CY);
    if (rot) g.rotate(rot);
    g.scale(z, z);
    g.translate(-x, -y);
    try {
      fn();
    } finally {
      g.restore();
    }
  }
  const plateAt = (lb, per, n) => Math.min(n - 1, Math.max(0, Math.floor(lb / per + 1e-6)));
  let PTEX = null,
    DTEX = null;
  function paperTex() {
    if (PTEX) return PTEX;
    const S = 1140,
      q = 6,
      n = Math.ceil(S / q);
    const a = document.createElement('canvas');
    a.width = a.height = n;
    const ac = a.getContext('2d'),
      im = ac.createImageData(n, n),
      d = im.data;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const i = (y * n + x) * 4,
          m = fbm(x * 0.05, y * 0.05, 301, 4),
          v = clamp(244 + (m - 0.5) * 20, 214, 255);
        d[i] = v;
        d[i + 1] = v * 0.992;
        d[i + 2] = v * 0.975;
        d[i + 3] = 255;
      }
    ac.putImageData(im, 0, 0);
    const b = document.createElement('canvas');
    b.width = b.height = S;
    const bc = b.getContext('2d');
    bc.imageSmoothingEnabled = true;
    bc.drawImage(a, 0, 0, S, S);
    const im2 = bc.getImageData(0, 0, S, S),
      e = im2.data,
      R = rng(4242);
    for (let i = 0; i < e.length; i += 4) {
      let v = (R() - 0.5) * 16;
      if (R() < 3e-3) v -= 40;
      e[i] = clamp(e[i] + v, 150, 255);
      e[i + 1] = clamp(e[i + 1] + v, 150, 255);
      e[i + 2] = clamp(e[i + 2] + v, 150, 255);
    }
    bc.putImageData(im2, 0, 0);
    bc.strokeStyle = 'rgba(120,104,88,.18)';
    bc.lineWidth = 0.7;
    for (let i = 0; i < 340; i++) {
      const x = R() * S,
        y = R() * S,
        an = R() * TAU,
        L = 4 + R() * 16,
        bend = (R() - 0.5) * 6;
      bc.beginPath();
      bc.moveTo(x, y);
      bc.quadraticCurveTo(
        x + (Math.cos(an) * L) / 2 + bend,
        y + (Math.sin(an) * L) / 2 - bend,
        x + Math.cos(an) * L,
        y + Math.sin(an) * L,
      );
      bc.stroke();
    }
    PTEX = b;
    return b;
  }
  function dustTex() {
    if (DTEX) return DTEX;
    const S = 1140,
      b = document.createElement('canvas');
    b.width = b.height = S;
    const c = b.getContext('2d'),
      R = rng(777);
    for (let i = 0; i < 5200; i++) {
      const x = R() * S,
        y = R() * S,
        s = 0.5 + R() * R() * 1.8;
      c.fillStyle = `rgba(226,228,240,${(0.05 + R() * 0.2).toFixed(3)})`;
      c.fillRect(x, y, s, s);
    }
    c.strokeStyle = 'rgba(220,222,236,.07)';
    c.lineWidth = 0.8;
    for (let i = 0; i < 160; i++) {
      const x = R() * S,
        y = R() * S,
        an = R() * TAU,
        L = 5 + R() * 20;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + Math.cos(an) * L, y + Math.sin(an) * L);
      c.stroke();
    }
    DTEX = b;
    return b;
  }
  function ground(g, col) {
    g.fillStyle = rgb(col);
    g.fillRect(-60, -60, W + 120, H + 120);
  }
  function dotGrid(g, o = {}) {
    const sp = o.sp ?? 36,
      a = o.a ?? 0.22,
      col = o.col || PENCIL,
      [x0, y0, x1, y1] = o.box || [0, 0, W, H];
    g.beginPath();
    for (let y = Math.floor(y0 / sp) * sp; y <= y1; y += sp)
      for (let x = Math.floor(x0 / sp) * sp; x <= x1; x += sp) {
        g.rect(x - 0.9, y - 0.9, 1.8, 1.8);
      }
    g.fillStyle = rgb(col, a);
    g.fill();
  }
  function finishGrain(g, f, dark, amt = 1) {
    const ox = -30 + (h01(f >> 1, 3) - 0.5) * 24,
      oy = -30 + (h01(f >> 1, 5) - 0.5) * 24;
    g.save();
    if (dark) {
      g.globalCompositeOperation = 'screen';
      g.globalAlpha = 0.55 * amt;
      g.drawImage(dustTex(), ox, oy, 1140, 1140);
    } else {
      g.globalCompositeOperation = 'multiply';
      g.globalAlpha = 0.85 * amt;
      g.drawImage(paperTex(), ox, oy, 1140, 1140);
    }
    g.restore();
  }
  function vignette(g, a = 0.3, col = [0, 0, 0], inner = 0.55) {
    const segs = memo('vign' + inner.toFixed(2), () => {
      const o = [];
      for (const [pass, ang] of [
        [1, -0.8],
        [2, 0.72],
      ]) {
        const dx = Math.cos(ang),
          dy = Math.sin(ang);
        for (let i = -95; i <= 95; i++) {
          const off = i * 8;
          let run = null;
          for (let s = -820; s <= 820; s += 7) {
            const px = CX - dy * off + dx * s,
              py = CY + dx * off + dy * s;
            const e = Math.hypot(px - CX, py - CY) / (W * 0.74),
              tone = ramp(e, inner, 1.02) * (pass === 2 ? 0.7 : 1);
            const ok =
              px > -30 &&
              px < W + 30 &&
              py > -30 &&
              py < H + 30 &&
              tone > h01(i, Math.round(s / 48), pass) * 0.85 + 0.08;
            if (ok) {
              if (!run) {
                run = [];
                o.push(run);
              }
              run.push([px, py]);
            } else run = null;
          }
        }
      }
      return o.filter((r) => r.length > 1);
    });
    lines(g, segs, { w: 1.15, col, a: Math.min(1, a * 1.8), jit: 0.9 });
  }
  const FD = (() => {
    const EPS = 35e-4,
      SQ2 = Math.SQRT2,
      PI = Math.PI;
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
      sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
      mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      cross3 = (a, b) => [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
      ];
    const unit = (a) => {
      const l = Math.hypot(a[0], a[1], a[2]) || 1;
      return [a[0] / l, a[1] / l, a[2] / l];
    };
    function rotM(a, t) {
      const c = Math.cos(t),
        s = Math.sin(t),
        C = 1 - c,
        x = a[0],
        y = a[1],
        z = a[2];
      return [
        c + x * x * C,
        x * y * C - z * s,
        x * z * C + y * s,
        y * x * C + z * s,
        c + y * y * C,
        y * z * C - x * s,
        z * x * C - y * s,
        z * y * C + x * s,
        c + z * z * C,
      ];
    }
    function mm(A, B) {
      const C = new Array(9);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          C[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
      return C;
    }
    const mv = (A, v) => [
      A[0] * v[0] + A[1] * v[1] + A[2] * v[2],
      A[3] * v[0] + A[4] * v[1] + A[5] * v[2],
      A[6] * v[0] + A[7] * v[1] + A[8] * v[2],
    ];
    const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
    const rotT = (T, p, a, th) => {
      if (!th) return T;
      const M = rotM(a, th);
      return { R: mm(M, T.R), t: add(mv(M, sub(T.t, p)), p) };
    };
    const ap = (T, u, v) => [
      T.R[0] * u + T.R[1] * v + T.t[0],
      T.R[3] * u + T.R[4] * v + T.t[1],
      T.R[6] * u + T.R[7] * v + T.t[2],
    ];
    const inv2 = (T, X) => {
      const d = sub(X, T.t);
      return [
        T.R[0] * d[0] + T.R[3] * d[1] + T.R[6] * d[2],
        T.R[1] * d[0] + T.R[4] * d[1] + T.R[7] * d[2],
      ];
    };
    const cen = (P) => {
      let x = 0,
        y = 0;
      for (const p of P) {
        x += p[0];
        y += p[1];
      }
      return [x / P.length, y / P.length];
    };
    const area = (P) => {
      let a = 0;
      for (let i = 0; i < P.length; i++) {
        const p = P[i],
          q = P[(i + 1) % P.length];
        a += p[0] * q[1] - q[0] * p[1];
      }
      return a / 2;
    };
    const mc = (f) => {
      const c = cen(f.P);
      return ap(f.T, c[0], c[1]);
    };
    const inTri = (p, a, b, c) => {
      const s = (q, r) => (r[0] - q[0]) * (p[1] - q[1]) - (r[1] - q[1]) * (p[0] - q[0]),
        d1 = s(a, b),
        d2 = s(b, c),
        d3 = s(c, a);
      return !((d1 < -1e-9 || d2 < -1e-9 || d3 < -1e-9) && (d1 > 1e-9 || d2 > 1e-9 || d3 > 1e-9));
    };
    function inPolyM(P, x, y) {
      let c = false;
      for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
        const a = P[i],
          b = P[j];
        if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
      }
      return c;
    }
    function clip(P, E, a, n) {
      const m = P.length,
        s = P.map((p) => (p[0] - a[0]) * n[0] + (p[1] - a[1]) * n[1]),
        o = [],
        oe = [],
        T = 1e-9;
      for (let i = 0; i < m; i++) {
        const j = (i + 1) % m,
          si = s[i],
          sj = s[j],
          ini = si >= -T,
          inj = sj >= -T;
        if (ini && inj) {
          o.push(P[i]);
          oe.push(E[i]);
        } else if (ini) {
          if (Math.abs(si) <= T) {
            o.push(P[i]);
            oe.push('c');
          } else {
            const t = si / (si - sj);
            o.push(P[i]);
            oe.push(E[i]);
            o.push([P[i][0] + (P[j][0] - P[i][0]) * t, P[i][1] + (P[j][1] - P[i][1]) * t]);
            oe.push('c');
          }
        } else if (inj && Math.abs(sj) > T) {
          const t = si / (si - sj);
          o.push([P[i][0] + (P[j][0] - P[i][0]) * t, P[i][1] + (P[j][1] - P[i][1]) * t]);
          oe.push(E[i]);
        }
      }
      return { P: o, E: oe };
    }
    const clone = (S) => ({ F: S.F.slice(), O: S.O.slice(), C: S.C.slice(), nid: S.nid, flat: S.flat });
    function split(S, f, a, n) {
      const A = clip(f.P, f.E, a, n),
        B = clip(f.P, f.E, a, [-n[0], -n[1]]),
        ok = (X) => X.P.length >= 3 && Math.abs(area(X.P)) > 2e-6;
      if (!ok(A) || !ok(B)) return [f];
      const k1 = { ...f, id: S.nid++, P: A.P, E: A.E, lin: f.lin.concat(f.id) },
        k2 = { ...f, id: S.nid++, P: B.P, E: B.E, lin: f.lin.concat(f.id) };
      S.F[S.F.indexOf(f)] = k1;
      S.F.push(k2);
      const oi = S.O.indexOf(f.id);
      S.O.splice(oi, 1, k1.id, k2.id);
      return [k1, k2];
    }
    function flatten(S) {
      const rk = /* @__PURE__ */ new Map();
      S.O.forEach((id, i) => rk.set(id, i));
      S.F = S.F.map((f) => ({ ...f, T: { R: f.T.R, t: [f.T.t[0], f.T.t[1], rk.get(f.id) * EPS] } }));
      S.flat = true;
      return S;
    }
    const rankOf = (S) => {
      const m = /* @__PURE__ */ new Map();
      S.O.forEach((id, i) => m.set(id, i));
      return m;
    };
    function stackPos(S, f, rk) {
      const c = mc(f);
      let below2 = 0,
        n = 0;
      const r = rk.get(f.id);
      for (const g of S.F) {
        const W2 = g.P.map((p) => ap(g.T, p[0], p[1]));
        if (!inPolyM(W2, c[0], c[1])) continue;
        n++;
        if (rk.get(g.id) < r) below2++;
      }
      return n <= 1 ? 0.5 : below2 / (n - 1);
    }
    const PR = {
      F: (u, v) => u < 0 && v < 0,
      K: (u, v) => u > 0 && v > 0,
      R: (u, v) => u > 0 && v < 0,
      L: (u, v) => u < 0 && v > 0,
      F_SD: (u, v) => u < 0 && v < 0 && v < u,
      F_DW: (u, v) => u < 0 && v < 0 && v > u,
      R_EC: (u, v) => u > 0 && v < 0 && v > -u,
      R_CS: (u, v) => u > 0 && v < 0 && v < -u,
      K_BE: (u, v) => u > 0 && v > 0 && v < u,
      K_NB: (u, v) => u > 0 && v > 0 && v > u,
      L_WA: (u, v) => u < 0 && v > 0 && v < -u,
      L_AN: (u, v) => u < 0 && v > 0 && v > -u,
    };
    const inPR = (f, ...names) => {
      if (f.side !== 'sq') return false;
      const c = cen(f.P);
      return names.some((n) => PR[n](c[0], c[1]));
    };
    const sideOf = (A, B, p) => (B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0]);
    const lk = (m, f) => {
      if (!m) return void 0;
      if (m.has(f.id)) return m.get(f.id);
      for (let i = f.lin.length - 1; i >= 0; i--) if (m.has(f.lin[i])) return m.get(f.lin[i]);
      return void 0;
    };
    function opFold(S0, spec) {
      const S = clone(S0),
        mot = {},
        guide = { lines: [], arrows: [] },
        moved = [];
      let zTop = -1e9,
        zBot = 1e9;
      for (const f of S.F) {
        const z = f.T.t[2];
        if (z > zTop) zTop = z;
        if (z < zBot) zBot = z;
      }
      for (const G of spec.groups) {
        const rk = rankOf(S),
          A = [G.line[0][0], G.line[0][1], 0],
          B = [G.line[1][0], G.line[1][1], 0];
        const sgn = sideOf(A, B, G.side) > 0 ? 1 : -1;
        let marked = S.F.filter((f) => G.sel(f, S, rk)),
          out = [];
        for (const f of marked) {
          const a = inv2(f.T, A),
            b = inv2(f.T, B),
            n = [-(b[1] - a[1]), b[0] - a[0]];
          out.push(...split(S, f, a, n));
        }
        const mov = out.filter((f) => sideOf(A, B, mc(f)) * sgn > 0);
        if (!mov.length) continue;
        const dl = unit(sub(B, A)),
          dn = mul([-dl[1], dl[0], 0], sgn),
          ax0 = cross3(dn, [0, 0, 1]),
          ax = G.dir > 0 ? ax0 : mul(ax0, -1);
        let h =
          G.h === 'bottom'
            ? zBot - EPS
            : G.h === 'mid'
              ? (Math.min(...mov.map((f) => f.T.t[2])) + Math.max(...mov.map((f) => f.T.t[2]))) / 2
              : zTop + EPS;
        const step =
          G.steps ||
          (spec.pre
            ? [
                { th: PI * 0.94, w: [0, 0.5] },
                { th: -PI * 0.94, w: [0.5, 1] },
              ]
            : [{ th: PI, w: [0, 1] }]);
        for (const f of mov) {
          let dir = ax;
          if (G.split2) {
            const sp = lk(G.split2, f);
            if (sp !== void 0 && sp < 0.5) dir = mul(ax, -1);
          }
          mot[f.id] = (mot[f.id] || []).concat(
            step.map((s) => ({ p: [A[0], A[1], h], a: dir, th: s.th, w: s.w })),
          );
        }
        moved.push({ G, mov });
        let tmin = 1e9,
          tmax = -1e9;
        for (const f of mov) {
          const nz = f.T.R[8],
            kd = G.dir > 0 === nz > 0 ? 'V' : 'M';
          for (let i = 0; i < f.P.length; i++) {
            const p = f.P[i],
              q = f.P[(i + 1) % f.P.length],
              P1 = ap(f.T, p[0], p[1]),
              Q1 = ap(f.T, q[0], q[1]);
            if (
              Math.abs(sideOf(A, B, P1)) < 1e-6 * Math.hypot(B[0] - A[0], B[1] - A[1]) &&
              Math.abs(sideOf(A, B, Q1)) < 1e-6 * Math.hypot(B[0] - A[0], B[1] - A[1])
            ) {
              S.C.push({ a: p, b: q, k: kd });
              for (const X of [P1, Q1]) {
                const t = (X[0] - A[0]) * dl[0] + (X[1] - A[1]) * dl[1];
                tmin = Math.min(tmin, t);
                tmax = Math.max(tmax, t);
              }
            }
          }
        }
        if (tmax > tmin)
          guide.lines.push({
            a: [A[0] + dl[0] * tmin, A[1] + dl[1] * tmin],
            b: [A[0] + dl[0] * tmax, A[1] + dl[1] * tmax],
            k: G.dir > 0 ? 'V' : 'M',
          });
        const mcen = cen(
          mov.map((f) => {
            const c = mc(f);
            return [c[0], c[1]];
          }),
        );
        const to = [
          mcen[0] - 2 * dn[0] * ((mcen[0] - A[0]) * dn[0] + (mcen[1] - A[1]) * dn[1]),
          mcen[1] - 2 * dn[1] * ((mcen[0] - A[0]) * dn[0] + (mcen[1] - A[1]) * dn[1]),
        ];
        guide.arrows.push({ from: mcen, to, k: G.dir > 0 ? 'V' : 'M' });
      }
      const S1 = clone(S);
      S1.F = S.F.map((f) => {
        const m = mot[f.id];
        if (!m) return f;
        let T = f.T;
        for (const s of m) T = rotT(T, s.p, s.a, s.th);
        return { ...f, T };
      });
      if (!spec.pre)
        for (const { G, mov } of moved) {
          const ids = new Set(mov.map((f) => f.id)),
            keep = S1.O.filter((id) => !ids.has(id)),
            mvd = S1.O.filter((id) => ids.has(id));
          if (G.place === 'between') {
            const byId = new Map(S1.F.map((f) => [f.id, f])),
              half = (id) => lk(G.split2, byId.get(id)) ?? 0;
            const front = mvd.filter((id) => half(id) >= 0.5),
              back = mvd.filter((id) => half(id) < 0.5);
            const st = keep.filter((id) => {
                const f = byId.get(id);
                return G.stackIds && lk(G.stackIds, f) !== void 0;
              }),
              frontStatic = st.filter((id) => half(id) >= 0.5);
            let at = frontStatic.length ? keep.indexOf(frontStatic[0]) : keep.length;
            S1.O = keep.slice(0, at).concat(back.reverse(), front.reverse(), keep.slice(at));
          } else if (G.h === 'bottom') S1.O = mvd.reverse().concat(keep);
          else S1.O = keep.concat(mvd.reverse());
        }
      return { S0: S, mot, S1: flatten(S1), guide };
    }
    function opUnfold(S0, ops, which) {
      const S = clone(S0),
        mot = {},
        guide = { lines: [], arrows: [] };
      for (const k of which) {
        const o = ops[k];
        for (const f of S.F) {
          const anc = [f.id, ...f.lin];
          let m = null;
          for (const a of anc)
            if (o.mot[a]) {
              m = o.mot[a];
              break;
            }
          if (!m) continue;
          mot[f.id] = (mot[f.id] || []).concat(
            m
              .slice()
              .reverse()
              .map((s) => ({ p: s.p, a: s.a, th: -s.th, w: [0, 1] })),
          );
        }
        guide.lines.push(...o.guide.lines);
        for (const a of o.guide.arrows) guide.arrows.push({ from: a.to, to: a.from, k: a.k });
      }
      const S1 = clone(S);
      S1.F = S.F.map((f) => {
        const m = mot[f.id];
        if (!m) return f;
        let T = f.T;
        for (const s of m) T = rotT(T, s.p, s.a, s.th);
        return { ...f, T };
      });
      const before = ops[Math.min(...which)].S0.O,
        pos = /* @__PURE__ */ new Map();
      before.forEach((id, i) => pos.set(id, i));
      const key = (f) => {
        for (const a of [f.id, ...f.lin.slice().reverse()]) if (pos.has(a)) return pos.get(a);
        return 1e9;
      };
      const byId = new Map(S1.F.map((f) => [f.id, f]));
      S1.O = S1.O.slice().sort((a, b) => key(byId.get(a)) - key(byId.get(b)));
      return { S0: S, mot, S1: flatten(S1), guide };
    }
    function opTurn(S0, axis, th, flip) {
      const S = clone(S0),
        mot = {};
      for (const f of S.F) mot[f.id] = [{ p: [0, 0, 0], a: axis, th, w: [0, 1] }];
      const S1 = clone(S);
      S1.F = S.F.map((f) => ({ ...f, T: rotT(f.T, [0, 0, 0], axis, th) }));
      if (flip) S1.O.reverse();
      return { S0: S, mot, S1: flip ? flatten(S1) : S1, guide: { lines: [], arrows: [], turn: true } };
    }
    const PV = {
      O: [0, 0],
      A: [-1, 1],
      B: [1, 1],
      C: [1, -1],
      D: [-1, -1],
      N: [0, 1],
      E: [1, 0],
      S: [0, -1],
      W: [-1, 0],
    };
    function umbrella(c, s) {
      const dF = [0, -c, s],
        eF = [1, 0, 0],
        dK = [0, -c, -s],
        eK = [-1, 0, 0],
        bx = (SQ2 * (1 - c * c)) / (1 + c * c),
        by = (-2 * SQ2 * c) / (1 + c * c);
      return {
        O: [0, 0, 0],
        D: mul(dF, SQ2),
        S: mul(add(dF, eF), 1 / SQ2),
        W: mul(sub(dF, eF), 1 / SQ2),
        B: mul(dK, SQ2),
        N: mul(add(dK, eK), 1 / SQ2),
        E: mul(sub(dK, eK), 1 / SQ2),
        C: [bx, by, 0],
        A: [-bx, by, 0],
      };
    }
    function fit3(P, X) {
      const pu = [P[1][0] - P[0][0], P[1][1] - P[0][1]],
        pv = [P[2][0] - P[0][0], P[2][1] - P[0][1]],
        cr = pu[0] * pv[1] - pu[1] * pv[0];
      const e1 = unit([pu[0], pu[1], 0]),
        e2 = [-e1[1], e1[0], 0],
        e3 = [0, 0, 1];
      const f1 = unit(sub(X[1], X[0])),
        n = mul(unit(cross3(sub(X[1], X[0]), sub(X[2], X[0]))), cr > 0 ? 1 : -1),
        f2 = cross3(n, f1);
      const R = [0, 0, 0, 0, 0, 0, 0, 0, 0];
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          R[i * 3 + j] =
            f1[i] * [e1, e2, e3][0][j] + f2[i] * [e1, e2, e3][1][j] + n[i] * [e1, e2, e3][2][j];
      const t = sub(X[0], mv(R, [P[0][0], P[0][1], 0]));
      return { R, t };
    }
    const nameOf = (p) => {
      for (const k in PV)
        if (Math.abs(PV[k][0] - p[0]) < 1e-6 && Math.abs(PV[k][1] - p[1]) < 1e-6) return k;
      return null;
    };
    function opCollapse(S0) {
      const S = clone(S0),
        final = ['K_NB', 'K_BE', 'L_AN', 'R_EC', 'L_WA', 'R_CS', 'F_DW', 'F_SD'];
      const at = (f, x) => {
        const e = x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x),
          be = (PI / 2) * (1 - e),
          c = Math.cos(be),
          s = Math.sin(be),
          U = umbrella(c, s);
        const names = f.P.map(nameOf),
          idx = [0, 1, 2];
        const X = idx.map((i) => U[names[i]]);
        const T = fit3([f.P[0], f.P[1], f.P[2]], X);
        const ri2 = final.findIndex((n) => inPR(f, n));
        return { R: T.R, t: [T.t[0], T.t[1], T.t[2] + ri2 * EPS * e] };
      };
      const S1 = clone(S);
      S1.F = S.F.map((f) => ({ ...f, T: at(f, 1) }));
      S1.O = S.F.slice()
        .sort((a, b) => final.findIndex((n) => inPR(a, n)) - final.findIndex((n) => inPR(b, n)))
        .map((f) => f.id);
      return { S0: S, mot: {}, at, S1: flatten(S1), guide: { lines: [], arrows: [], collapse: true } };
    }
    function opPetal(S0, { central, kiteL, kiteR, sideL, sideR, P, Q, Bt: Bt2 }) {
      const S = clone(S0),
        mot = {},
        guide = { lines: [], arrows: [] };
      let zTop = -1e9;
      for (const f of S.F) zTop = Math.max(zTop, f.T.t[2]);
      const hk = zTop + EPS,
        hh = zTop + 3 * EPS,
        yH2 = P[1];
      const axisOf = (A, B, side, dir, h) => {
        const s = sideOf(A, B, side) > 0 ? 1 : -1,
          dl = unit(sub([B[0], B[1], 0], [A[0], A[1], 0])),
          dn = mul([-dl[1], dl[0], 0], s),
          a = cross3(dn, [0, 0, 1]);
        return { p: [A[0], A[1], h], a: dir > 0 ? a : mul(a, -1) };
      };
      const kL = axisOf(Bt2, P, [-1, -0.7], 1, hk),
        kR = axisOf(Bt2, Q, [1, -0.7], 1, hk),
        hg = axisOf(P, Q, [0, -1.2], 1, hh);
      const below2 = (f) => mc(f)[1] < yH2 - 1e-6,
        lOf = (f) => sideOf(Bt2, P, mc(f)) > 0,
        rOf = (f) => sideOf(Bt2, Q, mc(f)) < 0;
      const grp = { c: [], kl: [], kr: [], sl: [], sr: [] };
      for (const f of S.F) {
        if (!below2(f)) continue;
        if (central(f) && !lOf(f) && !rOf(f)) grp.c.push(f);
        else if (kiteL(f) && lOf(f)) grp.kl.push(f);
        else if (kiteR(f) && rOf(f)) grp.kr.push(f);
        else if (sideL(f) && lOf(f)) grp.sl.push(f);
        else if (sideR(f) && rOf(f)) grp.sr.push(f);
      }
      const W1 = [0, 0.7],
        W2 = [0.18, 1];
      for (const f of grp.sl) mot[f.id] = [{ ...kL, th: PI, w: W1 }];
      for (const f of grp.sr) mot[f.id] = [{ ...kR, th: PI, w: W1 }];
      for (const f of grp.kl)
        mot[f.id] = [
          { ...kL, th: PI, w: W1 },
          { ...hg, th: PI, w: W2 },
        ];
      for (const f of grp.kr)
        mot[f.id] = [
          { ...kR, th: PI, w: W1 },
          { ...hg, th: PI, w: W2 },
        ];
      for (const f of grp.c) mot[f.id] = [{ ...hg, th: PI, w: W2 }];
      const S1 = clone(S);
      S1.F = S.F.map((f) => {
        const m = mot[f.id];
        if (!m) return f;
        let T = f.T;
        for (const s of m) T = rotT(T, s.p, s.a, s.th);
        return { ...f, T };
      });
      const ids = (g) => new Set(grp[g].map((f) => f.id)),
        all = new Set([...grp.c, ...grp.kl, ...grp.kr, ...grp.sl, ...grp.sr].map((f) => f.id));
      const keep = S1.O.filter((id) => !all.has(id)),
        pick2 = (g) => {
          const s = ids(g);
          return S1.O.filter((id) => s.has(id));
        };
      S1.O = keep.concat(
        pick2('sl').reverse(),
        pick2('sr').reverse(),
        pick2('kl'),
        pick2('kr'),
        pick2('c').reverse(),
      );
      guide.lines.push({ a: P, b: Q, k: 'V' }, { a: Bt2, b: P, k: 'M' }, { a: Bt2, b: Q, k: 'M' });
      guide.arrows.push({ from: [0, Bt2[1] + 0.25], to: [0, 2 * yH2 - Bt2[1] - 0.25], k: 'V' });
      for (const [g, k] of [
        ['kl', kL],
        ['kr', kR],
        ['sl', kL],
        ['sr', kR],
      ])
        for (const f of grp[g]) {
          const m = mot[f.id];
          if (!m) continue;
          const kd = f.T.R[8] > 0 ? 'M' : 'V';
          for (let i = 0; i < f.P.length; i++) {
            const p = f.P[i],
              q = f.P[(i + 1) % f.P.length],
              P1 = ap(f.T, p[0], p[1]),
              Q1 = ap(f.T, q[0], q[1]);
            const A = g[1] === 'l' ? Bt2 : Bt2,
              B = g[1] === 'l' ? P : Q;
            if (Math.abs(sideOf(A, B, P1)) < 1e-5 && Math.abs(sideOf(A, B, Q1)) < 1e-5)
              S1.C.push({ a: p, b: q, k: kd });
          }
        }
      return { S0: S, mot, S1: flatten(S1), guide };
    }
    const STRIP_H = 0.828;
    const P0 = {
      F: [
        {
          id: 0,
          side: 'sq',
          P: [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ],
          E: ['t', 'r', 'r', 'r'],
          T: { R: I3, t: [0, 0, 0] },
          lin: [],
        },
        {
          id: 1,
          side: 'strip',
          P: [
            [-1, -1 - STRIP_H],
            [1, -1 - STRIP_H],
            [1, -1],
            [-1, -1],
          ],
          E: ['r', 'r', 't', 'r'],
          T: { R: I3, t: [0, 0, 0] },
          lin: [],
        },
      ],
      O: [0, 1],
      C: [],
      nid: 2,
      flat: true,
    };
    const Bt = [0, -SQ2],
      Pp = [-(SQ2 - 1), -(SQ2 - 1)],
      Qp = [SQ2 - 1, -(SQ2 - 1)],
      Lc = [-SQ2 / 2, -SQ2 / 2],
      Rc = [SQ2 / 2, -SQ2 / 2],
      yH = -(SQ2 - 1);
    const t11 = Math.tan(PI / 16),
      XL = [-t11 * (Bt[1] * -1 - (SQ2 - 1)), yH],
      XR = [-XL[0], yH];
    const isSq = (f) => f.side === 'sq';
    const below = (f, y = yH) => mc(f)[1] < y - 1e-6;
    const OPS = [],
      STATES = [P0];
    let STRIPFACE = null;
    function push(name, beats, op) {
      OPS.push({ k: name, beats, ...op });
      STATES.push(op.S1);
    }
    const cur = () => STATES[STATES.length - 1];
    push(
      'corner',
      1,
      opFold(cur(), {
        groups: [
          {
            sel: isSq,
            line: [
              [-1, 1],
              [1, -1],
            ],
            side: [1, 1],
            dir: 1,
          },
        ],
      }),
    );
    {
      const S = clone(cur());
      STRIPFACE = S.F.find((f) => f.side === 'strip');
      S.O = S.O.filter((id) => id !== STRIPFACE.id);
      S.F = S.F.filter((f) => f.side !== 'strip').map((f) =>
        f.E.indexOf('t') < 0 ? f : { ...f, E: f.E.map((k) => (k === 't' ? 'r' : k)) },
      );
      OPS.push({
        k: 'tear',
        beats: 1,
        S0: cur(),
        mot: {},
        S1: flatten(S),
        guide: { lines: [{ a: [-1, -1], b: [1, -1], k: 'T' }], arrows: [] },
        tear: true,
      });
      STATES.push(flatten(S));
    }
    push('open', 1, opUnfold(cur(), OPS, [0]));
    push(
      'diag',
      0.5,
      opFold(cur(), {
        pre: true,
        groups: [
          {
            sel: isSq,
            line: [
              [-1, -1],
              [1, 1],
            ],
            side: [-1, 1],
            dir: 1,
          },
        ],
      }),
    );
    push(
      'book1',
      0.5,
      opFold(cur(), {
        pre: true,
        groups: [
          {
            sel: isSq,
            line: [
              [-1, 0],
              [1, 0],
            ],
            side: [0, 1],
            dir: -1,
            h: 'bottom',
          },
        ],
      }),
    );
    push(
      'book2',
      0.5,
      opFold(cur(), {
        pre: true,
        groups: [
          {
            sel: isSq,
            line: [
              [0, -1],
              [0, 1],
            ],
            side: [1, 0],
            dir: -1,
            h: 'bottom',
          },
        ],
      }),
    );
    push(
      'tilt',
      0.5,
      (() => {
        const S = clone(cur()),
          mot = {};
        for (const f of S.F)
          mot[f.id] = [
            { p: [0, 0, 0], a: [0, 0, 1], th: PI / 4, w: [0, 0.55] },
            { p: [0, 0, 0], a: [1, 0, 0], th: -PI / 2, w: [0.25, 1] },
          ];
        const S1 = clone(S);
        S1.F = S.F.map((f) => {
          let T = f.T;
          for (const s of mot[f.id]) T = rotT(T, s.p, s.a, s.th);
          return { ...f, T };
        });
        S1.flat = false;
        return { S0: S, mot, S1, guide: { lines: [], arrows: [], turn: true } };
      })(),
    );
    push('collapse', 1, opCollapse(cur()));
    push(
      'kiteL',
      0.5,
      opFold(cur(), {
        groups: [{ sel: (f) => inPR(f, 'F_DW', 'L_WA'), line: [Bt, Pp], side: Lc, dir: 1 }],
      }),
    );
    push(
      'kiteR',
      0.5,
      opFold(cur(), {
        groups: [{ sel: (f) => inPR(f, 'F_SD', 'R_CS'), line: [Bt, Qp], side: Rc, dir: 1 }],
      }),
    );
    push(
      'top',
      1,
      opFold(cur(), { pre: true, groups: [{ sel: isSq, line: [Pp, Qp], side: [0, 0], dir: 1 }] }),
    );
    push('unkite', 0.5, opUnfold(cur(), OPS, [OPS.length - 3, OPS.length - 2]));
    push(
      'petal',
      1,
      opPetal(cur(), {
        central: (f) => inPR(f, 'F'),
        kiteL: (f) => inPR(f, 'F'),
        kiteR: (f) => inPR(f, 'F'),
        sideL: (f) => inPR(f, 'L_WA'),
        sideR: (f) => inPR(f, 'R_CS'),
        P: Pp,
        Q: Qp,
        Bt,
      }),
    );
    push('turn', 1, opTurn(cur(), [0, 1, 0], PI, true));
    push(
      'kiteL2',
      0.25,
      opFold(cur(), {
        groups: [
          { sel: (f) => inPR(f, 'K_BE', 'R_EC') && below(f, 0), line: [Bt, Pp], side: Lc, dir: 1 },
        ],
      }),
    );
    push(
      'kiteR2',
      0.25,
      opFold(cur(), {
        groups: [
          { sel: (f) => inPR(f, 'K_NB', 'L_AN') && below(f, 0), line: [Bt, Qp], side: Rc, dir: 1 },
        ],
      }),
    );
    push('unkite2', 0.5, opUnfold(cur(), OPS, [OPS.length - 2, OPS.length - 1]));
    push(
      'petal2',
      1,
      opPetal(cur(), {
        central: (f) => inPR(f, 'K'),
        kiteL: (f) => inPR(f, 'K'),
        kiteR: (f) => inPR(f, 'K'),
        sideL: (f) => inPR(f, 'R_EC'),
        sideR: (f) => inPR(f, 'L_AN'),
        P: Pp,
        Q: Qp,
        Bt,
      }),
    );
    const legSel = (half) => (f, S, rk) =>
      isSq(f) && below(f, yH + 2e-3) && half > 0 === stackPos(S, f, rk) >= 0.5;
    push(
      'narrowF',
      0.5,
      opFold(cur(), {
        groups: [
          {
            sel: (f, S, rk) => legSel(1)(f, S, rk) && mc(f)[0] < 0,
            line: [Bt, XL],
            side: [-0.4, -0.6],
            dir: 1,
          },
          {
            sel: (f, S, rk) => legSel(1)(f, S, rk) && mc(f)[0] > 0,
            line: [Bt, XR],
            side: [0.4, -0.6],
            dir: 1,
          },
        ],
      }),
    );
    push(
      'narrowB',
      0.5,
      opFold(cur(), {
        groups: [
          {
            sel: (f) => isSq(f) && below(f, yH + 2e-3) && mc(f)[0] < 0,
            line: [Bt, XL],
            side: [-0.4, -0.6],
            dir: -1,
            h: 'bottom',
          },
          {
            sel: (f) => isSq(f) && below(f, yH + 2e-3) && mc(f)[0] > 0,
            line: [Bt, XR],
            side: [0.4, -0.6],
            dir: -1,
            h: 'bottom',
          },
        ],
      }),
    );
    function reverse(S, legSel2, line, side) {
      const rk = rankOf(S),
        sp = /* @__PURE__ */ new Map(),
        sps = /* @__PURE__ */ new Map(),
        stack = /* @__PURE__ */ new Map();
      for (const f of S.F)
        if (legSel2(f)) {
          const v = stackPos(S, f, rk);
          sp.set(f.id, v);
          sps.set(f.id, v);
          stack.set(f.id, 1);
        }
      const G = {
        sel: (f) => legSel2(f),
        line,
        side,
        dir: 1,
        h: 'mid',
        place: 'between',
        split2: sp,
        split2s: sps,
        stackIds: stack,
      };
      const r = opFold(S, { groups: [G] });
      return r;
    }
    const NECK = [
        [-0.25, -0.6],
        [0.1, -0.448],
      ],
      TAIL = [
        [0.25, -0.6],
        [-0.1, -0.448],
      ];
    push(
      'neck',
      1,
      reverse(cur(), (f) => isSq(f) && mc(f)[0] < -1e-4 && below(f, yH + 2e-3), NECK, [-0.1, -1.2]),
    );
    push(
      'tail',
      1,
      reverse(cur(), (f) => isSq(f) && mc(f)[0] > 1e-4 && below(f, yH + 2e-3), TAIL, [0.1, -1.2]),
    );
    const HEAD = [
        [-0.558, 1e-3],
        [-0.854, 0.052],
      ],
      inNeck = (f) =>
        isSq(f) &&
        f.P.some((p) => {
          const X = ap(f.T, p[0], p[1]);
          return X[0] < -0.5 && X[1] > -0.03;
        });
    push('head', 1, reverse(cur(), inNeck, HEAD, [-0.66, 0.16]));
    return {
      OPS,
      STATES,
      EPS,
      STRIPFACE,
      ap,
      rotT,
      mc,
      inPR,
      PR,
      unit,
      cross3,
      sub,
      add,
      mul,
      mv,
      mm,
      rotM,
      Bt,
      Pp,
      Qp,
      yH,
      cen,
      // the faces at fold-time T
      at(T) {
        const n = OPS.length;
        if (T <= 0) return STATES[0].F;
        if (T >= n) return STATES[n].F;
        const k = Math.floor(T),
          x = T - k,
          o = OPS[k];
        if (x <= 0) return STATES[k].F;
        if (o.at) return o.S0.F.map((f) => ({ ...f, T: o.at(f, x) }));
        const th = 1 - 0.9 * Math.sin(PI * x);
        return o.S0.F.map((f) => {
          const m = o.mot[f.id];
          if (!m) return f;
          const zr = m[0].p[2];
          let T2 = { R: f.T.R, t: [f.T.t[0], f.T.t[1], zr + (f.T.t[2] - zr) * th] };
          for (const s of m) {
            const w = s.w || [0, 1],
              q = clamp((x - w[0]) / (w[1] - w[0])),
              e = q * q * (3 - 2 * q);
            T2 = rotT(T2, s.p, s.a, s.th * e);
          }
          return { ...f, T: T2 };
        });
      },
      orderAt(T) {
        const n = OPS.length;
        const k = Math.min(n, Math.max(0, Math.floor(T)));
        return (k < n && T > k ? OPS[k].S0 : STATES[k]).O;
      },
    };
  })();
  const FOLDS = FD.OPS.map((o) => ({ k: o.k, beats: o.beats, guide: o.guide }));
  const STRIP = FD.STRIPFACE;
  function paperAt(T) {
    return FD.at(T);
  }
  function CREASES() {
    return FD.STATES[FD.STATES.length - 1].C;
  }
  const FOLD_SCHED = [
    ['corner', 4.5, 5],
    ['tear', 5, 5.25],
    ['open', 5.3, 5.5],
    ['diag', 5.55, 5.75],
    ['book1', 5.8, 6],
    ['book2', 6.05, 6.25],
    ['tilt', 6.3, 6.5],
    ['collapse', 6.55, 7],
    ['kiteL', 7.05, 7.25],
    ['kiteR', 7.3, 7.5],
    ['top', 7.55, 7.75],
    ['unkite', 7.8, 8],
    ['petal', 8.05, 8.5],
    ['turn', 8.55, 8.75],
    ['kiteL2', 8.8, 9],
    ['kiteR2', 9.05, 9.25],
    ['unkite2', 9.3, 9.5],
    ['petal2', 9.55, 10],
    ['narrowF', 10.05, 10.25],
    ['narrowB', 10.3, 10.5],
    ['neck', 10.55, 10.75],
    ['tail', 10.8, 11],
    ['head', 11.05, 11.25],
  ];
  const SPREAD_B = [11.3, 11.75];
  function foldT(b) {
    let T = 0;
    for (let i = 0; i < FOLD_SCHED.length; i++) {
      const [, b0, b1] = FOLD_SCHED[i];
      if (b >= b1) {
        T = i + 1;
        continue;
      }
      if (b > b0) {
        T = i + (b - b0) / (b1 - b0);
      }
      break;
    }
    return T;
  }
  const CRANE_C = [0, -0.3, 0];
  const PETAL_AT = [0.855, 0.225, 0.215, 1.9];
  const CR = (() => {
    const S = FD.STATES[FD.STATES.length - 1],
      N = FD.OPS.length;
    const opIds = (k) => {
      const o = FD.OPS.find((x) => x.k === k);
      return new Set(Object.keys(o.mot).map(Number));
    };
    const has = (f, set) => set.has(f.id) || f.lin.some((a) => set.has(a));
    const NECKS = opIds('neck'),
      TAILS = opIds('tail'),
      HEADS = opIds('head');
    let zmin = 1e9,
      zmax = -1e9;
    for (const f of S.F) {
      zmin = Math.min(zmin, f.T.t[2]);
      zmax = Math.max(zmax, f.T.t[2]);
    }
    const zm = (zmin + zmax) / 2,
      yH = FD.yH;
    const grp = /* @__PURE__ */ new Map();
    let yK = 1e9;
    for (const f of S.F) {
      const c = FD.mc(f);
      let g = 'body';
      if (has(f, HEADS)) g = 'head';
      else if (has(f, NECKS)) g = 'neck';
      else if (has(f, TAILS)) g = 'tail';
      else if (c[1] > yH + 1e-4) g = f.T.t[2] > zm ? 'wingF' : 'wingB';
      else g = f.T.t[2] > zm ? 'bodyF' : 'bodyB';
      if (g === 'bodyF' || g === 'bodyB')
        for (const p of f.P) yK = Math.min(yK, FD.ap(f.T, p[0], p[1])[1]);
      grp.set(f.id, g);
    }
    const gs = {},
      gn = {},
      gz = {};
    for (const f of S.F) {
      const g = grp.get(f.id);
      gs[g] = (gs[g] || 0) + f.T.t[2];
      gn[g] = (gn[g] || 0) + 1;
    }
    for (const g in gs) gz[g] = gs[g] / gn[g];
    return { S, grp, zm, yH, yK, gz };
  })();
  function craneFaces(o = {}) {
    const sp = o.spread ?? 1,
      flap = o.flap ?? 0,
      puff = o.puff ?? sp,
      droop = o.droop ?? 0,
      neck = o.neck ?? 0;
    const w = sp * (Math.PI / 2 - 0.16) + flap + droop,
      ps = 0.28 * puff,
      ax = [1, 0, 0],
      K0 = [0, CR.yK, CR.zm],
      thin = 1 - 0.8 * clamp(sp / 0.3);
    const nb = [-0.08, -0.5, CR.zm];
    return CR.S.F.map((f) => {
      const g = CR.grp.get(f.id),
        gz = CR.gz[g];
      let T = f.T;
      if (thin < 1) T = { R: T.R, t: [T.t[0], T.t[1], gz + (T.t[2] - gz) * thin] };
      if (g === 'wingF') T = FD.rotT(FD.rotT(T, [0, CR.yH, gz], ax, w - ps), K0, ax, ps);
      else if (g === 'wingB') T = FD.rotT(FD.rotT(T, [0, CR.yH, gz], ax, ps - w), K0, ax, -ps);
      else if (g === 'bodyF') T = FD.rotT(T, K0, ax, ps);
      else if (g === 'bodyB') T = FD.rotT(T, K0, ax, -ps);
      else if ((g === 'neck' || g === 'head') && neck) T = FD.rotT(T, nb, [0, 0, 1], neck);
      return { ...f, T, grp: g };
    });
  }
  function viewMat(v) {
    const cy = Math.cos(v.yaw || 0),
      sy = Math.sin(v.yaw || 0),
      cp = Math.cos(v.pitch || 0),
      spp = Math.sin(v.pitch || 0),
      cr = Math.cos(v.roll || 0),
      sr = Math.sin(v.roll || 0);
    const Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy],
      Rx = [1, 0, 0, 0, cp, -spp, 0, spp, cp],
      Rz = [cr, -sr, 0, sr, cr, 0, 0, 0, 1];
    return FD.mm(Rz, FD.mm(Rx, Ry));
  }
  function paperProject(v) {
    const M = v.M || viewMat(v),
      c = v.c || CRANE_C,
      s = v.s;
    return (X) => {
      const d = [X[0] - c[0], X[1] - c[1], X[2] - c[2]],
        Y = FD.mv(M, d);
      return [v.x + Y[0] * s, v.y - Y[1] * s, Y[2]];
    };
  }
  function paperBounds(F, v) {
    const pr = paperProject(v);
    let a = 1e9,
      b = 1e9,
      c = -1e9,
      d = -1e9;
    for (const f of F)
      for (const p of f.P) {
        const X = pr(FD.ap(f.T, p[0], p[1]));
        a = Math.min(a, X[0]);
        b = Math.min(b, X[1]);
        c = Math.max(c, X[0]);
        d = Math.max(d, X[1]);
      }
    return [a, b, c, d];
  }
  function paperNeighbours(F) {
    let key = 'pnb:';
    for (const f of F) key += f.id + '.' + f.P.length + ',';
    return memo(key, () => {
      const nb = /* @__PURE__ */ new Map(),
        E = [];
      for (const f of F)
        for (let i = 0; i < f.P.length; i++)
          if (f.E[i] === 'c') E.push({ f, i, a: f.P[i], b: f.P[(i + 1) % f.P.length] });
      for (const e of E) {
        const dx = e.b[0] - e.a[0],
          dy = e.b[1] - e.a[1],
          L = Math.hypot(dx, dy),
          mx = (e.a[0] + e.b[0]) / 2,
          my = (e.a[1] + e.b[1]) / 2,
          nx = (-dy / L) * 1e-4,
          ny = (dx / L) * 1e-4;
        let hit = null;
        for (const g of F) {
          if (g === e.f) continue;
          const px = mx - nx,
            py = my - ny,
            qx = mx + nx,
            qy = my + ny;
          const inG = (x, y) => {
            let c = false;
            const P = g.P;
            for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
              const a = P[i],
                b = P[j];
              if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0])
                c = !c;
            }
            return c;
          };
          if (inG(px, py) || inG(qx, qy)) {
            hit = g.id;
            break;
          }
        }
        if (!nb.has(e.f.id)) nb.set(e.f.id, []);
        nb.get(e.f.id)[e.i] = hit;
      }
      return nb;
    });
  }
  function drawPaper(g, F, v, o = {}) {
    if (!F || !F.length) return;
    const M = v.M || viewMat(v),
      pr = paperProject({ ...v, M }),
      s = v.s,
      dark = !!o.dark;
    const L = FD.unit(o.light || [-0.45, 0.62, 0.64]),
      inkC = o.ink || (dark ? [226, 228, 246] : INK),
      lw = Math.max(0.7, s * 42e-4) * (o.lw ?? 1);
    const pFront = o.paper || CRANEP,
      pBack = o.back || CRANEB,
      shadeC = o.shade || (dark ? [86, 94, 132] : [168, 160, 150]),
      wet = o.wet ?? 0;
    const nb = paperNeighbours(F),
      byId = new Map(F.map((f) => [f.id, f]));
    const items = F.map((f) => {
      const W2 = f.P.map((p) => pr(FD.ap(f.T, p[0], p[1])));
      let z = 0;
      for (const p of W2) z += p[2];
      const nm = FD.unit([f.T.R[2], f.T.R[5], f.T.R[8]]),
        n = FD.mv(M, nm);
      return { f, W: W2, z: z / W2.length, n, nm };
    });
    items.sort((a, b) => a.z - b.z);
    const vis = items.map((it, i) => {
      if (items.length < 24) return true;
      const c = it.W.reduce((a, p) => [a[0] + p[0] / it.W.length, a[1] + p[1] / it.W.length], [0, 0]);
      const S = [c].concat(it.W.map((p) => [c[0] + (p[0] - c[0]) * 0.82, c[1] + (p[1] - c[1]) * 0.82]));
      return !S.every((q) => {
        for (let j = i + 1; j < items.length; j++) if (inPoly(items[j].W, q[0], q[1])) return true;
        return false;
      });
    });
    const tau2 = Math.pow(Math.max(1.6, lw * 1.4), 2),
      EG = [];
    for (let i = 0; i < items.length; i++) {
      if (!vis[i]) continue;
      const { f, W: W2 } = items[i];
      for (let e = 0; e < W2.length; e++)
        if (f.E[e] !== 't' || o.tear) EG.push([i, e, W2[e], W2[(e + 1) % W2.length]]);
    }
    const dup = /* @__PURE__ */ new Set(),
      near = (p, q) => (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]) < tau2;
    for (let p = 0; p < EG.length; p++) {
      const a = EG[p][2],
        b = EG[p][3];
      for (let q = p + 1; q < EG.length; q++) {
        const c = EG[q][2],
          d = EG[q][3];
        if ((near(a, c) && near(b, d)) || (near(a, d) && near(b, c))) {
          dup.add(EG[p][0] * 64 + EG[p][1]);
          break;
        }
      }
    }
    const strong = [],
      faint = [];
    for (let i = 0; i < items.length; i++) {
      if (!vis[i]) continue;
      const { f, W: W2, n, nm } = items[i];
      const front = n[2] >= 0,
        nv = front ? nm : [-nm[0], -nm[1], -nm[2]],
        lam = nv[0] * L[0] + nv[1] * L[1] + nv[2] * L[2];
      const k = clamp(0.66 + 0.5 * lam),
        base = mixc(front ? pFront : pBack, wet > 0 ? [178, 190, 200] : pFront, wet * 0.55);
      const glowK = o.glow ? clamp(-lam * 1.6) : 0,
        col =
          glowK > 0
            ? mixc(mixc(shadeC, base, k), mixc(base, [255, 238, 206], 0.35), glowK * (o.glow ?? 1))
            : mixc(shadeC, base, k);
      const SW = W2.map((p) => [p[0], p[1]]);
      spot(g, SW, col, { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.12 });
      const big = Math.abs(area2(SW)) > 40;
      if ((big && (o.dots ?? true) && s > 110) || (big && (wet > 0 || o.stain || o.petal))) {
        const O = pr(FD.ap(f.T, 0, 0)),
          U = pr(FD.ap(f.T, 1, 0)),
          V = pr(FD.ap(f.T, 0, 1));
        g.save();
        g.beginPath();
        pathOf(g, SW);
        g.clip();
        g.transform(U[0] - O[0], U[1] - O[1], V[0] - O[0], V[1] - O[1], O[0], O[1]);
        paperPrint(g, f, {
          s,
          front,
          dark,
          wet,
          stain: o.stain || 0,
          petal: o.petal,
          dots: (o.dots ?? true) && s > 110,
          k,
        });
        g.restore();
      }
      if (k < 0.62 && Math.abs(area2(SW)) > 60)
        hatch(g, SW, {
          sp: Math.max(3, 5.5 * (0.4 + k)),
          ang: -0.8,
          w: Math.max(0.5, lw * 0.5),
          col: mixc(shadeC, inkC, 0.35),
          a: 0.45 * (1 - k / 0.62),
          st: 4,
          jit: 0.4,
        });
      const nbs = nb.get(f.id) || [];
      for (let e = 0; e < W2.length; e++) {
        const a = SW[e],
          b = SW[(e + 1) % W2.length],
          kd = f.E[e];
        let flat = false;
        if (kd === 'c') {
          const h = byId.get(nbs[e]);
          if (h) {
            const m = FD.mv(M, FD.unit([h.T.R[2], h.T.R[5], h.T.R[8]]));
            flat =
              m[0] * n[0] + m[1] * n[1] + m[2] * n[2] > 0.9995 &&
              Math.abs(FD.mv(M, FD.sub(h.T.t, f.T.t))[2]) < FD.EPS * 2.5;
          }
        }
        if ((kd === 't' && !o.tear) || dup.has(i * 64 + e)) continue;
        (kd === 't' ? faint : flat ? faint : strong).push([a, b]);
      }
      if (strong.length > 40) {
        lines(g, strong.splice(0), { w: lw * 1.25, col: inkC, a: 0.9, jit: 0.35 });
      }
      if (faint.length > 40) {
        lines(g, faint.splice(0), { w: lw * 0.55, col: mixc(inkC, col, 0.55), a: 0.7, jit: 0.25 });
      }
      if (strong.length) lines(g, strong.splice(0), { w: lw * 1.25, col: inkC, a: 0.9, jit: 0.35 });
      if (faint.length)
        lines(g, faint.splice(0), { w: lw * 0.55, col: mixc(inkC, col, 0.55), a: 0.7, jit: 0.25 });
    }
    if (o.glow) {
      const xr = [];
      for (let i = 0; i < items.length; i++) {
        const { W: W2, n, nm } = items[i];
        const front = n[2] >= 0,
          nv = front ? nm : [-nm[0], -nm[1], -nm[2]];
        if (nv[0] * L[0] + nv[1] * L[1] + nv[2] * L[2] > 0) continue;
        for (let e = 0; e < W2.length; e++) {
          const a = [W2[e][0], W2[e][1]],
            b2 = [W2[(e + 1) % W2.length][0], W2[(e + 1) % W2.length][1]];
          if (!xr.some(([c, d]) => (near(a, c) && near(b2, d)) || (near(a, d) && near(b2, c))))
            xr.push([a, b2]);
        }
      }
      if (xr.length)
        lines(g, xr, {
          w: lw * 0.6,
          col: mixc(inkC, [230, 200, 160], 0.45),
          a: 0.32 * (o.glow ?? 1),
          jit: 0.3,
        });
    }
  }
  function placeFaces(F, o = {}) {
    const M = viewMat({ yaw: o.yaw || 0, pitch: o.pitch || 0, roll: o.roll || 0 }),
      k = o.scale ?? 1,
      c = o.c || CRANE_C,
      p = o.pos || [0, 0, 0];
    const R = k === 1 ? M : M.map((x) => x * k);
    return F.map((f) => ({
      ...f,
      T: { R: FD.mm(R, f.T.R), t: FD.add(FD.mul(FD.mv(M, FD.sub(f.T.t, c)), k), p) },
      k,
    }));
  }
  function area2(P) {
    let a = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i],
        q = P[(i + 1) % P.length];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return a / 2;
  }
  function paperPrint(g, f, o) {
    const [u0, v0, u1, v1] = bbox(f.P),
      sp = 0.125,
      px = 1 / o.s;
    if (o.dots) {
      g.beginPath();
      const r = Math.max(0.6 * px, 6e-3);
      for (let u = Math.ceil(u0 / sp) * sp; u <= u1; u += sp)
        for (let v = Math.ceil(v0 / sp) * sp; v <= v1; v += sp) g.rect(u - r, v - r, 2 * r, 2 * r);
      g.fillStyle = rgb(o.dark ? [150, 160, 210] : PENCIL, 0.3);
      g.fill();
    }
    const blots = memo('rainBlots', () => {
      const R = rng(9171),
        b = [];
      for (let i = 0; i < 46; i++) b.push([R() * 2 - 1, R() * 2 - 1, 0.03 + 0.09 * R() * R(), R()]);
      return b;
    });
    if (o.wet > 0) {
      g.beginPath();
      for (const [x, y, r, h] of blots) {
        if (h > o.wet * 1.1) continue;
        g.moveTo(x + r, y);
        for (let k = 1; k <= 12; k++) {
          const a = (k / 12) * TAU,
            rr2 = r * (1 + 0.18 * Math.sin(a * 3 + h * 9));
          g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
        }
      }
      g.fillStyle = rgb([120, 138, 156], 0.22 * Math.min(1, o.wet * 1.4));
      g.fill();
    }
    if (o.stain > 0) {
      g.beginPath();
      for (const [x, y, r, h] of blots) {
        if (h > 0.7) continue;
        g.moveTo(x + r * 1.05, y);
        for (let k = 1; k <= 14; k++) {
          const a = (k / 14) * TAU,
            rr2 = r * 1.05 * (1 + 0.15 * Math.sin(a * 3 + h * 9));
          g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
        }
      }
      g.strokeStyle = rgb([160, 128, 92], 0.5 * o.stain);
      g.lineWidth = Math.max(px * 1.2, 4e-3);
      g.stroke();
    }
    if (o.petal) {
      const [x, y, r, a] = o.petal;
      if (x > u0 - r && x < u1 + r && y > v0 - r && y < v1 + r) {
        const ca = Math.cos(a),
          sa = Math.sin(a),
          hw = (q) => ((0.44 * r) / 0.391) * Math.pow(clamp(q), 0.55) * Math.pow(1 - clamp(q), 0.85);
        const at = (q, w) => {
          const s = -r + 2 * r * q;
          return [x + s * ca - w * sa, y + s * sa + w * ca];
        };
        const side = (q0, q1, sg, n) => {
          const o2 = [];
          for (let i = 0; i <= n; i++) {
            const q = q0 + ((q1 - q0) * i) / n;
            o2.push(at(q, sg * hw(q)));
          }
          return o2;
        };
        const lit = clamp(0.55 + 0.45 * o.k),
          sh = (c) => mixc([96, 64, 84], c, lit);
        const P = side(0, 1, 1, 24).concat(side(1, 0, -1, 24));
        g.beginPath();
        pathOf(g, P);
        g.fillStyle = rgb(sh([250, 216, 224]), 1);
        g.fill();
        const Tq = side(0.5, 1, 1, 12).concat(side(1, 0.5, -1, 12));
        for (let i = 0; i <= 8; i++) {
          const u = i / 8,
            q = 0.5 + 0.035 * Math.sin(u * TAU * 1.5 + 0.7);
          Tq.push(at(q, -hw(0.5) + 2 * hw(0.5) * u));
        }
        g.beginPath();
        pathOf(g, Tq);
        g.fillStyle = rgb(sh([236, 140, 166]), 1);
        g.fill();
        const vein = [];
        for (const fr of [-0.62, -0.32, 0, 0.32, 0.62]) {
          const pts = [];
          for (let i = 0; i <= 10; i++) {
            const q = 0.04 + ((0.86 - 0.12 * Math.abs(fr)) * i) / 10;
            pts.push(at(q, fr * hw(q) * 0.82));
          }
          vein.push(pts);
        }
        g.beginPath();
        for (const pts of vein) {
          g.moveTo(pts[0][0], pts[0][1]);
          for (const q of pts) g.lineTo(q[0], q[1]);
        }
        g.strokeStyle = rgb(sh([206, 108, 138]), 0.55);
        g.lineWidth = Math.max(px * 1.1, 25e-4);
        g.stroke();
        g.beginPath();
        const G0 = at(0.18, hw(0.18) * 0.25),
          G1 = at(0.5, hw(0.5) * 0.3);
        g.moveTo(G0[0], G0[1]);
        g.lineTo(G1[0], G1[1]);
        g.strokeStyle = rgb([255, 250, 252], 0.7 * lit);
        g.lineWidth = Math.max(px * 1.6, 4e-3);
        g.stroke();
        g.beginPath();
        pathOf(g, P);
        g.strokeStyle = rgb([168, 82, 108], 0.9);
        g.lineWidth = Math.max(px * 1.6, 4e-3);
        g.stroke();
      }
    }
  }
  function paperShadow(g, F, v, o = {}) {
    const L = FD.unit(o.light || [-0.45, 0.62, 0.64]),
      y0 = o.y0 ?? -1.2,
      pr = paperProject(v),
      polys = [];
    for (const f of F) {
      const P = f.P.map((p) => {
        const X = FD.ap(f.T, p[0], p[1]),
          t = (X[1] - y0) / L[1];
        const Q = [X[0] - L[0] * t, y0, X[2] - L[2] * t];
        return pr(Q);
      });
      if (area2(P) < 0) P.reverse();
      polys.push(P);
    }
    g.save();
    g.beginPath();
    for (const P of polys)
      pathOf(
        g,
        P.map((p) => [p[0], p[1]]),
      );
    g.fillStyle = rgb(o.col || [120, 100, 86], o.a ?? 0.22);
    g.fill();
    g.restore();
  }
  const LIGHT = {
    morning: {
      L: [-0.5, 0.5, -0.7],
      sun: [255, 236, 196],
      tint: [250, 246, 236],
      shade: [176, 166, 156],
      wall: WALL,
      sky: SKYM,
      glass: [214, 232, 240],
    },
    dusk: {
      L: [-0.62, 0.42, -0.66],
      sun: [250, 180, 120],
      tint: [250, 226, 200],
      shade: [150, 120, 120],
      wall: [226, 200, 178],
      sky: [238, 170, 128],
      glass: [244, 196, 150],
    },
    night: {
      L: [-0.3, 0.8, -0.52],
      sun: [190, 206, 240],
      tint: [214, 220, 236],
      shade: [78, 86, 120],
      wall: [70, 76, 110],
      sky: NIGHTB,
      glass: [70, 84, 130],
    },
  };
  const SHADE2 = [130, 120, 140];
  const ROOM = {
    deskY: 0,
    wallZ: -3.2,
    win: { x0: -2.3, x1: 2.3, y0: 0.75, y1: 3.35 },
    nb: { x0: -2.15, x1: 2.15, z0: -1.45, z1: 1.45, spine: 0 },
  };
  const ROOMV = {
    desk: { x: 540, y: 560, s: 178, yaw: 0, pitch: 0.56, c: [0, 0.75, -0.7] },
    cover: { x: 540, y: 600, s: 380, yaw: 0.1, pitch: 0.5, c: [1, 0.42, -0.15] },
    window: { x: 540, y: 540, s: 190, yaw: 0, pitch: 0.1, c: [0, 1.8, -1.4] },
  };
  const PAGE_LIE = { R: [1, 0, 0, 0, 0, 1, 0, -1, 0], t: [1.08, 0.012, -0.42] };
  function onDesk(F, T) {
    return F.map((f) => ({ ...f, T: { R: FD.mm(T.R, f.T.R), t: FD.add(FD.mv(T.R, f.T.t), T.t) } }));
  }
  function roomQuad(g, pr, o, ex, ey, w, h, fill, draw) {
    const P = [
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ].map(([a, b]) =>
      pr([o[0] + ex[0] * a + ey[0] * b, o[1] + ex[1] * a + ey[1] * b, o[2] + ex[2] * a + ey[2] * b]),
    );
    const S2 = P.map((p) => [p[0], p[1]]);
    if (fill) spot(g, S2, fill, { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.18 });
    if (draw) {
      const O = pr(o),
        U = pr([o[0] + ex[0], o[1] + ex[1], o[2] + ex[2]]),
        V = pr([o[0] + ey[0], o[1] + ey[1], o[2] + ey[2]]);
      g.save();
      g.beginPath();
      pathOf(g, S2);
      g.clip();
      g.transform(U[0] - O[0], U[1] - O[1], V[0] - O[0], V[1] - O[1], O[0], O[1]);
      draw(g);
      g.restore();
    }
    return S2;
  }
  function room(g, v, o = {}) {
    const t = o.time || 'morning',
      Lt = LIGHT[t],
      pr = paperProject(v),
      night = t === 'night',
      dusk = t === 'dusk',
      px = 1 / v.s;
    const inkC = night ? [200, 206, 236] : INK;
    ground(g, Lt.wall);
    const W2 = ROOM.win,
      wz = ROOM.wallZ;
    roomQuad(g, pr, [-9, -1, wz], [1, 0, 0], [0, 1, 0], 18, 9, Lt.wall, (c) => {
      const R = rng(41);
      c.beginPath();
      for (let i = 0; i < 700; i++) {
        const x = R() * 18,
          y = R() * 9,
          l = 0.08 + R() * 0.12;
        c.moveTo(x, y);
        c.lineTo(x + l * 0.9, y + l * 0.4);
      }
      c.strokeStyle = rgb(shade(Lt.wall, 0.18), 0.35);
      c.lineWidth = px * 1.1;
      c.stroke();
    });
    const sky2 = roomQuad(
      g,
      pr,
      [W2.x0, W2.y0, wz + 0.01],
      [1, 0, 0],
      [0, 1, 0],
      W2.x1 - W2.x0,
      W2.y1 - W2.y0,
      Lt.sky,
      (c) => windowView(c, t, W2.x1 - W2.x0, W2.y1 - W2.y0, px),
    );
    const fr = (x0, y0, x1, y1) => {
      const P = [
        [x0, y0],
        [x1, y0],
        [x1, y1],
        [x0, y1],
      ].map((p) => pr([p[0], p[1], wz + 0.02]));
      spot(
        g,
        P.map((p) => [p[0], p[1]]),
        night ? [96, 100, 140] : [244, 238, 226],
        { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.15 },
      );
      pen(g, close(P.map((p) => [p[0], p[1]])), {
        w: Math.max(1, v.s * 8e-3),
        col: inkC,
        a: 0.8,
        wob: 0.4,
        taper: 0,
        land: 0.1,
      });
    };
    const mw = 0.07,
      mx = (W2.x0 + W2.x1) / 2,
      my = (W2.y0 + W2.y1) / 2;
    fr(W2.x0 - mw, W2.y0 - mw, W2.x1 + mw, W2.y0);
    fr(W2.x0 - mw, W2.y1, W2.x1 + mw, W2.y1 + mw);
    fr(W2.x0 - mw, W2.y0, W2.x0, W2.y1);
    fr(W2.x1, W2.y0, W2.x1 + mw, W2.y1);
    fr(mx - mw / 2, W2.y0, mx + mw / 2, W2.y1);
    fr(W2.x0, my - mw / 2, W2.x1, my + mw / 2);
    const sill = [
      [W2.x0 - 0.25, W2.y0 - 0.12, wz],
      [W2.x1 + 0.25, W2.y0 - 0.12, wz],
      [W2.x1 + 0.25, W2.y0 - 0.12, wz + 0.3],
      [W2.x0 - 0.25, W2.y0 - 0.12, wz + 0.3],
    ].map(pr);
    spot(
      g,
      sill.map((p) => [p[0], p[1]]),
      night ? [110, 112, 150] : [236, 226, 206],
      { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.2 },
    );
    pen(g, close(sill.map((p) => [p[0], p[1]])), {
      w: Math.max(1, v.s * 7e-3),
      col: inkC,
      a: 0.7,
      wob: 0.4,
      taper: 0,
      land: 0.1,
    });
    const D = roomQuad(
      g,
      pr,
      [-6, ROOM.deskY, wz],
      [1, 0, 0],
      [0, 0, 1],
      12,
      9,
      night ? [92, 76, 84] : dusk ? [196, 138, 104] : [204, 156, 112],
      (c) => {
        const runs = memo('deskGrain', () => {
          const o2 = [];
          for (let i = 0; i < 64; i++) {
            const z0 = i * 0.14 + noise(i, 3, 7) * 0.06,
              pts = [];
            for (let x = 0; x <= 12; x += 0.15)
              pts.push([x, z0 + 0.05 * Math.sin(x * 0.9 + i) + 0.04 * noise(x * 0.7, i, 9)]);
            o2.push(pts);
          }
          return o2;
        });
        lines(c, runs, { w: px * 1.1, col: night ? [60, 50, 64] : [150, 100, 64], a: 0.34, jit: 0 });
      },
    );
    notebook(g, pr, v, o, Lt);
    {
      const L = FD.unit(Lt.L),
        pane = (x0, y0, x1, y1) =>
          [
            [x0, y0],
            [x1, y0],
            [x1, y1],
            [x0, y1],
          ].map(([x, y]) => {
            const X = [x, y, wz],
              tt = (X[1] - ROOM.deskY) / L[1];
            return [X[0] - L[0] * tt, ROOM.deskY + 0.012, X[2] - L[2] * tt];
          });
      const panes = [
        [W2.x0, W2.y0, mx - mw / 2, my - mw / 2],
        [mx + mw / 2, W2.y0, W2.x1, my - mw / 2],
        [W2.x0, my + mw / 2, mx - mw / 2, W2.y1],
        [mx + mw / 2, my + mw / 2, W2.x1, W2.y1],
      ].map((q) =>
        pane(...q)
          .map(pr)
          .map((p) => [p[0], p[1]]),
      );
      g.save();
      g.beginPath();
      pathOf(g, D);
      for (const P of panes) pathOf(g, P.slice().reverse());
      g.fillStyle = rgb(night ? [20, 24, 50] : Lt.shade, night ? 0.28 : 0.2);
      g.fill('evenodd');
      if (t === 'morning') {
        g.fillStyle = rgb(SHADE2, 0.2);
        g.fill('evenodd');
      }
      g.restore();
      if (!night)
        for (const P of panes)
          spot(g, P, mixc(Lt.sun, [255, 255, 255], 0.3), {
            a: 0.16,
            op: 'source-over',
            mis: 0,
            wob: 0,
            raw: true,
            tooth: 0.55,
          });
      if (!night)
        hatch(g, D, {
          sp: 6,
          ang: -0.75,
          w: 1,
          col: shade(Lt.shade, 0.25),
          a: 0.18,
          st: 6,
          tone: (x, y) => ramp(y, H * 0.62, H * 1.05),
        });
    }
    pencilObj(g, pr, v, [-3.1, 0, 0.9], -0.32, night);
  }
  function windowView(c, t, w, h, px) {
    const night = t === 'night',
      dusk = t === 'dusk';
    if (night) {
      c.beginPath();
      const R2 = rng(77);
      for (let i = 0; i < 60; i++) {
        const x = R2() * w,
          y = R2() * h;
        c.rect(x, y, px * 2.2, px * 2.2);
      }
      c.fillStyle = rgb([236, 236, 250], 0.8);
      c.fill();
      c.beginPath();
      c.arc(w * 0.72, h * 0.72, 0.26, 0, TAU);
      c.fillStyle = rgb(MOON, 1);
      c.fill();
    } else {
      const cl = (x, y, r) => {
        const P = [];
        for (let i = 0; i < 40; i++) {
          const a = (i / 40) * TAU,
            m = 1 + 0.25 * Math.abs(Math.sin(a * 2.5 + x));
          P.push([x + Math.cos(a) * r * m * 1.4, Math.max(y, y + Math.sin(a) * r * m * 0.6)]);
        }
        c.beginPath();
        pathOf(c, P);
        c.fillStyle = rgb(dusk ? [250, 214, 180] : [250, 250, 248], 0.95);
        c.fill();
      };
      cl(w * 0.25, h * 0.62, 0.32);
      cl(w * 0.7, h * 0.8, 0.24);
      if (dusk) {
        c.beginPath();
        c.arc(w * 0.2, h * 0.25, 0.22, 0, TAU);
        c.fillStyle = rgb([252, 226, 160], 1);
        c.fill();
      }
    }
    const br = [
      [w + 0.1, h * 0.95],
      [w * 0.8, h * 0.86],
      [w * 0.62, h * 0.9],
      [w * 0.5, h * 0.84],
    ];
    c.beginPath();
    pathOf(c, br, false);
    c.strokeStyle = rgb(night ? [40, 44, 70] : [96, 80, 64], 1);
    c.lineWidth = 0.035;
    c.stroke();
    const R = rng(5);
    for (let i = 0; i < 16; i++) {
      const p = br[1 + Math.floor(R() * 3)],
        x = p[0] + (R() - 0.5) * 0.5,
        y = p[1] + (R() - 0.6) * 0.3,
        a = R() * TAU;
      c.beginPath();
      c.ellipse(x, y, 0.07, 0.03, a, 0, TAU);
      c.fillStyle = rgb(night ? [44, 56, 80] : dusk ? [150, 120, 70] : LEAF, 0.95);
      c.fill();
    }
  }
  function notebook(g, pr, v, o, Lt) {
    const N = ROOM.nb,
      y = ROOM.deskY + 8e-3,
      night = o.time === 'night',
      px = 1 / v.s;
    const pc = night ? [192, 198, 228] : [250, 248, 240],
      dotc = night ? [126, 136, 196] : PENCIL;
    roomQuad(
      g,
      pr,
      [N.x0 - 0.06, y - 6e-3, N.z0 - 0.06],
      [1, 0, 0],
      [0, 0, 1],
      N.x1 - N.x0 + 0.12,
      N.z1 - N.z0 + 0.12,
      night ? [60, 60, 96] : [70, 92, 120],
    );
    const page = (x0, x1, draw) =>
      roomQuad(g, pr, [x0, y, N.z0], [1, 0, 0], [0, 0, 1], x1 - x0, N.z1 - N.z0, pc, (c) => {
        c.beginPath();
        for (let x = 0.125; x < x1 - x0; x += 0.125)
          for (let z = 0.125; z < N.z1 - N.z0; z += 0.125) c.rect(x - 6e-3, z - 6e-3, 0.012, 0.012);
        c.fillStyle = rgb(dotc, 0.35);
        c.fill();
        if (draw) draw(c);
      });
    page(N.x0, N.spine, (c) => {
      if ((o.crease ?? 0) > 0) {
        c.save();
        c.translate(1.05, 1.45);
        c.scale(0.62, -0.62);
        c.globalAlpha *= o.crease;
        const C = CREASES();
        c.beginPath();
        for (const e of C) {
          c.moveTo(e.a[0], e.a[1]);
          c.lineTo(e.b[0], e.b[1]);
        }
        c.strokeStyle = rgb(BLU, 0.5);
        c.lineWidth = (px * 1.6) / 0.62;
        c.stroke();
        c.strokeRect(-1, -1, 2, 2);
        c.restore();
      }
    });
    page(N.spine, N.x1);
    const sp = [
      [N.spine - 0.03, y + 2e-3, N.z0],
      [N.spine + 0.03, y + 2e-3, N.z0],
      [N.spine + 0.03, y + 2e-3, N.z1],
      [N.spine - 0.03, y + 2e-3, N.z1],
    ]
      .map(pr)
      .map((p) => [p[0], p[1]]);
    spot(g, sp, night ? [40, 40, 70] : [190, 180, 164], {
      a: 0.8,
      op: 'source-over',
      mis: 0,
      wob: 0,
      raw: true,
      tooth: 0.2,
    });
    if (o.stub !== false) {
      const R = rng(13),
        pts = [];
      for (let i = 0; i <= 40; i++) {
        const z = N.z0 + ((N.z1 - N.z0) * i) / 40;
        pts.push(pr([N.spine + 0.06 + 0.035 * R(), y + 4e-3, z]));
      }
      const P = [pr([N.spine, y + 4e-3, N.z0])]
        .concat(pts, [pr([N.spine, y + 4e-3, N.z1])])
        .map((p) => [p[0], p[1]]);
      spot(g, P, pc, { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.2 });
      pen(
        g,
        pts.map((p) => [p[0], p[1]]),
        {
          w: Math.max(0.8, v.s * 4e-3),
          col: night ? [200, 206, 236] : INK,
          a: 0.75,
          wob: 0.3,
          taper: 0,
          land: 0.1,
        },
      );
    }
    const ed = (x0, x1) => {
      const P = [
        [x0, y, N.z0],
        [x1, y, N.z0],
        [x1, y, N.z1],
        [x0, y, N.z1],
      ]
        .map(pr)
        .map((p) => [p[0], p[1]]);
      pen(g, close(P), {
        w: Math.max(1, v.s * 6e-3),
        col: night ? [200, 206, 236] : INK,
        a: 0.8,
        wob: 0.4,
        taper: 0,
        land: 0.1,
      });
    };
    ed(N.x0, N.spine);
    ed(N.spine, N.x1);
    if (o.next > 0) {
      const th = Math.PI * o.next,
        co = Math.cos(th),
        si = Math.sin(th),
        w = N.x1 - N.spine;
      const P = [
        [0, N.z0],
        [w, N.z0],
        [w, N.z1],
        [0, N.z1],
      ]
        .map(([a, z]) => pr([N.spine + a * co, y + 0.01 + a * si, z]))
        .map((p) => [p[0], p[1]]);
      spot(g, P, pc, { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.2 });
      pen(g, close(P), {
        w: Math.max(1, v.s * 6e-3),
        col: night ? [200, 206, 236] : INK,
        a: 0.85,
        wob: 0.4,
        taper: 0,
        land: 0.1,
      });
    }
  }
  function pencilObj(g, pr, v, p0, ang, night) {
    const L = 2.2,
      r = 0.07,
      LC = 0.32,
      LG = 0.1,
      d = [Math.cos(ang), 0, Math.sin(ang)],
      n = [-d[2], 0, d[0]],
      up = [0, 1, 0],
      ax = FD.add(p0, FD.mul(up, r));
    const at = (s, a, k) =>
      FD.add(
        FD.add(ax, FD.mul(d, s)),
        FD.add(FD.mul(n, Math.cos(a) * r * k), FD.mul(up, Math.sin(a) * r * k)),
      );
    const ink = night ? [200, 206, 236] : INK,
      lw = Math.max(0.8, v.s * 4e-3),
      kg = LG / LC,
      items = [];
    const face = (X, col, edge) => {
      const P = X.map(pr);
      items.push({
        P: P.map((q) => [q[0], q[1]]),
        z: P.reduce((a, q) => a + q[2], 0) / P.length,
        col,
        edge,
      });
    };
    const paint = (lit) =>
      mixc(
        night ? [120, 110, 90] : [226, 172, 50],
        night ? [180, 170, 120] : [250, 206, 92],
        clamp(0.5 + 0.5 * lit),
      );
    const wood = (lit) =>
      mixc(
        night ? [120, 104, 92] : [214, 170, 118],
        night ? [160, 140, 120] : [242, 214, 170],
        clamp(0.5 + 0.5 * lit),
      );
    const apex = FD.add(ax, FD.mul(d, L + LC));
    for (let k = 0; k < 6; k++) {
      const a0 = (k / 6) * TAU,
        a1 = ((k + 1) / 6) * TAU,
        lit = Math.sin((a0 + a1) / 2) * 0.8 + Math.cos((a0 + a1) / 2) * 0.2;
      face([at(0, a0, 1), at(0, a1, 1), at(L, a1, 1), at(L, a0, 1)], paint(lit), 0.7);
      face(
        [at(L, a0, 1), at(L, a1, 1), at(L + LC - LG, a1, kg), at(L + LC - LG, a0, kg)],
        wood(lit),
        0.45,
      );
      face(
        [at(L + LC - LG, a0, kg), at(L + LC - LG, a1, kg), apex],
        mixc([44, 44, 54], [92, 92, 104], clamp(0.5 + 0.5 * lit)),
        0.6,
      );
    }
    face(
      [0, 1, 2, 3, 4, 5].map((k) => at(0, (k / 6) * TAU, 1)),
      paint(-0.2),
      0.7,
    );
    items.sort((a, b) => a.z - b.z);
    for (const it of items) {
      spot(g, it.P, it.col, { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.2 });
      pen(g, close(it.P), { w: lw, col: ink, a: it.edge, wob: 0.2, taper: 0, land: 0 });
    }
  }
  const COVER = { x: 0.95, z: -0.15, yaw: -0.5, spread: 0.96 };
  function coverCrane(o = {}) {
    const F = craneFaces({ spread: o.spread ?? COVER.spread, flap: o.flap || 0, neck: o.neck || 0 });
    let ymin = 1e9;
    for (const f of F) for (const p of f.P) ymin = Math.min(ymin, FD.ap(f.T, p[0], p[1])[1]);
    const a = o.yaw ?? COVER.yaw,
      c = Math.cos(a),
      s = Math.sin(a),
      R = [c, 0, s, 0, 1, 0, -s, 0, c];
    return onDesk(F, {
      R,
      t: FD.sub([o.x ?? COVER.x, ROOM.deskY + 0.012, o.z ?? COVER.z], FD.mv(R, [0, ymin, 0])),
    });
  }
  function coverPlate(g, S, o = {}) {
    const v = ROOMV.cover,
      t = o.time || 'morning';
    drawLayer(
      g,
      layer('cover-room' + t + (BOIL % 3), (c) => room(c, v, { time: t, crease: o.crease ?? 0 }), {
        boil: BOIL % 3,
      }),
    );
    const F = coverCrane(o);
    paperShadow(
      g,
      F,
      { ...v, c: v.c },
      { y0: ROOM.deskY + 0.012, light: LIGHT[t].L, col: [96, 72, 52], a: 0.24 },
    );
    drawPaper(g, F, { ...v, c: v.c }, { light: LIGHT[t].L, shade: LIGHT[t].shade, lw: 1.05 });
  }
  const river = (() => {
    const fOn = (b) => {
      const f = Math.round(b2f(b));
      return f - (f & 1);
    };
    const F2 = (S) => S.f - (S.f & 1);
    const BAR0 = 44;
    const HARP = [
      54, 54.125, 54.25, 54.375, 55, 55.125, 55.25, 55.375, 56, 56.125, 56.25, 56.375, 57, 57.125,
      57.25, 57.375,
    ];
    const DROPS = [58.25, 58.37, 58.49, 58.61, 58.73, 58.85];
    const RAINP = [
      43.5, 43.537, 43.571, 43.609, 43.62, 43.724, 43.785, 43.816, 43.831, 43.841, 43.845, 43.885,
      43.914, 43.922, 43.935, 44.052, 44.061, 44.084, 44.115, 44.127, 44.169, 44.224, 44.325,
    ];
    const SUNW = [255, 246, 222],
      GEL = [255, 253, 246];
    const WAT = [92, 146, 154],
      WATM = [78, 130, 144],
      WATD = [62, 110, 128],
      WATR = [46, 84, 96],
      WATL = [170, 206, 200];
    const FOG = [196, 204, 206],
      RAINW = [128, 144, 148],
      RAINWM = [116, 132, 138],
      RAINWD = [100, 116, 124],
      RAINL = [180, 190, 192],
      SKYR = [176, 182, 190];
    const WIL_L = [178, 184, 98],
      WIL_M = [108, 140, 76],
      WIL_D = [50, 82, 60],
      WIL_I = [28, 46, 34];
    const RD_L = [176, 180, 100],
      RD_M = [118, 140, 76],
      RD_D = [60, 86, 56],
      CAT = [118, 78, 48];
    const PAD_L = [156, 188, 104],
      PAD_M = [96, 146, 90],
      PAD_D = [54, 98, 72],
      PAD_I = [30, 58, 44],
      PAD_U = [150, 164, 118];
    const LOT_L = [252, 226, 230],
      LOT_D = [206, 92, 128],
      LOT_I = [116, 42, 72],
      LOT_S = [196, 150, 186],
      SEED2 = [218, 206, 98];
    const TRUNK = [86, 70, 58],
      TRUNK_D = [44, 36, 34];
    const DFR = [214, 64, 40],
      DFD = [110, 32, 26],
      DFE = [120, 40, 34],
      DFW = [236, 240, 244],
      DFV = [96, 92, 104];
    const SHADE_C = [156, 156, 186],
      PAPER_SUN = [255, 246, 226],
      PAPER_GREY = [236, 238, 238];
    const LSUN = [-0.72, 0.42, 0.55],
      LGREY = [-0.25, 0.88, 0.4];
    const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
    const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    const sum3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    function mono(xs, ys) {
      const n = xs.length,
        d = [],
        m = new Array(n);
      for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
      m[0] = 0;
      m[n - 1] = 0;
      for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
      for (let i = 0; i < n - 1; i++) {
        if (d[i] === 0) {
          m[i] = m[i + 1] = 0;
          continue;
        }
        const a = m[i] / d[i],
          b = m[i + 1] / d[i],
          s = a * a + b * b;
        if (s > 9) {
          const t = 3 / Math.sqrt(s);
          m[i] = t * a * d[i];
          m[i + 1] = t * b * d[i];
        }
      }
      return (x) => {
        if (x <= xs[0]) return ys[0];
        if (x >= xs[n - 1]) return ys[n - 1];
        let i = 0;
        while (x > xs[i + 1]) i++;
        const h = xs[i + 1] - xs[i],
          t = (x - xs[i]) / h,
          t2 = t * t,
          t3 = t2 * t;
        return (
          (2 * t3 - 3 * t2 + 1) * ys[i] +
          (t3 - 2 * t2 + t) * h * m[i] +
          (-2 * t3 + 3 * t2) * ys[i + 1] +
          (t3 - t2) * h * m[i + 1]
        );
      };
    }
    const path2 = (keys) => {
      const xs = keys.map((k) => k[0]);
      return {
        x: mono(
          xs,
          keys.map((k) => k[1]),
        ),
        y: mono(
          xs,
          keys.map((k) => k[2]),
        ),
      };
    };
    function bandBelow(x0, x1, y0, amp, seed, y1, sc = 6e-3) {
      const P = [
        [x1, y1],
        [x0, y1],
      ];
      for (let x = x0; x <= x1 + 1; x += 24)
        P.push([x, y0 + amp * (noise(x * sc, seed, 811) - 0.5) * 2]);
      return P;
    }
    let SCR = null,
      SCRS = 0;
    function scratch() {
      const sc = Math.min(SCALE, 2);
      if (!SCR || SCRS !== sc) {
        if (SCR) {
          SCR.width = 0;
          SCR.height = 0;
        }
        SCR = document.createElement('canvas');
        SCR.width = SCR.height = Math.ceil(W * sc);
        SCRS = sc;
      }
      return { cv: SCR, c: SCR.getContext('2d'), sc };
    }
    function stripCopy(g, src, box, dx, h = 4) {
      const { cv, sc } = src,
        ox = src.ox || 0,
        oy = src.oy || 0,
        [x0, y0, x1, y1] = box;
      const sx = Math.max(0, Math.round((x0 - ox) * sc)),
        sw = Math.min(cv.width - sx, Math.round((x1 - x0) * sc));
      if (sw <= 0) return;
      let dy = Math.max(0, Math.round((y0 - oy) * sc));
      const end = Math.min(cv.height, Math.round((y1 - oy) * sc));
      while (dy < end) {
        const y = oy + dy / sc,
          hh = Math.max(1, Math.round((typeof h === 'function' ? h(y) : h) * sc)),
          sh = Math.min(end - dy, hh),
          d = Math.round(dx(y) * sc) / sc;
        g.drawImage(cv, sx, dy, sw, sh, ox + sx / sc + d, y, sw / sc, sh / sc);
        dy += sh;
      }
    }
    function touch(names) {
      for (const n of names) {
        const l = LAYERS.get(n);
        if (l) l.used = FRAME;
      }
    }
    const PDEF = {};
    function defP(name, o, steps) {
      PDEF[name] = { o, steps };
    }
    function pMake(name) {
      const o = PDEF[name].o,
        sc = Math.min(SCALE, 2);
      let L = LAYERS.get(name);
      if (!L || L.sc !== sc || L.done === void 0) {
        if (L) dropLayer(name);
        const w = o.w ?? W,
          h = o.h ?? H,
          cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.ceil(w * sc));
        cv.height = Math.max(1, Math.ceil(h * sc));
        L = { cv, sc, w, h, ox: o.ox ?? 0, oy: o.oy ?? 0, done: 0 };
        LAYERS.set(name, L);
      }
      L.used = FRAME;
      return L;
    }
    function pStep(name, L) {
      const d = PDEF[name],
        i = L.done++,
        c = L.cv.getContext('2d'),
        k0 = KEY,
        b0 = BOIL,
        u0 = UNDRAW;
      KEY = ((h01(name.length, name.charCodeAt(name.length - 2), i) * 1e6) | 0) + i * 104729;
      BOIL = d.o.boil;
      UNDRAW = null;
      c.save();
      c.scale(L.sc, L.sc);
      c.translate(-L.ox, -L.oy);
      c.lineCap = 'round';
      c.lineJoin = 'round';
      try {
        d.steps[i](c);
      } finally {
        c.restore();
        KEY = k0;
        BOIL = b0;
        UNDRAW = u0;
      }
    }
    function getP(name) {
      const L = pMake(name),
        n = PDEF[name].steps.length;
      while (L.done < n) pStep(name, L);
      return L;
    }
    function stepP(name) {
      const L = pMake(name);
      if (L.done >= PDEF[name].steps.length) return false;
      pStep(name, L);
      L.cv.getContext('2d').getImageData(0, 0, 1, 1);
      return true;
    }
    function dropP(names) {
      for (const n of names) if (LAYERS.has(n)) dropLayer(n);
    }
    const PETAL = PETAL_AT;
    const YW = -0.52;
    function craneOn(o) {
      const F = craneFaces({
        spread: o.spread ?? 1,
        droop: o.droop ?? 0,
        flap: o.flap ?? 0,
        neck: o.neck ?? 0,
      });
      return placeFaces(F, {
        yaw: o.yaw || 0,
        pitch: o.tilt || 0,
        roll: o.roll || 0,
        c: [0, YW, CR.zm],
        pos: [0, o.lift || 0, 0],
      });
    }
    function craneModelPt(o, X) {
      const M = viewMat({ yaw: o.yaw || 0, pitch: o.tilt || 0, roll: o.roll || 0 });
      return sum3(FD.mv(M, FD.sub(X, [0, YW, CR.zm])), [0, o.lift || 0, 0]);
    }
    const corners = (f) => f.P.map((p) => FD.ap(f.T, p[0], p[1]));
    function clipY(P, h, sgn) {
      const o = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[i],
          b = P[(i + 1) % P.length],
          ia = (a[1] - h) * sgn >= 0,
          ib = (b[1] - h) * sgn >= 0;
        if (ia) o.push(a);
        if (ia !== ib) {
          const t = (h - a[1]) / (b[1] - a[1]);
          o.push([a[0] + (b[0] - a[0]) * t, h, a[2] + (b[2] - a[2]) * t]);
        }
      }
      return o;
    }
    const HEADTOP = (() => {
      const F = craneFaces({ spread: 1 });
      let hd = null;
      for (const f of F)
        if (f.grp === 'head')
          for (const p of f.P) {
            const X = FD.ap(f.T, p[0], p[1]);
            if (!hd || X[1] > hd[1]) hd = X;
          }
      return hd;
    })();
    function craneReflection(g, F, v, o) {
      const M = viewMat(v),
        pr = paperProject({ ...v, M }),
        L = FD.unit(o.light),
        items = [];
      for (const f of F) {
        const P = clipY(corners(f), 0, 1);
        if (P.length < 3) continue;
        const Q = P.map((X) => pr([X[0], -X[1], X[2]]));
        let z = 0;
        for (const q of Q) z += q[2];
        const nm = [f.T.R[2], f.T.R[5], f.T.R[8]],
          lam = Math.abs(nm[0] * L[0] + nm[1] * L[1] + nm[2] * L[2]);
        items.push({ Q, z: z / Q.length, lit: lam });
      }
      if (!items.length) return;
      items.sort((a, b) => a.z - b.z);
      const { cv, c, sc } = scratch();
      let bx0 = 1e9,
        by0 = 1e9,
        bx1 = -1e9,
        by1 = -1e9;
      for (const it of items)
        for (const q of it.Q) {
          bx0 = Math.min(bx0, q[0]);
          by0 = Math.min(by0, q[1]);
          bx1 = Math.max(bx1, q[0]);
          by1 = Math.max(by1, q[1]);
        }
      bx0 = Math.max(0, Math.floor(bx0 - 14));
      by0 = Math.max(0, Math.floor(by0 - 2));
      bx1 = Math.min(W, Math.ceil(bx1 + 14));
      by1 = Math.min(H, Math.ceil(by1 + 2));
      if (bx1 <= bx0 || by1 <= by0) return;
      c.clearRect(
        Math.floor(bx0 * sc) - 1,
        Math.floor(by0 * sc) - 1,
        Math.ceil((bx1 - bx0) * sc) + 3,
        Math.ceil((by1 - by0) * sc) + 3,
      );
      c.save();
      c.scale(sc, sc);
      for (const it of items) {
        c.beginPath();
        pathOf(
          c,
          it.Q.map((q) => [q[0], q[1]]),
        );
        c.fillStyle = rgb(it.lit > 0.45 ? o.lit : o.dark);
        c.fill();
        c.lineWidth = 1;
        c.strokeStyle = rgb(o.edge, 0.55);
        c.stroke();
      }
      c.restore();
      const y0 = v.y,
        amp = o.amp ?? 3;
      stripCopy(
        g,
        { cv, sc },
        [bx0, by0, bx1, by1],
        (y) =>
          amp *
          clamp((y - y0 + 6) / 70) *
          (Math.sin(y * 0.07 + o.t * 1.9) + 0.5 * Math.sin(y * 0.027 - o.t * 1.2)),
        (y) => 4 + clamp((y - y0) / 50) * 4,
      );
      const gaps = [];
      for (let y = by0 + 2; y < by1; y += 2.5 + h01(Math.round(y), 7, 3) * 3.5) {
        const yy = Math.round(y),
          d = clamp((y - y0) / 120),
          w = (bx1 - bx0) * (0.12 + (0.3 + 0.4 * d) * h01(yy, 8, 3)),
          x = lerp(bx0, bx1 - w, h01(yy, 9, 3));
        gaps.push([
          [x, y],
          [x + w * 0.5, y + (h01(yy, 2, 1) - 0.5)],
          [x + w, y],
        ]);
      }
      lines(g, gaps, { w: 1.6, col: o.water, a: 0.85, jit: 0.6 });
    }
    function craneWaterline(g, F, v, o) {
      const pr = paperProject(v),
        items = [];
      let bx0 = 1e9,
        by0 = 1e9,
        bx1 = -1e9,
        by1 = -1e9;
      for (const f of F) {
        const C = corners(f),
          Q = C.map(pr);
        let z = 0;
        for (const q of Q) {
          z += q[2];
          bx0 = Math.min(bx0, q[0]);
          by0 = Math.min(by0, q[1]);
          bx1 = Math.max(bx1, q[0]);
          by1 = Math.max(by1, q[1]);
        }
        items.push({ f, C, z: z / Q.length });
      }
      items.sort((a, b) => a.z - b.z);
      bx0 = Math.max(0, Math.floor(bx0 - 8));
      by0 = Math.max(0, Math.floor(by0 - 8));
      bx1 = Math.min(W, Math.ceil(bx1 + 8));
      by1 = Math.min(H, Math.ceil(by1 + 8));
      if (bx1 <= bx0 || by1 <= by0) return;
      const { cv, c, sc } = scratch();
      c.clearRect(
        Math.floor(bx0 * sc) - 1,
        Math.floor(by0 * sc) - 1,
        Math.ceil((bx1 - bx0) * sc) + 3,
        Math.ceil((by1 - by0) * sc) + 3,
      );
      c.save();
      c.scale(sc, sc);
      c.beginPath();
      c.rect(bx0, by0, bx1 - bx0, by1 - by0);
      c.clip();
      c.lineCap = 'round';
      c.lineJoin = 'round';
      const P2 = (P) =>
        P.map((X) => {
          const q = pr(X);
          return [q[0], q[1]];
        });
      for (const it of items) {
        const over = clipY(it.C, 0, 1),
          under = clipY(it.C, 0, -1);
        if (over.length >= 3) {
          c.globalCompositeOperation = 'destination-out';
          c.beginPath();
          pathOf(c, P2(over));
          c.fillStyle = '#000';
          c.fill();
        }
        c.globalCompositeOperation = 'source-over';
        if (under.length >= 3) {
          c.beginPath();
          pathOf(c, P2(under));
          c.fillStyle = rgb(o.water);
          c.fill();
        }
        if (it.f.grp !== 'wingF' && it.f.grp !== 'wingB' && over.length >= 3 && under.length >= 3) {
          const C = it.C,
            cut = [];
          for (let i = 0; i < C.length; i++) {
            const a = C[i],
              b = C[(i + 1) % C.length];
            if (a[1] > 0 !== b[1] > 0) {
              const t = -a[1] / (b[1] - a[1]);
              cut.push(pr([a[0] + (b[0] - a[0]) * t, 0, a[2] + (b[2] - a[2]) * t]));
            }
          }
          if (cut.length === 2) {
            const s = [
              [cut[0][0], cut[0][1]],
              [cut[1][0], cut[1][1]],
            ];
            lines(c, [s], { w: Math.max(1.2, v.s * 6e-3), col: o.dark, a: 0.85, jit: 0.3 });
            lines(
              c,
              [
                [
                  [s[0][0] - 2, s[0][1] + 2.4],
                  [s[1][0] + 2, s[1][1] + 2.4],
                ],
              ],
              { w: Math.max(1, v.s * 45e-4), col: o.glint, a: 0.9, jit: 0.4 },
            );
          }
        }
      }
      c.restore();
      g.drawImage(
        cv,
        Math.floor(bx0 * sc),
        Math.floor(by0 * sc),
        Math.ceil((bx1 - bx0) * sc),
        Math.ceil((by1 - by0) * sc),
        Math.floor(bx0 * sc) / sc,
        Math.floor(by0 * sc) / sc,
        Math.ceil((bx1 - bx0) * sc) / sc,
        Math.ceil((by1 - by0) * sc) / sc,
      );
    }
    function wetGlints(g, F, v, o) {
      if (o.wet < 0.05) return;
      const pr = paperProject(v),
        L = FD.unit(o.light),
        gl = [];
      for (const f of F) {
        const nm = [f.T.R[2], f.T.R[5], f.T.R[8]];
        const lam = Math.abs(nm[0] * L[0] + nm[1] * L[1] + nm[2] * L[2]);
        if (lam < 0.55) continue;
        const C = corners(f);
        for (let i = 0; i < C.length; i++) {
          const a = C[i],
            b = C[(i + 1) % C.length];
          if (a[1] < 0.02 || b[1] < 0.02) continue;
          const k = h01(f.id, i, 77);
          if (k > o.wet * 0.5) continue;
          const t = 0.2 + 0.6 * h01(f.id, i, 78),
            p = pr([lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]),
            q = pr([
              lerp(a[0], b[0], t + 0.06),
              lerp(a[1], b[1], t + 0.06),
              lerp(a[2], b[2], t + 0.06),
            ]);
          gl.push([
            [p[0], p[1]],
            [q[0], q[1]],
          ]);
        }
      }
      if (gl.length) {
        lines(g, gl, { w: 2.2, col: GEL, a: 0.95, jit: 0.2 });
        for (const s of gl.filter((_, i) => i % 3 === 0)) dot(g, s[0][0], s[0][1] - 1, 1.6, GEL, 1);
      }
    }
    function floater(o) {
      const F = craneOn(o),
        v = { x: o.x, y: o.y, s: o.s, pitch: o.pitch, c: [0, 0, 0] };
      return {
        F,
        v,
        pr: paperProject(v),
        reflect: (g, ro) => craneReflection(g, F, v, ro),
        paper: (g, look) => {
          drawPaper(g, F, v, look);
          if (look.glints) wetGlints(g, F, v, look);
        },
        foot: (g, wo) => craneWaterline(g, F, v, wo),
      };
    }
    function ring(g, cx, cy, rx, ry, age, o = {}) {
      if (rx < 1.5) return;
      const n = Math.max(10, Math.round(rx * 0.3)),
        keep = clamp(1 - age / (o.life ?? 3)),
        seed = o.seed || 0,
        segL = [],
        segD = [];
      for (let i = 0; i < n; i++) {
        if (h01(i, seed, 31) > keep * 1.2) continue;
        const a0 = (i / n) * TAU + (h01(i, seed, 32) - 0.5) * 0.2,
          a1 = a0 + (TAU / n) * (0.45 + 0.4 * h01(i, seed, 33));
        const arc = (k, dy) => {
          const P = [];
          for (let j = 0; j <= 4; j++) {
            const a = lerp(a0, a1, j / 4);
            P.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k + dy]);
          }
          return P;
        };
        (Math.sin(a0 + 0.5) > -0.25 ? segL : segD).push(arc(1, 0));
        if (h01(i, seed, 34) < 0.6) segD.push(arc(1.07, ry * 0.05));
      }
      const w = o.w ?? clamp(rx * 0.012, 1, 2.2);
      lines(g, segD, { w, col: o.dark, a: o.a ?? 0.7, jit: 0.4 });
      lines(g, segL, { w: w * 1.1, col: o.light, a: Math.min(1, (o.a ?? 0.7) * 1.15), jit: 0.4 });
    }
    const DF = (() => {
      const wing = (x0, span, chord, sweep) => {
        const P = [];
        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          P.push([x0 + chord * 0.35 - sweep * t - chord * 0.25 * t * t, t * span]);
        }
        for (let i = 10; i >= 0; i--) {
          const t = i / 10;
          P.push([
            x0 - chord * (0.65 + 0.3 * Math.sin(Math.PI * t) * (1 - t * 0.5)) - sweep * t,
            t * span * (i === 10 ? 1 : 0.99),
          ]);
        }
        return P;
      };
      return { fore: wing(0.36, 0.62, 0.1, 0.07), hind: wing(0.27, 0.58, 0.15, 0.03) };
    })();
    function dragonfly(g, pr, o) {
      const cy = Math.cos(o.yaw),
        sy = Math.sin(o.yaw),
        k = o.s,
        P0 = o.pos;
      const W3 = (x0, y, z) => {
        const x = x0 - 0.33,
          X = x * cy + z * sy,
          Z = -x * sy + z * cy;
        return pr([P0[0] + X * k, P0[1] + y * k, P0[2] + Z * k]);
      };
      const fl = o.beat == null ? null : o.beat;
      const wingPts = (P, side, phase) => {
        const th2 = fl == null ? 0.08 : 0.15 + 0.75 * Math.sin(phase),
          c = Math.cos(th2),
          s = Math.sin(th2);
        return P.map(([x, t]) => W3(x, 0.02 + t * s, side * (0.03 + t * c)));
      };
      const wings = [];
      for (const side of [-1, 1])
        for (const [nm, ph] of [
          ['hind', 0],
          ['fore', Math.PI],
        ]) {
          const Q = wingPts(DF[nm], side, (fl || 0) * TAU + ph);
          let z = 0;
          for (const q of Q) z += q[2];
          wings.push({ Q, z: z / Q.length, nm, side });
        }
      wings.sort((a, b) => a.z - b.z);
      const th0 = W3(0.32, 0, 0),
        bodyZ = th0[2];
      const drawWing = (w) => {
        const S = w.Q.map((q) => [q[0], q[1]]);
        g.beginPath();
        pathOf(g, S);
        g.fillStyle = rgb(DFW, 0.42);
        g.fill();
        const n = (S.length / 2) | 0,
          vs = [];
        for (const f of [0.3, 0.55, 0.8]) {
          const L = [];
          for (let i = 0; i <= 10; i++) {
            const a = S[i],
              b = S[S.length - 1 - i];
            L.push(lerp2(a, b, f));
          }
          vs.push(L);
        }
        lines(g, vs, { w: 0.8, col: DFV, a: 0.55, jit: 0.15 });
        const st = lerp2(S[8], S[S.length - 9], 0.3),
          st2 = lerp2(S[9], S[S.length - 10], 0.3);
        pen(g, [st, st2], { w: 2.2, col: DFD, a: 0.9, wob: 0.1, taper: 0, land: 0 });
        pen(g, close(S), { w: 0.9, col: DFV, a: 0.8, wob: 0.2, taper: 0, land: 0, step: 2 });
      };
      for (const w of wings) if (w.z < bodyZ) drawWing(w);
      const ab = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10,
          x = 0.26 - 0.86 * t,
          y = -0.03 * t * t;
        ab.push({ c: W3(x, y, 0), r: 0.034 - 0.014 * t });
      }
      const px = ab.map((a) => a.c),
        sc = Math.hypot(W3(1, 0, 0)[0] - W3(0, 0, 0)[0], W3(1, 0, 0)[1] - W3(0, 0, 0)[1]) || 1,
        rpx = (a) => a.r * k * (o.ps || 1);
      const Lp = [],
        Rp = [];
      for (let i = 0; i < ab.length; i++) {
        const n = normalAt(px, i),
          r = ab[i].r * (o.pxs || 0);
        Lp.push([px[i][0] + n[0] * r, px[i][1] + n[1] * r]);
        Rp.push([px[i][0] - n[0] * r, px[i][1] - n[1] * r]);
      }
      const body = Lp.concat(Rp.reverse());
      spot(g, body, DFR, { a: 1, op: 'source-over', mis: 0, wob: 0.2, raw: true, tooth: 0.15 });
      const rings = [];
      for (let i = 1; i < 10; i++) rings.push([Lp[i], Rp[Rp.length - 1 - i]]);
      lines(g, rings, { w: 1, col: DFD, a: 0.7, jit: 0.1 });
      pen(g, Rp, { w: 1.1, col: DFD, a: 0.8, wob: 0.15, taper: 0.3, land: 0 });
      const th = W3(0.33, 5e-3, 0),
        hd = W3(0.45, 0.01, 0),
        R = o.pxs || 0;
      const thP = ellipse(
        th[0],
        th[1],
        R * 0.075,
        R * 0.055,
        Math.atan2(hd[1] - th[1], hd[0] - th[0]),
        14,
      );
      spot(g, thP, mixc(DFR, DFD, 0.35), {
        a: 1,
        op: 'source-over',
        mis: 0,
        wob: 0.2,
        raw: true,
        tooth: 0.15,
      });
      lines(g, [[lerp2(thP[2], thP[9], 0.2), lerp2(thP[2], thP[9], 0.8)]], {
        w: 1.2,
        col: DFD,
        a: 0.7,
        jit: 0.1,
      });
      pen(g, close(thP), { w: 1, col: DFD, a: 0.85, wob: 0.1, taper: 0 });
      for (const sd of [-1, 1]) {
        const e = W3(0.46, 0.02, sd * 0.035),
          eP = ellipse(e[0], e[1], R * 0.045, R * 0.042, 0, 12);
        spot(g, eP, DFE, { a: 1, op: 'source-over', mis: 0, wob: 0.1, raw: true, tooth: 0.1 });
        pen(g, close(eP), { w: 0.9, col: DFD, a: 0.9, wob: 0.1, taper: 0 });
        dot(g, e[0] - R * 0.015, e[1] - R * 0.017, Math.max(0.8, R * 0.012), GEL, 1);
      }
      if (o.legs !== false) {
        const lg = [];
        for (const [x, sp] of [
          [0.38, 0.05],
          [0.33, 0.06],
          [0.28, 0.07],
        ])
          for (const sd of [-1, 1]) {
            const a = W3(x, -0.01, sd * 0.02),
              b = W3(x + 0.02, -0.06, sd * sp),
              c = W3(x + 0.03, -0.1, sd * sp * 0.9);
            lg.push([a, b, c].map((q) => [q[0], q[1]]));
          }
        lines(g, lg, { w: 1, col: DFD, a: 0.85, jit: 0.1 });
      }
      for (const w of wings) if (w.z >= bodyZ) drawWing(w);
      if (o.glint) {
        const w = wings.find((q2) => q2.nm === 'fore' && q2.z >= bodyZ) || wings[wings.length - 1],
          q = w.Q[6];
        dot(g, q[0], q[1], 2.2, GEL, 1);
        const tk = [];
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * TAU + 0.4;
          tk.push([
            [q[0] + Math.cos(a) * 4, q[1] + Math.sin(a) * 4],
            [q[0] + Math.cos(a) * (i % 2 ? 7 : 10), q[1] + Math.sin(a) * (i % 2 ? 7 : 10)],
          ]);
        }
        lines(g, tk, { w: 1.2, col: GEL, a: 1, jit: 0.2 });
      }
    }
    const KOI = (() => {
      const top = [
          [0.5, 0],
          [0.47, 0.05],
          [0.4, 0.1],
          [0.28, 0.135],
          [0.12, 0.15],
          [-0.05, 0.14],
          [-0.2, 0.105],
          [-0.32, 0.055],
          [-0.38, 0.04],
        ],
        P = top.concat([
          [-0.47, 0.13],
          [-0.53, 0.16],
          [-0.5, 0.06],
          [-0.46, 0],
        ]);
      return P.concat(
        P.slice(0, -1)
          .reverse()
          .map(([x, y]) => [x, -y])
          .slice(1),
      );
    })();
    function carp(g, o) {
      const sw = (u) => (0.015 + 0.07 * clamp((0.1 - u) / 0.6)) * Math.sin(u * 7 - o.t * 9);
      const P = KOI.map(([u, w]) => o.map(u, w + sw(u)));
      g.beginPath();
      pathOf(g, P);
      g.fillStyle = rgb(WATR, o.a ?? 0.55);
      g.fill();
      const fins = [];
      for (const sd of [-1, 1])
        fins.push([o.map(0.26, sd * 0.13), o.map(0.18, sd * 0.25 + sw(0.18)), o.map(0.12, sd * 0.15)]);
      g.beginPath();
      for (const F of fins) pathOf(g, F);
      g.fillStyle = rgb(WATR, (o.a ?? 0.55) * 0.8);
      g.fill();
      const hs = [];
      for (let i = 0; i < 7; i++) {
        const w = (i / 6 - 0.5) * 0.22,
          L = [];
        for (let j = 0; j <= 8; j++) {
          const u = 0.42 - j * 0.1;
          L.push(o.map(u, w * (1 - Math.abs(u) * 0.8) + sw(u)));
        }
        hs.push(L);
      }
      lines(g, hs, { w: 1, col: [34, 64, 74], a: 0.35, jit: 0.4 });
      lines(g, [[o.map(0.3, sw(0.3)), o.map(0, sw(0)), o.map(-0.25, sw(-0.25))]], {
        w: 1.6,
        col: WATL,
        a: 0.35,
        jit: 0.3,
      });
    }
    function sideCam(P, camX) {
      const F2c = (P.YC - P.Yh) / Math.tan(P.phi),
        k = (y) => (y - P.Yh) / (P.YC - P.Yh);
      return {
        P,
        camX,
        k,
        rho: (y) => Math.sin(Math.atan((y - P.Yh) / F2c)),
        sx: (X, y) => CX + (X - camX) * P.sc * k(y),
      };
    }
    const BK = { x0: -140, x1: W + 140, yb: 312 };
    const bankCm = (rain) => (col) => (rain ? mixc(mixc(col, [150, 156, 160], 0.55), FOG, 0.42) : col);
    const BANK_STEPS = (rain) => {
      const cm = bankCm(rain),
        yb = BK.yb,
        X0 = BK.x0,
        X1 = BK.x1;
      return [
        (c) => {
          spot(
            c,
            [
              [X0, -20],
              [X1, -20],
              [X1, yb + 4],
              [X0, yb + 4],
            ],
            rain ? SKYR : mixc(SKYG, SUNW, 0.3),
            { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.22 },
          );
          if (!rain) {
            spot(c, bandBelow(X0, X1, 98, 14, 3, yb), mixc(SKYG, [250, 192, 136], 0.4), {
              a: 1,
              op: 'source-over',
              mis: 2,
              wob: 3,
              step: 24,
              tooth: 0.26,
            });
            for (const [cx, cy, s] of [
              [120, 46, 0.85],
              [500, 22, 1.1],
              [900, 58, 0.78],
              [1170, 26, 0.7],
            ]) {
              const lobes = [
                [0, 0, 62],
                [-58, 12, 44],
                [56, 8, 48],
                [-104, 26, 28],
                [100, 24, 30],
                [18, -22, 40],
              ].map(([dx, dy, r]) => ellipse(cx + dx * s, cy + dy * s, r * s, r * s * 0.7, 0, 18));
              c.save();
              c.beginPath();
              c.rect(X0, -40, X1 - X0, cy + 30 * s + 40);
              c.clip();
              c.beginPath();
              for (const L of lobes) pathOf(c, L);
              c.fillStyle = rgb(PAPERW);
              c.fill();
              hatch(c, ellipse(cx + 6 * s, cy + 20 * s, 128 * s, 26 * s, 0, 20), {
                sp: 3.4,
                ang: 0.22,
                w: 1,
                col: [180, 160, 186],
                a: 0.5,
                st: 3,
              });
              c.restore();
              lines(
                c,
                lobes.map((L) => L.slice(9, 17)),
                { w: 1.1, col: [196, 150, 124], a: 0.45, jit: 0.3 },
              );
              pen(
                c,
                [
                  [cx - 118 * s, cy + 30 * s],
                  [cx - 20 * s, cy + 32 * s],
                  [cx + 70 * s, cy + 29 * s],
                  [cx + 122 * s, cy + 30 * s],
                ],
                { w: 1.2, col: [176, 134, 118], a: 0.5, wob: 0.6, taper: 0.3 },
              );
            }
          } else
            for (const [y, a] of [
              [34, 0.5],
              [92, 0.42],
              [150, 0.36],
            ])
              spot(c, bandBelow(X0, X1, y, 8, y, y + 30), [160, 166, 174], {
                a,
                op: 'source-over',
                mis: 2,
                wob: 3,
                step: 30,
                tooth: 0.4,
              });
          const far = cm(rain ? [150, 160, 156] : mixc([146, 174, 148], SKYG, 0.3)),
            farI = cm(mixc([96, 126, 110], SKYG, 0.25));
          const R = rng(5801),
            cr = [];
          for (let x = X0; x < X1;) {
            const r = 12 + R() * 16;
            cr.push(ellipse(x, 196 - r * 0.4 + R() * 6, r * 1.3, r * 0.85, 0, 12));
            x += r * (1.1 + R() * 0.9);
          }
          c.beginPath();
          for (const L of cr) pathOf(c, L);
          c.fillStyle = rgb(far);
          c.fill();
          spot(
            c,
            [
              [X0, 200],
              [X1, 200],
              [X1, yb],
              [X0, yb],
            ],
            far,
            { a: 1, op: 'source-over', mis: 0, wob: 1, step: 30, tooth: 0.2 },
          );
          lines(
            c,
            cr.filter((_, i) => i % 2 === 0).map((L) => L.slice(6, 12)),
            { w: 1, col: farI, a: 0.45, jit: 0.3 },
          );
          const rx = 842,
            ry = 178;
          spot(
            c,
            [
              [rx - 40, ry],
              [rx + 44, ry],
              [rx + 34, ry - 14],
              [rx - 30, ry - 14],
            ],
            cm([150, 116, 112]),
            { a: 1, op: 'source-over', mis: 0, wob: 0.3, raw: true, tooth: 0.2 },
          );
          spot(
            c,
            [
              [rx - 32, ry],
              [rx + 36, ry],
              [rx + 36, ry + 16],
              [rx - 32, ry + 16],
            ],
            cm([222, 208, 188]),
            { a: 1, op: 'source-over', mis: 0, wob: 0.3, raw: true, tooth: 0.2 },
          );
          pen(
            c,
            [
              [rx - 46, ry + 2],
              [rx - 30, ry - 14],
              [rx + 34, ry - 14],
              [rx + 50, ry + 2],
            ],
            { w: 1.2, col: cm([90, 72, 70]), a: 0.7, wob: 0.3, taper: 0.1 },
          );
          spot(c, bandBelow(X0, X1, 262, 10, 8, yb + 2), cm(rain ? [140, 150, 138] : [150, 168, 96]), {
            a: 1,
            op: 'source-over',
            mis: 1,
            wob: 2,
            step: 20,
            tooth: 0.3,
          });
        },
        (c) => willow(c, 40, 52, 250, yb - 12, 1, cm, rain),
        (c) => willow(c, 570, 30, 300, yb - 12, 2, cm, rain),
        (c) => willow(c, 1060, 62, 236, yb - 12, 3, cm, rain),
        (c) => {
          reedBank(c, X0, X1, yb, cm, rain);
          spot(c, bandBelow(X0, X1, yb - 8, 3, 9, yb + 3), cm([56, 72, 56]), {
            a: 1,
            op: 'source-over',
            mis: 1,
            wob: 1,
            step: 14,
            tooth: 0.25,
          });
          const R = rng(5807);
          for (let i = 0; i < 10; i++) {
            const x = X0 + R() * (X1 - X0),
              r = 6 + R() * 9,
              P = ellipse(x, yb - 2, r * 1.5, r * 0.6, 0, 12);
            spot(c, P, cm(rain ? [150, 150, 148] : [180, 166, 140]), {
              a: 1,
              op: 'source-over',
              mis: 0.6,
              wob: 0.4,
              step: 4,
              tooth: 0.3,
            });
            pen(c, P.slice(8, 13), { w: 1, col: cm(WIL_I), a: 0.6, wob: 0.3, taper: 0.2 });
          }
          if (rain) {
            const R2 = rng(5809),
              segs = [];
            for (let i = 0; i < 320; i++) {
              const x = X0 + R2() * (X1 - X0),
                y = R2() * yb,
                L = 10 + R2() * 18;
              segs.push([
                [x, y],
                [x - L * 0.18, y + L],
              ]);
            }
            lines(c, segs, { w: 1, col: [150, 160, 176], a: 0.35, jit: 0.3 });
          }
        },
      ];
    };
    function willow(c, x, top, wd, base, seed, cm, rain) {
      const R = rng(5900 + seed),
        lit = cm(WIL_L),
        mid = cm(WIL_M),
        dk = cm(WIL_D),
        ink = cm(WIL_I);
      pen(
        c,
        spline(
          [
            [x + 6, base],
            [x + 2, base - 50],
            [x - 4, top + 110],
            [x + 8, top + 64],
          ],
          false,
          6,
        ),
        { w: 16, col: cm(TRUNK), a: 1, taper: 0.2, land: 0, wob: 1 },
      );
      pen(
        c,
        spline(
          [
            [x - 2, top + 120],
            [x - 40, top + 80],
            [x - 80, top + 60],
          ],
          false,
          6,
        ),
        { w: 7, col: cm(TRUNK), a: 1, taper: 0.4, land: 0, wob: 0.8 },
      );
      pen(
        c,
        spline(
          [
            [x + 2, top + 100],
            [x + 46, top + 70],
            [x + 96, top + 66],
          ],
          false,
          6,
        ),
        { w: 6, col: cm(TRUNK), a: 1, taper: 0.4, land: 0, wob: 0.8 },
      );
      const curt = [];
      for (let i = 0; i < 7; i++) {
        const cx = x + (i / 6 - 0.5) * wd * 0.9 + (R() - 0.5) * 20,
          w = wd * (0.28 + R() * 0.14),
          ty = top + Math.abs(i / 6 - 0.5) * 70 + R() * 16,
          hem = base - 26 - R() * 64 + Math.abs(i / 6 - 0.5) * 40;
        const P = [];
        for (let j = 0; j <= 12; j++) {
          const a = Math.PI + (j / 12) * Math.PI;
          P.push([cx + (Math.cos(a) * w) / 2, ty + 28 + Math.sin(a) * 28]);
        }
        for (let j = 0; j <= 14; j++) {
          const t = 1 - j / 14,
            xx = cx + (t - 0.5) * w,
            yy = hem - h01(j, seed * 7 + i, 58) * 40 * (0.4 + 0.6 * Math.sin(t * Math.PI));
          P.push([xx, yy]);
        }
        curt.push({ P, cx, w, ty, hem, i });
      }
      curt.sort((a, b) => (Math.abs(a.i - 3) < Math.abs(b.i - 3) ? 1 : -1));
      for (const q of curt) {
        spot(c, q.P, mid, { a: 1, op: 'source-over', mis: 1.2, wob: 1.2, step: 7, tooth: 0.28 });
        if (!rain) {
          const L = q.P.filter((p) => p[0] < q.cx - q.w * 0.08);
          if (L.length > 3)
            spot(c, [[q.cx - q.w * 0.08, q.ty + 6]].concat(L), lit, {
              a: 0.85,
              op: 'source-over',
              mis: 1,
              wob: 1,
              step: 7,
              tooth: 0.4,
            });
          hatch(c, q.P, {
            sp: 3.6,
            ang: 1.25,
            w: 1,
            col: dk,
            a: 0.55,
            st: 4,
            tone: (px, py) => ((px - q.cx) / q.w) * 1.8 + 0.15 + ((py - q.ty) / (q.hem - q.ty)) * 0.3,
            noclip: true,
          });
        }
        const st = [],
          sl = [];
        for (let j = 0; j < Math.round(q.w / 5); j++) {
          const xx = q.cx + (h01(j, q.i, seed + 61) - 0.5) * q.w * 0.95,
            y0 = q.ty + 20 + h01(j, q.i, seed + 62) * 30,
            L = (q.hem - y0) * (0.6 + 0.6 * h01(j, q.i, seed + 63)),
            sw = (h01(j, q.i, seed + 64) - 0.5) * 8;
          (xx < q.cx - q.w * 0.1 && !rain ? sl : st).push([
            [xx, y0],
            [xx + sw * 0.4, y0 + L * 0.5],
            [xx + sw, y0 + L],
          ]);
        }
        lines(c, st, { w: 1.1, col: dk, a: 0.7, jit: 0.4 });
        if (sl.length) lines(c, sl, { w: 1.1, col: mixc(lit, [250, 240, 180], 0.3), a: 0.8, jit: 0.4 });
        pen(c, q.P.slice(0, 13), { w: 1.1, col: ink, a: 0.55, wob: 0.6, taper: 0.2 });
      }
    }
    function reedBank(c, X0, X1, yb, cm, rain) {
      const R = rng(5950),
        bl = [],
        bd = [],
        heads = [];
      for (let x = X0; x < X1; x += 2.5 + R() * 4) {
        const n = noise(x * 8e-3, 4, 59);
        if (n < 0.42) continue;
        const h = 36 + (n - 0.42) * 260 * (0.55 + 0.6 * R()),
          lean = (R() - 0.5) * 0.45 + 0.1;
        const P = [
          [x, yb - 4],
          [x + lean * h * 0.25, yb - 4 - h * 0.55],
          [x + lean * h * 0.75, yb - 4 - h],
        ];
        (R() < 0.5 && !rain ? bl : bd).push(P);
        if (R() < 0.06 && h > 60) heads.push([x + lean * h * 0.5, yb - 4 - h * 0.72]);
      }
      lines(c, bd, { w: 1.8, col: cm(RD_D), a: 0.9, jit: 0.5 });
      lines(c, bl, { w: 1.7, col: cm(RD_L), a: 0.92, jit: 0.5 });
      for (const [hx, hy] of heads) {
        const P = ellipse(hx, hy, 3.4, 11, 0.1, 10);
        spot(c, P, cm(CAT), { a: 1, op: 'source-over', mis: 0, wob: 0.3, raw: true, tooth: 0.2 });
        pen(c, close(P), { w: 0.9, col: cm(TRUNK_D), a: 0.7, wob: 0.2, taper: 0 });
      }
    }
    const BR_H = 250;
    function bankRefl(c, rain, boil) {
      const L = getP('rv-bank' + (rain ? 'R' : 'S') + boil);
      const yb = BK.yb;
      c.save();
      c.translate(0, 2 * yb);
      c.scale(1, -1);
      c.drawImage(L.cv, BK.x0, 0, BK.x1 - BK.x0, BK.yb + 24);
      c.restore();
      spot(
        c,
        [
          [BK.x0, yb],
          [BK.x1, yb],
          [BK.x1, yb + BR_H + 20],
          [BK.x0, yb + BR_H + 20],
        ],
        rain ? [150, 160, 166] : [100, 130, 140],
        { a: 0.42, op: 'multiply', mis: 0, wob: 0, raw: true, tooth: 0 },
      );
      const wc = rain ? RAINW : WAT;
      for (const [y, a] of [
        [yb + 40, 0.3],
        [yb + 100, 0.5],
        [yb + 160, 0.72],
        [yb + 215, 1],
      ])
        spot(c, bandBelow(BK.x0, BK.x1, y, 9, y, yb + BR_H + 30, 9e-3), wc, {
          a,
          op: 'source-over',
          mis: 1,
          wob: 2,
          step: 20,
          tooth: 0.08,
        });
    }
    function waterPlate(c, rain) {
      const yb = BK.yb,
        c0 = rain ? RAINW : WAT,
        c1 = rain ? RAINWM : WATM,
        c2 = rain ? RAINWD : WATD;
      spot(
        c,
        [
          [-20, yb],
          [W + 20, yb],
          [W + 20, H + 20],
          [-20, H + 20],
        ],
        c0,
        { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.07 },
      );
      spot(c, bandBelow(-20, W + 20, 770, 26, 21, H + 20, 4e-3), c1, {
        a: 1,
        op: 'source-over',
        mis: 2,
        wob: 4,
        step: 30,
        tooth: 0.07,
      });
      spot(c, bandBelow(-20, W + 20, 930, 30, 22, H + 20, 4e-3), c2, {
        a: 1,
        op: 'source-over',
        mis: 2,
        wob: 4,
        step: 30,
        tooth: 0.07,
      });
      const R = rng(5701),
        la = [],
        da = [];
      for (let i = 0; i < 520; i++) {
        const y = yb + 30 + Math.pow(R(), 0.85) * (H - yb),
          k = (y - 226) / 428,
          L = (10 + R() * 46) * k,
          x = R() * (W + 60) - 30,
          a = (R() - 0.5) * 0.03;
        const seg = [
          [x, y],
          [x + L * 0.5, y + L * a + (R() - 0.5) * 0.8],
          [x + L, y + L * a * 2],
        ];
        if (y > 700 && R() < 0.5) da.push(seg);
        else la.push(seg);
      }
      lines(c, la, {
        w: 1.3,
        col: rain ? mixc(c0, RAINL, 0.5) : mixc(c0, WATL, 0.45),
        a: 0.55,
        jit: 0.5,
      });
      lines(c, da, { w: 1.3, col: rain ? mixc(c2, [80, 90, 96], 0.4) : WATR, a: 0.4, jit: 0.5 });
    }
    function lotusPad(g, cx, cy, rx, ry, o = {}) {
      if (rx < 3 || cx + rx < -20 || cx - rx > W + 20 || cy + ry < -20 || cy - ry > H + 20) return;
      const seed = o.seed || 0,
        n = Math.max(20, Math.min(48, Math.round(rx * 0.4))),
        rain = !!o.rain;
      const cm = (col) => {
        const c2 = o.near ? mixc(col, [34, 64, 62], 0.42) : col;
        return rain ? mixc(c2, [150, 160, 156], 0.45) : c2;
      };
      const P = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          w = 1 + 0.045 * Math.sin(a * 5 + seed) + 0.03 * Math.sin(a * 9 + seed * 2);
        P.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]);
      }
      spot(
        g,
        P.map((p) => [cx + (p[0] - cx) * 1.04 + rx * 0.03, cy + (p[1] - cy) * 1.08 + ry * 0.1]),
        cm(rain ? RAINWD : WATR),
        { a: 0.55, op: 'source-over', mis: 0, wob: 0.3, raw: true, tooth: 0 },
      );
      spot(g, P, cm(mixc(PAD_M, PAD_L, o.tone ?? 0.3)), {
        a: 1,
        op: 'source-over',
        mis: Math.min(1.5, rx * 0.01),
        wob: 0.5,
        step: Math.max(3, rx * 0.06),
        tooth: 0.3,
      });
      if (rx > 14) {
        if (!rain) {
          const L = P.filter((p) => p[0] < cx + rx * 0.1);
          spot(g, [[cx + rx * 0.1, cy]].concat(L), cm(PAD_L), {
            a: 0.55,
            op: 'source-over',
            mis: 1,
            wob: 0.4,
            step: Math.max(3, rx * 0.06),
            tooth: 0.45,
          });
        }
        if (o.curl) {
          const rim = [];
          for (let i = Math.round(n * 0.6); i < Math.round(n * 0.92); i++) rim.push(P[i]);
          if (rim.length > 2)
            spot(
              g,
              rim.concat(
                rim
                  .slice()
                  .reverse()
                  .map((p) => lerp2(p, [cx, cy], 0.14)),
              ),
              cm(PAD_U),
              { a: 0.9, op: 'source-over', mis: 0, wob: 0.3, raw: true, tooth: 0.3 },
            );
        }
        hatch(g, P, {
          sp: clamp(3.4 + (80 - rx) * 0.01, 3, 4),
          ang: 0.9,
          w: 1,
          col: cm(PAD_D),
          a: 0.42,
          st: 3.5,
          tone: (x, y) => ((x - cx) / rx) * 1.2 + ((cy - y) / ry) * 0.3 - 0.1,
        });
        if (rx > 22) {
          const vs = [];
          const nv = Math.max(9, Math.min(19, Math.round(rx / 7)));
          for (let i = 0; i < nv; i++) {
            const a = (i / nv) * TAU + seed;
            vs.push([
              [cx + Math.cos(a) * rx * 0.06, cy + Math.sin(a) * ry * 0.06],
              [cx + Math.cos(a) * rx * 0.5, cy + Math.sin(a) * ry * 0.5],
              [cx + Math.cos(a + 0.05) * rx * 0.9, cy + Math.sin(a + 0.05) * ry * 0.9],
            ]);
          }
          lines(g, vs, {
            w: Math.max(0.8, rx * 8e-3),
            col: cm(mixc(PAD_L, [230, 236, 190], 0.4)),
            a: 0.6,
            jit: 0.3,
          });
        }
        dot(g, cx, cy, Math.max(1.2, rx * 0.03), cm(PAD_D), 0.8);
      }
      pen(g, close(P), {
        w: clamp(rx * 0.012, 0.9, 2),
        col: cm(PAD_I),
        a: 0.85,
        wob: 0.4,
        taper: 0,
        land: 0.05,
        step: Math.max(3, rx * 0.05),
        press: (t) => 0.7 + 0.6 * clamp(Math.cos(t * TAU - 0.4)),
      });
      if (rx > 30 && o.bead !== false) {
        const bx = cx + rx * (h01(seed, 1, 71) - 0.5) * 0.5,
          by = cy + ry * (h01(seed, 2, 71) - 0.5) * 0.4,
          br = Math.max(2.2, rx * 0.04);
        const B = ellipse(bx, by, br, br * 0.8, 0, 12);
        spot(g, B, cm(mixc(PAD_L, [220, 236, 226], 0.55)), {
          a: 1,
          op: 'source-over',
          mis: 0,
          wob: 0.1,
          raw: true,
          tooth: 0,
        });
        pen(g, close(B), { w: 1, col: cm(PAD_I), a: 0.55, wob: 0.1, taper: 0, land: 0 });
        dot(g, bx - br * 0.3, by - br * 0.3, Math.max(1, br * 0.3), rain ? [226, 230, 230] : GEL, 1);
      }
    }
    function lotusLeafUp(g, o) {
      const { x, y, h, r } = o;
      if (r < 4) return;
      const rain = !!o.rain,
        cm = (col) => (rain ? mixc(col, [150, 160, 156], 0.45) : col);
      const cx = x + (o.lean || 0) * h,
        cy = y - h,
        ry = r * (0.38 + (o.tip || 0));
      pen(
        g,
        spline(
          [
            [x, y],
            [x + (o.lean || 0) * h * 0.4, y - h * 0.5],
            [cx, cy + ry * 0.2],
          ],
          false,
          6,
        ),
        { w: Math.max(1.4, r * 0.05), col: cm(RD_M), a: 1, taper: 0.05, land: 0, wob: 0.3 },
      );
      const rim = [];
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * TAU,
          w = 1 + 0.05 * Math.sin(a * 6 + (o.seed || 0));
        rim.push([cx + Math.cos(a) * r * w, cy + Math.sin(a) * ry * w]);
      }
      const under = [];
      for (let i = 0; i <= 18; i++) {
        const a = (i / 18) * Math.PI;
        under.push([cx + Math.cos(a) * r, cy + Math.sin(a) * ry]);
      }
      for (let i = 18; i >= 0; i--) {
        const a = (i / 18) * Math.PI;
        under.push([cx + Math.cos(a) * r * 0.82, cy + ry * 0.55 + Math.sin(a) * ry * 0.62]);
      }
      spot(g, under, cm(PAD_U), { a: 1, op: 'source-over', mis: 0.6, wob: 0.4, step: 4, tooth: 0.3 });
      hatch(g, under, {
        sp: 3.4,
        ang: 1.1,
        w: 1,
        col: cm(PAD_D),
        a: 0.4,
        st: 3.5,
        tone: (px, py) => ((px - cx) / r) * 1.1 + 0.2,
      });
      spot(g, rim, cm(PAD_M), { a: 1, op: 'source-over', mis: 0.8, wob: 0.4, step: 4, tooth: 0.3 });
      spot(
        g,
        ellipse(cx - r * 0.12, cy + ry * 0.06, r * 0.72, ry * 0.66, 0, 24),
        cm(mixc(PAD_D, PAD_M, 0.4)),
        { a: 0.75, op: 'source-over', mis: 0.5, wob: 0.4, raw: true, tooth: 0.35 },
      );
      if (!rain)
        spot(g, rim.filter((p) => p[0] < cx - r * 0.2).concat([[cx - r * 0.2, cy]]), cm(PAD_L), {
          a: 0.6,
          op: 'source-over',
          mis: 0.5,
          wob: 0.3,
          raw: true,
          tooth: 0.4,
        });
      const vs = [];
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        vs.push([
          [cx, cy + ry * 0.1],
          [cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * ry * 0.9],
        ]);
      }
      lines(g, vs, {
        w: Math.max(0.8, r * 8e-3),
        col: cm(mixc(PAD_L, [230, 236, 190], 0.4)),
        a: 0.5,
        jit: 0.3,
      });
      pen(g, close(rim), {
        w: clamp(r * 0.012, 1, 1.8),
        col: cm(PAD_I),
        a: 0.85,
        wob: 0.4,
        taper: 0,
        land: 0.05,
      });
      pen(g, under.slice(19), {
        w: clamp(r * 0.01, 0.9, 1.5),
        col: cm(PAD_I),
        a: 0.7,
        wob: 0.3,
        taper: 0.2,
      });
    }
    function lotusFlower(g, o) {
      const r = o.r;
      if (r < 3) return;
      const rain = !!o.rain,
        cm = (col) => (rain ? mixc(col, [176, 170, 176], 0.42) : col);
      const top = [o.x + (o.nod || 0) * o.h * 0.5, o.y - o.h],
        stalk = spline([[o.x, o.y], [o.x + (o.nod || 0) * o.h * 0.12, o.y - o.h * 0.5], top], false, 6);
      pen(g, stalk, { w: Math.max(1.4, r * 0.07), col: cm(RD_M), a: 1, taper: 0.1, land: 0, wob: 0.3 });
      pen(
        g,
        stalk.map((p) => [p[0] + r * 0.03, p[1]]),
        { w: Math.max(0.8, r * 0.025), col: cm(RD_D), a: 0.7, taper: 0.1, land: 0, wob: 0.3 },
      );
      const [fx, fy] = top,
        op = o.open ?? 0.7,
        tilt = o.nod || 0;
      const petal = (a, len, wid, shade2) => {
        const ca = Math.cos(a),
          sa = Math.sin(a),
          P = [];
        for (let i = 0; i <= 16; i++) {
          const t = i / 16,
            w = wid * Math.sin(Math.PI * Math.pow(t, 0.8)) * (1 - 0.25 * t);
          P.push([t, w]);
        }
        const S = P.map(([t, w]) => [
          fx + (ca * t * len - sa * w),
          fy + (sa * t * len + ca * w),
        ]).concat(
          P.slice()
            .reverse()
            .map(([t, w]) => [fx + (ca * t * len + sa * w), fy + (sa * t * len - ca * w)]),
        );
        spot(g, S, cm(mixc(LOT_L, LOTUS, 0.2 + shade2 * 0.3)), {
          a: 1,
          op: 'source-over',
          mis: Math.min(1, r * 0.01),
          wob: 0.3,
          step: Math.max(2.5, r * 0.06),
          tooth: 0.25,
        });
        const tip = S.filter((_, i) => {
          const n = S.length;
          return i > n * 0.3 && i < n * 0.7;
        });
        spot(g, [[fx + ca * len * 0.55, fy + sa * len * 0.55]].concat(tip), cm(LOTUS), {
          a: 0.9,
          op: 'source-over',
          mis: 0.5,
          wob: 0.3,
          step: Math.max(2.5, r * 0.06),
          tooth: 0.4,
        });
        if (r > 18) {
          const vs = [];
          for (const k of [-0.5, 0, 0.5])
            vs.push([
              [fx + ca * len * 0.12 - sa * wid * k * 0.2, fy + sa * len * 0.12 + ca * wid * k * 0.2],
              [fx + ca * len * 0.6 - sa * wid * k * 0.55, fy + sa * len * 0.6 + ca * wid * k * 0.55],
              [fx + ca * len * 0.92 - sa * wid * k * 0.2, fy + sa * len * 0.92 + ca * wid * k * 0.2],
            ]);
          lines(g, vs, { w: Math.max(0.7, r * 0.012), col: cm(LOT_D), a: 0.45, jit: 0.2 });
        }
        if (shade2 > 0.5) hatch(g, S, { sp: 3.2, ang: a + 0.6, w: 0.9, col: cm(LOT_S), a: 0.5, st: 3 });
        pen(g, close(S), {
          w: clamp(r * 0.025, 0.8, 1.6),
          col: cm(LOT_I),
          a: 0.85,
          wob: 0.25,
          taper: 0,
          land: 0.05,
          step: Math.max(2, r * 0.04),
        });
      };
      const base = -Math.PI / 2 + tilt * 0.6,
        spread = 0.55 + op * 0.55;
      for (const [k, s, shd] of [
        [-1.3, 1, 0.2],
        [1.3, 1, 0.7],
        [-0.6, 1.05, 0.1],
        [0.6, 1.05, 0.6],
      ])
        if (!(o.gone && k === -1.3)) petal(base + k * spread * 0.7, r * s, r * 0.42, shd);
      if (op > 0.35) {
        const sh = ellipse(fx, fy - r * 0.42, r * 0.28, r * 0.1, tilt * 0.6, 14);
        spot(g, sh, cm(SEED2), { a: 1, op: 'source-over', mis: 0, wob: 0.2, raw: true, tooth: 0.2 });
        pen(g, close(sh), { w: 1, col: cm([120, 110, 50]), a: 0.7, wob: 0.2, taper: 0 });
      }
      for (const [k, s, shd] of [
        [-0.25, 0.92, 0.15],
        [0.3, 0.9, 0.55],
        [-0.95, 0.85, 0.25],
        [0.95, 0.85, 0.75],
      ])
        if (op > 0.2 || Math.abs(k) < 0.5)
          petal(base + k * spread * 0.8, r * s * (0.9 + 0.1 * op), r * 0.4, shd);
    }
    function standRefl(g, x, y, h, r, col, water, seed = 0) {
      const c = mixc(col, water, 0.68),
        cs = mixc([100, 124, 80], water, 0.55),
        segs = [];
      for (let t = 0.02; t < 0.92; t += 0.07)
        if (h01(seed, Math.round(t * 50), 5) < 0.75)
          segs.push([
            [x + (h01(seed, Math.round(t * 50), 6) - 0.5) * 2, y + h * t],
            [x + (h01(seed, Math.round(t * 50), 7) - 0.5) * 3, y + h * (t + 0.05)],
          ]);
      lines(g, segs, { w: Math.max(1.2, r * 0.05), col: cs, a: 0.75, jit: 0.6 });
      const bl = [];
      for (let i = 0; i < 9; i++) {
        if (h01(i, seed, 5) < 0.3) continue;
        const u = i / 8 - 0.5,
          yy = y + h + r * u * 1.1,
          w = r * Math.sqrt(Math.max(0, 1 - 4 * u * u)) * (0.4 + 0.5 * h01(i, seed, 6));
        if (w < 2) continue;
        const dx = (h01(i, seed, 8) - 0.5) * r * 0.4;
        bl.push([
          [x - w + dx, yy],
          [x + dx, yy + (h01(i, seed, 9) - 0.5)],
          [x + w * 0.8 + dx, yy],
        ]);
      }
      lines(g, bl, { w: Math.max(1.2, r * 0.045), col: c, a: 0.75, jit: 0.7 });
    }
    const SA = { Yh: 226, YC: 656, sc: 300, phi: 0.3 };
    const A_V = 0.3;
    const A_CAM = mono([44, 46, 50], [-0.2, -0.06, 0.15]);
    const A_X = (b) => -A_V * (b - 44);
    const A_ITEMS = memo('rv-aitems', () => {
      const R = rng(6101),
        o = [];
      const pad = (X, y, r, ex = {}) =>
        o.push({
          kind: 'pad',
          X,
          y,
          r,
          seed: o.length * 7 + 3,
          tone: R() * 0.5,
          curl: R() < 0.35,
          ...ex,
        });
      for (let i = 0; i < 17; i++) {
        const X = -4.2 + i * 0.52 + R() * 0.3;
        if (X > -1.1 && X < -0.3) continue;
        pad(X, 342 + R() * 58, 0.24 + R() * 0.18);
      }
      for (const [X, y, r] of [
        [-2, 470, 0.56],
        [-2.6, 500, 0.46],
        [-1.5, 528, 0.4],
        [-3, 452, 0.38],
        [1.5, 486, 0.48],
        [2.15, 516, 0.6],
        [1.15, 566, 0.36],
        [-0.4, 432, 0.36],
        [0.7, 424, 0.34],
        [-3.5, 560, 0.5],
      ])
        pad(X, y, r);
      o.push(
        { kind: 'up', X: -2.35, y: 478, h: 0.62, r: 0.36, lean: -0.04, seed: 3 },
        { kind: 'up', X: 1.85, y: 500, h: 0.82, r: 0.42, lean: 0.05, seed: 4 },
        { kind: 'up', X: -3.2, y: 530, h: 0.5, r: 0.3, lean: 0.08, seed: 5 },
      );
      o.push(
        { kind: 'flower', X: -1.8, y: 472, h: 0.84, r: 0.36, open: 0.8, seed: 1 },
        { kind: 'flower', X: 2.3, y: 508, h: 1.02, r: 0.4, open: 0.62, seed: 2 },
        { kind: 'flower', X: -2.9, y: 456, h: 0.66, r: 0.24, open: 0.15, seed: 3 },
        { kind: 'flower', X: 1.2, y: 470, h: 0.7, r: 0.2, open: 0.1, seed: 4 },
      );
      for (const [X, y, r] of [
        [-1.15, 975, 0.44],
        [0.95, 1050, 0.5],
        [-2.3, 1030, 0.46],
        [2, 990, 0.42],
        [3.1, 1060, 0.46],
      ])
        pad(X, y, r, { bead: true, near: true });
      return o.sort((a, b) => a.y - b.y);
    });
    const DF_IN = path2([
      [46.7, -760, -420],
      [47.05, -420, -300],
      [47.3, -250, -210],
      [47.5, -150, -150],
      [47.68, -110, -128],
      [47.84, -46, -70],
      [47.94, -12, -22],
      [48, 0, 0],
    ]);
    const CARP = path2([
      [48.1, 2.6, 790],
      [49, 0, 664],
      [49.9, -2.8, 520],
    ]);
    function shotA(g, S) {
      const b = S.b2,
        f = F2(S),
        boil = BOIL % 3;
      const camX = A_X(b) + A_CAM(b),
        cam2 = sideCam(SA, camX);
      const eT = (f - fOn(46)) / 32,
        edgeAt = (y) =>
          -260 +
          eT * 1560 +
          (y - 540) * 0.42 +
          34 * Math.sin(y * 0.011 + 1.3) +
          26 * Math.abs(Math.sin(y * 0.023 + 0.4)),
        allRain = eT <= 0,
        allSun = eT >= 1.1;
      const rainClip = (gg) => {
        gg.beginPath();
        gg.moveTo(W + 60, -60);
        gg.lineTo(W + 60, H + 60);
        for (let y = H + 60; y >= -60; y -= 12)
          gg.lineTo(Math.max(-80, Math.min(W + 70, edgeAt(y))), y);
        gg.closePath();
      };
      const both = (fn) => {
        if (!allRain) fn(false);
        if (!allSun) {
          if (allRain) fn(true);
          else {
            g.save();
            rainClip(g);
            g.clip();
            fn(true);
            g.restore();
          }
        }
      };
      const sc = Math.min(SCALE, 2),
        q = (v) => Math.round(v * sc) / sc;
      const bankDX = q(-(camX - A_X(44) - A_CAM(44)) * SA.sc * cam2.k(BK.yb) * 0.85);
      both((rain) => {
        const L = 'RS'[rain ? 0 : 1];
        drawLayer(g, getP('rv-water' + L + boil));
        const Lb = getP('rv-bank' + L + boil),
          Lr = getP('rv-bankr' + L + boil);
        g.save();
        g.translate(bankDX, 0);
        stripCopy(
          g,
          Lr,
          [BK.x0, BK.yb, BK.x1, BK.yb + BR_H + 24],
          (y) => {
            const d = (y - BK.yb) / BR_H;
            return (0.6 + d * 6) * Math.sin(y * 0.23 + b * 1.7) + d * 3 * Math.sin(y * 0.05 - b * 0.9);
          },
          (y) => 2 + ((y - BK.yb) / BR_H) * 4,
        );
        drawLayer(g, Lb);
        g.restore();
      });
      touch(allSun ? A_PL.filter((n) => n.includes('S')) : A_PL);
      if (f >= 960) dropP(A_PL.filter((n) => n.includes('R')));
      {
        const R = rng(6201),
          pl = [],
          dk = [];
        for (let i = 0; i < 120; i++) {
          const y = BK.yb + BR_H * 0.5 + Math.pow(R(), 1.3) * (H - BK.yb - BR_H * 0.5),
            kk = cam2.k(y),
            L = (14 + R() * 36) * kk,
            X0 = (R() - 0.5) * 14,
            x = cam2.sx(X0 - A_V * (b - 44), y) + 5 * Math.sin(b * 1.3 + i);
          const xx = ((((x + 100) % (W + 200)) + W + 200) % (W + 200)) - 100;
          (R() < 0.6 ? pl : dk).push([
            [xx, y],
            [xx + L * 0.5, y + (R() - 0.5) * 0.6],
            [xx + L, y],
          ]);
        }
        both((rain) => {
          lines(g, pl, { w: 1.3, col: rain ? RAINL : WATL, a: 0.6, jit: 0.5 });
          lines(g, dk, { w: 1.2, col: rain ? RAINWD : WATR, a: 0.45, jit: 0.5 });
        });
      }
      const cs = craneState(b, f),
        cx = CX - A_CAM(b) * SA.sc,
        cy = SA.YC + cs.bob * SA.sc;
      const fl = floater({
        x: cx,
        y: cy,
        s: SA.sc,
        pitch: SA.phi,
        yaw: cs.yaw,
        droop: cs.droop,
        roll: cs.roll,
        tilt: cs.tilt,
        spread: 1,
      });
      const RG = craneRings(f);
      for (let i = 0; i < RAINP.length; i++) {
        const R = rng(6301 + i);
        RG.push({
          X: camX + (R() - 0.5) * 3.6,
          y: BK.yb + BR_H * 0.3 + R() * (H - BK.yb - BR_H * 0.3),
          f0: Math.round(b2f(RAINP[i])),
          v: 0.4,
          life: 0.9,
          seed: 40 + i,
          small: true,
        });
      }
      {
        const R = rng(6401);
        for (let i = 0; i < 64; i++) {
          const t = 43.2 + R() * 1.45;
          RG.push({
            X: A_X(44) + (R() - 0.45) * 4.2,
            y: BK.yb + 20 + Math.pow(R(), 0.8) * (H - BK.yb - 20),
            f0: Math.round(b2f(t)),
            v: 0.35,
            life: 0.8,
            seed: 100 + i,
            small: true,
          });
        }
      }
      RG.push(
        { X: A_X(49.31) + 0.85, y: 612, f0: 986, v: 0.3, life: 1.4, seed: 201, r0: 0.05 },
        { X: A_X(49.79) - 1.9, y: 548, f0: 996, v: 0.28, life: 1.2, seed: 202, r0: 0.05 },
      );
      RG.push(
        {
          X: A_X(45.86) + 0.38,
          y: SA.YC + 30,
          f0: fOn(45.855),
          v: 0.25,
          life: 1.3,
          seed: 203,
          small: true,
        },
        { X: -2, y: 472, f0: fOn(46.717), v: 0.3, life: 1, seed: 204, small: true },
        { X: -1.7, y: 476, f0: fOn(46.807), v: 0.3, life: 1, seed: 205, small: true },
        { X: -1.9, y: 468, f0: fOn(46.841), v: 0.3, life: 1, seed: 206, small: true },
        { X: 2.2, y: 514, f0: fOn(47.826), v: 0.3, life: 1, seed: 207, small: true },
      );
      both((rain) => {
        const wc = rain ? RAINW : WAT;
        for (const it of A_ITEMS) {
          if (it.kind !== 'flower' && it.kind !== 'up') continue;
          const kk = cam2.k(it.y),
            x = cam2.sx(it.X, it.y);
          if (x < -80 || x > W + 80) continue;
          standRefl(
            g,
            x,
            it.y,
            it.h * kk * SA.sc,
            it.r * kk * SA.sc,
            it.kind === 'flower' ? (rain ? [196, 170, 178] : LOTUS) : rain ? [120, 136, 126] : PAD_M,
            wc,
            it.seed * 13 + (it.kind === 'up' ? 5 : 0),
          );
        }
        fl.reflect(g, {
          light: rain ? LGREY : LSUN,
          lit: rain ? [170, 182, 186] : [176, 190, 180],
          dark: rain ? [146, 160, 164] : [128, 154, 158],
          edge: rain ? RAINWD : WATR,
          water: wc,
          t: b,
          amp: 2.5,
        });
      });
      if (b >= 48.1 && b < 49.9) {
        const p = CARP.x(b),
          y = CARP.y(b),
          X = A_X(b) + p,
          kk = cam2.k(y),
          dy = CARP.y(b + 0.05) - y,
          dX = CARP.x(b + 0.05) - p,
          ang = Math.atan2(dy / (SA.sc * kk * cam2.rho(y)), dX),
          L = 1.5;
        const ca = Math.cos(ang),
          sa = Math.sin(ang),
          c0 = cam2.sx(X, y);
        both((rain) =>
          carp(g, {
            map: (u, w) => [
              c0 + (u * ca - w * sa) * L * SA.sc * kk,
              y + (u * sa + w * ca) * L * SA.sc * kk * cam2.rho(y),
            ],
            t: b,
            a: 0.5,
          }),
        );
      }
      for (const r of RG) {
        const age = (f - r.f0) / 20;
        if (age < 0 || age > r.life) continue;
        const kk = cam2.k(r.y),
          rr2 = ((r.r0 || 0) + 0.05 + r.v * age) * kk * SA.sc * (r.small ? 0.4 : 1),
          x = cam2.sx(r.X - A_V * age, r.y);
        both((rain) =>
          ring(g, x, r.y, rr2, rr2 * cam2.rho(r.y), age, {
            life: r.life,
            seed: r.seed,
            light: rain ? RAINL : WATL,
            dark: rain ? RAINWD : WATR,
            a: r.small ? 0.6 : 0.75,
          }),
        );
      }
      const items = A_ITEMS.map((it) => ({
        y: it.y,
        draw: (rain) => {
          const kk = cam2.k(it.y),
            x = cam2.sx(it.X, it.y),
            s = kk * SA.sc;
          if (it.kind === 'pad') {
            const rx = it.r * s;
            lotusPad(g, x, it.y, rx, rx * cam2.rho(it.y), {
              seed: it.seed,
              tone: it.tone,
              curl: it.curl,
              rain,
              bead: it.bead,
              near: it.near,
            });
          } else if (it.kind === 'up')
            lotusLeafUp(g, {
              x,
              y: it.y,
              h: it.h * s,
              r: it.r * s,
              lean: it.lean,
              seed: it.seed,
              rain,
            });
          else
            lotusFlower(g, {
              x,
              y: it.y,
              h: it.h * s,
              r: it.r * s,
              open: it.open,
              rain,
              nod: 0.04 * Math.sin(b * 1.1 + it.seed),
            });
        },
      }));
      items.push({
        y: SA.YC + 0.5,
        draw: (rain) => {
          fl.paper(
            g,
            rain
              ? { light: LGREY, shade: [172, 178, 186], paper: PAPER_GREY, wet: cs.wet, lw: 1 }
              : { light: LSUN, shade: SHADE_C, paper: PAPER_SUN, wet: cs.wet, lw: 1, glints: true },
          );
          fl.foot(g, {
            water: rain ? mixc(RAINW, PAPER_GREY, 0.3) : mixc(WAT, PAPER_SUN, 0.3),
            dark: rain ? RAINWD : WATR,
            glint: rain ? RAINL : GEL,
          });
          const hd = craneModelPt(cs, HEADTOP),
            hp = fl.pr(hd);
          if (b >= 46.7) {
            let pos,
              beat = null,
              glint = false;
            if (f < 960) {
              const ox = DF_IN.x(b),
                oy = DF_IN.y(b),
                pp = [hp[0] + ox, hp[1] + oy];
              pos = [hd[0] + (pp[0] - hp[0]) / SA.sc, hd[1] - (pp[1] - hp[1]) / SA.sc, hd[2]];
              beat = (f >> 1) * 0.37;
            } else {
              pos = [hd[0], hd[1] + 0.05, hd[2]];
              glint = f >= 964 && f < 972;
            }
            if (!rain || allRain)
              dragonfly(g, fl.pr, { pos, s: 0.5, yaw: Math.PI - 0.45, beat, glint, pxs: SA.sc * 0.5 });
          }
        },
      });
      items.sort((a, b2) => a.y - b2.y);
      for (const it of items) both(it.draw);
      rainStrokes(g, b);
    }
    function craneState(b, f) {
      const ph = ((b - BAR0) / 3) * TAU;
      const settle = f < 904 ? Math.exp(-(f - 880) / 7) * Math.cos((f - 880) / 4.5) : 0;
      const dip = f >= 960 && f < 980 ? 6e-3 * Math.exp(-(f - 960) / 6) : 0,
        swell = f >= 974 && f < 1e3 ? 0.012 * Math.sin(((f - 974) / 26) * Math.PI) : 0;
      return {
        yaw: -0.42,
        droop: 0.245,
        roll: 0.035 * Math.sin(ph) + 0.02 * swell * 20,
        tilt: 0.02 * Math.sin(ph + 1.2),
        bob: 0.01 * Math.sin(ph * 2) - 0.035 * settle - dip + swell,
        wet: lerp(0.9, 0.84, clamp((b - 46) / 4)),
      };
    }
    function craneRings(f) {
      const o = [
        { X: A_X(44), y: SA.YC, f0: 880, v: 0.32, life: 3.4, seed: 1, r0: 0.42 },
        { X: A_X(44), y: SA.YC, f0: 888, v: 0.26, life: 2.8, seed: 2, r0: 0.4 },
        { X: A_X(48), y: SA.YC, f0: 960, v: 0.2, life: 1.4, seed: 3, r0: 0.45 },
      ];
      o.push({ X: A_X(47), y: SA.YC, f0: fOn(47), v: 0.18, life: 2, seed: 470, r0: 0.48 });
      return o;
    }
    function rainStrokes(g, b) {
      if (b > 45) return;
      const R = rng(6501),
        segs = [];
      for (let i = 0; i < 520; i++) {
        const t0 = 43.4 + 1.3 * Math.pow(R(), 1.8),
          x0 = R() * (W + 200) - 100,
          yl = BK.yb + Math.pow(R(), 0.7) * (H - BK.yb),
          dur = 0.28,
          L = 30 + R() * 40;
        const u = (b - t0) / dur;
        if (u < 0 || u > 1) continue;
        const y = lerp(-60, yl, u),
          x = x0 + (y - yl) * 0.16;
        segs.push([
          [x, y - L],
          [x + L * 0.16, y],
        ]);
      }
      if (segs.length)
        lines(g, segs, { w: 1.4, col: mixc(RAINC, [230, 236, 244], 0.35), a: 0.85, jit: 0.3 });
    }
    const BG = { Yh: 430, K: 1020, cx: 540, yN: 600, rN: 360, ringN: 58, kF: 6 / 7.8 };
    BG.yF = BG.Yh + (BG.yN - BG.Yh) * BG.kF;
    BG.rF = BG.rN * BG.kF;
    const B_ZH = craneModelPt({ yaw: 0.97 }, HEADTOP)[2];
    const B_D = (b) => 6 + B_ZH + 1.8 * (52 - b);
    const B_DECK = (x) => {
      const u = (x - BG.cx) / 560;
      return 150 + 250 * u * u;
    };
    const STONE_L = [226, 204, 170],
      STONE = [190, 176, 156],
      STONE_D = [124, 118, 126],
      STONE_I = [58, 52, 60],
      VAULT = [54, 58, 70],
      VAULTL = [84, 86, 96];
    const bRing = (r, y0, a0 = 0, a1 = Math.PI, n = 60) => {
      const P = [];
      for (let i = 0; i <= n; i++) {
        const a = Math.PI + a0 + ((a1 - a0) * i) / n;
        P.push([BG.cx + Math.cos(a) * r, y0 + Math.sin(a) * r]);
      }
      return P;
    };
    const BRIDGE_STEPS = (() => {
      const { cx, yN, rN, ringN, yF, rF } = BG;
      const nearA = () => bRing(rN, yN),
        farA = () => bRing(rF, yF);
      const deckP = () => {
        const P = [];
        for (let x = -30; x <= W + 30; x += 20) P.push([x, B_DECK(x)]);
        return P;
      };
      const face = () =>
        deckP().concat(
          [
            [W + 30, yN],
            [cx + rN, yN],
          ],
          nearA().slice().reverse().slice(0, -1),
          [
            [cx - rN, yN],
            [-30, yN],
          ],
        );
      return [
        (c) => {
          spot(
            c,
            [
              [-20, -20],
              [W + 20, -20],
              [W + 20, yN],
              [-20, yN],
            ],
            mixc(SKYG, SUNW, 0.3),
            { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.2 },
          );
          spot(c, bandBelow(-20, W + 20, 300, 16, 31, yN), mixc(SKYG, [250, 190, 130], 0.45), {
            a: 1,
            op: 'source-over',
            mis: 2,
            wob: 3,
            step: 24,
            tooth: 0.24,
          });
          for (const [x, y, s] of [
            [150, 70, 0.8],
            [880, 40, 0.95],
          ]) {
            const lobes = [
              [0, 0, 62],
              [-58, 12, 44],
              [56, 8, 48],
              [-104, 26, 28],
              [100, 24, 30],
              [18, -22, 40],
            ].map(([dx, dy, r]) => ellipse(x + dx * s, y + dy * s, r * s, r * s * 0.7, 0, 18));
            c.save();
            c.beginPath();
            c.rect(-20, -40, W + 40, y + 30 * s + 40);
            c.clip();
            c.beginPath();
            for (const L of lobes) pathOf(c, L);
            c.fillStyle = rgb(PAPERW);
            c.fill();
            hatch(c, ellipse(x + 6 * s, y + 20 * s, 128 * s, 26 * s, 0, 20), {
              sp: 3.4,
              ang: 0.22,
              w: 1,
              col: [180, 160, 186],
              a: 0.5,
              st: 3,
            });
            c.restore();
            pen(
              c,
              [
                [x - 118 * s, y + 30 * s],
                [x - 20 * s, y + 32 * s],
                [x + 70 * s, y + 29 * s],
                [x + 122 * s, y + 30 * s],
              ],
              { w: 1.2, col: [176, 134, 118], a: 0.5, wob: 0.6, taper: 0.3 },
            );
          }
        },
        (c) => beyond(c),
        (c) => {
          const vault = nearA().concat(
            [
              [cx + rF, yF],
              [cx + rF, yN],
            ],
            farA().slice().reverse(),
            [[cx - rF, yN]],
          );
          spot(c, vault, VAULT, { a: 1, op: 'source-over', mis: 0, wob: 0.3, raw: true, tooth: 0.15 });
          const cr = [];
          for (let i = 1; i < 14; i++) {
            const t = i / 14,
              a = Math.PI + t * Math.PI;
            cr.push([
              [cx + Math.cos(a) * rN, yN + Math.sin(a) * rN],
              [cx + Math.cos(a) * rF, yF + Math.sin(a) * rF],
            ]);
          }
          lines(c, cr, { w: 1.2, col: VAULTL, a: 0.7, jit: 0.3 });
          for (const t of [0.33, 0.66]) {
            const r = lerp(rN, rF, t),
              y = lerp(yN, yF, t);
            lines(c, [bRing(r, y)], { w: 1.1, col: VAULTL, a: 0.55, jit: 0.3 });
          }
          hatch(c, vault, { sp: 3.6, ang: 0.8, w: 1, col: [30, 32, 44], a: 0.5, st: 4, noclip: true });
          spot(
            c,
            [
              [cx - rN - 10, yN],
              [cx - rF, yF],
              [cx + rF, yF],
              [cx + rN + 10, yN],
            ],
            [40, 62, 72],
            { a: 1, op: 'source-over', mis: 0, wob: 0.3, raw: true, tooth: 0.1 },
          );
          const R = rng(7101),
            rp = [];
          for (let i = 0; i < 40; i++) {
            const y = lerp(yF + 3, yN - 2, R()),
              w = lerp(rF, rN, (y - yF) / (yN - yF)) * (0.2 + 0.7 * R()),
              x = cx + (R() - 0.5) * 2 * (lerp(rF, rN, (y - yF) / (yN - yF)) - w);
            rp.push([
              [x - w * 0.3, y],
              [x + w * 0.3, y],
            ]);
          }
          lines(c, rp, { w: 1.1, col: [70, 96, 104], a: 0.6, jit: 0.4 });
        },
        (c) => {
          const F = face();
          spot(c, F, STONE, { a: 1, op: 'source-over', mis: 0, wob: 0.4, raw: true, tooth: 0.3 });
          spot(c, F, STONE_L, { a: 0.55, op: 'source-over', mis: 0, wob: 0.3, raw: true, tooth: 0.4 });
          hatch(c, F, {
            sp: 4.2,
            ang: -1.05,
            w: 1,
            col: STONE_D,
            a: 0.35,
            st: 5,
            tone: (x, y) => ((x - cx) / W) * 1.6 + 0.05,
            noclip: true,
          });
        },
        (c) => {
          const ring2 = [],
            jn = [];
          const nV = 27;
          for (let i = 0; i <= nV; i++) {
            const a = Math.PI + (i / nV) * Math.PI;
            ring2.push([
              [cx + Math.cos(a) * rN, yN + Math.sin(a) * rN],
              [cx + Math.cos(a) * (rN + ringN), yN + Math.sin(a) * (rN + ringN)],
            ]);
          }
          lines(c, ring2, { w: 1.4, col: STONE_I, a: 0.75, jit: 0.4 });
          lines(c, [bRing(rN + ringN, yN)], { w: 1.6, col: STONE_I, a: 0.8, jit: 0.4 });
          const R = rng(7111);
          for (let row = 0; row < 12; row++) {
            const y = yN - 24 - row * 36;
            if (y < 120) break;
            let x = -30 + (row % 2) * 30;
            while (x < W + 30) {
              const L = 50 + R() * 40,
                inside = (px, py) => Math.hypot(px - cx, py - yN) < rN + ringN + 4;
              if (!inside(x, y) && !inside(x + L, y) && y > B_DECK(x) + 8) {
                jn.push([
                  [x, y],
                  [x + L, y],
                ]);
                jn.push([
                  [x + L, y],
                  [x + L, y + 36],
                ]);
              }
              x += L;
            }
          }
          lines(
            c,
            jn.filter((s2) => s2[1][1] < yN && s2[0][1] > B_DECK(s2[0][0]) + 4),
            { w: 1.1, col: mixc(STONE_I, STONE, 0.4), a: 0.55, jit: 0.4 },
          );
          for (let i = 0; i < 26; i++) {
            const a = Math.PI + R() * Math.PI,
              r = rN + ringN * 0.5,
              x = cx + Math.cos(a) * r,
              y = yN + Math.sin(a) * r;
            spot(
              c,
              ellipse(x, y, 9 + R() * 8, 5 + R() * 4, a + Math.PI / 2, 10),
              R() < 0.5 ? [200, 190, 120] : STONE_D,
              { a: 0.45, op: 'source-over', mis: 0.5, wob: 0.6, step: 4, tooth: 0.5 },
            );
          }
          const a0 = Math.PI * 1.5 - 0.06,
            a1 = Math.PI * 1.5 + 0.06,
            P = [
              [cx + Math.cos(a0) * (rN - 4), yN + Math.sin(a0) * (rN - 4)],
              [cx + Math.cos(a1) * (rN - 4), yN + Math.sin(a1) * (rN - 4)],
              [
                cx + Math.cos(a1 + 0.012) * (rN + ringN + 10),
                yN + Math.sin(a1 + 0.012) * (rN + ringN + 10),
              ],
              [
                cx + Math.cos(a0 - 0.012) * (rN + ringN + 10),
                yN + Math.sin(a0 - 0.012) * (rN + ringN + 10),
              ],
            ];
          spot(c, P, STONE_L, { a: 1, op: 'source-over', mis: 0, wob: 0.3, raw: true, tooth: 0.3 });
          pen(c, close(P), { w: 1.6, col: STONE_I, a: 0.85, wob: 0.3, taper: 0 });
        },
        (c) => {
          const top = (x) => B_DECK(x) - 42,
            posts = [];
          for (let x = -10; x < W + 20; x += 64) {
            const y0 = B_DECK(x),
              y1 = top(x) - 6;
            posts.push([
              [x - 9, y0],
              [x + 9, y0],
              [x + 9, y1 + 6],
              [x + 5, y1],
              [x - 5, y1],
              [x - 9, y1 + 6],
            ]);
          }
          const rail = [];
          for (let x = -30; x <= W + 30; x += 20) rail.push([x, top(x) + 10]);
          const rail2 = rail.map((p) => [p[0], p[1] + 10]);
          spot(c, rail.concat(rail2.slice().reverse()), STONE, {
            a: 1,
            op: 'source-over',
            mis: 0,
            wob: 0.3,
            raw: true,
            tooth: 0.3,
          });
          for (const P of posts) {
            spot(c, P, STONE, { a: 1, op: 'source-over', mis: 0, wob: 0.3, raw: true, tooth: 0.3 });
            spot(
              c,
              P.filter((p) => p[0] < P[2][0] - 4),
              STONE_L,
              { a: 0.8, op: 'source-over', mis: 0, wob: 0.3, raw: true, tooth: 0.3 },
            );
            pen(c, close(P), { w: 1.3, col: STONE_I, a: 0.8, wob: 0.3, taper: 0 });
          }
          pen(c, rail, { w: 1.3, col: STONE_I, a: 0.8, wob: 0.4, taper: 0 });
          pen(c, rail2, { w: 1.3, col: STONE_I, a: 0.8, wob: 0.4, taper: 0 });
          pen(c, deckP(), { w: 2, col: STONE_I, a: 0.9, wob: 0.5, taper: 0 });
          pen(c, nearA(), { w: 2.2, col: STONE_I, a: 0.95, wob: 0.4, taper: 0, step: 3 });
          for (const sd of [-1, 1]) {
            const x0 = sd < 0 ? -30 : W + 30,
              x1 = cx + sd * (rN + 4),
              P = [
                [x0, yN - 26],
                [x1, yN - 6],
                [x1, yN + 6],
                [x0, yN + 10],
              ];
            spot(c, P, [78, 92, 64], {
              a: 1,
              op: 'source-over',
              mis: 0.5,
              wob: 0.6,
              step: 8,
              tooth: 0.3,
            });
            lines(
              c,
              [
                [
                  [x0, yN - 26],
                  [x1, yN - 6],
                ],
              ],
              { w: 1.4, col: WIL_I, a: 0.7, jit: 0.4 },
            );
          }
        },
        (c) => {
          willow(c, -70, -150, 250, yN - 60, 7, (col) => col, false);
          willowNear(c, 110, -60, 150, yN - 120, 9);
        },
        (c) => {
          willow(c, 1150, -170, 240, yN - 70, 8, (col) => col, false);
          willowNear(c, 975, -60, 140, yN - 140, 10);
        },
      ];
    })();
    function beyond(c) {
      const { cx, yF, rF, Yh } = BG;
      c.save();
      c.beginPath();
      pathOf(c, ellipse(cx, yF, rF + 2, rF + 2, 0, 64));
      c.clip();
      spot(
        c,
        [
          [cx - rF, yF - rF],
          [cx + rF, yF - rF],
          [cx + rF, yF],
          [cx - rF, yF],
        ],
        mixc(SKYG, SUNW, 0.5),
        { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.15 },
      );
      const R = rng(7201),
        cr = [];
      for (let x = cx - rF; x < cx + rF;) {
        const r = 10 + R() * 12;
        cr.push(ellipse(x, Yh - 6 - r * 0.3, r * 1.3, r * 0.8, 0, 12));
        x += r * (1.1 + R() * 0.8);
      }
      c.beginPath();
      for (const L of cr) pathOf(c, L);
      c.fillStyle = rgb(mixc([170, 184, 150], SUNW, 0.35));
      c.fill();
      for (const [x, top, wd, seed] of [
        [cx - 150, Yh - 130, 140, 11],
        [cx + 170, Yh - 118, 130, 12],
      ])
        willow(c, x, top, wd, Yh + 6, seed, (col) => mixc(col, mixc(SKYG, SUNW, 0.4), 0.38), false);
      spot(
        c,
        [
          [cx - rF - 4, Yh],
          [cx + rF + 4, Yh],
          [cx + rF + 4, yF + 4],
          [cx - rF - 4, yF + 4],
        ],
        mixc(WAT, SKYG, 0.35),
        { a: 1, op: 'source-over', mis: 0, wob: 0.3, raw: true, tooth: 0.12 },
      );
      {
        const R2 = rng(7203),
          gl = [],
          dk = [];
        for (let i = 0; i < 120; i++) {
          const y = Yh + 3 + Math.pow(R2(), 1.2) * (yF - Yh),
            L = 6 + R2() * 20 * ((y - Yh) / (yF - Yh) + 0.3),
            x = cx + (R2() - 0.5) * 2 * rF;
          (R2() < 0.6 ? gl : dk).push([
            [x, y],
            [x + L, y],
          ]);
        }
        lines(c, gl, { w: 1.2, col: [250, 232, 190], a: 0.8, jit: 0.3 });
        lines(c, dk, { w: 1.1, col: mixc(WATR, SKYG, 0.3), a: 0.5, jit: 0.3 });
      }
      {
        const R3 = rng(7205);
        for (let i = 0; i < 9; i++) {
          const y = Yh + 12 + R3() * (yF - Yh - 20),
            x = cx + (R3() - 0.5) * 1.7 * rF,
            rx = 4 + ((y - Yh) / (yF - Yh)) * 16;
          lotusPad(c, x, y, rx, rx * 0.2, { seed: i, tone: 0.5, bead: false });
        }
      }
      c.restore();
    }
    function willowNear(c, x, top, wd, hem0, seed) {
      const R = rng(7300 + seed),
        st = [],
        sl = [],
        lv = [],
        lvl = [];
      for (let i = 0; i < 4; i++) {
        const cx = x + (i / 3 - 0.5) * wd + (R() - 0.5) * 24,
          w = wd * (0.22 + R() * 0.12),
          hem = hem0 - R() * 120 + Math.abs(i / 3 - 0.5) * 70;
        for (let j = 0; j < Math.round(w / 3); j++) {
          const xx = cx + (h01(j, i, seed + 61) - 0.5) * w,
            y0 = -20,
            Lg = (hem - y0) * (0.7 + 0.4 * h01(j, i, seed + 63)),
            sw = (h01(j, i, seed + 64) - 0.5) * 12,
            lit = xx < cx - w * 0.15;
          (lit ? sl : st).push([
            [xx, y0],
            [xx + sw * 0.4, y0 + Lg * 0.5],
            [xx + sw, y0 + Lg],
          ]);
          for (let k = 0; k < 9; k++) {
            const t = 0.3 + k * 0.075,
              p = [lerp(xx, xx + sw, t * t), y0 + Lg * t],
              d = (k % 2 ? 1 : -1) * 4;
            (lit ? lvl : lv).push([p, [p[0] + d, p[1] + 6]]);
          }
        }
      }
      lines(c, st, { w: 1.3, col: WIL_D, a: 0.8, jit: 0.4 });
      lines(c, sl, { w: 1.3, col: mixc(WIL_L, WIL_M, 0.3), a: 0.85, jit: 0.4 });
      lines(c, lv, { w: 1.8, col: WIL_M, a: 0.85, jit: 0.4 });
      lines(c, lvl, { w: 1.8, col: WIL_L, a: 0.9, jit: 0.4 });
    }
    const BRR_H = 480;
    function bridgeRefl(c, boil) {
      const L = getP('rv-bridge' + boil);
      c.save();
      c.translate(0, 2 * BG.yN);
      c.scale(1, -1);
      c.drawImage(L.cv, 0, 0, W, H);
      c.restore();
      spot(
        c,
        [
          [-20, BG.yN],
          [W + 20, BG.yN],
          [W + 20, H + 20],
          [-20, H + 20],
        ],
        [96, 132, 140],
        { a: 0.4, op: 'multiply', mis: 0, wob: 0, raw: true, tooth: 0 },
      );
      for (const [y, a] of [
        [BG.yN + 120, 0.25],
        [BG.yN + 230, 0.42],
        [BG.yN + 330, 0.6],
        [BG.yN + 420, 0.78],
      ])
        spot(c, bandBelow(-20, W + 20, y, 10, y, H + 20, 8e-3), WAT, {
          a,
          op: 'source-over',
          mis: 1,
          wob: 2,
          step: 20,
          tooth: 0.08,
        });
    }
    const B_ITEMS = [
      { kind: 'pad', x: 120, y: 930, rx: 150, seed: 3 },
      { kind: 'pad', x: 300, y: 1010, rx: 130, seed: 5 },
      { kind: 'pad', x: 940, y: 960, rx: 170, seed: 7 },
      { kind: 'pad', x: 1060, y: 860, rx: 90, seed: 9 },
      { kind: 'pad', x: 60, y: 780, rx: 70, seed: 11 },
      { kind: 'flower', x: 900, y: 930, h: 200, r: 84, open: 0.85, seed: 5 },
      { kind: 'up', x: 180, y: 900, h: 150, r: 96, seed: 6 },
    ];
    function shotB(g, S) {
      const b = S.b2,
        f = F2(S),
        boil = BOIL % 3;
      drawLayer(g, getP('rv-bridge' + boil));
      const Lr = getP('rv-bridgeR' + boil);
      touch(B_PL);
      dropP(A_PL);
      stripCopy(
        g,
        Lr,
        [0, BG.yN, W, H],
        (y) => {
          const d = (y - BG.yN) / BRR_H;
          return (0.5 + d * 7) * Math.sin(y * 0.17 + b * 1.6) + d * 3 * Math.sin(y * 0.045 - b * 0.8);
        },
        (y) => 2 + ((y - BG.yN) / BRR_H) * 4,
      );
      {
        const R = rng(7401),
          pl = [],
          dk = [];
        for (let i = 0; i < 90; i++) {
          const y = BG.yN + 8 + Math.pow(R(), 1.2) * (H - BG.yN),
            k = (y - BG.Yh) / (BG.yN - BG.Yh),
            L = (10 + R() * 30) * k,
            x2 = R() * (W + 40) - 20 + 4 * Math.sin(b * 1.4 + i);
          (R() < 0.6 ? pl : dk).push([
            [x2, y],
            [x2 + L * 0.5, y + (R() - 0.5) * 0.6],
            [x2 + L, y],
          ]);
        }
        lines(g, pl, { w: 1.3, col: WATL, a: 0.6, jit: 0.5 });
        lines(g, dk, { w: 1.2, col: WATR, a: 0.45, jit: 0.5 });
      }
      {
        const { cx, yN, rN, yF, rF } = BG,
          vault = bRing(rN, yN).concat(
            [
              [cx + rF, yF],
              [cx + rF, yN],
            ],
            bRing(rF, yF).slice().reverse(),
            [[cx - rF, yN]],
          );
        g.save();
        g.beginPath();
        pathOf(g, vault);
        g.clip();
        const R = rng(7451),
          cs2 = [];
        for (let i = 0; i < 11; i++) {
          const dr = 0.2 + 0.6 * R(),
            sp = (R() < 0.5 ? 1 : -1) * (0.012 + 0.01 * R()),
            a0 = Math.PI * (0.12 + ((0.76 * (((R() + b * sp) % 1) + 1)) % 1)),
            len = 0.18 + 0.14 * R(),
            ph2 = R() * TAU,
            P = [];
          const r0 = lerp(rN - 4, rF + 4, dr),
            y0 = lerp(yN, yF, dr);
          for (let j = 0; j <= 14; j++) {
            const u = j / 14,
              aa = a0 + (u - 0.5) * len,
              r = r0 + 3 * Math.sin(u * 5 + ph2 + b * 1.6);
            P.push([cx + Math.cos(Math.PI + aa) * r, y0 + Math.sin(Math.PI + aa) * r]);
          }
          cs2.push(P);
        }
        lines(g, cs2, { w: 1.6, col: [132, 166, 162], a: 0.55, jit: 0.4 });
        g.restore();
      }
      const D = B_D(b),
        s = 1e3 / D,
        yw = BG.Yh + BG.K / D,
        x = BG.cx + 18 * (52 - b) * (s / 160) - 10,
        pitch = 0.36;
      const ph = ((b - BAR0) / 3) * TAU,
        cs = {
          yaw: 0.97,
          droop: 0.245,
          roll: 0.03 * Math.sin(ph),
          tilt: 0.015 * Math.sin(ph + 1.2),
          bob: 0.01 * Math.sin(ph * 2),
          wet: lerp(0.84, 0.78, clamp((b - 50) / 3)),
        };
      const fl = floater({
        x,
        y: yw + cs.bob * s,
        s,
        pitch,
        yaw: cs.yaw,
        droop: cs.droop,
        roll: cs.roll,
        tilt: cs.tilt,
      });
      const inShade = (X) => {
        const d = D - X[2];
        return d >= 6 && d <= 7.8;
      };
      const shadeParts = [];
      for (const fc of fl.F) {
        const C = corners(fc);
        let P = clipZ(C, D - 7.8, 1);
        P = clipZ(P, D - 6, -1);
        if (P.length >= 3) {
          const Q = P.map((X) => {
            const q = fl.pr(X);
            return [q[0], q[1]];
          });
          if (area2(Q) < 0) Q.reverse();
          shadeParts.push(Q);
        }
      }
      const allShade = fl.F.every((fc) => corners(fc).every(inShade)),
        noShade = !shadeParts.length;
      const sunLook = {
          light: LSUN,
          shade: SHADE_C,
          paper: PAPER_SUN,
          wet: cs.wet,
          lw: 1,
          glints: true,
        },
        shadeLook = {
          light: [0, -0.2, 1],
          shade: [66, 72, 96],
          paper: [132, 142, 162],
          back: [124, 134, 154],
          wet: cs.wet * 0.3,
          lw: 1,
        };
      const rd = allShade
        ? { lit: [90, 110, 118], dark: [70, 90, 100], edge: [40, 62, 72], water: [40, 62, 72] }
        : {
            lit: [176, 190, 180],
            dark: [128, 154, 158],
            edge: WATR,
            water: yw < BG.yN ? [40, 62, 72] : WAT,
          };
      fl.reflect(g, { light: LSUN, ...rd, t: b, amp: 3 });
      for (const [fb, xx, yy] of [
        [fOn(50.224), BG.cx + 40, BG.yN - 14],
        [fOn(50.59), BG.cx - 62, BG.yN - 22],
      ]) {
        const age = (f - fb) / 20;
        if (age < 0 && age > -0.3) {
          const u = 1 + age / 0.3,
            py = lerp(BG.yN - BG.rN + 8, yy, u * u);
          dot(g, xx, py, 2.2, [210, 226, 226], 1);
          pen(
            g,
            [
              [xx, py - 9],
              [xx, py - 2],
            ],
            { w: 1.4, col: [200, 220, 222], a: 0.8, wob: 0, taper: 0.5 },
          );
        } else if (age >= 0 && age < 1.4) {
          const r = 6 + age * 40;
          ring(g, xx, yy, r, r * 0.12, age, {
            life: 1.4,
            seed: fb,
            light: [110, 140, 146],
            dark: [24, 40, 48],
            a: 0.8,
          });
        }
      }
      for (const [b0, v] of [
        [50, 0.2],
        [51.5, 0.2],
      ]) {
        const age = b - b0;
        if (age < 0 || age > 2) continue;
        const r = (0.5 + v * age) * s;
        ring(g, x, yw, r, r * Math.sin(pitch), age, {
          life: 2,
          seed: Math.round(b0 * 10),
          light: yw < BG.yN ? [96, 124, 130] : WATL,
          dark: yw < BG.yN ? [24, 40, 48] : WATR,
          a: 0.7,
        });
      }
      fl.paper(g, allShade ? shadeLook : sunLook);
      if (!noShade && !allShade) {
        g.save();
        g.beginPath();
        for (const P of shadeParts) pathOf(g, P);
        g.clip();
        fl.paper(g, shadeLook);
        g.restore();
      }
      fl.foot(g, {
        water: allShade ? [48, 70, 80] : mixc(WAT, PAPER_SUN, 0.3),
        dark: allShade ? [24, 38, 46] : WATR,
        glint: allShade ? [110, 130, 136] : GEL,
      });
      const hd = craneModelPt(cs, HEADTOP),
        hp = fl.pr(hd);
      if (f >= 1040 && f < 1050) {
        const k = f < 1044 ? 1 : 0.6;
        dot(g, hp[0], hp[1], 3, GEL, 1);
        const tk = [];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + 0.3,
            r0 = 6,
            r1 = (i % 2 ? 11 : 17) * k;
          tk.push([
            [hp[0] + Math.cos(a) * r0, hp[1] + Math.sin(a) * r0],
            [hp[0] + Math.cos(a) * r1, hp[1] + Math.sin(a) * r1],
          ]);
        }
        lines(g, tk, { w: 1.6, col: GEL, a: 1, jit: 0.2 });
      }
      if (f < 1038) {
        let pos,
          beat = null,
          away = 0;
        if (f < 1020) pos = [hd[0], hd[1] + 0.05, hd[2]];
        else {
          const u = (f - 1020) / 18,
            e = u * u * (3 - 2 * u);
          away = 5 * e;
          pos = [hd[0] + 0.5 * e, hd[1] + 0.05 + 1.1 * e, hd[2] - away];
          beat = (f >> 1) * 0.37;
        }
        const k = D / (D + away);
        dragonfly(g, fl.pr, {
          pos: [hd[0] + (pos[0] - hd[0]) * k, hd[1] + (pos[1] - hd[1]) * k, pos[2]],
          s: 0.5 * k,
          yaw: 0.97 + Math.PI,
          beat,
          pxs: s * 0.5 * k,
        });
      }
      for (const it of B_ITEMS) {
        if (it.kind === 'pad')
          lotusPad(g, it.x, it.y, it.rx, it.rx * 0.36, {
            seed: it.seed,
            tone: 0.4,
            curl: it.seed % 2 === 1,
          });
        else if (it.kind === 'up')
          lotusLeafUp(g, { x: it.x, y: it.y, h: it.h, r: it.r, seed: it.seed });
        else
          lotusFlower(g, {
            x: it.x,
            y: it.y,
            h: it.h,
            r: it.r,
            open: it.open,
            nod: 0.03 * Math.sin(b * 1.2),
          });
      }
    }
    function clipZ(P, h, sgn) {
      const o = [];
      for (let i = 0; i < P.length; i++) {
        const a = P[i],
          b = P[(i + 1) % P.length],
          ia = (a[2] - h) * sgn >= 0,
          ib = (b[2] - h) * sgn >= 0;
        if (ia) o.push(a);
        if (ia !== ib) {
          const t = (h - a[2]) / (b[2] - a[2]);
          o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, h]);
        }
      }
      return o;
    }
    const SC = { Yh: -420, YC: 660, sc: 400, phi: 0.42 };
    const C_X = (b) => -0.3 * (1 - Math.exp(-Math.max(0, b - 53) / 0.2));
    const WREF = [34, 64, 60],
      WREFL = [70, 108, 86],
      WBASE = [62, 108, 112],
      SKYREF = [150, 180, 160],
      SKYREFW = [222, 226, 200];
    const MONET_CURT = [
      [-120, 520],
      [90, 700],
      [300, 380],
      [640, 560],
      [860, 760],
      [1080, 480],
    ];
    function monetCurtain(c, cx, len) {
      const w = 150 + h01(cx, 1, 5) * 70,
        st = [],
        lt = [],
        lv = [];
      const mass = [
        [cx - w * 0.6, -20],
        [cx + w * 0.6, -20],
      ];
      for (let j = 0; j <= 12; j++) {
        const t = 1 - j / 12,
          x = cx + (t - 0.5) * w * 1.2;
        mass.push([x, len * 0.42 * (0.55 + 0.45 * Math.sin(t * Math.PI)) + 30 * h01(j, cx, 3)]);
      }
      spot(c, mass, WREF, { a: 0.95, op: 'source-over', mis: 2, wob: 4, step: 16, tooth: 0.08 });
      for (let j = 0; j < Math.round(w / 2.6); j++) {
        const x = cx + (h01(j, cx, 61) - 0.5) * w * 1.2,
          L = len * (0.5 + 0.6 * h01(j, cx, 62)) * (1 - (0.35 * Math.abs(x - cx)) / w),
          sw = (h01(j, cx, 63) - 0.5) * 14;
        const S = [
          [x, -20],
          [x + sw * 0.3, L * 0.5],
          [x + sw, L],
        ];
        (h01(j, cx, 64) < 0.72 ? st : lt).push(S);
        for (let k = 0; k < Math.round(L / 16); k++) {
          const t = 0.3 + 0.7 * h01(j * 7 + k, cx, 65),
            py = lerp(-20, L, t),
            px = x + sw * t * t;
          lv.push([
            [px, py],
            [px + (k % 2 ? 3 : -3), py + 8],
          ]);
        }
      }
      lines(c, st, { w: 1.5, col: WREF, a: 0.9, jit: 0.5 });
      lines(c, lt, { w: 1.4, col: WREFL, a: 0.85, jit: 0.5 });
      lines(c, lv, { w: 1.7, col: WREF, a: 0.8, jit: 0.5 });
      lines(
        c,
        lv.filter((_, i) => i % 5 === 0).map((s2) => s2.map((p) => [p[0] + 1.5, p[1] - 1])),
        { w: 1.5, col: WREFL, a: 0.75, jit: 0.4 },
      );
    }
    const MONET_STEPS = [
      (c) => {
        const x0 = -200,
          x1 = W + 200;
        spot(
          c,
          [
            [x0, -20],
            [x1, -20],
            [x1, H + 20],
            [x0, H + 20],
          ],
          WBASE,
          { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.06 },
        );
        for (const [cx, cy, rx, ry, col] of [
          [420, 250, 500, 160, SKYREF],
          [780, 640, 360, 110, SKYREF],
          [150, 880, 360, 110, SKYREF],
          [470, 180, 240, 64, SKYREFW],
          [820, 630, 150, 36, SKYREFW],
          [300, 320, 120, 26, SKYREFW],
        ]) {
          const P = [];
          for (let i = 0; i < 40; i++) {
            const a = (i / 40) * TAU,
              w = 1 + 0.18 * Math.sin(a * 3 + cx) + 0.1 * Math.sin(a * 7 + cy);
            P.push([cx + Math.cos(a) * rx * w, cy + Math.sin(a) * ry * w]);
          }
          spot(c, P, col, {
            a: col === SKYREF ? 0.9 : 0.8,
            op: 'source-over',
            mis: 2,
            wob: 6,
            step: 30,
            tooth: 0.08,
          });
        }
      },
      (c) => {
        for (const [cx, len] of MONET_CURT.slice(0, 3)) monetCurtain(c, cx, len);
      },
      (c) => {
        for (const [cx, len] of MONET_CURT.slice(3)) monetCurtain(c, cx, len);
      },
      (c) => {
        const x0 = -200,
          x1 = W + 200,
          R = rng(7502),
          la = [],
          da = [];
        for (let i = 0; i < 1100; i++) {
          const y = R() * H,
            x = x0 + R() * (x1 - x0),
            L = 14 + R() * 70,
            yy = y + (R() - 0.5) * 0.8;
          (R() < 0.5 ? la : da).push([
            [x, y],
            [x + L * 0.5, yy],
            [x + L, y],
          ]);
        }
        lines(c, la, { w: 1.5, col: mixc(WBASE, WATL, 0.55), a: 0.45, jit: 0.5 });
        lines(c, da, { w: 1.4, col: WATR, a: 0.4, jit: 0.5 });
        for (let i = 0; i < 7; i++) {
          const x = x0 + R() * (x1 - x0),
            y = R() * H,
            a = R() * Math.PI,
            P = ellipse(x, y, 13, 3.8, a, 10);
          spot(c, P, [196, 186, 96], {
            a: 1,
            op: 'source-over',
            mis: 0,
            wob: 0.2,
            raw: true,
            tooth: 0.15,
          });
          pen(c, close(P), { w: 1, col: [98, 90, 40], a: 0.7, wob: 0.1, taper: 0 });
        }
      },
    ];
    const C_FLOWER = { X: -0.876, y: 832, h: 0.2, L: 0.3, seed: 21 };
    const C_ITEMS = memo('rv-citems', () => {
      const R = rng(7601),
        o = [];
      const pad = (X, y, r, ex = {}) =>
        o.push({
          kind: 'pad',
          X,
          y,
          r,
          seed: o.length * 5 + 11,
          tone: R() * 0.5,
          curl: R() < 0.4,
          ...ex,
        });
      for (const [X, y, r] of [
        [0.95, 500, 0.36],
        [1.55, 545, 0.3],
        [-1.55, 520, 0.32],
        [2.3, 470, 0.26],
        [-2.3, 610, 0.36],
        [-0.95, 880, 0.3],
        [1.65, 900, 0.46],
        [-2.2, 1e3, 0.52],
        [2.6, 760, 0.34],
      ])
        pad(X, y, r);
      o.push(
        { kind: 'up', X: 1.25, y: 520, h: 0.48, r: 0.3, lean: 0.05, seed: 7 },
        { kind: 'flower', X: 1.9, y: 560, h: 0.72, r: 0.32, open: 0.9, seed: 22 },
        { kind: 'flower', X: -1.85, y: 540, h: 0.5, r: 0.15, open: 0.1, seed: 23 },
      );
      return o.sort((a, b) => a.y - b.y);
    });
    const C_GLINT = (() => {
      const F = craneFaces({ spread: 1, droop: 0.245 }),
        pts = (g) => {
          const o = [];
          for (const f of F) if (f.grp === g) for (const p of f.P) o.push(FD.ap(f.T, p[0], p[1]));
          return o;
        };
      const far = (P, ref) =>
        P.reduce((a, b) =>
          Math.hypot(b[0] - ref[0], b[2] - ref[2]) > Math.hypot(a[0] - ref[0], a[2] - ref[2]) ? b : a,
        );
      const mid = [0, -0.42, CR.zm],
        line = (a, b) =>
          [0.15, 0.4, 0.65, 0.9].map((t) => [
            lerp(a[0], b[0], t),
            lerp(a[1], b[1], t) + 0.01,
            lerp(a[2], b[2], t),
          ]);
      const tipF = far(pts('wingF'), mid),
        tipB = far(pts('wingB'), mid),
        hd = HEADTOP,
        tl = pts('tail').reduce((a, b) => (b[1] > a[1] ? b : a));
      return [
        line(tipF, mid)
          .reverse()
          .map((p, i) => [
            lerp(tipF[0], mid[0], 0.15 + 0.22 * i),
            lerp(tipF[1], mid[1], 0.15 + 0.22 * i) + 0.01,
            lerp(tipF[2], mid[2], 0.15 + 0.22 * i),
          ]),
        line(tipB, mid),
        line(mid, hd),
        line(mid, tl),
      ];
    })();
    const PR0 = PETAL_AT[2];
    function petalPose(C, th, L, Wd) {
      return {
        C,
        A: [(Math.cos(th) * L) / (2 * PR0), (Math.sin(th) * L) / (2 * PR0)],
        B: [(-Math.sin(th) * Wd) / (0.88 * PR0), (Math.cos(th) * Wd) / (0.88 * PR0)],
      };
    }
    function petalDraw(g, P, k) {
      const [x, y, r, a] = PETAL_AT,
        ca = Math.cos(a),
        sa = Math.sin(a);
      const mu = [P.A[0] * ca - P.B[0] * sa, P.A[1] * ca - P.B[1] * sa],
        mv = [P.A[0] * sa + P.B[0] * ca, P.A[1] * sa + P.B[1] * ca];
      g.save();
      g.transform(
        mu[0],
        mu[1],
        mv[0],
        mv[1],
        P.C[0] - (mu[0] * x + mv[0] * y),
        P.C[1] - (mu[1] * x + mv[1] * y),
      );
      paperPrint(
        g,
        {
          P: [
            [x - r, y - r],
            [x + r, y - r],
            [x + r, y + r],
            [x - r, y + r],
          ],
        },
        { s: SC.sc, front: true, dark: false, wet: 0, stain: 0, petal: PETAL_AT, dots: false, k },
      );
      g.restore();
    }
    function petalOnWing(fl, light) {
      const f40 = fl.F.find((q) => q.id === 40),
        O = fl.pr(FD.ap(f40.T, 0, 0)),
        U = fl.pr(FD.ap(f40.T, 1, 0)),
        V = fl.pr(FD.ap(f40.T, 0, 1));
      const lu = [U[0] - O[0], U[1] - O[1]],
        lv = [V[0] - O[0], V[1] - O[1]],
        [x, y, r, a] = PETAL_AT,
        ca = Math.cos(a),
        sa = Math.sin(a);
      const nm = FD.unit([f40.T.R[2], f40.T.R[5], f40.T.R[8]]),
        n = FD.mv(viewMat(fl.v), nm),
        nv = n[2] >= 0 ? nm : [-nm[0], -nm[1], -nm[2]],
        L = FD.unit(light);
      return {
        C: [O[0] + lu[0] * x + lv[0] * y, O[1] + lu[1] * x + lv[1] * y],
        A: [lu[0] * ca + lv[0] * sa, lu[1] * ca + lv[1] * sa],
        B: [-lu[0] * sa + lv[0] * ca, -lu[1] * sa + lv[1] * ca],
        k: clamp(0.66 + 0.5 * (nv[0] * L[0] + nv[1] * L[1] + nv[2] * L[2])),
      };
    }
    const poseParts = (P) => {
      const th = Math.atan2(P.A[1], P.A[0]),
        la = Math.hypot(P.A[0], P.A[1]),
        c = Math.cos(th),
        s2 = Math.sin(th);
      return { th, la, b1: P.B[0] * c + P.B[1] * s2, b2: -P.B[0] * s2 + P.B[1] * c };
    };
    const poseFrom = (C, th, la, b1, b2) => {
      const c = Math.cos(th),
        s2 = Math.sin(th);
      return { C, A: [c * la, s2 * la], B: [c * b1 - s2 * b2, s2 * b1 + c * b2] };
    };
    const LPP = [
      [-0.6, 0.92, 0.6, 0.64],
      [-0.2, 0.96, 0.56, 0.6],
      [0.2, 0.95, 0.56, 0.6],
      [0.56, 0.9, 0.6, 0.64],
      'seed',
      [-1.22, 0.95, 0.84, 0.84],
      [1.05, 1, 0.88, 0.92],
      [-0.56, 0.9, 0.92, 0.88],
      [0.52, 0.88, 0.92, 0.9],
      [-0.02, 0.66, 1, 0.95],
    ];
    const LOOSE = 6;
    function lotusHeart(o) {
      return [o.x + Math.sin(o.nod) * o.h, o.y - Math.cos(o.nod) * o.h];
    }
    function lotusPetalPose(o, i) {
      const [da, lf, wf] = LPP[i],
        h = lotusHeart(o),
        th = -Math.PI / 2 + o.nod * 1.1 + da,
        L = o.L * lf;
      return petalPose(
        [h[0] + (Math.cos(th) * L) / 2, h[1] + (Math.sin(th) * L) / 2],
        th,
        L,
        L * 0.44 * wf,
      );
    }
    function lotusPP(g, o) {
      const h = lotusHeart(o),
        st = spline([[o.x, o.y], [o.x + Math.sin(o.nod) * o.h * 0.35, o.y - o.h * 0.5], h], false, 6);
      pen(g, st, { w: Math.max(2, o.L * 0.035), col: RD_M, a: 1, taper: 0.05, land: 0, wob: 0.3 });
      pen(
        g,
        st.map((p) => [p[0] + o.L * 0.012, p[1]]),
        { w: Math.max(1, o.L * 0.012), col: RD_D, a: 0.75, taper: 0.1, land: 0, wob: 0.3 },
      );
      for (const sd of [-1, 1]) {
        const th = -Math.PI / 2 + o.nod * 1.1 + sd * 1.55,
          L = o.L * 0.32;
        petalSepal(g, h, th, L);
      }
      LPP.forEach((q, i) => {
        if (q === 'seed') {
          const c = [h[0] + Math.sin(o.nod) * o.L * 0.16, h[1] - Math.cos(o.nod) * o.L * 0.16],
            P = ellipse(c[0], c[1], o.L * 0.17, o.L * 0.07, o.nod, 16);
          spot(g, P, SEED2, { a: 1, op: 'source-over', mis: 0, wob: 0.2, raw: true, tooth: 0.15 });
          const d = [];
          for (let j = 0; j < 7; j++) {
            const a = (j / 7) * TAU;
            d.push([
              [c[0] + Math.cos(a) * o.L * 0.09, c[1] + Math.sin(a) * o.L * 0.035],
              [c[0] + Math.cos(a) * o.L * 0.09 + 0.6, c[1] + Math.sin(a) * o.L * 0.035 + 0.6],
            ]);
          }
          lines(g, d, { w: 2.2, col: [150, 140, 60], a: 0.8, jit: 0.1 });
          pen(g, close(P), { w: 1.1, col: [120, 108, 48], a: 0.8, wob: 0.2, taper: 0 });
          const fr = [];
          for (let j = 0; j < 16; j++) {
            const a = Math.PI * (0.05 + (0.9 * j) / 15);
            fr.push([
              [c[0] + Math.cos(a) * o.L * 0.15, c[1] + Math.sin(a) * o.L * 0.06],
              [c[0] + Math.cos(a) * o.L * 0.2, c[1] + Math.sin(a) * o.L * 0.06 - o.L * 0.05],
            ]);
          }
          lines(g, fr, { w: 1.4, col: [236, 196, 80], a: 0.9, jit: 0.2 });
          return;
        }
        if (i === LOOSE && o.gone) return;
        petalDraw(g, lotusPetalPose(o, i), q[3]);
      });
    }
    function petalSepal(g, h, th, L) {
      const c = Math.cos(th),
        s2 = Math.sin(th),
        P = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8,
          w = L * 0.18 * Math.sin(Math.PI * t);
        P.push([h[0] + c * t * L - s2 * w, h[1] + s2 * t * L + c * w]);
      }
      for (let i = 8; i >= 0; i--) {
        const t = i / 8,
          w = L * 0.18 * Math.sin(Math.PI * t);
        P.push([h[0] + c * t * L + s2 * w, h[1] + s2 * t * L - c * w]);
      }
      spot(g, P, PAD_M, { a: 1, op: 'source-over', mis: 0, wob: 0.2, raw: true, tooth: 0.2 });
      pen(g, close(P), { w: 1, col: PAD_I, a: 0.8, wob: 0.2, taper: 0 });
    }
    const C_TOUCH = 1066,
      C_PUSH = 1070,
      C_LOOSE = 1066,
      C_LAND = 1080;
    function flowerNod(b, f) {
      const rest = -0.07,
        push = -0.24;
      if (f < C_TOUCH) return 0.03 * Math.sin(b * 1.1);
      if (f < C_PUSH)
        return lerp(0.03 * Math.sin(53.3 * 1.1), push, smooth((f - C_TOUCH) / (C_PUSH - C_TOUCH)));
      const t = (f - C_PUSH) / 20;
      let n = rest + (push - rest) * Math.exp(-t * 2.2) * Math.cos(t * 7);
      if (f >= 1162) {
        const rel = (f - 1162) / 20;
        n = rest * Math.exp(-rel * 2.4) * Math.cos(rel * 7) + (n - rest);
      }
      return n;
    }
    function craneC(b, f) {
      const ph = ((b - BAR0) / 3) * TAU;
      let n = 0;
      for (const h of HARP) if (f >= fOn(h)) n++;
      const wet = 0.78 * (1 - n / 16),
        stain = n / 16;
      const up = [1140, 1142, 1144, 1148].map((x) => (f >= x ? 1 : 0)).reduce((a, b2) => a + b2, 0) / 4,
        upE = f >= 1148 ? 1 : up;
      let droop = lerp(0.245, -0.02, smooth(upE)),
        flap = 0,
        lift = 0,
        tilt = 0.02 * Math.sin(ph + 1.2),
        roll = 0.025 * Math.sin(ph),
        bob = 8e-3 * Math.sin(ph * 2);
      if (f >= 1150) {
        const pr = clamp((f - 1150) / 10);
        flap = -0.5 * smooth(pr);
      }
      if (f >= 1160) {
        const pz = (f - 1160) / 10;
        flap = -0.1 + 0.4 * Math.cos(TAU * pz);
        droop = -0.02;
        lift = 0.03 + 0.5 * smooth(clamp((f - 1158) / 22)) + 0.025 * Math.sin(TAU * pz);
        tilt = 0.08 * smooth(clamp((f - 1160) / 14));
        roll = 0;
        bob = 0;
      }
      return { yaw: -0.42, droop, flap, lift, tilt, roll, bob, wet, stain, n, petal: f >= C_LAND };
    }
    function lotusNow(cam2, b, f) {
      const it = C_FLOWER,
        kk = cam2.k(it.y),
        s2 = kk * SC.sc;
      return {
        x: cam2.sx(it.X, it.y),
        y: it.y,
        h: it.h * s2,
        L: it.L * s2,
        nod: flowerNod(b, f),
        gone: f >= C_LOOSE,
      };
    }
    function petalFlight(g, cam2, b, f, fl) {
      if (f < C_LOOSE || f >= C_LAND + 4) return;
      const end = petalOnWing(fl, LSUN);
      if (f >= C_LAND) {
        const r = f < C_LAND + 2 ? 1 : 0.62,
          c = end.C;
        dot(g, c[0], c[1], 2.8, GEL, 1);
        const tk = [];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU + 0.5,
            r0 = 7,
            r1 = (i % 2 ? 13 : 19) * r;
          tk.push([
            [c[0] + Math.cos(a) * r0, c[1] + Math.sin(a) * r0],
            [c[0] + Math.cos(a) * r1, c[1] + Math.sin(a) * r1],
          ]);
        }
        lines(g, tk, { w: 1.6, col: GEL, a: 1, jit: 0.2 });
        return;
      }
      const lo = lotusNow(cam2, C_LOOSE / 20, C_LOOSE);
      lo.nod = flowerNod(C_LOOSE / 20, C_LOOSE - 2);
      const P0 = poseParts(lotusPetalPose(lo, LOOSE)),
        P1 = poseParts(end),
        c0 = lotusPetalPose(lo, LOOSE).C;
      if (Math.sign(P0.b2) !== Math.sign(P1.b2)) P0.b2 = -P0.b2;
      let th1 = P1.th;
      while (th1 < P0.th) th1 += TAU;
      const t = (f - C_LOOSE + 2) / (C_LAND - C_LOOSE + 2),
        e = smooth(t),
        e2 = easeIO(t);
      const C = [
        lerp(c0[0], end.C[0], e) + 6 * Math.sin(t * Math.PI * 2),
        lerp(c0[1], end.C[1], e) - 54 * Math.sin(Math.PI * Math.pow(t, 0.8)),
      ];
      const fl2 = 0.58 + 0.42 * Math.abs(Math.cos(Math.PI * t));
      petalDraw(
        g,
        poseFrom(
          C,
          lerp(P0.th, th1, e2),
          lerp(P0.la, P1.la, e),
          lerp(P0.b1, P1.b1, e),
          lerp(P0.b2, P1.b2, e) * fl2,
        ),
        lerp(0.9, end.k, e),
      );
    }
    function shotC(g, S) {
      const b = S.b2,
        f = F2(S),
        boil = BOIL % 3;
      const camX = -0.12 - 0.06 * smooth(clamp((b - 53) / 6)),
        cam2 = sideCam(SC, camX);
      const sc = Math.min(SCALE, 2),
        q = (v) => Math.round(v * sc) / sc;
      const Lp = getP('rv-monet' + boil);
      touch(C_PL);
      dropP(B_PL);
      const dx = q(-(camX + 0.12) * SC.sc * 0.45);
      g.save();
      g.translate(dx, 0);
      stripCopy(
        g,
        Lp,
        [-200, 0, W + 200, H],
        (y) =>
          (0.6 + (1.4 * y) / H) * (Math.sin(y * 0.06 + b * 1.4) + 0.6 * Math.sin(y * 0.021 - b * 0.8)),
        (y) => 6,
      );
      g.restore();
      {
        const R = rng(7701),
          pl = [],
          dk = [];
        for (let i = 0; i < 70; i++) {
          const y = R() * H,
            kk = cam2.k(y),
            L = (16 + R() * 40) * kk,
            X0 = (R() - 0.5) * 8,
            x = cam2.sx(X0, y) + 5 * Math.sin(b * 1.2 + i);
          const xx = ((((x + 100) % (W + 200)) + W + 200) % (W + 200)) - 100;
          (R() < 0.6 ? pl : dk).push([
            [xx, y],
            [xx + L * 0.5, y + (R() - 0.5) * 0.6],
            [xx + L, y],
          ]);
        }
        lines(g, pl, { w: 1.4, col: WATL, a: 0.55, jit: 0.5 });
        lines(g, dk, { w: 1.3, col: WATR, a: 0.4, jit: 0.5 });
      }
      const cs = craneC(b, f),
        cxs = cam2.sx(C_X(b), SC.YC),
        cy = SC.YC + cs.bob * SC.sc;
      const fl = floater({
        x: cxs,
        y: cy,
        s: SC.sc,
        pitch: SC.phi,
        yaw: cs.yaw,
        droop: cs.droop,
        flap: cs.flap,
        lift: cs.lift,
        roll: cs.roll,
        tilt: cs.tilt,
      });
      const look = {
        light: LSUN,
        shade: SHADE_C,
        paper: PAPER_SUN,
        wet: cs.wet,
        stain: cs.stain,
        petal: cs.petal ? PETAL : null,
        lw: 1,
        glints: true,
      };
      for (const it of C_ITEMS) {
        if (it.kind !== 'flower' && it.kind !== 'up') continue;
        const kk = cam2.k(it.y),
          x = cam2.sx(it.X, it.y);
        standRefl(
          g,
          x,
          it.y,
          it.h * kk * SC.sc,
          it.r * kk * SC.sc,
          it.kind === 'flower' ? LOTUS : PAD_M,
          WAT,
          it.seed * 13,
        );
      }
      const lo = lotusNow(cam2, b, f);
      standRefl(g, lo.x, lo.y, lo.h, lo.L * 0.55, LOTUS, WAT, C_FLOWER.seed * 13);
      fl.reflect(g, {
        light: LSUN,
        lit: mixc([200, 206, 190], WAT, 0.25 + 0.25 * cs.wet),
        dark: [124, 150, 152],
        edge: WATR,
        water: WAT,
        t: b,
        amp: 4,
      });
      const RG = [];
      for (const bb of [53, 56])
        RG.push({
          X: C_X(bb),
          y: SC.YC,
          f0: fOn(bb),
          v: 0.16,
          life: 2.2,
          seed: Math.round(bb * 10),
          r0: 0.5,
        });
      const tipW = craneModelPt(cs, [0, -0.5, 1.1]);
      for (const pb of [54.265, 55.083, 56.427]) {
        const fb = fOn(pb);
        RG.push({
          X: C_X(pb) + tipW[0],
          y: SC.YC + tipW[2] * SC.sc * Math.sin(SC.phi),
          f0: fb,
          v: 0.22,
          life: 1.2,
          seed: Math.round(pb * 100),
          small: true,
          drip: true,
        });
      }
      RG.push(
        { X: C_X(58), y: SC.YC, f0: 1160, v: 0.3, life: 2.2, seed: 580, r0: 0.4 },
        { X: C_X(58), y: SC.YC, f0: 1166, v: 0.24, life: 1.8, seed: 581, r0: 0.35 },
      );
      const DP = [
        [-0.55, -0.05, 1],
        [0.2, -0.1, -0.4],
        [-0.1, -0.1, 0.7],
        [0.35, -0.05, 1.05],
        [-0.3, -0.1, -0.6],
        [0.05, -0.12, 0.2],
      ];
      DROPS.forEach((db, i) => {
        const fb = Math.round(b2f(db)),
          [ox, oy, oz] = DP[i];
        RG.push({
          X: C_X(58) + ox * 0.8,
          y: SC.YC + oz * SC.sc * cam2.rho(SC.YC) * 0.55,
          f0: fb,
          v: 0.24,
          life: 1.4,
          seed: 600 + i,
          small: true,
          splash: true,
        });
      });
      for (const r of RG) {
        const age = (f - r.f0) / 20;
        if (age < 0 || age > r.life) continue;
        const kk = cam2.k(r.y),
          rr2 = ((r.r0 || 0) + 0.05 + r.v * age) * kk * SC.sc * (r.small ? 0.45 : 1),
          x = cam2.sx(r.X, r.y);
        ring(g, x, r.y, rr2, rr2 * cam2.rho(r.y), age, {
          life: r.life,
          seed: r.seed,
          light: WATL,
          dark: WATR,
          a: r.small ? 0.65 : 0.75,
        });
        if (r.splash && age < 0.16) {
          const tk = [],
            k = age < 0.08 ? 1 : 0.65;
          for (let i = 0; i < 5; i++) {
            const a = -Math.PI / 2 + (i - 2) * 0.42;
            tk.push([
              [x + Math.cos(a) * 6, r.y + Math.sin(a) * 6],
              [x + Math.cos(a) * (16 * k), r.y + Math.sin(a) * (16 * k)],
            ]);
          }
          lines(g, tk, { w: 1.8, col: GEL, a: 0.95, jit: 0.2 });
          dot(g, x, r.y - 18 * k, 2, GEL, 1);
        }
      }
      DROPS.forEach((db, i) => {
        const fb = Math.round(b2f(db)),
          dt = (fb - f) / 20;
        if (dt <= 0 || dt > 0.32) return;
        const [ox, oy, oz] = DP[i];
        const at = craneModelPt(cs, [ox, YW + 0.02, oz]);
        const P0 = fl.pr(at),
          gx = cam2.sx(C_X(58) + ox * 0.8, SC.YC + oz * SC.sc * cam2.rho(SC.YC) * 0.55),
          gy = SC.YC + oz * SC.sc * cam2.rho(SC.YC) * 0.55;
        const u = 1 - dt / 0.32,
          px = lerp(P0[0], gx, u),
          py = lerp(P0[1], gy, u * u),
          L = 10 + u * 14;
        pen(
          g,
          [
            [px, py - L - 10],
            [px, py - L],
          ],
          { w: 1.4, col: [200, 226, 226], a: 0.75, wob: 0, taper: 0.7, land: 0 },
        );
        const P = [];
        for (let i2 = 0; i2 <= 12; i2++) {
          const a = (i2 / 12) * TAU,
            r = 4.2,
            k = Math.sin(a) < 0 ? 1 + (L / 8) * Math.pow(-Math.sin(a), 2) : 1;
          P.push([px + Math.cos(a) * r, py + Math.sin(a) * r * k * (Math.sin(a) < 0 ? 1.6 : 1)]);
        }
        spot(g, P, [214, 236, 236], { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0 });
        pen(g, close(P), { w: 1.1, col: WATR, a: 0.85, wob: 0, taper: 0, land: 0 });
        dot(g, px - 1.3, py - 1.5, 1.5, GEL, 1);
      });
      for (const pb of [54.265, 55.083, 56.427]) {
        const fb = fOn(pb),
          dt = (fb - f) / 20;
        if (dt <= 0 || dt > 0.2) continue;
        const P0 = fl.pr(craneModelPt(cs, [0, -0.5, 1.1]));
        const u = 1 - dt / 0.2;
        dot(g, P0[0], P0[1] + u * u * 26, 2.2, GEL, 1);
      }
      const items = C_ITEMS.map((it) => ({
        y: it.y,
        draw: () => {
          const kk = cam2.k(it.y),
            x = cam2.sx(it.X, it.y),
            s = kk * SC.sc;
          if (it.kind === 'pad') {
            const rx = it.r * s;
            lotusPad(g, x, it.y, rx, rx * cam2.rho(it.y), {
              seed: it.seed,
              tone: it.tone,
              curl: it.curl,
              bead: true,
            });
          } else if (it.kind === 'up')
            lotusLeafUp(g, { x, y: it.y, h: it.h * s, r: it.r * s, lean: it.lean, seed: it.seed });
          else
            lotusFlower(g, {
              x,
              y: it.y,
              h: it.h * s,
              r: it.r * s,
              open: it.open,
              nod: 0.04 * Math.sin(b * 1.1 + it.seed),
            });
        },
      }));
      items.push({ y: C_FLOWER.y, draw: () => lotusPP(g, lotusNow(cam2, b, f)) });
      items.push({ y: C_FLOWER.y + 0.5, draw: () => petalFlight(g, cam2, b, f, fl) });
      items.push({
        y: SC.YC + 0.5,
        draw: () => {
          fl.paper(g, look);
          if (cs.lift < 0.05) fl.foot(g, { water: mixc(WAT, PAPER_SUN, 0.3), dark: WATR, glint: GEL });
          for (let k = 0; k < 4; k++)
            for (let j = 0; j < 4; j++) {
              if (!k && !j) continue;
              const fh = fOn(HARP[k * 4 + j]),
                age = f - fh;
              if (age < 0 || age >= 4) continue;
              const path = C_GLINT[k],
                X = path[j],
                P = fl.pr(craneModelPt(cs, X)),
                r = age < 2 ? 1 : 0.6;
              dot(g, P[0], P[1], 2.2, GEL, 1);
              const tk = [];
              for (let i = 0; i < 4; i++) {
                const a = (i / 4) * TAU + 0.4 + k;
                tk.push([
                  [P[0] + Math.cos(a) * 4, P[1] + Math.sin(a) * 4],
                  [
                    P[0] + Math.cos(a) * (i % 2 ? 8 : 11) * r,
                    P[1] + Math.sin(a) * (i % 2 ? 8 : 11) * r,
                  ],
                ]);
              }
              lines(g, tk, { w: 1.3, col: GEL, a: 1, jit: 0.2 });
            }
        },
      });
      items.sort((a, b2) => a.y - b2.y);
      for (const it of items) it.draw();
    }
    const EV = {
      top: [116, 94, 136],
      violet: [150, 108, 146],
      rose: [204, 130, 134],
      peach: [240, 172, 128],
      gold: [250, 212, 150],
      hor: [254, 234, 194],
      sun: [255, 248, 230],
    };
    const DH = 220;
    const D_HZ = 600;
    const D_RIV = [
      [1120, 640],
      [930, 660],
      [760, 690],
      [640, 740],
      [560, 800],
      [600, 870],
      [720, 930],
      [760, 1e3],
      [660, 1080],
      [520, 1140],
    ];
    const EVE_PRE = () => {
      const x0 = -20,
        x1 = W + 20,
        y0 = -DH,
        hz = D_HZ;
      return {
        x0,
        x1,
        y0,
        hz,
        sx: 860,
        sy: hz - 96,
        sr: 30,
        rv: spline(D_RIV, false, 10),
        wid: (y) => 3 + (y - hz) * 0.15,
      };
    };
    function eveHill(c, x0, x1, base, amp, fr, seed, col, ink, bot) {
      const P = [
        [x1, bot],
        [x0, bot],
      ];
      for (let x = x0; x <= x1; x += 12)
        P.push([x, base - amp * Math.pow(noise(x * fr, seed, 821), 1.5)]);
      spot(c, P, col, { a: 1, op: 'source-over', mis: 1, wob: 1, step: 12, tooth: 0.12 });
      if (ink) pen(c, P.slice(2), { w: 1.2, col: ink, a: 0.5, wob: 0.5, taper: 0.05, step: 6 });
      return P;
    }
    function eveTree(c, x, y, r, o = {}) {
      const R = rng(o.seed || 1),
        col = o.col || [70, 64, 88],
        P = [];
      if (o.willow) {
        for (let i = 0; i <= 16; i++) {
          const a = Math.PI + (i / 16) * Math.PI;
          P.push([x + Math.cos(a) * r * 1.15, y - r * 1.1 + Math.sin(a) * r * 0.8]);
        }
        for (let i = 0; i <= 14; i++) {
          const t = 1 - i / 14,
            xx = x + (t - 0.5) * 2.3 * r,
            yy = y - r * 0.15 - h01(i, o.seed || 1, 3) * r * 0.45 * (0.4 + 0.6 * Math.sin(t * Math.PI));
          P.push([xx, yy]);
        }
      } else
        for (let i = 0; i < 26; i++) {
          const a = (i / 26) * TAU,
            m = 1 + 0.12 * Math.sin(a * 5 + (o.seed || 1)) + 0.06 * Math.sin(a * 11);
          P.push([x + Math.cos(a) * r * m, y - r * 1.25 + Math.sin(a) * r * 0.95 * m]);
        }
      pen(
        c,
        [
          [x, y],
          [x + (R() - 0.5) * 2, y - r * 0.6],
        ],
        {
          w: Math.max(1.6, r * 0.12),
          col: mixc(col, [30, 24, 34], 0.3),
          a: 1,
          taper: 0.2,
          land: 0,
          wob: 0.3,
        },
      );
      spot(c, P, col, {
        a: 1,
        op: 'source-over',
        mis: 0.4,
        wob: 0.6,
        step: Math.max(4, r * 0.18),
        tooth: 0.12,
      });
      if (o.willow) {
        const st = [];
        for (let j = 0; j < Math.round(r * 0.5); j++) {
          const xx = x + (h01(j, o.seed || 1, 4) - 0.5) * 2 * r,
            y0 = y - r * 1.1 + h01(j, o.seed || 1, 5) * r * 0.5,
            L = r * (0.5 + 0.6 * h01(j, o.seed || 1, 6));
          st.push([
            [xx, y0],
            [xx + 1, y0 + L],
          ]);
        }
        lines(c, st, {
          w: Math.max(1, r * 0.05),
          col: mixc(col, [30, 24, 34], 0.25),
          a: 0.85,
          jit: 0.3,
        });
      }
      const rim = P.filter((p) => p[0] > x + r * 0.25 && p[1] < y - r * 0.4);
      if (rim.length > 2)
        pen(c, rim, {
          w: Math.max(1.2, r * 0.07),
          col: o.rim || EV.gold,
          a: 0.85,
          wob: 0.3,
          taper: 0.25,
        });
    }
    const EVE_STEPS = [
      (c) => {
        const { x0, x1, y0, hz } = EVE_PRE();
        spot(
          c,
          [
            [x0, y0 - 20],
            [x1, y0 - 20],
            [x1, hz + 60],
            [x0, hz + 60],
          ],
          EV.top,
          { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.08 },
        );
        const bands = [
          [y0 + 110, EV.violet, 20, 41],
          [y0 + 250, mixc(EV.violet, EV.rose, 0.55), 18, 42],
          [hz - 330, EV.rose, 16, 43],
          [hz - 210, mixc(EV.rose, EV.peach, 0.6), 14, 44],
          [hz - 120, EV.peach, 12, 45],
          [hz - 58, EV.gold, 9, 46],
          [hz - 22, EV.hor, 6, 47],
        ];
        for (const [y, col, amp, sd] of bands)
          spot(c, bandBelow(x0, x1, y, amp, sd, hz + 60, 5e-3), col, {
            a: 1,
            op: 'source-over',
            mis: 2,
            wob: 3,
            step: 24,
            tooth: 0.08,
          });
        const R = rng(7801),
          fe = [];
        for (let i = 0; i < 300; i++) {
          const k = i % bands.length,
            [yb, col, amp, sd] = bands[k],
            x = x0 + R() * (x1 - x0),
            y = yb + amp * (noise(x * 5e-3, sd, 811) - 0.5) * 2,
            L = 4 + R() * R() * 12,
            an = 0.35 + R() * 0.3;
          fe.push({
            k,
            s: [
              [x, y + 1],
              [x + Math.cos(an) * L, y + 1 - Math.sin(an) * L * 0.5],
            ],
          });
        }
        for (let k = 0; k < bands.length; k++)
          lines(
            c,
            fe.filter((q) => q.k === k).map((q) => q.s),
            { w: 1.4, col: bands[k][1], a: 0.6, jit: 0.5 },
          );
      },
      (c) => {
        const { x0, x1, y0, hz, sx, sy, sr } = EVE_PRE();
        const R = rng(7811),
          st = [];
        for (let i = 0; i < 160; i++) {
          const a = R() * TAU,
            d = sr * 1.3 + Math.pow(R(), 1.5) * sr * 2.6;
          st.push([
            [sx + Math.cos(a) * d, sy + Math.sin(a) * d * 0.8],
            [sx + Math.cos(a) * (d + 3 + R() * 8), sy + Math.sin(a) * (d + 3 + R() * 8) * 0.8],
          ]);
        }
        lines(c, st, { w: 1.5, col: EV.hor, a: 0.55, jit: 0.4 });
        spot(c, ellipse(sx, sy, sr, sr, 0, 40), EV.sun, {
          a: 1,
          op: 'source-over',
          mis: 0,
          wob: 0.4,
          raw: true,
          tooth: 0.02,
        });
        const tk = [];
        for (let i = 0; i < 18; i++) {
          const a = (i / 18) * TAU + 0.1,
            r0 = sr * 1.2,
            r1 = sr * (i % 2 ? 1.45 : 1.8);
          tk.push([
            [sx + Math.cos(a) * r0, sy + Math.sin(a) * r0],
            [sx + Math.cos(a) * r1, sy + Math.sin(a) * r1],
          ]);
        }
        lines(c, tk, { w: 1.6, col: EV.sun, a: 0.95, jit: 0.3 });
        for (const [cx, cy, w, h] of [
          [300, hz - 170, 420, 14],
          [860, hz - 150, 330, 10],
          [640, hz - 260, 300, 12],
          [120, hz - 80, 240, 8],
          [1e3, hz - 240, 200, 9],
          [420, y0 + 250, 520, 16],
          [880, y0 + 170, 380, 12],
          [180, y0 + 60, 300, 10],
        ]) {
          const P = [];
          for (let i = 0; i <= 24; i++) {
            const t = i / 24,
              yy =
                cy - h * Math.pow(Math.sin(Math.PI * t), 0.7) * (0.75 + 0.25 * Math.sin(t * 11 + cx));
            P.push([cx - w / 2 + w * t, yy]);
          }
          const hi = cy < hz - 300;
          spot(
            c,
            P.concat([
              [cx + w / 2 + 30, cy + 2],
              [cx - w / 2 - 30, cy + 2],
            ]),
            hi ? mixc(EV.violet, EV.top, 0.3) : mixc(EV.violet, EV.rose, 0.4),
            { a: 1, op: 'source-over', mis: 1, wob: 1.2, step: 12, tooth: 0.12 },
          );
          spot(
            c,
            [
              [cx - w / 2 - 24, cy - 2],
              [cx + w / 2 + 24, cy - 2],
              [cx + w / 2 + 30, cy + 3],
              [cx - w / 2 - 30, cy + 3],
            ],
            hi ? EV.rose : EV.gold,
            { a: 1, op: 'source-over', mis: 0.4, wob: 0.8, step: 12, tooth: 0.12 },
          );
          pen(
            c,
            [
              [cx - w / 2 - 28, cy + 2],
              [cx + w / 2 + 28, cy + 2],
            ],
            { w: 1.2, col: hi ? [110, 80, 110] : [160, 100, 96], a: 0.55, wob: 0.5, taper: 0.3 },
          );
        }
      },
      (c) => {
        const { x0, x1, hz } = EVE_PRE();
        eveHill(
          c,
          x0,
          x1,
          hz + 4,
          80,
          35e-4,
          1,
          mixc([206, 166, 170], EV.peach, 0.35),
          [176, 126, 134],
          hz + 80,
        );
        eveHill(c, x0, x1, hz + 18, 54, 6e-3, 2, [176, 142, 158], [134, 100, 122], hz + 90);
        const R = rng(7821),
          roofs = [];
        for (let i = 0; i < 13; i++) {
          const x = 30 + i * 21 + R() * 10,
            w = 15 + R() * 12,
            h = 9 + R() * 9,
            y = hz + 16 - R() * 8 - Math.max(0, 90 - Math.abs(x - 150)) * 0.12;
          roofs.push({ x, w, h, y });
        }
        for (const r of roofs) {
          spot(
            c,
            [
              [r.x, r.y],
              [r.x + r.w, r.y],
              [r.x + r.w, r.y - r.h],
              [r.x, r.y - r.h],
            ],
            [154, 122, 142],
            { a: 1, op: 'source-over', mis: 0, wob: 0.2, raw: true, tooth: 0.1 },
          );
          spot(
            c,
            [
              [r.x - 4, r.y - r.h],
              [r.x + r.w + 4, r.y - r.h],
              [r.x + r.w * 0.5, r.y - r.h - 8],
            ],
            [112, 86, 110],
            { a: 1, op: 'source-over', mis: 0, wob: 0.2, raw: true, tooth: 0.1 },
          );
        }
        const px = 176,
          py = hz + 2;
        for (let k = 0; k < 4; k++) {
          const w = 24 - k * 5,
            y = py - k * 13;
          spot(
            c,
            [
              [px - w / 2, y],
              [px + w / 2, y],
              [px + w / 2 - 3, y - 8],
              [px - w / 2 + 3, y - 8],
            ],
            [132, 104, 128],
            { a: 1, op: 'source-over', mis: 0, wob: 0.2, raw: true, tooth: 0.1 },
          );
          pen(
            c,
            [
              [px - w / 2 - 5, y - 7],
              [px, y - 12],
              [px + w / 2 + 5, y - 7],
            ],
            { w: 1.2, col: [92, 70, 92], a: 0.8, wob: 0.2, taper: 0.2 },
          );
        }
        pen(
          c,
          [
            [px, py - 52],
            [px, py - 62],
          ],
          { w: 1.2, col: [92, 70, 92], a: 0.8, wob: 0.1, taper: 0.3 },
        );
        for (const r of roofs) if (R() < 0.55) dot(c, r.x + r.w * 0.5, r.y - r.h * 0.4, 1.9, LAMP, 1);
        pen(
          c,
          spline(
            [
              [250, hz - 4],
              [256, hz - 30],
              [246, hz - 56],
              [258, hz - 84],
            ],
            false,
            6,
          ),
          { w: 1.1, col: [200, 170, 180], a: 0.6, wob: 0.3, taper: 0.4 },
        );
      },
      (c) => {
        const { x0, x1, hz } = EVE_PRE();
        eveHill(c, x0, x1, hz + 40, 22, 8e-3, 3, [146, 118, 138], null, H + 20);
        spot(c, bandBelow(x0, x1, hz + 58, 6, 50, hz + 92, 6e-3), [214, 172, 176], {
          a: 0.75,
          op: 'source-over',
          mis: 1,
          wob: 2,
          step: 20,
          tooth: 0.15,
        });
        eveHill(c, x0, x1, hz + 110, 26, 6e-3, 4, [126, 104, 128], null, H + 20);
        eveHill(c, x0, x1, hz + 200, 30, 5e-3, 5, [106, 90, 116], null, H + 20);
        eveHill(c, x0, x1, hz + 320, 34, 4e-3, 6, [90, 78, 104], null, H + 20);
        for (const [y, r0, col, seed] of [
          [hz + 56, 6, [122, 98, 124], 1],
          [hz + 112, 9, [100, 84, 110], 2],
          [hz + 200, 13, [82, 72, 98], 3],
        ]) {
          const R = rng(7871 + seed);
          let x = x0;
          while (x < x1) {
            const run = 100 + R() * 240,
              end = Math.min(x1, x + run),
              cr = [],
              rim = [];
            for (let xx = x; xx <= end; xx += r0 * 1.25) {
              const r = r0 * (0.75 + 0.5 * R()),
                cy = y - r * 0.8;
              cr.push(ellipse(xx, cy, r * 1.15, r, 0, 14));
              rim.push(
                ellipse(xx, cy, r * 1.15, r, 0, 14)
                  .slice(10, 13)
                  .map((p) => [p[0], p[1]]),
              );
            }
            c.beginPath();
            for (const E of cr) pathOf(c, E);
            c.rect(x, y - r0 * 0.5, end - x, r0 * 0.6);
            c.fillStyle = rgb(col);
            c.fill();
            lines(c, rim, { w: 1.2, col: EV.gold, a: 0.55, jit: 0.3 });
            x = end + 40 + R() * 160;
          }
        }
      },
      (c) => {
        const { hz, sx, rv, wid } = EVE_PRE();
        const Lf = [],
          Rt = [];
        for (let i = 0; i < rv.length; i++) {
          const n = normalAt(rv, i),
            w = wid(rv[i][1]);
          Lf.push([rv[i][0] + n[0] * w, rv[i][1] + n[1] * w]);
          Rt.push([rv[i][0] - n[0] * w, rv[i][1] - n[1] * w]);
        }
        const P = Lf.concat(Rt.slice().reverse());
        spot(c, P, mixc(EV.rose, EV.peach, 0.6), {
          a: 1,
          op: 'source-over',
          mis: 0.5,
          wob: 0.8,
          step: 8,
          tooth: 0.06,
        });
        c.save();
        c.beginPath();
        pathOf(c, P);
        c.clip();
        for (let i = 0; i < rv.length; i += 2) {
          const q = rv[i],
            t = i / rv.length;
          if (Math.abs(q[0] - sx) < 160 + t * 140) {
            const w = wid(q[1]);
            spot(c, ellipse(q[0], q[1], w * 1.6, w * 0.7, 0, 12), EV.gold, {
              a: 0.9,
              op: 'source-over',
              mis: 0,
              wob: 0.4,
              raw: true,
              tooth: 0.1,
            });
          }
        }
        const R = rng(7831),
          gl = [],
          dk = [];
        for (let i = 0; i < 460; i++) {
          const t = R(),
            q = along(rv, t),
            w = wid(q.y),
            off = (R() - 0.5) * 2 * w,
            x = q.x + Math.sin(q.a) * off,
            y = q.y - Math.cos(q.a) * off,
            L = 2 + w * 0.45 * R();
          if (Math.abs(x - sx) < 150 + t * 120 && R() < 0.75)
            gl.push([
              [x - L, y],
              [x + L, y],
            ]);
          else if (R() < 0.5)
            dk.push([
              [x - L, y],
              [x + L, y],
            ]);
          else
            gl.push([
              [x - L * 0.5, y],
              [x + L * 0.5, y],
            ]);
        }
        lines(c, dk, { w: 1.3, col: [150, 100, 110], a: 0.5, jit: 0.4 });
        lines(c, gl, { w: 1.5, col: EV.hor, a: 0.8, jit: 0.4 });
        lines(c, [Lf.map((p) => [p[0], p[1] + 3]), Rt.map((p) => [p[0], p[1] + 3])], {
          w: 5,
          col: [92, 74, 96],
          a: 0.55,
          jit: 0.6,
        });
        c.restore();
        pen(c, Lf, { w: 1.5, col: [60, 50, 70], a: 0.8, wob: 0.5, taper: 0.05, step: 5 });
        pen(c, Rt, { w: 1.5, col: [60, 50, 70], a: 0.8, wob: 0.5, taper: 0.05, step: 5 });
      },
      (c) => {
        const { x0, x1, hz, rv, wid } = EVE_PRE();
        {
          const q = along(rv, 0.34),
            bx = q.x,
            by = q.y + 2,
            r = wid(q.y) * 1.05;
          const P = [];
          for (let i = 0; i <= 24; i++) {
            const a = Math.PI + (i / 24) * Math.PI;
            P.push([bx + Math.cos(a) * r, by + Math.sin(a) * r]);
          }
          const face = [
            [bx - r - 36, by + 4],
            [bx - r - 30, by - r * 0.7],
            [bx - r * 0.5, by - r - 9],
            [bx + r * 0.5, by - r - 9],
            [bx + r + 30, by - r * 0.7],
            [bx + r + 36, by + 4],
          ].concat([[bx + r, by]], P.slice().reverse().slice(1, -1), [[bx - r, by]]);
          spot(c, face, [124, 104, 120], {
            a: 1,
            op: 'source-over',
            mis: 0,
            wob: 0.3,
            raw: true,
            tooth: 0.1,
          });
          pen(
            c,
            [
              [bx - r - 30, by - r * 0.7],
              [bx - r * 0.5, by - r - 9],
              [bx + r * 0.5, by - r - 9],
              [bx + r + 30, by - r * 0.7],
            ],
            { w: 1.6, col: EV.gold, a: 0.8, wob: 0.3, taper: 0.1 },
          );
          pen(c, face, { w: 1.1, col: [70, 56, 76], a: 0.8, wob: 0.3, taper: 0 });
          const Q = P.map((p) => [p[0], 2 * by - p[1]]);
          lines(c, [Q.filter((_, i) => i % 4 !== 2)], { w: 2, col: [130, 96, 110], a: 0.7, jit: 0.6 });
        }
        const G = [
          [0.04, 1, 0.55],
          [0.1, -1, 0.6],
          [0.17, 1, 0.7],
          [0.24, -1, 0.75],
          [0.31, 1, 0.85],
          [0.45, -1, 1],
          [0.52, 1, 1.05],
          [0.62, -1, 1.2],
          [0.7, 1, 1.3],
          [0.82, -1, 1.55],
          [0.9, 1, 1.7],
        ];
        for (const [t, side, sz] of G) {
          const q = along(rv, t),
            w = wid(q.y);
          for (let k = 0; k < 3; k++) {
            const kk = h01(k, Math.round(t * 100), 9),
              x = q.x + Math.sin(q.a) * side * (w + (10 + 24 * kk) * sz) + (k - 1) * 14 * sz,
              y = q.y - Math.cos(q.a) * side * (w + 4 * sz) + k * 3 * sz,
              r = (16 + 10 * kk) * sz;
            eveTree(c, x, y, r, {
              seed: Math.round(t * 1e3) + k,
              willow: k !== 1,
              col: mixc([70, 64, 88], [104, 88, 112], clamp(1 - sz) * 0.8),
            });
          }
        }
      },
      (c) => {
        const { x0, x1 } = EVE_PRE();
        const P = [
          [x0, H + 20],
          [x0, H - 110],
        ];
        for (let x = x0; x <= x1; x += 30)
          P.push([x, H - 80 - 40 * noise(x * 6e-3, 61, 7) - (x < 300 ? 60 * (1 - x / 300) : 0)]);
        P.push([x1, H + 20]);
        spot(c, P, [62, 56, 74], { a: 1, op: 'source-over', mis: 1, wob: 1.5, step: 14, tooth: 0.12 });
        hatch(c, P, { sp: 3.6, ang: -1.15, w: 1, col: [36, 32, 46], a: 0.5, st: 5, noclip: true });
        const R = rng(7851),
          rd = [];
        for (let i = 0; i < 90; i++) {
          const x = x0 + R() * (x1 - x0),
            base = H - 60 - 30 * noise(x * 6e-3, 61, 7),
            h = 40 + R() * 150,
            lean = (R() - 0.5) * 0.3;
          rd.push([
            [x, base],
            [x + lean * h * 0.3, base - h * 0.5],
            [x + lean * h, base - h],
          ]);
        }
        lines(c, rd, { w: 2, col: [44, 40, 54], a: 0.9, jit: 0.5 });
        for (let i = 0; i < 14; i++) {
          const x = x0 + R() * (x1 - x0),
            base = H - 80 - 30 * noise(x * 6e-3, 61, 7),
            h = 100 + R() * 80;
          spot(c, ellipse(x + (R() - 0.5) * 20, base - h * 0.8, 3.2, 10, 0.1, 8), [70, 52, 48], {
            a: 1,
            op: 'source-over',
            mis: 0,
            wob: 0.2,
            raw: true,
            tooth: 0.1,
          });
        }
      },
    ];
    const D_PATH = path2([
      [59, 470, 830],
      [59.5, 440, 722],
      [60, 410, 624],
      [60.5, 382, 544],
      [61, 356, 476],
      [61.5, 334, 418],
      [62, 314, 368],
    ]);
    const D_S = mono([59, 60, 61, 62], [262, 228, 200, 180]);
    function shotD(g, S) {
      const b = S.b2,
        f = F2(S),
        boil = BOIL % 3,
        sc = Math.min(SCALE, 2),
        q = (v2) => Math.round(v2 * sc) / sc;
      const tip = q(DH * smooth(clamp((b - 59) / 3)) * 0.7);
      const L = getP('rv-eve' + boil);
      touch(D_PL);
      dropP(C_PL);
      g.save();
      g.translate(0, tip);
      drawLayer(g, L);
      g.restore();
      {
        const age = (f - 1160) / 20,
          q2 = along(EVE_PRE().rv, 0.66);
        if (age < 3) {
          const r = (0.4 + 0.3 * age) * 90;
          ring(g, q2.x, q2.y + tip, r, r * 0.22, age, {
            life: 3,
            seed: 5,
            light: EV.hor,
            dark: [150, 104, 110],
            a: 0.75,
          });
        }
      }
      const px = D_PATH.x(b),
        py = D_PATH.y(b) + tip,
        s = D_S(b);
      let flap = 0;
      if (f < 1204) {
        const pz = (f - 1180) / 10;
        flap = 0.02 + 0.3 * Math.cos(TAU * pz);
      } else flap = -0.06 + 0.05 * Math.sin((b - 60.2) * 3);
      const bank = 0.32 * smooth(clamp((f - 1210) / 10)) * (1 - 0.6 * smooth(clamp((f - 1226) / 14)));
      const F = placeFaces(craneFaces({ spread: 1, flap, droop: 0 }), {
        yaw: -0.9 - 0.2 * smooth(clamp((f - 1210) / 24)),
        pitch: 0.12,
        roll: bank,
        c: [0, -0.4, CR.zm],
      });
      const v = { x: px, y: py, s, pitch: lerp(0.14, 0.04, smooth(clamp((b - 59) / 3))), c: [0, 0, 0] };
      drawPaper(g, F, v, {
        light: [0.8, 0.22, -0.56],
        shade: [150, 118, 140],
        paper: [255, 240, 222],
        back: [250, 234, 216],
        glow: 0.85,
        stain: 1,
        petal: PETAL,
        lw: 1,
      });
      if (f >= 1220 && f < 1230) {
        const tipW = F.find((fc) => fc.grp === 'wingB');
        if (tipW) {
          const pr = paperProject(v),
            c0 = pr(FD.ap(tipW.T, tipW.P[0][0], tipW.P[0][1]));
          dot(g, c0[0], c0[1], 2.6, GEL, 1);
          const tk = [];
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * TAU + 0.2,
              r0 = 5,
              r1 = (i % 2 ? 10 : 15) * (f < 1224 ? 1 : 0.7);
            tk.push([
              [c0[0] + Math.cos(a) * r0, c0[1] + Math.sin(a) * r0],
              [c0[0] + Math.cos(a) * r1, c0[1] + Math.sin(a) * r1],
            ]);
          }
          lines(g, tk, { w: 1.5, col: GEL, a: 1, jit: 0.2 });
        }
      }
    }
    const A_PL = [0, 1, 2].flatMap((j) =>
        ['R', 'S'].flatMap((L) => ['rv-water' + L + j, 'rv-bank' + L + j, 'rv-bankr' + L + j]),
      ),
      B_PL = [0, 1, 2].flatMap((j) => ['rv-bridge' + j, 'rv-bridgeR' + j]),
      C_PL = [0, 1, 2].map((j) => 'rv-monet' + j),
      D_PL = [0, 1, 2].map((j) => 'rv-eve' + j);
    for (const j of [0, 1, 2]) {
      for (const rain of [true, false]) {
        const L = rain ? 'R' : 'S';
        defP('rv-water' + L + j, { boil: j }, [(c) => waterPlate(c, rain)]);
        defP(
          'rv-bank' + L + j,
          { w: BK.x1 - BK.x0, h: BK.yb + 24, ox: BK.x0, oy: 0, boil: j },
          BANK_STEPS(rain),
        );
        defP('rv-bankr' + L + j, { w: BK.x1 - BK.x0, h: BR_H + 30, ox: BK.x0, oy: BK.yb, boil: j }, [
          (c) => bankRefl(c, rain, j),
        ]);
      }
      defP('rv-bridge' + j, { boil: j }, BRIDGE_STEPS);
      defP('rv-bridgeR' + j, { w: W, h: H - BG.yN, ox: 0, oy: BG.yN, boil: j }, [
        (c) => bridgeRefl(c, j),
      ]);
      defP('rv-monet' + j, { w: W + 400, h: H, ox: -200, oy: 0, boil: j }, MONET_STEPS);
      defP('rv-eve' + j, { w: W, h: H + DH, ox: 0, oy: -DH, boil: j }, EVE_STEPS);
    }
    return {
      floater,
      craneOn,
      craneModelPt,
      HEADTOP,
      YW,
      ring,
      dragonfly,
      carp,
      lotusFlower,
      lotusPP,
      lotusPad,
      lotusLeafUp,
      standRefl,
      getP,
      stripCopy,
      waterPlate,
      LSUN,
      SHADE_C,
      WAT,
      WATR,
      WATL,
      SC,
      C_ITEMS,
      PAPER_SUN,
      slot: () => BOIL % 3,
      petalDraw,
      petalPose,
    };
  })();
  const sky = (() => {
    const HF = (b) => Math.round(b * 20);
    const F2 = (S) => S.f - (S.f & 1);
    const B2 = (S) => F2(S) / 20;
    const SUNL = FD.unit([-0.4, 0.42, 0.8]);
    function mkCam(E, yaw, pitch, f, roll = 0) {
      const M = viewMat({ yaw, pitch, roll });
      const p = (X) => {
        const d0 = X[0] - E[0],
          d1 = X[1] - E[1],
          d2 = X[2] - E[2];
        const y0 = M[0] * d0 + M[1] * d1 + M[2] * d2,
          y1 = M[3] * d0 + M[4] * d1 + M[5] * d2,
          y2 = M[6] * d0 + M[7] * d1 + M[8] * d2,
          z = Math.max(1e-3, -y2);
        return [CX + (f * y0) / z, CY - (f * y1) / z, z];
      };
      const at = (sx, sy, z) => {
        const Y = [((sx - CX) * z) / f, (-(sy - CY) * z) / f, -z];
        return [
          E[0] + M[0] * Y[0] + M[3] * Y[1] + M[6] * Y[2],
          E[1] + M[1] * Y[0] + M[4] * Y[1] + M[7] * Y[2],
          E[2] + M[2] * Y[0] + M[5] * Y[1] + M[8] * Y[2],
        ];
      };
      return {
        E,
        yaw,
        pitch,
        roll,
        f,
        M,
        p,
        at,
        view(c) {
          const q = p(c);
          return { x: q[0], y: q[1], s: f / q[2], yaw, pitch, roll, c, M };
        },
      };
    }
    function rotYPR(yaw, pitch, bank) {
      const cy = Math.cos(yaw),
        sy = Math.sin(yaw),
        cp = Math.cos(pitch),
        sp = Math.sin(pitch),
        cb = Math.cos(bank),
        sb = Math.sin(bank);
      const Ry = [cy, 0, sy, 0, 1, 0, -sy, 0, cy],
        Rz = [cp, -sp, 0, sp, cp, 0, 0, 0, 1],
        Rx = [1, 0, 0, 0, cb, -sb, 0, sb, cb];
      return FD.mm(Ry, FD.mm(Rz, Rx));
    }
    function hull(P) {
      const p = P.map((q) => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      if (p.length < 3) return p;
      const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
        lo = [],
        up = [];
      for (const q of p) {
        while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
        lo.push(q);
      }
      for (let i = p.length - 1; i >= 0; i--) {
        const q = p[i];
        while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
        up.push(q);
      }
      lo.pop();
      up.pop();
      return lo.concat(up);
    }
    const TC = (() => {
      const body = [];
      for (let i = 0; i <= 8; i++) {
        const u = (i / 8) * Math.PI,
          x = Math.cos(u) * 0.5,
          fat = 1 + (0.16 * x) / 0.5;
        for (let j = 0; j < 12; j++) {
          const v = (j / 12) * TAU;
          body.push([
            x,
            Math.sin(u) * Math.cos(v) * 0.17 * fat + 0.01,
            Math.sin(u) * Math.sin(v) * 0.2 * fat,
          ]);
        }
      }
      body.push(
        [-0.66, 0.02, 0.075],
        [-0.72, 0.015, 0],
        [-0.66, 0.02, -0.075],
        [-0.6, -0.02, 0.08],
        [-0.6, -0.02, -0.08],
      );
      const head = [];
      for (let i = 0; i <= 5; i++) {
        const u = (i / 5) * Math.PI;
        for (let j = 0; j < 8; j++) {
          const v = (j / 8) * TAU;
          head.push([Math.cos(u), Math.sin(u) * Math.cos(v), Math.sin(u) * Math.sin(v)]);
        }
      }
      const W2 = [
        [0, 0.13],
        [0.2, 0.19],
        [0.45, 0.23],
        [0.8, 0.245],
        [1.05, 0.205],
        [1.28, 0.13],
      ];
      const FG = [
        [
          [1.4, 0.085],
          [1.96, 0.035],
        ],
        [
          [1.4, 0.02],
          [2.02, -0.07],
        ],
        [
          [1.39, -0.05],
          [2, -0.19],
        ],
        [
          [1.37, -0.13],
          [1.93, -0.31],
        ],
        [
          [1.34, -0.21],
          [1.83, -0.43],
        ],
        [
          [1.3, -0.3],
          [1.68, -0.53],
        ],
      ];
      const fingers = [];
      FG.forEach(([r, t], i) => {
        const ax = [t[0] - r[0], t[1] - r[1]],
          L = Math.hypot(ax[0], ax[1]),
          u = [ax[0] / L, ax[1] / L],
          n = [-u[1], u[0]],
          hw = 0.058 - 3e-3 * i;
        const at = (k, side, w) => [
          r[0] + ax[0] * k + n[0] * side * w,
          r[1] + ax[1] * k + n[1] * side * w,
        ];
        const F = [
          at(i ? 0.72 : 0, 1, hw),
          at(0.88, 1, hw * 0.9),
          [t[0] + u[0] * hw * 0.35 + n[0] * hw * 0.55, t[1] + u[1] * hw * 0.35 + n[1] * hw * 0.55],
          [t[0] + u[0] * hw * 0.55, t[1] + u[1] * hw * 0.55],
          [t[0] + u[0] * hw * 0.35 - n[0] * hw * 0.55, t[1] + u[1] * hw * 0.35 - n[1] * hw * 0.55],
          at(0.88, -1, hw * 0.9),
          at(0.72, -1, hw),
        ];
        W2.push(...F);
        fingers.push(F);
      });
      W2.push([1.42, -0.6], [1.15, -0.63], [0.8, -0.66], [0.45, -0.68], [0.15, -0.66], [0, -0.48]);
      const K = [
        [0, -0.16],
        [0.4, -0.2],
        [0.82, -0.24],
        [1.04, -0.36],
        [1.15, -0.63],
        [0.8, -0.66],
        [0.45, -0.68],
        [0.15, -0.66],
        [0, -0.48],
      ];
      const SC = [];
      for (let i = 0; i <= 9; i++) {
        const s = 1.15 - i * 0.115;
        SC.push([s, -0.64 - 0.03 * Math.sin(i * 1.7)]);
      }
      const shafts = FG.map(([r, t]) => [
        [lerp(r[0], t[0], 0.15), lerp(r[1], t[1], 0.15)],
        [lerp(r[0], t[0], 0.9), lerp(r[1], t[1], 0.9)],
      ]);
      const cov = [
        [0.1, -0.1],
        [0.4, -0.12],
        [0.8, -0.15],
        [1.1, -0.12],
        [1.32, -0.06],
      ];
      return { body, head, W: W2, K, SC, shafts, cov, sW: 0.8 };
    })();
    function tcBeat(u, amp = 1) {
      u = ((u % 1) + 1) % 1;
      const up = 0.45,
        q = u < up ? (0.5 * u) / up : 0.5 + (0.5 * (u - up)) / (1 - up);
      return {
        arm: 0.06 - 0.6 * amp * Math.cos(TAU * q),
        hand: -0.42 * amp * Math.sin(TAU * q),
        sweep: 0.3 * amp * Math.max(0, Math.sin(TAU * q)),
      };
    }
    function tcXf(b) {
      const R = rotYPR(b.yaw || 0, b.pitch || 0, b.bank || 0),
        k = b.k,
        p = b.p;
      return (q) => [
        p[0] + k * (R[0] * q[0] + R[1] * q[1] + R[2] * q[2]),
        p[1] + k * (R[3] * q[0] + R[4] * q[1] + R[5] * q[2]),
        p[2] + k * (R[6] * q[0] + R[7] * q[1] + R[8] * q[2]),
      ];
    }
    function tancho(g, cam2, b) {
      const X = tcXf(b),
        P = (q2) => cam2.p(X(q2)),
        E = cam2.E;
      const c0 = P([0, 0, 0]);
      if (c0[2] < 0.05) return;
      const px = (cam2.f / c0[2]) * b.k;
      const far = b.far || 0,
        sky2 = b.sky || SKYD,
        near = clamp((px - 50) / 120);
      const ink = mixc(INK, sky2, far * 0.7),
        blk = mixc(TANCHO, sky2, far * 0.6),
        wht = mixc(PAPERW, sky2, far * 0.25),
        shd = mixc([206, 212, 224], sky2, 0.18 + far * 0.3),
        red = mixc(CROWN, sky2, far * 0.45);
      const lw = Math.max(0.8, px * 0.014) * (1 - far * 0.4),
        wob = Math.min(1.1, px * 5e-3),
        fl = { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true },
        tk = px > 45 ? 0.25 : 0;
      const R2 = (v) => [v[0], v[1]],
        seen = (n, at) => {
          const d = FD.sub(E, at);
          return n[0] * d[0] + n[1] * d[1] + n[2] * d[2] > 0;
        };
      const parts = [],
        fade = b.fade || 0,
        sil = [],
        id = b.id || 0;
      const penF = (P2, o) => {
        if (fade <= 0) return pen(g, P2, o);
        if (fade >= 0.75) return;
        const R = resample(P2, 12),
          segs = [];
        for (let i = 0; i + 1 < R.length; i++)
          if (h01(i, id, 77) > fade * 1.35) segs.push([R[i], R[i + 1]]);
        lines(g, segs, { w: o.w, col: o.col, a: o.a, jit: 0.5 });
      };
      const bt = tcBeat(b.u || 0, b.amp ?? 1),
        Rb = rotYPR(b.yaw || 0, b.pitch || 0, b.bank || 0);
      for (const side of [1, -1]) {
        const sh = [0.1, 0.09, 0.13 * side],
          ca = Math.cos(bt.arm),
          sa = Math.sin(bt.arm),
          ch = Math.cos(bt.arm + bt.hand),
          sh2 = Math.sin(bt.arm + bt.hand);
        const dA = [0, sa, ca * side],
          dH = [0, sh2, ch * side],
          sw = bt.sweep,
          cs = Math.cos(sw),
          ss = Math.sin(sw);
        const W3 = ([s, c]) => {
          if (s <= TC.sW) return [sh[0] + c, sh[1] + dA[1] * s, sh[2] + dA[2] * s];
          const ds = s - TC.sW,
            c2 = c * cs - ds * ss,
            s2 = c * ss + ds * cs,
            wr = [sh[0], sh[1] + dA[1] * TC.sW, sh[2] + dA[2] * TC.sW];
          return [wr[0] + c2, wr[1] + dH[1] * s2, wr[2] + dH[2] * s2];
        };
        const pw = TC.W.map((q2) => R2(P(W3(q2)))),
          pk = TC.K.map((q2) => R2(P(W3(q2))));
        const upL = [0, ca, -sa * side],
          up = FD.mv(Rb, upL),
          seeTop = seen(up, X(W3([0.4, 0]))),
          vn = seeTop ? up : FD.mul(up, -1),
          Lt = b.light || SUNL;
        const litK = vn[0] * Lt[0] + vn[1] * Lt[1] + vn[2] * Lt[2],
          lit = litK > 0.05 ? wht : shd,
          dz = cam2.p(X(W3([0.9, -0.1])))[2];
        parts.push({
          z: dz,
          draw: () => {
            spot(g, pw, lit, { ...fl, tooth: 0 });
            spot(g, pk, litK > 0.05 ? blk : mixc(blk, shd, 0.1), {
              ...fl,
              mis: Math.min(1.5, px * 8e-3),
              tooth: tk,
            });
            if (near > 0) {
              const nD = Math.ceil(near * 8),
                sc = TC.SC.map((q2) => R2(P(W3(q2)))),
                ins = TC.SC.map(([s0, c02]) => R2(P(W3([s0, c02 + 0.2]))));
              lines(
                g,
                sc.slice(1, 1 + nD).map((q2, i) => [q2, ins[i + 1]]),
                { w: lw * 0.55, col: mixc(blk, wht, 0.4), a: 0.85, jit: 0.3 },
              );
              lines(
                g,
                TC.shafts.slice(0, Math.ceil(near * 6)).map((L) => L.map((q2) => R2(P(W3(q2))))),
                { w: lw * 0.5, col: mixc(ink, lit, 0.45), a: 0.8, jit: 0.3 },
              );
              if (near > 0.5)
                pen(
                  g,
                  TC.cov.map((q2) => R2(P(W3(q2)))),
                  { w: lw * 0.55, col: mixc(ink, lit, 0.5), a: 0.7, wob: 0.4, taper: 0.3, land: 0.1 },
                );
              if (litK <= 0.05)
                hatch(g, pw, {
                  sp: Math.max(3, px * 0.03) / Math.max(0.25, near),
                  ang: -0.9,
                  w: Math.max(0.6, lw * 0.45),
                  col: mixc(shd, ink, 0.3),
                  a: 0.35,
                  st: 5,
                  jit: 0.4,
                  noclip: true,
                });
            }
            penF(close(pw), {
              w: lw,
              col: ink,
              a: 0.95,
              wob,
              taper: 0,
              land: 0.05,
              step: Math.max(2, Math.min(4, px * 0.02)),
            });
          },
        });
        sil.push(pw);
      }
      const sm = (P0) => (px > 90 ? chaikin(P0, true, 2) : P0),
        hb = sm(hull(TC.body.map((q2) => P(q2))));
      parts.push({
        z: c0[2],
        draw: () => {
          spot(g, hb, wht, { ...fl, tooth: 0 });
          const lowB = hull(
            TC.body.filter((q2) => q2[1] < -0.02).map((q2) => P([q2[0], q2[1] - 0.012, q2[2]])),
          );
          g.save();
          g.beginPath();
          pathOf(g, hb);
          g.clip();
          spot(g, lowB, shd, { ...fl, a: 0.9, tooth: 0 });
          if (near > 0)
            hatch(g, lowB, {
              sp: Math.max(3, px * 0.028) / Math.max(0.25, near),
              ang: -0.9,
              w: Math.max(0.6, lw * 0.45),
              col: mixc(shd, ink, 0.3),
              a: 0.4,
              st: 5,
              jit: 0.4,
              noclip: true,
            });
          g.restore();
          penF(close(hb), { w: lw, col: ink, a: 0.95, wob, taper: 0, land: 0.05 });
        },
      });
      sil.push(hb);
      const legs = [1, -1].map((sd) => [
        P([-0.12, -0.12, 0.05 * sd]),
        P([-0.8, -0.15, 0.045 * sd]),
        P([-1.42, -0.17, 0.035 * sd]),
      ]);
      parts.push({
        z: P([-0.8, -0.15, 0])[2] + 1e-3,
        draw: () => {
          for (const L of legs) {
            pen(g, L.map(R2), {
              w: Math.max(0.8, lw * 0.85),
              col: blk,
              a: 0.95,
              wob: 0.3,
              taper: 0.15,
              land: 0,
            });
            const e = L[2],
              d = [L[2][0] - L[1][0], L[2][1] - L[1][1]],
              l = Math.hypot(d[0], d[1]) || 1;
            pen(
              g,
              [
                [e[0], e[1]],
                [e[0] + (d[0] / l) * px * 0.08, e[1] + (d[1] / l) * px * 0.08],
              ],
              { w: Math.max(0.8, lw * 0.7), col: blk, a: 0.9, taper: 0.6 },
            );
          }
        },
      });
      const ht = b.head || 0,
        hd = b.headDown || 0,
        segL = [0.3, 0.29, 0.24],
        rad = [0.075, 0.062, 0.05, 0.044];
      let q = [0.4, 0.06, 0];
      const sp = [q],
        ups = [[0, 1, 0]],
        dir0 = FD.unit([1, 0.14, 0]);
      for (let i = 0; i < 3; i++) {
        const t = ht * [0.18, 0.34, 0.48][i],
          pd = hd * [0.22, 0.48, 0.72][i],
          R = rotYPR(t, -pd, 0),
          d = FD.mv(R, dir0);
        q = FD.add(q, FD.mul(d, segL[i]));
        sp.push(q);
        ups.push(FD.mv(R, [0, 1, 0]));
      }
      const HR = rotYPR(ht, -hd * 1.1, 0),
        hdir = FD.mv(HR, [1, -0.02, 0]),
        hup = FD.mv(HR, [0, 1, 0]),
        hsd = FD.cross3(hdir, hup);
      const hc = FD.add(sp[3], FD.mul(hdir, 0.06));
      const HP = ([a, c, e], s = [0.1, 0.068, 0.06]) =>
        FD.add(
          hc,
          FD.add(FD.mul(hdir, a * s[0]), FD.add(FD.mul(hup, c * s[1]), FD.mul(hsd, e * s[2]))),
        );
      parts.push({
        z: P(sp[1])[2],
        draw: () => {
          const ss = spline(
              sp.map((v) => P(v)),
              false,
              5,
            ),
            n = ss.length,
            rr2 = [];
          for (let i = 0; i < n; i++) {
            const k = (i / (n - 1)) * 3,
              j = Math.min(2, Math.floor(k));
            rr2.push(lerp(rad[j], rad[j + 1], k - j) * px);
          }
          const Lf = [],
            Rt = [];
          for (let i = 0; i < n; i++) {
            const [nx2, ny2] = normalAt(ss, i);
            Lf.push([ss[i][0] + nx2 * rr2[i], ss[i][1] + ny2 * rr2[i]]);
            Rt.push([ss[i][0] - nx2 * rr2[i], ss[i][1] - ny2 * rr2[i]]);
          }
          const NK = Lf.concat(Rt.slice().reverse());
          spot(g, NK, blk, { ...fl, mis: Math.min(1.2, px * 8e-3), tooth: tk * 0.9 });
          const topSeen = seen(FD.mv(Rb, ups[2]), X(sp[2]));
          if (topSeen) {
            const T = [],
              B = [];
            for (let i = 0; i <= 8; i++) {
              const t = 0.5 + (0.5 * i) / 8,
                k = t * 3,
                j = Math.min(2, Math.floor(k)),
                f = k - j,
                S = FD.add(FD.mul(sp[j], 1 - f), FD.mul(sp[j + 1], f)),
                U = FD.add(FD.mul(ups[j], 1 - f), FD.mul(ups[j + 1], f)),
                r = lerp(rad[j], rad[j + 1], f),
                w = 0.15 + 0.75 * Math.pow(t, 1.5);
              T.push(R2(P(FD.add(S, FD.mul(U, r * 1.05)))));
              B.push(R2(P(FD.add(S, FD.mul(U, r * (1 - w * 1.4))))));
            }
            g.save();
            g.beginPath();
            pathOf(g, NK);
            g.clip();
            spot(g, T.concat(B.reverse()), wht, { ...fl, tooth: 0 });
            g.restore();
          }
          const hh = sm(hull(TC.head.map((v) => P(HP(v)))));
          spot(g, hh, wht, { ...fl, tooth: 0 });
          spot(g, hull(TC.head.filter((v) => v[0] > -0.05 || v[1] < -0.5).map((v) => P(HP(v)))), blk, {
            ...fl,
            tooth: 0,
          });
          if (seen(FD.mv(Rb, hup), X(HP([0, 1, 0]))))
            spot(
              g,
              hull(
                [
                  [-0.15, 0.98, 0],
                  [0.42, 0.86, 0],
                  [0.12, 0.94, 0.34],
                  [0.12, 0.94, -0.34],
                  [-0.4, 0.84, 0.3],
                  [-0.4, 0.84, -0.3],
                  [0.4, 0.72, 0.22],
                  [0.4, 0.72, -0.22],
                ].map((v) => P(HP(v))),
              ),
              red,
              { ...fl, mis: Math.min(1.5, px * 8e-3), tooth: 0 },
            );
          const b0 = FD.add(hc, FD.mul(hdir, 0.08)),
            bd = FD.unit(FD.add(hdir, FD.mul(hup, -0.1))),
            b1 = FD.add(b0, FD.mul(bd, 0.36));
          const pb0 = P(b0),
            pb1 = P(b1),
            bw = 0.028 * px,
            an = Math.atan2(pb1[1] - pb0[1], pb1[0] - pb0[0]),
            nx = -Math.sin(an),
            ny = Math.cos(an);
          const BL = [
            [pb0[0] + nx * bw, pb0[1] + ny * bw],
            [pb1[0], pb1[1]],
            [pb0[0] - nx * bw, pb0[1] - ny * bw],
          ];
          spot(g, BL, mixc([182, 176, 128], sky2, far * 0.4), { ...fl, tooth: 0 });
          penF(close(BL), { w: lw * 0.75, col: ink, a: 0.9, wob: 0.2, taper: 0, land: 0 });
          penF(close(hh), { w: lw * 0.85, col: ink, a: 0.95, wob: 0.2, taper: 0, land: 0.05 });
          penF(Lf, { w: lw * 0.85, col: ink, a: 0.9, wob: 0.3, taper: 0.1, land: 0.05 });
          penF(Rt, { w: lw * 0.85, col: ink, a: 0.9, wob: 0.3, taper: 0.1, land: 0.05 });
          sil.push(NK, hh, BL);
          if (near > 0.3)
            for (const sd of [-1, 1]) {
              const at3 = HP([0.25, 0.2, sd * 0.8]);
              if (seen(FD.mv(Rb, FD.add(FD.mul(hsd, sd), FD.mul(hdir, 0.3))), X(at3))) {
                const e = P(at3);
                dot(g, e[0], e[1], Math.max(1, px * 9e-3), PAPERW, 0.95);
              }
            }
        },
      });
      parts.sort((a, b2) => b2.z - a.z);
      for (const pt of parts) pt.draw();
      if (fade > 0 && sil.length) {
        let x0 = 1e9,
          y0 = 1e9,
          x1 = -1e9,
          y1 = -1e9;
        for (const P2 of sil)
          for (const q2 of P2) {
            if (q2[0] < x0) x0 = q2[0];
            if (q2[0] > x1) x1 = q2[0];
            if (q2[1] < y0) y0 = q2[1];
            if (q2[1] > y1) y1 = q2[1];
          }
        const sp2 = lerp(9, 1.6, Math.pow(fade, 0.8)),
          ang = 1.35,
          dx = Math.cos(ang),
          dy = Math.sin(ang),
          cx = (x0 + x1) / 2,
          cy = (y0 + y1) / 2,
          dg = Math.hypot(x1 - x0, y1 - y0) / 2 + 4,
          segs = [];
        for (let i = -Math.ceil(dg / sp2); i <= Math.ceil(dg / sp2); i++) {
          const o = i * sp2 + (h01(i, id, 78) - 0.5) * sp2 * 0.6;
          segs.push([
            [cx - dy * o - dx * dg, cy + dx * o - dy * dg],
            [cx - dy * o + dx * dg, cy + dx * o + dy * dg],
          ]);
        }
        g.save();
        g.beginPath();
        for (const P2 of sil) pathOf(g, P2);
        g.clip('nonzero');
        lines(g, segs, { w: lerp(1.2, 2.6, fade), col: sky2, a: 1, jit: 0.6 });
        g.restore();
      }
    }
    const SKYHI = [124, 166, 206],
      SKYMD = [146, 184, 216],
      SKYLO = [180, 206, 226];
    const SNOW = [252, 251, 246],
      MISTP = [238, 238, 232];
    function skyBands(c, hz, o = {}) {
      ground(c, o.hi ?? SKYHI);
      const band = (y0, amp, seed, col, n) => {
        const P = [
          [-80, 1160],
          [1160, 1160],
        ];
        for (let x = 1160; x >= -80; x -= 40)
          P.push([x, y0 + amp * (noise(x * 3e-3, seed, 66) - 0.5) * 2]);
        spot(c, P, col, { a: 1, op: 'source-over', mis: 1.5, wob: 2, step: 30, tooth: 0.08 });
        const fe = [];
        const R = rng(6600 + seed);
        for (let i = 0; i < n; i++) {
          const x = R() * 1240 - 80,
            y = y0 + amp * (noise(x * 3e-3, seed, 66) - 0.5) * 2 - 2 - R() * 7,
            L = 10 + R() * R() * 40;
          fe.push([
            [x, y],
            [x + L, y + (R() - 0.5) * 1.5],
          ]);
        }
        lines(c, fe, { w: 1.6, col, a: 0.85, jit: 0.5 });
      };
      if (o.b1) band(hz - o.b1, 18, 1, o.md ?? SKYMD, 70);
      band(hz - (o.b2 ?? 110), 12, 2, o.lo ?? SKYLO, 80);
    }
    function hatchKeep(key, P, clips, sp, ang, tone, seed = 0, st = 4) {
      return memo('sky-h:' + key, () => {
        const [x0, y0, x1, y1] = bbox(P),
          cx = (x0 + x1) / 2,
          cy = (y0 + y1) / 2,
          diag = Math.hypot(x1 - x0, y1 - y0) / 2 + sp,
          dx = Math.cos(ang),
          dy = Math.sin(ang),
          px = -dy,
          py = dx,
          segs = [];
        const bx = clips.map((C) => ({ C, b: bbox(C) }));
        const inside = (x, y) => {
          for (const { C, b } of bx)
            if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3] && inPoly(C, x, y)) return true;
          return false;
        };
        for (let i = -Math.ceil(diag / sp); i <= Math.ceil(diag / sp); i++) {
          const off = i * sp,
            thr = h01(i, seed, 7) * 0.8 + 0.1;
          let run = null;
          for (let s2 = -diag; s2 <= diag; s2 += st) {
            const x = cx + px * off + dx * s2,
              y = cy + py * off + dy * s2;
            const ok =
              x >= x0 && x <= x1 && y >= y0 && y <= y1 && inside(x, y) && (!tone || tone(x, y) > thr);
            if (ok) {
              if (!run) {
                run = [[x, y]];
                segs.push(run);
              } else run.push([x, y]);
            } else run = null;
          }
        }
        return segs.filter((r) => r.length > 1).map((r) => [r[0], r[r.length - 1]]);
      });
    }
    function peaksTop(x, pk, hz, seed) {
      let y = 0;
      for (const [px, h, wl, wr] of pk) {
        const d = x < px ? (px - x) / wl : (x - px) / wr;
        y = Math.max(y, h * (1 - d) + h * 0.05 * Math.sin(d * 9 + seed));
      }
      return (
        hz -
        Math.max(4, y) -
        (5 + 0.06 * y) * (fbm(x * 0.045, seed, 68, 3) - 0.3) -
        3 * noise(x * 0.2, seed, 69)
      );
    }
    function farRange(c, hz, o) {
      const pk = o.peaks,
        seed = o.seed ?? 1,
        st = 4,
        P = [];
      for (let x = -80; x <= 1160; x += st) P.push([x, peaksTop(x, pk, hz, seed)]);
      const foot = hz + (o.foot ?? 30),
        poly = P.concat([
          [1160, foot],
          [-80, foot],
        ]),
        rock = o.rock ?? [170, 186, 204],
        ink = o.ink ?? [118, 140, 172];
      spot(c, poly, rock, { a: 1, op: 'source-over', mis: 0.6, wob: 0.4, step: 6, tooth: 0.15 });
      const shadow = [];
      for (const [px, h, wl, wr] of pk) {
        const sx = px,
          sy = hz - h,
          face = [[sx, sy]];
        for (let x = px; x <= px + wr * 1.1; x += st) face.push([x, peaksTop(x, pk, hz, seed)]);
        const fx = px + wr * 0.35;
        for (let k = 0; k <= 8; k++) {
          const t = 1 - k / 8;
          face.push([lerp(sx, fx, t) + 8 * (noise(t * 4, px, 69) - 0.5), lerp(sy, foot, t)]);
        }
        shadow.push(face.reverse());
      }
      const tg = memo('sky-tongues' + seed, () => {
        const R = rng(900 + seed),
          o2 = [];
        for (let i = 0; i < 240; i++) o2.push([R() * 1240 - 80, 4 + R() * R() * 70, 1.5 + R() * 4]);
        return o2;
      });
      const snowB = (x) => {
        let best = -1,
          hy = 0,
          hh = 0;
        for (const [px, h, wl, wr] of pk) {
          const d = x < px ? (px - x) / wl : (x - px) / wr,
            v = h * (1 - d);
          if (v > best) {
            best = v;
            hy = hz - h;
            hh = h;
          }
        }
        const base = hy + hh * (1 - (o.snowK ?? 0.62)) * (0.75 + 0.5 * fbm(x * 0.02, seed, 72, 3));
        let y = base + 10 * (fbm(x * 0.04, seed, 70, 3) - 0.4) + 6 * noise(x * 0.15, seed, 71);
        for (const [tx, L, w] of tg) {
          const d = Math.abs(x - tx);
          if (d < w) y = Math.max(y, base + L * (1 - d / w));
        }
        return y;
      };
      const top = P.map(([x, y]) => [x, y - 1]),
        bot = P.map(([x, y]) => [x, Math.max(y, snowB(x))]),
        SN = top.concat(bot.slice().reverse());
      spot(c, SN, SNOW, { a: 1, op: 'source-over', mis: 0.5, wob: 0.4, step: 5, tooth: 0.06 });
      const key = 'fr' + hz + ',' + seed + ',' + pk.map((q) => q.join(',')).join(';');
      c.save();
      c.beginPath();
      pathOf(c, SN);
      c.clip();
      lines(c, hatchKeep(key + 's', SN, shadow, o.hsp ?? 3.4, 0.92, null, seed), {
        w: 1,
        col: o.shInk ?? [152, 174, 208],
        a: 0.85,
        jit: 0.35,
      });
      c.restore();
      lines(
        c,
        hatchKeep(
          key + 'r',
          poly,
          shadow,
          (o.hsp ?? 3.4) * 1.2,
          1,
          (px, py) => (py > snowB(px) + 1 ? 0.9 : 0),
          seed + 1,
        ),
        { w: 1, col: ink, a: 0.6, jit: 0.4 },
      );
      for (const F of shadow) {
        const sp2 = F.slice(0, 9);
        pen(c, sp2.slice().reverse().slice(0, 6), {
          w: 1,
          col: ink,
          a: 0.55,
          wob: 0.5,
          taper: 0.6,
          land: 0.1,
        });
      }
      pen(c, P, { w: o.lw ?? 1.3, col: ink, a: 0.8, wob: 0.5, step: 4, taper: 0, land: 0 });
    }
    function hachures(P, o) {
      const st = P[1][0] - P[0][0],
        segs = [],
        R = rng(o.seed * 97 + 11),
        rows = o.rows ?? 7,
        gap = o.gap ?? 7,
        L = o.len ?? 11,
        sp = o.sp ?? 4.2;
      for (let x = -80; x < 1160; x += sp * (0.7 + R() * 0.6)) {
        const i = clamp(Math.round((x - P[0][0]) / st), 1, P.length - 2),
          dy = (P[i + 1][1] - P[i - 1][1]) / (2 * st),
          y0 = P[i][1] + (x - P[i][0]) * dy;
        const sh = dy > 0.25 ? 1 : dy > -0.15 ? 0.45 : 0.1,
          tilt = clamp(dy, -1.5, 1.5) * 0.6;
        for (let r = 0; r < rows; r++) {
          const t = r / rows;
          if (R() > sh * (1 - t * 0.85)) continue;
          const y = y0 + 2 + r * gap + (R() - 0.5) * 2,
            l = L * (1 - t * 0.45) * (0.7 + R() * 0.5),
            d = Math.hypot(tilt, 1);
          segs.push([
            [x + (R() - 0.5) * 1.5, y],
            [x + (tilt / d) * l, y + l / d],
          ]);
        }
      }
      return segs;
    }
    function mistBank(c, y, o) {
      const R = rng(o.seed),
        top = [],
        domes = [];
      for (let x = -120; x < 1200;) {
        const r = (o.r ?? 22) * (0.5 + R() * 1.1);
        domes.push([x, r * (0.35 + R() * 0.5)]);
        x += r * (1.3 + R() * 1.6);
      }
      for (let x = -80; x <= 1160; x += 6) {
        let t = 0;
        for (const [dx, h] of domes) {
          const d = (x - dx) / (h * 2.6);
          if (Math.abs(d) < 1) t = Math.max(t, h * Math.sqrt(1 - d * d));
        }
        top.push([x, y - t - (o.amp ?? 10) * (fbm(x * 3e-3, o.seed, 73, 3) - 0.5) * 2]);
      }
      spot(
        c,
        top.concat([
          [1160, 1160],
          [-80, 1160],
        ]),
        o.col ?? MISTP,
        { a: 1, op: 'source-over', mis: 0, wob: 0.5, step: 6, tooth: 0.05 },
      );
      pen(c, top, {
        w: o.lw ?? 1.1,
        col: o.ink ?? [160, 178, 196],
        a: o.la ?? 0.7,
        wob: 0.4,
        step: 5,
        taper: 0,
        land: 0,
      });
      const sh = [];
      for (let i = 2; i < top.length - 2; i += 2) {
        if (R() > 0.42) continue;
        const [x, yy] = top[i],
          l = 8 + R() * 22;
        sh.push([
          [x, yy + 3 + R() * 4],
          [x + l, yy + 3 + R() * 4],
        ]);
      }
      lines(c, sh, { w: 1, col: o.ink ?? [160, 178, 196], a: 0.45, jit: 0.4 });
    }
    function ridge(c, o) {
      const st = 5,
        P = [];
      for (let x = -80; x <= 1160; x += st) P.push([x, ridgeTop(x, o)]);
      const body = P.concat([
        [1160, o.bot],
        [-80, o.bot],
      ]);
      spot(c, body, o.col, {
        a: 1,
        op: 'source-over',
        mis: 0.6,
        wob: 0.4,
        step: 6,
        tooth: o.tooth ?? 0.18,
      });
      c.save();
      c.beginPath();
      pathOf(c, body);
      c.clip();
      lines(c, hachures(P, o), { w: o.hw ?? 1.1, col: o.ink, a: o.ha ?? 0.75, jit: 0.35 });
      c.restore();
      if (o.pines) pines(c, P, o);
      pen(c, P, { w: o.lw ?? 1.5, col: o.ink, a: o.la ?? 0.85, wob: 0.7, step: 5, taper: 0, land: 0 });
    }
    function ridgeTop(x, o) {
      const n = noise(x * o.fr + o.seed * 7.1, o.seed, 61),
        r = 1 - Math.abs(2 * n - 1),
        d = fbm(x * o.fr * 3.4, o.seed + 3, 62, 3);
      return o.base - o.amp * (Math.pow(r, o.sharp ?? 1.5) * 0.75 + d * 0.35);
    }
    function pines(c, P, o) {
      const R = rng(o.seed * 31 + 5),
        seg = [];
      for (let i = 2; i < P.length - 2; i++) {
        if (R() > o.pines) continue;
        const [x, y] = P[i],
          h = o.ph * (0.6 + R() * 0.7),
          w = h * 0.32;
        const tri = [
          [x - w, y + 2],
          [x, y - h],
          [x + w, y + 2],
        ];
        spot(c, tri, o.pcol ?? o.ink, {
          a: 1,
          op: 'source-over',
          mis: 0,
          wob: 0,
          raw: true,
          tooth: 0.1,
        });
        for (let k = 1; k < 4; k++) {
          const yy = y - (h * k) / 4;
          seg.push([
            [x - w * (1 - k / 4) * 1.25, yy + h * 0.12],
            [x, yy - h * 0.06],
            [x + w * (1 - k / 4) * 1.25, yy + h * 0.12],
          ]);
        }
      }
      lines(c, seg, { w: 1, col: o.ink, a: 0.9, jit: 0.3 });
    }
    function worldPlate(c, o) {
      const hz = o.hz;
      ground(c, MISTP);
      skyBands(c, hz, o);
      farRange(c, hz, { peaks: o.peaks, seed: o.seed ?? 1, foot: 40, snowK: 0.56 });
      mistBank(c, hz + 8, { seed: 21, r: 26, amp: 6, ink: [170, 188, 206], la: 0.6 });
      ridge(c, {
        base: hz + 44,
        amp: 44,
        fr: 75e-4,
        seed: 12,
        sharp: 1.6,
        col: [182, 198, 210],
        ink: [126, 148, 170],
        bot: hz + 120,
        lw: 1.1,
        la: 0.7,
        ha: 0.6,
        sp: 5,
        rows: 4,
        gap: 6,
        len: 8,
      });
      mistBank(c, hz + 56, { seed: 22, r: 30, amp: 8, ink: [164, 182, 200] });
      ridge(c, {
        base: hz + 128,
        amp: 66,
        fr: 95e-4,
        seed: 13,
        sharp: 1.4,
        col: [150, 170, 184],
        ink: [86, 108, 128],
        bot: hz + 220,
        lw: 1.4,
        la: 0.8,
        ha: 0.7,
        sp: 4.4,
        rows: 6,
        gap: 6.5,
        len: 10,
        pines: 0.16,
        ph: 9,
      });
      mistBank(c, hz + 142, { seed: 23, r: 36, amp: 10, ink: [150, 170, 190] });
      ridge(c, {
        base: hz + 236,
        amp: 96,
        fr: 0.012,
        seed: 14,
        sharp: 1.25,
        col: [104, 126, 136],
        ink: [40, 56, 66],
        bot: hz + 420,
        lw: 1.9,
        la: 0.9,
        ha: 0.8,
        sp: 3.8,
        rows: 9,
        gap: 7.5,
        len: 14,
        hw: 1.25,
        pines: 0.42,
        ph: 16,
      });
      mistBank(c, hz + 290, { seed: 24, r: 44, amp: 12, ink: [140, 160, 180], lw: 1.3 });
    }
    const SKY_KEYS = ['sky-A', 'sky-B', 'sky-C', 'sky-ghost', 'sky-river', 'sky-storm'];
    function letGo(...keep) {
      for (const k of SKY_KEYS)
        if (!keep.includes(k)) {
          for (let i = 0; i < 3; i++) if (LAYERS.has(k + i)) dropLayer(k + i);
        }
    }
    function plateLand(g, key, P, top) {
      letGo(key);
      ground(g, SKYHI);
      drawLayer(
        g,
        layer(key + (BOIL % 3), (c) => worldPlate(c, P), { boil: BOIL % 3, oy: top, h: H - top }),
      );
    }
    const Rx_ = (a) => {
        const c = Math.cos(a),
          s = Math.sin(a);
        return [1, 0, 0, 0, c, -s, 0, s, c];
      },
      Ry_ = (a) => {
        const c = Math.cos(a),
          s = Math.sin(a);
        return [c, 0, s, 0, 1, 0, -s, 0, c];
      },
      Rz_ = (a) => {
        const c = Math.cos(a),
          s = Math.sin(a);
        return [c, -s, 0, s, c, 0, 0, 0, 1];
      };
    function craneRot(a, p = 0, b = 0) {
      return FD.mm(Ry_(Math.PI + a), FD.mm(Rz_(-p), Rx_(b)));
    }
    function placeR(F, R, pos) {
      const c = CRANE_C;
      return F.map((f) => ({
        ...f,
        T: { R: FD.mm(R, f.T.R), t: FD.add(FD.mv(R, FD.sub(f.T.t, c)), pos) },
      }));
    }
    function paperFlap(u, amp = 1) {
      u = ((u % 1) + 1) % 1;
      const q = u < 0.45 ? (0.5 * u) / 0.45 : 0.5 + (0.5 * (u - 0.45)) / 0.55;
      return 0.5 * amp * Math.cos(TAU * q) + 0.05;
    }
    const NB = [-0.08, -0.5, CR.zm];
    const swivel = (F, sw) =>
      sw
        ? F.map((f) =>
            f.grp === 'neck' || f.grp === 'head' ? { ...f, T: FD.rotT(f.T, NB, [0, 1, 0], sw) } : f,
          )
        : F;
    function paperCrane(g, cam2, o) {
      const pos = o.pos || [0, 0, 0],
        F = placeR(
          swivel(
            craneFaces({ spread: 1, flap: o.flap || 0, droop: o.droop || 0, neck: o.neck || 0 }),
            o.swivel || 0,
          ),
          craneRot(o.a || 0, o.p || 0, o.b || 0),
          pos,
        );
      const v = {
        x: o.x,
        y: o.y,
        s: o.s,
        yaw: cam2.yaw,
        pitch: cam2.pitch,
        roll: cam2.roll,
        c: pos,
        M: cam2.M,
      };
      drawPaper(g, F, v, {
        light: o.light || SUNL,
        shade: o.shade || [192, 202, 218],
        wet: o.wet || 0,
        lw: o.lw ?? 1.1,
      });
      return { F, v };
    }
    function bez(a, b, c, d, t) {
      const u = 1 - t;
      return [
        u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
        u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1],
      ];
    }
    const PLATE_A = {
      hz: 880,
      peaks: [
        [120, 150, 150, 120],
        [290, 118, 80, 90],
        [430, 236, 190, 150],
        [540, 168, 70, 90],
        [640, 180, 110, 140],
        [790, 120, 80, 100],
        [930, 160, 150, 190],
        [1050, 112, 90, 90],
      ],
    };
    const CAM_A = mkCam([0, 0, 0], 0, 0, 2400);
    const A_HEAD = 0.2,
      PC_SPAN = 0.62;
    const SKEIN_A = [
      [960, 292, 36, 0, 0],
      [830, 344, 30, 1, 1],
      [675, 404, 24.5, 1, 2],
      [505, 470, 20, 1, 3],
      [862, 250, 40, -1, 1],
      [760, 214, 44.5, -1, 2],
      [658, 184, 49, -1, 3],
    ];
    const SLOT_A = [318, 538, 15.6];
    const wingU = (b, k, arm) => b + 0.05 * (4 - k) + (arm < 0 ? 0.04 : 0);
    return { tancho, tcBeat, mkCam, worldPlate, skyBands };
  })();
  const home = (() => {
    const HF = (b) => Math.round(b2f(b));
    const ph = (f, fl) => f - ((f - fl) & 1);
    const PET = PETAL_AT;
    const yawM = (a) => {
      const c = Math.cos(a),
        s = Math.sin(a);
      return [c, 0, s, 0, 1, 0, -s, 0, c];
    };
    const PAGEY = ROOM.deskY + 0.012;
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const SHEET = FD.STATES[FD.STATES.length - 1].F;
    function sheetAt(T) {
      const F = paperAt(T),
        by = new Map(F.map((f) => [f.id, f]));
      return SHEET.map((f) => {
        let a = by.get(f.id);
        if (!a) for (let i = f.lin.length - 1; i >= 0 && !a; i--) a = by.get(f.lin[i]);
        return { ...f, T: a.T };
      });
    }
    const MOVES = FD.OPS.map((o) => {
      const m = new Set(Object.keys(o.mot).map(Number));
      return SHEET.map((f) => m.has(f.id) || f.lin.some((a) => m.has(a)));
    });
    function sheetPair(k1, k2, x) {
      if (x >= 1) return sheetAt(k2 + 1);
      if (x <= 0) return sheetAt(k1);
      const A = sheetAt(k1 + x),
        B = sheetAt(k2 + x);
      return A.map((f, i) => (MOVES[k2][i] ? B[i] : f));
    }
    function craneWings(spF, spB, flap = 0) {
      const sp = (spF + spB) / 2,
        ps = 0.28 * sp,
        ax = [1, 0, 0],
        K0 = [0, CR.yK, CR.zm],
        thin = 1 - 0.8 * clamp(sp / 0.3);
      const wF = spF * (Math.PI / 2 - 0.16) + flap,
        wB = spB * (Math.PI / 2 - 0.16) + flap;
      return CR.S.F.map((f) => {
        const g = CR.grp.get(f.id),
          gz = CR.gz[g];
        let T = f.T;
        if (thin < 1) T = { R: T.R, t: [T.t[0], T.t[1], gz + (T.t[2] - gz) * thin] };
        if (g === 'wingF') T = FD.rotT(FD.rotT(T, [0, CR.yH, gz], ax, wF - ps), K0, ax, ps);
        else if (g === 'wingB') T = FD.rotT(FD.rotT(T, [0, CR.yH, gz], ax, ps - wB), K0, ax, -ps);
        else if (g === 'bodyF') T = FD.rotT(T, K0, ax, ps);
        else if (g === 'bodyB') T = FD.rotT(T, K0, ax, -ps);
        return { ...f, T, grp: g };
      });
    }
    const nrm = (f) => [f.T.R[2], f.T.R[5], f.T.R[8]];
    const ctr = (f) => {
      const c = FD.cen(f.P);
      return FD.ap(f.T, c[0], c[1]);
    };
    function thinStack(F, kap) {
      const G = [],
        gi = F.map((f) => {
          const n2 = nrm(f);
          let j = G.findIndex((h) => Math.abs(dot3(h.n, n2)) > 0.999);
          if (j < 0) {
            G.push({ n: n2, A: 0, s: 0, c: 0 });
            j = G.length - 1;
          }
          G[j].A += Math.abs(area2(f.P));
          return j;
        });
      let M = G[0];
      for (const h of G) if (h.A > M.A) M = h;
      const n = M.n;
      const own = F.map((f, i) => {
        const h = G[gi[i]],
          o = dot3(h.n, ctr(f));
        h.s += o;
        h.c++;
        return o;
      });
      let s = 0,
        c = 0;
      const d = F.map((f) => {
        const w = smooth((Math.abs(dot3(nrm(f), n)) - 0.96) / 0.039),
          o = dot3(n, ctr(f));
        s += o * w;
        c += w;
        return { w, o };
      });
      const m = c ? s / c : 0;
      return F.map((f, i) => {
        const { w, o } = d[i],
          h = G[gi[i]],
          dz = -m + (o - m) * (kap - 1) * w,
          dh = (own[i] - h.s / h.c) * (kap - 1) * (1 - w);
        return {
          ...f,
          T: {
            R: f.T.R,
            t: [
              f.T.t[0] + n[0] * dz + h.n[0] * dh,
              f.T.t[1] + n[1] * dz + h.n[1] * dh,
              f.T.t[2] + n[2] * dz + h.n[2] * dh,
            ],
          },
        };
      });
    }
    function place(F, R, o) {
      return F.map((f) => ({ ...f, T: { R: FD.mm(R, f.T.R), t: FD.add(FD.mv(R, f.T.t), o) } }));
    }
    const lowest = (F, R) => {
      let y = 1e9;
      for (const f of F) for (const p of f.P) y = Math.min(y, FD.mv(R, FD.ap(f.T, p[0], p[1]))[1]);
      return y;
    };
    function planeOrder(items, eye) {
      const groups = [];
      for (const it of items) {
        let G = null;
        for (const g of groups)
          if (Math.abs(dot3(g.n, it.nm)) > 0.9995) {
            G = g;
            break;
          }
        if (!G) {
          const sg = dot3(it.nm, eye) >= 0 ? 1 : -1;
          G = { n: [it.nm[0] * sg, it.nm[1] * sg, it.nm[2] * sg], its: [] };
          groups.push(G);
        }
        G.its.push(it);
      }
      for (const G of groups) {
        let o = 0,
          C = [0, 0, 0],
          z = 0;
        for (const it of G.its) {
          it.k = dot3(G.n, it.cw);
          o += it.k;
          C = FD.add(C, it.cw);
          z += it.z;
        }
        const m = G.its.length;
        G.o = o / m;
        G.C = FD.mul(C, 1 / m);
        G.z = z / m;
        G.its.sort((a, b) => a.k - b.k);
      }
      const side = (G, X) => dot3(G.n, X) - G.o;
      const front = (A, B) => {
        const a = side(B, A.C),
          b = side(A, B.C);
        if (a > 1e-4 && b <= 1e-4) return 1;
        if (b > 1e-4 && a <= 1e-4) return -1;
        return Math.sign(A.z - B.z);
      };
      for (const A of groups) {
        A.sc = 0;
        for (const B of groups) if (A !== B) A.sc += front(A, B);
      }
      groups.sort((a, b) => a.sc - b.sc || a.z - b.z);
      return groups.flatMap((G) => G.its);
    }
    function ruled(g, x0, y0, x1, y1, o) {
      const ang = o.ang ?? -0.75,
        sp = o.sp ?? 4.6,
        dx = Math.cos(ang),
        dy = Math.sin(ang),
        cx = (x0 + x1) / 2,
        cy = (y0 + y1) / 2,
        R = Math.hypot(x1 - x0, y1 - y0) / 2 + 4,
        segs = [];
      for (let i = -Math.ceil(R / sp); i <= Math.ceil(R / sp); i++) {
        const ox = cx - dy * i * sp,
          oy = cy + dx * i * sp;
        segs.push([
          [ox - dx * R, oy - dy * R],
          [ox + dx * R, oy + dy * R],
        ]);
      }
      lines(g, segs, { w: o.w ?? 1.25, col: o.col || [24, 26, 62], a: o.a ?? 0.5, jit: 0.8 });
    }
    function shadowPolys(g, polys, v, o = {}) {
      const L = FD.unit(o.light || LM),
        y0 = o.y0 ?? PAGEY,
        pr = paperProject(v);
      let x0 = 1e9,
        y1 = 1e9,
        x1 = -1e9,
        y2 = -1e9;
      g.save();
      g.beginPath();
      for (const P of panesOn(L, v)) pathOf(g, P);
      g.clip();
      g.beginPath();
      for (const W2 of polys) {
        const P = W2.map((X) => {
          const t = (X[1] - y0) / L[1],
            Q = pr([X[0] - L[0] * t, y0, X[2] - L[2] * t]);
          return [Q[0], Q[1]];
        });
        if (area2(P) < 0) P.reverse();
        pathOf(g, P);
        for (const q of P) {
          x0 = Math.min(x0, q[0]);
          x1 = Math.max(x1, q[0]);
          y1 = Math.min(y1, q[1]);
          y2 = Math.max(y2, q[1]);
        }
      }
      g.clip();
      ruled(g, x0, y1, x1, y2, o);
      g.restore();
    }
    const facePolys = (F) => F.map((f) => f.P.map((p) => FD.ap(f.T, p[0], p[1])));
    function drawSheet(g, F, v, o = {}) {
      const M = v.M || viewMat(v),
        pr = paperProject({ ...v, M }),
        s = v.s;
      const L = FD.unit(o.light || LM),
        inkC = o.ink || INK,
        lw = Math.max(0.7, s * 42e-4) * (o.lw ?? 1);
      const pFront = o.paper || CRANEP,
        pBack = o.back || CRANEB,
        shadeC = o.shade || [168, 160, 150],
        gl = o.glow || 0;
      const nb = paperNeighbours(F),
        byId = new Map(F.map((f) => [f.id, f]));
      let items = F.map((f) => {
        const W2 = f.P.map((p) => pr(FD.ap(f.T, p[0], p[1])));
        let z = 0;
        for (const p of W2) z += p[2];
        const nm = nrm(f),
          n = FD.mv(M, nm);
        return { f, W: W2, z: z / W2.length, n, nm, cw: ctr(f) };
      });
      if (o.sort === 'planes') items = planeOrder(items, [M[6], M[7], M[8]]);
      else items.sort((a, b) => a.z - b.z);
      const vis = items.map((it, i) => {
        const c = it.W.reduce((a, p) => [a[0] + p[0] / it.W.length, a[1] + p[1] / it.W.length], [0, 0]);
        const S = [c].concat(
          it.W.map((p) => [c[0] + (p[0] - c[0]) * 0.82, c[1] + (p[1] - c[1]) * 0.82]),
        );
        return !S.every((q) => {
          for (let j = i + 1; j < items.length; j++) if (inPoly(items[j].W, q[0], q[1])) return true;
          return false;
        });
      });
      const tau2 = Math.pow(Math.max(1.6, lw * 1.4), 2),
        EG = [],
        dup = /* @__PURE__ */ new Set(),
        near = (p, q) => (p[0] - q[0]) * (p[0] - q[0]) + (p[1] - q[1]) * (p[1] - q[1]) < tau2;
      for (let i = 0; i < items.length; i++) {
        if (!vis[i]) continue;
        const W2 = items[i].W;
        for (let e = 0; e < W2.length; e++) EG.push([i, e, W2[e], W2[(e + 1) % W2.length]]);
      }
      for (let p = 0; p < EG.length; p++) {
        const a = EG[p][2],
          b = EG[p][3];
        for (let q = p + 1; q < EG.length; q++) {
          const c = EG[q][2],
            d = EG[q][3];
          if ((near(a, c) && near(b, d)) || (near(a, d) && near(b, c))) {
            dup.add(EG[p][0] * 64 + EG[p][1]);
            break;
          }
        }
      }
      for (let i = 0; i < items.length; i++) {
        if (!vis[i]) continue;
        const { f, W: W2, n, nm } = items[i];
        const front = n[2] >= 0,
          nv = front ? nm : [-nm[0], -nm[1], -nm[2]],
          lam = dot3(nv, L),
          base = front ? pFront : pBack;
        const k = clamp(0.66 + 0.5 * lam);
        let col = mixc(shadeC, base, k);
        if (gl > 0 && lam < 0)
          col = mixc(col, mixc(base, [226, 234, 255], 0.3), clamp(-lam * 1.7) * gl);
        const SW = W2.map((p) => [p[0], p[1]]);
        spot(g, SW, col, {
          a: 1,
          op: 'source-over',
          mis: 0,
          wob: 0,
          raw: true,
          tooth: o.tooth ?? 0.06,
        });
        if (Math.abs(area2(SW)) > 40) {
          const O = pr(FD.ap(f.T, 0, 0)),
            U = pr(FD.ap(f.T, 1, 0)),
            V = pr(FD.ap(f.T, 0, 1));
          g.save();
          g.beginPath();
          pathOf(g, SW);
          g.clip();
          g.transform(U[0] - O[0], U[1] - O[1], V[0] - O[0], V[1] - O[1], O[0], O[1]);
          paperPrint(g, f, {
            s,
            front,
            dark: false,
            wet: 0,
            stain: o.stain || 0,
            petal: o.petal,
            dots: s > 110,
            k: Math.max(k, 0.7),
          });
          g.restore();
        }
        if (k < 0.62 && gl <= 0 && Math.abs(area2(SW)) > 60)
          hatch(g, SW, {
            sp: Math.max(3, 5.5 * (0.4 + k)),
            ang: -0.8,
            w: Math.max(0.5, lw * 0.5),
            col: mixc(shadeC, inkC, 0.35),
            a: 0.45 * (1 - k / 0.62),
            st: 4,
            jit: 0.4,
          });
        const strong = [],
          faint = [],
          torn = [],
          nbs = nb.get(f.id) || [];
        for (let e = 0; e < W2.length; e++) {
          const a = SW[e],
            b = SW[(e + 1) % W2.length],
            kd = f.E[e];
          let flat = false;
          if (dup.has(i * 64 + e)) continue;
          if (
            kd !== 'c' &&
            f.side === 'sq' &&
            Math.abs(f.P[e][1] + 1) < 1e-6 &&
            Math.abs(f.P[(e + 1) % W2.length][1] + 1) < 1e-6
          ) {
            torn.push([a, b]);
            continue;
          }
          if (kd === 't') continue;
          if (kd === 'c') {
            const h = byId.get(nbs[e]);
            if (h) flat = dot3(nrm(h), nm) > 0.9995;
          }
          (flat ? faint : strong).push([a, b]);
        }
        if (strong.length) lines(g, strong, { w: lw * 1.25, col: inkC, a: 0.9, jit: 0.35 });
        if (faint.length && o.faint !== false)
          lines(g, faint, { w: lw * 0.6, col: mixc(inkC, col, 0.5), a: 0.75, jit: 0.25 });
        for (const [a, b] of torn)
          pen(g, [a, b], {
            w: lw * 1.1,
            col: inkC,
            a: 0.85,
            wob: 1.3,
            scale: 14,
            taper: 0,
            land: 0,
            step: 2.4,
          });
      }
    }
    const CRS = memo('home-crs', () => {
      const C = CREASES(),
        opOf = [];
      for (let k = 1; k < FD.STATES.length; k++)
        for (let i = FD.STATES[k - 1].C.length; i < FD.STATES[k].C.length; i++) opOf[i] = k - 1;
      const onSeg = (p, c) => {
        const dx = c.b[0] - c.a[0],
          dy = c.b[1] - c.a[1],
          L2 = dx * dx + dy * dy,
          t = ((p[0] - c.a[0]) * dx + (p[1] - c.a[1]) * dy) / L2;
        return (
          Math.hypot(p[0] - c.a[0] - dx * t, p[1] - c.a[1] - dy * t) < 1e-4 && t > -1e-4 && t < 1 + 1e-4
        );
      };
      const key = (p) => p[0].toFixed(4) + ',' + p[1].toFixed(4),
        seen = /* @__PURE__ */ new Set(),
        E = [];
      SHEET.forEach((f, fi) => {
        for (let i = 0; i < f.P.length; i++) {
          if (f.E[i] !== 'c') continue;
          const a = f.P[i],
            b = f.P[(i + 1) % f.P.length],
            k = [key(a), key(b)].sort().join('|');
          if (seen.has(k)) continue;
          seen.add(k);
          const ci = C.findIndex((c) => onSeg(a, c) && onSeg(b, c));
          const op = opOf[ci];
          E.push({
            a: [a[0], a[1]],
            b: [b[0], b[1]],
            fi,
            op,
            k: C[ci].k,
            grp: op <= 5 ? 0 : op <= 12 ? 1 : op <= 19 ? 2 : 3,
          });
        }
      });
      const lineKey = (e) => {
        const dx = e.b[0] - e.a[0],
          dy = e.b[1] - e.a[1];
        let an = Math.atan2(dy, dx);
        if (an < 0) an += Math.PI;
        if (an >= Math.PI - 1e-6) an -= Math.PI;
        return (
          an.toFixed(3) +
          '|' +
          (-Math.sin(an) * e.a[0] + Math.cos(an) * e.a[1]).toFixed(3) +
          '|' +
          e.op +
          e.k
        );
      };
      const by = /* @__PURE__ */ new Map();
      for (const e of E) {
        const k = lineKey(e);
        if (!by.has(k)) by.set(k, []);
        by.get(k).push(e);
      }
      const out = [];
      for (const [, es] of by) {
        const d = FD.unit([es[0].b[0] - es[0].a[0], es[0].b[1] - es[0].a[1], 0]),
          t = (p) => p[0] * d[0] + p[1] * d[1];
        const iv = es
          .map((e) => {
            const ta = t(e.a),
              tb = t(e.b);
            return ta < tb
              ? { t0: ta, t1: tb, p0: e.a, p1: e.b, e }
              : { t0: tb, t1: ta, p0: e.b, p1: e.a, e };
          })
          .sort((x, y) => x.t0 - y.t0);
        let cur = null;
        for (const q of iv) {
          if (cur && q.t0 <= cur.t1 + 1e-4) {
            if (q.t1 > cur.t1) {
              cur.t1 = q.t1;
              cur.p1 = q.p1;
            }
            cur.parts.push(q.e);
          } else {
            cur = { ...q, parts: [q.e] };
            out.push(cur);
          }
        }
      }
      return out.map((q) => {
        let a = q.p0,
          b = q.p1;
        if (Math.hypot(a[0], a[1]) > Math.hypot(b[0], b[1])) [a, b] = [b, a];
        return { a, b, k: q.e.k, grp: q.e.grp, fi: q.e.fi, len: Math.hypot(b[0] - a[0], b[1] - a[1]) };
      });
    });
    function drawFlat(g, T, v, o = {}) {
      const pr = paperProject(v),
        P = (p) => {
          const q = pr(FD.ap(T, p[0], p[1]));
          return [q[0], q[1]];
        },
        UV = [
          [-1, -1],
          [1, -1],
          [1, 1],
          [-1, 1],
        ],
        SQ = UV.map(P);
      const lam = dot3([T.R[2], T.R[5], T.R[8]], FD.unit(o.light || LM)),
        k = clamp(0.66 + 0.5 * lam),
        col = mixc(o.shade, o.paper, k),
        lw = Math.max(0.7, v.s * 42e-4);
      spot(g, SQ, col, { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.06 });
      const O = pr(FD.ap(T, 0, 0)),
        U = pr(FD.ap(T, 1, 0)),
        V = pr(FD.ap(T, 0, 1));
      g.save();
      g.beginPath();
      pathOf(g, SQ);
      g.clip();
      g.transform(U[0] - O[0], U[1] - O[1], V[0] - O[0], V[1] - O[1], O[0], O[1]);
      paperPrint(
        g,
        { P: UV },
        {
          s: v.s,
          front: true,
          dark: false,
          wet: 0,
          stain: o.stain || 0,
          petal: o.petal,
          dots: true,
          k: Math.max(k, 0.7),
        },
      );
      g.restore();
      if (o.faint !== false)
        lines(
          g,
          CRS.map((c) => [P(c.a), P(c.b)]),
          { w: lw * 0.6, col: mixc(INK, col, 0.5), a: 0.75, jit: 0.25 },
        );
      lines(
        g,
        [
          [SQ[1], SQ[2]],
          [SQ[2], SQ[3]],
          [SQ[3], SQ[0]],
        ],
        { w: lw * 1.25, col: INK, a: 0.9, jit: 0.35 },
      );
      pen(g, [SQ[0], SQ[1]], {
        w: lw * 1.1,
        col: INK,
        a: 0.85,
        wob: 1.3,
        scale: 14,
        taper: 0,
        land: 0,
        step: 2.4,
      });
    }
    function creaseInk(g, F, v, o = {}) {
      const pr = paperProject(v),
        T = F[0].T,
        P = (p) => {
          const q = pr(FD.ap(T, p[0], p[1]));
          return [q[0], q[1]];
        };
      const c0 = FD.ap(T, 0, 0),
        Ls = FD.unit([LM[0] + 1e-4, 0, LM[2]]),
        q0 = pr(c0),
        q1 = pr(FD.add(c0, FD.mul(Ls, 0.2))),
        ld = [q1[0] - q0[0], q1[1] - q0[1]],
        ll = Math.hypot(ld[0], ld[1]) || 1;
      const dark = [],
        lite = [];
      for (const c of CRS) {
        const a = P(c.a),
          b = P(c.b),
          dx = b[0] - a[0],
          dy = b[1] - a[1],
          l = Math.hypot(dx, dy) || 1,
          nx = -dy / l,
          ny = dx / l;
        const sd = Math.sign((nx * ld[0]) / ll + (ny * ld[1]) / ll) || 1,
          off = (c.k === 'M' ? 1 : -1) * sd * 1.3;
        dark.push([a, b]);
        lite.push([
          [a[0] + nx * off, a[1] + ny * off],
          [b[0] + nx * off, b[1] + ny * off],
        ]);
      }
      lines(g, lite, { w: 1.1, col: [255, 255, 255], a: 0.55 * (o.a ?? 1), jit: 0.2 });
      lines(g, dark, { w: o.w ?? 1.5, col: [54, 60, 108], a: 0.62 * (o.a ?? 1), jit: 0.25 });
    }
    function dashLine(a, b, prog, pat, out) {
      const dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy),
        L = l * prog;
      if (L < 1) return;
      const ux = dx / l,
        uy = dy / l;
      let s = 0,
        i = 0;
      while (s < L) {
        const len = pat[i % pat.length];
        if (i % 2 === 0) {
          const e = Math.min(L, s + len);
          out.push([
            [a[0] + ux * s, a[1] + uy * s],
            [a[0] + ux * e, a[1] + uy * e],
          ]);
        }
        s += len;
        i++;
      }
    }
    const dashes = (a, b, kind, prog, out) =>
      dashLine(a, b, prog, kind === 'M' ? [11, 3.6, 2.2, 3.6] : [9, 5.5], out);
    const TRACEF = [HF(72.25), HF(72.65), HF(73.05), HF(73.45)];
    function creaseTrace(g, F, v, f) {
      const pr = paperProject(v),
        T = F[0].T,
        P = (p) => {
          const q = pr(FD.ap(T, p[0], p[1]));
          return [q[0], q[1]];
        };
      const segs = [];
      for (const c of CRS) {
        const f0 = TRACEF[c.grp];
        if (f < f0) continue;
        const p = clamp((ph(f, f0) - f0 + 2) / 8);
        dashes(P(c.a), P(c.b), c.k, easeOut(p), segs);
      }
      if (!segs.length) return;
      lines(g, segs, { w: 2.5, col: PENCIL, a: 0.88, jit: 0.45 });
      lines(
        g,
        segs.map((s) => s.map((p) => [p[0] + 0.8, p[1] - 0.6])),
        { w: 1.4, col: PENCIL, a: 0.3, jit: 0.6 },
      );
    }
    const VH = { x: 540, y: 540, s: 380, yaw: 0.1, pitch: 0.92, c: [1.04, 0.4, -0.3] };
    const LM = FD.unit([0, 0.459, -0.888]),
      MOONC = [186, 196, 238];
    function panesOn(L, v, y = ROOM.deskY + 0.012) {
      const W2 = ROOM.win,
        wz = ROOM.wallZ,
        mw = 0.07,
        mx = (W2.x0 + W2.x1) / 2,
        my = (W2.y0 + W2.y1) / 2,
        pr = paperProject(v);
      const pane = (x0, y0, x1, y1) =>
        [
          [x0, y0],
          [x1, y0],
          [x1, y1],
          [x0, y1],
        ].map(([x, yy]) => {
          const tt = (yy - ROOM.deskY) / L[1],
            q = pr([x - L[0] * tt, y, wz - L[2] * tt]);
          return [q[0], q[1]];
        });
      return [
        [W2.x0, W2.y0, mx - mw / 2, my - mw / 2],
        [mx + mw / 2, W2.y0, W2.x1, my - mw / 2],
        [W2.x0, my + mw / 2, mx - mw / 2, W2.y1],
        [mx + mw / 2, my + mw / 2, W2.x1, W2.y1],
      ].map((q) => pane(...q));
    }
    const moonLight = (g, v) => {
      for (const P of panesOn(LM, v))
        spot(g, P, MOONC, { a: 0.24, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.12 });
    };
    function nightRoom(g, v, key = 'home') {
      drawLayer(
        g,
        layer(
          'home-room-' + key + (BOIL % 3),
          (c) => {
            room(c, v, { time: 'night' });
            c.save();
            c.beginPath();
            for (const P of panesOn(FD.unit(LIGHT.night.L), v)) pathOf(c, P);
            c.fillStyle = rgb([20, 24, 50], 0.28);
            c.fill();
            c.restore();
            moonLight(c, v);
            vignette(c, 0.2, [14, 14, 38], 0.66);
          },
          { boil: BOIL % 3 },
        ),
      );
    }
    const NINK = [200, 206, 236];
    const NB = ROOM.nb,
      LEAFY = ROOM.deskY + 0.02,
      LEAFW = NB.spine - NB.x0;
    function leafStrips(tl) {
      const th0 = Math.PI * (1 - tl),
        n = 14,
        ds = LEAFW / n,
        cs = [[NB.spine, LEAFY]],
        th = [];
      let x = NB.spine,
        y = LEAFY;
      for (let i = 0; i < n; i++) {
        const s = (i + 0.5) / n,
          t = th0 + 0.6 * Math.sin(th0) * Math.pow(s, 1.4);
        th.push(t);
        x += Math.cos(t) * ds;
        y += Math.sin(t) * ds;
        cs.push([x, Math.max(LEAFY, y)]);
      }
      return { cs, th };
    }
    const LEAFC = [144, 149, 178],
      LEAFLIT = [154, 160, 193],
      LEAFD = [79, 82, 116];
    function drawLeaf(g, v, tl, o = {}) {
      const pr = paperProject(v),
        M = viewMat(v),
        eye = [M[6], M[7], M[8]],
        L = LM,
        { cs, th } = leafStrips(tl),
        z0 = NB.z0,
        z1 = NB.z1;
      const P = (p, z) => {
        const q = pr([p[0], p[1], z]);
        return [q[0], q[1], q[2]];
      };
      if (o.shadow !== false && tl > 0 && tl < 1) {
        const polys = [];
        for (let i = 0; i < cs.length - 1; i++)
          polys.push([
            [cs[i][0], cs[i][1], z0],
            [cs[i + 1][0], cs[i + 1][1], z0],
            [cs[i + 1][0], cs[i + 1][1], z1],
            [cs[i][0], cs[i][1], z1],
          ]);
        shadowPolys(g, polys, v, { y0: LEAFY - 6e-3, a: 0.34 });
      }
      const strips = [];
      for (let i = 0; i < cs.length - 1; i++) {
        const a = cs[i],
          b = cs[i + 1],
          nU = [Math.sin(th[i]), -Math.cos(th[i]), 0],
          up = dot3(nU, eye) >= 0,
          nv = up ? nU : [-nU[0], -nU[1], -nU[2]];
        const Q = [P(a, z0), P(b, z0), P(b, z1), P(a, z1)];
        strips.push({
          i,
          Q,
          z: (Q[0][2] + Q[1][2] + Q[2][2] + Q[3][2]) / 4,
          col: tl >= 1 ? LEAFC : mixc(LEAFD, LEAFLIT, clamp(0.5 + (0.5 * dot3(nv, L)) / L[1])),
        });
      }
      strips.sort((p, q) => p.z - q.z);
      for (const st of strips) {
        const S = st.Q.map((q) => [q[0], q[1]]);
        spot(g, S, st.col, { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.08 });
        const O = st.Q[0],
          U = st.Q[1],
          V = st.Q[3],
          s0 = (st.i * LEAFW) / 14;
        g.save();
        g.beginPath();
        pathOf(g, S);
        g.clip();
        g.transform(
          (U[0] - O[0]) / (LEAFW / 14),
          (U[1] - O[1]) / (LEAFW / 14),
          (V[0] - O[0]) / (z1 - z0),
          (V[1] - O[1]) / (z1 - z0),
          O[0],
          O[1],
        );
        g.beginPath();
        for (let k = 1; k <= 17; k++) {
          const s = LEAFW - k * 0.125 - s0;
          if (s < -0.01 || s > LEAFW / 14 + 0.01) continue;
          for (let j = 1; j < 23; j++) g.rect(s - 6e-3, j * 0.125 - 6e-3, 0.012, 0.012);
        }
        g.fillStyle = rgb([95, 104, 156], 0.35);
        g.fill();
        g.restore();
      }
      const W2 = Math.max(1, v.s * 6e-3),
        edge = (z) =>
          cs.map((p) => {
            const q = P(p, z);
            return [q[0], q[1]];
          });
      const e0 = edge(z0),
        e1 = edge(z1);
      pen(g, e0, { w: W2, col: NINK, a: 0.85, wob: 0.4, taper: 0, land: 0.1 });
      pen(g, e1, { w: W2, col: NINK, a: 0.85, wob: 0.4, taper: 0, land: 0.1 });
      pen(g, [e0[e0.length - 1], e1[e1.length - 1]], {
        w: W2,
        col: NINK,
        a: 0.85,
        wob: 0.4,
        taper: 0,
        land: 0.1,
      });
      if (tl >= 1) {
        g.save();
        g.beginPath();
        pathOf(g, e0.concat(e1.slice().reverse()));
        g.clip();
        moonLight(g, v);
        g.restore();
      }
    }
    const PAPERN = [252, 253, 255],
      BACKN = [240, 243, 251],
      SHADEN = [118, 126, 170];
    const WINGF = [HF(67), HF(67.25)],
      LANDF = HF(66);
    const F2 = (f) => f - (f & 1);
    const CX0 = COVER.x,
      CZ0 = COVER.z,
      YAW0 = COVER.yaw;
    const HOVER = Math.SQRT2 + 0.012;
    const RISEP = [HF(67.4), HF(68.4)];
    const UNF = [
      { f: HF(68), d: 6, k: 'one', a: 22 },
      // the head lifts
      { f: HF(68.5), d: 8, k: 'pair', a: 20, b: 21 },
      // the neck and the tail come down
      { f: HF(69), d: 8, k: 'pair', a: 18, b: 19 },
      // the legs widen: a bird base
      { f: HF(69.5), d: 8, k: 'one', a: 17 },
      // the petal opens
      { f: HF(70), d: 8, k: 'one', a: 13 },
      // it turns round
      { f: HF(70.5), d: 8, k: 'one', a: 12 },
      // the other petal opens: the square base
      { f: HF(71), d: 8, k: 'one', a: 7 },
      // it opens like a flower onto the page
      { f: HF(71.5), d: 8, k: 'settle' },
      // and turns into the place it was torn from
    ];
    const FLATF = HF(71.75);
    const PL = PAGE_LIE,
      ENDYAW = -Math.PI / 4;
    const KAP = 0.22;
    function flatOn(F, w) {
      const n = [0, 1, 0];
      return F.map((f) => {
        const a = Math.abs(dot3(nrm(f), n)) > 0.99995 ? w : 0;
        if (a <= 0) return f;
        const o = dot3(n, ctr(f));
        return { ...f, T: { R: f.T.R, t: [f.T.t[0], f.T.t[1] - o * a, f.T.t[2]] } };
      });
    }
    function paperNow(f) {
      const lift = smooth(clamp((ph(f, RISEP[1]) - RISEP[0]) / (RISEP[1] - RISEP[0])));
      if (f < UNF[0].f - UNF[0].d) {
        const a = clamp((ph(f, WINGF[0]) - (WINGF[0] - 8)) / 8),
          b = clamp((ph(f, WINGF[1]) - (WINGF[1] - 6)) / 6);
        const td = 1 - easeOut(clamp((F2(f) - LANDF) / 8));
        const F = thinStack(craneWings(1 - smooth(b), 1 - smooth(a), -0.46 * td), KAP),
          R = yawM(YAW0),
          y02 = PAGEY - lowest(F, R);
        return { F, yaw: YAW0, o: [CX0, lerp(y02, PAGEY + HOVER, lift), CZ0], crane: true };
      }
      let i = 0;
      while (i < UNF.length - 1 && f > UNF[i].f) i++;
      const st = UNF[i],
        u = clamp((ph(f, st.f) - (st.f - st.d)) / st.d);
      const y0 = lerp(PAGEY - lowest(thinStack(sheetAt(23), KAP), yawM(YAW0)), PAGEY + HOVER, lift);
      if (st.k === 'one') {
        if (st.a === 7) {
          const F = flatOn(sheetAt(7 + (1 - u)), 1),
            low = lowest(F, yawM(YAW0));
          return { F, yaw: YAW0, o: [CX0, PAGEY + 3e-3 - low, CZ0], flat: u >= 1 };
        }
        return { F: thinStack(sheetAt(st.a + (1 - u)), KAP), yaw: YAW0, o: [CX0, y0, CZ0] };
      }
      if (st.k === 'pair')
        return {
          F: thinStack(sheetPair(st.a, st.b, 1 - smooth(u)), KAP),
          yaw: YAW0,
          o: [CX0, y0, CZ0],
        };
      const e = smooth(u);
      return {
        F: flatOn(sheetAt(7), 1),
        yaw: lerp(YAW0, ENDYAW, e),
        o: [lerp(CX0, PL.t[0], e), PAGEY + 3e-3, lerp(CZ0, PL.t[2], e)],
        flat: true,
      };
    }
    return {
      paperNow,
      sheetAt,
      sheetPair,
      thinStack,
      flatOn,
      craneWings,
      drawFlat,
      drawSheet,
      place,
      yawM,
      shadowPolys,
      drawLeaf,
      nightRoom,
      panesOn,
      VH,
      PAGEY,
      LM,
      creaseInk,
      CRS,
    };
  })();
  return {
    canvas,
    pen,
    pencil,
    lines,
    compass,
    cross,
    dim,
    arrow,
    hatch,
    spot,
    stipple,
    flowLines,
    dot,
    PAPER,
    PAPERW,
    INK,
    PENCIL,
    GOLD,
    rng,
    h01,
    noise,
    fbm,
    rgb,
    mixc,
    shade,
    tint,
    ellipse,
    spline,
    close,
    lerpPts,
    resample,
    pathOf,
    inPoly,
    along,
    bbox,
    xf,
    layer,
    drawLayer,
    cam,
    ground,
    finishGrain,
    memo,
    begin: (frame, dark = false, scale = 1) => {
      FRAME = frame | 0;
      KEY = 0;
      UNDRAW = null;
      BOIL = FRAME >> 1;
      DARKSCENE = dark;
      if (SCALE !== scale) {
        LAYERS.clear();
        SCALE = scale;
      }
      evictLayers();
    },
    mark: (n) => {
      KEY = n;
    },
    unwind: (x, y, u, e) => {
      UNDRAW = u > 0 ? { x, y, u, e } : null;
    },
    NIGHT,
    dotGrid,
    filmColor,
    hexCells,
    hexPath,
    isolines,
    room,
    ROOMV,
    LIGHT,
    coverCrane,
    craneFaces,
    placeFaces,
    drawPaper,
    paperAt,
    FD,
    CR,
    foldT,
    FOLDS,
    CREASES,
    paperShadow,
    paperProject,
    paperBounds,
    PETAL_AT,
    sky,
    river,
    home,
  };
}
export { createHand };
