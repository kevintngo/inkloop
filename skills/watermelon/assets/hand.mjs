// Inkloop · watermelon. See references/drawing.md for coordinates and controls.
// watermelon.mjs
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
  const bark = [80, 49, 37],
    abdomen = [84, 51, 42],
    antInk = [29, 22, 36];
  const pulp = [208, 36, 62],
    juice = [235, 93, 112],
    leafGreen = [80, 144, 67];
  const addA = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mulA = (p, m) => [p[0] * m, p[1] * m];
  const rotA = (p, a) => [
    p[0] * Math.cos(a) - p[1] * Math.sin(a),
    p[1] * Math.cos(a) + p[0] * Math.sin(a),
  ];
  const hopA = (p, r, a) => addA(p, [r * Math.cos(a), r * Math.sin(a)]);
  function antRig(o) {
    const s = o.s,
      dir = o.dir === -1 ? -1 : 1,
      pitch = o.pitch || 0;
    const to = (p) => [o.x + s * dir * p[0], o.y + s * p[1]];
    const work = (p) => addA([0, -0.264 - (o.rise || 0)], rotA(p, pitch));
    const body = (p) => to(work(p));
    const headAng = pitch + (o.nod || 0);
    const headLoc = work([0.118, -0.054]);
    const hlocal = (p) => addA(headLoc, rotA([p[0] + 0.105, p[1] - 0.03], headAng));
    const head = (p) => to(hlocal(p));
    const waist = work([-0.2, 1e-3]),
      back = (p) => to(addA(waist, rotA(p, o.back ?? -0.09)));
    const grip = (r = 0) => head([0.19 + (0.68 * r) / s, 0.091]);
    return {
      s,
      dir,
      to,
      work,
      body,
      back,
      waist,
      head,
      hlocal,
      headAng,
      grip,
      eye: head([0.026, -0.012]),
      face: head([0.091, 0.04]),
      jaw: head([0.19, 0.091]),
    };
  }
  function antKnee(hip, foot, a, b, side) {
    const dx = foot[0] - hip[0],
      dy = foot[1] - hip[1],
      d = Math.max(1e-3, Math.hypot(dx, dy));
    const p = Math.min(a, Math.max(-a, (a * a - b * b + d * d) / (2 * d)));
    const h = side * Math.sqrt(Math.max(0, a * a - p * p));
    return [hip[0] + (dx * p + dy * h) / d, hip[1] + (dy * p - dx * h) / d];
  }
  function drawAnt(g, o) {
    const T = antRig(o),
      { s, dir, to, work, body, head, back } = T;
    if (s < 1) return T;
    const lw = Math.max(0.88, s * 56e-4 + 0.81) * (o.lw ?? 1);
    const stroke = (P, k = 1, col = antInk, a = 0.97, press) =>
      pen(g, P, { w: lw * k, col, a, wob: 0.4, step: 3, taper: 0.16, land: 0.09, press });
    const shell = (X, P, col) => {
      const Q = P.map(X);
      spot(g, Q, col, { op: 'source-over', a: 1, tooth: 0.12, mis: lw * 0.3, wob: 0.65 });
      pen(g, close(Q), { col: antInk, w: lw, wob: 0.5, taper: 0, land: 0 });
    };
    const oncurve = (X, P, k, col, a, press) => stroke(spline(P.map(X), false, 5), k, col, a, press);
    function legs(far) {
      for (let i = 0; i < 3; i++) {
        const off = ((i + (far ? 1 : 0)) % 2) / 2;
        const phase = ((o.walk || 0) + off + 100) % 1,
          walk = o.walk == null ? 0 : (o.stride ?? 0.36);
        const px = phase < 0.5 ? 0.25 - phase : smooth((phase - 0.5) * 2) * 0.5 - 0.25;
        const py = phase < 0.5 ? 0 : Math.sin((phase - 0.5) * TAU);
        const hip = work(
          [
            [-0.092, 0.016],
            [-0.038, 0.016],
            [0.012, 7e-3],
          ][i],
        );
        let x = [-0.364, 6e-3, 0.237][i] + (far ? 0.093 : 0) + px * walk;
        let y = -0.037 - (far ? 0.017 : 0) - 0.19 * py * Math.abs(walk);
        const jump = o.jump ?? 0,
          reach = i === 2 ? o.reach || 0 : 0;
        if (jump) {
          x += [-0.064, -0.018, 0.087][i] * jump;
          y += [0.052, 0.047, -0.1][i] * jump;
        }
        if (reach) {
          const a = T.hlocal([0.107, 0.16]);
          x = lerp(x, a[0] - (far ? 0.055 : 0), reach);
          y = lerp(y, a[1], reach);
        }
        const ankle = [x, y],
          k = antKnee(hip, ankle, [0.228, 0.238, 0.257][i], [0.247, 0.293, 0.26][i], i === 0 ? -1 : 1);
        const pad = [x + (i === 2 ? 0.064 : -0.07), y + lerp(0.031, -0.024, reach)];
        const col = far ? [92, 82, 86] : antInk;
        const wu = far ? 0.77 : 1;
        stroke([to(hip), to(k)], 2.15 * wu, col, 0.98, (t) => 1.2 - 0.48 * t);
        dot(g, ...to(k), lw * 0.99 * wu, col, 0.96);
        stroke([to(k), to(ankle)], 1.48 * wu, col, 0.98, (t) => 1.2 - 0.76 * t);
        stroke([to(ankle), to([(x + pad[0]) * 0.5, pad[1] - 0.01]), to(pad)], 0.85 * wu, col, 0.95);
        if (!far) {
          stroke([to(pad), to([pad[0] + (i === 2 ? 8e-3 : -9e-3), pad[1] + 6e-3])], 0.5, col);
          for (let j = 1; j <= 5; j++) {
            const t = (j + 0.2) / 6,
              P = [lerp(k[0], x, t), lerp(k[1], y, t)];
            stroke([to(P), to([P[0] + 0.014 * (i === 0 ? -1 : 1), P[1] + 0.012])], 0.39, col, 0.91);
          }
        }
      }
    }
    function antenna(far) {
      const b = o.feel ?? 0,
        sw = o.separate ?? 0.23;
      const ang = -1.28 + b + (far ? sw : -sw);
      const bend = (o.bend ?? 0.78) + (far ? 0.13 : -0.05),
        col = far ? [105, 93, 84] : antInk;
      const A = [0.071, -0.055],
        B = hopA(A, 0.192, ang),
        C = hopA(B, 0.241, ang + bend);
      const M = hopA(A, 0.107, ang + 0.078),
        N = hopA(B, 0.121, ang + bend - 0.068);
      oncurve(head, [A, M, B], far ? 0.9 : 1.42, col);
      oncurve(head, [B, N, C], far ? 0.85 : 1.29, col, 0.97, (t) => 0.76 + 1.12 * t ** 5);
      if (!far)
        for (let j = 1; j < 8; j++) {
          const a = hopA(B, 0.024 * j, ang + bend - 0.063);
          stroke([head(a), head(hopA(a, 8e-3, ang + bend + 1.8))], 0.34, col);
        }
    }
    if (o.shadow !== false) {
      const yy = o.ground ?? o.y;
      const k = clamp(1 - (yy - o.y) / (2 * s), 0.34, 1);
      hatch(g, ellipse(o.x - dir * 0.138 * s, yy - 0.012 * s, 0.494 * s * k, 0.039 * s * k, 0, 52), {
        sp: Math.max(3, 9e-3 * s),
        ang: 0.8,
        col: antInk,
        w: Math.max(0.75, lw * 0.47),
        a: k * 0.6,
        st: 4,
      });
    }
    legs(true);
    antenna(true);
    const gaster = ellipse(-0.225, 0, 0.22, 0.151, -0.115, 64);
    shell(back, gaster, abdomen);
    g.save();
    g.beginPath();
    pathOf(g, gaster.map(back));
    g.clip();
    for (let i = 0; i < 8; i++) {
      const P = ellipse(-0.252, -0.131, 0.205 + 0.016 * i, 0.138 + 0.018 * i, -0.17, 44, 0.18, 2.89);
      stroke(P.map(back), 0.48, antInk, 0.42 + 0.035 * i);
    }
    for (let i = 0; i < 5; i++) {
      const x = -0.392 + i * 0.087;
      oncurve(
        back,
        [
          [x - 0.03, -0.17],
          [x, 0],
          [x - 9e-3, 0.17],
        ],
        0.37,
        antInk,
        0.62,
      );
    }
    g.restore();
    oncurve(
      back,
      [
        [-0.387, -0.047],
        [-0.348, -0.083],
        [-0.306, -0.101],
        [-0.238, -0.115],
      ],
      0.87,
      PAPERW,
    );
    oncurve(
      back,
      [
        [-0.343, -0.045],
        [-0.323, -0.057],
        [-0.295, -0.066],
      ],
      0.69,
      PAPERW,
    );
    const spines = [];
    for (let i = 0; i < 12; i++) {
      const a = 1.63 + i * 0.153,
        r = [0.22 * Math.cos(a), 0.151 * Math.sin(a)];
      const p = addA([-0.225, 0], rotA(r, -0.115));
      spines.push([back(p), back(hopA(p, 0.017 + 0.021 * h01(i, 18), a - 0.45))]);
    }
    lines(g, spines, { w: lw * 0.42, jit: 0.27, col: antInk });
    shell(
      body,
      spline(
        [
          [-0.223, 0.039],
          [-0.218, -0.018],
          [-0.181, -0.073],
          [-0.144, -0.041],
          [-0.128, 0.051],
        ],
        true,
        5,
      ),
      bark,
    );
    const thorax = spline(
      [
        [-0.15, 8e-3],
        [-0.125, -0.035],
        [-0.07, -0.047],
        [-0.042, -0.036],
        [0.026, -0.108],
        [0.103, -0.109],
        [0.154, -0.056],
        [0.111, 0.011],
        [0.025, 0.037],
        [-0.036, 0.044],
        [-0.125, 0.056],
      ],
      true,
      6,
    );
    shell(body, thorax, bark);
    for (let i = 0; i < 4; i++)
      oncurve(
        body,
        [
          [-0.12, -0.021 + i * 0.012],
          [-0.038, 4e-3 + i * 0.01],
          [0.034, -4e-3 + i * 0.011],
          [0.123, -0.056 + i * 0.011],
        ],
        0.42,
        antInk,
        0.71,
      );
    stroke([body([-0.074, -0.023]), body([-0.065, -0.034])], 1.1, PAPERW);
    shell(head, ellipse(0, 0, 0.126, 0.104, -0.25, 50), bark);
    for (let i = 0; i < 4; i++)
      stroke(
        ellipse(
          -0.014,
          -0.055,
          0.12,
          0.099 + i * 0.014,
          -0.32,
          32,
          0.17 + 0.07 * i,
          2.29 - 0.1 * i,
        ).map(head),
        0.41,
        antInk,
        0.66,
      );
    oncurve(
      head,
      [
        [-0.089, -0.024],
        [-0.067, -0.048],
        [-0.034, -0.064],
      ],
      0.97,
      PAPERW,
    );
    const open = 1 - (o.blink ?? 0),
      ex = 0.029,
      ey = -8e-3;
    spot(g, ellipse(ex, ey, 0.049, Math.max(6e-3, 0.037 * open), -0.15, 32).map(head), [25, 19, 31], {
      op: 'source-over',
      mis: 0,
      wob: 0.12,
      tooth: 0.015,
    });
    if (open > 0.3) {
      dot(g, ...head([ex - 0.014, ey - 9e-3]), s * 68e-4, PAPERW);
      dot(g, ...head([ex + 0.013, ey + 0.011]), s * 26e-4, PAPERW);
    }
    antenna(false);
    const jaws = o.jaws ?? 0.3;
    for (const side of [-1, 1]) {
      const far = side > 0;
      stroke(
        [
          [0.081, 0.046],
          [0.146, 0.057 + side * jaws * 0.04],
          [0.186, 0.077 + side * jaws * 0.035],
          [0.216, 0.101 + side * jaws * 0.022],
        ].map(head),
        far ? 1.16 : 1.54,
        far ? [104, 82, 69] : antInk,
        0.96,
        (t) => 1.25 - 0.67 * t,
      );
    }
    legs(false);
    return T;
  }
  function pulpCells() {
    return memo('fruit-cells', () => {
      const cols = 28,
        step = 2 / cols,
        rows = 16,
        R = rng(9951),
        grid = [];
      for (let y = -1; y <= rows; y++) {
        const line = [];
        for (let x = -1; x <= cols; x++)
          line.push([(x + 0.1 + R() * 0.76) * step - 1, (y + 0.11 + R() * 0.76) * step * 0.86]);
        grid.push(line);
      }
      const out = [];
      for (let j = 1; j <= rows; j++)
        for (let i = 1; i <= cols; i++) {
          const [x, y] = grid[j][i];
          if (x * x + y * y > 1.12) continue;
          let polygon = [
            [-0.12, -0.12],
            [0.12, -0.12],
            [0.12, 0.12],
            [-0.12, 0.12],
          ];
          for (let k2 = -2; k2 <= 2; k2++)
            for (let l = -2; l <= 2; l++) {
              const q = grid[j + k2]?.[i + l];
              if (!q || (!k2 && !l)) continue;
              const dx = q[0] - x,
                dy = q[1] - y,
                d = (dx * dx + dy * dy) * 0.5;
              const newP = [];
              for (let a = 0; a < polygon.length; a++) {
                const u = polygon[a],
                  v = polygon[(a + 1) % polygon.length];
                const d0 = u[0] * dx + u[1] * dy - d,
                  d1 = v[0] * dx + v[1] * dy - d;
                if (d0 <= 0) newP.push(u);
                if (d0 * d1 < 0) {
                  const t = d0 / (d0 - d1);
                  newP.push([lerp(u[0], v[0], t), lerp(u[1], v[1], t)]);
                }
              }
              polygon = newP;
            }
          const k = 0.91 + R() * 0.052;
          out.push({ p: chaikin(polygon, true, 2).map((q) => mulA(q, k)), x, y, t: R() });
        }
      return out;
    });
  }
  function seed(g, x, y, r, a = 0, light = false) {
    const at = (p) => addA([x, y], rotA(mulA(p, r), a));
    const P = spline(
      [
        [0.03, -1.12],
        [0.39, -0.75],
        [0.62, 0.15],
        [0.42, 0.82],
        [-0.21, 0.96],
        [-0.57, 0.48],
        [-0.5, -0.21],
      ],
      true,
      5,
    ).map(at);
    spot(g, P, light ? [251, 236, 200] : [30, 23, 26], {
      op: 'source-over',
      mis: 0,
      wob: 1,
      tooth: 0.04,
    });
    pen(g, close(P), { w: r * 0.06, col: antInk, wob: 0.5, land: 0, taper: 0 });
    pen(
      g,
      spline(
        [
          [-0.31, 0.51],
          [-0.37, 0.14],
          [-0.26, -0.47],
        ],
        false,
        6,
      ).map(at),
      { w: r * 0.074, col: light ? [218, 167, 118] : PAPERW, wob: 0.33, taper: 0.44 },
    );
  }
  function slice(g, x, y, r, o = {}) {
    const R = rng(o.seed || 92),
      w = Math.max(1.2, r * 6e-3),
      squash = o.squash ?? 1;
    const face = (d) => ellipse(x, y, r * d, r * d * squash, 0, 88, 0, Math.PI);
    const top = r * (o.depth ?? 0.082),
      slant = 0.044 * r;
    const edge = (d) => [
      [x - r * d, y],
      [x - r * d + slant, y - top],
      [x + r * d + slant, y - top],
      [x + r * d, y],
    ];
    const paint = (P, col) =>
      spot(g, P, col, { mis: 0.7, step: 6, op: 'source-over', wob: 0.75, tooth: 0.13 });
    const layers = [
      [1, [34, 70, 38]],
      [0.971, [140, 196, 114]],
      [0.934, [227, 232, 171]],
      [0.88, [249, 237, 204]],
      [0.856, [229, 158, 139]],
      [0.839, juice],
    ];
    for (const [d, col] of layers) {
      paint(face(d), col);
      paint(edge(d), tint(col, 0.06));
    }
    g.save();
    g.beginPath();
    pathOf(g, face(0.837));
    g.clip();
    const rs = 0.842 * r;
    for (const { x: u, y: v, p, t } of pulpCells()) {
      const cx = x + u * rs,
        cy = y + v * rs * squash;
      const transform = (q) => [cx + q[0] * rs, cy + q[1] * rs * squash];
      const color = mixc([172, 21, 40], [222, 44, 64], t);
      const P = p.map(transform);
      paint(P, color);
      pen(g, close(P), { w: w * 0.31, col: [125, 14, 30], a: 0.65, wob: 0.28, step: 2 });
      const first = P.findIndex((q, i) => q[1] > cy && P[(i + P.length - 1) % P.length][1] <= cy);
      let S = P.slice(first)
        .concat(P.slice(0, first))
        .filter((a) => a[1] > cy);
      if (S.length > 4) {
        S = S.map((q) => [lerp(cx, q[0], 0.84), lerp(cy, q[1], 0.83)]);
        pen(g, S, { w: w * 0.55, col: [134, 10, 47], a: 0.54, taper: 0.35, wob: 0.32 });
      }
      if (t > 0.43) {
        for (let i = 0; i < 1 + 7 * R(); i++)
          dot(
            g,
            cx + r * 0.017 * (R() - 0.8),
            cy - r * 0.018 * R(),
            r * (7e-4 + 2e-3 * R()),
            PAPERW,
            0.82,
          );
      }
    }
    g.restore();
    const rake = [];
    for (let j = 0; j < 105; j++) {
      const a = x + (R() - 0.5) * 1.57 * r,
        b = y - (0.04 + 0.9 * R()) * top,
        len = (0.01 + R() * 0.075) * r;
      rake.push([
        [a, b],
        [a + len, b - Math.min(0.15 * len, b - y + top)],
      ]);
    }
    lines(g, rake, { w: w * 0.39, col: PAPERW, jit: 0.65, a: 0.76 });
    const seg = [];
    for (let i = 0; i < 146; i++) {
      const a = Math.PI * R(),
        d = 0.977 + R() * 0.019;
      seg.push([
        [x + r * d * Math.cos(a), y + r * d * squash * Math.sin(a)],
        [x + r * 0.969 * Math.cos(a + 3e-3), y + r * 0.969 * squash * Math.sin(a + 3e-3)],
      ]);
    }
    lines(g, seg, { w: w * 0.34, col: [202, 239, 144], a: 0.88, jit: 0.36 });
    for (let i = 0; i < 11; i++) {
      const a = 0.15 + ((i + 0.28 * R()) * (Math.PI - 0.28)) / 11,
        d = 0.41 + 0.26 * R();
      seed(
        g,
        x + r * d * Math.cos(a),
        y + r * d * squash * Math.sin(a),
        r * (0.033 + 0.015 * R()),
        a - Math.PI / 2 + 0.28 * (R() - 0.5),
        i === 7,
      );
    }
    pen(g, close(face(1)), { w, col: antInk, wob: 0.64, taper: 0, land: 0 });
    pen(g, edge(1), { w: w * 0.91, col: antInk, wob: 0.54, taper: 0, land: 0 });
    return y - top * 0.43;
  }
  function melon(g, x, y, r, o = {}) {
    const a = o.rot || 0,
      sy = o.sy ?? 1.19;
    const pos = (q) => addA([x, y], rotA([q[0] * r, q[1] * sy * r], a));
    const P = ellipse(0, 0, 1, 1, 0, 80).map(pos);
    spot(g, P, [137, 191, 105], { op: 'source-over', mis: 1, tooth: 0.16 });
    for (let j = -5; j < 5; j++) {
      const side = (d) =>
        Array.from({ length: 52 }, (_, i) => {
          const z = (i * Math.PI) / 51;
          return pos([
            Math.sin(0.315 * (j + d + (h01(i, j, 12) - 0.5) * 0.14)) * Math.sin(z),
            -Math.cos(z),
          ]);
        });
      spot(g, side(0.06).concat(side(0.56).reverse()), [35, 90, 38], {
        op: 'source-over',
        mis: 0.5,
        wob: 0.82,
        tooth: 0.16,
      });
    }
    pen(g, close(P), { col: antInk, w: r * 0.015, wob: 0.47 });
    pen(
      g,
      spline(
        [
          [0.32, -0.85],
          [0.52, -0.71],
          [0.7, -0.49],
        ],
        false,
        5,
      ).map(pos),
      { col: PAPERW, w: r * 0.032 },
    );
    return pos([0, -1]);
  }
  function wedge(g, x, y, r, a = 0) {
    const Q = (p) => addA([x, y], rotA(mulA(p, r), a));
    const P = [
      [-0.81, -0.53],
      [-0.62, -0.76],
      [0.56, -0.61],
      [0.81, 0.46],
      [0.17, 0.8],
      [-0.8, 0.29],
    ].map(Q);
    spot(g, P, pulp, { op: 'source-over', mis: 0.3, tooth: 0.11 });
    pen(g, close(P), { w: r * 0.063, col: antInk });
    dot(g, ...Q([-0.39, -0.29]), r * 0.055, PAPERW);
  }
  function vine(g, x, y, r, p = 1) {
    const P = ellipse(x, y, r, r, 0, 92, Math.PI / 2, -1.26 * Math.PI).map(([u, v], i) => [
      lerp(x, u, 1 - i / 240),
      lerp(y, v, 1 - i / 240),
    ]);
    pencil(g, P, { w: 2, prog: clamp(p + 0.2), col: PENCIL });
    for (const [w, col] of [
      [0.064, antInk],
      [0.049, leafGreen],
      [0.014, [185, 216, 137]],
    ])
      pen(g, P, { w: r * w, prog: p, col, taper: 0.1, wob: 0.8 });
    for (let i = 1; i <= 6; i++) {
      if (p < i / 7) continue;
      const t = along(P, i / 7),
        L = 0.42 * r * clamp((p - i / 7) * 12);
      if (L <= 1) continue;
      const A = (q2) => addA([t.x, t.y], rotA(mulA(q2, L), t.a + 1.04));
      const q = [
        [0, 0],
        [0.26, 0.38],
        [0.47, 0.34],
        [0.36, 0.12],
        [0.75, 0.31],
        [0.82, 0.215],
        [0.61, 0.082],
        [0.986, 0.06],
        [1, 0],
      ];
      const leaf = spline(
        q.concat(
          q
            .slice(1, -1)
            .reverse()
            .map(([a, b]) => [a, -b]),
        ),
        true,
        4,
      ).map(A);
      spot(g, leaf, leafGreen, { op: 'source-over' });
      pen(g, close(leaf), { col: antInk, w: L * 0.025 });
      pen(g, [A([0, 0]), A([0.92, 0])], { w: L * 0.018, col: [207, 232, 152] });
    }
    return along(P, p);
  }
  function sun(g, x, y, r) {
    const P = ellipse(x, y, r, r, 0, 62);
    spot(g, P, [250, 207, 111], { op: 'source-over', mis: 1, wob: 1, tooth: 0.13 });
    pen(g, close(P), { col: antInk, w: r * 0.026, wob: 0.6, land: 0, taper: 0 });
    const R = rng(221),
      scratches = [];
    for (let j = 0; j < 255; j++) {
      const a = R() * TAU,
        z = Math.sqrt(R()) * r,
        Q = hopA([x, y], z, a);
      scratches.push([Q, hopA(Q, Math.min(rr(R, 0.09, 0.33) * r, r - z), rr(R, -0.74, -0.52))]);
    }
    lines(g, scratches, { w: r * 0.024, col: [209, 105, 48], a: 0.46, jit: 0.72 });
    for (let i = 0; i < 13; i++) {
      const a = (i * TAU) / 13 + 0.28 * R();
      pen(g, [hopA([x, y], r * (1.07 + R() * 0.09), a), hopA([x, y], r * rr(R, 1.32, 1.62), a)], {
        col: [217, 158, 55],
        w: r * 0.036,
      });
    }
  }
  function antGround(g) {
    ground(g, [251, 247, 231]);
    const R = rng(72),
      S = [];
    for (const [x, k] of [
      [-800, 26],
      [-466, 13],
      [-75, 27],
      [300, 18],
      [738, 28],
    ]) {
      for (let i = 0; i < k; i++) {
        const u = x + i * 6 + R() * 2;
        S.push([
          [u, -28],
          [u + 1240, 1036],
        ]);
      }
    }
    lines(g, S, { col: [232, 190, 103], a: 0.16, w: 2.35, jit: 0.76 });
  }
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
    drawAnt,
    antRig,
    pulpCells,
    slice,
    melon,
    wedge,
    seed,
    vine,
    sun,
    antGround,
  };
}
export { createHand };
