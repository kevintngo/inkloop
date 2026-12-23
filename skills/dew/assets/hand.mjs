// Inkloop · dew. See references/drawing.md for coordinates and controls.
// dew.mjs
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
    BPM = 100,
    SPB = 60 / BPM,
    BEATS = 44;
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
    NIGHT = [13, 14, 30],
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
  const TOTAL_B = 45,
    TOTALF = Math.round(b2f(TOTAL_B));
  function scene(name, b0, b1, draw, o = {}) {
    const sc = {
      name,
      b0,
      b1,
      f0: Math.round(b2f(b0)),
      f1: Math.round(b2f(b1)),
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
  function evictLayers() {
    for (const [k, L] of LAYERS) if (Math.abs(FRAME - L.used) > 60) LAYERS.delete(k);
    if (LAYERS.size > 48) {
      const arr = [...LAYERS.entries()].sort(
        (a, b) => Math.abs(FRAME - b[1].used) - Math.abs(FRAME - a[1].used),
      );
      for (let i = 0; i < arr.length - 40; i++) LAYERS.delete(arr[i][0]);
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
      c.fillStyle = `rgba(210,214,240,${(0.05 + R() * 0.22).toFixed(3)})`;
      c.fillRect(x, y, s, s);
    }
    c.strokeStyle = 'rgba(200,204,236,.07)';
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
  const FLYC = {
    pale: [236, 230, 214],
    tan: TAN,
    band: BAND,
    paleBand: [206, 196, 178],
    leg: [128, 90, 54],
    vein: [70, 54, 42],
    eye: EYE,
    eyeD: [128, 18, 22],
    eyeL: [250, 150, 120],
    pupil: [52, 8, 14],
    hair: [36, 26, 22],
  };
  const FLY_T = (o) => {
    const s = o.s,
      rot = o.rot || 0,
      co = Math.cos(rot),
      sn = Math.sin(rot),
      X = o.x,
      Y = o.y;
    return {
      s,
      rot,
      f: (p) => [X + (p[0] * co - p[1] * sn) * s, Y + (p[0] * sn + p[1] * co) * s],
      fa: (P) => P.map((p) => [X + (p[0] * co - p[1] * sn) * s, Y + (p[0] * sn + p[1] * co) * s]),
      inv: (x, y) => {
        const dx = (x - X) / s,
          dy = (y - Y) / s;
        return [dx * co + dy * sn, -dx * sn + dy * co];
      },
    };
  };
  const FLYP = (() => {
    const head = spline(
      [
        [0, -0.5],
        [0.075, -0.494],
        [0.13, -0.472],
        [0.158, -0.425],
        [0.146, -0.372],
        [0.095, -0.338],
        [0, -0.328],
        [-0.095, -0.338],
        [-0.146, -0.372],
        [-0.158, -0.425],
        [-0.13, -0.472],
        [-0.075, -0.494],
      ],
      true,
      5,
    );
    const thorax = spline(
      [
        [0, -0.352],
        [0.092, -0.34],
        [0.142, -0.292],
        [0.154, -0.2],
        [0.134, -0.105],
        [0.084, -0.052],
        [0, -0.04],
        [-0.084, -0.052],
        [-0.134, -0.105],
        [-0.154, -0.2],
        [-0.142, -0.292],
        [-0.092, -0.34],
      ],
      true,
      5,
    );
    const scut = ellipse(0, -0.058, 0.082, 0.05, 0, 28);
    const aw = (y) => {
      const t = clamp((y + 0.075) / 0.575);
      return 0.156 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.68))), 0.72);
    };
    const R = [],
      Lf = [];
    for (let i = 0; i <= 34; i++) {
      const y = -0.075 + (0.575 * i) / 34;
      R.push([aw(y), y]);
      Lf.push([-aw(y), y]);
    }
    const abdomen = R.concat(Lf.reverse());
    const lead = (u) => 0.018 + 0.15 * Math.sqrt(Math.max(0, Math.sin(Math.PI * (0.07 + 0.93 * u)))),
      trail = (u) =>
        -(0.028 + 0.25 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(clamp(u), 0.85))), 0.8));
    const top = [],
      bot = [];
    for (let i = 0; i <= 28; i++) {
      const u = 0.012 + (0.988 * i) / 28;
      top.push([u, lead(u)]);
      bot.push([u, trail(u)]);
    }
    const wing = chaikin(top.concat([[1.012, -6e-3]], bot.reverse()), true, 2);
    const V = (pts, w = 1) => ({ P: spline(pts, false, 6), w });
    const veins = [
      V(
        [
          [0.015, 0.012],
          [0.12, 0.075],
          [0.3, 0.14],
          [0.5, 0.162],
          [0.7, 0.142],
          [0.86, 0.098],
          [0.955, 0.052],
        ],
        1.7,
      ),
      // costa
      V(
        [
          [0.03, 0.01],
          [0.14, 0.07],
          [0.26, 0.12],
          [0.37, 0.15],
        ],
        1,
      ),
      // L1
      V(
        [
          [0.13, 0.016],
          [0.32, 0.056],
          [0.56, 0.104],
          [0.8, lead(0.8) - 4e-3],
        ],
        1.05,
      ),
      // L2
      V(
        [
          [0.07, 0],
          [0.35, 0.02],
          [0.66, 0.022],
          [0.995, -4e-3],
        ],
        1.1,
      ),
      // L3
      V(
        [
          [0.07, -0.02],
          [0.35, -0.058],
          [0.66, -0.078],
          [0.93, trail(0.93) + 4e-3],
        ],
        1.05,
      ),
      // L4
      V(
        [
          [0.06, -0.04],
          [0.3, -0.118],
          [0.5, -0.176],
          [0.665, trail(0.665) + 4e-3],
        ],
        1,
      ),
      // L5
      V(
        [
          [0.035, -0.05],
          [0.14, -0.11],
          [0.22, -0.14],
        ],
        0.7,
      ),
      // L6
      V(
        [
          [0.4, 0.019],
          [0.41, -0.062],
        ],
        0.95,
      ),
      // anterior crossvein
      V(
        [
          [0.57, -0.079],
          [0.6, -0.198],
        ],
        0.95,
      ),
      // posterior crossvein
    ];
    const cells = hexCells(0.066, 0.082, 0.0106)
      .map((c) => ({ ...c, k: c.d + ((c.a + Math.PI) / TAU) * 0.09 }))
      .sort((a, b) => a.k - b.k);
    const eggP = spline(
      [
        [0, -0.5],
        [0.13, -0.46],
        [0.19, -0.3],
        [0.2, 0],
        [0.18, 0.3],
        [0.12, 0.46],
        [0, 0.5],
        [-0.11, 0.46],
        [-0.17, 0.3],
        [-0.185, 0],
        [-0.18, -0.3],
        [-0.12, -0.46],
      ],
      true,
      5,
    );
    return { head, thorax, scut, abdomen, aw, wing, lead, trail, veins, cells, eggP };
  })();
  function wingIso() {
    return memo('wingIso', () => {
      const field = (u, v) =>
        0.16 +
        0.62 * u +
        0.1 * Math.sin(v * 18 + u * 5) +
        0.22 * (fbm(u * 3.1, v * 6.3, 23, 3) - 0.5) -
        0.35 * Math.abs(v + 0.05);
      const levels = [];
      for (let l = 0.06; l < 0.95; l += 0.042) levels.push(l);
      const segs = isolines(field, 0, -0.3, 1.02, 0.2, 0.011, levels);
      return segs.map((S, i) => ({
        col: filmColor(0.18 + levels[i] * 0.9),
        segs: S.filter((s) => inPoly(FLYP.wing, (s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2)),
      }));
    });
  }
  const vivid = (c, k = 1.9) => {
    const m = (c[0] + c[1] + c[2]) / 3;
    return [
      clamp(m + (c[0] - m) * k, 0, 255),
      clamp(m + (c[1] - m) * k, 0, 255),
      clamp(m + (c[2] - m) * k, 0, 255),
    ];
  };
  function bodyFlow(fine) {
    return memo('bodyFlow' + fine, () => {
      const sep = fine ? 0.0105 : 0.02;
      const th = flowLines(FLYP.thorax, (x, y) => Math.atan2(y + 0.2, x) + Math.PI / 2 + 0.25, {
        sep,
        step: sep * 0.4,
        min: sep * 2,
        seed: 5,
      });
      const ab = flowLines(FLYP.abdomen, (x, y) => 0.05 * Math.sin(y * 30) + x * (0.9 + y), {
        sep,
        step: sep * 0.4,
        min: sep * 2,
        seed: 6,
      });
      const hd = flowLines(FLYP.head, (x, y) => Math.atan2(y + 0.41, x) + Math.PI / 2, {
        sep: sep * 1.1,
        step: sep * 0.4,
        min: sep * 2,
        seed: 7,
      });
      return { th, ab, hd };
    });
  }
  function wingMap(side, phi, un, age, seedK) {
    const hx = side * 0.118,
      hy = -0.225,
      dx = side * Math.sin(phi),
      dy = Math.cos(phi),
      nx = side > 0 ? dy : -dy,
      ny = side > 0 ? -dx : dx,
      L = 0.72;
    const su = lerp(0.3, 1, un),
      sv = lerp(0.28, 1, un),
      cr = 1 - un;
    return (p) => {
      let u = p[0] * su,
        v = p[1] * sv;
      if (cr > 0) {
        u += cr * 0.05 * (noise(p[0] * 7, p[1] * 9, seedK) - 0.5);
        v += cr * 0.08 * (noise(p[0] * 9 + 3, p[1] * 7, seedK + 1) - 0.5);
      }
      return [hx + dx * u * L + nx * v * L, hy + dy * u * L + ny * v * L];
    };
  }
  function frayWing(P, age, side) {
    if (age <= 0) return P;
    return P.map((p, i) => {
      const h = h01(i, side > 0 ? 1 : 2, 77);
      if (h < age * 0.55 && p[0] > 0.35) {
        const k = age * (0.04 + 0.1 * h01(i, 5, 78));
        return [p[0] - k * 0.4, p[1] * (1 - k * 2.2)];
      }
      return p;
    });
  }
  function drawFly(g, o) {
    const s = o.s;
    if (s <= 1) return;
    const T = FLY_T(o),
      prog = o.prog ?? 1,
      det = o.detail ?? clamp((s - 70) / 380),
      tan = o.tan ?? 1,
      dark = !!o.dark;
    const P = (a, b) => ramp(prog, a, b);
    const inkC = o.ink || (dark ? [236, 232, 250] : INK);
    const bodyC = mixc(FLYC.pale, FLYC.tan, tan),
      bandC = mixc(FLYC.paleBand, FLYC.band, tan),
      legC = mixc([196, 186, 168], FLYC.leg, tan);
    const lw = Math.max(0.7, s * 34e-4) * (o.lw ?? 1),
      op = dark ? 'source-over' : 'multiply';
    const ph = o.beat,
      flying = ph !== void 0 && ph !== null;
    const gd = o.guides ?? 0;
    if (gd > 0 && s > 60) {
      const ga = 0.55 * gd,
        gp = P(0, 0.18);
      pencil(
        g,
        T.fa([
          [0, -0.62],
          [0, 0.62],
        ]),
        { a: ga, prog: gp, col: o.pencil },
      );
      for (const [cx, cy, rx, ry] of [
        [0, -0.415, 0.16, 0.09],
        [0, -0.2, 0.155, 0.16],
        [0, 0.2, 0.16, 0.3],
      ])
        pencil(g, T.fa(ellipse(cx, cy, rx, ry, 0, 40)), {
          a: ga * 0.8,
          prog: gp,
          closed: true,
          over: 0,
          col: o.pencil,
        });
      for (const sd of [-1, 1]) {
        pencil(g, T.fa(ellipse(sd * 0.105, -0.418, 0.075, 0.09, 0, 30)), {
          a: ga * 0.7,
          prog: gp,
          closed: true,
          over: 0,
          col: o.pencil,
        });
        const hp = T.f([sd * 0.118, -0.225]);
        cross(g, hp[0], hp[1], Math.max(3, s * 0.012), { a: ga, col: o.pencil });
      }
      pencil(
        g,
        T.fa([
          [-0.3, -0.225],
          [0.3, -0.225],
        ]),
        { a: ga * 0.6, prog: gp, col: o.pencil },
      );
    }
    if (o.shadow !== false && !dark && !flying && P(0.1, 0.3) > 0) {
      const sh = o.shadowOff || [0.035, 0.05],
        SP = T.fa(ellipse(sh[0], sh[1] + 0.02, 0.2, 0.47, 0, 30));
      hatch(g, SP, {
        sp: Math.max(3.2, s * 9e-3),
        ang: 0.95,
        w: Math.max(0.6, s * 16e-4),
        col: [70, 52, 40],
        a: Math.min(0.8, 0.36 * (o.shadowA ?? 1)) * P(0.1, 0.3),
        st: Math.max(4, s * 0.01),
        jit: 0.6,
        tone: (x, y) => {
          const q = T.inv(x, y);
          return 1 - Math.hypot((q[0] - sh[0]) / 0.2, (q[1] - sh[1] - 0.02) / 0.47) * 0.55;
        },
      });
    }
    const legP = P(0.08, 0.32);
    if (legP > 0) {
      const pose = o.legs || 'stand',
        wp = o.legPhase || 0;
      const LEG = [
        { b: [0.065, -0.3], L: [0.12, 0.13, 0.12], st: [-0.8, -1.1, -1.25], tk: [0.35, 1.2, 1.5] },
        { b: [0.095, -0.215], L: [0.14, 0.15, 0.13], st: [-0.15, 0.3, 0.5], tk: [0.75, 1.35, 1.55] },
        { b: [0.085, -0.13], L: [0.16, 0.17, 0.15], st: [0.5, 0.95, 1.15], tk: [1, 1.45, 1.6] },
      ];
      for (const sd of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const l = LEG[i],
            tuck = pose === 'tuck' ? 1 : (o.tuck ?? 0),
            grp = (i + (sd > 0 ? 0 : 1)) % 2,
            sw = pose === 'walk' ? 0.24 * Math.sin(TAU * wp + grp * Math.PI) : 0,
            lift = pose === 'walk' ? Math.max(0, Math.sin(TAU * wp + grp * Math.PI)) : 0;
          let ang = l.st.map((a, j) => lerp(a, l.tk[j], tuck) + sw * (j === 0 ? 1 : 0.6)),
            Ls = l.L.map((v) => v * lerp(1, 0.62, tuck) * (1 - lift * 0.08));
          if (sd < 0) ang = ang.map((a) => Math.PI - a);
          const pts = [[sd * l.b[0], l.b[1]]];
          for (let j = 0; j < 3; j++) {
            const q = pts[j];
            pts.push([q[0] + Math.cos(ang[j]) * Ls[j], q[1] + Math.sin(ang[j]) * Ls[j]]);
          }
          const W2 = T.fa(pts);
          pen(g, W2.slice(0, 2), {
            w: lw * 3.5,
            col: shade(legC, 0.45),
            prog: legP,
            taper: 0.02,
            land: 0,
          });
          pen(g, W2.slice(1, 3), {
            w: lw * 2.7,
            col: shade(legC, 0.45),
            prog: legP,
            taper: 0.02,
            land: 0,
          });
          pen(g, W2.slice(2, 4), {
            w: lw * 1.8,
            col: shade(legC, 0.5),
            prog: legP,
            taper: 0.25,
            land: 0,
          });
          if (det > 0.25 && legP >= 1) {
            pen(g, W2.slice(0, 3), { w: lw * 0.9, col: tint(legC, 0.25), a: 0.8, wob: 0.3 });
            const segs = [];
            for (let k = 1; k < 5; k++) {
              const t = k / 5,
                x = lerp(pts[2][0], pts[3][0], t),
                y = lerp(pts[2][1], pts[3][1], t),
                a2 = ang[2] + Math.PI / 2;
              segs.push(
                T.fa([
                  [x - Math.cos(a2) * 8e-3, y - Math.sin(a2) * 8e-3],
                  [x + Math.cos(a2) * 8e-3, y + Math.sin(a2) * 8e-3],
                ]),
              );
            }
            const e = pts[3],
              a = ang[2];
            for (const k of [-1, 1])
              segs.push(
                T.fa([e, [e[0] + Math.cos(a + k * 0.8) * 0.014, e[1] + Math.sin(a + k * 0.8) * 0.014]]),
              );
            if (det > 0.5)
              for (let k = 1; k < 7; k++) {
                const t = k / 7,
                  x = lerp(pts[1][0], pts[2][0], t),
                  y = lerp(pts[1][1], pts[2][1], t),
                  a2 = ang[1] - sd * 0.9;
                segs.push(
                  T.fa([
                    [x, y],
                    [x + Math.cos(a2) * 0.018, y + Math.sin(a2) * 0.018],
                  ]),
                );
              }
            lines(g, segs, { w: lw * 0.7, col: FLYC.hair, a: 0.85, jit: 0.3 });
            if (o.male && i === 0) {
              const c = [lerp(pts[2][0], pts[3][0], 0.2), lerp(pts[2][1], pts[3][1], 0.2)];
              pen(g, T.fa([c, [c[0] + sd * 0.012, c[1] + 6e-3]]), { w: lw * 2.4, col: FLYC.hair });
            }
          }
        }
    }
    if (det > 0.2)
      for (const sd of [-1, 1]) {
        const a = T.f([sd * 0.1, -0.1]),
          b = T.f([sd * 0.135, -0.055]);
        pen(g, [a, b], { w: lw * 0.9, col: inkC, prog: P(0.2, 0.3) });
        if (P(0.2, 0.3) >= 1) {
          dot(g, b[0], b[1], Math.max(1, s * 9e-3), mixc(bodyC, [250, 240, 220], 0.3));
          pen(g, ellipse(b[0], b[1], s * 9e-3, s * 9e-3, 0, 12).concat([[b[0] + s * 9e-3, b[1]]]), {
            w: lw * 0.7,
            col: inkC,
            wob: 0.2,
          });
        }
      }
    const abP = P(0.2, 0.45);
    if (abP > 0) {
      const AB = T.fa(FLYP.abdomen);
      spot(g, AB, bodyC, { a: 0.92 * abP, op, mis: s * 4e-3 });
      const aw = FLYP.aw;
      for (let k = 0; k < 7; k++) {
        const y0 = -0.035 + k * 0.074,
          full = o.male && k >= 5,
          ya = full ? y0 + 6e-3 : y0 + 0.036,
          yb = y0 + 0.07;
        const R = [],
          Lf = [];
        for (let i = 0; i <= 8; i++) {
          const y = lerp(ya, yb, i / 8),
            w = aw(y) * 0.985;
          R.push([w, y + 0.01 * (1 - 0)]);
          Lf.push([-w, y]);
        }
        const band = R.concat(Lf.reverse()).map((p) => [
          p[0],
          p[1] + 0.012 * (1 - (p[0] / (aw(p[1]) || 1)) ** 2),
        ]);
        spot(g, T.fa(band), bandC, { a: (full ? 0.95 : 0.82) * abP, op, mis: s * 3e-3, wob: s * 2e-3 });
      }
      if (det > 0.15 && abP >= 1) {
        const F = bodyFlow(det > 0.55),
          lt = o.light || [-0.55, -0.83];
        const runs = [];
        for (const line of F.ab) {
          let run = null;
          const thr = h01(line.length, Math.round(line[0][1] * 999), 3) * 0.45 + 0.2;
          for (const p of line) {
            const nx = p[0] / (aw(p[1]) || 1),
              tone =
                0.25 + 0.55 * (nx * -lt[0] * 0.9) + 0.35 * ramp(p[1], -0.05, 0.5) + 0.2 * Math.abs(nx);
            if (tone > thr) {
              if (!run) {
                run = [];
                runs.push(run);
              }
              run.push(T.f(p));
            } else run = null;
          }
        }
        lines(
          g,
          runs.filter((r) => r.length > 1),
          { w: lw * 0.55, col: dark ? [20, 16, 30] : INK, a: 0.55, jit: 0.25 },
        );
        const segs = [];
        for (let k = 1; k < 7; k++) {
          const y = -0.035 + k * 0.074,
            w = aw(y),
            seg = [];
          for (let i = 0; i <= 10; i++) {
            const x = lerp(-w, w, i / 10);
            seg.push(T.f([x, y + 0.012 * (1 - (x / w) ** 2)]));
          }
          segs.push(seg);
        }
        lines(g, segs, { w: lw * 0.8, col: inkC, a: 0.8, jit: 0.3 });
        if (det > 0.5) {
          const hs = [];
          const R = rng(31);
          for (let i = 0; i < 120; i++) {
            const y = rr(R, -0.03, 0.46),
              w = aw(y) * 0.9,
              x = rr(R, -w, w),
              p = [x, y];
            hs.push(T.fa([p, [x + x * 0.08, y + 0.018]]));
          }
          lines(g, hs, { w: lw * 0.55, col: FLYC.hair, a: 0.7, jit: 0.2 });
        }
      }
      pen(g, close(AB), { w: lw * 1.25, col: inkC, prog: abP });
    }
    const wP = P(0.52, 0.9),
      veinP = Math.min(o.veins ?? 1, P(0.55, 0.85)),
      filmP = (o.film ?? 1) * P(0.7, 1),
      un = o.unfold ?? 1,
      age = o.age ?? 0;
    if (wP > 0) {
      const base = o.wings ?? 0;
      const phiOf = (sd) => {
        let w = sd > 0 ? (o.wingR ?? base) : (o.wingL ?? base);
        return lerp(0.13, 1.2, w);
      };
      const drawOne = (sd, phi, alpha, ghost) => {
        const M = wingMap(sd, phi, un, age, sd > 0 ? 11 : 12),
          map = (P2) => T.fa(P2.map(M));
        const outline = frayWing(FLYP.wing, age, sd);
        const WP = map(outline);
        const memC = un < 1 ? mixc([214, 212, 206], WING, un) : WING;
        spot(g, WP, memC, {
          a: (dark ? 0.14 : 0.2 + 0.4 * (1 - un)) * alpha * wP,
          op: dark ? 'screen' : 'multiply',
          mis: s * 3e-3,
          wob: s * 2e-3,
        });
        if (filmP > 0 && det > 0.1 && !ghost) {
          const iso = wingIso();
          g.save();
          g.beginPath();
          pathOf(g, WP);
          g.clip();
          for (const lv of iso) {
            if (!lv.segs.length) continue;
            lines(
              g,
              lv.segs.map((sg) => map(sg)),
              {
                w: lw * (det > 0.5 ? 0.85 : 1.2),
                col: vivid(lv.col, dark ? 1.5 : 2.1),
                a: (dark ? 0.75 : 0.6) * filmP * alpha * un,
                jit: 0.25,
              },
            );
          }
          g.restore();
        } else if (filmP > 0) {
          spot(g, WP, vivid(filmColor(0.5), 1.6), {
            a: 0.12 * filmP * alpha,
            op: dark ? 'screen' : 'multiply',
            mis: 0,
          });
        }
        if (veinP > 0) {
          for (const v of FLYP.veins) {
            pen(g, map(v.P), {
              w: lw * v.w * (ghost ? 0.7 : 1),
              col: dark ? [220, 210, 230] : FLYC.vein,
              a: alpha,
              prog: veinP,
              wob: s * 12e-4,
              taper: 0.2,
              land: 0.1,
            });
          }
        }
        pen(g, close(WP), {
          w: lw * 0.75,
          col: dark ? [210, 210, 236] : FLYC.vein,
          a: 0.75 * alpha,
          prog: wP,
          wob: s * 15e-4,
          taper: 0,
          land: 0,
        });
        if (det > 0.45 && !ghost && wP >= 1) {
          const hs = [];
          const o2 = resample(outline, 0.03);
          for (let i = 0; i < o2.length; i++) {
            const p = o2[i];
            if (p[1] > 0 || p[0] < 0.1) continue;
            const q = [p[0] + 4e-3, p[1] - 0.022];
            hs.push(map([p, q]));
          }
          lines(g, hs, { w: lw * 0.5, col: FLYC.vein, a: 0.6 * alpha, jit: 0.2 });
        }
      };
      if (flying) {
        const amp = o.stroke ?? 1,
          phiAt = (q) => lerp(0.25, 1.85, (0.5 - 0.5 * Math.cos(TAU * q)) * amp + (1 - amp) * 0.5);
        for (const sd of [-1, 1]) {
          const fan = [T.f([sd * 0.118, -0.225])];
          for (let i = 0; i <= 16; i++) {
            const q = phiAt((0.5 * i) / 16),
              M = wingMap(sd, q, 1, 0, 0);
            fan.push(T.f(M([0.92, 0])));
          }
          spot(g, fan, vivid(filmColor(0.4), 1.4), {
            a: 0.05 * wP,
            op: dark ? 'screen' : 'multiply',
            mis: 0,
            wob: 0,
          });
          if (det > 0.1) {
            let i = 0;
            for (let r = 0.3; r <= 0.95; r += 0.08, i++) {
              const arc = [];
              for (let j = 0; j <= 16; j++) {
                const M = wingMap(sd, phiAt((0.5 * j) / 16), 1, 0, 0);
                arc.push(T.f(M([r, -0.02])));
              }
              lines(g, [arc], {
                w: lw * 0.9,
                col: vivid(filmColor(0.22 + i * 0.085), 2.1),
                a: 0.45 * wP,
                jit: 0.3,
              });
            }
          }
          for (let k = 3; k >= 1; k--) drawOne(sd, phiAt(ph - k * 0.06), 0.18 / k, true);
          drawOne(sd, phiAt(ph), 0.9, false);
        }
      } else {
        drawOne(-1, phiOf(-1), 1, false);
        drawOne(1, phiOf(1), 1, false);
        if (o.sing) {
          const q = phiOf(1);
          for (let k = 1; k <= 2; k++)
            drawOne(1, q + k * 0.05 * Math.sin(o.sing * TAU * 6), 0.22 / k, true);
        }
      }
    }
    const thP = P(0.3, 0.55);
    if (thP > 0) {
      const TH = T.fa(FLYP.thorax),
        SC = T.fa(FLYP.scut);
      spot(g, TH, bodyC, { a: 0.95 * thP, op, mis: s * 4e-3 });
      spot(g, SC, shade(bodyC, 0.06), { a: 0.95 * thP, op, mis: s * 3e-3 });
      for (const x of [-0.05, 0.05])
        spot(g, T.fa(ellipse(x, -0.2, 0.02, 0.11, 0, 16)), shade(bodyC, 0.12), {
          a: 0.35 * thP * tan,
          op,
          mis: 0,
        });
      if (det > 0.15 && thP >= 1) {
        const F = bodyFlow(det > 0.55),
          lt = o.light || [-0.55, -0.83];
        const runs = [];
        for (const line of F.th) {
          let run = null;
          const thr = h01(line.length, Math.round(line[0][0] * 999), 4) * 0.4 + 0.25;
          for (const p of line) {
            const d = [p[0] / 0.15, (p[1] + 0.2) / 0.16],
              tone = 0.35 + 0.5 * (d[0] * -lt[0] + d[1] * -lt[1]) + 0.3 * Math.hypot(d[0], d[1]) ** 3;
            if (tone > thr) {
              if (!run) {
                run = [];
                runs.push(run);
              }
              run.push(T.f(p));
            } else run = null;
          }
        }
        lines(
          g,
          runs.filter((r) => r.length > 1),
          { w: lw * 0.55, col: dark ? [20, 16, 30] : INK, a: 0.55, jit: 0.25 },
        );
        if (det > 0.4) {
          const hs = [];
          for (const x of [-0.1, -0.075, -0.05, -0.025, 0, 0.025, 0.05, 0.075, 0.1])
            for (let y = -0.325; y < -0.07; y += 0.022) {
              const yy = y + h01(x * 99, y * 99, 5) * 0.01,
                xx = x + (h01(x * 99, y * 99, 6) - 0.5) * 0.01;
              if (!inPoly(FLYP.thorax, xx, yy)) continue;
              hs.push(
                T.fa([
                  [xx, yy],
                  [xx + xx * 0.03, yy + 0.011],
                ]),
              );
            }
          lines(g, hs, { w: lw * 0.7, col: FLYC.hair, a: 0.75, jit: 0.15 });
        }
        const big = [
          [0.05, -0.25, 0.07, 0.12],
          [0.05, -0.14, 0.075, 0.1],
          [0.035, -0.08, 0.085, 0.04],
          [0.065, -0.06, 0.08, 0.22],
          [0.125, -0.3, 0.05, 0.7],
          [0.14, -0.22, 0.055, 0.55],
        ];
        for (const [x, y, L, sp] of big)
          for (const sd of [-1, 1]) {
            const a = Math.PI / 2 - sd * sp;
            const pts = [
              [sd * x, y],
              [sd * x + Math.cos(a) * L * 0.5 + sd * 5e-3, y + Math.sin(a) * L * 0.5],
              [sd * x + Math.cos(a) * L, y + Math.sin(a) * L],
            ];
            pen(g, T.fa(pts), { w: lw * 1.05, col: FLYC.hair, taper: 0.6, land: 0.4, wob: 0.15 });
          }
      }
      pen(g, close(TH), { w: lw * 1.3, col: inkC, prog: thP });
      pen(g, close(SC), { w: lw * 1, col: inkC, prog: thP });
    }
    const hdP = P(0.4, 0.62);
    if (hdP > 0) {
      const HD = T.fa(FLYP.head);
      spot(g, HD, mixc(bodyC, [190, 150, 100], 0.25), { a: 0.95 * hdP, op, mis: s * 3e-3 });
      if (det > 0.3 && hdP >= 1) {
        spot(
          g,
          T.fa(
            spline(
              [
                [0, -0.49],
                [0.045, -0.47],
                [0.05, -0.38],
                [0, -0.345],
                [-0.05, -0.38],
                [-0.045, -0.47],
              ],
              true,
              3,
            ),
          ),
          [236, 196, 130],
          { a: 0.5, op, mis: 0 },
        );
        for (const [x, y] of [
          [0, -0.43],
          [-0.016, -0.405],
          [0.016, -0.405],
        ]) {
          const c = T.f([x, y]);
          dot(g, c[0], c[1], Math.max(0.8, s * 6e-3), [150, 40, 30], 0.9);
        }
        for (const [x, y, a, L] of [
          [0.03, -0.46, -1.9, 0.045],
          [0.045, -0.4, -0.7, 0.05],
          [0.075, -0.35, 1.3, 0.045],
          [0.02, -0.415, -1.3, 0.04],
        ])
          for (const sd of [-1, 1]) {
            const aa = sd > 0 ? a : Math.PI - a;
            pen(
              g,
              T.fa([
                [sd * x, y],
                [sd * x + Math.cos(aa) * L * 0.5, y + Math.sin(aa) * L * 0.5 + 4e-3],
                [sd * x + Math.cos(aa) * L, y + Math.sin(aa) * L],
              ]),
              { w: lw * 1, col: FLYC.hair, taper: 0.6, land: 0.3, wob: 0.2 },
            );
          }
      }
      pen(g, close(HD), { w: lw * 1.2, col: inkC, prog: hdP });
      const anP = P(0.5, 0.66);
      if (anP > 0)
        for (const sd of [-1, 1]) {
          const seg = T.fa(ellipse(sd * 0.05, -0.505, 0.02, 0.028, sd * 0.4, 14));
          spot(g, seg, [214, 160, 90], { a: 0.9 * anP, op, mis: 0 });
          pen(g, close(seg), { w: lw * 0.8, col: inkC, prog: anP });
          const ar = [
            [sd * 0.062, -0.52],
            [sd * 0.085, -0.56],
            [sd * 0.105, -0.6],
          ];
          pen(g, T.fa(ar), { w: lw * 0.8, col: inkC, prog: anP, taper: 0.4 });
          if (det > 0.35 && anP >= 1) {
            const hs = [];
            for (let k = 1; k < 7; k++) {
              const t = k / 7,
                x = lerp(ar[0][0], ar[2][0], t),
                y = lerp(ar[0][1], ar[2][1], t),
                up = k % 2 ? 1 : -1,
                L = 0.018 * (1 - t * 0.5);
              hs.push(
                T.fa([
                  [x, y],
                  [x + sd * L * 0.4 - up * L * 0.3, y - L * 0.6 + up * L * 0.2],
                ]),
              );
            }
            lines(g, hs, { w: lw * 0.6, col: inkC, a: 0.9, jit: 0.1 });
          }
        }
      const eyP = P(0.46, 0.72) * (o.eye ?? 1);
      for (const sd of [-1, 1]) {
        const cx = sd * 0.105,
          cy = -0.418,
          rot = -sd * 0.18,
          co = Math.cos(rot),
          sn = Math.sin(rot);
        const EP = T.fa(ellipse(cx, cy, 0.066, 0.082, rot, 40));
        if (det < 0.3) {
          spot(g, EP, FLYC.eye, { a: 0.95 * Math.min(1, eyP * 1.5), op, mis: s * 3e-3 });
          pen(g, close(EP), { w: lw, col: inkC, prog: hdP });
          continue;
        }
        const cells = FLYP.cells,
          n = Math.floor(cells.length * clamp(eyP)),
          ua = UNDRAW ? 1 - UNDRAW.u : 1,
          r = (0.0106 / Math.sqrt(3)) * 0.93 * s * (UNDRAW ? 1 - UNDRAW.e * 0.6 : 1),
          hr = T.rot + rot,
          U1 = (p) => (UNDRAW ? undrawPts([p])[0] : p);
        spot(g, EP, shade(FLYC.eye, 0.35), { a: 0.35 * hdP, op, mis: 0 });
        const bins = [[], [], [], [], []];
        const hl = [cx - sd * 0.02, cy - 0.035],
          pp = [cx + sd * 8e-3, cy + 0.012];
        for (let i = 0; i < n; i++) {
          const c = cells[i],
            lx = cx + c.x * co - c.y * sn,
            ly = cy + c.x * sn + c.y * co;
          const dh = Math.hypot(lx - hl[0], ly - hl[1]),
            dp = Math.hypot(lx - pp[0], ly - pp[1]);
          const b = dp < 0.013 ? 4 : dh < 0.022 ? 3 : dh < 0.034 ? 2 : h01(i, sd + 3, 9) < 0.3 ? 1 : 0;
          bins[b].push(U1(T.f([lx, ly])));
        }
        const cols = [FLYC.eye, FLYC.eyeD, mixc(FLYC.eye, FLYC.eyeL, 0.45), FLYC.eyeL, FLYC.pupil];
        for (let b = 0; b < 5; b++) {
          if (!bins[b].length) continue;
          g.beginPath();
          for (const c of bins[b]) hexPath(g, c[0], c[1], r, hr);
          g.fillStyle = rgb(cols[b], 0.95 * ua);
          g.fill();
        }
        if (det > 0.45) {
          g.beginPath();
          for (let i = 0; i < cells.length; i++) {
            const c = cells[i],
              lx = cx + c.x * co - c.y * sn,
              ly = cy + c.x * sn + c.y * co,
              w = U1(T.f([lx, ly]));
            hexPath(g, w[0], w[1], r * 1.04, hr);
          }
          g.strokeStyle = rgb(eyP > 0 ? [70, 10, 14] : inkC, (eyP > 0 ? 0.55 : 0.3) * ua);
          g.lineWidth = Math.max(0.35, lw * 0.35);
          g.stroke();
        }
        pen(g, close(EP), { w: lw * 1.15, col: inkC, prog: hdP });
      }
    }
    return T;
  }
  function drawEgg(g, o) {
    const T = FLY_T(o),
      s = o.s,
      prog = o.prog ?? 1,
      dark = !!o.dark,
      lw = Math.max(0.8, s * 6e-3) * (o.lw ?? 1);
    const P = T.fa(FLYP.eggP),
      ink = o.ink || (dark ? [200, 220, 255] : INK);
    if (o.guides) {
      pencil(
        g,
        T.fa([
          [0, -0.66],
          [0, 0.62],
        ]),
        { a: 0.5 * o.guides, prog: ramp(prog, 0, 0.3) },
      );
      pencil(g, T.fa(ellipse(0, 0, 0.21, 0.52, 0, 40)), {
        a: 0.4 * o.guides,
        closed: true,
        over: 0,
        prog: ramp(prog, 0, 0.35),
      });
    }
    if (!dark)
      spot(g, P, o.fill || [250, 246, 234], {
        a: 0.9 * ramp(prog, 0.3, 0.6),
        op: 'source-over',
        mis: s * 4e-3,
      });
    else spot(g, P, [30, 34, 70], { a: 0.6 * ramp(prog, 0.3, 0.6), op: 'source-over', mis: 0 });
    if (ramp(prog, 0.45, 0.8) > 0 && (o.chorion ?? 1) > 0) {
      const cells = memo('eggCells', () => hexCells(0.19, 0.49, 0.042));
      const segs = [];
      for (const c of cells)
        if (inPoly(FLYP.eggP, c.x, c.y) && c.d < 0.93) {
          const hx = [];
          for (let i = 0; i <= 6; i++) {
            const a = (i / 6) * TAU + Math.PI / 6;
            hx.push(T.f([c.x + Math.cos(a) * 0.024, c.y + Math.sin(a) * 0.024]));
          }
          segs.push(hx);
        }
      lines(g, segs, {
        w: lw * 0.4,
        col: ink,
        a: (dark ? 0.18 : 0.22) * (o.chorion ?? 1),
        prog: ramp(prog, 0.45, 0.8),
        jit: 0.3,
      });
    }
    pen(g, close(P), { w: lw * 1.2, col: ink, prog: ramp(prog, 0.1, 0.55) });
    for (const sd of [-1, 1]) {
      const F = spline(
          [
            [sd * 0.035, -0.44],
            [sd * 0.065, -0.52],
            [sd * 0.095, -0.59],
            [sd * 0.115, -0.64],
          ],
          false,
          6,
        ),
        fp = ramp(prog, 0.55, 0.9);
      pen(g, T.fa(F), { w: lw * 1.5, col: ink, prog: fp, taper: 0.1 });
      if (fp >= 1) {
        const pad = T.fa(ellipse(sd * 0.128, -0.69, 0.042, 0.07, sd * -0.3, 14));
        spot(g, pad, dark ? [120, 140, 220] : [236, 228, 206], {
          a: 0.8,
          op: dark ? 'screen' : 'multiply',
          mis: 0,
        });
        pen(g, close(pad), { w: lw * 0.8, col: ink });
      }
    }
    return { poly: P, T };
  }
  function drawLarva(g, o) {
    const C = resample(o.path, Math.max(2, plen(o.path) / 48)),
      n = C.length;
    if (n < 3) return null;
    const W2 = o.w,
      ph = o.phase || 0,
      prog = o.prog ?? 1,
      dark = !!o.dark,
      lw = Math.max(0.8, W2 * 0.07) * (o.lw ?? 1),
      ink = o.ink || (dark ? [210, 226, 255] : INK);
    const L = [],
      Rt = [],
      wd = [];
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        wv = 1 + 0.08 * Math.sin(TAU * (t * 3.2 - ph));
      const w = W2 * (0.3 + 0.7 * smooth(t / 0.2)) * (1 - 0.35 * smooth((t - 0.86) / 0.14)) * wv;
      wd.push(w);
      const [nx, ny] = normalAt(C, i);
      L.push([C[i][0] + nx * w, C[i][1] + ny * w]);
      Rt.push([C[i][0] - nx * w, C[i][1] - ny * w]);
    }
    const body = L.concat(Rt.slice().reverse());
    spot(g, body, o.fill || (dark ? [40, 50, 90] : [250, 247, 236]), {
      a: (dark ? 0.7 : 0.95) * ramp(prog, 0, 0.4),
      op: 'source-over',
      mis: W2 * 0.05,
    });
    if (!dark) {
      spot(g, Rt.concat(C.slice().reverse()), [200, 196, 180], {
        a: 0.25 * ramp(prog, 0, 0.4),
        op: 'multiply',
        mis: 0,
      });
    }
    if ((o.detail ?? 1) > 0.3 && prog > 0.4) {
      const gut = [];
      for (let i = Math.round(n * 0.15); i < n * 0.85; i++) {
        const [nx, ny] = normalAt(C, i);
        const off = wd[i] * 0.28 * Math.sin(i * 0.9 + 1);
        gut.push([C[i][0] + nx * off, C[i][1] + ny * off]);
      }
      pen(g, gut, { w: W2 * 0.22, col: o.gut || [226, 176, 70], a: 0.55, wob: 0.5, taper: 0.2 });
      for (const sd of [-1, 1]) {
        const tr = [];
        for (let i = Math.round(n * 0.08); i < n - 1; i++) {
          const [nx, ny] = normalAt(C, i);
          tr.push([C[i][0] + nx * wd[i] * 0.55 * sd, C[i][1] + ny * wd[i] * 0.55 * sd]);
        }
        pen(g, tr, { w: lw * 0.8, col: dark ? [180, 200, 255] : [150, 160, 176], a: 0.8, wob: 0.3 });
      }
    }
    const ringP = ramp(prog, 0.3, 0.8),
      rings = [],
      hooks = [];
    for (let k = 0; k < 11; k++) {
      const t = 0.12 + k * 0.074,
        i = Math.round(t * (n - 1));
      if (i <= 0 || i >= n - 1) continue;
      const [nx, ny] = normalAt(C, i),
        dx = -ny,
        dy = nx,
        w = wd[i],
        seg = [];
      for (let j = 0; j <= 6; j++) {
        const q = (j / 6) * 2 - 1;
        seg.push([
          C[i][0] + nx * w * q * 0.98 + dx * w * 0.18 * (1 - q * q),
          C[i][1] + ny * w * q * 0.98 + dy * w * 0.18 * (1 - q * q),
        ]);
      }
      rings.push(seg);
      if ((o.detail ?? 1) > 0.5)
        for (let j = 1; j < 6; j++) {
          const p = seg[j];
          hooks.push([p, [p[0] + dx * W2 * 0.08, p[1] + dy * W2 * 0.08]]);
        }
    }
    lines(g, rings, { w: lw * 0.8, col: ink, a: 0.7, prog: ringP, jit: 0.3 });
    if (hooks.length) lines(g, hooks, { w: lw * 0.5, col: ink, a: 0.55, prog: ringP, jit: 0.2 });
    pen(g, close(body), { w: lw * 1.3, col: ink, prog: ramp(prog, 0, 0.5) });
    if (prog > 0.5) {
      const h = C[0],
        a = Math.atan2(C[0][1] - C[2][1], C[0][0] - C[2][0]);
      for (const sd of [-1, 1])
        pen(
          g,
          [
            [h[0] - Math.cos(a) * W2 * 0.3, h[1] - Math.sin(a) * W2 * 0.3],
            [h[0] + Math.cos(a + sd * 0.5) * W2 * 0.12, h[1] + Math.sin(a + sd * 0.5) * W2 * 0.12],
          ],
          { w: lw * 1.4, col: [20, 16, 14], taper: 0.5 },
        );
      const tl = C[n - 1],
        b = Math.atan2(C[n - 1][1] - C[n - 3][1], C[n - 1][0] - C[n - 3][0]);
      for (const sd of [-1, 1]) {
        const p = [
          tl[0] + Math.cos(b + sd * 1.2) * W2 * 0.2,
          tl[1] + Math.sin(b + sd * 1.2) * W2 * 0.2,
        ];
        dot(g, p[0], p[1], Math.max(1, W2 * 0.09), [90, 60, 30]);
      }
    }
    return { body, C, wd };
  }
  function drawPupa(g, o) {
    const T = FLY_T(o),
      s = o.s,
      prog = o.prog ?? 1,
      tan = o.tan ?? 1,
      dark = !!o.dark,
      lw = Math.max(0.8, s * 6e-3) * (o.lw ?? 1),
      ink = o.ink || (dark ? [220, 210, 240] : INK);
    const col =
      tan < 0.5
        ? mixc([248, 242, 228], [214, 150, 70], tan * 2)
        : mixc([214, 150, 70], [124, 72, 36], (tan - 0.5) * 2);
    const shape = spline(
      [
        [0, -0.5],
        [0.14, -0.49],
        [0.2, -0.4],
        [0.215, -0.15],
        [0.21, 0.2],
        [0.185, 0.4],
        [0.1, 0.49],
        [0, 0.5],
        [-0.1, 0.49],
        [-0.185, 0.4],
        [-0.21, 0.2],
        [-0.215, -0.15],
        [-0.2, -0.4],
        [-0.14, -0.49],
      ],
      true,
      5,
    );
    const lidY = -0.36,
      hinge = [0.2, lidY],
      op = o.open ?? 0,
      la = -op * 1.35;
    const body = shape.filter((p) => p[1] >= lidY - 1e-3),
      lid = shape.filter((p) => p[1] < lidY);
    const rotL = (p) => {
      const dx = p[0] - hinge[0],
        dy = p[1] - hinge[1],
        c = Math.cos(la),
        sn = Math.sin(la);
      return [hinge[0] + dx * c - dy * sn, hinge[1] + dx * sn + dy * c];
    };
    const lidW = T.fa(lid.map(rotL)),
      bodyW = T.fa(body),
      whole = T.fa(shape);
    spot(g, op > 0 ? bodyW : whole, col, {
      a: 0.95 * ramp(prog, 0, 0.4),
      op: dark ? 'source-over' : 'multiply',
      mis: s * 4e-3,
    });
    if (op > 0) {
      spot(g, lidW, col, { a: 0.95, op: dark ? 'source-over' : 'multiply', mis: s * 4e-3 });
    }
    if (prog > 0.4) {
      const segs = [];
      for (let k = 1; k < 10; k++) {
        const y = lidY + 0.02 + k * 0.085;
        if (y > 0.46) break;
        const w = 0.21 * Math.sqrt(1 - Math.pow(Math.max(0, (y - 0.1) / 0.42), 4));
        const seg = [];
        for (let j = 0; j <= 8; j++) {
          const x = lerp(-w, w, j / 8);
          seg.push(T.f([x, y + 0.02 * (1 - (x / w) ** 2)]));
        }
        segs.push(seg);
      }
      lines(g, segs, { w: lw * 0.8, col: ink, a: 0.6, prog: ramp(prog, 0.4, 0.8) });
      if (tan > 0.3) {
        const R = rng(91);
        const st = [];
        for (let i = 0; i < Math.round(160 * (tan - 0.3)); i++) {
          const x = rr(R, -0.19, 0.19),
            y = rr(R, -0.33, 0.45);
          if (!inPoly(shape, x, y)) continue;
          const p = T.f([x, y]);
          st.push([p, [p[0] + 0.6, p[1] + 0.6]]);
        }
        lines(g, st, { w: lw * 0.9, col: shade(col, 0.5), a: 0.6, jit: 0.4 });
      }
    }
    pen(g, op > 0 ? bodyW : close(whole), { w: lw * 1.3, col: ink, prog: ramp(prog, 0, 0.5) });
    if (op > 0) pen(g, close(lidW), { w: lw * 1.3, col: ink });
    if (prog > 0.5)
      for (const sd of [-1, 1]) {
        const pts = [
            [sd * 0.08, -0.46],
            [sd * 0.12, -0.55],
            [sd * 0.16, -0.63],
          ],
          R2 = op > 0 ? rotL : (p) => p;
        const Wp = T.fa(pts.map(R2));
        pen(g, Wp, { w: lw * 2.4, col: shade(col, 0.5), taper: 0.15, land: 0.4 });
        const fs = [];
        for (let k = 0; k < 6; k++) {
          const a = -Math.PI / 2 + sd * (-0.2 + k * 0.22),
            e = [sd * 0.16, -0.63];
          fs.push(T.fa([e, [e[0] + Math.cos(a) * 0.045 * sd, e[1] + Math.sin(a) * 0.045]].map(R2)));
        }
        lines(g, fs, { w: lw * 1.3, col: shade(col, 0.55), a: 0.95, jit: 0.2 });
      }
    return { T, whole, body: bodyW, lid: lidW, inside: T.fa(ellipse(0, 0.04, 0.17, 0.4, 0, 40)) };
  }
  const PEACH_C = [248, 164, 104],
    PEACH_R = [226, 86, 86],
    PEACH_Y = [250, 204, 108];
  function peachSkin(g, o = {}) {
    const cx = o.cx ?? 820,
      cy = o.cy ?? 1320,
      r = o.r ?? 1e3,
      ripe = o.ripe ?? 0,
      la = o.light ?? -2.4;
    const P = ellipse(cx, cy, r, r * 0.97, 0, 160);
    const body = mixc(mixc(PEACH_C, [196, 120, 70], ripe * 0.7), [150, 92, 120], (o.dusk ?? 0) * 0.35);
    spot(g, P, body, { a: 0.93, mis: 3, wob: 2.5, step: 14, tooth: 0.3 });
    const hx = cx + Math.cos(la) * r * 0.82,
      hy = cy + Math.sin(la) * r * 0.82,
      mk = cx + ',' + cy + ',' + r + ',' + la.toFixed(2);
    g.save();
    g.beginPath();
    pathOf(g, P);
    g.clip();
    const bl = memo('blush' + mk, () => {
      const R = rng(61),
        segs = [],
        bx = cx + Math.cos(la + Math.PI) * r * 0.28,
        by = cy + Math.sin(la + Math.PI) * r * 0.22;
      for (let i = 0; i < 3e4; i++) {
        const x = rr(R, -40, W + 40),
          y = rr(R, -40, H + 40),
          e = Math.hypot(x - cx, y - cy) / r;
        if (e > 1) continue;
        const d = Math.hypot((x - bx) / (r * 1.05), (y - by) / (r * 0.8)),
          n = noise(x * 5e-3, y * 5e-3, 55),
          tone = clamp(1.35 - d * 1.2 + (n - 0.5) * 1.1);
        if (R() > tone * tone) continue;
        const an = -0.6 + (R() - 0.5) * 0.3 + (n - 0.5) * 0.5,
          L = 10 + R() * 22;
        segs.push([[x, y], [x + Math.cos(an) * L, y + Math.sin(an) * L], tone]);
      }
      return segs;
    });
    const blC = mixc(PEACH_R, [120, 60, 70], ripe * 0.5);
    lines(
      g,
      bl.filter((s, i) => i % 2 === 0),
      { w: 2.6, col: blC, a: 0.62, jit: 1.4 },
    );
    lines(
      g,
      bl.filter((s, i) => i % 2 === 1 && s[2] > 0.55),
      { w: 1.6, col: shade(blC, 0.25), a: 0.6, jit: 1.4 },
    );
    lines(
      g,
      bl.filter((s, i) => i % 3 === 1 && s[2] > 0.8),
      { w: 2.2, col: shade(blC, 0.45), a: 0.55, jit: 1.6 },
    );
    const hl = memo('hl' + mk, () => {
      const R = rng(62),
        segs = [];
      for (let i = 0; i < 2400; i++) {
        const t = R() * TAU,
          q = Math.sqrt(R()),
          x = hx + Math.cos(t) * q * r * 0.42,
          y = hy + Math.sin(t) * q * r * 0.2;
        const rot = la + Math.PI / 2,
          dx = x - hx,
          dy = y - hy,
          X = hx + dx * Math.cos(rot) - dy * Math.sin(rot),
          Y = hy + dx * Math.sin(rot) + dy * Math.cos(rot);
        if (R() > (1 - q) * (1 - q) * 1.3) continue;
        const an = Math.atan2(Y - cy, X - cx) + Math.PI / 2 + (R() - 0.5) * 0.3,
          L = 5 + R() * 9;
        segs.push([
          [X, Y],
          [X + Math.cos(an) * L, Y + Math.sin(an) * L],
        ]);
      }
      return segs;
    });
    lines(g, hl, { w: 1.7, col: PAPERW, a: 0.55, jit: 0.8 });
    const fl = memo('peachflow' + mk, () => {
      const clipP = P.filter((p) => p[0] > -80 && p[0] < W + 80 && p[1] > -80 && p[1] < H + 80);
      const poly =
        clipP.length > 8
          ? [...clipP, [W + 80, H + 80], [-80, H + 80]]
          : [
              [-60, -60],
              [W + 60, -60],
              [W + 60, H + 60],
              [-60, H + 60],
            ];
      return flowLines(poly, (x, y) => Math.atan2(y - hy, x - hx) + Math.PI / 2, {
        sep: 9,
        step: 3,
        min: 20,
        maxN: 260,
        seed: 12,
      });
    });
    const thin = [],
      thick = [];
    for (const line of fl) {
      let run = null,
        runT = null;
      const thr = h01(line.length, Math.round(line[0][0]), 8) * 0.55 + 0.12;
      for (let j = 0; j < line.length; j++) {
        const p = line[j],
          d = Math.hypot(p[0] - hx, p[1] - hy) / (r * 1.2),
          edge = Math.hypot(p[0] - cx, p[1] - cy) / r,
          tone = (d - 0.18) * 1.25 + Math.max(0, edge - 0.9) * 3;
        const lift = h01(Math.round(p[0] / 7), Math.round(p[1] / 7), 19) < 0.06;
        if (tone > thr && edge < 1 && !lift) {
          const tgt = tone > 0.85 ? thick : thin;
          if (!run || runT !== tgt) {
            run = [];
            runT = tgt;
            tgt.push(run);
          }
          run.push([p[0] + (h01(j, line.length, 3) - 0.5) * 0.8, p[1]]);
        } else run = null;
      }
    }
    lines(
      g,
      thin.filter((q) => q.length > 1),
      { w: 0.95, col: mixc(INK, [90, 30, 40], 0.4), a: 0.5, jit: 0.6 },
    );
    lines(
      g,
      thick.filter((q) => q.length > 1),
      { w: 1.6, col: mixc(INK, [90, 30, 40], 0.3), a: 0.6, jit: 0.6 },
    );
    stipple(
      g,
      [
        [-40, -40],
        [W + 40, -40],
        [W + 40, H + 40],
        [-40, H + 40],
      ],
      (x, y) => {
        const e = Math.hypot(x - cx, y - cy) / r;
        return e < 1 ? 0.18 + 0.25 * noise(x * 0.02, y * 0.02, 9) : 0;
      },
      { sp: 9, r: 1.3, col: [120, 50, 40], a: 0.35, clip: false, k: 812 },
    );
    const Rf = rng(88 + (o.seedF || 0));
    const fr = [];
    for (let i = 0; i < 240; i++) {
      const a = rr(Rf, -Math.PI, 0),
        d = r * Math.sqrt(Rf()),
        x = cx + Math.cos(a) * d,
        y = cy + Math.sin(a) * d;
      if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
      fr.push([
        [x, y],
        [x + 1.4, y + 0.6],
      ]);
    }
    lines(g, fr, { w: 2.2, col: PEACH_Y, a: 0.85, jit: 0.4 });
    if (ripe > 0) {
      const wr = memo('wrinkle' + cx, () => {
        const R = rng(5);
        const o2 = [];
        for (let i = 0; i < 26; i++) {
          const a = rr(R, -2.8, -0.3),
            d = r * rr(R, 0.3, 0.95),
            x = cx + Math.cos(a) * d,
            y = cy + Math.sin(a) * d,
            pts = [];
          let ang = a + Math.PI / 2 + rr(R, -0.4, 0.4);
          for (let k = 0; k < 8; k++) {
            pts.push([x + Math.cos(ang) * k * 14, y + Math.sin(ang) * k * 14]);
            ang += rr(R, -0.25, 0.25);
          }
          o2.push(pts);
        }
        return o2;
      });
      for (let i = 0; i < wr.length * ripe; i++)
        pen(g, wr[i], { w: 1.8, col: [110, 60, 40], a: 0.7 * ripe, taper: 0.4 });
      stipple(
        g,
        [
          [-40, -40],
          [W + 40, -40],
          [W + 40, H + 40],
          [-40, H + 40],
        ],
        (x, y) => {
          const e = Math.hypot(x - cx, y - cy) / r;
          return e < 1 ? ripe * 0.5 * fbm(x * 0.01, y * 0.01, 4, 3) : 0;
        },
        { sp: 5, r: 2, col: [96, 58, 36], a: 0.5, clip: false, k: 813 },
      );
    }
    g.restore();
    if (o.suture !== false) {
      const S = [];
      for (let i = 0; i <= 20; i++) {
        const t = i / 20,
          a = -2.1 + t * 1.5;
        S.push([
          cx + Math.cos(a) * r * (0.35 + 0.62 * t) * 0.98,
          cy + Math.sin(a) * r * (0.35 + 0.62 * t) * 0.9,
        ]);
      }
      pen(
        g,
        S.filter((p) => p[1] > -40),
        { w: 2.4, col: [150, 60, 54], a: 0.75, taper: 0.3 },
      );
    }
    pen(
      g,
      close(P).filter((p) => p[0] > -60 && p[0] < W + 60 && p[1] > -60 && p[1] < H + 60),
      { w: 3.2, col: INK, step: 6 },
    );
    return P;
  }
  function windowRays(g, o = {}) {
    const a = o.ang ?? 0.72,
      col = o.col || PEACH_Y;
    const segs = memo('rays' + a, () => {
      const o2 = [];
      for (let k = 0; k < 5; k++) {
        const off = -420 + k * 190 + (h01(k, 1) - 0.5) * 60,
          wd = 40 + h01(k, 2) * 90,
          dx = Math.cos(a),
          dy = Math.sin(a),
          nx = -dy,
          ny = dx;
        for (let s = 0; s < wd; s += 3.4) {
          const R = rng(k * 97 + Math.round(s * 10));
          let t = -200;
          while (t < 1800) {
            const L = 40 + R() * 160,
              gap = R() < 0.5 ? 4 + R() * 16 : 0;
            o2.push([
              [-200 + nx * (off + s) + dx * t, -200 + ny * (off + s) + dy * t],
              [-200 + nx * (off + s) + dx * (t + L), -200 + ny * (off + s) + dy * (t + L)],
            ]);
            t += L + gap;
          }
        }
      }
      return o2;
    });
    lines(g, segs, { w: 2.2, col, a: (o.a ?? 0.22) * 1.6, jit: 0.9 });
  }
  function dewDrop(g, x, y, r, o = {}) {
    const P = ellipse(x, y, r, r * 0.82, 0, 40);
    spot(g, ellipse(x + r * 0.25, y + r * 0.55, r * 0.9, r * 0.35, 0, 24), [90, 60, 50], {
      a: 0.18,
      mis: 0,
    });
    spot(g, P, o.col || [214, 232, 236], { a: 0.55, op: 'multiply', mis: 1.5 });
    spot(g, ellipse(x + r * 0.2, y + r * 0.25, r * 0.55, r * 0.4, 0, 24), PAPERW, {
      a: 0.7,
      op: 'source-over',
      mis: 0,
    });
    pen(g, close(P), { w: Math.max(1.2, r * 0.07), col: INK });
    pen(
      g,
      ellipse(x - r * 0.35, y - r * 0.3, r * 0.22, r * 0.12, -0.6, 12, Math.PI * 1.1, Math.PI * 1.9),
      { w: Math.max(1, r * 0.06), col: INK, a: 0.8 },
    );
    dot(g, x - r * 0.3, y - r * 0.34, Math.max(1.2, r * 0.1), PAPERW);
  }
  const HERO = { x: 548, y: 500, s: 640, rot: -0.42 };
  function heroPortrait(g, S, o = {}) {
    const bg = (cc) => {
      ground(cc, PAPER);
      windowRays(cc, { a: 0.26 });
      dotGrid(cc, { a: 0.2 });
      compass(cc, 820, 1320, 1e3, { a0: -2.9, a1: -0.9, a: 0.35, center: false });
      pencil(
        cc,
        [
          [40, 1030],
          [40, 780],
        ],
        { a: 0.35 },
      );
      for (let k = 0; k < 6; k++)
        pencil(
          cc,
          [
            [34, 1030 - k * 50],
            [46, 1030 - k * 50],
          ],
          { a: 0.35, over: 0, double: false },
        );
      peachSkin(cc, { cx: 820, cy: 1320, r: 1e3, light: -2.35 });
      dewDrop(cc, 262, 772, 30);
    };
    if (o.live) bg(g);
    else drawLayer(g, layer('hero-bg' + (BOIL % 3), bg, { boil: BOIL % 3 }));
    if (!o.noFly) {
      const F = {
        ...HERO,
        guides: 0.35,
        wings: 0,
        legs: 'stand',
        shadowOff: [0.07, 0.07],
        shadowA: 1.1,
        ...(o.fly || {}),
      };
      drawFly(g, F);
      if (o.scale !== false) {
        const T = FLY_T(F),
          a = T.f([0.25, -0.5]),
          b = T.f([0.25, -0.1]);
        dim(g, a[0], a[1], b[0], b[1], { a: 0.5, off: 28 });
      }
    }
  }
  const dawn = (() => {
    const HF = (b) => Math.round(b2f(b));
    const PCL = [58, 92, 190],
      PCLS = [92, 134, 246],
      PCLD = [120, 165, 255],
      LINK = [236, 232, 250],
      BLU = [120, 165, 255];
    const GEL = [255, 252, 243],
      SHD = [56, 20, 46];
    function hatchRuns(x0, y0, x1, y1, ang, sp, st, tone, seed) {
      const cx = (x0 + x1) / 2,
        cy = (y0 + y1) / 2,
        diag = Math.hypot(x1 - x0, y1 - y0) / 2 + sp,
        dx = Math.cos(ang),
        dy = Math.sin(ang),
        px = -dy,
        py = dx,
        segs = [];
      for (let i = -Math.ceil(diag / sp); i <= Math.ceil(diag / sp); i++) {
        let run = null;
        const off = i * sp + (h01(i, seed, 3) - 0.5) * sp * 0.5;
        for (let s = -diag; s <= diag; s += st) {
          const x = cx + px * off + dx * s,
            y = cy + py * off + dy * s;
          const ok =
            x > x0 &&
            x < x1 &&
            y > y0 &&
            y < y1 &&
            tone(x, y) > h01(i, Math.floor((s + diag) / 28), seed) * 0.86 + 0.08;
          if (ok) {
            if (!run) {
              run = [];
              segs.push(run);
            }
            run.push([x, y]);
          } else run = null;
        }
      }
      return segs.filter((r) => r.length > 1);
    }
    const thin = (runs, n) =>
      runs.map((r) => {
        if (r.length <= n) return [r[0], r[r.length - 1]];
        const o = [];
        for (let i = 0; i < r.length; i += n) o.push(r[i]);
        if (o[o.length - 1] !== r[r.length - 1]) o.push(r[r.length - 1]);
        return o;
      });
    function spark(g, x, y, r, o = {}) {
      const n = o.n ?? 10,
        R = rng(Math.imul((o.seed ?? 0) + 1, 7919) ^ Math.imul(BOIL + 3, 40503)),
        rays = [],
        ticks = [];
      for (let i = 0; i < n; i++) {
        const t = ((i + (R() - 0.5) * 0.4) / n) * TAU + (o.rot ?? 0),
          r0 = r * ((o.in ?? 0.3) + R() * 0.08),
          r1 = r * (i % 2 ? 0.52 : 1) * (0.66 + R() * 0.42);
        (i % 2 ? ticks : rays).push([
          [x + Math.cos(t) * r0, y + Math.sin(t) * r0],
          [x + Math.cos(t) * Math.max(r0 + 2, r1), y + Math.sin(t) * Math.max(r0 + 2, r1)],
        ]);
      }
      const w = o.w ?? clamp(r * 0.04, 1.2, 2.6);
      lines(
        g,
        rays.map((s) => s.map((p) => [p[0] + 0.9, p[1] + 1.1])),
        { w: w + 1, col: INK, a: 1, jit: 0.4 },
      );
      lines(g, rays, { w, col: o.col || GEL, a: 1, jit: 0.4 });
      lines(g, ticks, { w: Math.max(1, w * 0.7), col: o.tick || INK, a: 1, jit: 0.4 });
      if (o.core !== false) {
        const cr = o.cr ?? clamp(r * 0.11, 2.6, 7);
        dot(g, x + 0.6, y + 0.7, cr + 1.8, INK);
        dot(g, x, y, cr, GEL);
      }
    }
    function nightSpark(g, x, y, r, o = {}) {
      if (r <= 1) return;
      const n = o.n ?? (r > 24 ? 12 : 8),
        col = o.col || FL_C,
        R = rng(Math.imul((o.seed ?? 0) + 3, 6007) ^ Math.imul(BOIL + 5, 40503)),
        rays = [],
        ticks = [];
      for (let i = 0; i < n; i++) {
        const t = ((i + (R() - 0.5) * 0.35) / n) * TAU + (o.rot ?? 0),
          r0 = r * (o.in ?? 0.3),
          r1 = r * (i % 2 ? 0.56 : 1) * (0.74 + R() * 0.3);
        (i % 2 ? ticks : rays).push([
          [x + Math.cos(t) * r0, y + Math.sin(t) * r0],
          [x + Math.cos(t) * Math.max(r0 + 2, r1), y + Math.sin(t) * Math.max(r0 + 2, r1)],
        ]);
      }
      const w = o.w ?? clamp(r * 0.045, 1, 2.6);
      lines(g, rays, { w, col: tint(col, 0.3), a: 0.95, jit: 0.4 });
      lines(g, ticks, { w: Math.max(0.9, w * 0.7), col, a: 0.85, jit: 0.4 });
      const m = Math.min(26, (4 + r * 0.3) | 0);
      g.beginPath();
      for (let i = 0; i < m; i++) {
        const t = R() * TAU,
          d = r * ((o.in ?? 0.3) + 0.7 * Math.sqrt(R())),
          s = 0.8 + R() * 1.2;
        g.rect(x + Math.cos(t) * d - s / 2, y + Math.sin(t) * d - s / 2, s, s);
      }
      g.fillStyle = rgb(col, 0.8);
      g.fill();
      if (o.core !== false) dot(g, x, y, o.cr ?? clamp(r * 0.1, 1.4, 6.5), FL_W, 1);
    }
    const PK = { cx: 540, cy: 1500, r: 1200, light: -2.9, dusk: 1 };
    const CEN = [540, 700];
    const horizonY = (x) => PK.cy - PK.r * 0.97 * Math.sqrt(Math.max(0, 1 - ((x - PK.cx) / PK.r) ** 2));
    const inPeach = (x, y) => ((x - PK.cx) / PK.r) ** 2 + ((y - PK.cy) / (PK.r * 0.97)) ** 2 < 1;
    const skyC = mixc(ROSE, DUSK, 0.35),
      violet = mixc(PLUM, ROSE, 0.42),
      goldL = mixc(GOLD, PAPERW, 0.5);
    const LDIR = [Math.cos(0.13), Math.sin(0.13)];
    const WIN = [74, 62, 282, 318];
    const BGK = 417003;
    const POOL = { x: 520, y: CEN[1] + 10, rot: 0.1 };
    function poolD(x, y, rx, ry) {
      const dx = x - POOL.x,
        dy = y - POOL.y,
        c = Math.cos(POOL.rot),
        s = Math.sin(POOL.rot);
      return Math.hypot((dx * c + dy * s) / rx, (-dx * s + dy * c) / ry);
    }
    const SKYP = memo('dew-skyP', () => {
      const a = [];
      for (let x = 1160; x >= -80; x -= 20) a.push([x, horizonY(x) + 3]);
      return [
        [-80, -80],
        [1160, -80],
      ].concat(a);
    });
    const PEACHP = memo('dew-peachP', () => ellipse(PK.cx, PK.cy, PK.r, PK.r * 0.97, 0, 160));
    const DUSKH = {
      a: hatchRuns(
        -80,
        300,
        1160,
        1160,
        -0.38,
        6.6,
        6,
        (x, y) =>
          !inPeach(x, y) || y < horizonY(x) + 20
            ? 0
            : clamp(
                0.12 +
                  0.64 * ramp(y, 520, 1120) +
                  0.34 * ramp(Math.abs(x - 520), 360, 720) -
                  1.25 * clamp(1.12 - poolD(x, y, 640, 215)),
              ),
        1,
      ),
      b: hatchRuns(
        -80,
        300,
        1160,
        1160,
        1.05,
        7.5,
        6,
        (x, y) =>
          !inPeach(x, y)
            ? 0
            : clamp(
                1.15 * (1 - Math.hypot((x - 1180) / 560, (y - 1080) / 600)) -
                  0.8 * clamp(1.1 - poolD(x, y, 640, 215)),
              ),
        2,
      ),
    };
    const RIMS = (() => {
      const o = [],
        R = rng(5151);
      for (let i = 0; i < 760; i++) {
        const x = -90 + R() * 1260,
          d = 3 + R() * R() * 38,
          y = horizonY(x) + d,
          sl = Math.atan2(horizonY(x + 6) - horizonY(x - 6), 12) + (R() - 0.5) * 0.22,
          L = 12 + R() * 34 * (1 - d / 60);
        o.push([
          [x - (Math.cos(sl) * L) / 2, y - (Math.sin(sl) * L) / 2],
          [x + (Math.cos(sl) * L) / 2, y + (Math.sin(sl) * L) / 2 + (R() - 0.5) * 2],
        ]);
      }
      return o;
    })();
    const POOLS = (() => {
      const o1 = [],
        o2 = [],
        R = rng(6161);
      for (let i = 0; i < 3e3; i++) {
        const x = -80 + R() * 1240,
          y = POOL.y - 250 + R() * 500,
          d = poolD(x, y, 640, 215),
          d2 = poolD(x, y, 380, 110),
          L = 30 + R() * 60,
          a = POOL.rot + (R() - 0.5) * 0.08,
          u = R();
        if (d > 1 || !inPeach(x, y) || y < horizonY(x) + 24) continue;
        const s = [
          [x - (Math.cos(a) * L) / 2, y - (Math.sin(a) * L) / 2],
          [x + (Math.cos(a) * L) / 2, y + (Math.sin(a) * L) / 2],
        ];
        if (d2 < 1 && u < (1 - d2) * 0.95) o2.push(s);
        else if (u < Math.pow(1 - d, 0.7) * 0.5) o1.push(s);
      }
      return { o1, o2 };
    })();
    function duskBg(c, z = 1) {
      const lw = 1 / Math.sqrt(z);
      ground(c, PAPER);
      const arc = [];
      for (let x = 1160; x >= -80; x -= 20) arc.push([x, horizonY(x) + 10]);
      const skyP = [
        [-80, -80],
        [1160, -80],
      ].concat(arc);
      spot(c, skyP, skyC, { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true });
      c.save();
      c.beginPath();
      pathOf(c, skyP);
      c.clip();
      const edge = (y0, amp, seed, tilt) => (x) =>
        y0 + amp * (noise(x * 4e-3, seed) - 0.5) * 2 + x * tilt;
      const band = (f) => {
        const P = [
          [-80, -80],
          [1160, -80],
        ];
        for (let x = 1160; x >= -80; x -= 40) P.push([x, f(x)]);
        return P;
      };
      const lowF = (x) => 262 + 40 * (noise(x * 5e-3, 9) - 0.5) + x * 0.09,
        lowerF = (x) => 318 + 24 * (noise(x * 6e-3, 19) - 0.5) + x * 0.1,
        vioF = edge(176, 40, 3, 0.05),
        plumF = edge(80, 30, 4, 0.04);
      const low = [];
      for (let x = -80; x <= 1160; x += 40) low.push([x, lowF(x)]);
      const cLow = mixc(GOLD, DUSK, 0.22),
        cLower = tint(GOLD, 0.4),
        cPlum = mixc(PLUM, NIGHT, 0.38);
      spot(
        c,
        low.concat([
          [1160, 760],
          [-80, 760],
        ]),
        cLow,
        { a: 0.8, op: 'source-over', mis: 5, wob: 8, step: 30 },
      );
      const lower = [];
      for (let x = -80; x <= 1160; x += 40) lower.push([x, lowerF(x)]);
      spot(
        c,
        lower.concat([
          [1160, 760],
          [-80, 760],
        ]),
        cLower,
        { a: 0.75, op: 'source-over', mis: 4, wob: 6, step: 30 },
      );
      spot(c, band(vioF), violet, { a: 0.9, op: 'source-over', mis: 5, wob: 6, step: 30 });
      spot(c, band(plumF), cPlum, { a: 0.9, op: 'source-over', mis: 5, wob: 6, step: 30 });
      const feather = (f, up, dn, seed) => {
        const U = [],
          D = [],
          R = rng(seed);
        for (let i = 0; i < 190; i++) {
          const x = -90 + R() * 1260,
            y = f(x),
            a = 0.95 + R() * 0.55,
            L1 = 8 + R() * R() * 30,
            L2 = 6 + R() * R() * 24,
            o1 = R() * 8,
            o2 = R() * 8;
          U.push([
            [x, y - 4 - o1],
            [x + Math.cos(a) * L1, y - 4 - o1 + Math.sin(a) * L1],
          ]);
          D.push([
            [x + 6, y + 4 + o2],
            [x + 6 - Math.cos(a) * L2, y + 4 + o2 - Math.sin(a) * L2],
          ]);
        }
        lines(c, U, { w: 1.8 * lw, col: up, a: 0.85, jit: 0.8 });
        lines(c, D, { w: 1.6 * lw, col: dn, a: 0.75, jit: 0.8 });
      };
      feather(plumF, cPlum, violet, 31);
      feather(vioF, violet, skyC, 32);
      feather(lowF, skyC, cLow, 33);
      feather(lowerF, cLow, cLower, 34);
      const streaks = [];
      for (let k = 0; k < 14; k++) {
        const y = 34 + k * 20 + (h01(k, 11) - 0.5) * 8,
          x0 = 300 + h01(k, 12) * 520,
          L = 120 + h01(k, 13) * 360,
          P = [];
        for (let i = 0; i <= 8; i++) {
          const x = x0 + (L * i) / 8;
          P.push([x, y + x * 0.055 - 30 + 3 * Math.sin(i * 0.9 + k)]);
        }
        streaks.push(P);
      }
      lines(c, streaks, { w: 1.3, col: mixc(PLUM, NIGHT, 0.5), a: 0.5, jit: 0.6 });
      stipple(
        c,
        [
          [-40, -40],
          [1120, -40],
          [1120, 280],
          [-40, 280],
        ],
        (x, y) => 0.45 * (1 - ramp(y, -20, 260)),
        { sp: 6, r: 1.3, col: mixc(PLUM, NIGHT, 0.6), a: 0.6, k: 6102, clip: false },
      );
      c.restore();
      const [wx0, wy0, wx1, wy1] = WIN,
        WP = [
          [wx0, wy0],
          [wx1, wy0],
          [wx1, wy1],
          [wx0, wy1],
        ],
        mx = (wx0 + wx1) / 2,
        sy = wy1 - 82,
        tr = wy0 + (wy1 - wy0) * 0.4;
      const WS = [
        [wx0 - 16, wy0 - 16],
        [wx1 + 30, wy0 - 16],
        [wx1 + 30, wy1 + 24],
        [wx0 - 16, wy1 + 24],
      ];
      hatch(c, WS, { ang: 0.9, sp: 4.2, w: 1.3, col: mixc(PLUM, NIGHT, 0.45), a: 0.85, st: 5 });
      hatch(c, WS, { ang: -0.7, sp: 6, w: 1.1, col: mixc(PLUM, NIGHT, 0.6), a: 0.7, st: 5 });
      spot(c, WP, goldL, { a: 1, op: 'source-over', mis: 3, wob: 1.2 });
      c.save();
      c.beginPath();
      pathOf(c, WP);
      c.clip();
      spot(c, ellipse(mx - 6, sy, 48, 48, 0, 36), mixc(GOLD, VERM, 0.32), {
        a: 0.95,
        op: 'multiply',
        mis: 3,
        wob: 1,
      });
      const rays = [];
      for (let i = 0; i < 22; i++) {
        const t = (i / 22) * TAU + 0.07,
          r0 = 58 + (i % 2) * 3,
          r1 = r0 + (i % 2 ? 12 : 30) + h01(i, 41) * 8;
        rays.push([
          [mx - 6 + Math.cos(t) * r0, sy + Math.sin(t) * r0],
          [mx - 6 + Math.cos(t) * r1, sy + Math.sin(t) * r1],
        ]);
      }
      lines(c, rays, { w: 2.2, col: mixc(GOLD, VERM, 0.45), a: 0.95, jit: 0.6 });
      stipple(
        c,
        WP,
        (x, y) =>
          0.06 + 0.55 * ramp(-y, -(sy - 90), -wy0) * (1 - ramp(Math.hypot(x - mx, y - sy), 70, 160)),
        { sp: 5, r: 1.3, col: violet, a: 0.7, k: 6101 },
      );
      const clouds = [];
      for (let k = 0; k < 5; k++) {
        const y = wy0 + 20 + k * 28 + h01(k, 1) * 10,
          x0 = wx0 + 10 + h01(k, 2) * 90,
          L = 60 + h01(k, 3) * 90;
        clouds.push([
          [x0, y],
          [x0 + L * 0.5, y - 2],
          [x0 + L, y + 1],
        ]);
      }
      lines(c, clouds, { w: 1.5, col: violet, a: 0.7, jit: 0.8 });
      c.restore();
      pen(
        c,
        [
          [wx0, wy0],
          [wx0, wy1],
          [wx1, wy1],
          [wx1, wy0],
          [wx0, wy0],
        ],
        { w: 4.2, col: INK, taper: 0, land: 0.1 },
      );
      pen(
        c,
        [
          [wx0 + 12, wy0 + 12],
          [wx0 + 12, wy1 - 12],
          [wx1 - 12, wy1 - 12],
          [wx1 - 12, wy0 + 12],
          [wx0 + 12, wy0 + 12],
        ],
        { w: 1.5, col: INK, taper: 0, land: 0 },
      );
      pen(
        c,
        [
          [mx, wy0 + 12],
          [mx, wy1 - 12],
        ],
        { w: 3.2, col: INK, taper: 0 },
      );
      pen(
        c,
        [
          [wx0 + 12, tr],
          [wx1 - 12, tr],
        ],
        { w: 3.2, col: INK, taper: 0 },
      );
      pen(
        c,
        [
          [wx0 - 18, wy1 + 8],
          [wx1 + 24, wy1 + 8],
        ],
        { w: 3, col: INK, taper: 0.05 },
      );
      hatch(
        c,
        [
          [wx1, wy0],
          [wx1 + 18, wy0],
          [wx1 + 18, wy1 + 6],
          [wx1, wy1 + 6],
        ],
        { ang: 1.2, sp: 5, w: 1, col: INK, a: 0.6 },
      );
      peachSkin(c, { cx: PK.cx, cy: PK.cy, r: PK.r, light: PK.light, dusk: 1 });
      c.globalCompositeOperation = 'multiply';
      lines(c, DUSKH.a, { w: 1.4 * lw, col: mixc(PLUM, DUSK, 0.3), a: 0.5, jit: 0.7 });
      lines(c, DUSKH.b, { w: 1.3 * lw, col: violet, a: 0.55, jit: 0.7 });
      c.globalCompositeOperation = 'source-over';
      lines(c, POOLS.o1, { w: 1.5 * lw, col: mixc(GOLD, PAPERW, 0.4), a: 0.6, jit: 0.8 });
      lines(c, POOLS.o2, { w: 1.7 * lw, col: mixc(GOLD, PAPERW, 0.66), a: 0.8, jit: 0.8 });
      lines(c, RIMS, { w: 1.7 * lw, col: tint(GOLD, 0.32), a: 0.9, jit: 0.6 });
      const rim = [];
      for (let x = -60; x <= 1140; x += 16) rim.push([x, horizonY(x) + 5]);
      pen(c, rim, { w: 5, col: tint(GOLD, 0.45), taper: 0.02, land: 0, step: 8, wob: 1.4 });
      compass(c, PK.cx, PK.cy, PK.r, {
        ry: PK.r * 0.97,
        a0: -2.2,
        a1: -0.9,
        a: 0.45,
        center: false,
        col: PCLS,
      });
    }
    function plate(g, cm) {
      const bk = BOIL % 3;
      drawLayer(
        g,
        layer(
          'dew-dusk-' + cm.id + bk,
          (c) => {
            c.translate(CX, CY);
            c.scale(cm.z, cm.z);
            c.translate(-cm.x, -cm.y);
            duskBg(c, cm.z);
          },
          { boil: bk, k0: BGK },
        ),
      );
    }
    const WIDE = { x: 540, y: 540, z: 1, id: 'w' },
      CLOSE = { x: 650, y: 690, z: 1.4, id: 'c' };
    function hull(pts) {
      const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]),
        cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
      const lo = [],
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
      return lo.slice(0, -1).concat(up.slice(0, -1));
    }
    function longShadow(g, o, len) {
      const T = FLY_T(o),
        E = T.fa(ellipse(0, 0.02, 0.17, 0.46, 0, 20)),
        far = T.fa(ellipse(0, 0.04, 0.05, 0.2, 0, 14)).map((p) => [
          p[0] + LDIR[0] * len,
          p[1] + LDIR[1] * len,
        ]);
      const Hh = hull(E.concat(far)),
        tone = (x, y) => {
          const d = (x - o.x) * LDIR[0] + (y - o.y) * LDIR[1];
          return 1 - 0.72 * ramp(d, 0, len * 1.1);
        };
      hatch(g, Hh, { ang: 0.13, sp: 4.4, w: 1.25, col: SHD, a: 0.62, st: 8, tone });
      hatch(g, Hh, {
        ang: -1.05,
        sp: 6.5,
        w: 1.05,
        col: SHD,
        a: 0.5,
        st: 8,
        tone: (x, y) => tone(x, y) - 0.3,
      });
    }
    function maleTip(g, o) {
      const T = FLY_T(o),
        R = [],
        L = [];
      for (let i = 0; i <= 10; i++) {
        const y = lerp(0.3, 0.5, i / 10),
          w = FLYP.aw(y) * 1.03;
        R.push([w, y]);
        L.push([-w, y]);
      }
      spot(g, T.fa(R.concat(L.reverse())), [30, 20, 20], {
        a: 0.95,
        op: 'multiply',
        mis: o.s * 3e-3,
        wob: o.s * 2e-3,
      });
    }
    const HA = 300,
      HD = 90,
      HM = 5,
      PHI = -Math.PI / 6,
      T0 = Math.PI / 6,
      RR = HA / 5,
      SQ = 0.86;
    const rotP = (x, y) => {
      const c = Math.cos(PHI),
        s = Math.sin(PHI);
      return [x * c - y * s, (x * s + y * c) * SQ];
    };
    function hypo(t) {
      return rotP(HA * Math.cos(t) + HD * Math.cos(HM * t), HA * Math.sin(t) - HD * Math.sin(HM * t));
    }
    const HALF = memo('dew-hypo', () => {
      const o = [];
      for (let i = 0; i <= 360; i++) o.push(hypo(T0 + (Math.PI * i) / 360));
      return o;
    });
    const danceT = (lb) => {
      const q = clamp(lb / 0.25, 0, 3),
        k = Math.floor(q),
        fr = q - k;
      return T0 + ((k >= 3 ? 3 : k + fr - (Math.sin(TAU * fr) / TAU) * 0.85) * Math.PI) / 3;
    };
    const ROSEH = (() => {
      const full = HALF.map((p) => [CEN[0] + p[0], CEN[1] + p[1]]).concat(
          HALF.slice(1).map((p) => [CEN[0] - p[0], CEN[1] - p[1]]),
        ),
        P = full.filter((_, i) => i % 3 === 0),
        [x0, y0, x1, y1] = bbox(P);
      return hatchRuns(x0, y0, x1, y1, -0.62, 6.4, 5, (x, y) => (inPoly(P, x, y) ? 0.8 : 0), 7);
    })();
    function rosette(g, b) {
      const e = ramp(b, 36.02, 36.5),
        h = e * 420,
        light = b >= 36.5;
      const mP = HALF.map((p) => [CEN[0] + p[0], CEN[1] + p[1]]),
        fP = HALF.map((p) => [CEN[0] - p[0], CEN[1] - p[1]]);
      compass(g, CEN[0], CEN[1], HA + RR, {
        ry: (HA + RR) * SQ,
        a: light ? 0.3 : 0.42,
        col: PCLS,
        cs: 14,
        w: 1.6,
      });
      const ticks = [];
      for (let i = 0; i < 8; i++) {
        const tt = danceT(i * 0.125);
        for (const sd of [1, -1]) {
          const c = rotP(Math.cos(tt), Math.sin(tt)),
            m = Math.hypot(c[0], c[1] / SQ) || 1,
            u = [c[0] / m, c[1] / m];
          ticks.push([
            [CEN[0] + sd * u[0] * (HA + RR - 11), CEN[1] + sd * u[1] * (HA + RR - 11)],
            [CEN[0] + sd * u[0] * (HA + RR + 13), CEN[1] + sd * u[1] * (HA + RR + 13)],
          ]);
        }
      }
      lines(g, ticks, { w: 1.7, col: PCLS, a: light ? 0.42 : 0.6, jit: 0.4 });
      if (!light)
        for (let k = 0; k <= 3; k++) {
          const c = rotP(HA * Math.cos(T0 + (k * Math.PI) / 3), HA * Math.sin(T0 + (k * Math.PI) / 3));
          for (const sd of [1, -1])
            compass(g, CEN[0] + sd * c[0], CEN[1] + sd * c[1], RR, {
              ry: RR * SQ,
              a: 0.28,
              col: PCLS,
              center: false,
            });
        }
      if (e > 0) {
        pencil(g, mP, { a: 0.32, col: PCLS, over: 0 });
        pencil(g, fP, { a: 0.32, col: PCLS, over: 0 });
      }
      if (e >= 1) return;
      g.save();
      if (h > 0) {
        g.beginPath();
        g.rect(-200, -200, 1480, CEN[1] - h + 200);
        g.rect(-200, CEN[1] + h, 1480, 1480);
        g.clip();
      }
      lines(g, ROSEH, { w: 1.6, col: tint(mixc(GOLD, ROSE, 0.3), 0.42), a: 0.85, jit: 0.7 });
      g.restore();
      const runs = (P) => {
        const o = [];
        let r = null;
        for (const p of P) {
          if (Math.abs(p[1] - CEN[1]) >= h) {
            if (!r) {
              r = [];
              o.push(r);
            }
            r.push(p);
          } else r = null;
        }
        return o.filter((q) => q.length > 1);
      };
      const mR = runs(mP),
        fR = runs(fP);
      for (const r of mR)
        pen(
          g,
          r.map((p) => [p[0] + 3, p[1] - 2]),
          { w: 14, col: GOLD, a: 1, wob: 1.2, taper: 0.04, land: 0, step: 4 },
        );
      for (const r of fR)
        pen(
          g,
          r.map((p) => [p[0] + 3, p[1] - 2]),
          { w: 14, col: tint(ROSE, 0.08), a: 1, wob: 1.2, taper: 0.04, land: 0, step: 4 },
        );
      for (const r of mR)
        pen(g, r, { w: 2.2, col: INK, a: 0.95, wob: 0.6, taper: 0.02, land: 0.2, step: 3 });
      for (const r of fR)
        pen(g, r, { w: 2.2, col: INK, a: 0.95, wob: 0.6, taper: 0.02, land: 0.2, step: 3 });
      for (let k = 0; k <= 3; k++) {
        const q = hypo(T0 + (k * Math.PI) / 3);
        for (const sd of [1, -1]) {
          const x = CEN[0] + sd * q[0],
            y = CEN[1] + sd * q[1];
          if (Math.abs(y - CEN[1]) >= h) dot(g, x, y, 4.5, INK, 1);
        }
      }
    }
    const FEM = { x: 750, y: 700, s: 360 },
      MAL = { x: 330, y: 700, s: 296 };
    const STEP = 74,
      EGG_S = 92;
    const EGG_B = [36, 36.5, 37, 37.5];
    const femX = (b) => {
      let x = FEM.x;
      for (let k = 0; k < 4; k++) x -= STEP * easeIO(ramp(b, EGG_B[k] + 0.06, EGG_B[k] + 0.44));
      return x;
    };
    const femY = (x) => FEM.y + 10 * Math.sin((FEM.x - x) / 70);
    const EGGS = EGG_B.map((b, k) => {
      const x = FEM.x - STEP * k,
        y = femY(x);
      return {
        x: x + FEM.s * 0.5 + 30,
        y: y + (h01(k, 4) - 0.5) * 16,
        rot: -Math.PI / 2 + (h01(k, 5) - 0.5) * 0.5,
        b,
      };
    });
    const PCOM = { legs: 'stand', shadow: false, guides: 0.25, pencil: PCLS, light: [-0.99, -0.13] };
    function femaleAt(b) {
      const x = femX(b),
        moving = EGG_B.some((e) => win(b, e + 0.06, e + 0.44));
      return {
        ...PCOM,
        x,
        y: femY(x),
        s: FEM.s,
        rot: -Math.PI / 2 + 0.05 * Math.sin((FEM.x - x) / 70),
        wings: 0.05,
        legs: moving ? 'walk' : 'stand',
        legPhase: ((FEM.x - x) / STEP) * 1.6,
      };
    }
    function maleAt(b) {
      const turn = easeIO(ramp(b, 36.05, 36.45)),
        go = smooth(ramp(b, 36.3, 37.8));
      const x = lerp(MAL.x, 90, go),
        y = lerp(MAL.y, 1300, Math.pow(go, 1.15));
      return {
        ...PCOM,
        x,
        y,
        s: MAL.s,
        rot: lerp(Math.PI / 2, Math.PI * 1.1, turn),
        wingR: 0.1,
        male: true,
        legs: turn > 0 && go < 1 ? 'walk' : 'stand',
        legPhase: b * 5,
        guides: 0.25 * (1 - go),
      };
    }
    function eggPlan(g, e, a, col) {
      const T = FLY_T({ x: e.x, y: e.y, s: EGG_S, rot: e.rot });
      pencil(
        g,
        T.fa([
          [0, -1.05],
          [0, 0.95],
        ]),
        { a, col, w: 1.5, over: 0 },
      );
      pencil(
        g,
        T.fa([
          [-0.42, 0],
          [0.42, 0],
        ]),
        { a: a * 0.8, col, w: 1.3, over: 0 },
      );
      compass(g, e.x, e.y, EGG_S * 0.62, { a: a * 0.7, col, center: false, w: 1.3 });
      pencil(g, T.fa(ellipse(0, 0, 0.21, 0.52, 0, 40)), { a, col, closed: true, over: 0, w: 1.4 });
      for (const sy of [-0.5, 0.5]) {
        const p = T.f([0, sy]);
        compass(g, p[0], p[1], 7, { a, col, cs: 4, w: 1.2 });
      }
      for (const sd of [-1, 1])
        pencil(
          g,
          T.fa([
            [sd * 0.03, -0.43],
            [sd * 0.14, -0.73],
          ]),
          { a: a * 0.8, col, w: 1.2, over: 0 },
        );
    }
    function drawEggs(g, S, o = {}) {
      for (let k = 0; k < 4; k++) {
        const e = EGGS[k],
          fk = HF(e.b);
        if (o.done) {
          drawEgg(g, {
            x: e.x,
            y: e.y,
            s: EGG_S,
            rot: e.rot,
            guides: 0,
            fill: o.fill,
            chorion: o.chorion,
          });
          continue;
        }
        if (S.f === fk - 1 && k > 0) {
          eggPlan(g, e, 0.9, PCLS);
          continue;
        }
        if (S.f < fk) continue;
        const df = S.f - fk;
        if (df < 2) eggPlan(g, e, 0.9, PCLS);
        else if (df < 4) eggPlan(g, e, 0.42, PCLS);
        drawEgg(g, { x: e.x, y: e.y, s: EGG_S, rot: e.rot, prog: df === 0 ? 0.55 : 1, guides: 0.4 });
      }
    }
    function eggLight(g, S) {
      for (let k = 0; k < 4; k++) {
        const e = EGGS[k],
          df = S.f - HF(e.b);
        if (df < 0 || df > 1) continue;
        spark(g, e.x, e.y, df === 0 ? 124 : 84, {
          n: 16,
          in: 0.5,
          w: df === 0 ? 2.8 : 2.2,
          col: tint(GOLD, 0.3),
          seed: k * 5 + df,
          core: false,
        });
      }
    }
    function eggsDraw(g, S) {
      const b = S.b,
        b2 = S.b2,
        cm = b < 37 ? WIDE : CLOSE;
      plate(g, cm);
      cam(g, cm.x, cm.y, cm.z, 0, () => {
        const F = femaleAt(b2),
          M = maleAt(b2);
        longShadow(g, F, F.s * 0.85);
        longShadow(g, M, M.s * 0.85 * (1 - 0.4 * ramp(b2, 36.3, 37.5)));
        rosette(g, b2);
        const lay = easeOut(ramp(b2, 36.1, 36.35)),
          rowA = b < 37.75 ? 0.7 : 0.38,
          ry = (e) => e.y + 60;
        if (lay > 0) {
          pencil(
            g,
            [
              [EGGS[3].x - 80, ry(EGGS[3])],
              [EGGS[0].x + 70, ry(EGGS[0])],
            ],
            { a: rowA, col: PCLS, prog: lay, w: 1.4 },
          );
          for (let k = 0; k < 4; k++) {
            const e = EGGS[k];
            cross(g, e.x, ry(e), 8, { a: rowA, col: PCLS, w: 1.4 });
            if (k < 3 && S.f >= HF(EGG_B[k + 1]) - 1) {
              const n = EGGS[k + 1];
              dim(g, n.x, ry(n), e.x, ry(e), { off: 26, a: rowA, col: PCLS, tick: 6, w: 1.3 });
            }
          }
        }
        drawEggs(g, S);
        eggLight(g, S);
        drawFly(g, F);
        maleTip(g, M);
        drawFly(g, M);
      });
    }
    const DAYB = [38, 38.125, 38.25, 38.375, 38.5, 38.625, 38.75, 39, 39.25, 39.5, 40];
    function dayPlate(f) {
      let i = 0;
      for (let k = 0; k < DAYB.length - 1; k++) if (f >= HF(DAYB[k])) i = k;
      const f0 = HF(DAYB[i]),
        f1 = HF(DAYB[i + 1]);
      return { i, night: i % 2 === 1, ph: (f - f0 + 0.5) / Math.max(1, f1 - f0) };
    }
    const SUN_C = [680, 830],
      SUN_R = 660,
      SA0 = -2.62,
      SA1 = -0.33;
    const NSKY = [58, 62, 122];
    function daySky(c) {
      const band = (y0, amp, seed, tilt) => {
        const P = [
          [-80, -80],
          [1160, -80],
        ];
        for (let x = 1160; x >= -80; x -= 40)
          P.push([x, y0 + amp * (noise(x * 4e-3, seed) - 0.5) * 2 + x * tilt]);
        return P;
      };
      spot(c, SKYP, [243, 236, 214], { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true });
      c.save();
      c.beginPath();
      pathOf(c, SKYP);
      c.clip();
      spot(c, band(150, 40, 3, 0.06), mixc(SKY, PAPERW, 0.45), {
        a: 0.55,
        op: 'source-over',
        mis: 5,
        wob: 6,
        step: 30,
      });
      spot(c, band(50, 30, 4, 0.05), mixc(SKY, [110, 150, 206], 0.35), {
        a: 0.38,
        op: 'source-over',
        mis: 5,
        wob: 6,
        step: 30,
      });
      const low = [];
      for (let x = -80; x <= 1160; x += 40)
        low.push([x, 262 + 40 * (noise(x * 5e-3, 9) - 0.5) + x * 0.09]);
      spot(
        c,
        low.concat([
          [1160, 760],
          [-80, 760],
        ]),
        mixc(GOLD, PAPERW, 0.6),
        { a: 0.3, op: 'source-over', mis: 5, wob: 8, step: 30 },
      );
      const streaks = [];
      for (let k = 0; k < 14; k++) {
        const y = 34 + k * 20 + (h01(k, 11) - 0.5) * 8,
          x0 = 300 + h01(k, 12) * 520,
          L = 120 + h01(k, 13) * 360,
          P = [];
        for (let i = 0; i <= 8; i++) {
          const x = x0 + (L * i) / 8;
          P.push([x, y + x * 0.055 - 30 + 3 * Math.sin(i * 0.9 + k)]);
        }
        streaks.push(P);
      }
      lines(c, streaks, { w: 1.2, col: [110, 140, 180], a: 0.3, jit: 0.6 });
      c.restore();
      winFrame(c, false);
    }
    function nightSky(c) {
      const band = (y0, amp, seed, tilt) => {
        const P = [
          [-80, -80],
          [1160, -80],
        ];
        for (let x = 1160; x >= -80; x -= 40)
          P.push([x, y0 + amp * (noise(x * 4e-3, seed) - 0.5) * 2 + x * tilt]);
        return P;
      };
      spot(c, SKYP, NSKY, { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.04 });
      c.save();
      c.beginPath();
      pathOf(c, SKYP);
      c.clip();
      spot(c, band(120, 40, 3, 0.05), mixc(NSKY, NIGHT, 0.45), {
        a: 1,
        op: 'source-over',
        mis: 5,
        wob: 6,
        step: 30,
        tooth: 0.06,
      });
      const low = [];
      for (let x = -80; x <= 1160; x += 40)
        low.push([x, 280 + 40 * (noise(x * 5e-3, 9) - 0.5) + x * 0.09]);
      spot(
        c,
        low.concat([
          [1160, 760],
          [-80, 760],
        ]),
        mixc(NSKY, [120, 120, 190], 0.5),
        { a: 1, op: 'source-over', mis: 5, wob: 8, step: 30, tooth: 0.06 },
      );
      const R0 = rng(4712),
        fe = [];
      for (let i = 0; i < 260; i++) {
        const x = -60 + R0() * 1200,
          y =
            i % 2
              ? 120 + 40 * (noise(x * 4e-3, 3) - 0.5) * 2 + x * 0.05
              : 280 + 40 * (noise(x * 5e-3, 9) - 0.5) + x * 0.09,
          a = 0.95 + R0() * 0.5,
          L = 8 + R0() * R0() * 26,
          sd = R0() < 0.5 ? -1 : 1;
        fe.push([
          [x, y],
          [x + Math.cos(a) * L * sd, y + Math.sin(a) * L * sd],
        ]);
      }
      lines(c, fe, { w: 1.6, col: mixc(NSKY, NIGHT, 0.2), a: 0.8, jit: 0.8 });
      const R = rng(4711),
        st = [];
      for (let i = 0; i < 190; i++) {
        const x = R() * 1080,
          y = R() * 470,
          r = 0.6 + R() * R() * 2.2;
        if (y > horizonY(x) - 14) continue;
        st.push([x, y, r]);
      }
      for (const [x, y, r] of st) dot(c, x, y, r, LINK, 0.5 + 0.45 * h01(x | 0, y | 0, 3));
      for (const [x, y, r] of st)
        if (r > 1.9) {
          pen(
            c,
            [
              [x - 7, y],
              [x + 7, y],
            ],
            { w: 0.9, col: LINK, a: 0.6, wob: 0.2, taper: 0.5 },
          );
          pen(
            c,
            [
              [x, y - 7],
              [x, y + 7],
            ],
            { w: 0.9, col: LINK, a: 0.6, wob: 0.2, taper: 0.5 },
          );
        }
      c.restore();
      winFrame(c, true);
    }
    function winFrame(c, night) {
      const [wx0, wy0, wx1, wy1] = WIN,
        WP = [
          [wx0, wy0],
          [wx1, wy0],
          [wx1, wy1],
          [wx0, wy1],
        ],
        mx = (wx0 + wx1) / 2,
        tr = wy0 + (wy1 - wy0) * 0.4,
        ink = night ? LINK : INK;
      spot(c, WP, night ? [36, 40, 84] : mixc(SKY, PAPERW, 0.4), {
        a: 1,
        op: 'source-over',
        mis: 3,
        wob: 1.2,
        tooth: night ? 0.12 : void 0,
      });
      c.save();
      c.beginPath();
      pathOf(c, WP);
      c.clip();
      if (!night)
        spot(c, ellipse(mx, wy1 - 60, 130, 56, 0, 30), mixc(PAPERW, GOLD, 0.12), {
          a: 1,
          op: 'source-over',
          mis: 3,
          wob: 4,
        });
      const clouds = [];
      for (let k = 0; k < 5; k++) {
        const y = wy0 + 20 + k * 28 + h01(k, 1) * 10,
          x0 = wx0 + 10 + h01(k, 2) * 90,
          L = 60 + h01(k, 3) * 90;
        clouds.push([
          [x0, y],
          [x0 + L * 0.5, y - 2],
          [x0 + L, y + 1],
        ]);
      }
      lines(c, clouds, { w: 1.5, col: night ? [90, 96, 160] : [120, 160, 200], a: 0.6, jit: 0.8 });
      c.restore();
      pen(
        c,
        [
          [wx0, wy0],
          [wx0, wy1],
          [wx1, wy1],
          [wx1, wy0],
          [wx0, wy0],
        ],
        { w: night ? 2.2 : 4.2, col: ink, a: night ? 0.6 : 1, taper: 0, land: 0.1 },
      );
      pen(
        c,
        [
          [mx, wy0 + 12],
          [mx, wy1 - 12],
        ],
        { w: night ? 1.6 : 3.2, col: ink, a: night ? 0.5 : 1, taper: 0 },
      );
      pen(
        c,
        [
          [wx0 + 12, tr],
          [wx1 - 12, tr],
        ],
        { w: night ? 1.6 : 3.2, col: ink, a: night ? 0.5 : 1, taper: 0 },
      );
      pen(
        c,
        [
          [wx0 - 18, wy1 + 8],
          [wx1 + 24, wy1 + 8],
        ],
        { w: night ? 1.6 : 3, col: ink, a: night ? 0.5 : 1, taper: 0.05 },
      );
    }
    const DAYPOOL = (() => {
      const o = [],
        R = rng(6262),
        c = Math.cos(0.13),
        s = Math.sin(0.13);
      for (let i = 0; i < 2200; i++) {
        const x = -80 + R() * 1240,
          y = 478 + R() * 500,
          dx = x - 520,
          dy = y - 728,
          d = Math.hypot((dx * c + dy * s) / 640, (-dx * s + dy * c) / 190),
          L = 30 + R() * 60,
          a = 0.13 + (R() - 0.5) * 0.08;
        if (d > 1 || !inPeach(x, y) || y < horizonY(x) + 24 || R() > Math.pow(1 - d, 0.7) * 0.6)
          continue;
        o.push([
          [x - (Math.cos(a) * L) / 2, y - (Math.sin(a) * L) / 2],
          [x + (Math.cos(a) * L) / 2, y + (Math.sin(a) * L) / 2],
        ]);
      }
      return o;
    })();
    function dayBg(c) {
      ground(c, PAPER);
      daySky(c);
      peachSkin(c, { cx: PK.cx, cy: PK.cy, r: PK.r, light: -2.9, dusk: 0 });
      lines(c, DAYPOOL, { w: 1.6, col: mixc(GOLD, PAPERW, 0.5), a: 0.6, jit: 0.8 });
    }
    const nightBg = (c) => nightSky(c);
    const onFruit = (x, y) => inPeach(x, y) && y > horizonY(x) + 8;
    const NIGHTH = thin(
      hatchRuns(-80, 300, 1160, 1160, -0.62, 6.2, 6, (x, y) => (onFruit(x, y) ? 0.72 : 0), 21),
      5,
    ).concat(
      thin(
        hatchRuns(
          -80,
          300,
          1160,
          1160,
          0.95,
          8.5,
          6,
          (x, y) => (onFruit(x, y) ? 0.42 + 0.4 * ramp(y, 600, 1080) : 0),
          22,
        ),
        5,
      ),
    );
    const nightPeach = (c) => {
      lines(c, NIGHTH, { w: 2.3, col: [112, 124, 226], a: 0.9, jit: 0.8 });
      const hz = [];
      for (let x = -40; x <= 1120; x += 12) hz.push([x, horizonY(x) + 4]);
      pen(c, hz, { w: 3, col: LINK, a: 0.75, wob: 1, taper: 0.02, land: 0, step: 5 });
    };
    const RIPEH = [
      thin(
        hatchRuns(
          -80,
          300,
          1160,
          1160,
          -0.5,
          7,
          6,
          (x, y) =>
            onFruit(x, y)
              ? clamp(0.4 + 1.1 * (fbm(x * 6e-3, y * 6e-3, 41, 3) - 0.5) + 0.25 * ramp(y, 500, 1100))
              : 0,
          11,
        ),
        5,
      ),
      thin(
        hatchRuns(
          -80,
          300,
          1160,
          1160,
          0.95,
          6.4,
          6,
          (x, y) =>
            onFruit(x, y)
              ? clamp(0.05 + 1.8 * (fbm(x * 6e-3, y * 6e-3, 43, 3) - 0.42) + 0.2 * ramp(y, 600, 1100))
              : 0,
          12,
        ),
        5,
      ),
      thin(
        hatchRuns(
          -80,
          300,
          1160,
          1160,
          -1.25,
          5.6,
          5,
          (x, y) =>
            onFruit(x, y)
              ? clamp(2.2 * (fbm(x * 7e-3, y * 7e-3, 47, 3) - 0.46) + 0.3 * ramp(y, 600, 1100))
              : 0,
          13,
        ),
        5,
      ),
    ];
    const RIPC = [
      [176, 118, 82],
      [138, 86, 58],
      [98, 56, 40],
    ];
    function ripePass(c, j) {
      lines(c, RIPEH[j], { w: [1.8, 1.6, 1.5][j], col: RIPC[j], a: 0.62, jit: 0.9 });
      stipple(
        c,
        [
          [-40, 300],
          [1120, 300],
          [1120, 1100],
          [-40, 1100],
        ],
        (x, y) =>
          onFruit(x, y) ? 0.34 * clamp(fbm(x * 6e-3, y * 6e-3, 41, 3) * 2.1 - 0.6 + j * 0.1) : 0,
        { sp: 5, r: 2.5, col: [78, 44, 30], a: 0.62, clip: false, k: 6291 + j * 17 },
      );
    }
    const WRINK = memo('dew-wrinkles', () => {
      const R = rng(62),
        o = [];
      for (let i = 0; i < 40; i++) {
        const x = rr(R, -20, 1100),
          y = rr(R, horizonY(x) + 30, 1060),
          pts = [];
        let ang = Math.atan2(y - PK.cy, x - PK.cx) + Math.PI / 2 + rr(R, -0.5, 0.5);
        let px = x,
          py = y;
        for (let k = 0; k < 9; k++) {
          pts.push([px, py]);
          px += Math.cos(ang) * 16;
          py += Math.sin(ang) * 16;
          ang += rr(R, -0.3, 0.3);
        }
        o.push(pts);
      }
      return o;
    });
    function ripen(g, ripe) {
      if (ripe <= 0) return;
      const n = (ripe > 0.06 ? 1 : 0) + (ripe > 0.38 ? 1 : 0) + (ripe > 0.7 ? 1 : 0);
      g.save();
      g.globalCompositeOperation = 'multiply';
      for (let j = 0; j < n; j++)
        drawLayer(
          g,
          layer('dew-ripe' + j + (BOIL % 3), (c) => ripePass(c, j), { boil: BOIL % 3 }),
        );
      g.restore();
      const segs = WRINK.slice(0, Math.floor(WRINK.length * ripe));
      if (!segs.length) return;
      lines(g, segs, { w: 3, col: [84, 44, 32], a: 0.85, jit: 1.2 });
      lines(
        g,
        segs.map((P) => P.map((p) => [p[0] + 2.5, p[1] + 3])),
        { w: 1.4, col: [255, 214, 170], a: 0.5, jit: 1 },
      );
    }
    function oldFly(g, F, age) {
      drawFly(g, { ...F, age, film: 1 - 0.92 * age });
      if (age < 0.15) return;
      const T = FLY_T(F),
        sp = lerp(10, 4.8, age),
        w = Math.max(0.8, F.s * 34e-4);
      for (const P of [FLYP.abdomen, FLYP.thorax])
        hatch(g, T.fa(P), {
          ang: (F.rot || 0) + 0.8,
          sp,
          w,
          col: [124, 122, 118],
          a: 0.6,
          st: 5,
          jit: 0.4,
        });
    }
    function sunAt(ph) {
      const a = lerp(SA0, SA1, ph);
      return [SUN_C[0] + Math.cos(a) * SUN_R, SUN_C[1] + Math.sin(a) * SUN_R];
    }
    function daysDraw(g, S) {
      const f2 = S.f - (S.f & 1),
        P = dayPlate(S.f),
        night = P.night,
        u = clamp((f2 - HF(38)) / (HF(40) - HF(38) - 1));
      drawLayer(g, layer('dew-day' + (BOIL % 3), dayBg, { boil: BOIL % 3 }));
      ripen(g, Math.pow(u, 0.8));
      if (night) {
        g.save();
        g.globalCompositeOperation = 'multiply';
        drawLayer(g, layer('dew-nightP' + (BOIL % 3), nightPeach, { boil: BOIL % 3 }));
        g.restore();
      }
      const hatched = P.i >= 2;
      if (hatched) {
        const tn = [];
        for (let k = 0; k < 4; k++) {
          const e = EGGS[k],
            n2 = Math.min(12, 1 + P.i),
            R = rng(700 + k);
          let x = e.x,
            y = e.y + 24,
            a = Math.PI / 2 + rr(R, -0.6, 0.6);
          const T = [[x, y]];
          for (let j2 = 0; j2 < n2; j2++) {
            a += rr(R, -0.9, 0.9);
            x += Math.cos(a) * 13;
            y += Math.sin(a) * 13;
            T.push([x, y]);
          }
          tn.push(T);
        }
        lines(g, tn, { w: 1.8, col: night ? PCLD : PCL, a: 0.7, jit: 0.8 });
      }
      drawEggs(g, S, {
        done: true,
        chorion: hatched ? 0.5 : 1,
        fill: hatched ? [238, 226, 208] : void 0,
      });
      if (hatched)
        for (const e of EGGS) {
          const T = FLY_T({ x: e.x, y: e.y, s: EGG_S, rot: e.rot });
          pen(
            g,
            T.fa([
              [-0.14, -0.36],
              [-0.02, -0.3],
              [0.12, -0.38],
            ]),
            { w: 1.5, col: INK, a: 0.85, taper: 0.3 },
          );
        }
      const age = Math.min(0.95, 1.15 * u),
        j = night ? 0 : 1,
        F0 = femaleAt(38);
      const F = {
        ...F0,
        x: F0.x + j * (h01(P.i, 1, 62) - 0.5) * 150,
        y: F0.y + j * (h01(P.i, 2, 62) - 0.5) * 70,
        rot: F0.rot + j * (h01(P.i, 3, 62) - 0.5) * 1.1,
        legs: 'stand',
        guides: 0,
        wingL: 0.05,
        wingR: 0.05 + 0.25 * age * (night ? 1 : h01(P.i, 4, 62)),
        light: night ? [0.4, -0.9] : [-0.55, -0.83],
        shadow: true,
        shadowOff: [0.06, 0.08],
        shadowA: 1.3,
      };
      oldFly(g, F, age);
      if (night) drawLayer(g, layer('dew-night' + (BOIL % 3), nightBg, { boil: BOIL % 3 }));
      const pc = night ? PCLD : PCL;
      compass(g, SUN_C[0], SUN_C[1], SUN_R, {
        a0: -2.5,
        a1: -0.45,
        a: 0.55,
        center: false,
        col: pc,
        w: 1.5,
      });
      for (let k = 0; k <= 10; k++) {
        const a = lerp(-2.42, -0.52, k / 10),
          x = SUN_C[0] + Math.cos(a) * SUN_R,
          y = SUN_C[1] + Math.sin(a) * SUN_R;
        pencil(
          g,
          [
            [x - Math.cos(a) * 10, y - Math.sin(a) * 10],
            [x + Math.cos(a) * 10, y + Math.sin(a) * 10],
          ],
          { a: 0.55, col: pc, over: 0, double: false },
        );
      }
      const [sx, sy] = sunAt(P.ph);
      for (const back of [0.22, 0.44]) {
        const q = P.ph - back;
        if (q < 0) continue;
        const [gx2, gy2] = sunAt(q);
        compass(g, gx2, gy2, night ? 40 : 52, { a: 0.3, col: pc, center: false });
      }
      g.save();
      g.beginPath();
      pathOf(g, SKYP);
      g.clip();
      if (!night) {
        const lr = [];
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * TAU + P.i * 0.3 + 0.13,
            r1 = k % 2 ? 128 : 166;
          lr.push([
            [sx + Math.cos(a) * 102, sy + Math.sin(a) * 102],
            [sx + Math.cos(a) * r1, sy + Math.sin(a) * r1],
          ]);
        }
        lines(g, lr, { w: 2.2, col: mixc(GOLD, VERM, 0.22), a: 0.95, jit: 0.6 });
        compass(g, sx, sy, 74, { a: 0.55, col: PCL, cs: 7 });
        spot(g, ellipse(sx, sy, 52, 52, 0, 34), GOLD, { a: 0.95, op: 'multiply', mis: 3, wob: 1 });
        spot(g, ellipse(sx - 13, sy - 15, 17, 11, -0.6, 18), PAPERW, {
          a: 1,
          op: 'source-over',
          mis: 0,
          wob: 0.8,
          tooth: 0,
        });
        pen(g, close(ellipse(sx, sy, 52, 52, 0, 48)), { w: 3.4, col: INK, taper: 0 });
        const rays = [];
        for (let k = 0; k < 16; k++) {
          const a = (k / 16) * TAU + P.i;
          rays.push([
            [sx + Math.cos(a) * 64, sy + Math.sin(a) * 64],
            [sx + Math.cos(a) * (82 + 12 * (k % 2)), sy + Math.sin(a) * (82 + 12 * (k % 2))],
          ]);
        }
        lines(g, rays, { w: 2.8, col: INK, a: 0.9, jit: 0.6 });
      } else {
        const rot = -0.5 + P.ph * 0.8,
          cr = [];
        for (let k = 0; k <= 28; k++) {
          const t = -Math.PI / 2 + (k / 28) * Math.PI;
          cr.push([Math.cos(t) * 46, Math.sin(t) * 46]);
        }
        for (let k = 28; k >= 0; k--) {
          const t = -Math.PI / 2 + (k / 28) * Math.PI;
          cr.push([Math.cos(t) * 16, Math.sin(t) * 46]);
        }
        const CR = xf(cr, sx, sy, 1, rot);
        const mt = [];
        for (let k = 0; k < 14; k++) {
          const a = (k / 14) * TAU + 0.2,
            r1 = k % 2 ? 76 : 92;
          mt.push([
            [sx + Math.cos(a) * 62, sy + Math.sin(a) * 62],
            [sx + Math.cos(a) * r1, sy + Math.sin(a) * r1],
          ]);
        }
        lines(g, mt, { w: 1.7, col: LINK, a: 0.85, jit: 0.5 });
        spot(g, CR, LINK, { a: 1, op: 'source-over', mis: 2, wob: 0.6, tooth: 0.15 });
        pen(g, close(CR), { w: 1.8, col: LINK, taper: 0 });
        pencil(g, xf(ellipse(0, 0, 46, 46, 0, 30, Math.PI / 2, Math.PI * 1.5), sx, sy, 1, rot), {
          a: 0.45,
          col: PCLD,
          over: 0,
        });
        compass(g, sx, sy, 54, { a: 0.45, col: PCLD, cs: 6 });
      }
      g.restore();
      const n = Math.min(40, Math.round(40 * (1 - Math.pow(1 - u, 1.5))));
      tally(g, n, pc, night ? 0.9 : 0.8);
    }
    const tally = (g, n, col, a) => {
      for (let i = 0; i < n; i++) {
        const grp = (i / 5) | 0,
          k = i % 5,
          row = (grp / 4) | 0,
          cl = grp % 4,
          gx = 792 + cl * 66 + row * 10,
          gy = 28 + row * 72,
          j = (q) => h01(i, q, 61) - 0.5;
        if (k < 4) {
          const x = gx + k * 12;
          pencil(
            g,
            [
              [x + j(1) * 3, gy + j(2) * 5],
              [x + 2 + j(3) * 4, gy + 52 + j(4) * 5],
            ],
            { a, col, w: 2.3, over: 3, double: true },
          );
        } else
          pencil(
            g,
            [
              [gx - 10 + j(1) * 4, gy + 44 + j(2) * 4],
              [gx + 48 + j(3) * 4, gy + 8 + j(4) * 4],
            ],
            { a, col, w: 2.3, over: 4 },
          );
      }
    };
    const LB = [-40, 1160],
      LT = [1150, 200],
      LWD = 330;
    const LA = Math.atan2(LT[1] - LB[1], LT[0] - LB[0]),
      LL = Math.hypot(LT[0] - LB[0], LT[1] - LB[1]);
    const LD = [Math.cos(LA), Math.sin(LA)],
      LN = [-Math.sin(LA), Math.cos(LA)];
    const leafPt = (s, w) => [LB[0] + LD[0] * s * LL + LN[0] * w, LB[1] + LD[1] * s * LL + LN[1] * w];
    const leafW = (s) => LWD * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(clamp(s), 0.8))), 0.78);
    const leafSW = (x, y) => {
      const dx = x - LB[0],
        dy = y - LB[1];
      return [(dx * LD[0] + dy * LD[1]) / LL, dx * LN[0] + dy * LN[1]];
    };
    const DROP = leafPt(0.5, 6),
      DR = 236,
      DRY = 0.9;
    const SUN = [270, 190],
      SUN_RR = 70;
    const LIT = (() => {
      const x = DROP[0] - SUN[0],
        y = DROP[1] - SUN[1],
        l = Math.hypot(x, y);
      return [x / l, y / l];
    })();
    const FROT = Math.atan2(LD[0], -LD[1]);
    const DRINK = (() => {
      const h = LD,
        ra = 1 / Math.hypot(h[0] / DR, h[1] / (DR * DRY)),
        e = [DROP[0] - h[0] * ra, DROP[1] - h[1] * ra],
        s = 420,
        head = [e[0] - h[0] * 20, e[1] - h[1] * 20];
      return { e, s, head, c: [head[0] - h[0] * s * 0.5, head[1] - h[1] * s * 0.5] };
    })();
    const WALK0 = [DRINK.c[0] - LD[0] * 150, DRINK.c[1] - LD[1] * 150];
    const WATER = mixc(mixc(LEAF, PAPERW, 0.64), SKY, 0.3);
    function leafPoly(k = 1) {
      return memo('dew-leafP' + k, () => {
        const R = [],
          L = [];
        for (let i = 0; i <= 90; i++) {
          const s = i / 90,
            t = (s * 34) % 1,
            w = leafW(s) * k * (1 + 0.045 * (s > 0.06 && s < 0.97 ? t * t : 0));
          R.push(leafPt(s, w));
          L.push(leafPt(s, -w * (1 + 0.01 * Math.sin(s * 50))));
        }
        return R.concat(L.reverse());
      });
    }
    function leafFlow() {
      return memo('dew-leafFlow', () => {
        const field = (x, y) => {
          const dx = x - LB[0],
            dy = y - LB[1],
            s = (dx * LD[0] + dy * LD[1]) / LL,
            w = dx * LN[0] + dy * LN[1],
            q = clamp(Math.abs(w) / (leafW(s) + 1));
          return LA + Math.sign(w || 1) * lerp(1, 0.3, q);
        };
        return flowLines(leafPoly(), field, { sep: 8, step: 3, min: 18, maxN: 120, seed: 62 });
      });
    }
    const inLeaf = (x, y, k = 1) => {
      const [s, w] = leafSW(x, y);
      return s >= 0 && s <= 1 && Math.abs(w) < leafW(s) * k;
    };
    const LEAFH = {
      sh: thin(
        hatchRuns(
          -60,
          150,
          1160,
          1160,
          Math.atan2(LIT[1], LIT[0]) + 1.35,
          4.6,
          4,
          (x, y) => (inLeaf(x - LIT[0] * 28, y - LIT[1] * 28) && !inLeaf(x, y, 0.985) ? 1 : 0),
          31,
        ),
        4,
      ),
      half: thin(
        hatchRuns(
          -60,
          150,
          1160,
          1160,
          LA + 0.95,
          6,
          5,
          (x, y) => {
            const [s, w] = leafSW(x, y);
            return s > 0 && s < 1 && w > 0 && w < leafW(s) * 0.93
              ? 0.62 + 0.3 * ramp(w / (leafW(s) + 1), 0.3, 0.9)
              : 0;
          },
          32,
        ),
        5,
      ),
    };
    const BLINDS = (() => {
      const ang = Math.atan2(LIT[1], LIT[0]),
        dx = Math.cos(ang),
        dy = Math.sin(ang),
        nx = -dy,
        ny = dx,
        o = [];
      for (let k = 0; k < 7; k++) {
        const off = -700 + k * 240 + (h01(k, 1, 63) - 0.5) * 60,
          wd = 70 + h01(k, 2, 63) * 90,
          O = [SUN[0] - dx * 500 + nx * off, SUN[1] - dy * 500 + ny * off],
          R = rng(900 + k);
        for (let s = 0; s < wd; s += 3.6) {
          let t = 0;
          while (t < 2400) {
            const L = 60 + R() * 220,
              gap = R() < 0.4 ? 6 + R() * 30 : 2,
              x = O[0] + nx * s + dx * t,
              y = O[1] + ny * s + dy * t;
            if (y > 280 || y + dy * L > 280)
              o.push([
                [x, y],
                [x + dx * L, y + dy * L],
              ]);
            t += L + gap;
          }
        }
      }
      return o;
    })();
    function dawnBg(c) {
      ground(c, PAPERW);
      lines(c, BLINDS, { w: 2.3, col: mixc(GOLD, PAPERW, 0.28), a: 0.62, jit: 0.9 });
      dotGrid(c, { a: 0.16, box: [0, 350, W, H] });
      spot(
        c,
        [
          [-60, -60],
          [1140, -60],
          [1140, 322],
          [-60, 322],
        ],
        PAPERW,
        { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true },
      );
      const band = (y0, amp, seed) => {
        const P = [
          [-60, y0 + 80],
          [1140, y0 + 60],
        ];
        for (let x = 1140; x >= -60; x -= 60) P.push([x, y0 + (noise(x * 6e-3, seed) - 0.5) * amp]);
        return P;
      };
      spot(
        c,
        [
          [-60, -60],
          [1140, -60],
        ].concat(band(70, 40, 70).slice(2)),
        mixc(LEAF, PAPERW, 0.78),
        { a: 0.45, op: 'multiply', mis: 4, wob: 6, step: 30 },
      );
      spot(
        c,
        band(200, 50, 71)
          .slice(2)
          .concat([
            [-60, 330],
            [1140, 330],
          ]),
        mixc(GOLD, PAPERW, 0.5),
        { a: 0.6, op: 'multiply', mis: 4, wob: 6, step: 30 },
      );
      const cl = [];
      for (let k = 0; k < 9; k++) {
        const y = 30 + k * 26 + h01(k, 1, 72) * 10,
          x0 = 560 + h01(k, 2, 72) * 420,
          L = 90 + h01(k, 3, 72) * 200;
        cl.push([
          [x0, y],
          [x0 + L * 0.5, y - 3],
          [x0 + L, y + 1],
        ]);
      }
      lines(c, cl, { w: 1.6, col: [150, 160, 120], a: 0.45, jit: 0.8 });
      const lr = [];
      for (let k = 0; k < 30; k++) {
        const a = (k / 30) * TAU + 0.05,
          r1 = SUN_RR + (k % 3 === 0 ? 150 : k % 2 ? 74 : 108) + h01(k, 7, 63) * 22;
        lr.push([
          [SUN[0] + Math.cos(a) * (SUN_RR + 40), SUN[1] + Math.sin(a) * (SUN_RR + 40)],
          [SUN[0] + Math.cos(a) * r1, SUN[1] + Math.sin(a) * r1],
        ]);
      }
      lines(c, lr, { w: 2.4, col: mixc(GOLD, VERM, 0.18), a: 0.9, jit: 0.6 });
      compass(c, SUN[0], SUN[1], SUN_RR + 30, { a: 0.5, col: PCL, cs: 8, w: 1.4 });
      spot(c, ellipse(SUN[0], SUN[1], SUN_RR, SUN_RR, 0, 44), GOLD, {
        a: 0.95,
        op: 'multiply',
        mis: 3,
        wob: 1,
      });
      spot(c, ellipse(SUN[0] - 20, SUN[1] - 22, 20, 13, -0.6, 20), PAPERW, {
        a: 1,
        op: 'source-over',
        mis: 0,
        wob: 0.8,
        tooth: 0,
      });
      pen(c, close(ellipse(SUN[0], SUN[1], SUN_RR, SUN_RR, 0, 56)), { w: 3.2, col: INK, taper: 0 });
      const sr = [];
      for (let k = 0; k < 18; k++) {
        const a = (k / 18) * TAU + 0.1;
        sr.push([
          [SUN[0] + Math.cos(a) * (SUN_RR + 10), SUN[1] + Math.sin(a) * (SUN_RR + 10)],
          [
            SUN[0] + Math.cos(a) * (SUN_RR + 22 + 12 * (k % 2)),
            SUN[1] + Math.sin(a) * (SUN_RR + 22 + 12 * (k % 2)),
          ],
        ]);
      }
      lines(c, sr, { w: 2.6, col: INK, a: 0.85, jit: 0.5 });
      const wood = [214, 188, 146];
      for (const [x0, x1] of [
        [22, 52],
        [522, 556],
        [1030, 1062],
      ]) {
        spot(
          c,
          [
            [x0, -60],
            [x1, -60],
            [x1, 304],
            [x0, 304],
          ],
          wood,
          { a: 0.9, op: 'multiply', mis: 3, wob: 1.5 },
        );
        pen(
          c,
          [
            [x0, -50],
            [x0, 304],
          ],
          { w: 2.8, col: INK, taper: 0 },
        );
        pen(
          c,
          [
            [x1, -50],
            [x1, 304],
          ],
          { w: 2.8, col: INK, taper: 0 },
        );
      }
      spot(
        c,
        [
          [52, 96],
          [1030, 92],
          [1030, 122],
          [52, 126],
        ],
        wood,
        { a: 0.9, op: 'multiply', mis: 3, wob: 1.5 },
      );
      pen(
        c,
        [
          [52, 96],
          [522, 95],
        ],
        { w: 2.6, col: INK, taper: 0 },
      );
      pen(
        c,
        [
          [556, 94],
          [1030, 92],
        ],
        { w: 2.6, col: INK, taper: 0 },
      );
      pen(
        c,
        [
          [52, 126],
          [522, 125],
        ],
        { w: 2.6, col: INK, taper: 0 },
      );
      pen(
        c,
        [
          [556, 124],
          [1030, 122],
        ],
        { w: 2.6, col: INK, taper: 0 },
      );
      spot(
        c,
        [
          [-60, 300],
          [1140, 296],
          [1140, 348],
          [-60, 352],
        ],
        wood,
        { a: 0.95, op: 'multiply', mis: 3, wob: 1.5 },
      );
      pen(
        c,
        [
          [-60, 300],
          [1140, 296],
        ],
        { w: 3.4, col: INK, taper: 0 },
      );
      pen(
        c,
        [
          [-60, 350],
          [1140, 346],
        ],
        { w: 3, col: INK, taper: 0 },
      );
      hatch(
        c,
        [
          [-60, 350],
          [1140, 346],
          [1140, 384],
          [-60, 390],
        ],
        { ang: -0.2, sp: 5, w: 1, col: INK, a: 0.45, tone: (x, y) => 1 - ramp(y, 350, 390) },
      );
      peachSkin(c, { cx: 1170, cy: 1190, r: 520, light: -2.4, ripe: 1, suture: false });
      const LP = leafPoly();
      lines(c, LEAFH.sh, { w: 1.2, col: [110, 96, 64], a: 0.7, jit: 0.5 });
      spot(c, leafPoly(0.94), LEAF, { a: 0.6, op: 'multiply', mis: 5, wob: 1.5, step: 8 });
      c.globalCompositeOperation = 'multiply';
      lines(c, LEAFH.half, { w: 1.3, col: mixc(LEAF, INK, 0.3), a: 0.55, jit: 0.5 });
      c.globalCompositeOperation = 'source-over';
      const runs = [];
      for (const line of leafFlow()) {
        let run = null;
        const thr = h01(line.length, Math.round(line[0][0]), 64) * 0.5 + 0.15;
        for (const p of line) {
          const dx2 = p[0] - LB[0],
            dy2 = p[1] - LB[1],
            s = (dx2 * LD[0] + dy2 * LD[1]) / LL,
            w = dx2 * LN[0] + dy2 * LN[1],
            tone =
              0.2 +
              0.45 * (w > 0 ? 1 : 0) * (0.4 + (0.6 * Math.abs(w)) / (leafW(s) + 1)) +
              0.35 * ramp(Math.abs(w) / (leafW(s) + 1), 0.7, 1) +
              0.25 * (fbm(p[0] * 0.01, p[1] * 0.01, 65, 2) - 0.5);
          if (tone > thr) {
            if (!run) {
              run = [];
              runs.push(run);
            }
            run.push(p);
          } else run = null;
        }
      }
      lines(
        c,
        runs.filter((r) => r.length > 1),
        { w: 1, col: mixc(INK, [20, 70, 40], 0.5), a: 0.55, jit: 0.4 },
      );
      const veins = [];
      for (let k = 0; k < 10; k++) {
        const s0 = 0.08 + k * 0.083;
        for (const sd of [-1, 1]) {
          const s1 = Math.min(0.98, s0 + 0.17),
            w1 = leafW(s1) * 0.9 * sd;
          veins.push(
            spline(
              [
                leafPt(s0, 0),
                leafPt(s0 + 0.035, w1 * 0.4),
                leafPt(s0 + 0.09, w1 * 0.78),
                leafPt(s1, w1),
              ],
              false,
              8,
            ),
          );
        }
      }
      lines(c, veins, { w: 3, col: [236, 238, 200], a: 0.8, jit: 0.3 });
      lines(
        c,
        veins.map((P) => P.map((p) => [p[0] + 1.8, p[1] + 1.8])),
        { w: 1, col: INK, a: 0.55, jit: 0.3 },
      );
      const mid = [];
      for (let i = 0; i <= 40; i++) mid.push(leafPt(-0.02 + i / 40, 0));
      pen(c, mid, { w: 9, col: [240, 240, 206], a: 1, taper: 0.3, land: 0 });
      pen(
        c,
        mid.map((p) => [p[0] + LN[0] * 5, p[1] + LN[1] * 5]),
        { w: 1.4, col: INK, a: 0.75, taper: 0.3 },
      );
      pen(c, close(LP), { w: 3, col: INK, step: 4 });
      pencil(c, [leafPt(-0.04, 0), leafPt(1.04, 0)], { a: 0.4, col: PCL });
    }
    const dawnPlate = (g) => drawLayer(g, layer('dew-dawn' + (BOIL % 3), dawnBg, { boil: BOIL % 3 }));
    const NW = 1.333;
    const RHO = memo('dew-rho', () => {
      const N = 256,
        d = [];
      for (let i = 0; i <= N; i++) {
        const r = i / N;
        d.push(2 * (Math.asin(r) - Math.asin(r / NW)));
      }
      return d;
    });
    function rhoOf(de) {
      const d = RHO,
        N = d.length - 1;
      if (de <= 0) return 0;
      if (de >= d[N]) return 1;
      let lo = 0,
        hi = N;
      while (hi - lo > 1) {
        const m = (lo + hi) >> 1;
        if (d[m] < de) lo = m;
        else hi = m;
      }
      return (lo + (de - d[lo]) / (d[hi] - d[lo])) / N;
    }
    function lensFn(D, R, rip, E, tr) {
      return (p) => {
        const r = Math.hypot(p[0], p[1]);
        if (r < 1e-6) return [D[0], D[1]];
        const rho = rhoOf(Math.min(1.5, r * 1.04)),
          k = rho / r;
        let x = D[0] - p[0] * k * R,
          y = D[1] - p[1] * k * R * DRY;
        if (rip > 0) {
          const dx = x - E[0],
            dy = y - E[1],
            d = Math.hypot(dx, dy) || 1,
            o = rip * 9 * Math.sin(d / 12 - tr) * Math.exp(-d / 280);
          x += (dx / d) * o;
          y += (dy / d) * o;
        }
        return [x, y];
      };
    }
    const LSUN = [-0.33, -0.01],
      LPEACH = [0.22, 0.52];
    const LW_ = memo('dew-lensworld', () => {
      const rect = (x0, y0, x1, y1) =>
        resample(
          [
            [x0, y0],
            [x1, y0],
            [x1, y1],
            [x0, y1],
            [x0, y0],
          ],
          0.015,
        );
      const circ = (x, y, r, n = 64) => resample(close(ellipse(x, y, r, r, 0, n)), 0.015);
      const grid = [];
      for (let k = -9; k <= 9; k++) {
        const c = k * 0.15;
        grid.push(
          resample(
            [
              [-1.5, c],
              [1.5, c],
            ],
            0.02,
          ),
          resample(
            [
              [c, -1.5],
              [c, 1.5],
            ],
            0.02,
          ),
        );
      }
      return {
        grid,
        glass: rect(-0.52, -0.62, 0.26, 0.16),
        dawn: rect(-0.52, -0.02, 0.26, 0.16),
        postL: rect(-0.56, -0.66, -0.52, 0.16),
        postR: rect(0.26, -0.66, 0.3, 0.16),
        barV: rect(-0.145, -0.62, -0.105, 0.16),
        barH: rect(-0.52, -0.2, 0.26, -0.16),
        rail: rect(-1.5, 0.16, 1.5, 0.25),
        sill: rect(-1.5, 0.25, 1.5, 1.6),
        stripes: [0, 1, 2, 3].map((k) =>
          resample(
            [
              [-1.2 + k * 0.5, 0.25],
              [-1 + k * 0.5, 0.25],
              [-0.2 + k * 0.5, 1.6],
              [-0.4 + k * 0.5, 1.6],
              [-1.2 + k * 0.5, 0.25],
            ],
            0.03,
          ),
        ),
        sun: circ(LSUN[0], LSUN[1], 0.1, 40),
        peach: circ(LPEACH[0], LPEACH[1], 0.3, 70),
      };
    });
    function flySil(q, k, rot) {
      const co = Math.cos(rot),
        sn = Math.sin(rot),
        T = (P) =>
          P.map((p) => [q[0] + (p[0] * co - p[1] * sn) * k, q[1] + (p[0] * sn + p[1] * co) * k]);
      return {
        body: T(close(ellipse(0, 0.18, 0.15, 0.32, 0, 20))),
        th: T(close(ellipse(0, -0.19, 0.15, 0.15, 0, 16))),
        hd: T(close(ellipse(0, -0.41, 0.16, 0.09, 0, 14))),
        wl: T(close(ellipse(-0.22, 0.12, 0.1, 0.36, 0.35, 16))),
        wr: T(close(ellipse(0.22, 0.12, 0.1, 0.36, -0.35, 16))),
        legs: [
          [-0.12, -0.25],
          [-0.14, -0.18],
          [-0.12, -0.1],
          [0.12, -0.25],
          [0.14, -0.18],
          [0.12, -0.1],
        ].map((b, i) => T([b, [b[0] * 2.6 + ((i % 3) - 1) * 0.02, b[1] + ((i % 3) - 1) * 0.2]])),
      };
    }
    function dropNow(b) {
      const R = DR * (1 - 0.07 * easeOut(ramp(b, 41, 42.2))),
        k = R / DR,
        E = DRINK.e;
      return { R, D: [E[0] + (DROP[0] - E[0]) * k, E[1] + (DROP[1] - E[1]) * k] };
    }
    function drawDrop(g, S, o) {
      const { R, D } = o,
        P = ellipse(D[0], D[1], R, R * DRY, 0, 72),
        E = DRINK.e,
        la = Math.atan2(LIT[1], LIT[0]);
      const L = lensFn(D, R, o.rip, E, o.tr),
        M = (Pp) => resample(Pp, 0.025).map(L),
        Wd = LW_;
      const sc = [D[0] + LIT[0] * R * 0.5, D[1] + LIT[1] * R * 0.42],
        srx = R * 1.02,
        sry = R * 0.82,
        cl = Math.cos(la),
        sl = Math.sin(la);
      const inSh = (x, y) => {
        const dx = x - sc[0],
          dy = y - sc[1],
          u = (dx * cl + dy * sl) / srx,
          v = (-dx * sl + dy * cl) / sry;
        return u * u + v * v < 1;
      };
      lines(
        g,
        thin(
          hatchRuns(
            sc[0] - srx - 4,
            sc[1] - srx - 4,
            sc[0] + srx + 4,
            sc[1] + srx + 4,
            la + 1.25,
            5,
            6,
            (x, y) => (inSh(x, y) ? 0.8 : 0),
            71,
          ),
          4,
        ),
        { w: 1.2, col: [34, 62, 36], a: 0.6, jit: 0.5 },
      );
      const fx = D[0] + LIT[0] * R * 1.15,
        fy = D[1] + LIT[1] * R * 1.05;
      const CE = ellipse(fx, fy, R * 0.4, R * 0.26, la, 30);
      stipple(
        g,
        CE,
        (x, y) => 0.95 * clamp(1.15 - Math.hypot((x - fx) / (R * 0.4), (y - fy) / (R * 0.3))),
        { sp: 3.6, r: 2.3, col: tint(GOLD, 0.35), a: 1, k: 6401 },
      );
      const ct = [];
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU + 0.2,
          r0 = R * 0.06,
          r1 = R * (k % 2 ? 0.16 : 0.26);
        ct.push([
          [fx + Math.cos(a) * r0, fy + Math.sin(a) * r0 * 0.7],
          [fx + Math.cos(a) * r1, fy + Math.sin(a) * r1 * 0.7],
        ]);
      }
      lines(g, ct, { w: 1.6, col: tint(GOLD, 0.3), a: 1, jit: 0.4 });
      dot(g, fx, fy, 4, GEL, 1);
      g.save();
      g.beginPath();
      pathOf(g, P);
      g.clip();
      spot(g, P, WATER, { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.28 });
      const inW = (x, y) => {
        const u = (x - D[0]) / R,
          v = (y - D[1]) / (R * DRY);
        return u * u + v * v < 1.02 && u * LIT[0] + v * LIT[1] > 0.28;
      };
      lines(
        g,
        thin(
          hatchRuns(
            D[0] - R,
            D[1] - R,
            D[0] + R,
            D[1] + R,
            LA + 1.1,
            5.5,
            6,
            (x, y) => (inW(x, y) ? 0.75 : 0),
            72,
          ),
          4,
        ),
        { w: 1.1, col: mixc(LEAF, INK, 0.45), a: 0.55, jit: 0.5 },
      );
      lines(g, Wd.grid.map(M), { w: 1, col: PCL, a: o.stage >= 1 ? 0.22 : 0.42, jit: 0.3 });
      const st = o.stage;
      if (st >= 1) {
        spot(g, M(Wd.sill), [236, 222, 190], { a: 1, op: 'source-over', mis: 1.5, wob: 0.8 });
        for (const sp of Wd.stripes)
          spot(g, M(sp), mixc(GOLD, PAPERW, 0.35), { a: 0.5, op: 'multiply', mis: 1, wob: 0.6 });
      }
      if (st >= 2) {
        spot(g, M(Wd.glass), PAPERW, { a: 1, op: 'source-over', mis: 1.2, wob: 0.6 });
        spot(g, M(Wd.glass), mixc(LEAF, PAPERW, 0.75), { a: 0.4, op: 'multiply', mis: 1.2, wob: 0.6 });
        spot(g, M(Wd.dawn), mixc(GOLD, PAPERW, 0.4), { a: 0.75, op: 'multiply', mis: 1.2, wob: 0.6 });
      }
      if (st >= 3)
        for (const q of [Wd.postL, Wd.postR, Wd.barV, Wd.barH])
          spot(g, M(q), [196, 160, 112], { a: 0.95, op: 'multiply', mis: 1, wob: 0.4 });
      if (st >= 4) spot(g, M(Wd.rail), [196, 160, 112], { a: 0.95, op: 'multiply', mis: 1, wob: 0.4 });
      if (st >= 2)
        pen(g, M(Wd.glass), {
          w: 3,
          col: INK,
          a: 0.95,
          prog: o.wp[0],
          taper: 0,
          land: 0,
          wob: 0.3,
          step: 2,
        });
      if (st >= 3)
        for (const q of [Wd.barV, Wd.barH])
          pen(g, M(q), {
            w: 2.2,
            col: INK,
            a: 0.95,
            prog: o.wp[1],
            taper: 0,
            land: 0,
            wob: 0.3,
            step: 2,
          });
      if (st >= 4)
        pen(g, M(Wd.rail), {
          w: 2.2,
          col: INK,
          a: 0.95,
          prog: o.wp[2],
          taper: 0,
          land: 0,
          wob: 0.3,
          step: 2,
        });
      if (o.peach > 0) {
        const pa = o.peach;
        spot(g, M(Wd.peach), PEACH_C, { a: 1, op: 'source-over', mis: 1.5, wob: 0.6 });
        spot(
          g,
          M(resample(close(ellipse(LPEACH[0] + 0.07, LPEACH[1] + 0.07, 0.2, 0.15, 0.3, 24)), 0.02)),
          mixc(PEACH_R, [150, 80, 70], 0.4),
          { a: 0.6, op: 'multiply', mis: 1, wob: 0.6 },
        );
        spot(
          g,
          M(resample(close(ellipse(LPEACH[0] - 0.08, LPEACH[1] - 0.1, 0.09, 0.05, 0.3, 20)), 0.02)),
          PAPERW,
          { a: 1, op: 'source-over', mis: 1, wob: 0.6, tooth: 0 },
        );
        const wr = [];
        for (let k = 0; k < 9; k++) {
          const a = -2.8 + k * 0.35,
            r0 = 0.1 + 0.05 * (k % 3);
          wr.push(
            M([
              [LPEACH[0] + Math.cos(a) * r0, LPEACH[1] + Math.sin(a) * r0],
              [
                LPEACH[0] + Math.cos(a + 0.25) * (r0 + 0.05),
                LPEACH[1] + Math.sin(a + 0.25) * (r0 + 0.05),
              ],
            ]),
          );
        }
        lines(g, wr, { w: 1.5, col: [90, 50, 36], a: 0.8, jit: 0.3, prog: pa });
        pen(g, M(Wd.peach), { w: 2.6, col: INK, prog: pa, taper: 0, land: 0, wob: 0.3, step: 2 });
      }
      if (o.sun > 0) {
        const ls = L(LSUN);
        spot(g, M(Wd.sun), GOLD, { a: 0.97, op: 'multiply', mis: 1.5, wob: 0.5 });
        pen(g, M(Wd.sun), { w: 2.6, col: INK, prog: o.sun, taper: 0, land: 0, wob: 0.3, step: 2 });
        const rays = [];
        for (let k = 0; k < 12; k++) {
          const a = (k / 12) * TAU;
          rays.push(
            M([
              [LSUN[0] + Math.cos(a) * 0.13, LSUN[1] + Math.sin(a) * 0.13],
              [
                LSUN[0] + Math.cos(a) * (0.18 + 0.03 * (k % 2)),
                LSUN[1] + Math.sin(a) * (0.18 + 0.03 * (k % 2)),
              ],
            ]),
          );
        }
        lines(g, rays, { w: 2, col: INK, a: 0.9, jit: 0.3 });
        if (o.sunHit > 0)
          spark(g, ls[0], ls[1], R * o.sunHit, {
            n: 16,
            in: 0.42,
            w: 2.4,
            col: tint(GOLD, 0.4),
            seed: 31,
            core: false,
          });
      }
      if (o.fly) {
        const f = flySil(o.fly.q, o.fly.k, o.fly.rot);
        for (const q of [f.wl, f.wr]) {
          spot(g, M(q), [214, 216, 222], { a: 1, op: 'source-over', mis: 0.6, wob: 0.3 });
          pen(g, M(q), { w: 1.2, col: INK, a: 0.75, taper: 0, land: 0, step: 2, wob: 0.2 });
        }
        for (const q of [f.body, f.th, f.hd])
          spot(g, M(q), [92, 70, 54], { a: 1, op: 'source-over', mis: 0.8, wob: 0.3 });
        lines(g, f.legs.map(M), { w: 1.4, col: INK, a: 0.9, jit: 0.2 });
        const e1 = L(f.hd[3]),
          e2 = L(f.hd[10]),
          er = Math.max(1.5, o.fly.k * R * 0.06);
        dot(g, e1[0], e1[1], er, EYE);
        dot(g, e2[0], e2[1], er, EYE);
      }
      pen(g, ellipse(D[0], D[1], R * 0.95, R * DRY * 0.95, 0, 48, la - 1.5, la + 1.5), {
        w: 3.2,
        col: mixc(LEAF, INK, 0.5),
        a: 0.7,
        wob: 0.4,
        taper: 0.3,
        land: 0,
      });
      if (o.ring > 0 && o.ring < 1) {
        for (let k = 0; k < 4; k++) {
          const q = o.ring - k * 0.08;
          if (q <= 0) continue;
          const rr2 = Math.pow(q, 0.6) * R * 1.9;
          if (rr2 <= 4) continue;
          const ring = close(ellipse(E[0], E[1], rr2, rr2 * 0.82, LA, 56));
          if (q < 0.33) {
            pen(g, ring, { w: 4, col: GEL, a: 1, wob: 0.5, taper: 0, land: 0 });
            pen(
              g,
              ring.map((p) => [p[0] + 1.5, p[1] + 2]),
              { w: 1.5, col: INK, a: 0.8, wob: 0.5, taper: 0, land: 0 },
            );
          } else if (q < 0.66) {
            pen(g, ring, { w: 2.6, col: GEL, a: 1, wob: 0.5, taper: 0, land: 0 });
            pen(
              g,
              ring.map((p) => [p[0] + 1.2, p[1] + 1.6]),
              { w: 1, col: INK, a: 0.6, wob: 0.5, taper: 0, land: 0 },
            );
          } else {
            const ds = [];
            for (let i = 0; i + 2 < ring.length; i += 5) ds.push(ring.slice(i, i + 3));
            lines(g, ds, { w: 1.8, col: GEL, a: 1, jit: 0.4 });
          }
        }
      }
      g.restore();
      highlight(g, D, R, 1);
      if (o.glint > 0) {
        const Hc = hlCentre(D, R);
        spark(g, Hc[0], Hc[1], o.glint, { n: 14, in: 0.26, col: GEL, seed: 3 });
      }
      if (o.plip > 0) spark(g, E[0], E[1], o.plip, { n: 10, in: 0.35, col: GEL, seed: 5, core: false });
      pen(g, close(P), {
        w: 2.2,
        col: INK,
        taper: 0,
        land: 0,
        step: 4,
        press: (t) => {
          const a = t * TAU;
          return (
            0.45 + 1.5 * Math.pow(clamp(0.5 + 0.5 * (Math.cos(a) * LIT[0] + Math.sin(a) * LIT[1])), 1.6)
          );
        },
      });
      return { H: hlCentre(D, R), L };
    }
    const HLA = Math.atan2(-LIT[1], -LIT[0]);
    const hlCentre = (D, R) => [D[0] + Math.cos(HLA) * R * 0.8, D[1] + Math.sin(HLA) * R * DRY * 0.8];
    function highlight(g, D, R, a, wk = 1) {
      const arc = (r, t0, t1) => {
        const P = [];
        for (let k = 0; k <= 16; k++) {
          const t = HLA + t0 + ((t1 - t0) * k) / 16;
          P.push([D[0] + Math.cos(t) * R * r, D[1] + Math.sin(t) * R * DRY * r]);
        }
        return P;
      };
      const band = arc(0.89, -0.5, 0.5).concat(arc(0.74, -0.36, 0.36).reverse());
      spot(g, band, PAPERW, { a: 1, op: 'source-over', mis: 1, wob: 0.8, tooth: 0 });
      pen(g, arc(0.84, -0.44, 0.4), { w: 5 * wk, col: GEL, a, taper: 0.4, land: 0.3, wob: 0.5 });
      pen(g, arc(0.78, -0.26, 0.2), { w: 3.2 * wk, col: GEL, a, taper: 0.5, land: 0.2, wob: 0.5 });
      pen(g, arc(0.91, 0.12, 0.48), {
        w: 1.2 * wk,
        col: INK,
        a: 0.45 * a,
        taper: 0.4,
        land: 0,
        wob: 0.3,
      });
      const c = hlCentre(D, R);
      dot(
        g,
        c[0] + Math.cos(HLA + 1.8) * R * 0.12,
        c[1] + Math.sin(HLA + 1.8) * R * 0.12,
        R * 0.03,
        GEL,
        a,
      );
    }
    function segEllipse(P, Q, D, R) {
      const ax = (Q[0] - P[0]) / R,
        ay = (Q[1] - P[1]) / (R * DRY),
        bx = (P[0] - D[0]) / R,
        by = (P[1] - D[1]) / (R * DRY);
      const A = ax * ax + ay * ay,
        B = 2 * (ax * bx + ay * by),
        C = bx * bx + by * by - 1,
        dd = B * B - 4 * A * C;
      if (dd < 0) return null;
      const t = (-B - Math.sqrt(dd)) / (2 * A);
      return t >= 0 && t <= 1 ? [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t] : null;
    }
    const RAYB = [40.5, 40.625, 40.75, 40.875];
    const RAYP = [
      [
        [40, 300],
        [-0.52, 0.16],
      ],
      [
        [1040, 300],
        [0.26, 0.16],
      ],
      [
        [539, 111],
        [-0.125, -0.18],
      ],
      [SUN, LSUN],
    ];
    function lensRays(g, S, dr, L, pa) {
      for (let k = 0; k < 4; k++) {
        const fk = HF(RAYB[k]);
        if (S.f < fk) continue;
        const p = easeOut(clamp((S.f - fk + 1) / 3)),
          [P0, lp] = RAYP[k],
          I = L(lp),
          Sx = segEllipse(P0, I, dr.D, dr.R);
        if (!Sx) continue;
        const tn = [I[1] - P0[1], P0[0] - I[0]],
          tl = Math.hypot(tn[0], tn[1]),
          bend = (k % 2 ? 1 : -1) * 16,
          S2 = [Sx[0] + (tn[0] / tl) * bend, Sx[1] + (tn[1] / tl) * bend];
        const path = [P0, S2, I],
          a = 0.7 * pa;
        pencil(g, path, { a, col: PCL, prog: p, over: 0, w: 1.6 });
        if (p < 1) {
          const h = along(path, p);
          spark(g, h.x, h.y, 20, { n: 8, in: 0.3, w: 1.4, cr: 3, seed: k + 40 });
        } else {
          cross(g, I[0], I[1], 7, { a, col: PCL, w: 1.5 });
          compass(g, S2[0], S2[1], 9, { a: a * 0.8, col: PCL, center: false });
        }
      }
    }
    function snell(d, n, eta) {
      const ci = -(d[0] * n[0] + d[1] * n[1]),
        k = 1 - eta * eta * (1 - ci * ci);
      if (k < 0) return null;
      const a = eta * ci - Math.sqrt(k);
      return [eta * d[0] + a * n[0], eta * d[1] + a * n[1]];
    }
    function traceRay(D, R, h) {
      const d = LIT,
        pn = [-d[1], d[0]],
        c = [D[0] + pn[0] * h * R, D[1] + pn[1] * h * R],
        back = Math.sqrt(1 - h * h) * R,
        p1 = [c[0] - d[0] * back, c[1] - d[1] * back];
      const n1 = [(p1[0] - D[0]) / R, (p1[1] - D[1]) / R],
        t = snell(d, n1, 1 / NW);
      const dd = -2 * ((p1[0] - D[0]) * t[0] + (p1[1] - D[1]) * t[1]),
        p2 = [p1[0] + t[0] * dd, p1[1] + t[1] * dd],
        n2 = [(p2[0] - D[0]) / R, (p2[1] - D[1]) / R];
      const o = snell(t, [-n2[0], -n2[1]], NW) || t;
      return { p0: [p1[0] - d[0] * 260, p1[1] - d[1] * 260], p1, p2, o, n1 };
    }
    function lineX(a, da, b, db) {
      const den = da[0] * db[1] - da[1] * db[0];
      if (Math.abs(den) < 1e-9) return null;
      const t = ((b[0] - a[0]) * db[1] - (b[1] - a[1]) * db[0]) / den;
      return [a[0] + da[0] * t, a[1] + da[1] * t];
    }
    function sunRays(g, S, dr, pa) {
      const fk = HF(41.75);
      if (S.f < fk) return;
      const rs = [0.02, 0.6, -0.6].map((h) => traceRay(dr.D, dr.R, h)),
        fx = lineX(rs[1].p2, rs[1].o, rs[2].p2, rs[2].o);
      for (let k = 0; k < 3; k++) {
        const p = easeOut(clamp((S.f - fk + 1 - k * 0.5) / 3)),
          r = rs[k],
          a = 0.7 * pa,
          far = fx ? Math.hypot(fx[0] - r.p2[0], fx[1] - r.p2[1]) + 110 : 220;
        pencil(g, [r.p0, r.p1, r.p2, [r.p2[0] + r.o[0] * far, r.p2[1] + r.o[1] * far]], {
          a,
          col: PCL,
          prog: p,
          over: 0,
          w: 1.6,
        });
        if (p >= 1 && k > 0) {
          pencil(
            g,
            [
              [r.p1[0] - r.n1[0] * 30, r.p1[1] - r.n1[1] * 30],
              [r.p1[0] + r.n1[0] * 36, r.p1[1] + r.n1[1] * 36],
            ],
            { a: a * 0.7, col: PCL, double: false },
          );
          const ai = Math.atan2(-LIT[1], -LIT[0]),
            an = Math.atan2(r.n1[1], r.n1[0]);
          compass(g, r.p1[0], r.p1[1], 22, {
            a0: Math.min(ai, an),
            a1: Math.max(ai, an),
            a: a * 0.8,
            col: PCL,
            center: false,
          });
        }
      }
      if (fx && S.f >= fk + 3) {
        cross(g, fx[0], fx[1], 10, { a: 0.8 * pa, col: PCL });
        compass(g, fx[0], fx[1], 18, { a: 0.6 * pa, col: PCL, center: false });
      }
    }
    const FLIGHT = memo('dew-flight', () =>
      spline(
        [
          DRINK.c,
          [DRINK.c[0] - 6, DRINK.c[1] - 190],
          [320, 470],
          [268, 300],
          [SUN[0] - 20, SUN[1] + 14],
        ],
        false,
        14,
      ),
    );
    const angL = (a, b, t) => {
      let d = ((((b - a + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
      return a + d * t;
    };
    function flyState(b, b2) {
      if (b < 42) {
        const w = easeOut(ramp(b2, 40, 40.62)),
          x = lerp(WALK0[0], DRINK.c[0], w),
          y = lerp(WALK0[1], DRINK.c[1], w),
          st = pulse(b2, 40.38, 0.08) * (b2 < 40.62 ? 1 : 0);
        return {
          mode: 'walk',
          x: x - LN[0] * 14 * st,
          y: y - LN[1] * 14 * st,
          s: DRINK.s,
          rot: FROT + 0.09 * st + 0.012 * Math.sin(b2 * TAU * 0.7),
          moving: w > 0 && w < 0.995,
          legPhase: (w * 150) / (DRINK.s * 0.22),
        };
      }
      const bb = Math.max(b2, 42),
        v = ramp(bb, 42, 42.42),
        u = Math.pow(smooth(v), 1.25),
        s = Math.max(18, Math.min(DRINK.s, DRINK.s * Math.exp(-7 * (bb - 42.02))));
      if (v < 1) {
        const p = along(FLIGHT, u),
          q = along(FLIGHT, Math.min(1, u + 0.02));
        return {
          mode: 'fly',
          x: p.x,
          y: p.y,
          s,
          rot: angL(FROT, Math.atan2(q.x - p.x, -(q.y - p.y)), easeIO(ramp(bb, 42, 42.1))),
          u,
        };
      }
      const k = ramp(bb, 42.42, 42.8),
        e = FLIGHT[FLIGHT.length - 1];
      return {
        mode: 'fly',
        x: e[0] + 46 * k,
        y: e[1] - 26 * k,
        s,
        rot: Math.atan2(46, 26),
        u: 1,
        onSun: true,
      };
    }
    function underlay(g, F) {
      const T = FLY_T(F);
      for (const P of [FLYP.abdomen, FLYP.thorax, FLYP.head])
        spot(g, T.fa(P), [238, 228, 204], { a: 1, op: 'source-over', mis: 0, wob: 0.3 });
    }
    return {
      dawnBg,
      dawnPlate,
      underlay,
      drawDrop,
      DRINK,
      DROP,
      DR,
      DRY,
      LIT,
      FROT,
      leafPt,
      leafPoly,
      highlight,
      spark,
      dropNow,
      sunRays,
      traceRay,
      lensRays,
      LSUN,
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
    drawFly,
    drawEgg,
    drawLarva,
    drawPupa,
    FLY_T,
    wingMap,
    peachSkin,
    dewDrop,
    windowRays,
    dawn,
  };
}
export { createHand };
