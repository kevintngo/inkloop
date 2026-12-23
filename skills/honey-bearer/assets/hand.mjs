// Inkloop · honey-bearer. See references/drawing.md for coordinates and controls.
// honey-bearer.mjs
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
    BPM = 90,
    SPB = 60 / BPM,
    BEATS = 80;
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
  const WAX = [246, 220, 142],
    WAXD = [196, 146, 66],
    HONEY = [230, 148, 36],
    HONEYL = [250, 198, 86],
    HONEYD = [150, 78, 20],
    AMBER = [222, 138, 40],
    JELLY = [252, 247, 232],
    POLLEN_O = [248, 136, 30],
    POLLEN_Y = [250, 208, 58],
    POLLEN_R = [214, 70, 44],
    CAPB = [214, 166, 98],
    CAPH = [250, 240, 212],
    CLOVER = [230, 128, 176],
    LAV = [148, 108, 214],
    POPPY = [228, 58, 44],
    UV = [156, 84, 232],
    UVD = [78, 34, 140],
    FL_H = [255, 212, 118],
    FL_WW = [255, 247, 226],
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
  const TOTAL_B = 80,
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
      c.fillStyle = `rgba(250,226,184,${(0.05 + R() * 0.2).toFixed(3)})`;
      c.fillRect(x, y, s, s);
    }
    c.strokeStyle = 'rgba(244,214,170,.07)';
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
  const BEEC = {
    hair: [222, 168, 86],
    hairL: [248, 218, 156],
    hairD: [126, 82, 40],
    pale: [204, 200, 190],
    paleD: [150, 146, 140],
    skin: [46, 32, 26],
    amber: [230, 150, 50],
    amberL: [248, 192, 104],
    dark: [58, 36, 24],
    darkL: [104, 70, 44],
    eye: [52, 42, 42],
    eyeL: [112, 96, 104],
    leg: [44, 31, 25],
    vein: [98, 70, 46],
    wing: [212, 218, 222],
    mand: [176, 112, 48],
  };
  const BEE_T = (o) => {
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
  const mirrorX = (R) =>
    R.concat(
      R.slice(1, -1)
        .reverse()
        .map((p) => [-p[0], p[1]]),
    );
  const BEEP = (() => {
    const head = spline(
      mirrorX([
        [0, -0.516],
        [0.04, -0.511],
        [0.08, -0.497],
        [0.116, -0.475],
        [0.146, -0.447],
        [0.166, -0.413],
        [0.169, -0.38],
        [0.153, -0.355],
        [0.114, -0.34],
        [0.058, -0.334],
        [0, -0.336],
      ]),
      true,
      5,
    );
    const eyeC = [0.13, -0.414],
      eyeR = [0.044, 0.08],
      eyeRot = 0.2;
    const thorax = spline(
      mirrorX([
        [0, -0.358],
        [0.07, -0.352],
        [0.122, -0.328],
        [0.152, -0.288],
        [0.162, -0.236],
        [0.158, -0.182],
        [0.142, -0.13],
        [0.11, -0.088],
        [0.06, -0.062],
        [0, -0.056],
      ]),
      true,
      5,
    );
    const scut = ellipse(0, -0.104, 0.072, 0.03, 0, 24);
    const A0 = -0.05,
      A1 = 0.5;
    const aw = (y) => {
      const t = clamp((y - A0) / (A1 - A0));
      return Math.max(
        0.032 * (1 - t),
        0.18 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.6))), 0.72),
      );
    };
    const R = [],
      Lf = [];
    for (let i = 0; i <= 40; i++) {
      const y = A0 + ((A1 - A0) * i) / 40;
      R.push([aw(y), y]);
      Lf.push([-aw(y), y]);
    }
    const abdomen = R.concat(Lf.reverse());
    const terg = [0.03, 0.122, 0.212, 0.3, 0.384, 0.454];
    const fwT = [
      [0, 0.012],
      [0.1, 0.036],
      [0.3, 0.062],
      [0.5, 0.076],
      [0.7, 0.086],
      [0.85, 0.082],
      [0.95, 0.062],
      [1, 0.024],
      [1.008, -0.012],
      [0.98, -0.058],
      [0.9, -0.1],
      [0.75, -0.136],
      [0.55, -0.15],
      [0.4, -0.14],
      [0.25, -0.11],
      [0.12, -0.07],
      [0.04, -0.034],
      [0, -0.01],
    ];
    const fore = chaikin(fwT, true, 2);
    const hwT = [
      [0, 8e-3],
      [0.3, 0.04],
      [0.6, 0.05],
      [0.85, 0.044],
      [0.98, 0.016],
      [1, -0.012],
      [0.95, -0.05],
      [0.8, -0.088],
      [0.6, -0.108],
      [0.4, -0.108],
      [0.2, -0.084],
      [0.06, -0.04],
      [0, -0.012],
    ];
    const hind = chaikin(hwT, true, 2);
    const V = (pts, w = 1) => ({ P: spline(pts, false, 5), w });
    const foreV = [
      V(
        [
          [0.01, 0.012],
          [0.2, 0.045],
          [0.4, 0.064],
          [0.53, 0.072],
        ],
        1.8,
      ),
      // costa
      V(
        [
          [0.02, 6e-3],
          [0.2, 0.03],
          [0.38, 0.042],
          [0.47, 0.046],
          [0.56, 0.04],
          [0.66, 0.034],
          [0.76, 0.028],
          [0.82, 0.024],
        ],
        1.1,
      ),
      // radius, radial sector
      V(
        [
          [0.56, 0.066],
          [0.66, 0.052],
          [0.78, 0.042],
          [0.88, 0.038],
          [0.935, 0.05],
          [0.955, 0.064],
        ],
        0.95,
      ),
      // the marginal cell
      V(
        [
          [0.03, -4e-3],
          [0.18, 4e-3],
          [0.34, 0.012],
          [0.46, 0],
          [0.58, -5e-3],
          [0.71, -0.01],
          [0.8, -0.02],
          [0.9, -0.042],
        ],
        1.05,
      ),
      // media
      V(
        [
          [0.03, -0.018],
          [0.16, -0.04],
          [0.3, -0.058],
          [0.42, -0.07],
          [0.56, -0.078],
          [0.68, -0.09],
          [0.8, -0.104],
        ],
        1,
      ),
      // cubitus
      V(
        [
          [0.04, -0.03],
          [0.13, -0.065],
          [0.22, -0.092],
        ],
        0.8,
      ),
      // anal
      V(
        [
          [0.47, 0.046],
          [0.46, 0],
        ],
        0.85,
      ),
      V(
        [
          [0.6, 0.038],
          [0.58, -5e-3],
        ],
        0.85,
      ),
      V(
        [
          [0.7, 0.032],
          [0.71, -0.01],
        ],
        0.85,
      ),
      V(
        [
          [0.82, 0.024],
          [0.8, -0.02],
        ],
        0.85,
      ),
      // submarginal cross-veins
      V(
        [
          [0.42, -0.07],
          [0.46, 0],
        ],
        0.85,
      ),
      V(
        [
          [0.56, -0.078],
          [0.58, -5e-3],
        ],
        0.85,
      ),
      V(
        [
          [0.68, -0.09],
          [0.71, -0.01],
        ],
        0.8,
      ),
    ];
    const stigma = ellipse(0.555, 0.07, 0.032, 9e-3, 0.05, 14);
    const hindV = [
      V(
        [
          [0.01, 6e-3],
          [0.3, 0.032],
          [0.55, 0.042],
        ],
        1.2,
      ),
      V(
        [
          [0.02, -6e-3],
          [0.25, -0.012],
          [0.45, -0.022],
          [0.62, -0.036],
        ],
        0.95,
      ),
      V(
        [
          [0.03, -0.02],
          [0.2, -0.05],
          [0.35, -0.07],
        ],
        0.85,
      ),
      V(
        [
          [0.45, -0.022],
          [0.48, 0.036],
        ],
        0.8,
      ),
    ];
    const legs = [
      {
        b: [0.06, -0.31],
        L: [0.12, 0.115, 0.12],
        st: [-0.18, -0.72, -1.02],
        tk: [0.2, 0.9, 1.3],
        wd: [0.022, 0.018, 0.011],
      },
      {
        b: [0.088, -0.215],
        L: [0.15, 0.14, 0.13],
        st: [0.02, 0.5, 0.9],
        tk: [0.7, 1.25, 1.5],
        wd: [0.024, 0.018, 0.011],
      },
      {
        b: [0.08, -0.12],
        L: [0.17, 0.19, 0.15],
        st: [0.62, 1.12, 1.32],
        tk: [1, 1.4, 1.55],
        wd: [0.028, 0.04, 0.03],
      },
    ];
    const eyeCells = hexCells(eyeR[0] * 0.96, eyeR[1] * 0.96, 72e-4)
      .map((c) => ({ ...c, k: c.d + ((c.a + Math.PI) / TAU) * 0.09 }))
      .sort((a, b) => a.k - b.k);
    return {
      head,
      eyeC,
      eyeR,
      eyeRot,
      thorax,
      scut,
      aw,
      A0,
      A1,
      abdomen,
      terg,
      fore,
      hind,
      foreV,
      hindV,
      stigma,
      legs,
      eyeCells,
    };
  })();
  function beeHair(level) {
    return memo('beeHair' + level, () => {
      const n = level === 2 ? 1 : level === 1 ? 0.55 : 0.25,
        R = rng(1801 + level),
        th = [],
        hd = [],
        ab = [],
        fr = [];
      const tc = [0, -0.212];
      for (let i = 0; i < Math.round(1900 * n); i++) {
        const x = rr(R, -0.165, 0.165),
          y = rr(R, -0.36, -0.055);
        if (!inPoly(BEEP.thorax, x, y)) continue;
        const dx = x - tc[0],
          dy = y - tc[1],
          d = Math.min(1, Math.hypot(dx / 0.16, dy / 0.15)),
          flow = (fbm(x * 14, y * 14, 33, 2) - 0.5) * 1.6;
        const an =
            d < 0.25 ? R() * TAU : Math.atan2(dy + 0.04, dx) + flow * (1 - d) + (R() - 0.5) * 0.55,
          L = (6e-3 + 0.02 * R()) * (0.25 + 1.05 * Math.pow(d, 1.4));
        th.push([x, y, an, L, R(), d]);
      }
      const O = resample(BEEP.thorax, 42e-4 / Math.sqrt(n));
      for (let i = 0; i < O.length; i++) {
        const p = O[i],
          [nx, ny] = normalAt(O, i),
          out = p[0] * nx + (p[1] - tc[1]) * ny > 0 ? 1 : -1,
          an = Math.atan2(ny * out + 0.25, nx * out) + (R() - 0.5) * 0.6;
        fr.push([p[0] - nx * out * 8e-3, p[1] - ny * out * 8e-3, an, 0.02 + 0.03 * R(), R(), 1, 't']);
      }
      for (let i = 0; i < Math.round(380 * n); i++) {
        const x = rr(R, -0.15, 0.15),
          y = rr(R, -0.505, -0.34);
        if (!inPoly(BEEP.head, x, y)) continue;
        const ex = Math.hypot(
          (Math.abs(x) - BEEP.eyeC[0]) / BEEP.eyeR[0],
          (y - BEEP.eyeC[1]) / BEEP.eyeR[1],
        );
        if (ex < 1.05) continue;
        const face = y < -0.43,
          an = face
            ? (Math.PI / 2) * (x > 0 ? -1 : -1) + (x > 0 ? 0.9 : -0.9) + (R() - 0.5) * 0.6
            : Math.atan2(0.6, x * 3) + (R() - 0.5) * 0.5;
        hd.push([
          x,
          y,
          face ? -Math.PI / 2 + x * 6 + (R() - 0.5) * 0.8 : an,
          face ? 0.014 + 0.012 * R() : 0.012 + 0.01 * R(),
          R(),
          face ? 1 : 0,
        ]);
      }
      const Oh = resample(BEEP.head, 5e-3 / Math.sqrt(n));
      for (let i = 0; i < Oh.length; i++) {
        const p = Oh[i];
        if (p[1] > -0.355) continue;
        const ex = Math.hypot(
          (Math.abs(p[0]) - BEEP.eyeC[0]) / BEEP.eyeR[0],
          (p[1] - BEEP.eyeC[1]) / BEEP.eyeR[1],
        );
        if (ex < 1.15) continue;
        const [nx, ny] = normalAt(Oh, i),
          out = p[0] * nx + (p[1] + 0.42) * ny > 0 ? 1 : -1;
        fr.push([
          p[0],
          p[1],
          Math.atan2(ny * out, nx * out) + (R() - 0.5) * 0.5,
          0.012 + 0.014 * R(),
          R(),
          1,
          'h',
        ]);
      }
      for (let i = 0; i < Math.round(900 * n); i++) {
        const y = rr(R, BEEP.A0 + 0.01, 0.48),
          w = BEEP.aw(y),
          x = rr(R, -w, w) * 0.97;
        let k = 0;
        for (; k < BEEP.terg.length; k++) if (y < BEEP.terg[k]) break;
        const y0 = k ? BEEP.terg[k - 1] : BEEP.A0,
          band = k >= 2 && k <= 4 && y - y0 < 0.026,
          waist = k === 0;
        if (!band && !waist && R() < 0.62) continue;
        const nx = x / (w || 1),
          an = Math.PI / 2 + nx * 0.9 + (R() - 0.5) * 0.5,
          L = waist ? 0.016 + 0.02 * R() : band ? 6e-3 + 6e-3 * R() : 6e-3 + 8e-3 * R();
        ab.push([x, y, an, L, R(), band ? 1 : waist ? 2 : 0]);
      }
      const Oa = resample(BEEP.abdomen, 6e-3 / Math.sqrt(n));
      for (let i = 0; i < Oa.length; i++) {
        const p = Oa[i];
        if (p[1] < BEEP.A0 + 0.02 || p[1] > 0.47) continue;
        const [nx, ny] = normalAt(Oa, i),
          out = p[0] * nx > 0 ? 1 : -1;
        fr.push([
          p[0],
          p[1],
          Math.atan2(ny * out + 0.6, nx * out),
          8e-3 + 0.012 * R() * (p[1] < 0.05 ? 2 : 1),
          R(),
          1,
          'a',
        ]);
      }
      return { th, hd, ab, fr };
    });
  }
  function beeDustPts() {
    return memo('beeDust', () => {
      const R = rng(5150),
        o = [];
      let tries = 0;
      while (o.length < 240 && tries < 9e3) {
        tries++;
        const part = R() < 0.18 ? 0 : R() < 0.62 ? 1 : 2;
        let x, y;
        if (part === 0) {
          x = rr(R, -0.15, 0.15);
          y = rr(R, -0.5, -0.35);
          if (!inPoly(BEEP.head, x, y)) continue;
          if (
            Math.hypot((Math.abs(x) - BEEP.eyeC[0]) / BEEP.eyeR[0], (y - BEEP.eyeC[1]) / BEEP.eyeR[1]) <
            1.1
          )
            continue;
        } else if (part === 1) {
          x = rr(R, -0.16, 0.16);
          y = rr(R, -0.35, -0.06);
          if (!inPoly(BEEP.thorax, x, y)) continue;
        } else {
          y = rr(R, BEEP.A0 + 0.01, 0.3);
          const w = BEEP.aw(y);
          x = rr(R, -w, w) * 0.92;
        }
        o.push([x, y, part, 0.6 + 0.8 * R(), R()]);
      }
      return o;
    });
  }
  function beeFlow(fine) {
    return memo('beeFlow' + fine, () => {
      const sep = fine ? 95e-4 : 0.018;
      const ab = flowLines(BEEP.abdomen, (x, y) => 0.06 * Math.sin(y * 28) + x * (0.8 + y * 1.2), {
        sep,
        step: sep * 0.4,
        min: sep * 2,
        seed: 6,
      });
      return { ab };
    });
  }
  function beeWingIso() {
    return memo('beeWingIso', () => {
      const field = (u, v) =>
        0.14 +
        0.6 * u +
        0.12 * Math.sin(v * 22 + u * 6) +
        0.22 * (fbm(u * 3.3, v * 7.1, 29, 3) - 0.5) -
        0.3 * Math.abs(v + 0.03);
      const levels = [];
      for (let l = 0.06; l < 0.95; l += 0.05) levels.push(l);
      const segs = isolines(field, 0, -0.16, 1.02, 0.1, 0.012, levels);
      return segs.map((S, i) => ({
        col: filmColor(0.2 + levels[i] * 0.85),
        segs: S.filter((s) => inPoly(BEEP.fore, (s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2)),
      }));
    });
  }
  function beeWingMap(side, phi, L, hx, hy) {
    const dx = side * Math.sin(phi),
      dy = Math.cos(phi),
      nx = side > 0 ? dy : -dy,
      ny = side > 0 ? -dx : dx;
    return (p) => [hx + dx * p[0] * L + nx * p[1] * L, hy + dy * p[0] * L + ny * p[1] * L];
  }
  function beeFray(P, age, side, seed) {
    if (age <= 0) return P;
    return P.map((p, i) => {
      const h = h01(i, side > 0 ? seed : seed + 1, 77);
      if (p[0] > 0.55 && h < age * 0.6) {
        const k = age * (0.05 + 0.12 * h01(i, seed, 78));
        return [p[0] - k * 0.5, p[1] * (1 - k * 2.4)];
      }
      return p;
    });
  }
  const vividB = (c, k = 1.9) => {
    const m = (c[0] + c[1] + c[2]) / 3;
    return [
      clamp(m + (c[0] - m) * k, 0, 255),
      clamp(m + (c[1] - m) * k, 0, 255),
      clamp(m + (c[2] - m) * k, 0, 255),
    ];
  };
  function drawBee(g, o) {
    const s = o.s;
    if (s <= 1) return null;
    const T = BEE_T(o),
      prog = o.prog ?? 1,
      dark = !!o.dark;
    const det = o.detail ?? clamp((s - 60) / 420);
    if (s < 46 && o.detail === void 0) {
      drawBeeTiny(g, o);
      return T;
    }
    const tan = o.tan ?? 1,
      fuzz = o.fuzz ?? 1,
      age = o.age ?? 0,
      P = (a, b) => ramp(prog, a, b);
    const inkC = o.ink || (dark ? [240, 226, 200] : INK),
      op = dark ? 'source-over' : 'multiply';
    const hairC = mixc(BEEC.pale, BEEC.hair, tan),
      hairL = mixc([236, 234, 226], BEEC.hairL, tan),
      hairD = mixc(BEEC.paleD, BEEC.hairD, tan);
    const amb = mixc([196, 186, 170], BEEC.amber, tan),
      ambL = mixc([224, 218, 206], BEEC.amberL, tan),
      drk = mixc([140, 132, 124], BEEC.dark, tan);
    const lw = Math.max(0.7, s * 32e-4) * (o.lw ?? 1),
      lt = o.light || [-0.55, -0.83];
    const ph = o.beat,
      flying = ph !== void 0 && ph !== null;
    const wag = o.waggle ?? 0,
      wc = Math.cos(wag),
      wsn = Math.sin(wag),
      AP = [0, BEEP.A0 + 5e-3];
    const wagP = (p) => {
      if (!wag) return p;
      const dx = p[0] - AP[0],
        dy = p[1] - AP[1];
      return [AP[0] + dx * wc - dy * wsn, AP[1] + dx * wsn + dy * wc];
    };
    const TA = (p) => T.f(wagP(p)),
      TAa = (Pp) => Pp.map(TA);
    const hl = det > 0.66 ? 2 : det > 0.3 ? 1 : 0,
      HR = beeHair(hl);
    const gd = o.guides ?? 0;
    if (gd > 0 && s > 60) {
      const ga = 0.55 * gd,
        gp = P(0, 0.18),
        pc = o.pencil;
      pencil(
        g,
        T.fa([
          [0, -0.64],
          [0, 0.64],
        ]),
        { a: ga, prog: gp, col: pc },
      );
      for (const [cx, cy, rx, ry] of [
        [0, -0.418, 0.172, 0.085],
        [0, -0.208, 0.162, 0.152],
        [0, 0.215, 0.18, 0.29],
      ])
        pencil(g, T.fa(ellipse(cx, cy, rx, ry, 0, 40)), {
          a: ga * 0.8,
          prog: gp,
          closed: true,
          over: 0,
          col: pc,
        });
      for (const sd of [-1, 1]) {
        pencil(
          g,
          T.fa(
            ellipse(
              sd * BEEP.eyeC[0],
              BEEP.eyeC[1],
              BEEP.eyeR[0] * 1.1,
              BEEP.eyeR[1] * 1.08,
              -sd * BEEP.eyeRot,
              28,
            ),
          ),
          { a: ga * 0.7, prog: gp, closed: true, over: 0, col: pc },
        );
        const hp = T.f([sd * 0.125, -0.27]);
        cross(g, hp[0], hp[1], Math.max(3, s * 0.012), { a: ga, col: pc });
      }
      pencil(
        g,
        T.fa([
          [-0.3, -0.27],
          [0.3, -0.27],
        ]),
        { a: ga * 0.6, prog: gp, col: pc },
      );
      for (const y of BEEP.terg.slice(1, 5)) {
        const w = BEEP.aw(y);
        pencil(
          g,
          T.fa([
            [-w * 1.15, y],
            [w * 1.15, y],
          ]),
          { a: ga * 0.35, prog: gp, col: pc, over: 3 },
        );
      }
    }
    if (o.shadow !== false && !dark && !flying && P(0.1, 0.3) > 0) {
      const sh = o.shadowOff || [0.04, 0.05],
        SP = T.fa(ellipse(sh[0], sh[1] + 0.02, 0.2, 0.47, 0, 30)),
        sa = Math.min(0.85, 0.42 * (o.shadowA ?? 1)) * P(0.1, 0.3);
      const tn = (x, y) => {
        const q = T.inv(x, y);
        return 1.15 - Math.hypot((q[0] - sh[0]) / 0.2, (q[1] - sh[1] - 0.02) / 0.47);
      };
      hatch(g, SP, {
        sp: Math.max(3, s * 8e-3),
        ang: 0.95,
        w: Math.max(0.6, s * 16e-4),
        col: o.shadowCol || [74, 50, 36],
        a: sa,
        st: Math.max(3, s * 6e-3),
        jit: 0.5,
        tone: tn,
      });
      hatch(g, SP, {
        sp: Math.max(3.4, s * 0.01),
        ang: -0.6,
        w: Math.max(0.5, s * 13e-4),
        col: o.shadowCol || [74, 50, 36],
        a: sa * 0.8,
        st: Math.max(3, s * 6e-3),
        jit: 0.5,
        tone: (x, y) => tn(x, y) - 0.35,
      });
    }
    if (!dark && (o.knock ?? true) && prog >= 1) {
      const kc = o.knockCol || PAPERW;
      spot(g, TAa(BEEP.abdomen), kc, { a: 1, op: 'source-over', mis: 0, wob: s * 2e-3, tooth: 0 });
      spot(g, T.fa(BEEP.thorax), kc, { a: 1, op: 'source-over', mis: 0, wob: s * 2e-3, tooth: 0 });
      const hr0 = o.headTurn ?? 0,
        c0 = Math.cos(hr0),
        s0 = Math.sin(hr0);
      spot(
        g,
        T.fa(
          BEEP.head.map((p) => {
            const dx = p[0],
              dy = p[1] + 0.35;
            return [dx * c0 - dy * s0, -0.35 + dx * s0 + dy * c0];
          }),
        ),
        kc,
        { a: 1, op: 'source-over', mis: 0, wob: s * 2e-3, tooth: 0 },
      );
    }
    const legP = P(0.08, 0.32);
    if (legP > 0) {
      const pose = o.legs || (flying ? 'tuck' : 'stand'),
        wp = o.legPhase || 0;
      for (const sd of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const l = BEEP.legs[i],
            tuck = pose === 'tuck' ? 1 : (o.tuck ?? 0),
            grp = (i + (sd > 0 ? 0 : 1)) % 2;
          const sw = pose === 'walk' ? 0.26 * Math.sin(TAU * wp + grp * Math.PI) : 0,
            lift = pose === 'walk' ? Math.max(0, Math.sin(TAU * wp + grp * Math.PI)) : 0;
          let ang = l.st.map((a, j) => lerp(a, l.tk[j], tuck) + sw * (j === 0 ? 1 : 0.6));
          if (pose === 'groom' && i === 0) {
            const gp2 = o.legPhase || 0;
            ang = [-1.05 + 0.25 * Math.sin(TAU * gp2), -2.3 + 0.5 * Math.sin(TAU * gp2), -2.65];
          }
          const Ls = l.L.map((v) => v * lerp(1, 0.66, tuck) * (1 - lift * 0.08));
          if (sd < 0) ang = ang.map((a) => Math.PI - a);
          const pts = [[sd * l.b[0], l.b[1]]];
          for (let j = 0; j < 3; j++) {
            const q = pts[j];
            pts.push([q[0] + Math.cos(ang[j]) * Ls[j], q[1] + Math.sin(ang[j]) * Ls[j]]);
          }
          const Wp = T.fa(pts),
            legC = mixc([150, 140, 130], BEEC.leg, tan);
          for (let j = 0; j < 3; j++) {
            const wd = l.wd[j] * s * (j === 2 && i === 2 ? 1 : 1);
            if (i === 2 && j >= 1 && det > 0.2) {
              const a = ang[j],
                nx = -Math.sin(a),
                ny = Math.cos(a),
                q0 = pts[j],
                q1 = pts[j + 1],
                hw = l.wd[j] * 0.5 * (j === 1 ? 1 : 0.8);
              const SH = [
                [q0[0] + nx * hw * 0.45, q0[1] + ny * hw * 0.45],
                [lerp(q0[0], q1[0], 0.55) + nx * hw, lerp(q0[1], q1[1], 0.55) + ny * hw],
                [q1[0] + nx * hw * 0.8, q1[1] + ny * hw * 0.8],
                [q1[0] - nx * hw * 0.8, q1[1] - ny * hw * 0.8],
                [lerp(q0[0], q1[0], 0.55) - nx * hw, lerp(q0[1], q1[1], 0.55) - ny * hw],
                [q0[0] - nx * hw * 0.45, q0[1] - ny * hw * 0.45],
              ];
              const SW = T.fa(SH);
              spot(g, SW, shade(legC, 0.1), { a: 0.95 * legP, op, mis: s * 2e-3, wob: s * 1e-3 });
              pen(g, close(SW), { w: lw * 0.9, col: inkC, prog: legP, wob: 0.3, taper: 0, land: 0.1 });
              if (j === 1 && det > 0.35) {
                const hs = [];
                for (let k = 0; k <= 12; k++) {
                  const t = k / 12,
                    bx = lerp(q0[0], q1[0], t),
                    by = lerp(q0[1], q1[1], t);
                  for (const e of [-1, 1]) {
                    const r0 = [bx + nx * hw * e * 0.9, by + ny * hw * e * 0.9],
                      L = 0.026 * (0.6 + 0.6 * Math.sin(Math.PI * t)),
                      aa = a + e * 1.2 - sd * 0.2;
                    hs.push(
                      T.fa([
                        r0,
                        [r0[0] + Math.cos(aa) * L * 0.5, r0[1] + Math.sin(aa) * L * 0.5],
                        [r0[0] + Math.cos(aa + e * 0.5) * L, r0[1] + Math.sin(aa + e * 0.5) * L],
                      ]),
                    );
                  }
                }
                lines(g, hs, { w: lw * 0.55, col: hairC, a: 0.85, jit: 0.2 });
              }
              if (j === 1 && (o.pollen ?? 0) > 0) {
                const pl = o.pollen,
                  pc = o.pollenCol || POLLEN_O,
                  c = [lerp(q0[0], q1[0], 0.58), lerp(q0[1], q1[1], 0.58)],
                  rx = (0.042 * Math.sqrt(pl) + 8e-3) * (o.pollenScale ?? 1),
                  ry = (0.03 * Math.sqrt(pl) + 6e-3) * (o.pollenScale ?? 1),
                  PE = T.fa(ellipse(c[0] + nx * 4e-3 * sd, c[1] + ny * 4e-3 * sd, rx, ry, a, 22));
                spot(g, PE, pc, { a: 1, op: 'source-over', mis: s * 2e-3, wob: s * 15e-4, tooth: 0.2 });
                if (det > 0.3) {
                  stipple(g, PE, () => 0.5, {
                    sp: Math.max(2.4, s * 6e-3),
                    r: Math.max(1, s * 28e-4),
                    col: shade(pc, 0.35),
                    a: 0.6,
                  });
                  const h = T.f([c[0] - 0.012, c[1] - 0.01]);
                  dot(g, h[0], h[1], Math.max(1.2, s * 5e-3), tint(pc, 0.7), 0.95);
                }
                pen(g, close(PE), { w: lw * 0.9, col: shade(pc, 0.55), wob: 0.4, taper: 0, land: 0.2 });
              }
              continue;
            }
            pen(g, Wp.slice(j, j + 2), {
              w: Math.max(lw * 1.4, wd * (j === 2 ? 0.85 : 1)),
              col: shade(legC, 0.15),
              prog: legP,
              taper: j === 2 ? 0.3 : 0.04,
              land: 0,
              wob: 0.3,
            });
            if (i === 2 && j === 1 && (o.pollen ?? 0) > 0 && legP >= 1) {
              const pl = o.pollen,
                pc = o.pollenCol || POLLEN_O,
                q0 = pts[1],
                q1 = pts[2],
                a = ang[1],
                c = [lerp(q0[0], q1[0], 0.58), lerp(q0[1], q1[1], 0.58)];
              const rx = (0.042 * Math.sqrt(pl) + 8e-3) * (o.pollenScale ?? 1),
                ry = (0.03 * Math.sqrt(pl) + 6e-3) * (o.pollenScale ?? 1),
                PE = T.fa(ellipse(c[0], c[1], rx, ry, a, 16));
              spot(g, PE, pc, { a: 1, op: 'source-over', mis: 0, wob: s * 1e-3, tooth: 0 });
              pen(g, close(PE), {
                w: Math.max(0.7, lw * 0.8),
                col: shade(pc, 0.5),
                wob: 0.2,
                taper: 0,
                land: 0.1,
              });
              const h = T.f([c[0] - rx * 0.3, c[1] - ry * 0.3]);
              dot(g, h[0], h[1], Math.max(0.8, s * 6e-3), tint(pc, 0.65), 0.95);
            }
          }
          if (det > 0.3 && legP >= 1) {
            const segs = [];
            const e = pts[3],
              a2 = ang[2];
            for (let k = 1; k < 5; k++) {
              const t = k / 5,
                x = lerp(pts[2][0], e[0], t),
                y = lerp(pts[2][1], e[1], t),
                a = a2 + Math.PI / 2;
              segs.push(
                T.fa([
                  [x - Math.cos(a) * 7e-3, y - Math.sin(a) * 7e-3],
                  [x + Math.cos(a) * 7e-3, y + Math.sin(a) * 7e-3],
                ]),
              );
            }
            for (const k of [-1, 1])
              segs.push(
                T.fa([
                  e,
                  [e[0] + Math.cos(a2 + k * 0.7) * 0.016, e[1] + Math.sin(a2 + k * 0.7) * 0.016],
                ]),
              );
            if (det > 0.45)
              for (let jj = 0; jj < 2; jj++) {
                if (i === 2 && jj === 1) continue;
                for (let k = 1; k < 8; k++) {
                  const t = k / 8,
                    x = lerp(pts[jj][0], pts[jj + 1][0], t),
                    y = lerp(pts[jj][1], pts[jj + 1][1], t),
                    a = ang[jj] - sd * (0.8 + 0.3 * h01(i, k, jj)),
                    L = 0.014 + 0.01 * h01(k, i, jj + 5);
                  segs.push(
                    T.fa([
                      [x, y],
                      [x + Math.cos(a) * L, y + Math.sin(a) * L],
                    ]),
                  );
                }
              }
            lines(g, segs, {
              w: lw * 0.6,
              col: dark ? [200, 180, 150] : shade(hairC, 0.2),
              a: 0.8,
              jit: 0.25,
            });
          }
        }
    }
    const abP = P(0.18, 0.45);
    if (abP > 0) {
      const AB = TAa(BEEP.abdomen),
        aw = BEEP.aw,
        tg = BEEP.terg;
      spot(g, AB, amb, { a: 0.94 * abP, op, mis: s * 4e-3 });
      for (let k = 1; k < tg.length; k++) {
        const y0 = tg[k - 1],
          y1 = tg[k],
          f = [0.42, 0.5, 0.62, 0.86, 0.96][k - 1],
          ya = lerp(y1, y0, f);
        const Rr = [],
          Lf = [];
        for (let i = 0; i <= 10; i++) {
          const y = lerp(ya, y1 + 0.012, i / 10),
            w = aw(y) * 0.99;
          Rr.push([w, y]);
          Lf.push([-w, y]);
        }
        const band = Rr.concat(Lf.reverse()).map((p) => [
          p[0],
          p[1] + 0.014 * (1 - (p[0] / (aw(p[1]) || 1)) ** 2),
        ]);
        spot(g, TAa(band), drk, { a: 0.9 * abP, op, mis: s * 3e-3, wob: s * 2e-3 });
      }
      {
        const y1 = tg[tg.length - 1];
        const Rr = [],
          Lf = [];
        for (let i = 0; i <= 8; i++) {
          const y = lerp(y1 - 0.01, BEEP.A1, i / 8),
            w = aw(y);
          Rr.push([w, y]);
          Lf.push([-w, y]);
        }
        spot(g, TAa(Rr.concat(Lf.reverse())), shade(drk, 0.1), { a: 0.92 * abP, op, mis: 0 });
      }
      if (det > 0.12 && abP >= 1) {
        const F = beeFlow(det > 0.5);
        const runs = [],
          shine = [];
        for (const line of F.ab) {
          let run = null;
          const thr = h01(line.length, Math.round(line[0][1] * 999), 3) * 0.45 + 0.2;
          for (const p of line) {
            const nx = p[0] / (aw(p[1]) || 1),
              tone =
                0.22 + 0.5 * (nx * -lt[0] * 0.9) + 0.3 * ramp(p[1], 0, 0.5) + 0.25 * Math.abs(nx) ** 2;
            if (tone > thr) {
              if (!run) {
                run = [];
                runs.push(run);
              }
              run.push(TA(p));
            } else run = null;
          }
        }
        lines(
          g,
          runs.filter((r) => r.length > 1),
          { w: lw * 0.5, col: dark ? [18, 12, 10] : INK, a: 0.5, jit: 0.25 },
        );
        const segs = [];
        for (let k = 0; k < tg.length; k++) {
          const y = tg[k],
            w = aw(y),
            seg = [];
          for (let i = 0; i <= 12; i++) {
            const x = lerp(-w, w, i / 12);
            seg.push(TA([x * 0.99, y + 0.016 * (1 - (x / w) ** 2)]));
          }
          segs.push(seg);
        }
        lines(g, segs, { w: lw * 0.85, col: inkC, a: 0.8, jit: 0.3 });
        if (det > 0.3) {
          for (let k = 1; k < tg.length - 1; k++) {
            const y = lerp(tg[k - 1], tg[k], 0.4),
              w = aw(y),
              c = [-lt[0] * w * 0.45, y],
              seg = [];
            for (let i = 0; i <= 6; i++) {
              const x = c[0] + (i / 6 - 0.5) * w * 0.5;
              seg.push(TA([x, y + 0.012 * (1 - (x / w) ** 2)]));
            }
            shine.push(seg);
          }
          lines(g, shine, {
            w: lw * 1.4,
            col: dark ? [255, 236, 190] : PAPERW,
            a: 0.55 + 0.3 * age,
            jit: 0.3,
          });
        }
      }
      pen(g, close(AB), { w: lw * 1.2, col: inkC, prog: abP });
      if (det > 0.2 && abP >= 1) {
        const hz = age > 0 ? 1 - 0.75 * age : 1,
          band = [],
          sp = [],
          waist = [];
        for (const h of HR.ab) {
          if (h[4] > hz * fuzz + 0.05) continue;
          const L = h[3] * (0.6 + 0.4 * fuzz),
            p = [h[0], h[1]],
            q = [h[0] + Math.cos(h[2]) * L, h[1] + Math.sin(h[2]) * L],
            seg = [TA(p), TA(q)];
          (h[5] === 1 ? band : h[5] === 2 ? waist : sp).push(seg);
        }
        lines(g, sp, { w: lw * 0.5, col: hairD, a: 0.7, jit: 0.2 });
        lines(g, band, { w: lw * 0.6, col: hairL, a: 0.85 * tan + 0.2, jit: 0.2 });
        lines(g, waist, { w: lw * 0.65, col: hairC, a: 0.9, jit: 0.25 });
        const frA = [];
        for (const h of HR.fr) {
          if (h[6] !== 'a' || h[4] > hz * fuzz + 0.1) continue;
          const L = h[3] * (0.5 + 0.5 * fuzz);
          frA.push([TA([h[0], h[1]]), TA([h[0] + Math.cos(h[2]) * L, h[1] + Math.sin(h[2]) * L])]);
        }
        lines(g, frA, { w: lw * 0.55, col: hairC, a: 0.8, jit: 0.2 });
      }
      if (det > 0.3 && abP >= 1) {
        const a = TA([0, BEEP.A1 - 0.012]),
          b = TA([0, BEEP.A1 + 0.018]);
        pen(g, [a, b], { w: lw * 0.9, col: inkC, taper: 0.6, land: 0.2 });
      }
    }
    const wP = P(0.5, 0.88),
      veinP = Math.min(o.veins ?? 1, P(0.52, 0.84)),
      filmP = (o.film ?? 1) * P(0.68, 1);
    if (wP > 0) {
      const base = o.wings ?? 0;
      const phiOf = (sd) => {
        const w = sd > 0 ? (o.wingR ?? base) : (o.wingL ?? base);
        return lerp(-0.02, 1.42, w);
      };
      const drawOne = (sd, phi, kind, alpha, ghost) => {
        const isF = kind === 'f',
          L = isF ? 0.69 : 0.5,
          hx = sd * (isF ? 0.125 : 0.11),
          hy = isF ? -0.27 : -0.235;
        const M = beeWingMap(sd, (isF ? phi : phi + 0.16) - (flying ? 0 : wag * 0.75 * sd), L, hx, hy),
          map = (Pp) => T.fa(Pp.map(M));
        const outline = beeFray(isF ? BEEP.fore : BEEP.hind, age, sd, isF ? 11 : 13);
        const WP = map(outline);
        if (ghost) {
          pencil(g, close(WP), {
            col: o.pencil || (dark ? BLU : PENCIL),
            a: 0.45 * alpha,
            w: lw * 0.9,
            over: 0,
          });
          return;
        }
        const rest = !flying && phi < 0.5;
        spot(g, WP, dark ? [120, 110, 96] : BEEC.wing, {
          a: (dark ? 0.16 : rest ? 0.14 : 0.22) * alpha * wP,
          op: dark ? 'screen' : 'multiply',
          mis: s * 3e-3,
          wob: s * 2e-3,
          tooth: 0.25,
        });
        if (rest && !dark)
          spot(g, WP, [236, 240, 242], {
            a: 0.11 * alpha * wP,
            op: 'source-over',
            mis: s * 2e-3,
            wob: s * 15e-4,
            tooth: 0.5,
          });
        if (isF && filmP > 0 && det > 0.12) {
          const iso = beeWingIso();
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
                w: lw * (det > 0.5 ? 0.8 : 1.1),
                col: vividB(lv.col, dark ? 1.5 : rest ? 1.5 : 2.1),
                a: (dark ? 0.7 : rest ? 0.28 : 0.55) * filmP * alpha,
                jit: 0.25,
              },
            );
          }
          g.restore();
        }
        if (isF && det > 0.25 && wP >= 1) {
          const gl = [];
          for (const [u0, u1, v] of [
            [0.18, 0.46, 0.05],
            [0.6, 0.8, 0.055],
          ])
            gl.push(
              map([
                [u0, v],
                [lerp(u0, u1, 0.5), v + 8e-3],
                [u1, v + 4e-3],
              ]),
            );
          lines(g, gl, { w: lw * 1.3, col: PAPERW, a: dark ? 0.5 : 0.85, jit: 0.2 });
        }
        if (veinP > 0) {
          for (const v of isF ? BEEP.foreV : BEEP.hindV)
            pen(g, map(v.P), {
              w: lw * v.w * 0.85,
              col: dark ? [226, 208, 180] : BEEC.vein,
              a: alpha,
              prog: veinP,
              wob: s * 1e-3,
              taper: 0.2,
              land: 0.1,
            });
          if (isF && veinP >= 1) {
            const ST = map(BEEP.stigma);
            spot(g, ST, BEEC.vein, { a: 0.9 * alpha, op, mis: 0 });
          }
        }
        pen(g, close(WP), {
          w: lw * (flying ? 0.7 : 0.85),
          col: dark ? [220, 206, 186] : shade(BEEC.vein, 0.2),
          a: 0.9 * alpha,
          prog: wP,
          wob: s * 14e-4,
          taper: 0,
          land: 0,
        });
      };
      if (flying) {
        const amp = o.stroke ?? 1,
          phiAt = (q) => lerp(0.15, 1.75, (0.5 - 0.5 * Math.cos(TAU * q)) * amp + (1 - amp) * 0.5);
        for (const sd of [-1, 1]) {
          if (det > 0.1) {
            let i = 0;
            for (let r = 0.25; r <= 0.7; r += 0.075, i++) {
              const arc = [];
              for (let j = 0; j <= 16; j++) {
                const M = beeWingMap(sd, phiAt((0.5 * j) / 16), 0.72, sd * 0.125, -0.27);
                arc.push(T.f(M([r / 0.72, -0.02])));
              }
              lines(g, [arc], {
                w: lw * 0.8,
                col: vividB(filmColor(0.22 + i * 0.09), 1.8),
                a: 0.3 * wP,
                jit: 0.3,
              });
            }
          }
          drawOne(sd, phiAt(ph - 0.09), 'f', 0.8, true);
          drawOne(sd, phiAt(ph) + 0.04, 'h', 0.85, false);
          drawOne(sd, phiAt(ph), 'f', 0.92, false);
        }
      } else {
        drawOne(-1, phiOf(-1), 'h', 1, false);
        drawOne(1, phiOf(1), 'h', 1, false);
        drawOne(-1, phiOf(-1), 'f', 1, false);
        drawOne(1, phiOf(1), 'f', 1, false);
        if (o.buzz) {
          const q1 = phiOf(1),
            q0 = phiOf(-1);
          for (let k = 1; k <= 2; k++) {
            const d = k * 0.06 * Math.sin(o.buzz * TAU * 5 + k);
            drawOne(1, q1 + d, 'f', 1, true);
            drawOne(-1, q0 - d, 'f', 1, true);
          }
        }
      }
    }
    const thP = P(0.28, 0.55);
    if (thP > 0) {
      const TH = T.fa(BEEP.thorax),
        SC = T.fa(BEEP.scut);
      spot(g, TH, mixc(BEEC.skin, hairD, 0.35 + 0.25 * (1 - age)), {
        a: 0.95 * thP,
        op,
        mis: s * 4e-3,
      });
      spot(g, TH, hairC, { a: 0.55 * fuzz * (1 - 0.5 * age) * thP, op, mis: s * 6e-3, wob: s * 4e-3 });
      if (det > 0.18 && thP >= 1) {
        const bald = age > 0 ? age : 0,
          under = [],
          mid = [],
          tips = [];
        for (const h of HR.th) {
          if (bald > 0 && h[5] < 0.7 && h[4] < bald * 0.85) continue;
          const L = h[3] * (0.45 + 0.55 * fuzz),
            p = [h[0], h[1]],
            a = h[2] + (1 - fuzz) * 0.4,
            q = [h[0] + Math.cos(a) * L, h[1] + Math.sin(a) * L];
          const lit = (h[0] * -lt[0] + (h[1] + 0.21) * -lt[1]) / 0.16;
          const seg = [T.f(p), T.f(q)];
          (h[4] < 0.28 ? under : lit > 0.25 && h[4] > 0.6 ? tips : mid).push(seg);
        }
        lines(g, under, { w: lw * 0.7, col: dark ? [30, 20, 14] : hairD, a: 0.85, jit: 0.2 });
        lines(g, mid, { w: lw * 0.75, col: hairC, a: 0.9, jit: 0.25 });
        lines(g, tips, { w: lw * 0.65, col: dark ? tint(hairL, 0.2) : hairL, a: 0.95, jit: 0.2 });
        if (age > 0.25)
          spot(g, T.fa(ellipse(0, -0.23, 0.07 * age, 0.08 * age, 0, 20)), [40, 28, 22], {
            a: 0.75 * age,
            op,
            mis: 0,
          });
        pen(g, close(SC), { w: lw * 0.8, col: inkC, a: 0.55 });
        for (const sd of [-1, 1]) {
          const tgP = T.fa(ellipse(sd * 0.132, -0.272, 0.018, 0.026, sd * 0.3, 12));
          spot(g, tgP, mixc(BEEC.mand, [90, 60, 40], 0.4), { a: 0.9, op, mis: 0 });
          pen(g, close(tgP), { w: lw * 0.7, col: inkC, a: 0.8 });
        }
      }
      const frT = [];
      if (det > 0.12 && thP >= 1)
        for (const h of HR.fr) {
          if (h[6] !== 't') continue;
          if (age > 0 && h[4] < age * 0.5) continue;
          const L = h[3] * (0.45 + 0.55 * fuzz),
            a = h[2] + (1 - fuzz) * 0.5;
          frT.push([T.f([h[0], h[1]]), T.f([h[0] + Math.cos(a) * L, h[1] + Math.sin(a) * L])]);
        }
      if (frT.length) {
        lines(
          g,
          frT.filter((_, i) => i % 3 === 0),
          { w: lw * 0.7, col: hairD, a: 0.85, jit: 0.25 },
        );
        lines(
          g,
          frT.filter((_, i) => i % 3 !== 0),
          { w: lw * 0.7, col: hairC, a: 0.9, jit: 0.25 },
        );
      } else pen(g, close(TH), { w: lw * 1.2, col: inkC, prog: thP });
    }
    const hdP = P(0.38, 0.62);
    if (hdP > 0) {
      const hr = o.headTurn ?? 0,
        HP = [0, -0.35],
        hc = Math.cos(hr),
        hs = Math.sin(hr);
      const TH2 = (p) => {
          if (!hr) return T.f(p);
          const dx = p[0] - HP[0],
            dy = p[1] - HP[1];
          return T.f([HP[0] + dx * hc - dy * hs, HP[1] + dx * hs + dy * hc]);
        },
        THa = (Pp) => Pp.map(TH2);
      const tng = o.tongue ?? 0;
      if (tng > 0) {
        const L = 0.22 * tng,
          tp = [
            [0, -0.49],
            [0, -0.49 - L * 0.5],
            [4e-3, -0.49 - L],
          ];
        pen(g, THa(tp), { w: lw * 2.4, col: [120, 74, 40], taper: 0.5, land: 0.2 });
        if (det > 0.3) {
          const hs2 = [];
          for (let k = 0; k < 6; k++) {
            const y = -0.49 - L * (0.6 + k * 0.07);
            hs2.push(
              THa([
                [-8e-3, y],
                [8e-3, y - 4e-3],
              ]),
            );
          }
          lines(g, hs2, { w: lw * 0.5, col: [160, 110, 60], a: 0.8, jit: 0.2 });
        }
      }
      const HD = THa(BEEP.head);
      spot(g, HD, mixc(BEEC.skin, hairD, 0.25), { a: 0.95 * hdP, op, mis: s * 3e-3 });
      for (const sd of [-1, 1]) {
        const MP = THa(
          spline(
            [
              [sd * 0.012, -0.488],
              [sd * 0.04, -0.5],
              [sd * 0.036, -0.516],
              [sd * 0.012, -0.512],
            ],
            true,
            3,
          ),
        );
        spot(g, MP, BEEC.mand, { a: 0.9 * hdP, op, mis: 0 });
        pen(g, close(MP), { w: lw * 0.7, col: inkC, a: 0.85 });
      }
      if (det > 0.25 && hdP >= 1) {
        spot(
          g,
          THa(
            spline(
              [
                [0, -0.495],
                [0.05, -0.485],
                [0.06, -0.43],
                [0, -0.395],
                [-0.06, -0.43],
                [-0.05, -0.485],
              ],
              true,
              3,
            ),
          ),
          mixc(hairC, [90, 60, 40], 0.4),
          { a: 0.55, op, mis: 0 },
        );
        for (const [x, y] of [
          [0, -0.402],
          [-0.022, -0.378],
          [0.022, -0.378],
        ]) {
          const c = TH2([x, y]);
          dot(g, c[0], c[1], Math.max(0.9, s * 75e-4), [30, 22, 20], 0.95);
          dot(g, c[0] - s * 2e-3, c[1] - s * 2e-3, Math.max(0.5, s * 26e-4), PAPERW, 0.9);
        }
        const hh = [],
          hf = [];
        for (const h of HR.hd) {
          const L = h[3] * (0.5 + 0.5 * fuzz),
            q = [h[0] + Math.cos(h[2]) * L, h[1] + Math.sin(h[2]) * L];
          (h[5] ? hf : hh).push([TH2([h[0], h[1]]), TH2(q)]);
        }
        lines(g, hh, { w: lw * 0.6, col: hairD, a: 0.85, jit: 0.2 });
        lines(g, hf, { w: lw * 0.6, col: hairL, a: 0.85, jit: 0.2 });
        const frH = [];
        for (const h of HR.fr) {
          if (h[6] !== 'h') continue;
          const L = h[3] * (0.5 + 0.5 * fuzz);
          frH.push([TH2([h[0], h[1]]), TH2([h[0] + Math.cos(h[2]) * L, h[1] + Math.sin(h[2]) * L])]);
        }
        lines(g, frH, { w: lw * 0.6, col: hairC, a: 0.85, jit: 0.2 });
      }
      pen(g, close(HD), { w: lw * 1.1, col: inkC, prog: hdP, a: 0.85 });
      const eyP = P(0.46, 0.72) * (o.eye ?? 1);
      for (const sd of [-1, 1]) {
        const cx = sd * BEEP.eyeC[0],
          cy = BEEP.eyeC[1],
          rot = -sd * BEEP.eyeRot,
          co = Math.cos(rot),
          sn = Math.sin(rot);
        const EP = THa(ellipse(cx, cy, BEEP.eyeR[0], BEEP.eyeR[1], rot, 40));
        spot(g, EP, BEEC.eye, { a: 0.97 * hdP, op: dark ? 'source-over' : 'multiply', mis: s * 2e-3 });
        if (det > 0.35) {
          const cells = BEEP.eyeCells,
            n = Math.floor(cells.length * clamp(eyP)),
            ua = UNDRAW ? 1 - UNDRAW.u : 1,
            r = (72e-4 / Math.sqrt(3)) * 0.92 * s * (UNDRAW ? 1 - UNDRAW.e * 0.6 : 1),
            hrr = T.rot + rot + hr,
            U1 = (p) => (UNDRAW ? undrawPts([p])[0] : p);
          const hl2 = [cx - sd * 0.012 - lt[0] * 0.012, cy - 0.03],
            bins = [[], [], [], []];
          for (let i = 0; i < n; i++) {
            const c = cells[i],
              lx = cx + c.x * co - c.y * sn,
              ly = cy + c.x * sn + c.y * co,
              dh = Math.hypot((lx - hl2[0]) / 0.9, ly - hl2[1]),
              b = dh < 0.012 ? 3 : dh < 0.024 ? 2 : h01(i, sd + 3, 9) < 0.35 ? 1 : 0;
            bins[b].push(U1(TH2([lx, ly])));
          }
          const cols = [BEEC.eye, shade(BEEC.eye, 0.25), BEEC.eyeL, tint(BEEC.eyeL, 0.45)];
          for (let b = 0; b < 4; b++) {
            if (!bins[b].length) continue;
            g.beginPath();
            for (const c of bins[b]) hexPath(g, c[0], c[1], r, hrr);
            g.fillStyle = rgb(cols[b], 0.95 * ua);
            g.fill();
          }
          if (det > 0.55) {
            const hs3 = [];
            const R = rng(sd > 0 ? 41 : 42);
            for (let i = 0; i < 70; i++) {
              const t = R() * TAU,
                q = Math.sqrt(R()) * 0.92,
                lx = cx + Math.cos(t) * BEEP.eyeR[0] * q,
                ly = cy + Math.sin(t) * BEEP.eyeR[1] * q,
                a = t + (R() - 0.5);
              hs3.push([TH2([lx, ly]), TH2([lx + Math.cos(a) * 6e-3, ly + Math.sin(a) * 6e-3])]);
            }
            lines(g, hs3, { w: lw * 0.4, col: [150, 140, 130], a: 0.6, jit: 0.1 });
          }
        } else {
          const h = TH2([cx - sd * 0.012 - lt[0] * 0.01, cy - 0.028]);
          dot(g, h[0], h[1], Math.max(0.8, s * 8e-3), [180, 170, 170], 0.9);
        }
        const hlp = TH2([cx - sd * 0.01 - lt[0] * 0.012, cy - 0.032]);
        dot(g, hlp[0], hlp[1], Math.max(0.8, s * 55e-4), PAPERW, 0.95 * hdP);
        pen(g, close(EP), { w: lw * 1.05, col: inkC, prog: hdP });
      }
      const anP = P(0.5, 0.66);
      if (anP > 0)
        for (const sd of [-1, 1]) {
          const ab = sd > 0 ? (o.antR ?? o.ant ?? 0) : (o.antL ?? o.ant ?? 0),
            b0 = [sd * 0.03, -0.47];
          const a1 = -Math.PI / 2 + sd * (0.42 + ab * 0.5),
            e = [b0[0] + Math.cos(a1) * 0.1, b0[1] + Math.sin(a1) * 0.1];
          const a2 = a1 + sd * (0.55 + ab * 0.35),
            C = [];
          for (let k = 0; k <= 10; k++) {
            const t = k / 10,
              aa = a2 + sd * 0.18 * t * t;
            C.push([e[0] + Math.cos(aa) * 0.19 * t, e[1] + Math.sin(aa) * 0.19 * t]);
          }
          pen(g, THa([b0, e]), {
            w: lw * 2,
            col: BEEC.leg,
            prog: anP,
            taper: 0.05,
            land: 0.1,
            wob: 0.2,
          });
          pen(g, THa(C), { w: lw * 2.3, col: BEEC.leg, prog: anP, taper: 0.12, land: 0.1, wob: 0.2 });
          if (det > 0.4 && anP >= 1) {
            const tk = [];
            for (let k = 1; k < 10; k++) {
              const p = C[k],
                q = C[k + 1],
                a = Math.atan2(q[1] - p[1], q[0] - p[0]) + Math.PI / 2;
              tk.push(
                THa([
                  [p[0] - Math.cos(a) * 7e-3, p[1] - Math.sin(a) * 7e-3],
                  [p[0] + Math.cos(a) * 7e-3, p[1] + Math.sin(a) * 7e-3],
                ]),
              );
            }
            lines(g, tk, { w: lw * 0.5, col: [150, 120, 100], a: 0.7, jit: 0.1 });
          }
        }
    }
    const dust = o.dust ?? 0;
    if (dust > 0 && prog >= 1 && s > 24) {
      const D = beeDustPts(),
        n = Math.floor(D.length * clamp(dust) * (det > 0.15 ? 1 : 0.45)),
        dc = o.dustCol || o.pollenCol || POLLEN_Y,
        gr = Math.max(0.9, s * (det > 0.15 ? 55e-4 : 8e-3));
      const pos = [];
      for (let i = 0; i < n; i++) {
        const d = D[i],
          p = d[2] === 2 ? TA([d[0], d[1]]) : T.f([d[0], d[1]]);
        pos.push([p[0], p[1], gr * d[3], d[4]]);
      }
      g.beginPath();
      for (const q of pos) {
        g.moveTo(q[0] + q[2], q[1]);
        g.arc(q[0], q[1], q[2], 0, TAU);
      }
      g.fillStyle = rgb(dc, 0.97);
      g.fill();
      if (det > 0.4) {
        g.beginPath();
        for (const q of pos)
          if (q[3] < 0.45) {
            g.moveTo(q[0] + q[2], q[1]);
            g.arc(q[0], q[1], q[2], 0, TAU);
          }
        g.strokeStyle = rgb(shade(dc, 0.45), 0.8);
        g.lineWidth = Math.max(0.5, gr * 0.35);
        g.stroke();
        g.beginPath();
        for (const q of pos)
          if (q[3] > 0.7) {
            const hr = q[2] * 0.38;
            g.moveTo(q[0] - q[2] * 0.3 + hr, q[1] - q[2] * 0.3);
            g.arc(q[0] - q[2] * 0.3, q[1] - q[2] * 0.3, hr, 0, TAU);
          }
        g.fillStyle = rgb(PAPERW, 0.9);
        g.fill();
      }
    }
    return T;
  }
  function drawBeeTiny(g, o) {
    const T = BEE_T(o),
      s = o.s,
      dark = !!o.dark,
      ink = o.ink || (dark ? [240, 226, 200] : INK),
      lw = Math.max(0.8, s * 0.04) * (o.lw ?? 1);
    const amb = o.col || (dark ? [214, 150, 66] : BEEC.amber),
      flying = o.beat !== void 0 && o.beat !== null;
    const body = T.fa(ellipse(0, 0.04, 0.17, 0.42, 0, 16)),
      head = T.fa(ellipse(0, -0.42, 0.15, 0.09, 0, 12));
    spot(g, body, amb, {
      a: 0.95,
      op: dark ? 'source-over' : 'multiply',
      mis: Math.max(0.5, s * 0.02),
      step: Math.max(2, s * 0.08),
      tooth: 0,
    });
    const bs = [];
    for (const y of [0.12, 0.26, 0.38]) {
      bs.push(
        T.fa([
          [-0.15, y],
          [0.15, y],
        ]),
      );
    }
    lines(g, bs, { w: Math.max(1, s * 0.07), col: dark ? [40, 26, 18] : BEEC.dark, a: 0.9, jit: 0.2 });
    spot(g, head, dark ? [60, 44, 34] : BEEC.dark, {
      a: 0.95,
      op: dark ? 'source-over' : 'multiply',
      mis: 0,
      step: Math.max(2, s * 0.06),
      tooth: 0,
    });
    if (s > 8) {
      const w = o.wings ?? 0,
        ph = o.beat;
      for (const sd of [-1, 1]) {
        const phi = flying ? lerp(0.4, 1.6, 0.5 - 0.5 * Math.cos(TAU * ph)) : lerp(0.25, 1.3, w),
          d = [sd * Math.sin(phi), Math.cos(phi)],
          hp = [sd * 0.1, -0.24],
          tip = [hp[0] + d[0] * 0.62, hp[1] + d[1] * 0.62];
        pen(g, T.fa([hp, tip]), {
          w: Math.max(1, s * 0.16),
          col: dark ? [200, 190, 170] : [190, 196, 204],
          a: 0.85,
          taper: 0.4,
          land: 0,
          wob: 0.2,
        });
        pen(g, T.fa([hp, tip]), {
          w: Math.max(0.6, s * 0.025),
          col: ink,
          a: 0.5,
          taper: 0.2,
          land: 0,
          wob: 0.2,
        });
      }
    }
    pen(g, close(body), { w: lw, col: ink, a: 0.9, wob: 0.2, taper: 0, land: 0.1 });
    return T;
  }
  const BEEGG = (() => {
    const hw = (y) => {
      const t = y + 0.5;
      return 0.155 * Math.pow(Math.max(0, Math.sin(Math.PI * clamp(t))), 0.42) * (1.06 - 0.16 * t);
    };
    const bend = (y) => 0.045 * (1 - 4 * y * y);
    const R = [],
      L = [];
    for (let i = 0; i <= 40; i++) {
      const y = -0.5 + i / 40;
      R.push([bend(y) + hw(y), y]);
      L.push([bend(y) - hw(y), y]);
    }
    const P = R.concat(L.reverse());
    return { P, hw, bend };
  })();
  const EGG_FRAME = { x: 548, y: 556, s: 1e3, rot: -0.62 };
  const EGG_T = (o) => BEE_T(o);
  function drawBeeEgg(g, o) {
    const T = EGG_T(o),
      s = o.s,
      prog = o.prog ?? 1,
      dark = !!o.dark,
      lw = Math.max(0.8, s * 55e-4) * (o.lw ?? 1);
    const P = T.fa(BEEGG.P),
      ink = o.ink || (dark ? [255, 232, 196] : INK);
    if (o.guides) {
      pencil(
        g,
        T.fa([
          [0, -0.64],
          [0, 0.62],
        ]),
        { a: 0.5 * o.guides, prog: ramp(prog, 0, 0.3), col: o.pencil },
      );
      pencil(g, T.fa(ellipse(0, 0, 0.17, 0.52, 0, 40)), {
        a: 0.4 * o.guides,
        closed: true,
        over: 0,
        prog: ramp(prog, 0, 0.35),
        col: o.pencil,
      });
    }
    if (!dark)
      spot(g, P, o.fill || JELLY, { a: 0.95 * ramp(prog, 0.3, 0.6), op: 'source-over', mis: s * 3e-3 });
    else
      spot(g, P, o.fill || [58, 40, 30], { a: 0.7 * ramp(prog, 0.3, 0.6), op: 'source-over', mis: 0 });
    if (ramp(prog, 0.45, 0.8) > 0 && (o.chorion ?? 1) > 0) {
      const cells = memo('beeggCells', () => hexCells(0.18, 0.5, 0.034));
      const segs = [];
      for (const c of cells) {
        const x = c.x + BEEGG.bend(c.y);
        if (!inPoly(BEEGG.P, x, c.y) || Math.abs(c.x) > BEEGG.hw(c.y) * 0.9) continue;
        const hx = [];
        for (let i = 0; i <= 6; i++) {
          const a = (i / 6) * TAU + Math.PI / 6;
          hx.push(T.f([x + Math.cos(a) * 0.019, c.y + Math.sin(a) * 0.019]));
        }
        segs.push(hx);
      }
      lines(g, segs, {
        w: lw * 0.4,
        col: ink,
        a: (dark ? 0.16 : 0.2) * (o.chorion ?? 1),
        prog: ramp(prog, 0.45, 0.8),
        jit: 0.3,
      });
    }
    if (prog >= 1 && !o.noShine) {
      const sh = [];
      for (let i = 4; i <= 34; i++) {
        const y = -0.5 + i / 40;
        sh.push(T.f([BEEGG.bend(y) - BEEGG.hw(y) * 0.55, y]));
      }
      pen(g, sh, {
        w: lw * 1.6,
        col: dark ? [255, 240, 214] : PAPERW,
        a: dark ? 0.55 : 0.9,
        wob: 0.4,
        taper: 0.3,
        land: 0.1,
      });
    }
    pen(g, close(P), { w: lw * 1.2, col: ink, prog: ramp(prog, 0.1, 0.55) });
    return { poly: P, T };
  }
  function cellFloor(g, E, o = {}) {
    const T = EGG_T(E),
      dark = !!o.dark,
      col = o.col || (dark ? [214, 170, 110] : WAXD),
      a = o.a ?? 0.85;
    const V = [
      [-1.6, 0.58],
      [0, 0.5],
      [1.6, 0.58],
    ];
    pen(g, T.fa(V), {
      w: Math.max(1.4, E.s * 6e-3),
      col,
      a,
      wob: 1,
      taper: 0.05,
      land: 0.1,
      prog: o.prog,
    });
    const V2 = [
      [-1.6, 0.61],
      [0, 0.535],
      [1.6, 0.61],
    ];
    pen(g, T.fa(V2), {
      w: Math.max(1, E.s * 3e-3),
      col,
      a: a * 0.5,
      wob: 1,
      taper: 0.05,
      land: 0.1,
      prog: o.prog,
    });
    if (o.hatch !== false && (o.prog ?? 1) >= 1) {
      const below = T.fa([
        [-1.6, 0.61],
        [0, 0.535],
        [1.6, 0.61],
        [1.6, 1.2],
        [-1.6, 1.2],
      ]);
      hatch(g, below, { sp: 6, ang: -0.8, w: 1.1, col, a: a * 0.35, st: 5 });
    }
  }
  const SQ3 = Math.sqrt(3);
  function combCells(box, o = {}) {
    const D = o.D ?? 120,
      ox = o.ox ?? 540,
      oy = o.oy ?? 540,
      rot = o.rot ?? 0,
      co = Math.cos(rot),
      sn = Math.sin(rot),
      h = (D * SQ3) / 2,
      R = D / SQ3,
      pad = o.pad ?? D;
    const [x0, y0, x1, y1] = box,
      out = [];
    const corners = [
      [x0 - pad, y0 - pad],
      [x1 + pad, y0 - pad],
      [x1 + pad, y1 + pad],
      [x0 - pad, y1 + pad],
    ].map((p) => {
      const dx = p[0] - ox,
        dy = p[1] - oy;
      return [dx * co + dy * sn, -dx * sn + dy * co];
    });
    const [u0, v0, u1, v1] = bbox(corners);
    for (let j = Math.floor(v0 / h) - 1; j <= Math.ceil(v1 / h) + 1; j++)
      for (let i = Math.floor(u0 / D) - 2; i <= Math.ceil(u1 / D) + 2; i++) {
        const u = (i + (j & 1) * 0.5) * D,
          v = j * h,
          x = ox + u * co - v * sn,
          y = oy + u * sn + v * co;
        if (x < x0 - pad || x > x1 + pad || y < y0 - pad || y > y1 + pad) continue;
        out.push({ x, y, i, j, R, D, rot });
      }
    return out;
  }
  function combAt(x, y, o = {}) {
    const D = o.D ?? 120,
      ox = o.ox ?? 540,
      oy = o.oy ?? 540,
      rot = o.rot ?? 0,
      co = Math.cos(rot),
      sn = Math.sin(rot),
      h = (D * SQ3) / 2;
    const dx = x - ox,
      dy = y - oy,
      u = dx * co + dy * sn,
      v = -dx * sn + dy * co;
    let best = null,
      bd = 1e9;
    const j0 = Math.round(v / h);
    for (let j = j0 - 1; j <= j0 + 1; j++) {
      const i0 = Math.round(u / D - (j & 1) * 0.5);
      for (let i = i0 - 1; i <= i0 + 1; i++) {
        const cu = (i + (j & 1) * 0.5) * D,
          cv = j * h,
          d = Math.hypot(cu - u, cv - v);
        if (d < bd) {
          bd = d;
          best = { x: ox + cu * co - cv * sn, y: oy + cu * sn + cv * co, i, j, R: D / SQ3, D, rot };
        }
      }
    }
    return best;
  }
  function hexPts(x, y, r, rot = 0) {
    const o = [];
    for (let k = 0; k < 6; k++) {
      const a = rot + (k / 6) * TAU + Math.PI / 6;
      o.push([x + Math.cos(a) * r, y + Math.sin(a) * r]);
    }
    return o;
  }
  function combKind(c, o = {}) {
    if (o.kind) return o.kind(c);
    const lay = o.layout || 'brood',
      h = h01(c.i, c.j, o.seed ?? 3),
      bx = o.bx ?? 540,
      by = o.by ?? 620,
      rr0 = o.r0 ?? 300;
    const d = Math.hypot((c.x - bx) / (rr0 * 1.15), (c.y - by) / rr0);
    if (lay === 'honey') {
      return h < 0.12 ? 'honey' : h < 0.2 ? 'nectar' : 'honeycap';
    }
    if (lay === 'empty') return h < 0.06 ? 'pollen' : 'empty';
    if (d < 0.82) return h < 0.05 ? 'empty' : h < 0.1 ? 'larva' : 'brood';
    if (d < 1.02) return h < 0.3 ? 'larva' : h < 0.5 ? 'egg' : h < 0.62 ? 'empty' : 'brood';
    if (d < 1.32) return h < 0.7 ? 'pollen' : h < 0.85 ? 'empty' : 'nectar';
    return h < 0.25 ? 'honey' : h < 0.4 ? 'nectar' : 'honeycap';
  }
  const POLLENS = [
    POLLEN_O,
    POLLEN_Y,
    POLLEN_R,
    [196, 120, 52],
    [228, 170, 40],
    [150, 140, 60],
    [240, 186, 90],
  ];
  function combPal(dark) {
    return dark
      ? {
          rim: [176, 128, 62],
          rimL: [236, 196, 128],
          wallL: [150, 104, 52],
          wallD: [46, 30, 20],
          floor: [78, 50, 28],
          ink: [30, 18, 12],
          shadow: [20, 12, 8],
          k: 0.62,
        }
      : {
          rim: WAX,
          rimL: [255, 244, 204],
          wallL: [238, 190, 100],
          wallD: [132, 80, 30],
          floor: [170, 108, 44],
          ink: [96, 60, 30],
          shadow: [92, 50, 20],
          k: 1,
        };
  }
  const dimC = (c, P) => (P.k < 1 ? mixc(NIGHT, c, P.k + 0.18) : c);
  function drawCell(g, c, o = {}) {
    const kind = o.kind || 'empty',
      dark = !!o.dark,
      P = combPal(dark),
      Z = o.zoom ?? 1,
      zk = 1 / Math.pow(Z, 0.7),
      det = o.detail ?? clamp((c.R * Z - 24) / 90);
    const Ld = o.light || [0.6, 0.8],
      R = c.R,
      rot = c.rot || 0,
      wall = o.wall ?? 0.068,
      Ri = R - c.D * wall,
      Rf = Ri * (o.floorK ?? 0.56);
    const OUT = hexPts(c.x, c.y, R, rot),
      IN = hexPts(c.x, c.y, Ri, rot),
      seed = (c.i * 73 + c.j * 131 + (o.seed ?? 0)) | 0;
    const fd = [-Ld[0] * Ri * 0.13, -Ld[1] * Ri * 0.13],
      FL = hexPts(c.x + fd[0], c.y + fd[1], Rf, rot);
    const SO = 'source-over',
      lw = Math.max(0.7 * zk, c.R * 0.022 * zk) * (o.lw ?? 1),
      ang = Math.atan2(Ld[1], Ld[0]);
    const capped = kind === 'brood' || kind === 'honeycap',
      capP = capped ? (o.fill ?? 1) : 0;
    if (capP < 1) {
      spot(g, IN, dimC(P.floor, P), {
        a: 0.97,
        op: SO,
        mis: R * 0.015,
        wob: R * 0.01,
        step: Math.max(4, R * 0.12),
        tooth: 0.22,
      });
      for (let k = 0; k < 6; k++) {
        const a = IN[k],
          b = IN[(k + 1) % 6],
          cc = FL[(k + 1) % 6],
          d = FL[k],
          mx = (a[0] + b[0]) / 2 - c.x,
          my = (a[1] + b[1]) / 2 - c.y,
          ml = Math.hypot(mx, my) || 1;
        const lit = (mx / ml) * Ld[0] + (my / ml) * Ld[1],
          col = lit > 0 ? mixc(P.wallD, P.wallL, clamp(lit * 1.15)) : mixc(P.wallD, P.floor, 0.15);
        spot(g, [a, b, cc, d], dimC(col, P), {
          a: 0.97,
          op: SO,
          mis: R * 0.01,
          wob: R * 6e-3,
          step: Math.max(4, R * 0.1),
          tooth: 0.2,
        });
        if (lit < 0.15 && det > 0.2)
          hatch(g, [a, b, cc, d], {
            sp: Math.max(2.6, R * 0.065) * zk,
            ang: ang + 1.2,
            w: lw * 0.55,
            col: P.shadow,
            a: 0.6 * clamp(0.45 - lit),
            st: 3,
          });
      }
      if (det > 0.15) {
        const segs = [];
        for (let k = 0; k < 6; k++) segs.push([IN[k], FL[k]]);
        lines(g, segs, { w: lw * 0.5, col: P.ink, a: 0.45, jit: 0.3 });
        pen(g, close(FL), { w: lw * 0.6, col: P.ink, a: 0.5, wob: R * 0.01, taper: 0, land: 0 });
      }
      if (det > 0.25 && (kind === 'empty' || kind === 'egg' || kind === 'larva')) {
        const ctr = [c.x + fd[0] * 1.7, c.y + fd[1] * 1.7],
          ys = [];
        for (const k of [1, 3, 5]) ys.push([ctr, FL[k]]);
        lines(g, ys, { w: lw * 0.6, col: P.ink, a: 0.4, jit: 0.3 });
      }
    }
    const R2 = Ri * 0.93,
      cx = c.x + fd[0] * 0.55,
      cy = c.y + fd[1] * 0.55;
    if (kind === 'egg') {
      const a = (h01(seed, 5) - 0.5) * 1.2 + rot,
        ex = c.x + fd[0] * 1.6,
        ey = c.y + fd[1] * 1.6,
        er = R * 0.14;
      const EP = ellipse(ex, ey, er * 0.6, er, a, 16);
      spot(g, EP, JELLY, { a: 1, op: SO, mis: 0, wob: er * 0.04, step: 3, tooth: 0 });
      pen(g, close(EP), {
        w: lw * 0.7,
        col: dark ? [200, 180, 150] : [150, 130, 110],
        a: 0.85,
        wob: 0.2,
        taper: 0,
        land: 0.1,
      });
      dot(g, ex - Ld[0] * er * 0.3, ey - Ld[1] * er * 0.3, Math.max(0.8, er * 0.2), PAPERW, 1);
    } else if (kind === 'larva') {
      const jr = R2 * 0.8 * (o.fill ?? 1);
      if (jr > 1)
        spot(g, ellipse(cx, cy, jr, jr * 0.94, seed, 24), dimC(JELLY, P), {
          a: 0.95,
          op: SO,
          mis: R * 0.01,
          wob: R * 0.02,
          step: Math.max(3, R * 0.1),
          tooth: 0.15,
        });
      drawGrub(g, {
        x: cx,
        y: cy,
        r: R2 * 0.64 * (o.grow ?? 1),
        rot: h01(seed, 7) * TAU,
        dark,
        detail: det,
        light: Ld,
      });
      if (det > 0.2 && jr > 1)
        dot(g, cx - Ld[0] * jr * 0.62, cy - Ld[1] * jr * 0.62, Math.max(1, R * 0.05), PAPERW, 0.95);
    } else if (kind === 'pollen') {
      const pc = dimC(o.pollenCol || POLLENS[(seed >>> 0) % POLLENS.length], P),
        PP = hexPts(cx, cy, R2, rot);
      spot(g, PP, pc, {
        a: 1,
        op: SO,
        mis: R * 0.012,
        wob: R * 0.015,
        step: Math.max(4, R * 0.1),
        tooth: 0.2,
      });
      if (det > 0.15) {
        const st = [];
        const Rr = rng(seed);
        for (let k = 0; k < 5; k++) {
          const r = R2 * (0.22 + 0.15 * k),
            a0 = Rr() * TAU;
          st.push(
            ellipse(
              cx + (Rr() - 0.5) * R * 0.1,
              cy + (Rr() - 0.5) * R * 0.1,
              r,
              r * 0.9,
              a0,
              18,
              0,
              Math.PI * (1.2 + Rr() * 0.6),
            ),
          );
        }
        lines(g, st, { w: lw * 0.7, col: shade(pc, 0.35), a: 0.55, jit: 0.4 });
        stipple(g, PP, () => 0.55, {
          sp: Math.max(2.2, R * 0.07) * zk,
          r: Math.max(0.9, R * 0.03) * zk,
          col: shade(pc, 0.4),
          a: 0.55,
          k: seed * 7 + 1,
        });
        stipple(g, PP, () => 0.35, {
          sp: Math.max(2.6, R * 0.09) * zk,
          r: Math.max(0.9, R * 0.03) * zk,
          col: tint(pc, 0.6),
          a: 0.6,
          k: seed * 7 + 2,
        });
        hatch(g, PP, {
          sp: Math.max(2.6, R * 0.07) * zk,
          ang: ang + 1.2,
          w: lw * 0.5,
          col: shade(pc, 0.5),
          a: 0.5,
          st: 3,
          tone: (x, y) => ((c.x - x) * Ld[0] + (c.y - y) * Ld[1]) / Ri - 0.15,
        });
        pen(g, ellipse(cx, cy, R2 * 0.62, R2 * 0.56, 0, 14, ang + Math.PI - 0.7, ang + Math.PI + 0.6), {
          w: lw * 1.4,
          col: PAPERW,
          a: 0.85,
          wob: 0.3,
          taper: 0.3,
          land: 0.2,
        });
      }
    } else if (kind === 'honey' || kind === 'nectar') {
      const lv = o.fill ?? (kind === 'honey' ? 1 : 0.45),
        deep =
          kind === 'honey'
            ? mixc(HONEY, HONEYD, 0.25 + 0.3 * h01(seed, 9))
            : mixc(HONEY, [200, 170, 120], 0.45);
      const lite =
          kind === 'honey' ? mixc(HONEYL, [255, 230, 150], 0.3) : mixc(HONEYL, [248, 238, 210], 0.5),
        rr2 = R2 * lerp(0.72, 1, lv);
      spot(g, hexPts(cx, cy, rr2, rot), dimC(deep, P), {
        a: kind === 'honey' ? 0.97 : 0.75,
        op: SO,
        mis: R * 0.01,
        wob: R * 0.01,
        step: Math.max(4, R * 0.1),
        tooth: 0.15,
      });
      spot(
        g,
        ellipse(cx + Ld[0] * rr2 * 0.14, cy + Ld[1] * rr2 * 0.14, rr2 * 0.62, rr2 * 0.58, ang, 24),
        dimC(lite, P),
        {
          a: kind === 'honey' ? 0.92 : 0.6,
          op: SO,
          mis: 0,
          wob: R * 0.02,
          step: Math.max(4, R * 0.12),
          tooth: 0.12,
        },
      );
      if (det > 0.15) {
        if (kind === 'nectar') {
          const ys = [],
            ctr = [c.x + fd[0] * 1.7, c.y + fd[1] * 1.7];
          for (const k of [1, 3, 5]) ys.push([ctr, FL[k]]);
          lines(g, ys, { w: lw * 0.6, col: shade(deep, 0.35), a: 0.45, jit: 0.6 });
        }
        hatch(g, hexPts(cx, cy, rr2, rot), {
          sp: Math.max(2.6, R * 0.06) * zk,
          ang: ang + 1.2,
          w: lw * 0.55,
          col: shade(deep, 0.45),
          a: 0.55,
          st: 3,
          tone: (x, y) => ((c.x - x) * Ld[0] + (c.y - y) * Ld[1]) / rr2 - 0.05,
        });
        const cr = rr2 * 0.86;
        pen(g, ellipse(cx, cy, cr, cr * 0.94, 0, 22, ang + Math.PI - 0.95, ang + Math.PI + 0.8), {
          w: lw * (det > 0.5 ? 2.2 : 1.6),
          col: PAPERW,
          a: 0.95,
          wob: 0.3,
          taper: 0.35,
          land: 0.2,
        });
        pen(g, ellipse(cx, cy, cr * 0.9, cr * 0.84, 0, 18, ang - 0.55, ang + 0.5), {
          w: lw * 1.1,
          col: tint(lite, 0.4),
          a: 0.8,
          wob: 0.3,
          taper: 0.3,
          land: 0.2,
        });
        dot(g, cx - Ld[0] * cr * 0.56, cy - Ld[1] * cr * 0.56, Math.max(1.3, R * 0.06), PAPERW, 1);
        if (det > 0.45) {
          const R3 = rng(seed + 5);
          for (let k = 0; k < 3; k++) {
            const a = R3() * TAU,
              d = rr2 * 0.5 * Math.sqrt(R3()),
              bx = cx + Math.cos(a) * d,
              by = cy + Math.sin(a) * d,
              br = R * (0.018 + 0.022 * R3());
            pen(g, close(ellipse(bx, by, br, br, 0, 10)), {
              w: lw * 0.5,
              col: shade(deep, 0.3),
              a: 0.6,
              wob: 0.1,
              taper: 0,
              land: 0,
            });
            dot(g, bx - br * 0.3, by - br * 0.3, Math.max(0.6, br * 0.32), PAPERW, 0.9);
          }
        }
      }
    }
    if (capped && capP > 0) {
      const capC =
        kind === 'brood'
          ? dimC(mixc(CAPB, [150, 94, 44], 0.35 + h01(seed, 11) * 0.35), P)
          : dimC(CAPH, P);
      if (capP < 1) {
        const done = Ri * (1 - capP * 0.985),
          turns = 3.2,
          N = 96,
          ribs = [];
        let prev = null;
        for (let k = 0; k <= Math.round(N * capP); k++) {
          const t = k / N,
            r = Ri * (1 - t * 0.985),
            a = rot + t * turns * TAU,
            p = [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r];
          if (prev) ribs.push([prev, p]);
          prev = p;
        }
        const ring = [];
        for (let k = 0; k <= 40; k++) {
          const a = (k / 40) * TAU;
          ring.push([c.x + Math.cos(a) * Ri * 1.02, c.y + Math.sin(a) * Ri * 1.02]);
        }
        const inner = [];
        for (let k = 40; k >= 0; k--) {
          const a = (k / 40) * TAU;
          inner.push([c.x + Math.cos(a) * done, c.y + Math.sin(a) * done]);
        }
        g.save();
        g.beginPath();
        pathOf(g, IN);
        g.clip();
        spot(g, ring.concat(inner), capC, {
          a: 0.97,
          op: SO,
          mis: 0,
          wob: R * 0.01,
          raw: true,
          tooth: 0.2,
        });
        lines(g, ribs, { w: Math.max(1.2, R * 0.06), col: shade(capC, 0.3), a: 0.7, jit: 0.4 });
        pen(g, close(ellipse(c.x, c.y, done, done, 0, 30)), {
          w: lw * 1.2,
          col: shade(capC, 0.5),
          a: 0.85,
          wob: 0.3,
          taper: 0,
          land: 0,
        });
        g.restore();
      } else {
        const CP = hexPts(c.x, c.y, Ri * 1.01, rot);
        spot(g, CP, capC, {
          a: 0.98,
          op: SO,
          mis: R * 0.01,
          wob: R * 0.01,
          step: Math.max(4, R * 0.1),
          tooth: 0.2,
        });
        if (det > 0.12) {
          if (kind === 'brood') {
            stipple(
              g,
              CP,
              (x, y) => clamp(0.55 - (((x - c.x) * Ld[0] + (y - c.y) * Ld[1]) / Ri) * 0.5),
              {
                sp: Math.max(2.2, R * 0.06) * zk,
                r: Math.max(0.8, R * 0.026) * zk,
                col: tint(capC, 0.45),
                a: 0.8,
                k: seed * 5 + 4,
              },
            );
            hatch(g, CP, {
              sp: Math.max(2.5, R * 0.05) * zk,
              ang: ang + 1.1,
              w: lw * 0.55,
              col: shade(capC, 0.5),
              a: 0.7,
              st: 3,
              tone: (x, y) => ((x - c.x) * Ld[0] + (y - c.y) * Ld[1]) / Ri + 0.1,
            });
            stipple(g, CP, () => 0.38, {
              sp: Math.max(2.4, R * 0.075) * zk,
              r: Math.max(0.8, R * 0.025) * zk,
              col: shade(capC, 0.45),
              a: 0.5,
              k: seed * 5 + 3,
            });
            pen(
              g,
              ellipse(
                c.x,
                c.y,
                Ri * 0.62,
                Ri * 0.58,
                0,
                16,
                ang + Math.PI - 0.75,
                ang + Math.PI + 0.55,
              ),
              { w: lw * 1.5, col: tint(capC, 0.7), a: 0.9, wob: 0.3, taper: 0.35, land: 0.2 },
            );
            dot(
              g,
              c.x - Ld[0] * Ri * 0.45,
              c.y - Ld[1] * Ri * 0.45,
              Math.max(1, R * 0.04),
              PAPERW,
              0.9,
            );
          } else {
            const R4 = rng(seed + 9),
              wr = [];
            for (let k = 0; k < 6; k++) {
              const a = R4() * TAU,
                r = Ri * (0.15 + 0.6 * R4()),
                L = Ri * (0.2 + 0.3 * R4());
              wr.push(
                spline(
                  [
                    [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r],
                    [c.x + Math.cos(a + 0.3) * r + L * 0.3, c.y + Math.sin(a + 0.3) * r],
                    [c.x + Math.cos(a + 0.6) * r, c.y + Math.sin(a + 0.6) * r + L * 0.2],
                  ],
                  false,
                  4,
                ),
              );
            }
            lines(g, wr, {
              w: lw * 0.5,
              col: dark ? shade(capC, 0.4) : [206, 190, 156],
              a: 0.65,
              jit: 0.3,
            });
            hatch(g, CP, {
              sp: Math.max(2.4, R * 0.055) * zk,
              ang: ang + 1.1,
              w: lw * 0.5,
              col: dark ? shade(capC, 0.5) : [190, 160, 110],
              a: 0.5,
              st: 3,
              tone: (x, y) => ((c.x - x) * Ld[0] + (c.y - y) * Ld[1]) / Ri - 0.45,
            });
          }
        }
      }
    }
    if (o.rim !== false) {
      pen(g, close(IN), {
        w: lw,
        col: P.ink,
        a: dark ? 0.85 : 0.7,
        wob: R * 8e-3,
        taper: 0,
        land: 0.1,
      });
      if (det > 0.2) {
        const hs = [];
        for (let k = 0; k < 6; k++) {
          const a = OUT[k],
            b = OUT[(k + 1) % 6],
            mx = (a[0] + b[0]) / 2 - c.x,
            my = (a[1] + b[1]) / 2 - c.y,
            ml = Math.hypot(mx, my) || 1;
          if ((mx / ml) * Ld[0] + (my / ml) * Ld[1] < -0.3) {
            const ia = IN[k],
              ib = IN[(k + 1) % 6];
            hs.push([
              [lerp(ia[0], a[0], 0.42), lerp(ia[1], a[1], 0.42)],
              [lerp(ib[0], b[0], 0.42), lerp(ib[1], b[1], 0.42)],
            ]);
          }
        }
        lines(g, hs, { w: lw * 1.4, col: dark ? P.rimL : PAPERW, a: dark ? 0.7 : 0.8, jit: 0.3 });
      }
    }
    return { OUT, IN, FL };
  }
  function drawComb(g, o = {}) {
    const box = o.box || [0, 0, W, H],
      cells = combCells(box, o),
      dark = !!o.dark,
      P = combPal(dark),
      D = o.D ?? 120;
    const B = [
      [box[0] - 40, box[1] - 40],
      [box[2] + 40, box[1] - 40],
      [box[2] + 40, box[3] + 40],
      [box[0] - 40, box[3] + 40],
    ];
    spot(g, B, P.rim, { a: 0.97, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.3 });
    const out = [];
    for (const c of cells) {
      if (o.skip && o.skip(c)) continue;
      const kind = combKind(c, o);
      out.push({
        c,
        kind,
        ...drawCell(g, c, {
          ...o,
          kind,
          fill: o.fill ? o.fill(c, kind) : void 0,
          grow: o.grow ? o.grow(c) : void 0,
        }),
      });
    }
    return out;
  }
  function drawGrub(g, o) {
    const r = o.r,
      rot = o.rot || 0,
      curl = o.curl ?? 0.82,
      dark = !!o.dark,
      det = o.detail ?? 1,
      Ld = o.light || [0.6, 0.8],
      lw = Math.max(0.7, r * 0.035);
    const span = TAU * curl,
      a0 = rot - span / 2,
      N = 28,
      C = [];
    for (let i = 0; i <= N; i++) {
      const a = a0 + (span * i) / N;
      C.push([o.x + Math.cos(a) * r * 0.62, o.y + Math.sin(a) * r * 0.62]);
    }
    const wd = (i) => {
      const t = i / N;
      return (
        r * (0.2 + 0.22 * Math.sin(Math.PI * Math.pow(t, 0.8))) * (1 - 0.25 * smooth((t - 0.85) / 0.15))
      );
    };
    const L = [],
      Rr = [];
    for (let i = 0; i <= N; i++) {
      const [nx, ny] = normalAt(C, i),
        w = wd(i);
      L.push([C[i][0] + nx * w, C[i][1] + ny * w]);
      Rr.push([C[i][0] - nx * w, C[i][1] - ny * w]);
    }
    const body = L.concat(Rr.slice().reverse());
    spot(g, body, dark ? [236, 224, 200] : [252, 249, 240], {
      a: 0.97,
      op: 'source-over',
      mis: r * 0.02,
      wob: r * 0.012,
      step: Math.max(3, r * 0.08),
      tooth: 0.15,
    });
    if (det > 0.15) {
      const segs = [];
      for (let k = 1; k < 13; k++) {
        const i = Math.round((k / 13) * N),
          [nx, ny] = normalAt(C, i),
          w = wd(i),
          seg = [];
        for (let j = 0; j <= 6; j++) {
          const q = (j / 6) * 2 - 1;
          seg.push([C[i][0] + nx * w * q * 0.96, C[i][1] + ny * w * q * 0.96]);
        }
        segs.push(seg);
      }
      lines(g, segs, {
        w: lw * 0.7,
        col: dark ? [150, 130, 110] : [176, 160, 136],
        a: 0.75,
        jit: 0.25,
      });
      const sh = [];
      for (let i = 0; i <= N; i++) {
        const [nx, ny] = normalAt(C, i),
          s = nx * Ld[0] + ny * Ld[1] > 0 ? 1 : -1,
          w = wd(i);
        sh.push([C[i][0] + nx * w * s * 0.55, C[i][1] + ny * w * s * 0.55]);
      }
      pen(g, sh, {
        w: lw * 2.4,
        col: dark ? [120, 100, 80] : [206, 192, 170],
        a: 0.55,
        wob: 0.3,
        taper: 0.2,
        land: 0,
      });
      if (det > 0.4) {
        for (let k = 2; k < 12; k++) {
          const i = Math.round((k / 13) * N),
            [nx, ny] = normalAt(C, i),
            w = wd(i),
            p = [C[i][0] - nx * w * 0.62, C[i][1] - ny * w * 0.62];
          dot(g, p[0], p[1], Math.max(0.6, r * 0.018), [150, 120, 90], 0.8);
        }
      }
      const gl = [];
      for (let i = 3; i < N - 3; i++) {
        const [nx, ny] = normalAt(C, i),
          s = nx * Ld[0] + ny * Ld[1] > 0 ? -1 : 1,
          w = wd(i);
        gl.push([C[i][0] + nx * w * s * 0.5, C[i][1] + ny * w * s * 0.5]);
      }
      pen(g, gl, { w: lw * 1.5, col: PAPERW, a: 0.9, wob: 0.3, taper: 0.3, land: 0.1 });
    }
    pen(g, close(body), {
      w: lw * 1.1,
      col: dark ? [220, 196, 160] : [120, 100, 84],
      a: 0.9,
      wob: r * 0.01,
      taper: 0,
      land: 0.1,
    });
    const h = C[N],
      hn = normalAt(C, N);
    dot(g, h[0], h[1], Math.max(0.8, r * 0.035), [170, 130, 90], 0.85);
    return { body, C };
  }
  function hexWipe(g, t, o = {}) {
    if (t <= 0) return;
    const D = o.D ?? 96,
      x0 = o.x ?? 540,
      y0 = o.y ?? 540,
      col = o.col || NIGHT,
      jit = o.jit ?? 1.2,
      seed = o.seed ?? 7;
    const cells = memo(
      'hexWipe' + D + ',' + x0 + ',' + y0 + ',' + (o.dir ? o.dir.join(',') : '') + ',' + seed,
      () => {
        const cs = combCells([0, 0, W, H], { D, ox: x0, oy: y0, pad: D }),
          dir = o.dir;
        for (const c of cs) {
          const d = dir ? (c.x - x0) * dir[0] + (c.y - y0) * dir[1] : Math.hypot(c.x - x0, c.y - y0);
          c.k = d / D + (h01(c.i, c.j, seed) - 0.5) * 2 * jit;
        }
        const k0 = Math.min(...cs.map((c) => c.k)),
          k1 = Math.max(...cs.map((c) => c.k));
        for (const c of cs) c.k = (c.k - k0) / (k1 - k0 || 1);
        return cs;
      },
    );
    const full = [],
      edge = [];
    for (const c of cells) {
      const q = clamp((t * 1.08 - c.k) / 0.08);
      if (q <= 0) continue;
      (q >= 1 ? full : edge).push([c, q]);
    }
    g.beginPath();
    for (const [c] of full) {
      const P = hexPts(c.x, c.y, c.R * 1.02, c.rot);
      pathOf(g, P);
    }
    g.fillStyle = rgb(col, 1);
    g.fill();
    for (const [c, q] of edge)
      spot(g, hexPts(c.x, c.y, c.R * (0.4 + 0.62 * q), c.rot), col, {
        a: 1,
        op: 'source-over',
        mis: c.R * 0.04,
        wob: c.R * 0.03,
        step: Math.max(4, c.R * 0.2),
        tooth: 0.35,
      });
    if (o.rim !== false) {
      const rc = o.rim || mixc(col, [255, 226, 170], 0.35),
        segs = [];
      for (const [c, q] of edge) {
        const P = hexPts(c.x, c.y, c.R, c.rot);
        segs.push(close(P));
      }
      for (const [c] of full)
        if (h01(c.i, c.j, seed + 1) < 0.35) {
          const P = hexPts(c.x, c.y, c.R * 0.97, c.rot);
          segs.push(close(P));
        }
      lines(g, segs, { w: Math.max(1, D * 0.014), col: rc, a: 0.7, jit: 0.5 });
    }
  }
  const FLORA = {
    susan: {
      n: 13,
      c0: 0.28,
      w: 0.16,
      h: { pet: [248, 192, 40], petD: [214, 138, 24], ctr: [78, 42, 20], ctrL: [140, 84, 40] },
      u: { pet: [198, 160, 255], petD: [64, 26, 120], ctr: [24, 12, 34], ctrL: [60, 40, 90] },
      bull: 0.62,
    },
    cosmos: {
      n: 8,
      c0: 0.2,
      w: 0.4,
      h: { pet: [236, 112, 172], petD: [196, 64, 128], ctr: [248, 200, 60], ctrL: [220, 150, 30] },
      u: { pet: [190, 150, 250], petD: [90, 50, 170], ctr: [30, 16, 44], ctrL: [80, 50, 120] },
      bull: 0.4,
    },
    viola: {
      n: 5,
      c0: 0.12,
      w: 0.6,
      h: { pet: [124, 72, 184], petD: [70, 30, 120], ctr: [250, 210, 64], ctrL: [230, 160, 30] },
      u: { pet: [214, 196, 255], petD: [40, 16, 80], ctr: [50, 24, 90], ctrL: [90, 60, 140] },
      bull: 0,
    },
    clover: {
      n: 0,
      h: { pet: [248, 232, 240], petD: [222, 140, 176], ctr: [200, 120, 150], ctrL: [240, 200, 220] },
      u: { pet: [204, 186, 252], petD: [110, 72, 190], ctr: [70, 40, 130], ctrL: [160, 140, 230] },
    },
    lavender: {
      n: 0,
      h: { pet: [150, 108, 212], petD: [96, 60, 160], ctr: [110, 130, 90], ctrL: [160, 170, 130] },
      u: { pet: [120, 96, 240], petD: [54, 30, 150], ctr: [60, 80, 90], ctrL: [100, 110, 120] },
    },
    borage: {
      n: 5,
      c0: 0.16,
      w: 0.42,
      h: { pet: [96, 126, 226], petD: [54, 72, 170], ctr: [36, 28, 40], ctrL: [240, 240, 250] },
      u: { pet: [156, 146, 255], petD: [80, 60, 200], ctr: [20, 12, 30], ctrL: [200, 190, 255] },
      bull: 0,
    },
    poppy: {
      n: 4,
      c0: 0.06,
      w: 1.05,
      h: { pet: [228, 60, 44], petD: [168, 30, 26], ctr: [34, 40, 30], ctrL: [90, 100, 70] },
      u: { pet: [170, 118, 240], petD: [90, 50, 160], ctr: [16, 12, 20], ctrL: [50, 40, 60] },
      bull: 0,
    },
    aster: {
      n: 22,
      c0: 0.26,
      w: 0.09,
      h: { pet: [188, 164, 226], petD: [140, 110, 190], ctr: [246, 196, 60], ctrL: [220, 150, 30] },
      u: { pet: [204, 184, 255], petD: [100, 70, 190], ctr: [30, 16, 44], ctrL: [80, 50, 120] },
      bull: 0.5,
    },
  };
  const flC = (F, key, uv) => mixc(F.h[key], F.u[key], clamp(uv));
  function petalPts(c0, w, len, notch = 0.06, k = 12) {
    const L = [],
      R = [];
    for (let i = 0; i <= k; i++) {
      const t = i / k,
        x = c0 + (len - c0) * t,
        ww =
          w *
          0.5 *
          Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.06)), 0.7) *
          (1 - 0.35 * t * t);
      L.push([x, ww]);
      R.push([x, -ww]);
    }
    const tip = [
      [len + 0.01, notch * w],
      [len - notch * 0.6, 0],
      [len + 0.01, -notch * w],
    ];
    return L.concat(tip, R.reverse());
  }
  function drawFlower(g, o) {
    const k = o.kind || 'susan',
      F = FLORA[k],
      r = o.r,
      uv = o.uv ?? 0,
      open = o.open ?? 1,
      wilt = o.wilt ?? 0,
      rot = o.rot || 0,
      det = o.detail ?? clamp((r - 10) / 90),
      seed = o.seed ?? 0;
    const dark = !!o.dark,
      SO = 'source-over',
      lw = Math.max(0.6, r * 0.02) * (o.lw ?? 1),
      ink = o.ink || (dark ? [236, 220, 196] : [40, 30, 30]);
    const X = (p, s = 1, a = 0) => {
      const c = Math.cos(rot + a),
        sn = Math.sin(rot + a);
      return [o.x + (p[0] * c - p[1] * sn) * r * s, o.y + (p[0] * sn + p[1] * c) * r * s];
    };
    const Rr = rng(seed * 977 + 13),
      brown = [150, 110, 60];
    const wiltC = (c) => (wilt > 0 ? mixc(c, brown, wilt * 0.65) : c);
    if (k === 'apple') {
      drawAppleBlossom(g, o);
      return;
    }
    if (k === 'clover' || k === 'lavender') {
      const n2 = k === 'clover' ? 70 : 34,
        pts = [];
      for (let i = 0; i < n2; i++) {
        const t = (i + 0.5) / n2,
          rad = Math.sqrt(t) * 0.92 * open,
          a = i * 2.39996 + seed;
        pts.push([Math.cos(a) * rad, Math.sin(a) * rad * (k === 'lavender' ? 0.62 : 1), a, rad]);
      }
      spot(
        g,
        ellipse(o.x, o.y, r * 0.95 * open, r * (k === 'lavender' ? 0.62 : 0.95) * open, rot, 24),
        wiltC(flC(F, 'petD', uv)),
        { a: 0.95, op: SO, mis: r * 0.03, wob: r * 0.03, step: Math.max(3, r * 0.12), tooth: 0.25 },
      );
      if (det > 0.02) {
        const tubes = [],
          light = [];
        for (const [x, y, a, rad] of pts) {
          const L = (k === 'clover' ? 0.2 : 0.12) * (0.7 + 0.3 * rad),
            p0 = X([x, y]),
            p1 = X([x + Math.cos(a) * L, y + Math.sin(a) * L * (k === 'lavender' ? 0.62 : 1)]);
          if (k === 'clover') {
            tubes.push([p0, p1]);
          } else {
            tubes.push([p0, [p0[0] + 0.5, p0[1] + 0.5]]);
            light.push([p0, p1]);
          }
        }
        if (k === 'clover') {
          if (det > 0.25)
            hatch(g, ellipse(o.x, o.y, r * 0.95 * open, r * 0.95 * open, rot, 24), {
              sp: Math.max(2.5, r * 0.06),
              ang: 0.9,
              w: Math.max(0.6, r * 0.02),
              col: wiltC(shade(flC(F, 'petD', uv), 0.25)),
              a: 0.6,
              st: 3,
              tone: (x, y) => ((x - o.x) * 0.6 + (y - o.y) * 0.8) / r + 0.1,
            });
          lines(g, tubes, {
            w: Math.max(1.4, r * 0.085),
            col: wiltC(flC(F, 'pet', uv)),
            a: 0.95,
            jit: 0.3,
          });
          lines(
            g,
            tubes
              .filter((_, i) => i % 2 === 0)
              .map((t) => [t[0], [lerp(t[0][0], t[1][0], 0.45), lerp(t[0][1], t[1][1], 0.45)]]),
            { w: Math.max(0.9, r * 0.05), col: wiltC(flC(F, 'petD', uv)), a: 0.75, jit: 0.2 },
          );
        } else {
          g.beginPath();
          for (const [x, y] of pts) {
            const p = X([x, y]);
            const rr2 = Math.max(1, r * 0.07);
            g.moveTo(p[0] + rr2, p[1]);
            g.arc(p[0], p[1], rr2, 0, TAU);
          }
          g.fillStyle = rgb(wiltC(flC(F, 'pet', uv)), 0.95);
          g.fill();
          lines(g, light, {
            w: Math.max(0.6, r * 0.02),
            col: wiltC(flC(F, 'petD', uv)),
            a: 0.6,
            jit: 0.2,
          });
        }
        if (det > 0.4) dot(g, o.x - r * 0.3, o.y - r * 0.3, Math.max(0.8, r * 0.05), PAPERW, 0.9);
      }
      pen(
        g,
        close(ellipse(o.x, o.y, r * 0.97 * open, r * (k === 'lavender' ? 0.64 : 0.97) * open, rot, 26)),
        { w: lw, col: ink, a: 0.55, wob: r * 0.02, taper: 0, land: 0.1 },
      );
      return;
    }
    const n = F.n,
      len = open * (1 - 0.32 * wilt);
    const petals = [];
    for (let i = 0; i < n; i++) {
      if (wilt > 0 && h01(i, seed, 3) < wilt * 0.35) continue;
      const a =
        (i / n) * TAU +
        (h01(i, seed, 4) - 0.5) * 0.12 +
        (k === 'viola' ? [0, 1.3, 2.5, 3.8, 5][i] - (i / n) * TAU : 0);
      const ln = len * (1 - 0.1 * h01(i, seed, 5)) * (k === 'viola' && i === 2 ? 1.15 : 1),
        w = F.w * (k === 'viola' && i === 2 ? 1.2 : 1);
      petals.push({ a, P: petalPts(F.c0, w, ln, k === 'poppy' ? 0 : 0.07, 12).map((p) => X(p, 1, a)) });
    }
    if (det < 0.3 && !o.full) {
      g.beginPath();
      for (const p of petals) pathOf(g, p.P);
      g.fillStyle = rgb(wiltC(flC(F, 'pet', uv)), 0.96);
      g.fill();
      if (F.bull && uv > 0) {
        g.beginPath();
        for (const p of petals)
          pathOf(
            g,
            petalPts(F.c0, F.w * 1.02, F.c0 + (len - F.c0) * F.bull, 0, 6).map((q) => X(q, 1, p.a)),
          );
        g.fillStyle = rgb(wiltC(F.u.petD), 0.96 * clamp(uv * 1.4 - 0.2));
        g.fill();
      }
      lines(
        g,
        petals.map((p) => close(p.P)),
        { w: Math.max(0.5, lw * 0.8), col: ink, a: 0.6, jit: 0.2 },
      );
      const cr0 = F.c0 * (k === 'poppy' ? 2.6 : k === 'borage' ? 1.6 : 1.05) * r;
      dot(g, o.x, o.y, cr0, wiltC(flC(F, 'ctr', uv)), 0.97);
      return;
    }
    for (const p of petals) {
      const base = wiltC(flC(F, 'pet', uv));
      spot(g, p.P, base, {
        a: 0.96,
        op: SO,
        mis: r * 0.015,
        wob: r * 0.012,
        step: Math.max(3, r * 0.08),
        tooth: 0.22,
      });
      if (F.bull && uv > 0) {
        const inner = petalPts(F.c0, F.w * 1.02, F.c0 + (len - F.c0) * F.bull, 0, 8).map((q) =>
          X(q, 1, p.a),
        );
        spot(g, inner, wiltC(F.u.petD), {
          a: 0.96 * clamp(uv * 1.4 - 0.2),
          op: SO,
          mis: r * 0.01,
          wob: r * 0.01,
          step: Math.max(3, r * 0.08),
          tooth: 0.15,
        });
      }
    }
    if (det > 0.18)
      for (const p of petals) {
        const a = p.a,
          vs = [];
        for (const v of [-0.25, 0, 0.25]) {
          const pts = [];
          for (let i = 0; i <= 5; i++) {
            const t = i / 5,
              x = F.c0 + (len - F.c0) * t * 0.85;
            pts.push(X([x, v * F.w * 0.5 * (1 - t * 0.4)], 1, a));
          }
          vs.push(pts);
        }
        lines(g, vs, { w: Math.max(0.5, lw * 0.6), col: wiltC(flC(F, 'petD', uv)), a: 0.5, jit: 0.25 });
        pen(g, close(p.P), { w: lw, col: ink, a: 0.7, wob: r * 8e-3, taper: 0, land: 0.1 });
      }
    if (k === 'viola') {
      const gl = [];
      for (const p of petals) {
        for (const v of [-0.18, -0.06, 0.06, 0.18]) {
          const L = 0.35 + 0.15 * Math.abs(Math.sin(v * 20 + p.a));
          gl.push([X([F.c0, v * 0.3], 1, p.a), X([F.c0 + L * len, v * 0.7], 1, p.a)]);
        }
      }
      lines(g, gl, {
        w: Math.max(0.7, r * (0.012 + 0.03 * uv)),
        col: mixc([70, 30, 110], [20, 6, 40], uv),
        a: 0.4 + 0.55 * uv,
        jit: 0.3,
      });
    }
    const cr = F.c0 * (k === 'poppy' ? 2.6 : k === 'borage' ? 1.6 : 1.05) * r;
    spot(g, ellipse(o.x, o.y, cr, cr, 0, 20), wiltC(flC(F, 'ctr', uv)), {
      a: 0.97,
      op: SO,
      mis: r * 0.01,
      wob: r * 0.01,
      step: Math.max(3, r * 0.06),
      tooth: 0.15,
    });
    if (det > 0.2) {
      if (k === 'susan' || k === 'cosmos' || k === 'aster') {
        const m = Math.round(cr * cr * 0.05) + 10;
        g.beginPath();
        for (let i = 0; i < m; i++) {
          const t = (i + 0.5) / m,
            rr2 = Math.sqrt(t) * cr * 0.9,
            a = i * 2.39996,
            px = o.x + Math.cos(a) * rr2,
            py = o.y + Math.sin(a) * rr2,
            s = Math.max(0.7, cr * 0.06);
          g.rect(px - s / 2, py - s / 2, s, s);
        }
        g.fillStyle = rgb(wiltC(flC(F, 'ctrL', uv)), 0.85);
        g.fill();
      }
      if (k === 'poppy') {
        const st = [];
        for (let i = 0; i < 22; i++) {
          const a = (i / 22) * TAU,
            r0 = cr * 0.55,
            r1 = cr * 0.95;
          st.push([
            [o.x + Math.cos(a) * r0, o.y + Math.sin(a) * r0],
            [o.x + Math.cos(a) * r1, o.y + Math.sin(a) * r1],
          ]);
        }
        lines(g, st, { w: Math.max(0.8, r * 0.02), col: flC(F, 'ctrL', uv), a: 0.9, jit: 0.3 });
        const rays = [];
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU + 0.2;
          rays.push([
            [o.x, o.y],
            [o.x + Math.cos(a) * cr * 0.5, o.y + Math.sin(a) * cr * 0.5],
          ]);
        }
        lines(g, rays, { w: Math.max(0.8, r * 0.02), col: [200, 200, 150], a: 0.7, jit: 0.2 });
      }
      if (k === 'borage') {
        pen(g, close(ellipse(o.x, o.y, cr * 1.35, cr * 1.35, 0, 16)), {
          w: Math.max(1, r * 0.05),
          col: flC(F, 'ctrL', uv),
          a: 0.9,
          taper: 0,
          land: 0,
        });
        const cone = [];
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU + rot;
          cone.push([
            [o.x, o.y],
            [o.x + Math.cos(a) * cr, o.y + Math.sin(a) * cr],
          ]);
        }
        lines(g, cone, { w: Math.max(0.8, r * 0.03), col: [90, 80, 90], a: 0.9, jit: 0.2 });
      }
      pen(g, close(ellipse(o.x, o.y, cr, cr, 0, 18)), {
        w: lw,
        col: ink,
        a: 0.6,
        wob: 0.3,
        taper: 0,
        land: 0.1,
      });
      dot(g, o.x - cr * 0.35, o.y - cr * 0.4, Math.max(0.8, cr * 0.12), PAPERW, 0.8);
    }
  }
  function drawAppleBlossom(g, o) {
    const r = o.r,
      uv = o.uv ?? 0,
      open = o.open ?? 1,
      rot = o.rot || 0,
      det = o.detail ?? clamp((r - 10) / 90),
      seed = o.seed ?? 0,
      SO = 'source-over',
      lw = Math.max(0.6, r * 0.018) * (o.lw ?? 1);
    const ink = o.ink || (o.dark ? [236, 220, 196] : [92, 62, 62]),
      keep = o.petals ?? 5,
      R = rng(seed * 331 + 5);
    const X = (p, a = 0) => {
      const c = Math.cos(rot + a),
        sn = Math.sin(rot + a);
      return [o.x + (p[0] * c - p[1] * sn) * r, o.y + (p[0] * sn + p[1] * c) * r];
    };
    const white = mixc([253, 248, 246], [222, 206, 255], uv),
      blush = mixc([238, 150, 178], [150, 104, 220], uv),
      deep = mixc([206, 92, 128], [96, 58, 170], uv);
    if (open < 0.5) {
      const br = r * (0.3 + 0.25 * open);
      spot(g, ellipse(o.x, o.y, br, br * 0.92, rot, 20), mixc(deep, blush, open * 2), {
        a: 0.97,
        op: SO,
        mis: r * 0.01,
        wob: r * 0.01,
        tooth: 0.2,
      });
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + rot;
        pen(
          g,
          [
            [o.x, o.y],
            [o.x + Math.cos(a) * br * 0.95, o.y + Math.sin(a) * br * 0.95],
          ],
          { w: lw * 0.8, col: shade(deep, 0.3), a: 0.6, wob: 0.2 },
        );
      }
      pen(g, close(ellipse(o.x, o.y, br, br * 0.92, rot, 20)), {
        w: lw,
        col: ink,
        a: 0.8,
        wob: 0.2,
        taper: 0,
        land: 0.1,
      });
      return;
    }
    const len = 0.5 + 0.5 * clamp((open - 0.5) * 2),
      petal = (a) => {
        const P = [];
        for (let i = 0; i <= 24; i++) {
          const ph = (i / 24) * TAU,
            cx = (0.08 + len) / 2,
            rx = (len - 0.08) / 2,
            ry = 0.36 * (0.62 + 0.38 * Math.cos(ph));
          P.push(X([cx + rx * Math.cos(ph), ry * Math.sin(ph)], a));
        }
        return P;
      };
    const order = [0, 2, 4, 1, 3];
    for (const i of order) {
      if (i >= keep) continue;
      const a = (i / 5) * TAU + (h01(i, seed, 3) - 0.5) * 0.16,
        P = petal(a);
      spot(g, P, white, {
        a: 0.98,
        op: SO,
        mis: r * 8e-3,
        wob: r * 8e-3,
        step: Math.max(3, r * 0.06),
        tooth: 0.12,
      });
      if (det > 0.15) {
        const inner = [];
        for (let q = 0; q <= 14; q++) {
          const t = q / 14,
            ph = Math.PI * (0.62 + 0.76 * t),
            cx = (0.08 + len) / 2,
            rx = (len - 0.08) / 2,
            ry = 0.36 * (0.62 + 0.38 * Math.cos(ph));
          inner.push(X([cx + rx * Math.cos(ph) * 0.98, ry * Math.sin(ph) * 0.98], a));
        }
        inner.push(X([0.1, 0], a));
        spot(g, inner, blush, {
          a: 0.85,
          op: SO,
          mis: 0,
          wob: r * 0.01,
          step: Math.max(3, r * 0.06),
          tooth: 0.4,
        });
        const vs = [];
        for (const v of [-0.22, -0.08, 0.06, 0.2]) {
          const pts = [];
          for (let q = 0; q <= 6; q++) {
            const t = q / 6;
            pts.push(X([0.1 + (len - 0.14) * t, v * (0.2 + 0.8 * t) * 0.9], a));
          }
          vs.push(pts);
        }
        lines(g, vs, {
          w: Math.max(0.5, lw * 0.55),
          col: mixc(blush, [180, 150, 150], 0.4),
          a: 0.45,
          jit: 0.2,
        });
      }
      pen(g, close(P), { w: lw, col: ink, a: 0.75, wob: r * 6e-3, taper: 0, land: 0.1 });
    }
    const cr = r * 0.17;
    spot(
      g,
      ellipse(o.x, o.y, cr * 1.15, cr * 1.1, rot, 16),
      mixc([196, 206, 112], [120, 110, 180], uv),
      { a: 0.97, op: SO, mis: 0, wob: r * 8e-3, tooth: 0.2 },
    );
    if (det > 0.12) {
      const st = [],
        an = [];
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU + R() * 0.2 + rot,
          l = r * (0.26 + 0.08 * R());
        st.push([
          [o.x + Math.cos(a) * cr * 0.6, o.y + Math.sin(a) * cr * 0.6],
          [o.x + Math.cos(a) * l, o.y + Math.sin(a) * l],
        ]);
        an.push([o.x + Math.cos(a) * l, o.y + Math.sin(a) * l]);
      }
      lines(g, st, {
        w: Math.max(0.6, r * 0.012),
        col: mixc([246, 240, 226], [200, 190, 240], uv),
        a: 0.95,
        jit: 0.2,
      });
      g.beginPath();
      for (const p of an) {
        const ar = Math.max(1, r * 0.028);
        g.moveTo(p[0] + ar, p[1]);
        g.ellipse(p[0], p[1], ar, ar * 0.7, 0, 0, TAU);
      }
      g.fillStyle = rgb(mixc([246, 196, 60], [150, 110, 220], uv), 1);
      g.fill();
      if (det > 0.4) {
        g.beginPath();
        for (const p of an) {
          const ar = Math.max(0.6, r * 0.01);
          g.moveTo(p[0] + ar, p[1]);
          g.arc(p[0] - r * 8e-3, p[1] - r * 8e-3, ar, 0, TAU);
        }
        g.fillStyle = rgb(PAPERW, 0.85);
        g.fill();
      }
      const sty = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + rot + 0.3,
          l = r * 0.12;
        sty.push([
          [o.x, o.y],
          [o.x + Math.cos(a) * l, o.y + Math.sin(a) * l],
        ]);
      }
      lines(g, sty, {
        w: Math.max(0.8, r * 0.022),
        col: mixc([170, 196, 110], [120, 100, 190], uv),
        a: 0.95,
        jit: 0.15,
      });
      const pol = o.pollinated ?? 0;
      for (const s2 of sty) {
        const e = s2[1];
        dot(
          g,
          e[0],
          e[1],
          Math.max(1, r * 0.02),
          pol > 0 ? mixc([200, 214, 130], POLLEN_Y, pol) : [200, 214, 130],
          1,
        );
      }
    }
  }
  function drawSun(g, x, y, r, o = {}) {
    const uv = o.uv ?? 0,
      col = o.col || mixc([248, 186, 52], [232, 220, 255], uv),
      a = o.a ?? 1,
      n = o.rays ?? 16;
    const R = rng(Math.round(x * 3 + y * 7) + BOIL * 13),
      rays = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * TAU + (R() - 0.5) * 0.08,
        r0 = r * 1.3,
        r1 = r * (i % 2 ? 1.75 : 2.35) * (0.9 + 0.2 * R());
      rays.push([
        [x + Math.cos(t) * r0, y + Math.sin(t) * r0],
        [x + Math.cos(t) * r1, y + Math.sin(t) * r1],
      ]);
    }
    lines(g, rays, {
      w: Math.max(1.2, r * 0.06),
      col: mixc(col, [200, 110, 20], 0.25),
      a: 0.9 * a,
      jit: 0.5,
    });
    spot(g, ellipse(x, y, r, r, 0, 30), col, {
      a: 0.97 * a,
      op: 'source-over',
      mis: r * 0.02,
      wob: r * 0.015,
      tooth: 0.25,
    });
    pen(g, close(ellipse(x, y, r, r, 0, 30)), {
      w: Math.max(1.4, r * 0.05),
      col: o.ink || [80, 46, 20],
      a: 0.9 * a,
      wob: r * 0.01,
      taper: 0,
      land: 0.1,
    });
    pen(g, close(ellipse(x, y, r * 1.14, r * 1.14, 0, 30)), {
      w: Math.max(0.8, r * 0.02),
      col: o.ink || [80, 46, 20],
      a: 0.5 * a,
      wob: r * 0.01,
      taper: 0,
      land: 0,
    });
    dot(g, x - r * 0.32, y - r * 0.34, Math.max(1.5, r * 0.13), PAPERW, a);
  }
  function polRings(g, x, y, r, o = {}) {
    const col = o.col || BLU,
      a = o.a ?? 0.6,
      n = o.n ?? 6,
      segs = [];
    for (let k = 1; k <= n; k++) {
      const rr2 = (r * k) / n,
        deg = Math.sin(Math.min(Math.PI / 2, ((k / n) * Math.PI) / 2)),
        m = Math.round(10 + rr2 * 0.08);
      for (let i = 0; i < m; i++) {
        const t = (i / m) * TAU + k * 0.3,
          px = x + Math.cos(t) * rr2,
          py = y + Math.sin(t) * rr2,
          L = (4 + 10 * deg) * (o.k ?? 1),
          tx = -Math.sin(t),
          ty = Math.cos(t);
        segs.push([
          [px - tx * L, py - ty * L],
          [px + tx * L, py + ty * L],
        ]);
      }
    }
    lines(g, segs, { w: o.w ?? 1.3, col, a, jit: 0.4 });
  }
  const MEADOW = (() => {
    const hive = { x: 1100, y: 2100, r: 300 };
    const apple = { x: 2350, y: 1050, r: 290, kind: 'apple', seed: 9 };
    const patches = [
      { x: 1560, y: 1800, r: 240, kind: 'clover', n: 30, seed: 1 },
      { x: 640, y: 1320, r: 230, kind: 'lavender', n: 34, seed: 2 },
      { x: 2280, y: 2420, r: 210, kind: 'poppy', n: 16, seed: 3 },
      { x: 1840, y: 1380, r: 210, kind: 'susan', n: 20, seed: 4 },
      { x: 1620, y: 640, r: 200, kind: 'borage', n: 18, seed: 5 },
      { x: 620, y: 2620, r: 200, kind: 'aster', n: 20, seed: 6 },
      { x: 2700, y: 1900, r: 170, kind: 'cosmos', n: 12, seed: 7 },
      { x: 1e3, y: 420, r: 160, kind: 'viola', n: 14, seed: 8 },
    ];
    const target = apple;
    const tAng = Math.atan2(target.y - hive.y, target.x - hive.x),
      sunAz = tAng - 0.75;
    const stream = spline(
      [
        [3300, 300],
        [2900, 520],
        [2650, 820],
        [2780, 1250],
        [3050, 1500],
        [2900, 1900],
        [2520, 2150],
        [2150, 2850],
        [1900, 3300],
      ],
      false,
      10,
    );
    const hedge = [];
    for (let y = -100; y < 3400; y += 60)
      hedge.push([90 + 60 * Math.sin(y * 4e-3) + 30 * noise(y * 0.01, 2, 71), y]);
    return { W: 3200, H: 3200, hive, apple, patches, target, sunAz, stream, hedge };
  })();
  const meadowDist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y),
    meadowAng = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
  function appleLobes() {
    return memo('appleLobes', () => {
      const ap = MEADOW.apple,
        R = rng(91),
        o2 = [];
      for (let i = 0; i < 20; i++) {
        const a = R() * TAU,
          d = ap.r * 0.58 * Math.sqrt(R()),
          x = ap.x + Math.cos(a) * d,
          y = ap.y + Math.sin(a) * d,
          r = ap.r * (0.32 + 0.2 * R());
        o2.push(ellipse(x, y, r, r * 0.94, R() * 3, 18));
      }
      return o2;
    });
  }
  function appleBlossoms() {
    return memo('appleBl', () => {
      const ap = MEADOW.apple,
        L = appleLobes(),
        R = rng(4747),
        o = [];
      let tries = 0;
      while (o.length < 70 && tries < 4e3) {
        tries++;
        const a = R() * TAU,
          d = Math.sqrt(R()) * ap.r * 1.05,
          x = ap.x + Math.cos(a) * d,
          y = ap.y + Math.sin(a) * d,
          r = 11 + R() * 7;
        if (!L.some((P) => inPoly(P, x, y))) continue;
        if (o.some((q) => Math.hypot(q.x - x, q.y - y) < (q.r + r) * 0.85)) continue;
        o.push({ x, y, r, rot: R() * TAU, seed: 700 + o.length });
      }
      return o;
    });
  }
  function patchFlowers(p) {
    return memo('patchFl' + p.seed, () => {
      const R = rng(p.seed * 313 + 7),
        o = [];
      let tries = 0;
      while (o.length < p.n && tries < p.n * 40) {
        tries++;
        const a = R() * TAU,
          d = Math.sqrt(R()) * p.r,
          x = p.x + Math.cos(a) * d,
          y = p.y + Math.sin(a) * d * 0.85,
          fr =
            (p.kind === 'poppy' ? 34 : p.kind === 'susan' ? 36 : p.kind === 'lavender' ? 26 : 28) *
            (0.75 + 0.5 * R());
        if (o.some((q) => Math.hypot(q.x - x, q.y - y) < (q.r + fr) * 0.9)) continue;
        o.push({ x, y, r: fr, rot: R() * TAU, seed: p.seed * 100 + o.length });
      }
      const leaves = [];
      for (let i = 0; i < p.n * 1.4; i++) {
        const a = R() * TAU,
          d = Math.sqrt(R()) * p.r * 1.1,
          x = p.x + Math.cos(a) * d,
          y = p.y + Math.sin(a) * d * 0.85;
        leaves.push({ x, y, L: 22 + R() * 26, a: R() * TAU });
      }
      return { fl: o, leaves };
    });
  }
  function grassStrokes(box) {
    const k = [
      Math.floor(box[0] / 400),
      Math.floor(box[1] / 400),
      Math.ceil(box[2] / 400),
      Math.ceil(box[3] / 400),
    ];
    const out = [];
    for (let j = k[1]; j < k[3]; j++)
      for (let i = k[0]; i < k[2]; i++) {
        out.push(
          ...memo('grass' + i + ',' + j, () => {
            const R = rng(i * 7919 + j * 104729 + 5),
              o = [];
            for (let n = 0; n < 260; n++) {
              const x = i * 400 + R() * 400,
                y = j * 400 + R() * 400,
                a = -1.35 + (R() - 0.5) * 0.7 + 0.25 * Math.sin(x * 3e-3),
                L = 7 + R() * 11;
              o.push([
                [x, y],
                [x + Math.cos(a) * L, y + Math.sin(a) * L],
              ]);
            }
            return o;
          }),
        );
      }
    return out;
  }
  const inB = (x, y, r, b) => x + r > b[0] && x - r < b[2] && y + r > b[1] && y - r < b[3];
  function drawMeadow(g, box, o = {}) {
    const M = MEADOW,
      uv = o.uv ?? 0,
      season = o.season ?? 0,
      det = o.detail ?? 1,
      dark = !!o.dark,
      SO = 'source-over',
      zoom = o.zoom ?? 1,
      fdet = (r) => det * clamp((r * zoom - 8) / 80);
    const B = [
      [box[0] - 10, box[1] - 10],
      [box[2] + 10, box[1] - 10],
      [box[2] + 10, box[3] + 10],
      [box[0] - 10, box[3] + 10],
    ];
    const grassC = mixc(mixc([196, 214, 132], [214, 200, 120], season * 0.6), [150, 190, 200], uv);
    if (o.ground !== false) {
      spot(g, B, grassC, { a: 0.9, op: dark ? SO : 'multiply', mis: 0, wob: 0, raw: true, tooth: 0.3 });
      lines(g, grassStrokes(box), {
        w: 1.3,
        col: mixc(mixc([92, 140, 70], [130, 130, 60], season * 0.6), [70, 110, 150], uv),
        a: 0.6,
        jit: 0.6,
      });
    }
    if (M.stream.some((p) => inB(p[0], p[1], 120, box))) {
      const L = [],
        Rt = [];
      for (let i = 0; i < M.stream.length; i++) {
        const [nx, ny] = normalAt(M.stream, i),
          w = 34 + 12 * Math.sin(i * 0.2);
        L.push([M.stream[i][0] + nx * w, M.stream[i][1] + ny * w]);
        Rt.push([M.stream[i][0] - nx * w, M.stream[i][1] - ny * w]);
      }
      spot(g, L.concat(Rt.slice().reverse()), mixc(SKY, [150, 140, 240], uv), {
        a: 0.95,
        op: SO,
        mis: 3,
        wob: 2,
        step: 10,
        tooth: 0.3,
      });
      const rip = [];
      for (let i = 2; i < M.stream.length - 2; i += 3) {
        const p = M.stream[i],
          [nx, ny] = normalAt(M.stream, i),
          tx = -ny,
          ty = nx;
        for (const off of [-12, 8]) {
          rip.push([
            [p[0] + nx * off - tx * 14, p[1] + ny * off - ty * 14],
            [p[0] + nx * off + tx * 14, p[1] + ny * off + ty * 14],
          ]);
        }
      }
      lines(g, rip, { w: 1.6, col: PAPERW, a: 0.8, jit: 0.5 });
      pen(g, L, { w: 2.2, col: [50, 70, 90], a: 0.8, wob: 1.5, step: 8 });
      pen(g, Rt, { w: 2.2, col: [50, 70, 90], a: 0.8, wob: 1.5, step: 8 });
    }
    if (box[0] < 300) {
      const bumps = [];
      for (let i = 0; i < M.hedge.length; i++) {
        const [x, y] = M.hedge[i];
        if (!inB(x, y, 120, box)) continue;
        bumps.push(ellipse(x, y, 70 + 20 * h01(i, 3), 46 + 12 * h01(i, 4), h01(i, 5), 14));
      }
      for (const b of bumps)
        spot(g, b, mixc([70, 116, 64], [60, 90, 140], uv), {
          a: 0.95,
          op: SO,
          mis: 2,
          wob: 3,
          step: 9,
          tooth: 0.3,
        });
      for (const b of bumps) {
        pen(g, close(b), { w: 1.8, col: [30, 50, 30], a: 0.7, wob: 2, step: 8 });
        if (det > 0.4) hatch(g, b, { sp: 5, ang: 0.9, w: 1, col: [30, 60, 30], a: 0.5, st: 4 });
      }
    }
    const wild = memo('wildFl', () => {
      const R = rng(4242),
        o2 = [],
        ks = ['clover', 'aster', 'cosmos', 'borage', 'susan', 'viola'];
      for (let i = 0; i < 260; i++) {
        const x = R() * M.W,
          y = R() * M.H;
        if (Math.hypot(x - M.hive.x, y - M.hive.y) < M.hive.r * 1.1) continue;
        if (M.patches.some((p) => Math.hypot(x - p.x, y - p.y) < p.r * 1.15)) continue;
        o2.push({ x, y, r: 9 + R() * 9, rot: R() * TAU, kind: ks[i % ks.length], seed: 900 + i });
      }
      return o2;
    });
    for (const f of wild) {
      if (!inB(f.x, f.y, f.r, box)) continue;
      drawFlower(g, {
        x: f.x,
        y: f.y,
        r: f.r,
        rot: f.rot,
        kind: f.kind,
        uv,
        wilt: clamp((season - 0.3) * 1.5),
        detail: fdet(f.r) * 0.6,
        seed: f.seed,
      });
    }
    for (const p of M.patches) {
      if (!inB(p.x, p.y, p.r * 1.3, box)) continue;
      const PF = patchFlowers(p);
      if (det * zoom < 0.9) {
        const LP = [],
          vein = [];
        for (const lf of PF.leaves) {
          if (!inB(lf.x, lf.y, lf.L, box)) continue;
          const c = Math.cos(lf.a),
            s2 = Math.sin(lf.a),
            P = [];
          for (let i = 0; i <= 6; i++) {
            const t = i / 6,
              w = Math.sin(Math.PI * t) * lf.L * 0.32;
            P.push([lf.x + t * lf.L * c - w * s2, lf.y + t * lf.L * s2 + w * c]);
          }
          for (let i = 6; i >= 0; i--) {
            const t = i / 6,
              w = -Math.sin(Math.PI * t) * lf.L * 0.32;
            P.push([lf.x + t * lf.L * c - w * s2, lf.y + t * lf.L * s2 + w * c]);
          }
          LP.push(P);
        }
        g.beginPath();
        for (const P of LP) pathOf(g, P);
        g.fillStyle = rgb(mixc(mixc(LEAF, [150, 140, 70], season * 0.5), [70, 110, 150], uv), 0.95);
        g.fill();
        lines(g, LP.map(close), { w: 1.1, col: [30, 50, 30], a: 0.55, jit: 0.4 });
      } else
        for (const lf of PF.leaves) {
          if (!inB(lf.x, lf.y, lf.L, box)) continue;
          const P = [];
          for (let i = 0; i <= 8; i++) {
            const t = i / 8,
              w = Math.sin(Math.PI * t) * lf.L * 0.32;
            P.push([t * lf.L, w]);
          }
          for (let i = 8; i >= 0; i--) {
            const t = i / 8,
              w = Math.sin(Math.PI * t) * lf.L * 0.32;
            P.push([t * lf.L, -w]);
          }
          const c = Math.cos(lf.a),
            s = Math.sin(lf.a),
            WP = P.map((q) => [lf.x + q[0] * c - q[1] * s, lf.y + q[0] * s + q[1] * c]);
          spot(g, WP, mixc(mixc(LEAF, [150, 140, 70], season * 0.5), [70, 110, 150], uv), {
            a: 0.95,
            op: SO,
            mis: 1.5,
            wob: 1,
            step: 5,
            tooth: 0.25,
          });
          pen(g, close(WP), { w: 1.1, col: [30, 50, 30], a: 0.6, wob: 0.6, taper: 0, land: 0.1 });
          if (det > 0.4)
            pen(
              g,
              [
                [lf.x, lf.y],
                [lf.x + c * lf.L * 0.9, lf.y + s * lf.L * 0.9],
              ],
              { w: 0.9, col: [30, 60, 30], a: 0.5, wob: 0.4 },
            );
        }
      for (const f of PF.fl) {
        if (!inB(f.x, f.y, f.r, box)) continue;
        drawFlower(g, {
          x: f.x,
          y: f.y,
          r: f.r,
          rot: f.rot,
          kind: p.kind,
          uv,
          wilt: clamp((season - (p.kind === 'aster' ? 0.7 : 0.25)) * 1.6),
          open: p.kind === 'aster' ? clamp(0.3 + season) : 1,
          detail: fdet(f.r),
          seed: f.seed,
        });
      }
    }
    const ap = M.apple;
    if (inB(ap.x, ap.y, ap.r * 1.3, box)) {
      const lobesA = appleLobes();
      const sx = Math.cos(M.sunAz),
        sy = Math.sin(M.sunAz),
        bloom = o.bloom ?? 1;
      spot(
        g,
        ellipse(ap.x - sx * ap.r * 0.32, ap.y - sy * ap.r * 0.32, ap.r * 1.02, ap.r * 0.94, 0, 30),
        [60, 70, 50],
        { a: 0.3, op: dark ? SO : 'multiply', mis: 0, wob: 6, step: 14 },
      );
      for (const L of lobesA)
        spot(g, L, mixc([132, 176, 96], [90, 110, 160], uv), {
          a: 0.96,
          op: SO,
          mis: 2,
          wob: 3,
          step: 10,
          tooth: 0.3,
        });
      if (det > 0.3) {
        const hs = memo('appleHatch', () => {
          const out = [],
            ang = Math.atan2(sy, sx) + 1.2,
            dx = Math.cos(ang),
            dy = Math.sin(ang),
            px = -dy,
            py = dx,
            R0 = ap.r * 1.2,
            inAny = (x, y) => lobesA.some((L) => inPoly(L, x, y));
          for (let i = -Math.ceil(R0 / 6); i <= Math.ceil(R0 / 6); i++) {
            let run = null;
            for (let t = -R0; t <= R0; t += 5) {
              const x = ap.x + px * i * 6 + dx * t,
                y = ap.y + py * i * 6 + dy * t,
                tone = ((x - ap.x) * -sx + (y - ap.y) * -sy) / ap.r + 0.05,
                ok = tone > h01(i, Math.round(t / 40), 63) * 0.8 + 0.1 && inAny(x, y);
              if (ok) {
                if (!run) {
                  run = [];
                  out.push(run);
                }
                run.push([x, y]);
              } else run = null;
            }
          }
          return out.filter((r) => r.length > 1);
        });
        lines(g, hs, { w: 1.1, col: [40, 66, 36], a: 0.42, jit: 0.5 });
      }
      const edgeA = memo('appleEdge', () => {
        const runs = [];
        for (let i = 0; i < lobesA.length; i++) {
          const P = resample(close(lobesA[i]), 6);
          let run = null;
          for (const p of P) {
            const cov = lobesA.some((L, j) => j !== i && inPoly(L, p[0], p[1]));
            if (!cov) {
              if (!run) {
                run = [];
                runs.push(run);
              }
              run.push(p);
            } else run = null;
          }
        }
        return runs.filter((r) => r.length > 1);
      });
      for (const r of edgeA)
        pen(g, r, { w: 2, col: [40, 58, 32], a: 0.8, wob: 1.2, step: 6, taper: 0, land: 0.05 });
      if (bloom > 0) {
        const bl = appleBlossoms(),
          n = Math.round(bl.length * bloom),
          pts = [],
          cs = [];
        for (let i = 0; i < n; i++) {
          const b = bl[i];
          if (!inB(b.x, b.y, b.r, box)) continue;
          pts.push(b);
        }
        if (det * zoom < 1.2) {
          g.beginPath();
          for (const b of pts) {
            const rr2 = b.r * 0.9;
            g.moveTo(b.x + rr2, b.y);
            g.arc(b.x, b.y, rr2, 0, TAU);
          }
          g.fillStyle = rgb(mixc([252, 240, 244], [214, 200, 255], uv), 0.97);
          g.fill();
          g.beginPath();
          for (const b of pts) {
            const rr2 = b.r * 0.32;
            g.moveTo(b.x + rr2, b.y);
            g.arc(b.x, b.y, rr2, 0, TAU);
          }
          g.fillStyle = rgb(mixc([236, 150, 176], [120, 80, 190], uv), 0.95);
          g.fill();
        } else
          for (const b of pts)
            drawFlower(g, {
              x: b.x,
              y: b.y,
              r: b.r,
              rot: b.rot,
              kind: 'apple',
              uv,
              detail: clamp((b.r * zoom - 6) / 60),
              seed: b.seed,
            });
      }
    }
    const hv = M.hive;
    if (inB(hv.x, hv.y, hv.r * 1.25, box)) {
      const lobes = memo('oakLobes', () => {
        const R = rng(77),
          o2 = [];
        for (let i = 0; i < 26; i++) {
          const a = R() * TAU,
            d = hv.r * 0.62 * Math.sqrt(R()),
            x = hv.x + Math.cos(a) * d,
            y = hv.y + Math.sin(a) * d,
            r = hv.r * (0.3 + 0.22 * R());
          o2.push(ellipse(x, y, r, r * 0.92, R() * 3, 18));
        }
        return o2;
      });
      const sx = Math.cos(M.sunAz),
        sy = Math.sin(M.sunAz);
      spot(
        g,
        ellipse(hv.x - sx * hv.r * 0.35, hv.y - sy * hv.r * 0.35, hv.r * 1.05, hv.r * 0.95, 0, 30),
        [60, 70, 50],
        { a: 0.35, op: dark ? SO : 'multiply', mis: 0, wob: 6, step: 14 },
      );
      for (const L of lobes)
        spot(g, L, mixc([96, 140, 72], [70, 100, 150], uv), {
          a: 0.96,
          op: SO,
          mis: 2,
          wob: 3,
          step: 10,
          tooth: 0.3,
        });
      const crownEdge = memo('oakEdge', () => {
        const runs = [];
        for (let i = 0; i < lobes.length; i++) {
          const P = resample(close(lobes[i]), 6);
          let run = null;
          for (const p of P) {
            const cov = lobes.some((L, j) => j !== i && inPoly(L, p[0], p[1]));
            if (!cov) {
              if (!run) {
                run = [];
                runs.push(run);
              }
              run.push(p);
            } else run = null;
          }
        }
        return runs.filter((r) => r.length > 1);
      });
      if (det > 0.3) {
        const hs = memo('oakHatch', () => {
          const out = [],
            ang = Math.atan2(sy, sx) + 1.2,
            dx = Math.cos(ang),
            dy = Math.sin(ang),
            px = -dy,
            py = dx,
            R0 = hv.r * 1.25,
            inAny = (x, y) => lobes.some((L) => inPoly(L, x, y));
          for (let i = -Math.ceil(R0 / 6); i <= Math.ceil(R0 / 6); i++) {
            let run = null;
            for (let t = -R0; t <= R0; t += 5) {
              const x = hv.x + px * i * 6 + dx * t,
                y = hv.y + py * i * 6 + dy * t,
                tone = ((x - hv.x) * -sx + (y - hv.y) * -sy) / hv.r + 0.1,
                ok = tone > h01(i, Math.round(t / 40), 61) * 0.8 + 0.1 && inAny(x, y);
              if (ok) {
                if (!run) {
                  run = [];
                  out.push(run);
                }
                run.push([x, y]);
              } else run = null;
            }
          }
          return out.filter((r) => r.length > 1);
        });
        lines(g, hs, { w: 1.1, col: [30, 56, 30], a: 0.5, jit: 0.5 });
      }
      if (det > 0.3) {
        const arcs = [];
        for (let i = 0; i < lobes.length; i++) {
          const L = lobes[i];
          const c = L.reduce((a, p) => [a[0] + p[0] / L.length, a[1] + p[1] / L.length], [0, 0]);
          const a0 = Math.atan2(-sy, -sx) - 0.9;
          const r = Math.hypot(L[0][0] - c[0], L[0][1] - c[1]);
          arcs.push(ellipse(c[0], c[1], r * 0.92, r * 0.86, 0, 10, a0, a0 + 1.8));
        }
        lines(g, arcs, { w: 1.3, col: [28, 46, 28], a: 0.5, jit: 0.8 });
      }
      for (const r of crownEdge)
        pen(g, r, { w: 2.2, col: [28, 46, 28], a: 0.85, wob: 1.2, step: 6, taper: 0, land: 0.05 });
    }
  }
  const orchard = (() => {
    const BAR = (k) => 32 + 3 * (k - 1);
    const fOn = (b) => {
      const f = Math.round(b2f(b));
      return f - (f & 1);
    };
    const FLUTE = [32, 33, 35, 36.5, 37, 38, 39, 40, 41, 42, 44, 45, 47, 48, 49, 50, 52, 53, 54, 56];
    const VIOLIN = [44, 45, 47, 48.5, 49, 50, 51, 52, 53, 54, 56];
    const ROLL = [56, 56.135, 56.27, 56.405, 56.54, 56.675, 56.81, 56.945];
    const HOPF = 38;
    const LIFTF = fOn(56.6),
      GONEF = fOn(58.2);
    const SKYA = mixc(SKY, PAPERW, 0.28),
      SKYB = mixc(SKY, PAPERW, 0.44),
      SKYC = mixc(SKY, PAPERW, 0.6),
      SKYW = mixc(mixc(SKY, PAPERW, 0.74), [250, 236, 206], 0.22);
    const PW = [253, 251, 248],
      PPK = [238, 150, 178],
      PSH = [180, 170, 206],
      PINK_I = [108, 68, 82];
    const BUDC = [208, 78, 124],
      BUDL = [240, 150, 180],
      BUDD = [126, 40, 78];
    const LFC = [128, 168, 90],
      LFL = [184, 210, 126],
      LFD = [64, 104, 62],
      LFI = [30, 54, 34],
      LFU = [176, 192, 154];
    const BKC = [118, 98, 84],
      BKD = [40, 31, 27],
      BKL = [206, 184, 150],
      TWC = [136, 90, 70];
    const APC = [156, 198, 80],
      APY = [214, 214, 100],
      APR = [204, 44, 56],
      APD = [92, 46, 34];
    const POLC = POLLEN_Y,
      GEL = [255, 253, 246];
    const LD = [-0.55, -0.83];
    const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
    const nrm = (v) => {
      const l = Math.hypot(v[0], v[1]) || 1;
      return [v[0] / l, v[1] / l];
    };
    const dir = (a) => [Math.cos(a), Math.sin(a)];
    const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    const wrapA = (a) => {
      a = (a + Math.PI) % TAU;
      if (a < 0) a += TAU;
      return a - Math.PI;
    };
    const bez = (A, B, C, D, t) => {
      const u = 1 - t;
      return [
        u * u * u * A[0] + 3 * u * u * t * B[0] + 3 * u * t * t * C[0] + t * t * t * D[0],
        u * u * u * A[1] + 3 * u * u * t * B[1] + 3 * u * t * t * C[1] + t * t * t * D[1],
      ];
    };
    const bezT = (A, B, C, D, t) => {
      const u = 1 - t;
      return [
        3 * u * u * (B[0] - A[0]) + 6 * u * t * (C[0] - B[0]) + 3 * t * t * (D[0] - C[0]),
        3 * u * u * (B[1] - A[1]) + 6 * u * t * (C[1] - B[1]) + 3 * t * t * (D[1] - C[1]),
      ];
    };
    let CV = { x: 900, y: 1150, z: 0.7 };
    const SP = (p) => [(p[0] - CV.x) * CV.z + CX, (p[1] - CV.y) * CV.z + CY];
    const seen = (x, y, r, m = 24) => {
      const sx = (x - CV.x) * CV.z + CX,
        sy = (y - CV.y) * CV.z + CY,
        sr = r * CV.z;
      return sx + sr > -m && sx - sr < W + m && sy + sr > -m && sy - sr < H + m;
    };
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
    const CAMK = [
      [32, 352, 1615, 2.33],
      [34.3, 352, 1615, 2.33],
      [36, 452, 1504, 1.7],
      [38, 478, 1413, 1.36],
      [41, 548, 1336, 1.05],
      [44, 695, 1255, 0.88],
      [47, 820, 1190, 0.76],
      [49.5, 900, 1150, 0.7],
      [59, 900, 1150, 0.7],
    ];
    const CAMF = {
      x: mono(
        CAMK.map((k) => k[0]),
        CAMK.map((k) => k[1]),
      ),
      y: mono(
        CAMK.map((k) => k[0]),
        CAMK.map((k) => k[2]),
      ),
      z: mono(
        CAMK.map((k) => k[0]),
        CAMK.map((k) => Math.log(k[3])),
      ),
    };
    const camAt = (b) => ({ x: CAMF.x(b), y: CAMF.y(b), z: Math.exp(CAMF.z(b)) });
    const BEE_S = 172;
    const VISIT = [
      { x: 343, y: 1641, r: 122, rot: 0.2, seed: 11 },
      { x: 511, y: 1563, r: 118, rot: 1.1, seed: 12 },
      { x: 646, y: 1224, r: 122, rot: 0.62, seed: 13 },
      { x: 811, y: 1139, r: 118, rot: 1.74, seed: 14 },
      { x: 950, y: 1361, r: 120, rot: 0.92, seed: 15 },
      { x: 1114, y: 1294, r: 117, rot: 2.2, seed: 16 },
      { x: 1257, y: 966, r: 120, rot: 0.4, seed: 17 },
      { x: 1417, y: 909, r: 116, rot: 1.52, seed: 18 },
    ];
    function mkLimb(C, w0, w1, pw, seed, young) {
      const P = resample(spline(C, false, 14), 9);
      let L = 0;
      const D = [0];
      for (let i = 1; i < P.length; i++) {
        L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
        D.push(L);
      }
      const Wd = P.map((_, i) => {
        const t = D[i] / L;
        return lerp(w0, w1, Math.pow(t, pw)) * (1 + 0.07 * (noise(D[i] * 8e-3, seed, 431) - 0.5) * 2);
      });
      const N = P.map((_, i) => normalAt(P, i)),
        bb = bbox(P);
      const R = rng(seed * 71 + 3),
        len = [];
      for (let d = 20; d < L - 10; d += young ? 24 : 40) {
        if (R() < 0.35) continue;
        len.push({ d: d + R() * 18, v: (R() - 0.5) * 1.5, s: 0.5 + R() * 0.6 });
      }
      const sc = [];
      if (!young)
        for (let d = 10; d < L * 0.62; d += 16) {
          if (R() < 0.3) continue;
          sc.push({ d: d + R() * 10, v: (R() - 0.3) * 1.4, s: 0.6 + R() * 0.8 });
        }
      const li = [];
      if (!young)
        for (let d = 40; d < L * 0.7; d += 46) {
          if (R() < 0.5) continue;
          li.push({
            d: d + R() * 20,
            v: -0.75 + R() * 1.3,
            s: 0.45 + R() * 0.7,
            k: Math.floor(R() * 1e4),
          });
        }
      return {
        P,
        D,
        W: Wd,
        N,
        L,
        seed,
        young: !!young,
        bb: [bb[0] - w0, bb[1] - w0, bb[2] + w0, bb[3] + w0],
        len,
        sc,
        li,
      };
    }
    const nearI = (Lb, x, y) => {
      let bi = 0,
        bd = 1e18;
      for (let i = 0; i < Lb.P.length; i++) {
        const d = (Lb.P[i][0] - x) ** 2 + (Lb.P[i][1] - y) ** 2;
        if (d < bd) {
          bd = d;
          bi = i;
        }
      }
      return bi;
    };
    const WORLD = memo('o-world', () => {
      const main = mkLimb(
        [
          [-160, 1800],
          [129, 1621],
          [486, 1436],
          [843, 1271],
          [1200, 1121],
          [1486, 1021],
          [1671, 971],
          [1745, 960],
        ],
        98,
        6,
        0.85,
        1,
        false,
      );
      const t2 = mkLimb(
        [
          [1500, 1019],
          [1546, 1150],
          [1571, 1264],
          [1594, 1379],
        ],
        17,
        4,
        0.9,
        3,
        true,
      );
      const t3 = mkLimb(
        [
          [1643, 976],
          [1660, 907],
          [1666, 836],
          [1657, 767],
        ],
        11,
        3,
        0.9,
        4,
        true,
      );
      const t4 = mkLimb(
        [
          [211, 1576],
          [177, 1493],
          [160, 1407],
          [166, 1350],
        ],
        16,
        4,
        0.9,
        5,
        true,
      );
      const t5 = mkLimb(
        [
          [1043, 1207],
          [1026, 1050],
          [994, 921],
          [983, 850],
        ],
        15,
        3.5,
        0.9,
        6,
        true,
      );
      const limbs = [t2, t3, t4, t5, main];
      const occ = [],
        clusters = [],
        R = rng(5907);
      const free = (x, y, r, k = 0.8) =>
        occ.every((o) => Math.hypot(o[0] - x, o[1] - y) > (o[2] + r) * k);
      const mkCl = (limb2, c) => {
        const i = nearI(limb2, c[0], c[1]),
          base = limb2.P[i];
        return {
          c,
          base,
          limb: limb2,
          out: Math.atan2(c[1] - base[1], c[0] - base[0]),
          leaves: [],
          flowers: [],
          buds: [],
        };
      };
      for (let k = 0; k < 8; k += 2) {
        const v0 = VISIT[k],
          v1 = VISIT[k + 1],
          m = [(v0.x + v1.x) / 2, (v0.y + v1.y) / 2],
          i = nearI(main, m[0], m[1]),
          b = main.P[i],
          c = [lerp(b[0], m[0], 0.42), lerp(b[1], m[1], 0.42)];
        const cl = mkCl(main, c);
        cl.visit = k;
        for (const [v, kk] of [
          [v0, k],
          [v1, k + 1],
        ]) {
          occ.push([v.x, v.y, v.r]);
          cl.flowers.push({ ...v, k: kk, tilt: 0, ta: 0, visit: true });
          v.cl = cl;
          v.stalk = nrm(sub(c, [v.x, v.y]));
        }
        clusters.push(cl);
      }
      const extra = [
        [t4, [166, 1356]],
        [main, [1735, 950]],
        [t2, [1594, 1372]],
        [t3, [1657, 772]],
        [t5, [983, 856]],
      ];
      for (const [lb, c] of extra) {
        const cl = mkCl(lb, c);
        cl.far = true;
        clusters.push(cl);
      }
      clusters.forEach((cl, ci) => {
        const nF = cl.visit !== void 0 ? 1 : ci === 5 ? 0 : 1 + (R() < 0.4 ? 1 : 0),
          nB = cl.visit !== void 0 ? 2 + (R() < 0.5 ? 1 : 0) : 2 + (R() < 0.5 ? 1 : 0);
        for (let i = 0, t = 0; i < nF && t < 80; t++) {
          const a = cl.out + (R() - 0.5) * 2.4,
            d = 70 + R() * 80,
            r = 78 + R() * 16,
            x = cl.c[0] + Math.cos(a) * d,
            y = cl.c[1] + Math.sin(a) * d;
          if (!free(x, y, r)) continue;
          occ.push([x, y, r]);
          cl.flowers.push({
            x,
            y,
            r,
            rot: R() * TAU,
            tilt: 0.55 + R() * 0.4,
            ta: R() * Math.PI,
            seed: 100 + ci * 7 + i,
            stalk: nrm(sub(cl.c, [x, y])),
            pale: true,
          });
          i++;
        }
        for (let i = 0, t = 0; i < nB && t < 80; t++) {
          const a = cl.out + (R() - 0.5) * 3,
            d = 60 + R() * 100,
            r = 20 + R() * 8,
            x = cl.c[0] + Math.cos(a) * d,
            y = cl.c[1] + Math.sin(a) * d;
          if (!free(x, y, r * 1.4, 0.9)) continue;
          occ.push([x, y, r * 1.2]);
          cl.buds.push({
            x,
            y,
            r,
            a: Math.atan2(y - cl.c[1], x - cl.c[0]),
            open: R() * 0.55,
            seed: 300 + ci * 5 + i,
          });
          i++;
        }
        const nL = cl.visit !== void 0 ? 5 : 4;
        for (let i = 0; i < nL; i++) {
          const a = cl.out + Math.PI * (i / (nL - 1) - 0.5) * (1.75 + R() * 0.4) + (R() - 0.5) * 0.3;
          cl.leaves.push({
            x: cl.c[0],
            y: cl.c[1],
            a,
            L: 130 + R() * 55,
            fold: 0.55 + R() * 0.4,
            curl: (R() - 0.5) * 0.35,
            v: Math.floor(R() * 4),
            under: R() < 0.2,
            tone: R(),
            seed: 500 + ci * 9 + i,
            far: !!cl.far,
          });
        }
      });
      for (const [lb, t, a, L] of [
        [main, 0.1, -2.3, 124],
        [main, 0.22, 1.2, 118],
        [main, 0.33, -1.6, 120],
        [main, 0.45, 1.9, 112],
        [main, 0.56, -2.1, 116],
        [main, 0.67, 1.4, 108],
        [main, 0.78, -1.5, 104],
        [main, 0.9, 1.8, 96],
        [main, 0.98, -0.7, 84],
        [t2, 0.3, 0.3, 104],
        [t2, 0.6, 2.6, 98],
        [t3, 0.45, -0.2, 84],
        [t3, 0.7, 2.9, 78],
        [t4, 0.5, 3.5, 98],
        [t5, 0.3, -2.6, 104],
        [t5, 0.55, -0.2, 98],
        [t5, 0.8, 2.8, 90],
      ]) {
        const i = Math.min(lb.P.length - 1, Math.round(t * (lb.P.length - 1))),
          p = lb.P[i];
        clusters.push({
          c: p,
          base: p,
          limb: lb,
          out: a,
          leaves: [
            {
              x: p[0],
              y: p[1],
              a,
              L,
              fold: 0.6 + R() * 0.3,
              curl: (R() - 0.5) * 0.4,
              v: Math.floor(R() * 4),
              under: false,
              tone: R(),
              seed: 900 + i,
              far: lb !== main,
            },
          ],
          flowers: [],
          buds: [],
          twig: true,
        });
      }
      return { main, limbs, clusters };
    });
    const BGM = 70,
      HZ = 952;
    function skyPlate(c) {
      const B = [
        [-BGM, -BGM],
        [W + BGM, -BGM],
        [W + BGM, H + BGM],
        [-BGM, H + BGM],
      ];
      spot(c, B, SKYA, { a: 1, op: 'source-over', mis: 0, wob: 0, raw: true, tooth: 0.26 });
      const band = (y0, amp, seed, sc = 4e-3) => {
        const P = [
          [W + BGM, H + BGM],
          [-BGM, H + BGM],
        ];
        for (let x = -BGM; x <= W + BGM; x += 30)
          P.push([x, y0 + amp * (noise(x * sc, seed, 601) - 0.5) * 2]);
        return P;
      };
      spot(c, band(420, 34, 1), SKYB, {
        a: 1,
        op: 'source-over',
        mis: 2,
        wob: 4,
        step: 24,
        tooth: 0.24,
      });
      spot(c, band(660, 26, 2), SKYC, {
        a: 1,
        op: 'source-over',
        mis: 2,
        wob: 4,
        step: 24,
        tooth: 0.22,
      });
      spot(c, band(850, 16, 3), SKYW, {
        a: 1,
        op: 'source-over',
        mis: 2,
        wob: 3,
        step: 24,
        tooth: 0.2,
      });
      const fe = [];
      const R = rng(6031);
      for (let i = 0; i < 300; i++) {
        const k = i % 3,
          y0 = [420, 660, 850][k],
          amp = [34, 26, 16][k],
          x = -BGM + R() * (W + 2 * BGM),
          y = y0 + amp * (noise(x * 4e-3, k + 1, 601) - 0.5) * 2,
          a = 1.2 + R() * 0.35,
          L = 5 + R() * R() * 22;
        fe.push([
          [x, y + 1],
          [x + Math.cos(a) * L * 0.35, y - Math.sin(a) * L],
        ]);
      }
      lines(c, fe, { w: 1.4, col: SKYC, a: 0.6, jit: 0.6 });
      for (const [cx, cy, s] of [
        [810, 150, 0.92],
        [1020, 300, 0.6],
        [150, 118, 0.62],
      ]) {
        const lobes = [
          [0, 0, 60],
          [-56, 14, 42],
          [54, 10, 46],
          [-100, 30, 26],
          [98, 28, 28],
          [16, -24, 38],
        ].map(([dx, dy, r]) => ellipse(cx + dx * s, cy + dy * s, r * s, r * s * 0.82, 0, 18));
        c.save();
        c.beginPath();
        c.rect(-BGM, -BGM, W + 2 * BGM, cy + 38 * s + BGM);
        c.clip();
        c.beginPath();
        for (const L of lobes) pathOf(c, L);
        c.fillStyle = rgb(PAPERW);
        c.fill();
        hatch(c, ellipse(cx + 8 * s, cy + 24 * s, 124 * s, 30 * s, 0, 20), {
          sp: 3.4,
          ang: 0.25,
          w: 1,
          col: mixc(SKY, [120, 130, 176], 0.45),
          a: 0.42,
          st: 3,
        });
        c.restore();
        lines(
          c,
          lobes.map((L) => L.slice(10, 18)),
          { w: 1.1, col: mixc(SKY, INK, 0.3), a: 0.4, jit: 0.3 },
        );
        pen(
          c,
          [
            [cx - 118 * s, cy + 38 * s],
            [cx - 30 * s, cy + 40 * s],
            [cx + 60 * s, cy + 37 * s],
            [cx + 120 * s, cy + 38 * s],
          ],
          { w: 1.2, col: mixc(SKY, INK, 0.35), a: 0.5, wob: 0.6, taper: 0.3 },
        );
      }
      const meadow = mixc([206, 218, 170], SKYW, 0.25);
      spot(
        c,
        [
          [-BGM, HZ],
          [W + BGM, HZ],
          [W + BGM, H + BGM],
          [-BGM, H + BGM],
        ],
        meadow,
        { a: 1, op: 'source-over', mis: 0, wob: 1, step: 30, tooth: 0.24 },
      );
      spot(c, band(HZ + 64, 7, 7, 6e-3), mixc([190, 208, 152], SKYW, 0.12), {
        a: 1,
        op: 'source-over',
        mis: 1,
        wob: 2,
        step: 24,
        tooth: 0.24,
      });
      const crowns = [],
        R2 = rng(6101);
      for (let x = -BGM; x < W + BGM;) {
        const big = R2() < 0.3,
          r = (big ? 14 : 7) + R2() * (big ? 10 : 7);
        if (R2() < 0.08) {
          x += r * 3;
          continue;
        }
        crowns.push(ellipse(x, HZ - r * 0.45 + R2() * 3, r * 1.35, r * 0.72, 0, 10));
        x += r * (1.2 + R2() * 1.1);
      }
      c.beginPath();
      for (const L of crowns) pathOf(c, L);
      c.fillStyle = rgb(mixc([150, 182, 176], SKYC, 0.45));
      c.fill();
      c.beginPath();
      for (let i = 0; i < 360; i++) {
        const x = -BGM + R2() * (W + 2 * BGM),
          y = HZ - 3 - R2() * 12;
        c.rect(x, y, 1.2, 1.2);
      }
      c.fillStyle = rgb(PAPERW, 0.7);
      c.fill();
      lines(
        c,
        crowns.filter((_, i) => i % 3 === 0).map((L) => L.slice(5, 10)),
        { w: 0.9, col: mixc([110, 140, 140], SKYC, 0.4), a: 0.4, jit: 0.3 },
      );
      for (const [x, r] of [
        [110, 30],
        [330, 20],
        [560, 36],
        [780, 22],
        [985, 40],
      ]) {
        const y = HZ + 12 + r * 0.6,
          R3 = rng(6200 + x),
          crown = mixc([138, 176, 152], SKYC, 0.36),
          ink = mixc([96, 128, 130], SKYC, 0.3);
        spot(
          c,
          ellipse(x + r * 0.25, y + r * 0.86, r * 1.5, r * 0.2, 0, 16),
          mixc(meadow, [120, 150, 120], 0.3),
          { a: 0.9, op: 'source-over', mis: 0, wob: 1, step: 8, tooth: 0.2 },
        );
        pen(
          c,
          [
            [x - r * 0.05, y + r * 0.15],
            [x, y + r * 0.82],
          ],
          {
            w: Math.max(1.6, r * 0.14),
            col: mixc([120, 110, 104], SKYC, 0.35),
            a: 1,
            taper: 0,
            land: 0,
            wob: 0.4,
          },
        );
        const lobes = [];
        for (let i = 0; i < 7; i++) {
          const t = i / 6,
            a = -Math.PI * (0.02 + 0.96 * t),
            q = r * (0.62 + 0.1 * R3());
          lobes.push(
            ellipse(
              x + Math.cos(a) * q * 1.25,
              y + Math.sin(a) * q * 0.42 - r * 0.12,
              r * (0.42 + 0.12 * R3()),
              r * (0.34 + 0.08 * R3()),
              0,
              12,
            ),
          );
        }
        lobes.push(ellipse(x, y - r * 0.02, r * 1.2, r * 0.36, 0, 14));
        c.beginPath();
        for (const L of lobes) pathOf(c, L);
        c.fillStyle = rgb(crown);
        c.fill();
        c.beginPath();
        pathOf(c, ellipse(x + r * 0.38, y + r * 0.08, r * 0.85, r * 0.22, 0.08, 14));
        c.fillStyle = rgb(mixc(crown, [90, 120, 130], 0.3), 0.55);
        c.fill();
        c.beginPath();
        for (let i = 0; i < r * r * 0.08; i++) {
          const a = R3() * TAU,
            q = Math.sqrt(R3()),
            px = x + Math.cos(a) * q * r * 1.3,
            py = y - r * 0.18 + Math.sin(a) * q * r * 0.42;
          if ((px - x) * 0.4 + (py - y) * 0.9 > r * 0.12 && R3() < 0.7) continue;
          const s2 = Math.max(1, r * 0.05) * (0.7 + R3() * 0.6);
          c.rect(px - s2 / 2, py - s2 / 2, s2, s2);
        }
        c.fillStyle = rgb([250, 244, 244], 0.92);
        c.fill();
        lines(
          c,
          lobes.slice(1, 6).map((L) => L.slice(6, 12)),
          { w: 1, col: ink, a: 0.4, jit: 0.3 },
        );
      }
      const gr = [];
      const R4 = rng(6301);
      for (let i = 0; i < 220; i++) {
        const y = HZ + 40 + Math.pow(R4(), 0.8) * (H + BGM - HZ - 40),
          x = -BGM + R4() * (W + 2 * BGM),
          L = 3 + (y - HZ) * 0.035;
        gr.push([
          [x, y],
          [x + (R4() - 0.5) * 2, y - L],
        ]);
      }
      lines(c, gr, { w: 1.1, col: [132, 168, 108], a: 0.45, jit: 0.4 });
    }
    function drawSky(g) {
      const k = BOIL % 3,
        L = layer('o-sky' + k, skyPlate, {
          w: W + 2 * BGM,
          h: H + 2 * BGM,
          ox: -BGM,
          oy: -BGM,
          boil: k,
        });
      for (let j = 0; j < 3; j++)
        if (j !== k) {
          const l = LAYERS.get('o-sky' + j);
          if (l) l.used = FRAME;
        }
      const sc = Math.min(SCALE, 2),
        q = (v) => Math.round(v * sc) / sc;
      const px = q(clamp(-(CV.x - 900) * 0.035, -BGM + 6, BGM - 6)),
        py = q(clamp(-(CV.y - 1150) * 0.05, -BGM + 6, BGM - 6));
      g.save();
      g.translate(px, py);
      drawLayer(g, L);
      g.restore();
    }
    const BITREV = (() => {
      const o = [];
      for (let j = 0; j < 24; j++) {
        let r = 0,
          x = j;
        for (let b = 0; b < 5; b++) {
          r = (r << 1) | (x & 1);
          x >>= 1;
        }
        o.push(r);
      }
      const s = o.map((r, j) => [r, j]).sort((a, b) => a[0] - b[0]);
      const rank = new Array(24);
      s.forEach((q, i) => (rank[q[1]] = i));
      return rank;
    })();
    function limb(g, Lb) {
      const z = CV.z;
      if (
        !seen(
          (Lb.bb[0] + Lb.bb[2]) / 2,
          (Lb.bb[1] + Lb.bb[3]) / 2,
          Math.hypot(Lb.bb[2] - Lb.bb[0], Lb.bb[3] - Lb.bb[1]) / 2,
        )
      )
        return;
      const n = Lb.P.length;
      let i0 = n,
        i1 = -1;
      for (let i = 0; i < n; i++) {
        const p = Lb.P[i],
          sx = (p[0] - CV.x) * z + CX,
          sy = (p[1] - CV.y) * z + CY,
          m2 = Lb.W[i] * z + 40;
        if (sx > -m2 && sx < W + m2 && sy > -m2 && sy < H + m2) {
          if (i < i0) i0 = i;
          i1 = i;
        }
      }
      if (i1 <= i0) return;
      i0 = Math.max(0, i0 - 1);
      i1 = Math.min(n - 1, i1 + 1);
      const S = [],
        Wp = [],
        N = [],
        D = [];
      for (let i = i0; i <= i1; i++) {
        S.push(SP(Lb.P[i]));
        Wp.push(Lb.W[i] * z);
        N.push(Lb.N[i]);
        D.push(Lb.D[i]);
      }
      const m = S.length,
        off = (v) => {
          const o = [];
          for (let i = 0; i < m; i++) {
            const h = (Wp[i] / 2) * v;
            o.push([S[i][0] + N[i][0] * h, S[i][1] + N[i][1] * h]);
          }
          return o;
        };
      const top = off(-1),
        bot = off(1),
        tip = Lb.D[i1] >= Lb.L - 1 ? [add(S[m - 1], sub(S[m - 1], S[Math.max(0, m - 2)]), 0.5)] : [],
        body = top.concat(tip, bot.slice().reverse());
      const col = Lb.young ? TWC : BKC,
        wmax = Math.max(...Wp);
      spot(g, body, col, { a: 1, op: 'source-over', mis: 0.8, wob: 0.5, step: 8, tooth: 0.32 });
      const band = (v0, v1) => off(v0).concat(off(v1).reverse());
      if (wmax > 5) {
        hatch(g, band(0.05, 1), {
          noclip: true,
          sp: wmax > 30 ? 3.4 : 4,
          ang: 0.95,
          w: 1.1,
          col: BKD,
          a: 0.55,
          st: 5,
          jit: 0.4,
        });
        if (wmax > 12)
          hatch(g, band(0.5, 1), {
            noclip: true,
            sp: 4,
            ang: -0.55,
            w: 1,
            col: BKD,
            a: 0.5,
            st: 5,
            jit: 0.4,
          });
      }
      const NL = 24,
        runs = [],
        lit = [];
      for (let j = 0; j < NL; j++) {
        const v = -0.88 + (1.76 * (j + 0.5)) / NL,
          rank = BITREV[j],
          thr = 0.4 + 0.28 * -v;
        let run = null;
        for (let i = 0; i < m; i++) {
          const okW = rank < Wp[i] / 4.4,
            g0 = noise(D[i] * 0.012 + j * 3.7, j, 433);
          if (okW && g0 > thr) {
            const h = (Wp[i] / 2) * v + (noise(D[i] * 0.03, j, 434) - 0.5) * Wp[i] * 0.06,
              p = [S[i][0] + N[i][0] * h, S[i][1] + N[i][1] * h];
            if (!run) {
              run = [];
              (v < -0.35 ? lit : runs).push(run);
            }
            run.push(p);
          } else run = null;
        }
      }
      const fr = runs.filter((r) => r.length > 1);
      lines(g, fr, { w: clamp(wmax * 0.013, 1, 2.2), col: BKD, a: 0.74, jit: 0.4 });
      if (wmax > 56) {
        const deep = fr.filter((r, i) => r.length > 9 && i % 3 === 0 && wmax > 56 + ((i * 7) % 30));
        for (const r of deep) {
          pen(g, r, {
            w: clamp(wmax * 0.024, 1.6, 3.6),
            col: BKD,
            a: 0.9,
            wob: 0.5,
            taper: 0.3,
            land: 0.2,
            step: 4,
          });
          pen(
            g,
            r.map((p) => [p[0] + LD[0] * 1.8, p[1] + LD[1] * 1.8]),
            {
              w: clamp(wmax * 8e-3, 0.8, 1.4),
              col: BKL,
              a: 0.55,
              wob: 0.5,
              taper: 0.4,
              land: 0,
              step: 4,
            },
          );
        }
      }
      lines(
        g,
        lit.filter((r) => r.length > 1),
        { w: 1.1, col: mixc(BKD, col, 0.4), a: 0.55, jit: 0.4 },
      );
      if (Lb.sc.length && wmax > 24) {
        const sa = [],
          sl = [];
        for (const q of Lb.sc) {
          if (q.d < D[0] || q.d > D[m - 1]) continue;
          let i = 0;
          while (i < m - 1 && D[i + 1] < q.d) i++;
          const w = Wp[i];
          if (w < 20) continue;
          const t = [-N[i][1], N[i][0]],
            c = add(S[i], N[i], (w / 2) * q.v * 0.8),
            L = w * 0.22 * q.s,
            bw = w * 0.05;
          sa.push([add(c, t, -L / 2), add(add(c, t, 0), N[i], bw), add(c, t, L / 2)]);
          sl.push([
            add(add(c, t, -L / 2), N[i], -1.4),
            add(add(c, t, 0), N[i], bw - 1.4),
            add(add(c, t, L / 2), N[i], -1.4),
          ]);
        }
        lines(g, sl, { w: 1.2, col: BKL, a: 0.55, jit: 0.3 });
        lines(g, sa, { w: 1.3, col: BKD, a: 0.75, jit: 0.3 });
      }
      if (Lb.li.length && wmax > 26) {
        const bl = [];
        for (const q of Lb.li) {
          if (q.d < D[0] || q.d > D[m - 1]) continue;
          let i = 0;
          while (i < m - 1 && D[i + 1] < q.d) i++;
          const w = Wp[i];
          if (w < 22) continue;
          const t = [-N[i][1], N[i][0]],
            c = add(S[i], N[i], (w / 2) * q.v * 0.85),
            rr2 = w * 0.15 * q.s,
            P = [];
          for (let k = 0; k < 20; k++) {
            const a = (k / 20) * TAU,
              e = rr2 * (0.5 + 0.7 * noise(Math.cos(a) * 1.3 + (q.k % 53), Math.sin(a) * 1.3, 77));
            P.push(add(add(c, t, Math.cos(a) * e * 1.6), N[i], Math.sin(a) * e * 0.75));
          }
          bl.push(P);
          for (let k = 0; k < 3; k++) {
            const a = h01(q.k, k, 8) * TAU,
              e = rr2 * (1.3 + 0.5 * h01(q.k, k, 9)),
              cc = add(add(c, t, Math.cos(a) * e * 1.6), N[i], Math.sin(a) * e * 0.75),
              r2 = rr2 * (0.18 + 0.15 * h01(q.k, k, 10));
            bl.push(ellipse(cc[0], cc[1], r2 * 1.3, r2, Math.atan2(t[1], t[0]), 8));
          }
        }
        for (const P of bl)
          spot(g, P, [180, 188, 156], {
            a: 0.85,
            op: 'source-over',
            mis: 0.5,
            wob: 0.6,
            step: 3,
            tooth: 0.5,
            raw: false,
          });
        if (wmax > 40)
          for (const P of bl.filter((_, i) => wmax > 40 + ((i * 11) % 24))) {
            stipple(g, P, () => 0.45, {
              sp: Math.max(2.4, wmax * 0.02),
              r: Math.max(1, wmax * 8e-3),
              col: [118, 128, 96],
              a: 0.7,
            });
            lines(g, [close(P)], { w: 1, col: [96, 104, 80], a: 0.55, jit: 0.3 });
          }
      }
      const le = [],
        ld = [];
      for (const q of Lb.len) {
        if (q.d < D[0] || q.d > D[m - 1]) continue;
        let i = 0;
        while (i < m - 1 && D[i + 1] < q.d) i++;
        const w = Wp[i];
        if (w < 5) continue;
        const c = [
            S[i][0] + ((N[i][0] * w) / 2) * q.v * 0.6,
            S[i][1] + ((N[i][1] * w) / 2) * q.v * 0.6,
          ],
          L = Math.min(9, w * 0.16) * q.s,
          t = [-N[i][1], N[i][0]];
        le.push([
          [c[0] - N[i][0] * L * 0.2 - t[0] * L * 0.5, c[1] - N[i][1] * L * 0.2 - t[1] * L * 0.5],
          [c[0] - N[i][0] * L * 0.2 + t[0] * L * 0.5, c[1] - N[i][1] * L * 0.2 + t[1] * L * 0.5],
        ]);
        ld.push([
          [c[0] - t[0] * L * 0.55 + N[i][0] * 1.2, c[1] - t[1] * L * 0.55 + N[i][1] * 1.2],
          [c[0] + t[0] * L * 0.55 + N[i][0] * 1.2, c[1] + t[1] * L * 0.55 + N[i][1] * 1.2],
        ]);
      }
      if (le.length) {
        lines(g, ld, { w: 1.1, col: BKD, a: 0.6, jit: 0.3 });
        lines(g, le, { w: 1.6, col: BKL, a: 0.8, jit: 0.3 });
      }
      pen(g, off(-0.7), {
        w: Math.max(1.2, Math.min(3.2, wmax * 0.075)),
        col: BKL,
        a: 0.78,
        wob: 0.8,
        taper: 0.2,
        land: 0,
        step: 5,
      });
      pen(g, top.concat(tip), {
        w: Math.max(1, Math.min(2, wmax * 0.04)),
        col: BKD,
        a: 0.85,
        wob: 0.6,
        taper: 0.06,
        land: 0.1,
        step: 5,
      });
      pen(g, bot, {
        w: Math.max(1.4, Math.min(3.6, wmax * 0.075)),
        col: BKD,
        a: 0.95,
        wob: 0.6,
        taper: 0.06,
        land: 0.1,
        step: 5,
      });
    }
    function spur(g, cl) {
      if (cl.twig) return;
      const a = cl.base,
        b = cl.c;
      if (!seen((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + 20))
        return;
      const A = SP(a),
        B = SP(b),
        z = CV.z,
        w0 = 14 * z,
        w1 = 8 * z,
        d = nrm(sub(B, A)),
        n = [-d[1], d[0]];
      const P = [
        add(A, n, w0 / 2),
        add(B, n, w1 / 2),
        add(B, d, w1 * 0.4),
        add(B, n, -w1 / 2),
        add(A, n, -w0 / 2),
      ];
      spot(g, P, BKC, { a: 1, op: 'source-over', mis: 0.5, wob: 0.4, step: 5, tooth: 0.3 });
      const lit = n[0] * LD[0] + n[1] * LD[1] > 0 ? -1 : 1;
      hatch(g, [add(A, n, lit * w0 * 0.5), add(B, n, lit * w1 * 0.5), B, A], {
        noclip: true,
        sp: 3.4,
        ang: 0.95,
        w: 1,
        col: BKD,
        a: 0.5,
        st: 5,
      });
      const rg = [];
      for (let k = 1; k < 4; k++) {
        const t = k / 4,
          c = lerp2(A, B, t),
          w = lerp(w0, w1, t) / 2;
        rg.push([add(c, n, -w), add(add(c, n, w), d, 1.5 * z)]);
      }
      lines(g, rg, { w: 1, col: BKD, a: 0.6, jit: 0.3 });
      pen(g, [P[0], P[1]], { w: 1.2, col: BKD, a: 0.85, wob: 0.3, taper: 0.1 });
      pen(g, [P[3], P[4]], { w: 1.6, col: BKD, a: 0.9, wob: 0.3, taper: 0.1 });
    }
    function stalk(g, a, b, w = 4) {
      if (!seen((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.hypot(b[0] - a[0], b[1] - a[1]) / 2 + 10))
        return;
      const A = SP(a),
        B = SP(b),
        d = sub(B, A),
        n = [-d[1] * 0.12, d[0] * 0.12],
        M = add(lerp2(A, B, 0.5), n);
      const P = spline([A, M, B], false, 6);
      pen(g, P, {
        w: Math.max(1.4, w * CV.z),
        col: [132, 148, 84],
        a: 1,
        taper: 0.15,
        land: 0,
        wob: 0.3,
      });
      pen(
        g,
        P.map((p) => [p[0] + 0.8, p[1] + 0.8]),
        { w: Math.max(0.8, w * CV.z * 0.35), col: [60, 70, 40], a: 0.6, taper: 0.2, land: 0, wob: 0.3 },
      );
    }
    const LEAFG = memo('o-leafg', () => {
      const out = [];
      for (let v = 0; v < 4; v++) {
        const R = rng(6400 + v),
          wmax = 0.22 + 0.06 * R(),
          tp = 0.36 + 0.1 * R(),
          pet = 0.1 + 0.04 * R();
        const hw = (t) => {
          if (t <= pet || t >= 1) return 0;
          const u = (t - pet) / (1 - pet),
            a =
              u < tp
                ? Math.sin(((Math.PI / 2) * u) / tp)
                : Math.cos(((Math.PI / 2) * (u - tp)) / (1 - tp));
          return wmax * Math.pow(Math.max(0, a), u < tp ? 0.62 : 1.35);
        };
        const side = (sd) => {
          const P = [[pet, 0]];
          const nT = 19;
          for (let j = 0; j < nT; j++) {
            const t0 = pet + ((1 - pet) * j) / nT,
              t1 = pet + ((1 - pet) * (j + 1)) / nT;
            P.push([t0 + (t1 - t0) * 0.15, sd * hw(t0 + (t1 - t0) * 0.15) * 0.97]);
            P.push([t0 + (t1 - t0) * 0.8, sd * hw(t0 + (t1 - t0) * 0.8) * 1.03 + sd * 3e-3]);
          }
          P.push([1, 0]);
          return P;
        };
        const up = side(-1),
          dn = side(1),
          outline = up.concat(dn.slice(1, -1).reverse());
        const veins = [];
        for (let j = 0; j < 7; j++) {
          const t = pet + 0.06 + ((1 - pet - 0.18) * j) / 6,
            te = Math.min(0.97, t + 0.17 + 0.03 * j);
          for (const sd of [-1, 1])
            veins.push({
              sd,
              P: [
                [t, 0],
                [lerp(t, te, 0.5), sd * hw(lerp(t, te, 0.5)) * 0.55],
                [te, sd * hw(te) * 0.9],
              ],
            });
        }
        out.push({ outline, up: up.concat([[pet, 0]]), dn: dn.concat([[pet, 0]]), veins, pet, hw });
      }
      return out;
    });
    function leaf(g, lf) {
      const L = lf.L;
      if (!seen(lf.x + Math.cos(lf.a) * L * 0.5, lf.y + Math.sin(lf.a) * L * 0.5, L * 0.6)) return;
      const G = LEAFG[lf.v],
        ca = Math.cos(lf.a),
        sa = Math.sin(lf.a),
        z = CV.z,
        ls = L * z;
      if (ls < 6) return;
      const nx = -sa,
        ny = ca,
        litSide = nx * LD[0] + ny * LD[1] > 0 ? 1 : -1;
      const M = (t, v) => {
        const vv = v * (v * litSide > 0 ? 1 : lf.fold) + lf.curl * t * t;
        return [
          (lf.x + ca * t * L + nx * vv * L - CV.x) * z + CX,
          (lf.y + sa * t * L + ny * vv * L - CV.y) * z + CY,
        ];
      };
      const map = (P) => P.map((p) => M(p[0], p[1]));
      const O = map(G.outline),
        UP = map(G.up),
        DN = map(G.dn),
        litH = litSide < 0 ? UP : DN,
        shH = litSide < 0 ? DN : UP;
      const base0 = lf.under
          ? LFU
          : mixc(mixc(LFC, [160, 184, 96], lf.tone * 0.5), [104, 148, 96], (1 - lf.tone) * 0.3),
        base = lf.far ? mixc(base0, SKYC, 0.3) : base0,
        haze = lf.far ? 0.68 : 1;
      spot(g, O, base, {
        a: 1,
        op: 'source-over',
        mis: Math.min(2, ls * 0.012),
        wob: 0.5,
        step: Math.max(3, ls * 0.03),
        tooth: 0.3,
      });
      if (ls > 20) {
        spot(g, litH, lf.under ? tint(LFU, 0.3) : mixc(LFL, base, 0.25), {
          a: 0.85,
          op: 'source-over',
          mis: 1,
          wob: 0.5,
          step: Math.max(3, ls * 0.03),
          tooth: 0.38,
        });
        hatch(g, shH, {
          noclip: true,
          sp: clamp(3.2 + (90 - ls) * 0.012, 3.2, 3.9),
          ang: lf.a + 1.1 * litSide,
          w: 1,
          col: lf.far ? mixc(LFD, SKYB, 0.3) : LFD,
          a: clamp(0.42 + (ls - 60) * 27e-4, 0.42, 0.5) * haze,
          st: 4,
          jit: 0.4,
        });
      }
      if (ls > 34) {
        const vs = G.veins.map((q) => map(q.P));
        lines(g, vs, {
          w: Math.max(0.8, ls * 55e-4),
          col: lf.under ? [130, 146, 110] : tint(LFL, 0.3),
          a: 0.75,
          jit: 0.25,
        });
        pen(g, [M(0, 0), M(0.5, 0), M(0.97, 0)], {
          w: Math.max(1, ls * 0.01),
          col: tint(LFL, 0.35),
          a: 0.9,
          taper: 0.5,
          land: 0.1,
          wob: 0.3,
        });
      }
      pen(g, close(O), {
        w: Math.max(0.9, Math.min(1.7, ls * 9e-3)) * (lf.far ? 0.85 : 1),
        col: lf.far ? mixc(LFI, SKYB, 0.38) : LFI,
        a: 0.88,
        wob: 0.4,
        taper: 0,
        land: 0.05,
        step: 3,
      });
    }
    function petalOutline(len, wid, seed) {
      const P = [],
        cx = (0.12 + len) / 2,
        rx = (len - 0.12) / 2,
        notch = h01(Math.round(seed * 7), 3, 612) < 0.45;
      for (let i = 0; i < 32; i++) {
        const ph = (i / 32) * TAU,
          cp = Math.cos(ph),
          sp = Math.sin(ph),
          ry = wid * Math.pow(0.5 + 0.5 * cp, 0.55) * (1 + 0.035 * Math.sin(ph * 6 + seed)),
          rr2 = 1 + 0.018 * Math.sin(ph * 3 + seed * 2);
        P.push([
          cx +
            rx * cp * rr2 -
            (notch
              ? 0.04 * Math.exp((-ph * ph) / 0.025) +
                0.04 * Math.exp((-(ph - TAU) * (ph - TAU)) / 0.025)
              : 0),
          ry * sp,
        ]);
      }
      return P;
    }
    const PETAL = memo('o-petal', () => {
      const o = [];
      for (let s = 0; s < 10; s++) {
        const len = 0.98 - 0.04 * h01(s, 1, 610),
          wid = 0.42 + 0.04 * h01(s, 2, 610),
          P = petalOutline(len, wid, s * 1.7),
          R = rng(6500 + s);
        const cx = (0.12 + len) / 2,
          rx = (len - 0.12) / 2,
          amt = 0.35 + 0.65 * h01(s, 4, 610),
          rim = (ph, k) => {
            const cp = Math.cos(ph),
              ry = wid * Math.pow(0.5 + 0.5 * cp, 0.55);
            return [cx + rx * cp * k, ry * Math.sin(ph) * k];
          };
        const band = [],
          edge = [];
        for (let q = 0; q <= 20; q++) band.push(rim(-1.6 + (3.2 * q) / 20, 0.985));
        for (let q = 20; q >= 0; q--) {
          const ph = -1.6 + (3.2 * q) / 20;
          band.push(rim(ph, 0.8 - 0.1 * amt + 0.05 * (noise(ph * 2.2, s, 613) - 0.5) * 2));
        }
        for (let q = 0; q <= 20; q++) edge.push(rim(-1.5 + (3 * q) / 20, 0.99));
        for (let q = 20; q >= 0; q--) {
          const ph = -1.5 + (3 * q) / 20;
          edge.push(rim(ph, 0.93 - 0.03 * amt + 0.02 * (noise(ph * 3, s, 614) - 0.5) * 2));
        }
        const fl = [];
        for (let i = 0; i < 24; i++) {
          const ph = -1.45 + (2.9 * (i + R() * 0.7)) / 24,
            e = rim(ph, 0.95 - 0.08 * R()),
            toward = nrm(sub([0.3, 0], e)),
            L = (0.04 + 0.18 * R() * R()) * amt;
          fl.push([e, add(e, toward, L)]);
        }
        const vs = [];
        for (const v of [-0.55, -0.2, 0.18, 0.52]) {
          const Q = [];
          for (let q = 0; q <= 6; q++) {
            const t = q / 6,
              x = 0.2 + t * (len - 0.3);
            Q.push([
              x,
              v * wid * (0.35 + 0.65 * t) * Math.pow(0.5 + 0.5 * Math.cos(Math.PI * (1 - t)), 0.3),
            ]);
          }
          vs.push(Q.slice(1));
        }
        o.push({ P, fl, vs, band, edge, len, wid, amt });
      }
      return o;
    });
    function blossomMap(o) {
      const c = SP([o.x + (o.dx || 0), o.y + (o.dy || 0)]),
        rs = o.r * CV.z,
        k = Math.cos(o.tilt || 0),
        ta = o.ta || 0,
        ca = Math.cos(ta),
        sa = Math.sin(ta);
      return {
        c,
        rs,
        M: (u, v) => {
          const d = (u * ca + v * sa) * k,
            e = -u * sa + v * ca;
          return [c[0] + (d * ca - e * sa) * rs, c[1] + (d * sa + e * ca) * rs];
        },
      };
    }
    function blossom(g, o) {
      if (!seen(o.x, o.y, o.r * 1.1)) return;
      const { c, rs, M } = blossomMap(o);
      if (rs < 3) return;
      const keep = o.keep ?? 31,
        seed = o.seed || 0,
        rot = o.rot || 0,
        pa = (i) => rot + (i * TAU) / 5 + (h01(i, seed, 611) - 0.5) * 0.14,
        pale = !!o.pale;
      const lw = clamp(rs * 8e-3, 0.8, 2) * (pale ? 0.78 : 1),
        ink = pale ? mixc(PINK_I, SKYB, 0.5) : PINK_I,
        pk = pale ? mixc(PPK, PW, 0.35) : PPK;
      if (rs > 14) {
        const SE = [];
        for (let i = 0; i < 5; i++) {
          const a = pa(i) + TAU / 10,
            d = [Math.cos(a), Math.sin(a)],
            n = [-d[1], d[0]],
            L = keep === 31 ? 0.29 : 0.4,
            wd = keep === 31 ? 0.035 : 0.05;
          SE.push([
            M(d[0] * 0.1 + n[0] * wd * 1.4, d[1] * 0.1 + n[1] * wd * 1.4),
            M(d[0] * L * 0.62 + n[0] * wd, d[1] * L * 0.62 + n[1] * wd),
            M(d[0] * L, d[1] * L),
            M(d[0] * L * 0.62 - n[0] * wd, d[1] * L * 0.62 - n[1] * wd),
            M(d[0] * 0.1 - n[0] * wd * 1.4, d[1] * 0.1 - n[1] * wd * 1.4),
          ]);
        }
        g.beginPath();
        for (const P of SE) pathOf(g, P);
        g.fillStyle = rgb(keep === 31 ? [156, 180, 108] : [132, 160, 90]);
        g.fill();
        if (rs > 40 && keep !== 31)
          lines(g, SE.map(close), { w: lw * 0.7, col: LFI, a: 0.6, jit: 0.2 });
      }
      const pet = [];
      for (let i = 0; i < 5; i++) {
        if (!((keep >> i) & 1)) continue;
        const a = pa(i),
          ca = Math.cos(a),
          sa = Math.sin(a),
          PO = PETAL[(seed + i) % 10];
        const toW = (x, y) => M(x * ca - y * sa, x * sa + y * ca);
        pet.push({ i, a, ca, sa, toW, G: PO, P: PO.P.map((p) => toW(p[0], p[1])) });
      }
      if (rs < 16) {
        g.beginPath();
        for (const p of pet) pathOf(g, p.P);
        g.fillStyle = rgb(PW);
        g.fill();
        lines(
          g,
          pet.map((p) => close(p.P)),
          { w: 0.9, col: ink, a: 0.7, jit: 0.2 },
        );
        dot(g, c[0], c[1], Math.max(1.2, rs * 0.16), [214, 196, 90]);
        return;
      }
      const tn = (x, y) => {
        const dx = (x - c[0]) / rs,
          dy = (y - c[1]) / rs;
        return (dx * LD[0] + dy * LD[1]) * 1.5 + 0.12 - 0.45 * Math.hypot(dx, dy);
      };
      for (const p of pet) {
        spot(g, p.P, PW, {
          a: 1,
          op: 'source-over',
          mis: Math.min(1.5, rs * 8e-3),
          wob: Math.min(0.8, rs * 5e-3),
          step: Math.max(3, rs * 0.05),
          tooth: 0.08,
        });
        if (rs > 26) {
          spot(
            g,
            p.G.band.map((q) => p.toW(q[0], q[1])),
            pk,
            {
              a: (pale ? 0.17 : 0.22) * (0.6 + 0.4 * p.G.amt),
              op: 'source-over',
              mis: Math.min(1.2, rs * 6e-3),
              wob: 0.4,
              step: Math.max(3, rs * 0.05),
              tooth: 0.7,
            },
          );
          spot(
            g,
            p.G.edge.map((q) => p.toW(q[0], q[1])),
            pk,
            {
              a: (pale ? 0.26 : 0.36) * (0.6 + 0.4 * p.G.amt),
              op: 'source-over',
              mis: Math.min(1, rs * 5e-3),
              wob: 0.3,
              step: Math.max(3, rs * 0.04),
              tooth: 0.5,
            },
          );
          lines(
            g,
            p.G.fl.map((s) => [p.toW(s[0][0], s[0][1]), p.toW(s[1][0], s[1][1])]),
            { w: clamp(rs * 8e-3, 0.9, 1.9), col: pk, a: pale ? 0.38 : 0.48, jit: 0.3 },
          );
          hatch(g, p.P, {
            noclip: true,
            sp: clamp(3.2 + (120 - rs) * 8e-3, 3.2, 3.9),
            ang: p.a + 0.5,
            w: clamp(0.9 + (rs - 80) * 25e-4, 0.9, 1),
            col: PSH,
            a: pale ? 0.36 : 0.58,
            st: 3.5,
            jit: 0.35,
            tone: tn,
          });
          spot(
            g,
            [
              p.toW(0.11, -0.03),
              p.toW(0.2, -0.06),
              p.toW(0.25, 0),
              p.toW(0.2, 0.06),
              p.toW(0.11, 0.03),
            ],
            [226, 232, 186],
            { a: 0.7, op: 'source-over', mis: 0, wob: 0.3, step: 4, tooth: 0.4 },
          );
          if (rs > 48)
            lines(
              g,
              p.G.vs.map((Q) => Q.map((q) => p.toW(q[0], q[1]))),
              { w: Math.max(0.6, lw * 0.45), col: mixc(PPK, [168, 150, 162], 0.4), a: 0.5, jit: 0.3 },
            );
        }
        const press = (t) => {
          const ph = t * TAU,
            x = Math.cos(ph),
            y = Math.sin(ph),
            wx = x * p.ca - y * p.sa,
            wy = x * p.sa + y * p.ca;
          return 0.7 + 0.75 * clamp(-(wx * LD[0] + wy * LD[1]));
        };
        pen(g, close(p.P), {
          w: lw * 1.2,
          col: ink,
          a: 0.82,
          wob: Math.min(0.6, rs * 4e-3),
          taper: 0,
          land: 0.05,
          step: Math.max(2.5, rs * 0.03),
          press,
        });
      }
      heart(g, o, c, rs, M, lw);
    }
    function heart(g, o, c, rs, M, lw) {
      const seed = o.seed || 0,
        wi = o.wither || 0,
        R = rng(seed * 331 + 5);
      const cup = [];
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * TAU;
        cup.push(M(Math.cos(a) * 0.17, Math.sin(a) * 0.17));
      }
      spot(g, cup, mixc([206, 212, 116], [150, 130, 70], wi * 0.6), {
        a: 1,
        op: 'source-over',
        mis: 0,
        wob: 0.4,
        step: 4,
        tooth: 0.2,
      });
      if (rs > 40)
        spot(
          g,
          cup.map((p) => lerp2(c, p, 0.55)),
          mixc([182, 196, 96], [130, 120, 70], wi * 0.6),
          { a: 0.9, op: 'source-over', mis: 0, wob: 0.3, step: 4, tooth: 0.2 },
        );
      if (rs < 22) return;
      const fil = [],
        an = [];
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * TAU + R() * 0.2 + (o.rot || 0),
          l = (0.28 + 0.13 * R()) * (1 - 0.4 * wi),
          bend = (R() - 0.5) * 0.28;
        const p0 = M(Math.cos(a) * 0.1, Math.sin(a) * 0.1),
          pm = M(Math.cos(a + bend * 0.5) * l * 0.62, Math.sin(a + bend * 0.5) * l * 0.62),
          p1 = M(Math.cos(a + bend) * l, Math.sin(a + bend) * l);
        fil.push([p0, pm, p1]);
        an.push({ p: p1, a: a + bend });
      }
      lines(g, fil, {
        w: Math.max(0.9, rs * 0.01),
        col: mixc([250, 246, 234], [170, 140, 90], wi),
        a: 1,
        jit: 0.2,
      });
      lines(g, fil, { w: Math.max(0.5, rs * 35e-4), col: [150, 140, 112], a: 0.35, jit: 0.2 });
      const ar = Math.max(1.3, rs * 0.034);
      g.beginPath();
      for (const q of an) {
        g.moveTo(q.p[0] + ar, q.p[1]);
        g.ellipse(q.p[0], q.p[1], ar, ar * 0.64, q.a, 0, TAU);
      }
      g.fillStyle = rgb(mixc([246, 196, 54], [124, 86, 40], wi));
      g.fill();
      if (rs > 60) {
        g.lineWidth = Math.max(0.6, rs * 4e-3);
        g.strokeStyle = rgb([150, 96, 28], 0.75);
        g.stroke();
        g.beginPath();
        an.forEach((q, i) => {
          if (h01(i, seed, 7) < 0.5) return;
          const s = ar * 0.34;
          g.rect(q.p[0] - ar * 0.3 - s / 2, q.p[1] - ar * 0.35 - s / 2, s, s);
        });
        g.fillStyle = rgb(GEL, 0.9);
        g.fill();
      }
      const sty = [];
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * TAU + (o.rot || 0) + 0.3;
        sty.push([
          M(Math.cos(a) * 0.02, Math.sin(a) * 0.02),
          M(Math.cos(a) * 0.12, Math.sin(a) * 0.12),
        ]);
      }
      lines(g, sty, { w: Math.max(1, rs * 0.017), col: [164, 192, 100], a: 1, jit: 0.15 });
      const pol = o.pol || 0;
      for (const s of sty) {
        const e = s[1];
        dot(
          g,
          e[0],
          e[1],
          Math.max(1, rs * 0.021),
          pol > 0 ? mixc([206, 214, 124], POLC, Math.min(1, pol * 1.5)) : [206, 214, 124],
          1,
        );
      }
      if (pol > 0 && rs > 36) {
        g.beginPath();
        for (let i = 0; i < 5; i++) {
          const e = sty[i][1];
          for (let j = 0; j < Math.round(3 + pol * 4); j++) {
            const a = h01(i, j, seed) * TAU,
              d = rs * 0.028 * h01(j, i, seed + 1),
              s = Math.max(1.1, rs * 9e-3);
            g.rect(e[0] + Math.cos(a) * d - s / 2, e[1] + Math.sin(a) * d - s / 2, s, s);
          }
        }
        g.fillStyle = rgb(POLC);
        g.fill();
      }
      if (rs > 60 && !wi) {
        const p = M(-0.07, -0.06);
        dot(g, p[0], p[1], Math.max(1.4, rs * 0.012), GEL, 0.95);
      }
    }
    function bud(g, b, cl) {
      stalk(g, cl.c, [b.x, b.y], 3);
      if (!seen(b.x, b.y, b.r * 1.5)) return;
      const c = SP([b.x, b.y]),
        r = b.r * CV.z * (1 + b.open * 0.35),
        a = b.a,
        d = [Math.cos(a), Math.sin(a)],
        n = [-d[1], d[0]];
      if (r < 2.5) {
        dot(g, c[0], c[1], 2, BUDC);
        return;
      }
      const P = [];
      for (let i = 0; i < 20; i++) {
        const t = (i / 20) * TAU,
          x = Math.cos(t) * r * 1.05,
          y = Math.sin(t) * r * 0.86 * (1 - 0.12 * Math.cos(t));
        P.push([c[0] + d[0] * x + n[0] * y, c[1] + d[1] * x + n[1] * y]);
      }
      spot(g, P, mixc(BUDC, BUDL, b.open), {
        a: 1,
        op: 'source-over',
        mis: Math.min(1.2, r * 0.05),
        wob: 0.3,
        step: 3,
        tooth: 0.25,
      });
      if (r > 7) {
        const tw = [];
        for (let k = 0; k < 4; k++) {
          const s = (k / 4 - 0.4) * 1.6;
          tw.push([
            [c[0] - d[0] * r * 0.8 + n[0] * r * s * 0.5, c[1] - d[1] * r * 0.8 + n[1] * r * s * 0.5],
            [c[0] + n[0] * r * s * 0.7, c[1] + n[1] * r * s * 0.7],
            [
              c[0] + d[0] * r * 0.95 + n[0] * r * s * 0.25,
              c[1] + d[1] * r * 0.95 + n[1] * r * s * 0.25,
            ],
          ]);
        }
        lines(g, tw, { w: Math.max(0.7, r * 0.06), col: BUDD, a: 0.55, jit: 0.2 });
        pen(
          g,
          [
            [c[0] + d[0] * r * 0.1 - n[0] * r * 0.5, c[1] + d[1] * r * 0.1 - n[1] * r * 0.5],
            [c[0] + d[0] * r * 0.6 - n[0] * r * 0.35, c[1] + d[1] * r * 0.6 - n[1] * r * 0.35],
          ],
          { w: Math.max(1, r * 0.12), col: BUDL, a: 0.9, taper: 0.4, wob: 0.2 },
        );
      }
      const SP2 = [];
      for (let k = -2; k <= 2; k++) {
        const s = k * 0.42;
        SP2.push([
          [c[0] - d[0] * r * 1.25, c[1] - d[1] * r * 1.25],
          [c[0] - d[0] * r * 0.55 + n[0] * r * s * 1.3, c[1] - d[1] * r * 0.55 + n[1] * r * s * 1.3],
          [c[0] - d[0] * r * 0.05 + n[0] * r * s * 0.8, c[1] - d[1] * r * 0.05 + n[1] * r * s * 0.8],
        ]);
      }
      g.beginPath();
      for (const s of SP2)
        pathOf(g, [
          s[0],
          s[1],
          s[2],
          [(s[0][0] + s[2][0]) / 2 + n[0] * 0.5, (s[0][1] + s[2][1]) / 2 + n[1] * 0.5],
        ]);
      g.fillStyle = rgb([114, 152, 74]);
      g.fill();
      pen(g, close(P), {
        w: Math.max(0.8, Math.min(1.6, r * 0.07)),
        col: BUDD,
        a: 0.85,
        wob: 0.3,
        taper: 0,
        land: 0.05,
      });
    }
    function apple(g, o) {
      if (!seen(o.x, o.y, o.r * 1.4)) return;
      const c = SP([o.x, o.y]),
        r = o.r * CV.z;
      if (r < 1.5) return;
      const sd = o.stalk,
        A = [-sd[0], -sd[1]],
        pp = [-A[1], A[0]],
        h = o.hang || 0,
        R = rng(o.seed * 13 + 1);
      const P = [];
      for (let i = 0; i < 32; i++) {
        const t = (i / 32) * TAU,
          ux = Math.cos(t),
          uy = Math.sin(t),
          al = ux * A[0] + uy * A[1];
        const q = r * (1 + 0.05 * h * -al - 0.05 * h * al * al + 0.016 * Math.sin(t * 3 + o.seed));
        P.push([c[0] + ux * q, c[1] + uy * q]);
      }
      const body = mixc(APC, APY, (o.ripe ?? 0.4) * 0.5);
      spot(g, P, body, {
        a: 1,
        op: 'source-over',
        mis: Math.min(1.5, r * 0.03),
        wob: 0.4,
        step: Math.max(3, r * 0.12),
        tooth: 0.26,
      });
      g.save();
      g.beginPath();
      pathOf(g, P);
      g.clip();
      const bl = o.blush || 0;
      if (bl > 0 && r > 3) {
        const Bc = add(c, LD, r * 0.36);
        spot(g, ellipse(Bc[0], Bc[1], r * 0.66, r * 0.58, Math.atan2(A[1], A[0]), 18), [236, 140, 90], {
          a: 0.36 * Math.min(1, bl * 1.5),
          op: 'source-over',
          mis: 0,
          wob: 0.5,
          step: Math.max(3, r * 0.1),
          tooth: 0.6,
        });
        const segs = [],
          dk = [];
        for (let i = 0; i < 22; i++) {
          const lam = -1.45 + (2.9 * (i + 0.5)) / 22,
            sl = Math.sin(lam);
          for (let j = 0; j < 9; j++) {
            const f0 = -1.35 + (2.7 * j) / 9,
              f1 = -1.35 + (2.7 * (j + 1)) / 9,
              pt = (f) => add(add(c, A, r * Math.sin(f) * 0.98), pp, r * Math.cos(f) * sl);
            const m = pt((f0 + f1) / 2),
              d = Math.hypot(m[0] - Bc[0], m[1] - Bc[1]) / (r * 0.95),
              pr = bl * clamp(1.25 - d) * 1.45,
              k = h01(i, j, o.seed);
            if (k > pr) continue;
            (k < pr * 0.32 ? dk : segs).push([pt(f0), pt((f0 + f1) / 2), pt(f1)]);
          }
        }
        lines(g, segs, { w: Math.max(1, r * 0.04), col: APR, a: 0.66, jit: 0.25 });
        if (dk.length)
          lines(g, dk, { w: Math.max(1, r * 0.034), col: shade(APR, 0.25), a: 0.6, jit: 0.25 });
      }
      if (r > 5) {
        const tn = (x, y) => (((x - c[0]) * -LD[0] + (y - c[1]) * -LD[1]) / r) * 1.15 - 0.12;
        hatch(g, P, {
          noclip: true,
          sp: Math.max(2.6, r * 0.085),
          ang: 0.95,
          w: Math.max(0.8, r * 0.028),
          col: mixc(body, APD, 0.55),
          a: 0.5,
          st: 3,
          tone: tn,
          jit: 0.3,
        });
      }
      if (r > 12) {
        g.beginPath();
        for (let i = 0; i < Math.round(r * 0.5); i++) {
          const a = R() * TAU,
            q = Math.sqrt(R()) * r * 0.85,
            x = c[0] + Math.cos(a) * q,
            y = c[1] + Math.sin(a) * q,
            s2 = Math.max(1, r * 0.03);
          g.rect(x - s2 / 2, y - s2 / 2, s2, s2);
        }
        g.fillStyle = rgb(mixc(APY, PAPERW, 0.6), 0.85);
        g.fill();
      }
      g.restore();
      const e = add(c, A, r * 0.72 * h),
        es = r * (0.2 - 0.07 * h);
      if (r > 4) {
        const ek = [];
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU + o.seed;
          ek.push([
            add(e, [Math.cos(a) * es * 0.4, Math.sin(a) * es * 0.4 * (1 - 0.5 * h)]),
            add(e, [Math.cos(a) * es * 1.4, Math.sin(a) * es * 1.4 * (1 - 0.5 * h)]),
          ]);
        }
        lines(g, ek, { w: Math.max(0.9, r * 0.04), col: [124, 100, 60], a: 0.75, jit: 0.2 });
        dot(g, e[0], e[1], Math.max(0.9, es * 0.32), [104, 82, 48], 0.85);
        if (h > 0.4)
          pen(
            g,
            [
              add(add(e, pp, -es * 1.3), A, -es * 0.5),
              add(e, A, -es * 0.75),
              add(add(e, pp, es * 1.3), A, -es * 0.5),
            ],
            { w: Math.max(0.8, r * 0.03), col: mixc(body, APD, 0.6), a: 0.7, taper: 0.3, wob: 0.2 },
          );
      }
      if (h > 0.25 && r > 4) {
        const s0 = add(c, sd, r * 0.78),
          s1 = add(add(c, sd, r * 1.3), pp, r * 0.06);
        pen(g, [add(s0, sd, -r * 0.1), s0, s1], {
          w: Math.max(1.4, r * 0.075),
          col: [110, 86, 50],
          taper: 0.25,
          land: 0,
          wob: 0.2,
        });
        pen(
          g,
          [
            add(add(c, sd, r * 0.8), pp, -r * 0.24),
            add(c, sd, r * 0.66),
            add(add(c, sd, r * 0.8), pp, r * 0.24),
          ],
          { w: Math.max(0.8, r * 0.03), col: mixc(body, APD, 0.6), a: 0.75, taper: 0.3, wob: 0.2 },
        );
      }
      if (r > 5) {
        const hx = c[0] + LD[0] * r * 0.5,
          hy = c[1] + LD[1] * r * 0.5;
        spot(g, ellipse(hx, hy, r * 0.13, r * 0.075, -0.62, 12), PAPERW, {
          a: 0.92,
          op: 'source-over',
          mis: 0,
          wob: 0.3,
          step: 3,
          tooth: 0.08,
        });
      }
      pen(g, close(P), {
        w: Math.max(1, Math.min(2.2, r * 0.05)),
        col: [70, 62, 32],
        a: 0.9,
        wob: 0.4,
        taper: 0,
        land: 0.1,
        step: 3,
        press: (t) => {
          const a = t * TAU;
          return 0.6 + 0.8 * clamp(Math.cos(a) * -LD[0] + Math.sin(a) * -LD[1]);
        },
      });
      if (o.glint > 0) {
        const gx = c[0] + LD[0] * r * 0.52,
          gy = c[1] + LD[1] * r * 0.52;
        dot(g, gx, gy, Math.max(1.4, r * 0.055), GEL, 1);
        if (o.glint > 1) {
          const tk = [];
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * TAU + 0.3,
              r0 = r * 0.13,
              r1 = r * (i % 2 ? 0.22 : 0.33);
            tk.push([
              [gx + Math.cos(a) * r0, gy + Math.sin(a) * r0],
              [gx + Math.cos(a) * r1, gy + Math.sin(a) * r1],
            ]);
          }
          lines(g, tk, { w: Math.max(1.1, r * 0.028), col: GEL, a: 1, jit: 0.2 });
        }
      }
    }
    function dew(g, x, y, r) {
      if (r < 2.4) return;
      const sh = [x - LD[0] * r * 0.5, y - LD[1] * r * 0.5];
      dot(g, sh[0], sh[1], r * 0.95, [60, 70, 60], 0.18);
      pen(
        g,
        ellipse(x, y, r, r, 0, 18, Math.atan2(-LD[1], -LD[0]) - 1.5, Math.atan2(-LD[1], -LD[0]) + 1.5),
        {
          w: Math.max(1, r * 0.18),
          col: [40, 56, 46],
          a: 0.75,
          taper: 0.4,
          land: 0,
          wob: 0.15,
          step: 1.5,
        },
      );
      pen(
        g,
        ellipse(
          x,
          y,
          r * 0.62,
          r * 0.62,
          0,
          14,
          Math.atan2(-LD[1], -LD[0]) - 1.1,
          Math.atan2(-LD[1], -LD[0]) + 1.1,
        ),
        { w: Math.max(1, r * 0.16), col: PAPERW, a: 0.9, taper: 0.5, land: 0, wob: 0.15, step: 1.5 },
      );
      pen(g, close(ellipse(x, y, r, r, 0, 18)), {
        w: Math.max(0.7, r * 0.07),
        col: [60, 76, 66],
        a: 0.5,
        taper: 0,
        land: 0,
        wob: 0.1,
        step: 1.5,
      });
      dot(g, x + LD[0] * r * 0.4, y + LD[1] * r * 0.4, Math.max(1.1, r * 0.24), GEL, 1);
    }
    const DEW = memo('o-dew', () => {
      const o = [],
        R = rng(7300);
      WORLD.clusters.forEach((cl, ci) => {
        if (cl.twig || ci > 6) return;
        cl.leaves.forEach((lf, li) => {
          if (h01(ci, li, 73) < 0.45) return;
          const t = 0.45 + 0.3 * R(),
            v = (R() - 0.5) * 0.12;
          o.push({ lf, t, v, r: 4.5 + R() * 3.5 });
        });
      });
      return o;
    });
    function dews(g) {
      for (const d of DEW) {
        const lf = d.lf,
          L = lf.L,
          ca = Math.cos(lf.a),
          sa = Math.sin(lf.a),
          nx = -sa,
          ny = ca,
          x = lf.x + ca * d.t * L + nx * d.v * L,
          y = lf.y + sa * d.t * L + ny * d.v * L;
        if (!seen(x, y, d.r)) continue;
        const p = SP([x, y]);
        dew(g, p[0], p[1], d.r * CV.z);
      }
    }
    function specimen(g, b, nd) {
      const f = Math.round(b * 16),
        pr = 1 - clamp((f - 746 + 2) / 6);
      if (pr <= 0) return;
      const v = VISIT[0],
        c = SP([v.x + nd[0], v.y + nd[1]]),
        rs = v.r * CV.z * 1.04;
      const P = [];
      for (let i = 0; i <= 72; i++) {
        const a = -1.9 + (TAU * pr * i) / 72;
        P.push([c[0] + Math.cos(a) * rs, c[1] + Math.sin(a) * rs]);
      }
      pencil(g, P, { a: 0.3, col: PENCIL, w: 1.3, over: 0 });
      for (let i = 0; i < 5; i++) {
        const a = v.rot + (i * TAU) / 5 + (h01(i, v.seed, 611) - 0.5) * 0.14;
        pencil(g, [add(c, dir(a), rs * 0.24), add(c, dir(a), rs * (0.24 + 0.82 * pr))], {
          a: 0.26,
          col: PENCIL,
          w: 1.1,
          over: 4,
          double: false,
        });
      }
      if (pr >= 1) cross(g, c[0], c[1], 7, { a: 0.32, col: PENCIL, w: 1.2 });
    }
    const RIPE = [
      { ons: [44, 45], n: [3, 2] },
      { ons: [47, 48.5, 49], n: [2, 2, 1] },
      { ons: [50, 51, 52], n: [2, 2, 1] },
      { ons: [53, 54], n: [3, 2] },
      { ons: ROLL.slice(0, 5), n: [1, 1, 1, 1, 1] },
    ];
    const PETALGO = memo('o-petalgo', () =>
      RIPE.map((rp, k) => {
        const order = [0, 2, 4, 1, 3].map((i) => (i + k) % 5),
          t = new Array(5);
        let j = 0;
        rp.ons.forEach((b, oi) => {
          for (let q = 0; q < rp.n[oi]; q++) t[order[j++]] = fOn(b) / 16;
        });
        return t;
      }),
    );
    function bloomState(k, b) {
      const st = { keep: 31, pol: 0, wither: 0, fruit: 0, blush: 0, glint: 0, hang: 0, ripe: 0 };
      const b0 = BAR(k + 1);
      if (b >= b0 + 0.3) st.pol = clamp((b - b0 - 0.3) / 0.6);
      if (k < RIPE.length) {
        const rp = RIPE[k],
          go = PETALGO[k];
        for (let i = 0; i < 5; i++) if (b >= go[i] - 1e-6) st.keep &= ~(1 << i);
        const first = fOn(rp.ons[0]) / 16;
        if (b >= first) {
          const n = rp.ons.length;
          let lv = 0;
          if (k === 4) lv = easeOut(clamp((b - first) / 2.6));
          else
            rp.ons.forEach((ob, j) => {
              const t = fOn(ob) / 16;
              if (b >= t) lv = Math.max(lv, lerp(j / n, (j + 1) / n, easeOut(clamp((b - t) / 0.4))));
            });
          st.fruit = lv;
          st.wither = clamp((b - first) / 1.2);
          const last = fOn(rp.ons[n - 1]) / 16,
            nextDown = k === 4 ? 59 : BAR(k + 6);
          st.blush =
            k === 4
              ? smooth(clamp((b - first - 0.6) / 2.2))
              : smooth(clamp((b - last + 0.2) / (nextDown - last + 0.2)));
          st.hang = smooth(clamp((lv - 0.2) / 0.8));
          st.ripe = clamp(lv * 0.7 + st.blush * 0.3);
          if (k < 4 && b >= nextDown - 1e-6) {
            const df = Math.round((b - nextDown) * 16);
            st.glint = df < 4 ? 2 : 1;
          }
        }
      }
      return st;
    }
    const FALL = memo('o-fall', () => {
      const o = [];
      PETALGO.forEach((go, k) => {
        const v = VISIT[k];
        for (let i = 0; i < 5; i++) {
          const R2 = rng(7e3 + k * 11 + i),
            a = v.rot + (i * TAU) / 5 + (h01(i, v.seed, 611) - 0.5) * 0.14;
          o.push({
            k,
            i,
            t0: go[i],
            x0: v.x + Math.cos(a) * v.r * 0.58,
            y0: v.y + Math.sin(a) * v.r * 0.58,
            a0: a,
            sz: v.r * (0.66 + 0.12 * R2()),
            dx: Math.cos(a) * (30 + R2() * 40),
            vx: 30 + R2() * 80,
            vy: 88 + R2() * 86,
            sw: 18 + R2() * 46,
            w1: 1.8 + R2() * 1.8,
            ph: R2() * TAU,
            spin: (R2() < 0.5 ? -1 : 1) * (0.5 + R2() * 1.1),
            tw: 1.4 + R2() * 1.8,
            tp: R2() * TAU,
            seed: (v.seed + i) % 10,
          });
        }
      });
      const R = rng(7100);
      for (let j = 0; j < 7; j++) {
        const t0 = 34.8 + j * 3.3 + R() * 1.2;
        o.push({
          k: -1,
          t0,
          x0: null,
          a0: R() * TAU,
          sz: 50 + R() * 16,
          vx: 66 + R() * 40,
          vy: 92 + R() * 36,
          sw: 28 + R() * 28,
          w1: 2 + R() * 1.2,
          ph: R() * TAU,
          spin: (R() < 0.5 ? -1 : 1) * (0.6 + R() * 0.8),
          tw: 1.6 + R() * 1.2,
          tp: R() * TAU,
          seed: j % 10,
          fx: 0.06 + 0.88 * R(),
        });
      }
      return o;
    });
    function fallPos(P, b) {
      const tau = b - P.t0;
      if (tau < 0) return null;
      let x0 = P.x0,
        y0 = P.y0;
      if (x0 === null) {
        const C = camAt(P.t0),
          vw = W / C.z;
        x0 = C.x - vw / 2 + P.fx * vw;
        y0 = C.y - H / 2 / C.z - 40;
      }
      const lift = P.k >= 0 ? Math.min(1, tau / 0.2) : 1,
        fall = (tau * tau) / (tau + 0.5);
      const x =
        x0 +
        P.vx * tau +
        (P.dx || 0) * tau +
        P.sw * (Math.sin(P.w1 * tau + P.ph) - Math.sin(P.ph)) +
        (P.k >= 0 ? Math.cos(P.a0) * 14 * lift : 0);
      const y = y0 + P.vy * fall + (P.k >= 0 ? Math.sin(P.a0) * 14 * lift - 10 * lift : 0);
      return { x, y, a: P.a0 + P.spin * tau, t: Math.cos(P.tw * tau + P.tp), tau };
    }
    function fallingPetal(g, P, b) {
      const q = fallPos(P, b);
      if (!q) return;
      if (!seen(q.x, q.y, P.sz)) return;
      const c = SP([q.x, q.y]),
        s = P.sz * CV.z,
        G = PETAL[P.seed],
        ca = Math.cos(q.a),
        sa = Math.sin(q.a),
        k = Math.max(0.16, Math.abs(q.t)),
        back = q.t < 0;
      const map = (p) => {
        const x = (p[0] - 0.55) * s,
          y = p[1] * s * k;
        return [c[0] + x * ca - y * sa, c[1] + x * sa + y * ca];
      };
      const pts = G.P.map(map);
      spot(g, pts, back ? mixc(PW, PPK, 0.45) : PW, {
        a: 1,
        op: 'source-over',
        mis: 0.6,
        wob: 0.3,
        step: Math.max(3, s * 0.06),
        tooth: 0.15,
      });
      if (s > 22 && !back)
        lines(
          g,
          G.fl.filter((_, i) => i % 2 === 0).map((sg) => sg.map(map)),
          { w: clamp(s * 0.012, 1, 1.8), col: PPK, a: 0.6, jit: 0.3 },
        );
      pen(g, close(pts), {
        w: clamp(s * 0.012, 0.8, 1.5),
        col: PINK_I,
        a: 0.8,
        wob: 0.3,
        taper: 0,
        land: 0.05,
      });
    }
    const D_HEAD = 0.42 * BEE_S;
    const PROG = memo('o-prog', () => {
      const o = [];
      for (let k = 0; k < 8; k++) {
        const v = VISIT[k],
          F = [v.x, v.y];
        const prev = k ? [VISIT[k - 1].x, VISIT[k - 1].y] : null;
        const phL =
          k === 0
            ? 1.22 + Math.PI / 2
            : Math.atan2(prev[1] - F[1], prev[0] - F[0]) +
              [0, -0.18, 0.2, -0.12, 0.15, -0.2, 0.16, -0.1][k];
        let phE;
        if (k < 7) {
          const nx = [VISIT[k + 1].x, VISIT[k + 1].y];
          phE = Math.atan2(F[1] - nx[1], F[0] - nx[0]) + [-0.25, 0.3, -0.2, 0.28, -0.3, 0.22, -0.25][k];
        } else phE = Math.atan2(0.8, 0.62);
        let dph = wrapA(phE - phL);
        if (Math.abs(dph) < 0.7) dph += dph >= 0 ? 0.9 : -0.9;
        const b0 = BAR(k + 1),
          ons = FLUTE.concat(VIOLIN)
            .filter(
              (b, i, a) => a.indexOf(b) === i && b > b0 + 0.01 && b < (k < 7 ? b0 + 2.3 : b0 + 2.95),
            )
            .sort((a, b) => a - b);
        const steps = ons.length ? ons.slice(0, 2) : [b0 + 1];
        o.push({ k, F, phL, dph, b0, steps, dip: [0.012, 0.05] });
      }
      for (let k = 0; k < 7; k++) {
        const A = o[k],
          B = o[k + 1],
          phE = A.phL + A.dph,
          P0 = add(A.F, dir(phE), D_HEAD),
          h0 = dir(phE + Math.PI),
          P3 = add(B.F, dir(B.phL), D_HEAD),
          h3 = dir(B.phL + Math.PI);
        const L = Math.hypot(P3[0] - P0[0], P3[1] - P0[1]);
        A.hop = { P0, P1: add(P0, h0, L * 0.5), P2: add(P3, h3, -L * 0.42), P3 };
      }
      return o;
    });
    function workPose(A, b) {
      let ph = A.phL,
        walk = -1;
      A.steps.forEach((sb, j) => {
        const t0 = fOn(sb) / 16,
          du = A.k < 7 ? Math.max(0.25, Math.min(0.5, A.b0 + 2.32 - t0)) : 0.5;
        if (b >= t0) {
          const u = clamp((b - t0) / du);
          ph = A.phL + A.dph * lerp(j / A.steps.length, (j + 1) / A.steps.length, smooth(u));
          if (u < 1) walk = b - t0;
        }
      });
      const lastStep = fOn(A.steps[A.steps.length - 1]) / 16,
        gS = Math.max(lastStep + 0.5, A.b0 + 1.25),
        gE = gS + 0.6;
      return { ph, walk, groom: b >= gS && b < gE && walk < 0, gS, gE };
    }
    function beeAt(b) {
      const f2 = Math.round(b * 16);
      if (b >= 56) {
        const A2 = PROG[7],
          T2 = workPose(A2, b);
        if (f2 < LIFTF) {
          const c2 = add(A2.F, dir(T2.ph), D_HEAD),
            open = clamp((f2 - 896) / 6);
          return {
            x: c2[0],
            y: c2[1],
            s: BEE_S,
            rot: T2.ph - Math.PI / 2,
            wings: 0.15 + 0.55 * open,
            legs: 'stand',
            tongue: 0,
            k: 7,
          };
        }
        return homeAt(b);
      }
      const k = Math.min(7, Math.floor((b - 32) / 3)),
        A = PROG[k],
        bf = f2 - Math.round(A.b0 * 16);
      if (k < 7 && bf >= HOPF) {
        const H2 = A.hop,
          t = (bf - HOPF + 1) / 10,
          u = smooth(t),
          p = bez(H2.P0, H2.P1, H2.P2, H2.P3, u),
          tg = bezT(H2.P0, H2.P1, H2.P2, H2.P3, u);
        return {
          x: p[0],
          y: p[1],
          s: BEE_S * (1 + 0.14 * Math.sin(Math.PI * t)),
          rot: Math.atan2(tg[1], tg[0]) + Math.PI / 2,
          beat: (f2 * 0.37) % 1,
          fly: true,
          k,
        };
      }
      const T = workPose(A, b),
        c = add(A.F, dir(T.ph), D_HEAD);
      const o = { x: c[0], y: c[1], s: BEE_S, rot: T.ph - Math.PI / 2, on: k, k };
      if (bf < 2) {
        o.beat = (f2 * 0.37) % 1;
        o.legs = 'stand';
        o.touch = true;
        return o;
      }
      o.wings = bf < 8 ? [0.62, 0.62, 0.34, 0.12][bf >> 1] : 0;
      o.legs = T.walk >= 0 ? 'walk' : T.groom ? 'groom' : 'stand';
      o.legPhase = T.walk >= 0 ? T.walk * 2.6 : T.groom ? (b - T.gS) * 2.2 : 0.15 * k;
      const tIn = clamp((bf - 4) / 6),
        tOut = k < 7 ? clamp((bf - 34) / 4) : 0;
      o.tongue = Math.max(0, tIn - tOut) * (T.groom ? 0.3 : 1);
      o.headTurn = T.groom ? 0 : 0.1 * Math.sin(b * 7.3 + k) * o.tongue;
      if (k < 7 && bf >= 34) o.wings = 0.08 + (0.1 * (bf - 34)) / 4;
      return o;
    }
    const HOME = memo('o-home', () => {
      const A = PROG[7],
        ph = A.phL + A.dph,
        P0 = add(A.F, dir(ph), D_HEAD);
      return { P0, P1: add(P0, dir(ph + Math.PI), 300), P2: [930, 720], P3: [-40, 620] };
    });
    function homeAt(b) {
      const f2 = Math.round(b * 16);
      if (f2 >= GONEF) return null;
      const H2 = HOME,
        t = clamp((f2 - LIFTF + 2) / (GONEF - LIFTF)),
        u = easeIO(t) * 0.85 + t * 0.15,
        p = bez(H2.P0, H2.P1, H2.P2, H2.P3, u),
        tg = bezT(H2.P0, H2.P1, H2.P2, H2.P3, Math.max(0.02, u));
      return {
        x: p[0],
        y: p[1],
        s: BEE_S * lerp(1.06, 0.82, t),
        rot: Math.atan2(tg[1], tg[0]) + Math.PI / 2,
        beat: (f2 * 0.37) % 1,
        fly: true,
        home: true,
        k: 8,
      };
    }
    function loads(b) {
      let dust = 0.06,
        pol = 0.04;
      for (let k = 0; k < 8; k++) {
        const A = PROG[k];
        if (b < A.b0) break;
        dust = 0.06 + (0.44 * (k + clamp((b - A.b0) / 0.6))) / 8;
        const T = workPose(A, b);
        pol = 0.04 + 0.12 * k + 0.12 * clamp((b - T.gS) / (T.gE - T.gS));
      }
      if (b >= 55) pol = Math.max(pol, lerp(0.96, 1, clamp(b - 55)));
      return {
        dust: Math.min(0.5, dust),
        pollen: clamp(pol),
        pollenScale: lerp(1.3, 1.7, clamp((b - 32) / 24)),
      };
    }
    function drawHer(g, b) {
      const P = beeAt(b);
      if (!P) return;
      const L = loads(b),
        s = P.s * CV.z,
        c = SP([P.x, P.y]);
      const o = {
        x: c[0],
        y: c[1],
        s,
        rot: P.rot,
        detail: Math.max(clamp((s - 60) / 420), 0.32),
        dust: L.dust,
        dustCol: POLC,
        pollen: L.pollen,
        pollenCol: POLC,
        pollenScale: L.pollenScale,
        antL: 0.18 + 0.22 * Math.sin(b * 2.1 + P.k),
        antR: 0.3 - 0.2 * Math.sin(b * 1.7 + P.k),
      };
      if (P.fly) {
        o.beat = P.beat;
        o.legs = 'tuck';
        o.shadow = false;
      } else if (P.touch) {
        o.beat = P.beat;
        o.legs = 'stand';
        o.shadow = false;
      } else {
        Object.assign(o, {
          wings: P.wings,
          legs: P.legs,
          legPhase: P.legPhase,
          tongue: P.tongue,
          headTurn: P.headTurn,
        });
        const wx = 0.05,
          wy = 0.07,
          cr = Math.cos(P.rot),
          sr = Math.sin(P.rot);
        o.shadowOff = [wx * cr + wy * sr, -wx * sr + wy * cr];
        o.shadowA = 0.9;
        o.shadowCol = [104, 98, 140];
      }
      drawBee(g, o);
    }
    function nodOf(k, b) {
      const A = PROG[k],
        bf = Math.round((b - A.b0) * 16);
      if (bf < 0 || bf >= 8) return [0, 0];
      const q = [1, 0.55, 0.22, 0.06][bf >> 1],
        v = VISIT[k];
      return [v.r * A.dip[0] * q, v.r * A.dip[1] * q];
    }
    function route(g, b) {
      const f2 = Math.round(b * 16);
      for (let k = 0; k < 7; k++) {
        const A = PROG[k],
          bf = f2 - Math.round(A.b0 * 16);
        if (bf < 32) continue;
        const H2 = A.hop,
          pr = clamp((bf - 32 + 2) / 6),
          n = 36,
          P = [];
        for (let i = 0; i <= n; i++) P.push(SP(bez(H2.P0, H2.P1, H2.P2, H2.P3, i / n)));
        const segs = [];
        for (let i = 0; i < n * pr; i++) if (i % 3 !== 2) segs.push([P[i], P[i + 1]]);
        const fresh = bf < 64;
        lines(g, segs, { w: fresh ? 1.9 : 1.3, col: PENCIL, a: fresh ? 0.72 : 0.34, jit: 0.4 });
        if (bf < 56) {
          const v = VISIT[k + 1],
            e = SP([v.x, v.y]);
          compass(g, e[0], e[1], Math.max(14, v.r * 0.32 * CV.z), {
            a: 0.6 * clamp((bf - 34) / 4),
            col: PENCIL,
            cs: 6,
            w: 1.6,
          });
        }
      }
      if (f2 >= 896) {
        const H2 = HOME,
          pr = clamp((f2 - 896 + 2) / 10),
          P = [];
        for (let i = 0; i <= 30; i++) P.push(SP(bez(H2.P0, H2.P1, H2.P2, H2.P3, i / 30)));
        const segs = [];
        for (let i = 0; i + 1 < P.length * pr; i += 2) segs.push([P[i], P[i + 1]]);
        lines(g, segs, { w: 1.3, col: PENCIL, a: 0.4, jit: 0.4 });
        if (pr >= 1) {
          const e = P[P.length - 1],
            q = P[P.length - 3],
            a = Math.atan2(e[1] - q[1], e[0] - q[0]);
          for (const sd of [-1, 1])
            pencil(g, [e, [e[0] - Math.cos(a + sd * 0.45) * 16, e[1] - Math.sin(a + sd * 0.45) * 16]], {
              a: 0.55,
              over: 0,
              double: false,
            });
        }
      }
    }
    const INS = { x: 292, y: 262, r: 182 };
    const IG = memo('o-ins', () => {
      const mir = (P) => P.map((p) => [-p[0], p[1]]);
      const oL = spline(
        [
          [-0.44, -0.1],
          [-0.465, -0.02],
          [-0.44, 0.12],
          [-0.37, 0.28],
          [-0.27, 0.43],
          [-0.16, 0.55],
          [-0.085, 0.62],
          [-0.06, 0.68],
        ],
        false,
        4,
      );
      const iL = spline(
        [
          [-0.34, -0.1],
          [-0.31, -0.045],
          [-0.25, -4e-3],
          [-0.16, 0.026],
          [-0.07, 0.044],
          [0, 0.05],
        ],
        false,
        4,
      );
      const flesh = [[-0.34, -0.1]].concat(oL, mir(oL).reverse(), mir(iL), iL.slice(0, -1).reverse());
      const cupLine = iL.concat(mir(iL).reverse().slice(1));
      const loc = (sd) => ellipse(sd * 0.132, 0.31, 0.066, 0.132, sd * 0.16, 28);
      const core = ellipse(0, 0.31, 0.235, 0.19, 0, 40);
      const ovules = [];
      for (const sd of [-1, 1])
        for (const [x, y, r] of [
          [0.118, 0.255, -0.5],
          [0.142, 0.362, -0.25],
        ])
          ovules.push({ c: [sd * x, y], P: ellipse(sd * x, y, 0.03, 0.047, sd * r, 18), sd });
      const styleL = spline(
          [
            [-0.03, 0.05],
            [-0.04, -0.15],
            [-0.075, -0.38],
            [-0.118, -0.6],
          ],
          false,
          6,
        ),
        styleC = [
          [0, 0.05],
          [0, -0.3],
          [0, -0.655],
        ];
      const band = (P, w0, w1) => {
        const L = [],
          R = [];
        for (let i = 0; i < P.length; i++) {
          const n = normalAt(P, i),
            w = lerp(w0, w1, i / (P.length - 1)) / 2;
          L.push([P[i][0] + n[0] * w, P[i][1] + n[1] * w]);
          R.push([P[i][0] - n[0] * w, P[i][1] - n[1] * w]);
        }
        return L.concat(R.reverse());
      };
      const styles = [
        band(styleL, 0.05, 0.034),
        band(resample(styleC, 0.04), 0.05, 0.034),
        band(mir(styleL), 0.05, 0.034),
      ];
      const fused = [
        [-0.052, 0.05],
        [-0.048, -0.12],
        [0.048, -0.12],
        [0.052, 0.05],
      ];
      const stig = [
        { c: [-0.122, -0.622], a: -0.45 },
        { c: [0, -0.68], a: 0 },
        { c: [0.122, -0.622], a: 0.45 },
      ].map((s) => ({ ...s, P: ellipse(s.c[0], s.c[1], 0.046, 0.03, s.a, 16) }));
      const stamens = [];
      for (const sd of [-1, 1])
        for (const [f, an, ar] of [
          [
            [
              [-0.335, -0.11],
              [-0.37, -0.27],
              [-0.42, -0.44],
            ],
            [-0.432, -0.484],
            -0.35,
          ],
          [
            [
              [-0.3, -0.11],
              [-0.29, -0.3],
              [-0.27, -0.46],
            ],
            [-0.266, -0.505],
            0.1,
          ],
        ]) {
          stamens.push({
            f: spline(sd > 0 ? mir(f) : f, false, 5),
            a: ellipse(sd > 0 ? -an[0] : an[0], an[1], 0.032, 0.058, sd > 0 ? -ar : ar, 16),
          });
        }
      const petals = [];
      for (const sd of [-1, 1]) {
        const up = [
            [-0.44, -0.115],
            [-0.6, -0.16],
            [-0.78, -0.21],
            [-0.965, -0.275],
          ],
          dn = [
            [-0.44, -0.09],
            [-0.6, -0.124],
            [-0.78, -0.168],
            [-0.975, -0.232],
          ],
          P = spline(up, false, 4).concat(spline(dn, false, 4).reverse());
        petals.push(sd > 0 ? mir(P) : P);
      }
      const sepals = [];
      for (const sd of [-1, 1]) {
        const P = spline(
          [
            [-0.455, -0.075],
            [-0.6, 0],
            [-0.735, 0.115],
            [-0.58, 0.06],
            [-0.452, 0],
          ],
          true,
          4,
        );
        sepals.push(sd > 0 ? mir(P) : P);
      }
      const stalk2 = [
        [-0.06, 0.68],
        [-0.054, 1.08],
        [0.054, 1.08],
        [0.06, 0.68],
      ];
      const vb = [
          [-0.07, 0.66],
          [-0.2, 0.5],
          [-0.31, 0.31],
          [-0.38, 0.12],
          [-0.4, -0.08],
        ],
        vasc = [spline(vb, false, 4), spline(mir(vb), false, 4)];
      const path = spline(
        [[-0.122, -0.638]].concat(resample(styleL.slice().reverse(), 0.06).slice(1), [
          [-0.04, 0.1],
          [-0.07, 0.17],
          [-0.094, 0.208],
          [-0.104, 0.222],
        ]),
        false,
        5,
      );
      const tube = path.map((p, i) => [p[0] + 4e-3 * Math.sin(i * 0.9), p[1]]);
      return {
        flesh,
        cupLine,
        loc,
        core,
        ovules,
        styles,
        fused,
        stig,
        stamens,
        petals,
        sepals,
        stalk: stalk2,
        vasc,
        path,
        tube,
        grain: [-0.124, -0.664],
        gr: 0.038,
      };
    });
    function tangents(c1, c2) {
      const dx = c2[0] - c1[0],
        dy = c2[1] - c1[1],
        d = Math.hypot(dx, dy);
      if (d <= Math.abs(c2[2] - c1[2]) + 1) return [];
      const base = Math.atan2(dy, dx),
        al = Math.acos((c1[2] - c2[2]) / d),
        o = [];
      for (const s of [-1, 1]) {
        const a = base + s * al;
        o.push([
          [c1[0] + Math.cos(a) * c1[2], c1[1] + Math.sin(a) * c1[2]],
          [c2[0] + Math.cos(a) * c2[2], c2[1] + Math.sin(a) * c2[2]],
        ]);
      }
      return o;
    }
    function inset(g, b) {
      const f = Math.round(b * 16),
        F0 = fOn(35.5);
      if (f < F0 || f >= fOn(47)) return;
      const FC0 = 734,
        FC1 = 746;
      const pDet = clamp((f - F0 + 2) / 8) * (1 - clamp((f - FC1 + 2) / 6));
      const pLead = clamp((f - F0 - 4 + 2) / 8);
      const pCirc = clamp((f - F0 - 8 + 2) / 8);
      const pInk = clamp((f - F0 - 16 + 2) / 8) * (1 - clamp((f - 726 + 2) / 8));
      const v = VISIT[0],
        hc = SP([v.x, v.y]),
        dr = Math.max(22, v.r * 0.36 * CV.z);
      const back = f >= FC0 ? smooth(clamp((f - FC0 + 2) / (FC1 - FC0))) : 0,
        I = [lerp(INS.x, hc[0], back), lerp(INS.y, hc[1], back), lerp(INS.r, dr, back)];
      if (pDet > 0) {
        const a0 = -2.2,
          P = [];
        for (let i = 0; i <= 40; i++) {
          const a = a0 + (TAU * 1.04 * pDet * i) / 40;
          P.push([hc[0] + Math.cos(a) * dr, hc[1] + Math.sin(a) * dr]);
        }
        pencil(g, P, { a: 0.62, col: PENCIL, w: 1.5, over: 0 });
      }
      if (pLead > 0 && back < 0.99)
        for (const L of tangents([hc[0], hc[1], dr], I))
          pencil(g, [L[0], lerp2(L[0], L[1], pLead)], {
            a: 0.55,
            col: PENCIL,
            w: 1.4,
            over: pLead < 1 ? 0 : 6,
          });
      if (pCirc <= 0 || back >= 0.99) return;
      const aIn = Math.atan2(hc[1] - I[1], hc[0] - I[0]),
        sweep = TAU * pCirc,
        W2 = [[I[0], I[1]]];
      for (let i = 0; i <= 48; i++) {
        const a = aIn + (sweep * i) / 48;
        W2.push([I[0] + Math.cos(a) * I[2], I[1] + Math.sin(a) * I[2]]);
      }
      spot(g, pCirc >= 1 ? ellipse(I[0], I[1], I[2], I[2], 0, 64) : W2, PAPERW, {
        a: 1,
        op: 'source-over',
        mis: 0,
        wob: 0.8,
        step: 8,
        tooth: 0.06,
      });
      pencil(g, pCirc >= 1 ? close(ellipse(I[0], I[1], I[2], I[2], 0, 64)) : W2.slice(1), {
        a: 0.7,
        col: PENCIL,
        w: 1.6,
        over: 0,
      });
      if (pInk <= 0) return;
      const late = clamp((pInk - 0.82) / 0.18);
      const G = IG,
        M = (p) => [I[0] + p[0] * I[2], I[1] + p[1] * I[2]],
        MP = (P) => P.map(M);
      g.save();
      g.beginPath();
      pathOf(g, ellipse(I[0], I[1], I[2] - 1, I[2] - 1, 0, 64));
      g.clip();
      const part = (a, b2) => clamp((pInk - a) / (b2 - a));
      const p1 = part(0, 0.45);
      if (p1 > 0.3) {
        spot(g, MP(G.stalk), [196, 210, 140], {
          a: 1,
          op: 'source-over',
          mis: 0.6,
          wob: 0.4,
          step: 4,
          tooth: 0.2,
        });
        spot(g, MP(G.flesh), [226, 232, 190], {
          a: 1,
          op: 'source-over',
          mis: 0.8,
          wob: 0.4,
          step: 4,
          tooth: 0.18,
        });
        spot(g, MP(G.core), [214, 222, 172], {
          a: 1,
          op: 'source-over',
          mis: 0,
          wob: 0.3,
          step: 3,
          tooth: 0.2,
        });
        stipple(g, MP(G.flesh), () => 0.32, {
          sp: 4.2,
          r: 1.2,
          col: [150, 170, 110],
          a: 0.55,
          k: 6601,
        });
        hatch(g, MP(G.flesh), {
          sp: 3.4,
          ang: 0.95,
          w: 1,
          col: [120, 146, 88],
          a: 0.42,
          st: 3,
          tone: (x, y) => ((x - I[0]) / I[2]) * 1.7 + ((y - I[1]) / I[2]) * 0.6 - 0.05,
        });
        lines(
          g,
          [
            MP([
              [-0.025, 0.7],
              [-0.022, 1.05],
            ]),
            MP([
              [0.025, 0.7],
              [0.022, 1.05],
            ]),
          ],
          { w: 1, col: [120, 146, 88], a: 0.6, jit: 0.2 },
        );
        for (const sd of [-1, 1])
          spot(g, MP(G.loc(sd)), PAPERW, {
            a: 1,
            op: 'source-over',
            mis: 0,
            wob: 0.3,
            step: 3,
            tooth: 0,
          });
      }
      pen(g, close(MP(G.flesh)), {
        w: 1.8,
        col: INK,
        a: 0.9,
        prog: p1,
        wob: 0.4,
        step: 3,
        taper: 0,
        land: 0.1,
      });
      pen(g, MP(G.stalk.slice(0, 2)), { w: 1.5, col: INK, a: 0.85, prog: p1 });
      pen(g, MP(G.stalk.slice(2)), { w: 1.5, col: INK, a: 0.85, prog: p1 });
      const p2 = part(0.2, 0.6);
      if (p2 > 0) {
        pen(g, close(MP(G.core)), { w: 1.2, col: [120, 124, 70], a: 0.75, prog: p2, wob: 0.3 });
        for (const sd of [-1, 1])
          pen(g, close(MP(G.loc(sd))), { w: 1.5, col: INK, a: 0.85, prog: p2, wob: 0.3 });
        for (const V of G.vasc) lines(g, [MP(V)], { w: 1, col: [120, 150, 80], a: 0.5 * p2, jit: 0.2 });
        const fert = f >= 704;
        for (const ov of G.ovules) {
          const hit = fert && ov.sd < 0 && ov.c[1] < 0.3;
          if (p2 > 0.5)
            spot(g, MP(ov.P), hit ? [214, 206, 96] : [246, 236, 206], {
              a: 1,
              op: 'source-over',
              mis: 0,
              wob: 0.2,
              step: 2,
              tooth: 0.1,
            });
          pen(g, close(MP(ov.P)), { w: 1.3, col: INK, a: 0.85, prog: p2, wob: 0.2 });
          lines(g, [[M(ov.c), M([ov.sd * 0.045, ov.c[1] + 0.01])]], {
            w: 1.1,
            col: INK,
            a: 0.6 * p2,
            jit: 0.1,
          });
          if (hit) {
            const e = M([ov.c[0] + 4e-3, ov.c[1] + 4e-3]);
            dot(g, e[0], e[1], 2.4, [120, 110, 40], 0.9);
          }
        }
      }
      const p3 = part(0.4, 0.8);
      if (p3 > 0.3) {
        spot(g, MP(G.fused), [188, 210, 136], {
          a: 1,
          op: 'source-over',
          mis: 0,
          wob: 0.2,
          step: 3,
          tooth: 0.15,
        });
        for (const S of G.styles)
          spot(g, MP(S), [190, 212, 138], {
            a: 1,
            op: 'source-over',
            mis: 0.4,
            wob: 0.2,
            step: 3,
            tooth: 0.15,
          });
        for (const s of G.stig)
          spot(g, MP(s.P), [214, 214, 104], {
            a: 1,
            op: 'source-over',
            mis: 0,
            wob: 0.2,
            step: 2,
            tooth: 0.1,
          });
      }
      for (const S of G.styles)
        pen(g, close(MP(S)), { w: 1.3, col: [70, 90, 46], a: 0.9, prog: p3, wob: 0.25, step: 2.5 });
      for (const s of G.stig) {
        pen(g, close(MP(s.P)), { w: 1.2, col: [90, 96, 40], a: 0.9, prog: p3, wob: 0.2 });
        if (p3 >= 1) {
          const pp = [];
          for (let i = 0; i < 7; i++) {
            const a = s.a - Math.PI / 2 + (i / 6 - 0.5) * 2.2,
              e = M([s.c[0] + Math.cos(a) * 0.046, s.c[1] + Math.sin(a) * 0.032]),
              e2 = M([s.c[0] + Math.cos(a) * 0.062, s.c[1] + Math.sin(a) * 0.046]);
            pp.push([e, e2]);
          }
          lines(g, pp, { w: 1, col: [90, 96, 40], a: 0.7, jit: 0.15 });
        }
      }
      const p4 = part(0.55, 1);
      if (p4 > 0.3) {
        for (const P of G.petals) {
          spot(g, MP(P), PW, { a: 1, op: 'source-over', mis: 0.4, wob: 0.3, step: 3, tooth: 0.1 });
          const tipP = P.filter((q) => Math.abs(q[0]) > 0.8);
          if (tipP.length > 2)
            spot(g, MP(tipP), PPK, {
              a: 0.55,
              op: 'source-over',
              mis: 0,
              wob: 0.3,
              step: 3,
              tooth: 0.5,
            });
        }
        for (const P of G.sepals)
          spot(g, MP(P), [140, 172, 92], {
            a: 1,
            op: 'source-over',
            mis: 0.4,
            wob: 0.3,
            step: 3,
            tooth: 0.2,
          });
        for (const s of G.stamens)
          spot(g, MP(s.a), POLC, { a: 1, op: 'source-over', mis: 0, wob: 0.2, step: 2, tooth: 0.15 });
      }
      for (const P of G.petals)
        pen(g, close(MP(P)), { w: 1.3, col: PINK_I, a: 0.85, prog: p4, wob: 0.3 });
      for (const P of G.sepals) {
        pen(g, close(MP(P)), { w: 1.3, col: LFI, a: 0.85, prog: p4, wob: 0.3 });
        if (p4 >= 1) {
          const hs = [];
          for (let i = 2; i < P.length - 2; i += 3) {
            const q = M(P[i]),
              n = nrm(sub(q, M([P[i][0] * 0.9, P[i][1] - 0.04])));
            hs.push([q, add(q, n, 4)]);
          }
          lines(g, hs, { w: 0.9, col: LFI, a: 0.6, jit: 0.2 });
        }
      }
      for (const s of G.stamens) {
        lines(g, [MP(s.f)], { w: 2.2, col: [236, 232, 214], a: p4, jit: 0.1 });
        lines(g, [MP(s.f)], { w: 0.9, col: [120, 110, 90], a: 0.6 * p4, jit: 0.1 });
        pen(g, close(MP(s.a)), { w: 1.2, col: [150, 96, 28], a: 0.9, prog: p4, wob: 0.2 });
      }
      pen(g, MP(G.cupLine), { w: 1.4, col: [170, 160, 70], a: 0.8, prog: p1, wob: 0.3 });
      const fG0 = fOn(37),
        fG1 = fOn(38);
      if (f >= fG0 && late > 0) {
        const t = clamp((f - fG0 + 2) / (fG1 - fG0)),
          from = [-0.3, -0.96],
          to = G.grain,
          mid = [-0.12, -0.86],
          q = f >= fG1 ? to : bez(from, mid, mid, to, easeOut(t)),
          c = M(q),
          gr = G.gr * I[2];
        spot(g, ellipse(c[0], c[1], gr, gr * 0.86, 0.3, 14), POLC, {
          a: 1,
          op: 'source-over',
          mis: 0,
          wob: 0.2,
          step: 2,
          tooth: 0.1,
        });
        pen(g, close(ellipse(c[0], c[1], gr, gr * 0.86, 0.3, 14)), {
          w: 1.2,
          col: [140, 96, 24],
          a: 0.95,
          wob: 0.15,
          taper: 0,
        });
        const fur = [];
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * TAU + 0.4;
          fur.push([
            [c[0] + Math.cos(a) * gr * 0.25, c[1] + Math.sin(a) * gr * 0.22],
            [c[0] + Math.cos(a) * gr * 0.8, c[1] + Math.sin(a) * gr * 0.7],
          ]);
        }
        lines(g, fur, { w: 1, col: [160, 110, 30], a: 0.8, jit: 0.1 });
        dot(g, c[0] - gr * 0.35, c[1] - gr * 0.35, Math.max(1, gr * 0.22), GEL, 1);
        if (f >= fG1 && f < fG1 + 4) {
          const tk = [];
          for (let i = 0; i < 5; i++) {
            const a = -Math.PI / 2 + (i - 2) * 0.5;
            tk.push([
              [c[0] + Math.cos(a) * gr * 1.6, c[1] + Math.sin(a) * gr * 1.6],
              [c[0] + Math.cos(a) * gr * 2.4, c[1] + Math.sin(a) * gr * 2.4],
            ]);
          }
          lines(g, tk, { w: 1.2, col: INK, a: 0.8, jit: 0.2 });
        }
      }
      const fP = fOn(39),
        pP = clamp((f - fP + 2) / 8);
      if (pP > 0 && late > 0) {
        const P = MP(G.path),
          segs = [];
        for (let i = 0; i + 1 < P.length * pP; i += 3) segs.push(P.slice(i, Math.min(P.length, i + 3)));
        lines(g, segs, { w: 1.5, col: PENCIL, a: 0.72, jit: 0.3 });
        if (pP >= 1) {
          const e = P[P.length - 1];
          cross(g, e[0], e[1], 7, { a: 0.7, col: PENCIL, w: 1.5 });
          const oc = M(G.ovules[0].c);
          compass(g, oc[0], oc[1], 0.085 * I[2], { a: 0.5, col: PENCIL, center: false, w: 1.3 });
          const s0 = M([-0.122, -0.62]),
            s1 = M([-0.03, 0.05]);
          dim(g, s0[0], s0[1], s1[0], s1[1], { a: 0.45, col: PENCIL, off: 20, tick: 5, w: 1.2 });
        }
      }
      const fT0 = fOn(40),
        fT1 = 704;
      if (f >= fT0 && late > 0) {
        const t = clamp((f - fT0) / (fT1 - fT0)),
          pr = (0.5 - 0.5 * Math.cos(Math.PI * t)) * late;
        pen(g, MP(G.tube), {
          w: 2.5,
          col: INK,
          a: 0.95,
          prog: Math.max(0.02, pr),
          wob: 0.25,
          step: 2,
          taper: 0,
          land: 0,
          head: true,
        });
        if (f >= fT1) {
          const e = M(G.path[G.path.length - 1]),
            df = f - fT1;
          dot(g, e[0], e[1], 2.6, GEL, 1);
          if (df < 4) {
            const tk = [];
            for (let i = 0; i < 6; i++) {
              const a = (i / 6) * TAU + 0.4,
                r0 = 5,
                r1 = (i % 2 ? 9 : 14) * (df < 2 ? 1 : 0.7);
              tk.push([
                [e[0] + Math.cos(a) * r0, e[1] + Math.sin(a) * r0],
                [e[0] + Math.cos(a) * r1, e[1] + Math.sin(a) * r1],
              ]);
            }
            lines(g, tk, { w: 1.3, col: INK, a: 0.85, jit: 0.2 });
          }
        }
      }
      g.restore();
    }
    function world(g, b) {
      const Wd = WORLD;
      for (const Lb of Wd.limbs) limb(g, Lb);
      for (const cl of Wd.clusters) spur(g, cl);
      for (const cl of Wd.clusters) for (const lf of cl.leaves) leaf(g, lf);
      for (const cl of Wd.clusters) {
        for (const bd of cl.buds) bud(g, bd, cl);
        for (const fl of cl.flowers) {
          if (fl.visit) continue;
          stalk(g, cl.c, [fl.x, fl.y], 4);
          blossom(g, fl);
        }
      }
      for (let k = 7; k >= 0; k--) {
        const v = VISIT[k],
          st = bloomState(k, b),
          nd = nodOf(k, b);
        stalk(g, v.cl.c, [v.x + nd[0], v.y + nd[1]], 4.5);
        if (k === 0) specimen(g, b, nd);
        if (st.keep || st.fruit < 0.75)
          blossom(g, { ...v, keep: st.keep, pol: st.pol, wither: st.wither, dx: nd[0], dy: nd[1] });
        if (st.fruit > 0) {
          const fr = v.r * lerp(0.2, 0.56, st.fruit),
            off = fr * 0.35 * st.hang,
            c = add([v.x, v.y], v.stalk, -off);
          apple(g, {
            x: c[0],
            y: c[1],
            r: fr,
            stalk: v.stalk,
            hang: st.hang,
            blush: st.blush,
            ripe: st.ripe,
            glint: st.glint,
            seed: v.seed,
          });
        }
      }
    }
    return {
      world,
      stalk,
      blossom,
      apple,
      leaf,
      heart,
      bud,
      drawSky,
      dews,
      VISIT,
      nodOf,
      set: (x = 540, y = 540, z = 1) => {
        CV = { x, y, z };
      },
      SP,
      fallingPetal,
      FALL,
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
    drawBee,
    drawBeeEgg,
    drawGrub,
    drawComb,
    drawCell,
    drawFlower,
    drawAppleBlossom,
    drawMeadow,
    drawSun,
    BEE_T,
    orchard,
  };
}
export { createHand };
