// Inkloop · answer. See references/drawing.md for coordinates and controls.
// answer.mjs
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
    LW = 1080,
    LH = 1080,
    CX = LW / 2,
    CY = LH / 2;
  const FPS = 24,
    BPM = 120,
    FPB = 12;
  const SEED = options.seed ?? 5;
  function Rng(seed) {
    let s = (seed >>> 0) ^ 2654435769;
    const f = () => {
      s = (s + 2654435769) | 0;
      let z = s;
      z = Math.imul(z ^ (z >>> 16), 2246822507);
      z = Math.imul(z ^ (z >>> 13), 3266489909);
      return ((z ^ (z >>> 16)) >>> 0) / 4294967296;
    };
    return {
      f,
      r: (a, b) => a + f() * (b - a),
      i: (a, b) => Math.floor(a + f() * (b - a + 1)),
      p: (q) => f() < q,
      s: () => f() * 2 - 1,
      pick: (A) => A[Math.floor(f() * A.length)],
      seed: () => Math.floor(f() * 4294967295),
    };
  }
  function hs(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  function ih(x, y, s) {
    let h =
      (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1440662683)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, y, s = 0) {
    const xi = Math.floor(x),
      yi = Math.floor(y),
      u = x - xi,
      v = y - yi;
    const a = u * u * u * (u * (u * 6 - 15) + 10),
      b = v * v * v * (v * (v * 6 - 15) + 10);
    const n00 = ih(xi, yi, s),
      n10 = ih(xi + 1, yi, s),
      n01 = ih(xi, yi + 1, s),
      n11 = ih(xi + 1, yi + 1, s);
    return n00 + (n10 - n00) * a + (n01 - n00) * b + (n00 - n10 - n01 + n11) * a * b;
  }
  function fbm(x, y, s = 0, oct = 4) {
    let t = 0,
      amp = 0.5,
      fr = 1,
      n = 0;
    for (let i = 0; i < oct; i++) {
      t += noise(x * fr, y * fr, s + i * 31) * amp;
      n += amp;
      amp *= 0.5;
      fr *= 2.07;
    }
    return t / n;
  }
  const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const inv = (a, b, v) => clamp((v - a) / (b - a));
  const E = {
    lin: (t) => clamp(t),
    io: (t) => {
      t = clamp(t);
      return t * t * (3 - 2 * t);
    },
    io3: (t) => {
      t = clamp(t);
      return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    },
    out: (t) => {
      t = clamp(t);
      return 1 - (1 - t) ** 3;
    },
    out5: (t) => {
      t = clamp(t);
      return 1 - (1 - t) ** 5;
    },
    in: (t) => clamp(t) ** 3,
    back: (t) => {
      t = clamp(t);
      const c = 1.7;
      return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2;
    },
  };
  const circ = (cx, cy, r, n = 72, a0 = 0) => {
    const p = [];
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * TAU;
      p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return p;
  };
  const oval = (cx, cy, rx, ry, rot = 0, n = 72) => {
    const p = [],
      c = Math.cos(rot),
      s = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        x = Math.cos(a) * rx,
        y = Math.sin(a) * ry;
      p.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return p;
  };
  const arc = (cx, cy, rx, ry, a0, a1, n = 32) => {
    const p = [];
    for (let i = 0; i <= n; i++) {
      const a = a0 + ((a1 - a0) * i) / n;
      p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
    }
    return p;
  };
  const rect = (x, y, w, h) => [
    [x, y],
    [x + w, y],
    [x + w, y + h],
    [x, y + h],
  ];
  const FULL = rect(-60, -60, LW + 120, LH + 120);
  const turn = (P, cx, cy, a) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return P.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
  };
  const shift = (P, dx, dy) => P.map(([x, y]) => [x + dx, y + dy]);
  const grow = (P, cx, cy, sx, sy = sx) => P.map(([x, y]) => [cx + (x - cx) * sx, cy + (y - cy) * sy]);
  const mirrorX = (P, cx = CX) => P.map(([x, y]) => [2 * cx - x, y]);
  function bbox(P) {
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    for (const [x, y] of P) {
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
    }
    return [x0, y0, x1, y1];
  }
  function inside(P, x, y) {
    let c = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const a = P[i],
        b = P[j];
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  }
  function polyLen(P) {
    let L = 0;
    for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    return L;
  }
  function resample(pts, step, closed = false) {
    const P = closed ? pts.concat([pts[0]]) : pts;
    if (P.length < 2) return P.map((p) => p.slice());
    const out = [[P[0][0], P[0][1]]];
    let carry = 0;
    for (let i = 1; i < P.length; i++) {
      const ax = P[i - 1][0],
        ay = P[i - 1][1],
        bx = P[i][0],
        by = P[i][1],
        d = Math.hypot(bx - ax, by - ay);
      if (d === 0) continue;
      let t = step - carry;
      while (t <= d) {
        out.push([ax + ((bx - ax) * t) / d, ay + ((by - ay) * t) / d]);
        t += step;
      }
      carry = d - (t - step);
    }
    const last = P[P.length - 1],
      lo = out[out.length - 1];
    if (Math.hypot(last[0] - lo[0], last[1] - lo[1]) > step * 0.25 || out.length < 2)
      out.push([last[0], last[1]]);
    return out;
  }
  function smooth(pts, closed = false, it = 2) {
    let P = pts;
    for (let k = 0; k < it; k++) {
      const n = P.length;
      if (n < 3) return P;
      const o = [];
      if (!closed) o.push(P[0]);
      const m = closed ? n : n - 1;
      for (let i = 0; i < m; i++) {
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
  function along(P, t) {
    const L = polyLen(P) * clamp(t);
    let acc = 0;
    for (let i = 1; i < P.length; i++) {
      const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      if (acc + d >= L || i === P.length - 1) {
        const u = d ? clamp((L - acc) / d) : 0;
        return {
          x: lerp(P[i - 1][0], P[i][0], u),
          y: lerp(P[i - 1][1], P[i][1], u),
          a: Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]),
        };
      }
      acc += d;
    }
    return { x: P[0][0], y: P[0][1], a: 0 };
  }
  function blob(R, cx, cy, rx, ry = rx, wob = 0.16, n = 48, rot = 0) {
    const s = R.r(0, 500),
      p = [],
      c = Math.cos(rot),
      sn = Math.sin(rot);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        m = 1 + wob * (fbm(Math.cos(a) * 1.1 + s, Math.sin(a) * 1.1 + s, 7, 3) - 0.5) * 2.4;
      const x = Math.cos(a) * rx * m,
        y = Math.sin(a) * ry * m;
      p.push([cx + x * c - y * sn, cy + x * sn + y * c]);
    }
    return p;
  }
  function ribbon(spine, w, step = 4) {
    const rs = resample(spine, step),
      n = rs.length,
      L = [],
      R2 = [];
    for (let i = 0; i < n; i++) {
      const A = rs[Math.max(0, i - 1)],
        B = rs[Math.min(n - 1, i + 1)];
      let nx = A[1] - B[1],
        ny = B[0] - A[0];
      const d = Math.hypot(nx, ny) || 1;
      nx /= d;
      ny /= d;
      const t = n > 1 ? i / (n - 1) : 0,
        ww = typeof w === 'function' ? w(t) : w;
      L.push([rs[i][0] + nx * ww, rs[i][1] + ny * ww]);
      R2.push([rs[i][0] - nx * ww, rs[i][1] - ny * ww]);
    }
    return L.concat(R2.reverse());
  }
  const star = (cx, cy, r1, r2, n = 5, rot = -Math.PI / 2) => {
    const p = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + (i / (n * 2)) * TAU,
        r = i % 2 ? r2 : r1;
      p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return p;
  };
  const spiral = (cx, cy, r0, r1, turns, a0 = 0, n = 0) => {
    const N = n || Math.max(40, Math.round(turns * 48)),
      p = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N,
        a = a0 + t * turns * TAU,
        r = lerp(r0, r1, t);
      p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return p;
  };
  const wave = (x0, x1, y, amp, len, ph = 0, step = 6) => {
    const p = [];
    for (let x = x0; x <= x1 + 0.01; x += step)
      p.push([x, y + Math.sin(((x - x0) / len) * TAU + ph) * amp]);
    return p;
  };
  const toneLin = (x0, y0, x1, y1, v0 = 0, v1 = 1, ease = E.lin) => {
    const dx = x1 - x0,
      dy = y1 - y0,
      L2 = dx * dx + dy * dy || 1;
    return (x, y) => lerp(v0, v1, ease(((x - x0) * dx + (y - y0) * dy) / L2));
  };
  const toneRad =
    (cx, cy, r0, r1, v0 = 1, v1 = 0, ease = E.lin) =>
    (x, y) =>
      lerp(v0, v1, ease(inv(r0, r1, Math.hypot(x - cx, y - cy))));
  const INK = { blue: [0, 120, 191], pink: [255, 72, 176], yellow: [255, 232, 0] };
  const PAPER = [243, 238, 227];
  const DRUMS = ['yellow', 'pink', 'blue'];
  const SCREEN = { blue: 0.26, pink: 1.31, yellow: 0.79 };
  const rgb = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  }
  function pathOf(c, P, close = true) {
    c.beginPath();
    c.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]);
    if (close) c.closePath();
  }
  class Sep {
    constructor(ink) {
      this.ink = ink;
      this.ops = [];
      this.cx = null;
      this.dirty = false;
    }
    _(fn, erase) {
      const op = (c) => {
        c.save();
        if (erase) c.globalCompositeOperation = 'destination-out';
        c.fillStyle = c.strokeStyle = '#000';
        fn(c);
        c.restore();
      };
      if (this.cx) {
        op(this.cx);
        this.dirty = true;
      } else this.ops.push(op);
      return this;
    }
    // brush pen: pressure swells and thins, the line drifts off its path, the ends taper.
    //   w width · tin/tout taper fractions · press 0..1 · wob drift px · dry 0..1 dry-brush streaks
    line(R, pts, o = {}) {
      if (!pts || pts.length < 2) return this;
      const w = o.w ?? 6,
        rs = resample(pts, clamp(w * 0.4, 1.2, 5)),
        n = rs.length;
      if (n < 2) return this;
      const s = R.r(0, 900),
        press = o.press ?? 0.35,
        wob = o.wob ?? Math.min(3, w * 0.16 + 0.5),
        jit = o.jit ?? 0.3;
      const Ls = new Float32Array(n);
      for (let i = 1; i < n; i++)
        Ls[i] = Ls[i - 1] + Math.hypot(rs[i][0] - rs[i - 1][0], rs[i][1] - rs[i - 1][1]);
      const tot = Ls[n - 1] || 1,
        tinL = Math.min(tot * (o.tin ?? 0.12), w * 7 + 4),
        toutL = Math.min(tot * (o.tout ?? 0.22), w * 10 + 6);
      const left = [],
        right = [],
        mid = [],
        nrm = [],
        wid = [];
      for (let i = 0; i < n; i++) {
        const A = rs[Math.max(0, i - 1)],
          B = rs[Math.min(n - 1, i + 1)];
        let nx = A[1] - B[1],
          ny = B[0] - A[0];
        const d = Math.hypot(nx, ny) || 1;
        nx /= d;
        ny /= d;
        const a = tinL > 0 ? clamp(Ls[i] / tinL) : 1,
          b = toutL > 0 ? clamp((tot - Ls[i]) / toutL) : 1;
        const prof = (0.2 + 0.8 * Math.sqrt(a)) * (0.1 + 0.9 * Math.sqrt(b));
        const off =
          wob * (noise(Ls[i] * 0.011 + s, s * 0.37, 11) - 0.5) * 2 +
          jit * (noise(Ls[i] * 0.1 + s, 1.7, 12) - 0.5) * 2;
        const ww = Math.max(
          0.3,
          w * 0.5 * prof * (1 + press * (noise(Ls[i] * 0.017 + s, 5.1, 13) - 0.5) * 2),
        );
        const x = rs[i][0] + nx * off,
          y = rs[i][1] + ny * off;
        left.push([x + nx * ww, y + ny * ww]);
        right.push([x - nx * ww, y - ny * ww]);
        mid.push([x, y]);
        nrm.push([nx, ny]);
        wid.push(ww);
      }
      const poly = left.concat(right.slice().reverse()),
        e0 = [mid[0][0], mid[0][1], wid[0]],
        e1 = [mid[n - 1][0], mid[n - 1][1], wid[n - 1]];
      this._((c) => {
        pathOf(c, poly);
        c.fill();
        c.beginPath();
        c.arc(e0[0], e0[1], e0[2], 0, TAU);
        c.fill();
        c.beginPath();
        c.arc(e1[0], e1[1], e1[2], 0, TAU);
        c.fill();
      }, o.erase);
      const dry = o.dry ?? 0;
      if (dry > 0 && w > 3 && !o.erase) {
        const k = Math.round(2 + dry * 5),
          runs = [];
        for (let j = 0; j < k; j++) {
          const u = ((j + 0.5) / k - 0.5) * 1.5,
            lw = R.r(0.35, 0.9) * Math.max(0.8, w * 0.09),
            js = R.r(0, 99);
          let run = null;
          for (let i = 0; i < n; i++) {
            const t = Ls[i] / tot,
              gap = noise(Ls[i] * 0.045 + js, j * 3.7, 14) < dry * (0.25 + 1.1 * t * t);
            if (gap) {
              if (!run) {
                run = [];
                runs.push([run, lw]);
              }
              run.push([mid[i][0] + nrm[i][0] * u * wid[i], mid[i][1] + nrm[i][1] * u * wid[i]]);
            } else run = null;
          }
        }
        this._((c) => {
          c.lineCap = 'round';
          c.lineJoin = 'round';
          for (const [P, lw] of runs) {
            if (P.length < 2) continue;
            c.lineWidth = lw;
            pathOf(c, P, false);
            c.stroke();
          }
        }, true);
      }
      return this;
    }
    // a hand-drawn circle or ellipse, the pen coming back past where it started
    //   sq vertical squash · rot · over overshoot in turns · span (radians) for an open arc
    ring(R, cx, cy, r, o = {}) {
      const a0 = o.a0 ?? R.r(0, TAU),
        span = o.span ?? TAU * (1 + (o.over ?? 0.05)),
        sq = o.sq ?? 1,
        rot = o.rot ?? 0;
      const n = Math.max(20, Math.round(((r * Math.abs(span)) / TAU) * 0.5)),
        s = R.r(0, 99),
        dr = o.dr ?? 0.012,
        c = Math.cos(rot),
        sn = Math.sin(rot),
        pts = [];
      for (let i = 0; i <= n; i++) {
        const a = a0 + (span * i) / n,
          rr = r * (1 + dr * (noise((i / n) * 4 + s, 2.2, 21) - 0.5) * 2) + ((o.spiral ?? 0) * i) / n;
        const x = Math.cos(a) * rr,
          y = Math.sin(a) * rr * sq;
        pts.push([cx + x * c - y * sn, cy + x * sn + y * c]);
      }
      return this.line(R, pts, { tin: 0.05, tout: 0.12, ...o });
    }
    // solid ink inside a shape, its edge a little uneven the way a brush fills up to a line
    fill(R, poly, o = {}) {
      const rough = o.rough ?? 1.2;
      let P = poly;
      if (rough > 0) {
        const rs = resample(poly, 3, true),
          s = R.r(0, 900);
        let acc = 0;
        P = rs.map((p, i) => {
          const A = rs[(i - 1 + rs.length) % rs.length],
            B = rs[(i + 1) % rs.length];
          let nx = A[1] - B[1],
            ny = B[0] - A[0];
          const d = Math.hypot(nx, ny) || 1;
          acc += 3;
          const off =
            rough *
            ((noise(acc * 0.05 + s, 1, 31) - 0.5) * 2 +
              0.45 * (noise(acc * 0.31 + s, 2, 32) - 0.5) * 2);
          return [p[0] + (nx / d) * off, p[1] + (ny / d) * off];
        });
      } else P = poly.map((p) => p.slice());
      const rule = o.rule || 'nonzero';
      return this._((c) => {
        pathOf(c, P);
        c.fill(rule);
      }, o.erase);
    }
    // several shapes as one act (cheap for hundreds of small things). shapes: array of polygons
    fillMany(R, shapes, o = {}) {
      const S = shapes.map((P) => P.map((p) => p.slice()));
      return this._((c) => {
        c.beginPath();
        for (const P of S) {
          c.moveTo(P[0][0], P[0][1]);
          for (let i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]);
          c.closePath();
        }
        c.fill();
      }, o.erase);
    }
    // halftone screen: v is coverage 0..1, or a function (x,y) → 0..1. cell is the screen pitch in sheet units.
    tint(R, poly, v, o = {}) {
      const cell = o.cell ?? 9,
        ang = o.angle ?? SCREEN[this.ink],
        seed = R.seed(),
        jit = o.jit ?? 0.08;
      const P = poly ? poly.map((p) => p.slice()) : null,
        bb = P ? bbox(P) : [-60, -60, LW + 60, LH + 60];
      return this._((c) => {
        if (P) {
          pathOf(c, P);
          c.clip();
        }
        const r = Rng(seed),
          ca = Math.cos(ang),
          sa = Math.sin(ang),
          [x0, y0, x1, y1] = bb;
        const mx = (x0 + x1) / 2,
          my = (y0 + y1) / 2,
          half = Math.hypot(x1 - x0, y1 - y0) / 2 + cell;
        const gi = Math.round((mx * ca + my * sa) / cell) * cell,
          gj = Math.round((-mx * sa + my * ca) / cell) * cell;
        c.beginPath();
        let batch = 0;
        for (let j = gj - half; j <= gj + half; j += cell)
          for (let i = gi - half; i <= gi + half; i += cell) {
            const x = i * ca - j * sa,
              y = i * sa + j * ca,
              jx = r.s() * jit * cell,
              jy = r.s() * jit * cell,
              q = r.f();
            if (x < x0 - cell || x > x1 + cell || y < y0 - cell || y > y1 + cell) continue;
            const tv = clamp(typeof v === 'function' ? v(x, y) : v);
            if (tv < 0.01) continue;
            const rr =
              (tv < 0.785
                ? cell * Math.sqrt(tv / Math.PI)
                : cell * lerp(0.5, 0.72, (tv - 0.785) / 0.215)) *
              (1 + (q - 0.5) * 0.16);
            c.moveTo(x + jx + rr, y + jy);
            c.arc(x + jx, y + jy, rr, 0, TAU);
            if (++batch % 128 === 0) {
              c.fill();
              c.beginPath();
            }
          }
        c.fill();
      }, o.erase);
    }
    // grain: ink as a scatter of specks, densest where v is high — for soft gradients, mist, sand
    stipple(R, poly, v, o = {}) {
      const sp = o.sp ?? 4,
        sz = o.size ?? 1.6,
        seed = R.seed();
      const P = poly ? poly.map((p) => p.slice()) : null,
        bb = P ? bbox(P) : [-60, -60, LW + 60, LH + 60];
      return this._((c) => {
        if (P) {
          pathOf(c, P);
          c.clip();
        }
        const r = Rng(seed),
          [x0, y0, x1, y1] = bb,
          N = Math.round(((x1 - x0) * (y1 - y0)) / (sp * sp));
        c.beginPath();
        for (let i = 0; i < N; i++) {
          const x = x0 + r.f() * (x1 - x0),
            y = y0 + r.f() * (y1 - y0),
            q = r.f(),
            ss = sz * (0.5 + r.f());
          if (q > clamp(typeof v === 'function' ? v(x, y) : v)) continue;
          c.rect(x - ss / 2, y - ss / 2, ss, ss);
        }
        c.fill();
      }, o.erase);
    }
    // wax crayon: close parallel strokes that skip where the paper's tooth stops them
    //   angle · sp spacing · w stroke width · v density 0..1 or (x,y) → 0..1
    crayon(R, poly, o = {}) {
      const ang = o.angle ?? -0.95,
        sp = o.sp ?? 3.6,
        w = o.w ?? 2.4,
        v = o.v ?? 0.85,
        seed = R.seed();
      const P = poly ? poly.map((p) => p.slice()) : null,
        bb = P ? bbox(P) : [-60, -60, LW + 60, LH + 60];
      return this._((c) => {
        if (P) {
          pathOf(c, P);
          c.clip();
        }
        const r = Rng(seed),
          [x0, y0, x1, y1] = bb,
          mx = (x0 + x1) / 2,
          my = (y0 + y1) / 2,
          half = Math.hypot(x1 - x0, y1 - y0) / 2 + 8;
        const ca = Math.cos(ang),
          sa = Math.sin(ang),
          ns = seed % 997;
        c.lineCap = 'round';
        let li = 0;
        for (let j = -half; j <= half; j += sp * (0.75 + r.f() * 0.5), li++) {
          c.lineWidth = w * (0.6 + r.f() * 0.7);
          const wobP = r.f() * 9,
            wobA = r.r(0.4, 1.6);
          c.beginPath();
          let pen = false;
          for (let i = -half; i <= half; i += 4) {
            const jj = j + Math.sin(i * 0.013 + wobP) * wobA,
              x = mx + i * ca - jj * sa,
              y = my + i * sa + jj * ca;
            if (x < x0 - 6 || x > x1 + 6 || y < y0 - 6 || y > y1 + 6) {
              pen = false;
              continue;
            }
            const tv = clamp(typeof v === 'function' ? v(x, y) : v);
            const on =
              noise(i * 0.06 + li * 5.3, li * 0.31, ns) * 0.7 +
                noise(x * 0.02, y * 0.02, ns + 1) * 0.3 <
              tv * 0.92 + 0.04;
            if (on) {
              if (pen) c.lineTo(x, y);
              else {
                c.moveTo(x, y);
                pen = true;
              }
            } else pen = false;
          }
          c.stroke();
        }
      }, o.erase);
    }
    // pen hatching, optionally crossed where tone(x,y) is darker than cross
    hatch(R, poly, o = {}) {
      const ang = o.angle ?? 0.7,
        sp = o.sp ?? 7,
        w = o.w ?? 1.6,
        tone = o.v ?? 1,
        thr = o.thr ?? 0.01,
        seed = R.seed();
      const P = poly ? poly.map((p) => p.slice()) : null,
        bb = P ? bbox(P) : [-60, -60, LW + 60, LH + 60];
      const pass = (c, r, a, t0) => {
        const [x0, y0, x1, y1] = bb,
          mx = (x0 + x1) / 2,
          my = (y0 + y1) / 2,
          half = Math.hypot(x1 - x0, y1 - y0) / 2 + 8,
          ca = Math.cos(a),
          sa = Math.sin(a);
        for (let j = -half; j <= half; j += sp) {
          const ph = r.f() * 9,
            am = r.r(0.5, 1.8),
            jj0 = j + r.s() * sp * 0.15;
          c.lineWidth = w * r.r(0.75, 1.2);
          c.beginPath();
          let pen = false;
          for (let i = -half; i <= half; i += 5) {
            const jj = jj0 + Math.sin(i * 0.01 + ph) * am,
              x = mx + i * ca - jj * sa,
              y = my + i * sa + jj * ca;
            const tv = typeof tone === 'function' ? tone(x, y) : tone;
            if (tv > t0) {
              if (pen) c.lineTo(x, y);
              else {
                c.moveTo(x, y);
                pen = true;
              }
            } else pen = false;
          }
          c.stroke();
        }
      };
      return this._((c) => {
        if (P) {
          pathOf(c, P);
          c.clip();
        }
        const r = Rng(seed);
        c.lineCap = 'round';
        pass(c, r, ang, thr);
        if (o.cross != null) pass(c, r, ang + (o.crossAngle ?? 1.2), o.cross);
      }, o.erase);
    }
    dot(R, x, y, r, o = {}) {
      return this.fill(
        R,
        blob(
          R,
          x,
          y,
          r,
          r * (o.sq ?? 1),
          o.wob ?? 0.08,
          Math.max(12, Math.min(48, Math.round(r * 1.5))),
        ),
        { rough: 0, ...o },
      );
    }
    // many small dots in one act: pts = [[x,y,r], ...]
    dots(R, pts, o = {}) {
      const D = pts.map((p) => [p[0], p[1], p[2]]);
      return this._((c) => {
        c.beginPath();
        let i = 0;
        for (const [x, y, r] of D) {
          c.moveTo(x + r, y);
          c.arc(x, y, r, 0, TAU);
          if (++i % 128 === 0) {
            c.fill();
            c.beginPath();
          }
        }
        c.fill();
      }, o.erase);
    }
    flood(o = {}) {
      return this._((c) => {
        c.fillRect(-120, -120, LW + 240, LH + 240);
      }, o.erase);
    }
    // an escape hatch: draw anything with the canvas API, in black, in sheet units. must be deterministic.
    raw(fn, o = {}) {
      return this._(fn, o.erase);
    }
    // hand lettering with the same brush pen. y is the baseline. align 'left' | 'center'
    text(R, str, x, y, size, o = {}) {
      const wt = o.weight ?? 0.085,
        sl = o.slant ?? 0.1,
        sp = o.track ?? 0.08;
      let px = o.align === 'center' ? x - measureText(str, size, sp) / 2 : x;
      for (let k = 0; k < str.length; k++) {
        const g = GLYPH[str[k]] || GLYPH[' '],
          by = y + R.s() * size * 0.02,
          ga = R.s() * 0.03;
        for (const st of g.s) {
          let pts = st.map(([u, v]) => {
            const gx = u * size,
              gy = (v - 1) * size;
            return [px + gx - gy * sl, by + gy];
          });
          pts = turn(pts, px + (g.w * size) / 2, by - size * 0.35, ga);
          if (pts.length > 2) pts = smooth(pts, false, 2);
          this.line(R, pts, {
            w: size * wt,
            tin: 0.08,
            tout: 0.18,
            wob: size * 8e-3,
            jit: 0.2,
            press: 0.3,
            ...o.pen,
          });
        }
        px += (g.w + sp) * size;
      }
      return this;
    }
  }
  const GLYPH = {};
  const gl = (ch, w, ...s) => {
    GLYPH[ch] = { w, s };
  };
  const garc = (cx, cy, rx, ry, a0, a1, n = 14) => arc(cx, cy, rx, ry, a0, a1, n);
  gl(' ', 0.36);
  gl('o', 0.56, garc(0.27, 0.71, 0.25, 0.29, -1.9, -1.9 - TAU * 1.04, 20));
  gl(
    'p',
    0.56,
    [
      [0.07, 0.42],
      [0.07, 1.36],
    ],
    [
      [0.07, 0.58],
      [0.26, 0.43],
      [0.46, 0.52],
      [0.51, 0.74],
      [0.44, 0.93],
      [0.24, 1],
      [0.07, 0.9],
    ],
  );
  gl(
    'u',
    0.56,
    [
      [0.06, 0.42],
      [0.06, 0.78],
      [0.16, 0.97],
      [0.34, 0.99],
      [0.48, 0.82],
    ],
    [
      [0.49, 0.42],
      [0.5, 0.93],
      [0.56, 1],
    ],
  );
  gl('s', 0.5, [
    [0.44, 0.5],
    [0.3, 0.42],
    [0.11, 0.45],
    [0.08, 0.6],
    [0.24, 0.7],
    [0.41, 0.78],
    [0.45, 0.92],
    [0.28, 1],
    [0.05, 0.93],
  ]);
  gl(
    '5',
    0.54,
    [
      [0.47, 0.06],
      [0.15, 0.06],
      [0.1, 0.45],
    ],
    [
      [0.1, 0.45],
      [0.29, 0.38],
      [0.47, 0.49],
      [0.52, 0.72],
      [0.43, 0.93],
      [0.24, 1],
      [0.05, 0.92],
    ],
  );
  gl('c', 0.52, garc(0.28, 0.71, 0.24, 0.29, -0.7, -TAU + 0.75, 18));
  gl('l', 0.23, [
    [0.075, 0],
    [0.068, 0.88],
    [0.17, 1],
  ]);
  gl('a', 0.58, garc(0.26, 0.72, 0.22, 0.28, -0.35, -0.35 - TAU * 0.97, 18), [
    [0.49, 0.44],
    [0.49, 0.93],
    [0.57, 1],
  ]);
  gl('d', 0.58, garc(0.26, 0.72, 0.22, 0.28, -0.35, -0.35 - TAU * 0.97, 18), [
    [0.49, 0],
    [0.49, 0.93],
    [0.57, 1],
  ]);
  gl('e', 0.54, [
    [0.06, 0.71],
    [0.46, 0.69],
    [0.44, 0.52],
    [0.27, 0.42],
    [0.09, 0.52],
    [0.05, 0.76],
    [0.2, 0.97],
    [0.47, 0.93],
  ]);
  gl(
    'n',
    0.56,
    [
      [0.07, 1],
      [0.07, 0.42],
    ],
    [
      [0.07, 0.6],
      [0.24, 0.43],
      [0.43, 0.5],
      [0.46, 0.74],
      [0.46, 1],
    ],
  );
  gl(
    'r',
    0.42,
    [
      [0.07, 1],
      [0.07, 0.42],
    ],
    [
      [0.07, 0.64],
      [0.18, 0.46],
      [0.38, 0.42],
    ],
  );
  gl('w', 0.72, [
    [0.03, 0.42],
    [0.17, 1],
    [0.35, 0.55],
    [0.52, 1],
    [0.68, 0.42],
  ]);
  gl(
    'h',
    0.56,
    [
      [0.07, 0],
      [0.07, 1],
    ],
    [
      [0.07, 0.6],
      [0.24, 0.43],
      [0.43, 0.5],
      [0.46, 0.74],
      [0.46, 1],
    ],
  );
  gl(
    't',
    0.4,
    [
      [0.18, 0.1],
      [0.18, 0.9],
      [0.32, 1],
    ],
    [
      [0.03, 0.44],
      [0.38, 0.43],
    ],
  );
  gl(
    'i',
    0.22,
    [
      [0.1, 0.44],
      [0.1, 1],
    ],
    [
      [0.1, 0.22],
      [0.11, 0.26],
    ],
  );
  gl('.', 0.2, [
    [0.08, 0.96],
    [0.1, 1],
  ]);
  function measureText(str, size, sp = 0.08) {
    let w = 0;
    for (const ch of str) w += ((GLYPH[ch] || GLYPH[' ']).w + sp) * size;
    return w - sp * size;
  }
  const PLATES = /* @__PURE__ */ new Map();
  function plate(name, meta, draw) {
    if (PLATES.has(name)) console.warn('plate defined twice:', name);
    PLATES.set(name, { name, meta: meta || {}, draw, rec: null, recMs: 0 });
  }
  function recordPlate(name) {
    const P = PLATES.get(name);
    if (!P) throw new Error('no plate called ' + name);
    if (P.rec) return P.rec;
    const R = Rng(hs(name) + SEED * 7919);
    const S = { blue: new Sep('blue'), pink: new Sep('pink'), yellow: new Sep('yellow') };
    S.same = (inks, fn) => {
      const sd = R.seed();
      for (const k of inks) fn(S[k], Rng(sd));
    };
    const t0 = performance.now();
    P.draw(S, R);
    P.recMs = performance.now() - t0;
    P.rec = S;
    return S;
  }
  function misFor(name, amt = 1) {
    const r = Rng(hs(name) ^ 24301);
    return {
      blue: [r.s() * 1 * amt, r.s() * 1 * amt, 0],
      pink: [r.s() * 3 * amt, r.s() * 3 * amt, r.s() * 2e-3 * amt],
      yellow: [r.s() * 4 * amt, r.s() * 4 * amt, r.s() * 25e-4 * amt],
    };
  }
  const GRAINS = /* @__PURE__ */ new Map();
  function grainFor(bs) {
    const key = Math.round(bs * 100);
    if (GRAINS.has(key)) return GRAINS.get(key);
    const T = Math.round(720 * bs),
      cv = makeCanvas(T, T),
      c = cv.getContext('2d');
    const lo = makeCanvas(90, 90),
      lc = lo.getContext('2d'),
      li = lc.createImageData(90, 90);
    for (let y = 0; y < 90; y++)
      for (let x = 0; x < 90; x++) {
        const a = (x / 90) * TAU,
          b = (y / 90) * TAU,
          n = fbm(
            Math.cos(a) * 1.6 + 9 + Math.sin(b) * 0.3,
            Math.sin(a) * 1.6 + Math.cos(b) * 1.6 + 4,
            77,
            3,
          );
        const k = (y * 90 + x) * 4;
        li.data[k + 3] = clamp((n - 0.38) * 2.4) * 58;
      }
    lc.putImageData(li, 0, 0);
    c.imageSmoothingEnabled = true;
    c.drawImage(lo, 0, 0, T, T);
    const im = c.getImageData(0, 0, T, T),
      d = im.data,
      r = Rng(4242 + key);
    for (let i = 3; i < d.length; i += 4) {
      const q = r.f();
      if (q < 0.045) d[i] = 255;
      else if (q < 0.16) d[i] = Math.max(d[i], 70 + r.f() * 60);
    }
    c.putImageData(im, 0, 0);
    c.fillStyle = '#000';
    for (let i = 0; i < (T * T) / 5200; i++) {
      const x = r.f() * T,
        y = r.f() * T,
        s = (1 + r.f() * 2.2) * Math.max(0.6, bs);
      c.beginPath();
      c.ellipse(x, y, s, s * (0.5 + r.f() * 0.6), r.f() * TAU, 0, TAU);
      c.fill();
    }
    GRAINS.set(key, cv);
    return cv;
  }
  const PM = 48,
    PAPERS = /* @__PURE__ */ new Map();
  function paperFor(bs, variant = 0) {
    const key = Math.round(bs * 100) + ':' + variant;
    if (PAPERS.has(key)) return PAPERS.get(key);
    const W = Math.round((LW + PM * 2) * bs),
      cv = makeCanvas(W, W),
      c = cv.getContext('2d'),
      r = Rng(9001 + variant * 17);
    c.fillStyle = rgb(PAPER);
    c.fillRect(0, 0, W, W);
    const N = 300,
      lo = makeCanvas(N, N),
      lc = lo.getContext('2d'),
      li = lc.createImageData(N, N);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const n =
            fbm(x * 0.11 + variant * 3, y * 0.11, 555, 3) * 0.7 + noise(x * 0.6, y * 0.6, 556) * 0.3,
          k = (y * N + x) * 4,
          v = n < 0.5 ? 0 : 255;
        li.data[k] = li.data[k + 1] = li.data[k + 2] = v;
        li.data[k + 3] = Math.abs(n - 0.5) * 2 * 6;
      }
    lc.putImageData(li, 0, 0);
    c.drawImage(lo, 0, 0, W, W);
    const im = c.getImageData(0, 0, W, W),
      d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (r.f() - 0.5) * 9;
      d[i] += n;
      d[i + 1] += n;
      d[i + 2] += n * 0.95;
    }
    c.putImageData(im, 0, 0);
    c.lineCap = 'round';
    for (let i = 0; i < 520; i++) {
      const x = r.f() * W,
        y = r.f() * W,
        a = r.f() * TAU,
        L = (4 + r.f() * 16) * bs;
      c.strokeStyle = r.p(0.7) ? 'rgba(150,135,115,.16)' : 'rgba(255,255,250,.35)';
      c.lineWidth = (0.5 + r.f() * 0.6) * bs;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(
        x + Math.cos(a + 0.6) * L * 0.5,
        y + Math.sin(a + 0.6) * L * 0.5,
        x + Math.cos(a) * L,
        y + Math.sin(a) * L,
      );
      c.stroke();
    }
    for (let i = 0; i < 90; i++) {
      const x = r.f() * W,
        y = r.f() * W,
        s = (0.6 + r.f() * 1.4) * bs;
      c.fillStyle = r.p(0.8)
        ? 'rgba(90,75,60,.32)'
        : r.p(0.5)
          ? 'rgba(0,120,191,.28)'
          : 'rgba(255,72,176,.28)';
      c.fillRect(x, y, s, s);
    }
    PAPERS.set(key, cv);
    return cv;
  }
  function inkUp(cc, cv, col, gx, gy, bs) {
    cc.save();
    cc.setTransform(1, 0, 0, 1, 0, 0);
    cc.globalCompositeOperation = 'source-in';
    cc.fillStyle = rgb(col);
    cc.fillRect(0, 0, cv.width, cv.height);
    cc.globalCompositeOperation = 'destination-out';
    const G = grainFor(bs),
      T = G.width,
      ox = ((gx % T) + T) % T,
      oy = ((gy % T) + T) % T;
    for (let y = -oy; y < cv.height; y += T)
      for (let x = -ox; x < cv.width; x += T) cc.drawImage(G, x, y);
    cc.restore();
  }
  function stamp(dst, cv, mis, bs) {
    const [dx, dy, rot] = mis || [0, 0, 0];
    dst.save();
    dst.globalCompositeOperation = 'multiply';
    dst.translate(cv.width / 2 + dx * bs, cv.height / 2 + dy * bs);
    if (rot) dst.rotate(rot);
    dst.drawImage(cv, -cv.width / 2, -cv.height / 2);
    dst.restore();
  }
  function printJob(name, o = {}) {
    const bs = o.bs ?? 1,
      W = Math.round(LW * bs),
      H = Math.round(LH * bs),
      flat = makeCanvas(W, H),
      fc = flat.getContext('2d');
    fc.fillStyle = '#fff';
    fc.fillRect(0, 0, W, H);
    return {
      name,
      bs,
      W,
      H,
      flat,
      fc,
      S: recordPlate(name),
      map: o.map || {},
      mono: o.mono,
      only: o.only,
      mis: o.mis || misFor(name, o.misAmt ?? 1),
      drum: 0,
      i: 0,
      cov: null,
      cc: null,
      done: false,
      ms: 0,
      gseed: hs(name),
    };
  }
  function printStep(job, budget = 1e9) {
    if (job.done) return true;
    const t0 = performance.now();
    while (job.drum < 3) {
      const ink = DRUMS[job.drum],
        sep = job.S[ink];
      if (!sep.ops.length || (job.only && !job.only.includes(ink))) {
        job.drum++;
        continue;
      }
      if (!job.cov) {
        job.cov = makeCanvas(job.W, job.H);
        job.cc = job.cov.getContext('2d');
        job.cc.setTransform(job.bs, 0, 0, job.bs, 0, 0);
        job.cc.lineCap = 'round';
        job.cc.lineJoin = 'round';
        job.i = 0;
      }
      const ops = sep.ops;
      while (job.i < ops.length) {
        ops[job.i++](job.cc);
        if ((job.i & 3) === 0 && performance.now() - t0 > budget) {
          job.ms += performance.now() - t0;
          return false;
        }
      }
      const printed = job.mono || job.map[ink] || ink,
        r = Rng(job.gseed + job.drum * 101);
      inkUp(job.cc, job.cov, INK[printed], r.f() * 4e3, r.f() * 4e3, job.bs);
      stamp(job.fc, job.cov, job.mis[ink], job.bs);
      job.cov = null;
      job.cc = null;
      job.drum++;
    }
    job.ms += performance.now() - t0;
    job.done = true;
    job.cov = null;
    job.cc = null;
    return true;
  }
  function printNow(name, o = {}) {
    const j = printJob(name, o);
    printStep(j);
    return j.flat;
  }
  const LIVE = {
    bs: 0,
    W: 0,
    H: 0,
    seps: null,
    cvs: null,
    begin(bs) {
      const W = Math.round(LW * bs),
        H = Math.round(LH * bs);
      if (!this.seps || W !== this.W || H !== this.H) {
        this.W = W;
        this.H = H;
        this.bs = bs;
        this.cvs = {};
        this.seps = {};
        for (const k of DRUMS) {
          const cv = makeCanvas(W, H),
            s = new Sep(k);
          s.cx = cv.getContext('2d');
          this.cvs[k] = cv;
          this.seps[k] = s;
        }
        const S = this.seps;
        S.same = (inks, fn, R = Rng(917)) => {
          const sd = R.seed();
          for (const k of inks) fn(S[k], Rng(sd));
        };
      }
      for (const k of DRUMS) {
        const c = this.seps[k].cx;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, W, H);
        c.setTransform(bs, 0, 0, bs, 0, 0);
        c.lineCap = 'round';
        c.lineJoin = 'round';
        this.seps[k].dirty = false;
      }
      return this.seps;
    },
    // look at sheet point (x, y) at zoom z (1 = the whole sheet); every later mark is drawn through this camera
    cam(x = CX, y = CY, z = 1, rot = 0) {
      const bs = this.bs,
        W = this.W,
        H = this.H;
      for (const k of DRUMS) {
        const c = this.seps[k].cx;
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.translate(W / 2, H / 2);
        c.scale(bs * z, bs * z);
        if (rot) c.rotate(rot);
        c.translate(-x, -y);
      }
    },
    // f picks the grain and the boil; o.mis overrides register; o.map / o.mono reink like printJob; o.alpha fades a drum {pink:.5}
    print(dst, f, o = {}) {
      for (const k of DRUMS) {
        const s = this.seps[k];
        if (!s.dirty) continue;
        const cv = this.cvs[k],
          printed = o.mono || (o.map && o.map[k]) || k,
          b = Math.floor(f / 2),
          r = Rng(b * 7717 + DRUMS.indexOf(k) * 131);
        inkUp(s.cx, cv, INK[printed], r.f() * 4e3, r.f() * 4e3, this.bs);
        const amt = o.boil ?? 1,
          mis =
            (o.mis && o.mis[k]) ||
            (k === 'blue'
              ? [r.s() * 0.6 * amt, r.s() * 0.6 * amt, 0]
              : [r.s() * 2.4 * amt, r.s() * 2.4 * amt, r.s() * 15e-4 * amt]);
        dst.save();
        if (o.alpha && o.alpha[k] != null) dst.globalAlpha = clamp(o.alpha[k]);
        stamp(dst, cv, mis, this.bs);
        dst.restore();
      }
    },
  };
  plate('pond', { about: 'rain on a lily pond, seen from straight above', mood: 'calm' }, (S, R) => {
    S.blue.tint(R, FULL, toneRad(CX, CY, 60, 780, 0.32, 0.88, E.io), { cell: 10 });
    S.pink.tint(R, FULL, toneRad(CX - 140, CY - 170, 0, 640, 0.6, 0.04, E.io), { cell: 10 });
    const koi = (x, y, a, L, bend) => {
      const sp = [];
      for (let i = 0; i <= 8; i++) {
        const t = i / 8,
          aa = a + Math.sin(t * 2.4) * bend;
        sp.push([x + Math.cos(aa) * L * t, y + Math.sin(aa) * L * t]);
      }
      const body = ribbon(smooth(sp, false, 2), (t) =>
        t < 0.22
          ? lerp(L * 0.09, L * 0.15, E.out(t / 0.22))
          : lerp(L * 0.15, 3, E.io((t - 0.22) / 0.78) ** 1.2),
      );
      const end = sp[8],
        back = Math.atan2(sp[8][1] - sp[7][1], sp[8][0] - sp[7][0]);
      const tail = smooth(
        [
          [end[0], end[1]],
          [end[0] + Math.cos(back - 0.5) * L * 0.26, end[1] + Math.sin(back - 0.5) * L * 0.26],
          [end[0] + Math.cos(back) * L * 0.12, end[1] + Math.sin(back) * L * 0.12],
          [end[0] + Math.cos(back + 0.5) * L * 0.26, end[1] + Math.sin(back + 0.5) * L * 0.26],
        ],
        true,
        2,
      );
      S.blue.fill(R, body, { erase: true });
      S.blue.fill(R, tail, { erase: true });
      S.same(['pink', 'yellow'], (sep, r) => {
        sep.fill(r, body);
        sep.fill(r, tail);
      });
      S.blue.tint(R, body, 0.14, { cell: 7 });
      for (let k = 0; k < 3; k++) {
        const p = along(sp, 0.3 + k * 0.18);
        S.pink.dot(R, p.x + R.s() * L * 0.04, p.y + R.s() * L * 0.04, L * R.r(0.03, 0.05), {
          erase: true,
        });
      }
      const head = sp[0];
      S.blue.dot(
        R,
        head[0] + Math.cos(a - 1.2) * L * 0.06,
        head[1] + Math.sin(a - 1.2) * L * 0.06,
        3.2,
      );
    };
    koi(300, 640, -0.5, 250, 0.9);
    koi(760, 420, 2.4, 190, -0.8);
    const drops = [
      [CX, CY, 6],
      [250, 270, 4],
      [830, 760, 5],
      [690, 160, 3],
      [170, 860, 3],
      [930, 190, 2],
      [480, 950, 3],
    ];
    for (const [x, y, n] of drops) {
      for (let k = 0; k < n; k++) {
        const r = 22 + k * (34 + k * 4) + R.r(-5, 5),
          w = lerp(7, 2.5, k / Math.max(1, n - 1));
        S.same(['blue', 'pink'], (sep, rr) => sep.ring(rr, x, y, r, { w, erase: true, over: 0.02 }));
        S.blue.ring(R, x + 2, y + 3, r + w * 0.9 + 2, {
          w: w * 0.5,
          span: R.r(1.6, 4.2),
          a0: R.r(-0.4, 1.4),
        });
      }
      S.blue.dot(R, x, y, 5.5);
    }
    const pads = [
      [190, 540, 118, 2.1],
      [880, 470, 92, -0.4],
      [640, 870, 76, 3.9],
      [360, 130, 64, 0.8],
      [980, 900, 60, 1.6],
    ];
    for (const [x, y, r, a] of pads) {
      const P = [[x, y]].concat(arc(x, y, r, r, a + 0.42, a + TAU, 40));
      S.blue.fill(R, P, { erase: true });
      S.pink.fill(R, P, { erase: true });
      S.yellow.fill(R, P);
      S.blue.tint(R, P, toneRad(x, y, 0, r, 0.3, 0.62), { cell: 7 });
      for (let k = 0; k < 9; k++) {
        const va = a + 0.7 + (k / 9) * (TAU - 0.9);
        S.blue.line(
          R,
          [
            [x, y],
            [x + Math.cos(va) * r * 0.5, y + Math.sin(va) * r * 0.5 + R.s() * 3],
            [x + Math.cos(va) * r * 0.9, y + Math.sin(va) * r * 0.9],
          ],
          { w: 3.4, erase: true, tout: 0.5 },
        );
      }
      S.blue.line(R, P.concat([P[0]]), { w: 4.2, tin: 0.02, tout: 0.04, press: 0.5 });
    }
    const lx = 205,
      ly = 520;
    for (const [n, rr, off, w] of [
      [9, 92, 0, 36],
      [7, 62, 0.3, 28],
    ]) {
      for (let k = 0; k < n; k++) {
        const a = off + (k / n) * TAU,
          tip = [lx + Math.cos(a) * rr, ly + Math.sin(a) * rr];
        const pet = ribbon([[lx, ly], tip], (t) => Math.sin(Math.PI * t) ** 0.8 * w * (1 - t * 0.3), 5);
        S.yellow.fill(R, pet, { erase: true });
        S.blue.fill(R, pet, { erase: true });
        S.pink.fill(R, pet);
        S.pink.line(
          R,
          [
            [lx + Math.cos(a) * rr * 0.2, ly + Math.sin(a) * rr * 0.2],
            [tip[0] - Math.cos(a) * 8, tip[1] - Math.sin(a) * 8],
          ],
          { w: 2.4, erase: true },
        );
        S.blue.line(R, pet.concat([pet[0]]), { w: 2.6, tin: 0.02, tout: 0.03 });
      }
    }
    S.yellow.dot(R, lx, ly, 20);
    S.blue.dots(
      R,
      Array.from({ length: 14 }, () => {
        const a = R.r(0, TAU),
          d = R.r(4, 16);
        return [lx + Math.cos(a) * d, ly + Math.sin(a) * d, R.r(1.6, 3)];
      }),
    );
    for (let i = 0; i < 26; i++) {
      const x = R.r(20, LW - 20),
        y = R.r(20, LH - 20);
      S.blue.line(
        R,
        [
          [x, y],
          [x + 5, y + 16],
        ],
        { w: 3.4, tin: 0.3, tout: 0.6 },
      );
    }
  });
  plate('whale', { about: 'a humpback singing in deep water', mood: 'deep' }, (S, R) => {
    S.blue.flood();
    S.blue.tint(R, FULL, toneLin(0, -40, 0, LH * 0.72, 0.72, 0, E.io), { erase: true, cell: 10 });
    S.pink.tint(R, FULL, toneLin(0, LH * 0.4, 0, LH, 0, 0.55, E.io), { cell: 10 });
    for (let k = 0; k < 5; k++) {
      const x = R.r(-160, 860),
        w0 = R.r(30, 80),
        P = [
          [x, -60],
          [x + w0, -60],
          [x + w0 + 380, LH + 60],
          [x + 330, LH + 60],
        ];
      S.yellow.tint(R, P, toneLin(0, 0, 0, LH * 0.85, 0.5, 0), { cell: 10 });
      S.blue.crayon(R, P, { v: toneLin(0, 0, 0, LH * 0.8, 0.55, 0), angle: 1.15, erase: true, w: 2 });
    }
    const spine = smooth(
      [
        [140, 800],
        [320, 745],
        [530, 660],
        [730, 585],
        [900, 540],
      ],
      false,
      3,
    );
    const WP = smooth(
      [
        [0, 7],
        [0.14, 13],
        [0.3, 34],
        [0.48, 76],
        [0.66, 104],
        [0.8, 104],
        [0.9, 90],
        [0.96, 64],
        [1, 30],
      ],
      false,
      4,
    );
    const wf = (t) => {
      for (let i = 1; i < WP.length; i++)
        if (WP[i][0] >= t) {
          const a = WP[i - 1],
            b = WP[i];
          return lerp(a[1], b[1], (t - a[0]) / (b[0] - a[0] || 1));
        }
      return WP[WP.length - 1][1];
    };
    const body = ribbon(spine, wf, 5);
    const T = spine[0],
      d0 = Math.atan2(spine[3][1] - T[1], spine[3][0] - T[0]);
    const bx = -Math.cos(d0),
      by = -Math.sin(d0),
      nx = -by,
      ny = bx;
    const pt = (b, n) => [T[0] + bx * b + nx * n, T[1] + by * b + ny * n];
    const fluke = smooth(
      [
        pt(-14, 14),
        pt(12, 70),
        pt(78, 150),
        pt(52, 64),
        pt(30, 0),
        pt(52, -64),
        pt(78, -150),
        pt(12, -70),
        pt(-14, -14),
      ],
      true,
      2,
    );
    const fb = along(spine, 0.66),
      fa = fb.a,
      fin0 = [fb.x - Math.sin(fa) * -60, fb.y + Math.cos(fa) * 60];
    const fin = ribbon(
      smooth([fin0, [fin0[0] - 70, fin0[1] + 110], [fin0[0] - 170, fin0[1] + 190]], false, 2),
      (t) => lerp(30, 5, t) * (1 + 0.18 * Math.sin(t * 26)),
      5,
    );
    for (const P of [body, fluke, fin]) {
      S.blue.fill(R, P);
      S.pink.fill(R, P);
    }
    for (let k = 1; k <= 7; k++) {
      const line = [];
      for (let t = 0.6; t <= 0.985; t += 0.02) {
        const p = along(spine, t),
          w = wf(t),
          f = 0.12 + k * 0.1;
        line.push([p.x - Math.sin(p.a) * -w * f, p.y + Math.cos(p.a) * w * f]);
      }
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(r, line, { w: 2.8, erase: true, tin: 0.3, tout: 0.4 }),
      );
    }
    const back = [];
    for (let t = 0.15; t <= 0.9; t += 0.02) {
      const p = along(spine, t),
        w = wf(t);
      back.push([p.x + Math.sin(p.a) * w * 0.62, p.y - Math.cos(p.a) * w * 0.62]);
    }
    S.pink.line(R, back, { w: 10, erase: true, dry: 0.7, tin: 0.4, tout: 0.5 });
    for (let i = 0; i < 16; i++) {
      const p = along(spine, R.r(0.45, 0.9));
      S.same(['blue', 'pink'], (sep, r) =>
        sep.dot(r, p.x + R.s() * 30, p.y - R.r(0, 40), R.r(2, 4.5), { erase: true }),
      );
    }
    S.pink.line(R, fin.slice(0, Math.floor(fin.length / 2)), { w: 5, erase: true, dry: 0.5 });
    const eye = along(spine, 0.93);
    S.same(['blue', 'pink'], (sep, r) =>
      sep.dot(r, eye.x + Math.sin(eye.a) * 20, eye.y - Math.cos(eye.a) * 20, 8, { erase: true }),
    );
    S.blue.dot(R, eye.x + Math.sin(eye.a) * 20 + 2, eye.y - Math.cos(eye.a) * 20, 3.6);
    const H = along(spine, 1),
      hx = H.x + 14,
      hy = H.y - 10;
    S.same(['blue', 'yellow'], (sep, r) => {
      for (let k = 1; k <= 9; k++)
        sep.ring(r, hx, hy, 34 * k ** 1.12, {
          a0: -2.2,
          span: 2.5,
          w: lerp(9, 3, k / 9),
          erase: sep.ink === 'blue',
          tin: 0.25,
          tout: 0.3,
        });
    });
    for (let i = 0; i < 14; i++) {
      const x = hx - 60 + R.r(-40, 40) + i * 3,
        y = hy - 40 - i * R.r(22, 34),
        r = R.r(4, 11);
      S.blue.ring(R, x, y, r, { w: 2.6, erase: true });
    }
    for (let i = 0; i < 34; i++) {
      const cx = 250 + R.s() * 150,
        cy = 250 + R.s() * 90 + (cx - 250) * 0.2,
        a = 0.25 + R.s() * 0.15,
        L = R.r(16, 26);
      const f = ribbon(
        [
          [cx, cy],
          [cx + Math.cos(a) * L, cy + Math.sin(a) * L],
        ],
        (t) => Math.sin(Math.PI * Math.min(1, t * 1.15)) * L * 0.22,
        2,
      );
      S.blue.fill(R, f, { erase: true, rough: 0 });
      S.yellow.fill(R, f, { rough: 0 });
    }
  });
  function a_jag(R, a, b, rough = 0.22, depth = 5) {
    let P = [a, b];
    for (let d = 0; d < depth; d++) {
      const o = [P[0]];
      for (let i = 1; i < P.length; i++) {
        const A = P[i - 1],
          B = P[i],
          dx = B[0] - A[0],
          dy = B[1] - A[1],
          k = R.s() * rough;
        o.push([(A[0] + B[0]) / 2 - dy * k, (A[1] + B[1]) / 2 + dx * k], B);
      }
      P = o;
    }
    return P;
  }
  function a_bolt(R, a, b, step = 40, dev = 0.6) {
    const P = [[a[0], a[1]]];
    let x = a[0],
      y = a[1];
    for (let g = 0; g < 300; g++) {
      const dx = b[0] - x,
        dy = b[1] - y,
        d = Math.hypot(dx, dy);
      if (d < step * 1.1) {
        P.push([b[0], b[1]]);
        break;
      }
      const ang = Math.atan2(dy, dx) + R.s() * dev + (R.p(0.25) ? R.s() * dev * 0.8 : 0),
        L = step * R.r(0.35, 1.4);
      x += Math.cos(ang) * L;
      y += Math.sin(ang) * L;
      P.push([x, y]);
    }
    return P;
  }
  function a_grid(fn, step = 18) {
    const n = Math.ceil((LW + 120) / step) + 2,
      G = new Float32Array(n * n);
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) G[j * n + i] = fn(-60 + i * step, -60 + j * step);
    return (x, y) => {
      const fx = clamp((x + 60) / step, 0, n - 1.001),
        fy = clamp((y + 60) / step, 0, n - 1.001),
        i = fx | 0,
        j = fy | 0,
        u = fx - i,
        v = fy - j;
      return lerp(
        lerp(G[j * n + i], G[j * n + i + 1], u),
        lerp(G[(j + 1) * n + i], G[(j + 1) * n + i + 1], u),
        v,
      );
    };
  }
  function a_dist(P, x, y) {
    let best = 1e9;
    for (let i = 1; i < P.length; i++) {
      const ax = P[i - 1][0],
        ay = P[i - 1][1],
        dx = P[i][0] - ax,
        dy = P[i][1] - ay,
        L2 = dx * dx + dy * dy || 1,
        t = clamp(((x - ax) * dx + (y - ay) * dy) / L2);
      const d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
      if (d < best) best = d;
    }
    return best;
  }
  const a_ss = (a, b, v) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  function a_yAt(P, x) {
    if (x <= P[0][0]) return P[0][1];
    for (let i = 1; i < P.length; i++)
      if (P[i][0] >= x) {
        const a = P[i - 1],
          b = P[i];
        return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0] || 1));
      }
    return P[P.length - 1][1];
  }
  plate(
    'storm',
    { about: 'lightning splits a dark sea at night; one breaking wave lit from behind', mood: 'wild' },
    (S, R) => {
      const HZ = 690,
        SX = 428,
        OX = 640,
        OY = 300;
      S.blue.flood();
      S.pink.tint(R, FULL, toneLin(0, 0, 0, HZ, 0.95, 0.6), { cell: 10 });
      S.blue.tint(
        R,
        FULL,
        (x, y) =>
          y < HZ + 4 ? clamp(1 - Math.hypot((x - 540) / 330, (y - 500) / 380)) ** 1.4 * 0.95 : 0,
        { cell: 10, erase: true },
      );
      const hz = [];
      for (let x = -60; x <= 1140; x += 9)
        hz.push([
          x,
          HZ -
            11 * Math.abs(Math.sin(x / 23 + 2.4 * Math.sin(x / 140))) ** 1.6 * fbm(x * 0.012, 2, 5) -
            R.r(0, 2),
        ]);
      const sea = hz.concat([
        [1140, 1140],
        [-60, 1140],
      ]);
      S.pink.fill(R, sea, { rough: 1 });
      S.pink.tint(R, FULL, toneLin(0, HZ, 0, LH, 0, 0), { cell: 10 });
      for (let i = 0; i < 30; i++) {
        const t = (i + R.f()) / 30,
          y = HZ + 14 + t ** 1.8 * 380,
          L = lerp(30, 260, t) * R.r(0.6, 1.2),
          x = R.r(-80, 1100);
        if (Math.abs(x + L / 2 - SX) < 60 + t * 120) continue;
        const P = [];
        for (let k = 0; k <= 8; k++) {
          const u = k / 8;
          P.push([x + u * L, y + Math.sin(u * Math.PI) * -lerp(1, 7, t) + R.s() * 0.6]);
        }
        S.pink.line(R, P, { w: lerp(2, 6, t), erase: true, tin: 0.3, tout: 0.3, dry: 0.3 });
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) => {
        sep.fill(r, oval(SX, HZ + 2, 46, 8, 0, 30), { erase: sep.ink !== 'yellow', rough: 2 });
        for (let k = 0; k < 11; k++) {
          const a = -Math.PI + ((k + 0.5) / 11) * Math.PI + r.s() * 0.12,
            L = r.r(22, 60) * (1 - Math.abs(Math.cos(a)) * 0.5);
          sep.line(
            r,
            [
              [SX + Math.cos(a) * 12, HZ + Math.sin(a) * 4],
              [SX + Math.cos(a) * (12 + L * 1.6), HZ + Math.sin(a) * L],
            ],
            { w: r.r(3, 5), erase: sep.ink !== 'yellow', tin: 0.05, tout: 0.8 },
          );
        }
      });
      S.yellow.fill(R, oval(SX + 2, HZ + 1, 20, 4, 0, 24), { erase: true, rough: 1 });
      S.pink.tint(
        R,
        FULL,
        (x, y) => (y < HZ ? clamp(1 - Math.hypot((x - SX) / 170, (y - HZ) / 70)) ** 1.2 : 0),
        { cell: 8, erase: true },
      );
      for (let i = 0; i < 46; i++) {
        const t = i / 46,
          y = HZ + 16 + t ** 1.25 * 300,
          spread = 30 + t * 230,
          x = SX + R.s() * spread * 0.5 * (0.4 + R.f() * 0.6),
          L = R.r(14, 64) * (1.1 - t * 0.5);
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.line(
            r,
            [
              [x - L / 2, y],
              [x + L / 2, y + R.s() * 2],
            ],
            { w: R.r(3, 7) * (1 - t * 0.35), erase: sep.ink !== 'yellow', tin: 0.3, tout: 0.3 },
          ),
        );
      }
      const bill = [
        [-60, 170, 210, 170],
        [120, 270, 170, 115],
        [300, 225, 150, 110],
        [460, 290, 120, 70],
        [600, 262, 140, 60],
        [760, 210, 130, 90],
        [920, 165, 170, 90],
        [1080, 120, 150, 80],
        [230, 120, 220, 120],
        [700, 110, 280, 110],
        [40, 330, 90, 60],
        [530, 190, 150, 90],
        [215, 368, 80, 46],
        [398, 350, 64, 40],
        [850, 262, 84, 46],
        [990, 215, 70, 40],
      ];
      const clouds = [rect(-60, -60, 1200, 150)].concat(
        bill.map(([x, y, rx, ry]) => blob(R, x, y, rx, ry, 0.22, 56)),
      );
      for (const k of ['yellow', 'pink']) for (const P of clouds) S[k].fill(R, P, { rough: 2.5 });
      clouds.slice(1).forEach((P, i) => {
        let run = [];
        const flush = () => {
          if (run.length > 3) {
            const m = run[run.length >> 1],
              near = clamp(1 - Math.hypot(m[0] - OX, m[1] - OY) / 520);
            if (near > 0.05)
              S.blue.line(R, run, {
                w: 2 + near * 7,
                erase: true,
                dry: 0.6,
                tin: 0.35,
                tout: 0.35,
                wob: 1,
              });
          }
          run = [];
        };
        for (let k = 0; k < P.length; k++) {
          const [x, y] = P[k],
            cy = bill[i][1];
          const shows =
            y > cy + bill[i][3] * 0.25 &&
            y > 90 &&
            !clouds.slice(1).some((Q, j) => j !== i && inside(Q, x, y + 6));
          if (shows) run.push([x, y + 3]);
          else flush();
        }
        flush();
      });
      S.blue.tint(R, FULL, (x, y) => (y < 380 ? toneRad(OX, OY, 10, 165, 1, 0, E.io)(x, y) : 0), {
        cell: 9,
        erase: true,
      });
      S.blue.crayon(R, rect(380, 60, 520, 330), {
        angle: -0.25,
        sp: 5,
        w: 3,
        v: toneRad(OX, OY - 10, 30, 230, 0.7, 0),
        erase: true,
      });
      S.pink.tint(R, FULL, (x, y) => (y < 360 ? toneRad(OX, OY, 0, 70, 0.9, 0)(x, y) : 0), {
        cell: 8,
        erase: true,
      });
      for (const [a, b] of [
        [
          [OX - 6, OY - 8],
          [480, 205],
        ],
        [
          [OX + 8, OY - 12],
          [790, 170],
        ],
        [
          [OX - 20, OY - 30],
          [610, 110],
        ],
      ]) {
        const P = a_bolt(R, a, b, 18, 1.05);
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, P, { w: 2.6, erase: true, tin: 0.05, tout: 0.7, wob: 0.3 }),
        );
        const q = along(P, 0.5),
          a2 = q.a + R.s() * 1.2;
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(
            r,
            a_bolt(r, [q.x, q.y], [q.x + Math.cos(a2) * 60, q.y + Math.sin(a2) * 60], 14, 1),
            { w: 1.8, erase: true, tin: 0.05, tout: 0.7 },
          ),
        );
      }
      const back = smooth(
        [
          [-60, 1e3],
          [140, 968],
          [320, 925],
          [480, 872],
          [610, 815],
          [710, 758],
          [790, 720],
          [860, 704],
        ],
        false,
        2,
      );
      const lip = smooth(
        [
          [860, 704],
          [912, 709],
          [955, 730],
          [988, 764],
          [1002, 804],
          [996, 842],
          [976, 864],
        ],
        false,
        2,
      );
      const under = [
        [962, 848],
        [940, 832],
        [912, 834],
        [892, 856],
        [888, 890],
        [906, 928],
        [964, 952],
        [1050, 962],
        [1140, 968],
        [1140, 1140],
        [-60, 1140],
      ];
      const crest = back.concat(lip.slice(1));
      const body = crest.concat(under);
      for (const k of ['blue', 'pink', 'yellow']) S[k].fill(R, body, { rough: 1.4 });
      const band = (x, y) => {
        const d = y - a_yAt(back, Math.min(x, 860));
        return x < 360 || x > 940 ? 0 : clamp(1 - Math.abs(d - 34) / 30) * a_ss(360, 620, x);
      };
      S.pink.tint(R, body, (x, y) => band(x, y) * 1.3, { cell: 7, angle: 0.5, erase: true });
      S.blue.tint(R, body, (x, y) => band(x, y) ** 1.5 * 0.55, { cell: 7, angle: 0.3, erase: true });
      for (let i = 0; i < 18; i++) {
        const x = R.r(420, 900),
          y0 = a_yAt(back, Math.min(x, 860)) + R.r(20, 60),
          L = R.r(40, 150);
        S.pink.line(
          R,
          [
            [x, y0],
            [x - L * 0.35, y0 + L],
          ],
          { w: R.r(2, 4), erase: true, dry: 0.6, tin: 0.2, tout: 0.6 },
        );
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.line(
          r,
          crest.filter((p) => p[0] > 560),
          { w: 11, erase: true, dry: 0.3, tin: 0.45, tout: 0.05, wob: 1.5 },
        ),
      );
      const fingers = [];
      const finger = (x, y, a, L, w, curl, depth) => {
        const sp = [];
        for (let k = 0; k <= 7; k++) {
          const t = k / 7,
            aa = a + t * t * curl + Math.sin(t * 5 + L) * 0.15;
          sp.push([x + Math.cos(aa) * L * t, y + Math.sin(aa) * L * t]);
        }
        fingers.push(ribbon(sp, (t) => lerp(w, 0.6, t ** 0.75), 3));
        if (depth > 0 && L > 34) {
          const q = along(sp, R.r(0.3, 0.55));
          finger(
            q.x,
            q.y,
            q.a - R.r(0.3, 0.8),
            L * R.r(0.35, 0.55),
            w * 0.55,
            curl * R.r(0.6, 1.2),
            depth - 1,
          );
        }
      };
      const ts = Array.from({ length: 8 }, () => R.r(0.04, 0.95)).sort((a, b) => a - b);
      for (const t of ts) {
        const p = along(lip, t),
          n = Math.atan2(-Math.cos(p.a), Math.sin(p.a));
        finger(p.x, p.y, n + R.r(-0.1, 0.8), R.r(18, 72) * (1.1 - t * 0.4), R.r(5, 10), R.r(1, 2.6), 1);
      }
      for (const k of ['blue', 'pink', 'yellow']) S[k].fillMany(R, fingers, { erase: true });
      const spray = [];
      for (let i = 0; i < 130; i++) {
        const t = R.f(),
          a = -1.3 + t * 2.4,
          d = R.r(20, 110) * (1 - t * 0.3);
        spray.push([940 + Math.cos(a) * d * 1.2, 770 + Math.sin(a) * d, R.r(1.2, 4) * (1 - d / 160)]);
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dots(r, spray, { erase: true }));
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.crayon(r, FULL, { angle: 1.92, sp: 15, w: 1.7, v: 0.26, erase: true }),
      );
      const trunk = a_bolt(R, [OX, OY], [SX, HZ - 2], 46, 0.55);
      const paths = [
        [trunk, 5.2, 0.1],
        [a_bolt(R, [170, 352], [236, HZ - 1], 30, 0.6), 1.2, 0.2],
      ];
      for (let k = 0; k < 7; k++) {
        const t = R.r(0.06, 0.72),
          p = along(trunk, t),
          side = k < 3 ? -1 : 1,
          ang = Math.PI / 2 + side * R.r(0.35, 0.95),
          L = R.r(60, 320) * (1 - t * 0.5);
        const br = a_bolt(R, [p.x, p.y], [p.x + Math.cos(ang) * L, p.y + Math.sin(ang) * L], 26, 0.7);
        paths.push([br, R.r(1.6, 2.6), 0.5]);
        if (L > 150)
          for (let j = 0; j < 2; j++) {
            const q = along(br, R.r(0.25, 0.7)),
              a2 = ang + R.s() * 0.8,
              L2 = L * R.r(0.25, 0.45);
            paths.push([
              a_bolt(R, [q.x, q.y], [q.x + Math.cos(a2) * L2, q.y + Math.sin(a2) * L2], 16, 0.8),
              1.1,
              0.6,
            ]);
          }
      }
      for (const [P, w, to] of paths)
        S.blue.line(R, P, { w: w * 4 + 5, erase: true, tin: 0.02, tout: to, wob: 0.3, jit: 0.5 });
      for (const [P, w, to] of paths)
        S.same(['pink', 'yellow'], (sep, r) =>
          sep.line(r, P, {
            w: w * 2 + 1.5,
            erase: sep.ink === 'pink',
            tin: 0.02,
            tout: to,
            wob: 0.3,
            jit: 0.3,
          }),
        );
      for (const [P, w, to] of paths)
        if (w > 1.5)
          S.yellow.line(R, P, {
            w: w * 0.8,
            erase: true,
            tin: 0.03,
            tout: to + 0.1,
            wob: 0.2,
            jit: 0.2,
          });
    },
  );
  plate(
    'falls',
    {
      about: 'a waterfall pouring into a sunlit sandstone gorge, ferns hanging off its ledges',
      mood: 'bright',
    },
    (S, R) => {
      const LIP = 176,
        POOL = 800,
        IX = 545;
      S.yellow.flood();
      S.pink.tint(R, FULL, (x, y) => 0.36 + 0.3 * fbm(x * 5e-3, y * 0.012, 4), { cell: 9 });
      const backR = [
        [410, -60],
        [710, -60],
        [650, 300],
        [640, POOL + 20],
        [450, POOL + 20],
        [440, 300],
      ];
      S.pink.tint(R, backR, 0.5, { cell: 9, angle: 0.6 });
      S.blue.tint(R, backR, (x, y) => 0.42 + 0.25 * fbm(x * 0.01, y * 4e-3, 6), { cell: 9 });
      const slit = a_jag(R, [492, -60], [552, 38], 0.16, 3).concat(
        a_jag(R, [552, 38], [624, -60], 0.16, 3).slice(1),
      );
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, slit, { erase: true, rough: 2 }));
      const brow = a_jag(R, [424, 108], [672, 116], 0.2, 4);
      const lipTop = smooth(
        [
          [450, LIP + 12],
          [500, LIP - 4],
          [548, LIP - 10],
          [598, LIP - 4],
          [640, LIP + 10],
        ],
        false,
        2,
      );
      const rock = brow.concat([[672, LIP + 30]], lipTop.slice().reverse(), [[424, LIP + 30]]);
      S.pink.fill(R, rock, { rough: 2 });
      S.blue.tint(R, rock, 0.55, { cell: 8 });
      S.pink.line(R, brow, { w: 10, erase: true, dry: 0.5, tin: 0.1, tout: 0.1, wob: 2 });
      const slab = (side, xin, top, bot, drift, shade) => {
        const outer = side < 0 ? -60 : 1140;
        const topE = a_jag(R, [outer, top + R.r(-50, 50)], [xin, top], 0.11, 5);
        const inE = a_jag(R, [xin, top], [xin + drift, bot], 0.05, 5);
        const poly = topE.concat(inE.slice(1), [[outer, bot]]);
        S.pink.fill(R, poly, { erase: true });
        S.blue.fill(R, poly, { erase: true });
        S.pink.tint(R, poly, (x, y) => 0.4 + shade + 0.3 * fbm(x * 6e-3, y * 0.016, 9 + xin), {
          cell: 9,
        });
        const yTop = (x) => a_yAt(side < 0 ? topE : topE.slice().reverse(), x);
        for (let k = 0; k < 7; k++) {
          const f = (k + R.f()) / 7,
            P = [];
          for (let s = 0; s <= 1.001; s += 0.05) {
            const x = lerp(outer, xin + drift * f, s),
              y0 = lerp(yTop(x) + 40, bot - 20, f);
            P.push([x, y0 + Math.sin(s * 5 + k) * 8]);
          }
          S.pink.line(R, P, { w: R.r(3, 7), dry: 0.75, tin: 0.2, tout: 0.2, wob: 3 });
        }
        const EX = [],
          swap = inE.map(([a, b]) => [b, a]);
        for (let y = -60; y <= LH + 60; y += 6) EX.push(a_yAt(swap, y));
        S.blue.tint(
          R,
          poly,
          (x, y) =>
            0.32 *
            clamp(1 - ((x - EX[clamp(Math.round((y + 60) / 6), 0, EX.length - 1)]) * -side) / 45) **
              1.3,
          { cell: 8 },
        );
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, inE, { w: 7, dry: 0.55, tin: 0.05, tout: 0.1, wob: 2 }),
        );
        S.pink.line(R, topE, { w: 13, erase: true, dry: 0.35, tin: 0.05, tout: 0.05, wob: 2 });
        S.blue.line(R, shift(topE, 0, 14), { w: 7, dry: 0.6, tin: 0.1, tout: 0.1, wob: 3 });
        return { topE, inE, poly };
      };
      const walls = [
        slab(-1, 466, 150, 900, -72, 0.16),
        slab(1, 624, 128, 900, 74, 0.16),
        slab(1, 784, 50, 1140, 18, 0.08),
        slab(-1, 348, 110, 1140, -30, 0.08),
        slab(-1, 226, 468, 1140, -20, 0),
        slab(1, 930, 580, 1140, -24, 0),
        slab(-1, 92, 780, 1140, 10, -0.05),
      ];
      const cL = [],
        cR = [];
      for (let i = 0; i <= 30; i++) {
        const t = i / 30,
          y = lerp(120, POOL + 40, t),
          tt = clamp((y - LIP) / (POOL - LIP)),
          g = clamp(0.25 + t * 1.5);
        cL.push([lerp(454, 404, tt ** 1.2) - (16 + (20 + 64 * noise(t * 6, 3, 61) ** 1.4) * g), y]);
        cR.push([lerp(638, 694, tt ** 1.2) + 16 + (20 + 64 * noise(t * 6, 4, 61) ** 1.4) * g, y]);
      }
      const jagL = [],
        jagR = [];
      for (let i = 1; i < cL.length; i++) {
        jagL.push(...a_jag(R, cL[i - 1], cL[i], 0.18, 2).slice(i > 1 ? 1 : 0));
        jagR.push(...a_jag(R, cR[i - 1], cR[i], 0.18, 2).slice(i > 1 ? 1 : 0));
      }
      const cleft = jagL.concat(jagR.slice().reverse());
      S.pink.fill(R, cleft, { rough: 2 });
      S.blue.tint(R, cleft, (x, y) => 0.5 + 0.25 * fbm(x * 0.015, y * 6e-3, 5), { cell: 8 });
      S.blue.crayon(R, cleft, { angle: 1.5, sp: 4.5, w: 2.4, v: 0.5 });
      const cxL = (y) =>
          a_yAt(
            jagL.map(([a, b]) => [b, a]),
            y,
          ),
        cxR = (y) =>
          a_yAt(
            jagR.map(([a, b]) => [b, a]),
            y,
          );
      const LX = [],
        RX = [];
      for (let y = 0; y <= LH; y += 5) {
        LX.push(cxL(y));
        RX.push(cxR(y));
      }
      S.blue.tint(
        R,
        rect(160, 60, 760, POOL - 20),
        (x, y) => {
          const i = clamp(Math.round(y / 5), 0, LX.length - 1),
            l = LX[i],
            r = RX[i];
          return x < l ? 0.34 * clamp(1 - (l - x) / 60) : x > r ? 0.34 * clamp(1 - (x - r) / 60) : 0;
        },
        { cell: 8 },
      );
      for (let k = 0; k < 7; k++) {
        const side = k % 2 ? 1 : -1,
          y = R.r(260, 760),
          x0 = side < 0 ? cxL(y) : cxR(y);
        S.pink.line(
          R,
          [
            [x0 + side * 6, y],
            [x0 - side * R.r(26, 60), y + R.r(6, 20)],
          ],
          { w: R.r(5, 9), erase: true, dry: 0.45, tin: 0.05, tout: 0.6 },
        );
      }
      const fl = [],
        fr = [];
      for (let i = 0; i <= 26; i++) {
        const t = i / 26,
          y = lerp(LIP + 6, POOL + 20, t);
        fl.push([lerp(454, 404, t ** 1.2) + 7 * (noise(t * 9, 1, 44) - 0.5) * 2, y]);
        fr.push([lerp(638, 694, t ** 1.2) + 7 * (noise(t * 9, 2, 44) - 0.5) * 2, y]);
      }
      const falls = lipTop.concat(fr.slice(1), fl.slice(1).reverse());
      for (const k of ['blue', 'pink', 'yellow']) S[k].fill(R, falls, { erase: true, rough: 2 });
      S.blue.tint(R, falls, (x, y) => 0.45 * clamp(1 - (y - LIP) / 75) ** 1.1, { cell: 7 });
      S.blue.crayon(R, falls, {
        angle: 1.52,
        sp: 5,
        w: 2.6,
        v: (x, y) => 0.7 * clamp(1 - (y - LIP) / 120),
      });
      S.blue.line(R, shift(lipTop, 0, 26).slice(2, -2), { w: 7, erase: true, tin: 0.25, tout: 0.25 });
      S.blue.line(R, lipTop, { w: 5, tin: 0.05, tout: 0.05, press: 0.6 });
      const xl = (y) =>
          a_yAt(
            fl.map(([a, b]) => [b, a]),
            y,
          ),
        xr = (y) =>
          a_yAt(
            fr.map(([a, b]) => [b, a]),
            y,
          );
      for (let g = 0; g < 4; g++) {
        const t0 = 0.18 + g * 0.21 + R.s() * 0.03,
          y0 = R.r(500, 620),
          w1 = R.r(12, 26);
        const Q = [[lerp(xl(y0), xr(y0), t0), y0]];
        for (let y = y0 + 20; y <= POOL + 20; y += 20)
          Q.push([lerp(xl(y), xr(y), t0) + w1 * ((y - y0) / (POOL - y0)) ** 0.8, y]);
        for (let y = POOL + 20; y >= y0 + 20; y -= 20)
          Q.push([lerp(xl(y), xr(y), t0) - w1 * ((y - y0) / (POOL - y0)) ** 0.8 * 0.7, y]);
        S.same(['blue', 'pink'], (sep, r) => sep.fill(r, Q, { rough: 1.5 }));
      }
      for (let i = 0; i < 96; i++) {
        const t = R.f() ** 0.75,
          y0 = lerp(LIP + 60, POOL - 60, t),
          u = R.f(),
          x = lerp(xl(y0), xr(y0), u),
          L = lerp(40, 200, t);
        S.blue.line(
          R,
          [
            [x, y0],
            [x + (u - 0.5) * 18, y0 + L],
          ],
          { w: R.r(1.6, 4.6), dry: 0.7, tin: 0.3, tout: 0.5 },
        );
      }
      const fern = (x, y, a, L, n, bend, lit) => {
        const sp = [];
        for (let i = 0; i <= 14; i++) {
          const t = i / 14,
            aa = a + bend * t ** 1.6;
          sp.push([x + Math.cos(aa) * L * t, y + Math.sin(aa) * L * t]);
        }
        const leaves = [];
        for (let i = 0; i < n; i++) {
          const t = 0.08 + (i / n) * 0.9,
            p = along(sp, t),
            len = L * 0.22 * Math.sin(Math.PI * Math.min(1, (1 - t) * 0.85 + 0.15)) + 3,
            lw = len * 0.12 + 1;
          for (const s of [-1, 1]) {
            const la = p.a + s * R.r(1.1, 1.5),
              tx = p.x + Math.cos(la) * len + Math.cos(p.a) * len * 0.25,
              ty = p.y + Math.sin(la) * len + Math.sin(p.a) * len * 0.25 + len * 0.15;
            const mx = (p.x + tx) / 2,
              my = (p.y + ty) / 2,
              dd = Math.hypot(tx - p.x, ty - p.y) || 1,
              nx = -(ty - p.y) / dd,
              ny = (tx - p.x) / dd;
            leaves.push([
              [p.x, p.y],
              [mx + nx * lw, my + ny * lw],
              [tx, ty],
              [mx - nx * lw, my - ny * lw],
            ]);
          }
        }
        S.pink.fillMany(R, leaves, { erase: true });
        S.pink.line(R, sp, { w: 4, erase: true, tin: 0.05, tout: 0.7 });
        if (lit) {
          S.blue.fillMany(R, leaves, { erase: true });
          S.blue.line(R, sp, { w: 4, erase: true, tin: 0.05, tout: 0.7 });
        } else {
          S.blue.fillMany(R, leaves);
          S.blue.line(R, sp, { w: 3, tin: 0.05, tout: 0.7 });
        }
      };
      fern(-40, 250, 0.55, 360, 18, 1.2, 1);
      fern(-20, 300, 0.15, 300, 15, 1.7, 0);
      fern(60, 230, 0.9, 200, 12, 0.9, 1);
      fern(350, 116, 0.5, 150, 10, 1.4, 0);
      fern(372, 120, 1.1, 120, 9, 0.8, 1);
      fern(228, 474, 0.35, 180, 12, 1.5, 1);
      fern(212, 484, 1.25, 140, 10, 0.6, 0);
      fern(430, 110, 2, 110, 10, -0.9, 0);
      fern(700, 112, 1, 100, 9, 0.8, 1);
      fern(1120, 60, 2.6, 330, 20, -1.3, 0);
      fern(1100, 90, 3, 250, 14, -1.8, 1);
      fern(784, 56, 2.5, 140, 11, -1.1, 1);
      fern(930, 586, 2.9, 200, 13, -1.6, 0);
      fern(948, 590, 2.35, 160, 11, -1, 1);
      fern(1150, 620, 3.2, 260, 16, -1.2, 1);
      const moss = [];
      for (const w of walls) {
        const c = R.r(0.15, 0.85);
        for (let i = 0; i < 5; i++) {
          const p = along(w.topE, clamp(c + R.s() * 0.1));
          moss.push(blob(R, p.x + R.s() * 10, p.y + R.r(-2, 10), R.r(8, 24), R.r(6, 14), 0.35, 14));
        }
      }
      for (let i = 0; i < 6; i++) {
        const p = along(brow, R.r(0.3, 0.7));
        moss.push(blob(R, p.x, p.y + R.r(0, 14), R.r(10, 26), R.r(6, 14), 0.3, 14));
      }
      S.pink.fillMany(R, moss, { erase: true });
      S.blue.fillMany(
        R,
        moss.filter((_, i) => i % 3 === 0),
        { erase: true },
      );
      S.blue.fillMany(
        R,
        moss.filter((_, i) => i % 3 === 1),
      );
      const pool = [
        [-60, POOL],
        ...wave(-60, 1140, POOL + 6, 5, 240, 1.4, 20).slice(1),
        [1140, LH + 60],
        [-60, LH + 60],
      ];
      S.pink.fill(R, pool, { erase: true });
      S.blue.fill(R, pool, { erase: true });
      S.yellow.tint(R, pool, (x, y) => 1 - 0.55 * clamp(1 - Math.hypot((x - IX) / 2, y - POOL) / 240), {
        cell: 9,
        erase: true,
      });
      S.blue.tint(R, pool, (x, y) => 0.38 + 0.5 * clamp(Math.hypot((x - IX) / 2.1, y - POOL) / 360), {
        cell: 9,
      });
      S.pink.tint(R, pool, (x, y) => 0.45 * clamp((Math.abs(x - IX) - 250) / 450) ** 1.5, { cell: 9 });
      for (let k = 0; k < 7; k++) {
        const rr = 190 + k * 70 + R.r(-12, 12);
        for (let j = 0; j < 4; j++) {
          const a0 = R.r(0.1, 2.8),
            span = R.r(0.2, 0.7);
          S.same(['blue', 'yellow', 'pink'], (sep, r) =>
            sep.ring(r, IX + R.s() * 20, POOL + 50 + k * 16, rr, {
              sq: 0.22,
              a0,
              span,
              w: lerp(8, 3, k / 6),
              erase: true,
              tin: 0.3,
              tout: 0.3,
            }),
          );
        }
      }
      for (const s of [-1, 1])
        for (let k = 0; k < 4; k++) {
          const x0 = IX + s * R.r(60, 180),
            y0 = R.r(900, 960),
            P = [
              [x0, y0],
              [x0 + s * R.r(90, 240), LH + 20],
            ];
          S.same(['blue', 'yellow'], (sep, r) =>
            sep.line(r, P, { w: R.r(3, 6), erase: true, dry: 0.5, tin: 0.2, tout: 0.4 }),
          );
        }
      const puffs = [];
      const puffC = [];
      for (let i = 0; i < 30; i++) {
        const t = R.f(),
          x = lerp(340, 750, t) + R.s() * 20,
          hgt = Math.sin(Math.PI * t) ** 0.7,
          y = POOL + 34 - hgt * R.r(10, 110),
          r = R.r(20, 50) * (0.5 + 0.6 * hgt);
        puffs.push(blob(R, x, y, r, r * 0.85, 0.28, 20));
        puffC.push([x, y, r]);
      }
      puffs.push(blob(R, IX, POOL + 44, 250, 40, 0.15, 40));
      for (const k of ['blue', 'pink', 'yellow']) S[k].fillMany(R, puffs, { erase: true });
      puffs.slice(0, puffC.length).forEach((P, i) => {
        const [x, y, r] = puffC[i];
        S.blue.stipple(R, P, (px, py) => 0.6 * clamp(((px - x) * 0.5 + (py - y)) / r + 0.1) ** 1.4, {
          sp: 3.4,
          size: 2.2,
        });
      });
      S.blue.stipple(
        R,
        rect(280, 780, 540, 120),
        (x, y) => 0.4 * clamp((y - 800) / 80) * (0.3 + 0.7 * noise(x * 0.03, y * 0.03, 4)),
        { sp: 3.6, size: 2.2 },
      );
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.stipple(r, rect(160, 440, 780, 440), toneRad(IX, POOL - 20, 120, 400, 0.45, 0), {
          sp: 7,
          size: 3.4,
          erase: true,
        }),
      );
    },
  );
  plate(
    'wave',
    {
      about: 'a great wave plunging over its own hollow at sunset, claws of foam flying',
      mood: 'wild',
    },
    (S, R) => {
      const HZ = 664,
        SU = [952, 632];
      S.yellow.flood();
      S.pink.tint(R, FULL, toneLin(0, -40, 0, HZ, 0.92, 0.08, E.io), { cell: 10 });
      S.pink.fill(R, circ(SU[0], SU[1], 30, 40), { rough: 1 });
      const far = [
        [-60, HZ],
        ...wave(-60, 1140, HZ, 1.5, 50, 0, 12).slice(1),
        [1140, 1140],
        [-60, 1140],
      ];
      S.yellow.fill(R, far, { erase: true });
      S.pink.fill(R, far, { erase: true });
      S.blue.fill(R, far);
      S.pink.tint(R, far, (x, y) => 0.3 + 0.35 * clamp((y - HZ) / 300), { cell: 9 });
      for (let i = 0; i < 22; i++) {
        const t = i / 22,
          y = HZ + 6 + t ** 1.3 * 130,
          half = 46 + t * 70,
          x = SU[0] + R.s() * half * 0.6,
          L = R.r(14, 60) * (1 - t * 0.4);
        const orange = R.p(0.4);
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.line(
            r,
            [
              [x - L / 2, y],
              [x + L / 2, y + r.s()],
            ],
            {
              w: R.r(3, 6),
              erase: sep.ink === 'blue' || (sep.ink === 'pink' && !orange),
              tin: 0.3,
              tout: 0.3,
            },
          ),
        );
      }
      const outer = smooth(
        [
          [-60, 1140],
          [-60, 650],
          [40, 606],
          [110, 548],
          [168, 522],
          [214, 540],
          [262, 520],
          [330, 432],
          [410, 322],
          [510, 222],
          [630, 158],
          [760, 164],
          [868, 236],
          [928, 356],
          [922, 480],
          [872, 572],
          [806, 630],
          [752, 648],
        ],
        false,
        3,
      );
      const inner = smooth(
        [
          [752, 648],
          [742, 598],
          [722, 530],
          [676, 478],
          [604, 458],
          [540, 484],
          [506, 560],
          [520, 650],
          [578, 722],
          [676, 764],
          [820, 784],
          [1e3, 794],
          [1140, 802],
          [1140, 1140],
        ],
        false,
        3,
      );
      const body = outer.concat(inner);
      S.yellow.fill(R, body, { erase: true });
      S.pink.fill(R, body, { erase: true });
      S.blue.fill(R, body);
      S.pink.tint(R, body, (x, y) => clamp(0.12 + (y - 300) / 560 + (x < 300 ? 0.12 : 0)), { cell: 9 });
      S.yellow.tint(
        R,
        body,
        (x, y) => clamp(1 - Math.hypot((x - 790) / 190, (y - 330) / 230)) ** 0.8 * 0.95,
        { cell: 9 },
      );
      S.blue.tint(R, body, (x, y) => clamp(1 - Math.hypot((x - 800) / 140, (y - 290) / 140)) * 0.5, {
        cell: 9,
        erase: true,
      });
      const hollow = [];
      {
        let top = false;
        for (const p of inner) {
          if (p[1] < 520) top = true;
          if (top && p[1] > 648) break;
          hollow.push(p);
        }
      }
      S.blue.tint(R, hollow, (x, y) => 0.2 + 0.45 * clamp((x - 520) / 240) ** 1.2, { cell: 8 });
      S.pink.tint(R, hollow, (x, y) => 0.25 * clamp(1 - (y - 470) / 160), { cell: 8 });
      for (let k = 0; k < 7; k++) {
        const P = hollow
          .slice(2, -2)
          .map(([x, y]) => [lerp(x, 628, k * 0.1 + 0.05), lerp(y, 600, k * 0.1 + 0.05)]);
        S.blue.line(R, P.slice(0, Math.round(P.length * R.r(0.4, 0.8))), {
          w: R.r(2, 4),
          dry: 0.5,
          tin: 0.3,
          tout: 0.5,
        });
      }
      const clip = (P) => {
        const runs = [];
        let cur = [];
        for (const p of P) {
          if (inside(body, p[0], p[1])) cur.push(p);
          else {
            if (cur.length > 3) runs.push(cur);
            cur = [];
          }
        }
        if (cur.length > 3) runs.push(cur);
        return runs;
      };
      const guide = resample(
        inner.filter((p) => p[1] < 760),
        14,
      );
      for (let k = 0; k < 14; k++) {
        const t = (k + R.f() * 0.6) / 14,
          sc = 1 + 0.08 + t ** 1.35 * 1.2,
          cx = 630 + R.s() * 50,
          cy = 600 + R.s() * 40 + t * 60,
          sx = 1 + R.s() * 0.14,
          sy = 1 + R.s() * 0.14,
          ph = R.r(0, 6);
        const P = turn(
          guide.map(([x, y], i) => [
            cx + (x - cx) * sc * sx + Math.sin(i * 0.2 + ph) * 8,
            cy + (y - cy) * sc * sy + Math.sin(i * 0.07 + ph) * 22 * t,
          ]),
          cx,
          cy,
          R.s() * 0.12,
        );
        const s0 = R.r(0, 0.3),
          s1 = R.r(0.6, 1);
        for (const run of clip(P.slice(Math.floor(P.length * s0), Math.ceil(P.length * s1)))) {
          if (k % 3 === 2)
            S.blue.line(R, run, {
              w: R.r(2.5, 5),
              erase: true,
              tin: R.r(0.15, 0.6),
              tout: R.r(0.15, 0.6),
              dry: 0.4,
            });
          else
            S.pink.line(R, run, {
              w: R.r(3, 7) * (1 - t * 0.3),
              tin: R.r(0.15, 0.6),
              tout: R.r(0.15, 0.6),
              press: 0.6,
            });
        }
      }
      for (let i = 0; i < 10; i++) {
        const x0 = R.r(-60, 330),
          y0 = R.r(660, 880),
          L = R.r(90, 220),
          P = [];
        for (let s = 0; s <= 1.001; s += 0.1)
          P.push([x0 + s * L, y0 - s * L * 0.36 + Math.sin(s * Math.PI) * -10]);
        for (const run of clip(P)) {
          if (i % 2) S.pink.line(R, run, { w: R.r(3, 6), tin: 0.4, tout: 0.4, dry: 0.3 });
          else S.blue.line(R, run, { w: R.r(2, 4), erase: true, tin: 0.4, tout: 0.4, dry: 0.5 });
        }
      }
      const crestT = outer.slice(Math.floor(outer.length * 0.5));
      const fw = (t) =>
        (12 + 30 * Math.sin(Math.PI * Math.min(1, t * 1.1)) ** 0.6) *
        (1 + 0.35 * Math.sin(t * 37) * Math.sin(t * 11));
      const foamBand = ribbon(crestT, fw, 5);
      for (const k of ['blue', 'pink', 'yellow']) S[k].fill(R, foamBand, { erase: true, rough: 4 });
      const under = ribbon(
        resample(crestT, 5).map((p, i, A) => {
          const B = A[Math.min(A.length - 1, i + 1)],
            Q = A[Math.max(0, i - 1)];
          let nx = Q[1] - B[1],
            ny = B[0] - Q[0];
          const dd = Math.hypot(nx, ny) || 1;
          const t = i / (A.length - 1);
          return [p[0] + (nx / dd) * fw(t) * 0.6, p[1] + (ny / dd) * fw(t) * 0.6];
        }),
        (t) => fw(t) * 0.42,
        5,
      );
      S.blue.stipple(R, under, 0.55, { sp: 3.6, size: 2.4 });
      S.blue.hatch(R, under, { angle: 2.2, sp: 6, w: 1.6, v: 0.7 });
      const claws = [],
        drops = [];
      const claw = (x, y, a, L, w, depth) => {
        const sp = [],
          curl = R.r(0.35, 0.9);
        for (let i = 0; i <= 8; i++) {
          const t = i / 8,
            aa = a + curl * t * t;
          sp.push([x + Math.cos(aa) * L * t, y + Math.sin(aa) * L * t]);
        }
        const S2 = smooth(sp, false, 1);
        claws.push(ribbon(S2, (u) => lerp(w, 0.4, u ** 0.8), 3));
        if (depth > 0) {
          const n = R.i(2, 3);
          for (let j = 0; j < n; j++) {
            const q = along(S2, R.r(0.3, 0.7));
            claw(q.x, q.y, q.a + R.r(-0.3, 0.7), L * R.r(0.35, 0.6), w * 0.55, depth - 1);
          }
        } else {
          const e = S2[S2.length - 1];
          for (let j = 0; j < 4; j++)
            drops.push([e[0] + R.s() * 8, e[1] + j * R.r(8, 16), R.r(1.5, 4) * (1 - j * 0.18)]);
        }
      };
      for (let i = 0; i < 8; i++) {
        const t = 0.35 + (i / 7) * 0.62,
          p = along(crestT, Math.min(0.99, t)),
          nx = Math.sin(p.a),
          ny = -Math.cos(p.a);
        const a = Math.atan2(ny * 0.9 + Math.sin(p.a) * 0.4, nx * 0.9 + Math.cos(p.a) * 0.4);
        claw(p.x + nx * 18, p.y + ny * 18, a, R.r(90, 150) * (0.6 + 0.5 * t), R.r(12, 17), 2);
      }
      for (let i = 0; i < 4; i++) {
        const x = 120 + i * 30,
          y = 530 + Math.abs(i - 1.5) * 8;
        claw(x, y, -0.9 + i * 0.25, R.r(30, 60), R.r(6, 9), 1);
      }
      for (const k of ['blue', 'pink', 'yellow']) {
        S[k].fillMany(R, claws, { erase: true });
        S[k].dots(R, drops, { erase: true });
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.fill(
          r,
          ribbon(
            smooth(
              [
                [60, 590],
                [120, 548],
                [170, 524],
                [220, 540],
                [262, 524],
              ],
              false,
              2,
            ),
            (t) => 4 + 10 * Math.sin(Math.PI * t),
            4,
          ),
          { erase: true, rough: 3 },
        ),
      );
      S.blue.line(R, outer.slice(Math.floor(outer.length * 0.18), Math.floor(outer.length * 0.5)), {
        w: 5,
        tin: 0.2,
        tout: 0.3,
        press: 0.5,
      });
      S.same(['pink', 'yellow'], (sep, r) =>
        sep.stipple(
          r,
          FULL,
          (x, y) => clamp(1 - Math.hypot((x - 720) / 300, (y - 120) / 110)) ** 0.9 * 0.85,
          { sp: 5, size: 3.4, erase: true },
        ),
      );
      S.same(['pink', 'yellow'], (sep, r) =>
        sep.stipple(r, FULL, (x, y) => clamp(1 - Math.hypot((x - 980) / 110, (y - 420) / 170)) * 0.6, {
          sp: 6,
          size: 3,
          erase: true,
        }),
      );
      const churn = (x, y) => clamp(1 - Math.hypot((x - 800) / 230, (y - 780) / 50)) ** 0.7;
      S.same(['blue', 'pink'], (sep, r) =>
        sep.stipple(r, rect(520, 700, 560, 160), churn, { sp: 4, size: 3.2, erase: true }),
      );
      for (let i = 0; i < 22; i++) {
        const x = R.r(580, 1060),
          y = 780 + R.s() * 30 * churn(x, 780);
        if (churn(x, y) < 0.15) continue;
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(
            r,
            [
              [x - 40, y + R.s() * 4],
              [x, y - 6],
              [x + 50, y + R.s() * 4],
            ],
            { w: R.r(4, 9), erase: true, dry: 0.6, tin: 0.3, tout: 0.3 },
          ),
        );
      }
      const nearTop = smooth(
        [
          [-60, 860],
          [90, 842],
          [230, 868],
          [370, 924],
          [520, 1e3],
          [660, 1140],
        ],
        false,
        3,
      );
      const near = nearTop.concat([[-60, 1140]]);
      for (const k of ['blue', 'pink', 'yellow']) S[k].fill(R, near, { rough: 2 });
      S.pink.tint(R, near, (x, y) => clamp(1 - (y - a_yAt(nearTop, x)) / 50) * 0.9, {
        cell: 7,
        erase: true,
      });
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.line(
          r,
          nearTop.filter((p) => p[0] < 520),
          { w: 9, erase: true, dry: 0.5, tin: 0.05, tout: 0.4, wob: 3 },
        ),
      );
      for (let k = 0; k < 6; k++) {
        const x0 = R.r(-40, 380),
          L = R.r(80, 200),
          P = [];
        for (let x = x0; x < x0 + L; x += 12)
          P.push([x, a_yAt(nearTop, x) + 30 + k * 18 + Math.sin(x * 0.03 + k) * 8]);
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.line(r, P, { w: R.r(3, 6), erase: true, dry: 0.8, tin: 0.3, tout: 0.3, wob: 4 }),
        );
      }
      const lace = [];
      for (let i = 0; i < 110; i++) {
        const x = R.r(-40, 560),
          y = a_yAt(nearTop, x) + R.r(-6, 60) * R.f() ** 1.5;
        lace.push([x, y, R.r(1.6, 5)]);
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dots(r, lace, { erase: true }));
      S.blue.tint(
        R,
        body,
        (x, y) => (y < 800 ? 0 : 0.5 * clamp((y - 800) / 280) * clamp((x - 380) / 400)),
        { cell: 9, erase: true },
      );
      for (let i = 0; i < 26; i++) {
        const t = i / 26,
          y = 820 + t * 250,
          x = SU[0] - 20 + R.s() * (50 + t * 110),
          L = R.r(20, 90) * (0.6 + t);
        const orange = R.p(0.5);
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.line(
            r,
            [
              [x - L / 2, y],
              [x + L / 2, y + r.s() * 2],
            ],
            {
              w: R.r(4, 9),
              erase: sep.ink === 'blue' || (sep.ink === 'pink' && !orange),
              tin: 0.3,
              tout: 0.3,
            },
          ),
        );
      }
      for (let i = 0; i < 16; i++) {
        const y = R.r(820, 1060),
          x = R.r(300, 1080);
        if (y < a_yAt(nearTop, x) + 10 && x < 660) continue;
        const L = R.r(60, 200);
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(
            r,
            [
              [x, y],
              [x + L * 0.5, y - L * 0.08],
              [x + L, y - L * 0.05],
            ],
            { w: R.r(3, 7), erase: true, dry: 0.7, tin: 0.2, tout: 0.4 },
          ),
        );
      }
    },
  );
  function a_flakeStrokes(R, cx, cy, r, rot, kind) {
    const out = [],
      A60 = Math.PI / 3;
    const put = (P, wf, ang, g) => {
      const c = Math.cos(ang),
        s = Math.sin(ang);
      out.push([P.map(([x, y]) => [cx + (x * c - y * s) * g, cy + (x * s + y * c) * g]), wf]);
    };
    if (kind === 'column') {
      const L = r * 0.75,
        w = r * 0.22;
      put(
        [
          [-L, -w],
          [L, -w],
        ],
        0.7,
        rot,
        1,
      );
      put(
        [
          [-L, w],
          [L, w],
        ],
        0.7,
        rot,
        1,
      );
      put(
        [
          [-L, 0],
          [L, 0],
        ],
        0.35,
        rot,
        1,
      );
      for (const e of [-1, 1]) {
        put(
          [
            [e * L, -r * 0.62],
            [e * L, r * 0.62],
          ],
          1.1,
          rot,
          1,
        );
        put(
          [
            [e * L * 0.94, -r * 0.5],
            [e * L * 0.94, r * 0.5],
          ],
          0.45,
          rot,
          1,
        );
      }
      return out;
    }
    if (kind === 'needle') {
      for (let k = 0; k < 7; k++) {
        const a = rot + R.s() * 0.35,
          L = r * R.r(0.5, 1),
          o = R.s() * r * 0.25;
        put(
          [
            [-L, o],
            [L, o + R.s() * r * 0.05],
          ],
          R.r(0.35, 0.7),
          a,
          1,
        );
      }
      return out;
    }
    for (let arm = 0; arm < 6; arm++) {
      const ang = rot + arm * A60 + R.s() * 0.025,
        g = R.r(0.86, 1.04),
        strokes = [];
      const tipBend = R.s() * 0.08;
      strokes.push([
        [
          [r * 0.1, 0],
          [r * 0.6, R.s() * r * 6e-3],
          [r * 0.97, tipBend * r * 0.2],
        ],
        1,
      ]);
      if (kind === 'sector') {
        const hw = r * 0.56;
        strokes.push([
          [
            [r * 0.1, 0],
            [r * 0.82, 0],
          ],
          0.3,
        ]);
        for (const s of [-1, 1])
          for (const f of [0.4, 0.62, 0.84])
            strokes.push([
              [
                [r * f, s * r * 0.02],
                [r * f - hw * 0.25, s * hw * f * 0.9],
              ],
              0.4,
            ]);
        strokes.push([
          [
            [r * 0.86, 0],
            [r * 0.86 * Math.cos(A60 / 2) * 1.02, r * 0.86 * Math.sin(A60 / 2) * 1.02],
          ],
          0.8,
        ]);
        strokes.push([
          [
            [r * 0.86, 0],
            [r * 0.86 * Math.cos(A60 / 2) * 1.02, -r * 0.86 * Math.sin(A60 / 2) * 1.02],
          ],
          0.8,
        ]);
      } else {
        const nb = kind === 'fern' ? R.i(7, 9) : kind === 'dendrite' ? R.i(3, 4) : R.i(2, 3),
          ba = kind === 'star' ? 0.8 : A60;
        for (let b = 0; b < nb; b++) {
          const pos = lerp(0.3, 0.86, (b + 0.5) / nb) + R.s() * 0.02,
            len = r * (kind === 'fern' ? 0.19 : R.r(0.22, 0.42)) * (1 - pos * 0.55);
          for (const s of [-1, 1]) {
            if (R.p(0.1)) continue;
            const bx = pos * r,
              ll = len * R.r(0.8, 1.1),
              tip = [bx + Math.cos(ba) * ll, s * Math.sin(ba) * ll];
            strokes.push([[[bx, 0], tip], 0.7]);
            if (kind === 'dendrite' && ll > r * 0.15)
              for (const f of [0.4, 0.7]) {
                const mx = bx + Math.cos(ba) * ll * f,
                  my = s * Math.sin(ba) * ll * f,
                  sl = ll * (1 - f) * 0.7;
                strokes.push(
                  [
                    [
                      [mx, my],
                      [mx + sl, my],
                    ],
                    0.45,
                  ],
                  [
                    [
                      [mx, my],
                      [mx + Math.cos(2 * A60) * sl, my + s * Math.sin(2 * A60) * sl],
                    ],
                    0.45,
                  ],
                );
              }
          }
        }
        const tp = r * 0.09;
        strokes.push(
          [
            [
              [r * 0.97, 0],
              [r * 0.97 + Math.cos(A60) * tp, Math.sin(A60) * tp],
            ],
            0.55,
          ],
          [
            [
              [r * 0.97, 0],
              [r * 0.97 + Math.cos(A60) * tp, -Math.sin(A60) * tp],
            ],
            0.55,
          ],
        );
      }
      for (const [P, wf] of strokes) put(P, wf, ang, g);
    }
    return out;
  }
  function a_flake(R, S, inks, cx, cy, r, rot, kind, o = {}) {
    const w0 = o.w ?? r * 0.036 + 2.4,
      strokes = a_flakeStrokes(R, cx, cy, r, rot, kind),
      six = kind !== 'column' && kind !== 'needle';
    const hexR = kind === 'plate' ? r * 0.34 : kind === 'sector' ? r * 0.2 : r * 0.16;
    if (kind === 'sector') {
      S.same(inks, (sep, rr) => {
        sep.fill(
          rr,
          circ(cx, cy, r * 0.9, 6, rot + Math.PI / 6).map(([x, y]) => [x + rr.s() * 2, y + rr.s() * 2]),
          { rough: 1.5, erase: true },
        );
        for (let a = 0; a < 6; a++) {
          const ang = rot + (a * Math.PI) / 3;
          sep.line(
            rr,
            [
              [cx + Math.cos(ang) * r * 0.7, cy + Math.sin(ang) * r * 0.7],
              [cx + Math.cos(ang) * r * 1.02, cy + Math.sin(ang) * r * 1.02],
            ],
            { w: w0 * 1.4, tin: 0.05, tout: 0.3, erase: true },
          );
        }
      });
      for (const [P, wf] of strokes)
        S.blue.line(R, P, { w: Math.max(1.4, w0 * wf * 0.45), tin: 0.1, tout: 0.2 });
      for (const f of [0.3, 0.62])
        S.blue.line(
          R,
          circ(cx, cy, r * 0.9 * f, 6, rot + Math.PI / 6).concat([
            [
              cx + Math.cos(rot + Math.PI / 6) * r * 0.9 * f,
              cy + Math.sin(rot + Math.PI / 6) * r * 0.9 * f,
            ],
          ]),
          { w: Math.max(1.4, w0 * 0.35), tin: 0.05, tout: 0.05, dry: 0.3 },
        );
      return;
    }
    S.same(inks, (sep, rr) => {
      for (const [P, wf] of strokes)
        sep.line(rr, P, {
          w: w0 * wf,
          tin: 0.06,
          tout: 0.15,
          wob: 0.7,
          jit: 0.2,
          press: 0.3,
          erase: true,
        });
      if (six) sep.fill(rr, circ(cx, cy, hexR, 6, rot), { rough: 0.8, erase: true });
      if (kind === 'column')
        sep.fill(rr, turn(rect(cx - r * 0.75, cy - r * 0.22, r * 1.5, r * 0.44), cx, cy, rot), {
          rough: 0.8,
          erase: true,
        });
    });
    if (o.core) S.yellow.tint(R, circ(cx, cy, hexR * 1.02, 6, rot), 0.9, { cell: 7 });
    if (six && r > 45) {
      S.blue.line(
        R,
        circ(cx, cy, hexR * 0.62, 6, rot).concat([
          [cx + Math.cos(rot) * hexR * 0.62, cy + Math.sin(rot) * hexR * 0.62],
        ]),
        { w: Math.max(1.6, w0 * 0.3), tin: 0.05, tout: 0.05 },
      );
      for (let a = 0; a < 6; a++) {
        const ang = rot + (a * Math.PI) / 3,
          c = Math.cos(ang),
          s = Math.sin(ang);
        S.blue.line(
          R,
          [
            [cx + c * hexR * 0.7, cy + s * hexR * 0.7],
            [cx + c * r * 0.8, cy + s * r * 0.8],
          ],
          { w: Math.max(1.3, w0 * 0.22), tin: 0.1, tout: 0.5 },
        );
      }
    }
    if (kind === 'column')
      for (const [P, wf] of strokes)
        S.blue.line(
          R,
          P.map(([x, y]) => [x + 2, y + 2]),
          { w: Math.max(1.3, w0 * wf * 0.3), tin: 0.1, tout: 0.1 },
        );
  }
  function a_ghost(R, S, cx, cy, r, rot, kind, v, cell, wk) {
    for (const [P, wf] of a_flakeStrokes(R, cx, cy, r, rot, kind))
      S.blue.tint(R, ribbon(P, r * 0.03 * wf * wk + 4, 8), v, { cell, erase: true });
    S.blue.tint(R, circ(cx, cy, r * 0.2, 6, rot), v * 0.9, { cell, erase: true });
  }
  plate(
    'snow',
    {
      about: 'huge snow crystals drifting down through a deep night, a warm town glow far below',
      mood: 'night',
    },
    (S, R) => {
      S.pink.flood();
      S.blue.tint(
        R,
        FULL,
        (x, y) => lerp(1.05, 0.3, E.io(y / LH)) + 0.08 * (fbm(x * 4e-3, y * 4e-3, 5) - 0.5),
        { cell: 7 },
      );
      S.yellow.tint(
        R,
        FULL,
        (x, y) => 0.85 * clamp((y - 560) / 520) ** 1.7 * (0.75 + 0.25 * noise(x * 4e-3, 1, 8)),
        { cell: 8 },
      );
      a_ghost(R, S, 1010, 170, 480, 0.35, 'star', 0.55, 10, 1.25);
      for (let i = 0; i < 7; i++) {
        const x = R.r(0, LW),
          y = R.r(0, LH * 0.75),
          r = R.r(26, 70);
        S.blue.tint(R, circ(x, y, r, 30), toneRad(x, y, r * 0.3, r, 0.7, 0), { cell: 9, erase: true });
      }
      const tiny = [];
      for (let i = 0; i < 150; i++) tiny.push([R.r(0, LW), R.r(0, LH), R.r(1.4, 3.6)]);
      S.same(['blue', 'pink'], (sep, r) => sep.dots(r, tiny, { erase: true }));
      for (let i = 0; i < 12; i++)
        a_flake(
          R,
          S,
          R.p(0.35) ? ['blue'] : ['blue', 'pink'],
          R.r(0, LW),
          R.r(0, LH),
          R.r(10, 20),
          R.r(0, 1),
          'star',
          { w: 2.4 },
        );
      a_flake(R, S, ['blue', 'pink'], 150, 190, 96, 0.3, 'sector');
      a_flake(R, S, ['blue', 'pink'], 890, 640, 78, 0.6, 'column');
      a_flake(R, S, ['blue', 'pink'], 360, 800, 62, 0.2, 'needle');
      a_flake(R, S, ['blue', 'pink'], 960, 930, 118, 0.15, 'plate');
      a_flake(R, S, ['blue'], 760, 90, 50, 0.4, 'fern');
      a_flake(R, S, ['blue', 'pink'], 600, 420, 300, 0.2, 'dendrite', { core: true });
      a_ghost(R, S, 130, 960, 370, 0.5, 'star', 0.8, 12, 1.6);
    },
  );
  plate(
    'jelly',
    { about: 'glowing pink jellyfish rising through dark water', mood: 'deep' },
    (S, R) => {
      S.blue.flood();
      S.yellow.tint(R, FULL, toneLin(0, 0, 0, LH, 0.85, 0.3), { cell: 10 });
      S.pink.tint(R, FULL, toneLin(0, 250, 0, LH, 0, 0.95, E.io), { cell: 10 });
      for (let k = 0; k < 4; k++) {
        const x = R.r(-100, 900),
          w0 = R.r(50, 110),
          cxAt = (y) => x + w0 / 2 + (y / LH) * 220,
          hw = (y) => lerp(w0 / 2, w0 / 2 + 40, y / LH);
        S.blue.tint(
          R,
          [
            [x - 80, -60],
            [x + w0 + 80, -60],
            [x + w0 + 380, LH],
            [x + 60, LH],
          ],
          (px, py) =>
            0.55 * clamp(1 - py / (LH * 0.7)) * clamp(1.15 - Math.abs(px - cxAt(py)) / hw(py)) ** 0.8,
          { cell: 10, erase: true },
        );
      }
      const jelly = (cx, cy, r, rot, hr = 0.85, nt = 12, curl = 1) => {
        const h = r * hr,
          T = (P) => turn(P, cx, cy, rot);
        const halo = circ(cx, cy, r * 2.3, 40);
        S.yellow.tint(R, halo, toneRad(cx, cy, r * 0.8, r * 2.3, 1, 0, E.io), { cell: 9, erase: true });
        S.pink.tint(R, halo, toneRad(cx, cy, r * 0.8, r * 2, 0.9, 0, E.io), { cell: 9 });
        const rimY = cy + h * 0.12,
          tents = [];
        for (let i = 0; i < nt; i++) {
          const u = (i + 0.5) / nt,
            x = cx + r * 0.9 * (u * 2 - 1),
            L = r * R.r(2, 4.2),
            ph = R.r(0, 6),
            f = R.r(3, 7 + curl * 4),
            amp = r * (0.12 + 0.16 * curl) * R.r(0.6, 1.2),
            P = [];
          for (let t = 0; t <= 1.001; t += 0.03)
            P.push([
              x +
                Math.sin(t * f + ph) * amp * t ** 0.8 +
                (u - 0.5) * r * 0.7 * t +
                Math.sin(t * 2.3 + ph * 2) * r * 0.12 * curl * t,
              rimY + t * L,
            ]);
          tents.push(T(P));
        }
        const tw = curl > 1 ? r * 0.012 + 2 : r * 0.018 + 2;
        S.same(['blue', 'yellow'], (sep, rr) => {
          for (const P of tents)
            sep.line(rr, P, { w: tw + 2 + r * 0.01, erase: true, tin: 0.02, tout: 0.9 });
        });
        for (const P of tents) S.pink.line(R, P, { w: tw, tin: 0.02, tout: 0.9 });
        for (let i = 0; i < 4; i++) {
          const x = cx + (i - 1.5) * r * 0.2,
            L = r * R.r(1.3, 1.9),
            P = [],
            ph = R.r(0, 6);
          for (let t = 0; t <= 1.001; t += 0.08)
            P.push([x + Math.sin(t * 5 + ph) * r * 0.12 * t, cy + h * 0.05 + t * L]);
          const spine = T(P),
            arm = ribbon(
              smooth(spine),
              (t) => r * 0.075 * (1 - t * 0.75) * (1 + 0.5 * Math.abs(Math.sin(t * 30 + i))),
              3,
            );
          S.blue.fill(R, arm, { erase: true });
          S.yellow.fill(R, arm, { erase: true });
          S.pink.fill(R, arm);
          S.pink.line(R, smooth(spine), { w: r * 0.02 + 1, erase: true, tin: 0.1, tout: 0.6 });
        }
        const dome = [];
        const flare = hr < 0.7 ? 1.12 : 1;
        for (let i = 0; i <= 40; i++) {
          const t = i / 40,
            a = Math.PI + t * Math.PI,
            fl = 1 + (flare - 1) * Math.abs(Math.cos(a)) ** 6;
          dome.push([
            cx + Math.cos(a) * r * fl,
            cy +
              Math.sin(a) *
                h *
                (1 + 0.08 * Math.sin(t * Math.PI)) *
                (hr > 1 ? 1 - 0.12 * Math.abs(Math.cos(a)) : 1),
          ]);
        }
        for (let i = 0; i <= 32; i++) {
          const t = i / 32;
          dome.push([
            cx + r * flare * (1 - 2 * t) * 0.98,
            cy + h * 0.1 + Math.abs(Math.sin(t * Math.PI * 8)) * h * 0.07,
          ]);
        }
        const bell2 = T(dome);
        for (const k of ['blue', 'yellow', 'pink']) S[k].fill(R, bell2, { erase: true });
        S.pink.tint(
          R,
          bell2,
          (x, y) => {
            const q = turn([[x, y]], cx, cy, -rot)[0];
            return 0.22 + 0.78 * clamp(Math.hypot((q[0] - cx) / r, (q[1] - cy - h * 0.1) / h)) ** 2.2;
          },
          { cell: 7 },
        );
        S.yellow.tint(
          R,
          bell2,
          (x, y) =>
            clamp(1 - Math.hypot((x - cx) / (r * 0.5), (y - (cy - h * 0.32)) / (h * 0.42))) ** 0.7 *
            0.95,
          { cell: 7 },
        );
        S.pink.line(R, T(dome.slice(41)), { w: r * 0.06 + 3, tin: 0.05, tout: 0.05 });
        S.pink.line(R, T(dome.slice(0, 41)), { w: r * 0.035 + 3, tin: 0.1, tout: 0.1, press: 0.6 });
        for (let k = 1; k < 8; k++) {
          const a = Math.PI + (k / 8) * Math.PI;
          S.pink.line(
            R,
            T([
              [cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * h * 0.3],
              [cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * h * 0.95],
            ]),
            { w: r * 0.012 + 1.5, tin: 0.3, tout: 0.1 },
          );
        }
        S.pink.line(R, T(arc(cx - r * 0.05, cy, r * 0.74, h * 0.78, -2.75, -1.95, 12)), {
          w: r * 0.09,
          erase: true,
          dry: 0.5,
          tin: 0.3,
          tout: 0.4,
        });
      };
      jelly(230, 740, 100, 0.35, 0.55, 9, 0.8);
      jelly(890, 660, 64, -0.25, 1.2, 7, 0.7);
      jelly(810, 160, 40, -0.15, 0.9, 6, 0.6);
      jelly(560, 350, 195, 0.1, 0.85, 16, 1.6);
      const specks = [];
      for (let i = 0; i < 260; i++) specks.push([R.r(0, LW), R.r(0, LH), R.r(1, 3.4)]);
      S.same(['blue', 'pink'], (sep, r) => sep.dots(r, specks, { erase: true }));
    },
  );
  plate(
    'shell',
    { about: 'a whelk shell lying on hot wet sand as a wave draws back around it', mood: 'bright' },
    (S, R) => {
      const A = [215, 165],
        C = [742, 902],
        L = Math.hypot(C[0] - A[0], C[1] - A[1]),
        d = [(C[0] - A[0]) / L, (C[1] - A[1]) / L],
        nr = [d[1], -d[0]],
        Wb = 238;
      const P = (u, v) => [A[0] + d[0] * u * L + nr[0] * v, A[1] + d[1] * u * L + nr[1] * v];
      const UV = (x, y) => [
        ((x - A[0]) * d[0] + (y - A[1]) * d[1]) / L,
        (x - A[0]) * nr[0] + (y - A[1]) * nr[1],
      ];
      const SUT = [0, 0.045, 0.1, 0.175, 0.28, 0.42];
      const W = (u) => {
        if (u < 0.42) {
          let k = 0;
          while (k < SUT.length - 2 && u > SUT[k + 1]) k++;
          const fr = (u - SUT[k]) / (SUT[k + 1] - SUT[k]);
          return (
            Wb *
            (0.01 + 0.74 * clamp(u / 0.42) ** 1.2) *
            (0.84 + 0.16 * Math.sin(Math.PI * clamp(fr)) ** 0.6)
          );
        }
        if (u < 0.8) return Wb * (0.74 + 0.26 * Math.sin(Math.PI * clamp((u - 0.42) / 0.44)) ** 0.7);
        return Wb * (0.05 + 0.83 * (1 - clamp((u - 0.8) / 0.2)) ** 1.5);
      };
      const uc = 0.655,
        au = 0.25,
        vc = 0.5 * Wb,
        bv = 0.34 * Wb;
      const apE = (u) => Math.sqrt(Math.max(0, 1 - ((u - uc) / au) ** 2));
      const Rs = (u) => {
        const e = apE(u);
        return Math.max(W(u), (vc + (bv + 0.17 * Wb) * e) * Math.min(1, e * 2.5));
      };
      const outline = [];
      for (let u = 0; u <= 1.0001; u += 0.01) outline.push(P(u, -W(u)));
      for (let u = 1; u >= -1e-4; u -= 0.01) outline.push(P(u, Rs(u)));
      const shellP = smooth(outline, true, 1);
      const aper = [];
      for (let i = 0; i < 48; i++) {
        const a = (i / 48) * TAU;
        aper.push(P(uc + au * Math.cos(a), vc + bv * Math.sin(a)));
      }
      const inAp = (u, v) => ((u - uc) / au) ** 2 + ((v - vc) / bv) ** 2 < 1;
      const edge = smooth(
        [
          [430, -60],
          [560, 40],
          [700, 125],
          [838, 245],
          [912, 400],
          [912, 560],
          [880, 720],
          [912, 880],
          [1e3, 990],
          [1140, 1050],
        ],
        false,
        3,
      );
      const water = edge.concat([[1140, -60]]);
      const dW = a_grid((x, y) => a_dist(edge, x, y) * (inside(water, x, y) ? 1 : -1), 16);
      const dSh = a_grid((x, y) => {
        const [u, v] = UV(x, y);
        if (u < -0.05 || u > 1.05) return 400;
        const w = v < 0 ? W(clamp(u)) : Rs(clamp(u));
        return Math.abs(v) - w + Math.max(0, -u, u - 1) * L;
      }, 12);
      S.yellow.tint(R, FULL, (x, y) => 0.74 + 0.2 * fbm(x * 6e-3, y * 6e-3, 2), { cell: 8 });
      S.pink.tint(
        R,
        FULL,
        (x, y) =>
          dW(x, y) > 0
            ? 0
            : 0.1 + 0.14 * fbm(x * 4e-3, y * 9e-3, 3) + 0.3 * clamp(1 + dW(x, y) / 220) ** 2,
        { cell: 8 },
      );
      S.pink.stipple(R, FULL, (x, y) => (dW(x, y) > 0 ? 0 : 0.22 + 0.25 * fbm(x * 0.01, y * 0.01, 4)), {
        sp: 4,
        size: 1.8,
      });
      for (let i = 0; i < 26; i++) {
        const o = -700 + i * 46 + R.r(-10, 10),
          s0 = R.r(-600, 400),
          len = R.r(160, 520),
          pts = [];
        for (let s = s0; s < s0 + len; s += 10) {
          const x = 700 + -0.76 * o + 0.65 * s + Math.sin(s * 0.03 + i) * 9,
            y = 520 + 0.65 * o + 0.76 * s + Math.sin(s * 0.021 + i * 2) * 7;
          pts.push([x, y]);
        }
        let run = [];
        const flush = () => {
          if (run.length > 4) {
            S.pink.line(R, run, { w: 5, dry: 0.5, tin: 0.3, tout: 0.3 });
            S.pink.line(R, shift(run, 5, -5), { w: 4, erase: true, dry: 0.4, tin: 0.3, tout: 0.3 });
          }
          run = [];
        };
        for (const p of pts) {
          if (dW(p[0], p[1]) < -40 && dSh(p[0], p[1]) > 60) run.push(p);
          else flush();
        }
        flush();
      }
      S.yellow.tint(R, water, (x, y) => clamp((dW(x, y) - 30) / 140), { cell: 8, erase: true });
      S.blue.tint(R, water, (x, y) => 0.32 + 0.6 * clamp(dW(x, y) / 380), { cell: 9 });
      S.pink.tint(R, water, (x, y) => 0.32 * clamp((dW(x, y) - 160) / 260), { cell: 9 });
      S.blue.tint(
        R,
        FULL,
        (x, y) => {
          const q = dW(x, y);
          return q > 0 ? 0 : 0.22 * clamp(1 + q / 110) ** 1.5;
        },
        { cell: 8 },
      );
      for (let k = 1; k < 4; k++) {
        const off = k * 36 + R.r(-6, 6),
          Q = edge
            .map(([x, y], i) => [x - off * 0.75 + Math.sin(i * 0.25 + k * 2) * 12, y + off * 0.62])
            .filter((p) => dSh(p[0], p[1]) > 40);
        if (Q.length > 3)
          S.same(['blue', 'pink', 'yellow'], (sep, r) =>
            sep.line(r, Q, { w: 12 - k * 3, erase: true, dry: 0.8, tin: 0.15, tout: 0.15, wob: 7 }),
          );
      }
      const shadow = [];
      for (let u = 0.02; u <= 1.0001; u += 0.02)
        shadow.push(P(u + 0.02, -W(u) - 16 - (30 * W(u)) / Wb));
      for (let u = 1; u >= 0.02; u -= 0.02) shadow.push(P(u, W(u) * 0.2));
      S.same(['blue', 'pink'], (sep, r) =>
        sep.crayon(r, smooth(shadow, true, 2), {
          angle: Math.atan2(d[1], d[0]),
          sp: 3.6,
          w: 2.4,
          v: (x, y) => 0.3 + 0.45 * clamp(1 - dSh(x, y) / 50),
        }),
      );
      const occl = [];
      for (let u = 0.12; u <= 0.97; u += 0.02) occl.push(P(u, -W(u) - 3));
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(r, occl, { w: 8, tin: 0.3, tout: 0.3, press: 0.6 }),
      );
      const hug = [];
      for (let u = 0.2; u <= 1.02; u += 0.02)
        hug.push(P(u, Rs(Math.min(1, u)) + 42 + 14 * Math.sin(u * 23)));
      S.pink.tint(R, ribbon(hug, 34, 6), 0.25, { cell: 7 });
      S.blue.tint(R, ribbon(hug, 34, 6), 0.2, { cell: 7 });
      const lace = ribbon(
        hug.map(([x, y], i) => [x + Math.sin(i * 0.7) * 5, y + Math.cos(i * 0.5) * 5]),
        (t) => 5 + 7 * noise(t * 20, 2, 5),
        4,
      );
      for (const k of ['blue', 'pink', 'yellow']) S[k].fill(R, lace, { erase: true, rough: 3 });
      const lace2 = ribbon(
        edge.map(([x, y], i) => [x + Math.sin(i * 0.21) * 8, y + Math.cos(i * 0.17) * 8]),
        (t) => 16 + 12 * noise(t * 30, 1, 5),
        5,
      );
      for (const k of ['blue', 'pink', 'yellow']) S[k].fill(R, lace2, { erase: true, rough: 4 });
      const holes = [];
      for (let i = 0; i < 130; i++) {
        const p = along(R.p(0.75) ? edge : hug, R.f());
        holes.push([p.x + R.s() * 18, p.y + R.s() * 18, R.r(1.5, 4.5)]);
      }
      S.blue.dots(
        R,
        holes.filter(([x, y]) => dSh(x, y) > 6),
      );
      const bub = [];
      for (let i = 0; i < 80; i++) {
        const p = along(edge, R.f()),
          o = R.r(-30, 90);
        bub.push([p.x + o * 0.75 + R.s() * 10, p.y - o * 0.6, R.r(3, 11)]);
      }
      for (const [x, y, r] of bub)
        S.same(['blue', 'pink', 'yellow'], (sep, rr) =>
          sep.ring(rr, x, y, r, { w: r * 0.35 + 1, erase: true }),
        );
      S.same(['pink', 'yellow'], (sep, r) =>
        sep.stipple(r, water, (x, y) => 0.5 * clamp(1 - Math.abs(dW(x, y) - 70) / 50), {
          sp: 5,
          size: 3,
          erase: true,
        }),
      );
      for (let i = 0; i < 26; i++) {
        const x = R.r(560, 1140),
          y = R.r(-40, 1080);
        if (dW(x, y) < 60) continue;
        const L2 = R.r(30, 90);
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(
            r,
            [
              [x, y],
              [x + L2 * 0.78, y - L2 * 0.62],
            ],
            { w: R.r(3, 6), erase: true, tin: 0.3, tout: 0.3 },
          ),
        );
      }
      for (const [u, s] of [
        [0.4, -1],
        [0.5, -1],
        [0.6, -0.4],
        [0.72, 0.4],
        [0.84, 1],
        [0.95, 1],
      ]) {
        const p = P(u, Rs(u) + 40),
          q = P(u + s * 0.06, Rs(u) + 200);
        S.pink.line(R, [p, [(p[0] + q[0]) / 2 + R.s() * 6, (p[1] + q[1]) / 2], q], {
          w: 5,
          erase: true,
          dry: 0.55,
          tin: 0.2,
          tout: 0.6,
        });
      }
      for (const k of ['blue', 'pink', 'yellow']) S[k].fill(R, shellP, { erase: true, rough: 0.8 });
      S.yellow.tint(R, shellP, 0.2, { cell: 7 });
      const fracSut = (u) => {
        if (u >= 0.42) return (u - 0.42) / 0.12;
        let k = 0;
        while (k < SUT.length - 2 && u > SUT[k + 1]) k++;
        return (u - SUT[k]) / (SUT[k + 1] - SUT[k]);
      };
      S.pink.tint(
        R,
        shellP,
        (x, y) => {
          const [u, v] = UV(x, y);
          if (inAp(u, v)) return 0;
          const s = v / W(clamp(u));
          return 0.06 + 0.62 * clamp(-s * 0.75 + 0.12) ** 1.3 + 0.35 * clamp(1 - fracSut(u) * 3);
        },
        { cell: 7 },
      );
      const ang = Math.atan2(d[1], d[0]);
      S.same(['pink', 'yellow'], (sep, r) =>
        sep.crayon(r, shellP, {
          angle: ang,
          sp: 3,
          w: 2.8,
          v: (x, y) => {
            const [u, v] = UV(x, y);
            if (inAp(u, v + 14) || u > 0.86) return 0;
            const w = u < 0.42 ? W(u) : Rs(u),
              phi = Math.asin(clamp(v / w, -1, 1)),
              z = Math.abs((((u * L) / 30) % 2) - 1) * 2 - 1;
            return Math.sin(phi * 10 + z * 0.75 + u * 4) > 0.5 ? 0.95 : 0;
          },
        }),
      );
      S.blue.tint(
        R,
        shellP,
        (x, y) => {
          const [u, v] = UV(x, y);
          if (inAp(u, v)) return 0;
          return 0.22 * clamp(-v / W(clamp(u)) - 0.55) * 3;
        },
        { cell: 7 },
      );
      S.pink.fill(R, aper, { rough: 1 });
      S.yellow.tint(
        R,
        aper,
        (x, y) => {
          const [u, v] = UV(x, y);
          return clamp(((v - vc) / bv + 0.2) * 1.4) * 0.95;
        },
        { cell: 7 },
      );
      S.blue.tint(
        R,
        aper,
        (x, y) => {
          const [u, v] = UV(x, y);
          return (
            0.55 *
            clamp(1 - Math.hypot((u - uc + 0.04) / (au * 0.7), (v - vc + bv * 0.5) / (bv * 0.5))) ** 0.8
          );
        },
        { cell: 7 },
      );
      const gloss = [];
      for (let t = -0.7; t <= 0.75; t += 0.05)
        gloss.push(P(uc + au * 0.8 * Math.sin(t), vc + bv * 0.35 + bv * 0.2 * Math.cos(t * 2)));
      S.same(['pink', 'yellow'], (sep, r) =>
        sep.line(r, gloss, { w: 13, erase: true, tin: 0.4, tout: 0.4, dry: 0.35 }),
      );
      for (let k = 0; k < 3; k++)
        S.blue.line(
          R,
          [
            P(uc - 0.06 + k * 0.05, vc - bv * 0.98),
            P(uc - 0.045 + k * 0.05, vc - bv * 0.6),
            P(uc - 0.02 + k * 0.05, vc - bv * 0.45),
          ],
          { w: 4, tin: 0.1, tout: 0.5 },
        );
      const hl = [];
      for (let u = 0.45; u <= 0.8; u += 0.02) hl.push(P(u, W(u) * (0.05 - 0.5 * (u - 0.45))));
      S.same(['pink', 'yellow'], (sep, r) =>
        sep.line(r, hl, { w: 16, erase: true, dry: 0.45, tin: 0.35, tout: 0.4 }),
      );
      for (let k = 1; k < SUT.length - 1; k++) {
        const u = (SUT[k] + SUT[k + 1]) / 2,
          w = W(u);
        S.same(['pink', 'yellow'], (sep, r) =>
          sep.line(r, [P(u, -w * 0.1), P(u + 0.01, w * 0.45)], {
            w: 6,
            erase: true,
            tin: 0.3,
            tout: 0.4,
          }),
        );
      }
      for (let k = 1; k < SUT.length; k++) {
        const u0 = SUT[k],
          w = W(u0 - 2e-3),
          bow = (0.28 * w) / L,
          pts = [];
        for (let s = -1; s <= 1.001; s += 0.1) pts.push(P(u0 + bow * (1 - s * s), s * w));
        S.blue.line(R, pts, {
          w: k === SUT.length - 1 ? 5 : 3.8,
          tin: 0.1,
          tout: 0.1,
          press: 0.5,
          wob: 1.5,
        });
      }
      for (let k = 0; k < 6; k++) {
        const u0 = 0.5 + k * 0.055,
          pts = [];
        for (let s = -1; s <= 1.001; s += 0.08) {
          const w = W(u0),
            u = u0 + ((0.28 * w) / L) * (1 - s * s);
          if (!inAp(u, s * w + 10) && s * w < vc - bv) pts.push(P(u, s * w));
          else break;
        }
        if (pts.length > 3) S.blue.line(R, pts, { w: 1.8, dry: 0.5, tin: 0.2, tout: 0.2 });
      }
      S.blue.line(R, aper.concat([aper[0]]), { w: 3.6, tin: 0.03, tout: 0.03, press: 0.5 });
      S.blue.line(R, shellP.concat([shellP[0]]), {
        w: 6.5,
        tin: 0.02,
        tout: 0.02,
        press: 0.55,
        wob: 1.2,
      });
      for (let i = 0; i < 26; i++) {
        const x = R.r(30, 1050),
          y = R.r(30, 1050);
        if (dSh(x, y) < 40 || dW(x, y) > -40) continue;
        S.blue.ring(R, x, y, R.r(2.5, 5.5), { w: 2.2 });
        S.blue.dot(R, x + 1, y + 1, 1.6);
      }
      for (const [x, y, r, a] of [
        [120, 700, 20, 0.4],
        [380, 980, 15, 2.1],
        [90, 330, 12, 1.2],
        [620, 1030, 22, 3.8],
      ]) {
        const Q = [[x, y]].concat(arc(x, y, r, r * 0.8, a, a + 2.4, 10));
        for (const k of ['blue', 'yellow']) S[k].fill(R, Q, { erase: true });
        S.pink.fill(R, Q);
        S.blue.line(R, Q.concat([Q[0]]), { w: 2.6, tin: 0.05, tout: 0.05 });
      }
    },
  );
  function a_frog(x, y, s, flip = 1) {
    const u = ([px, py]) => [x + px * s * flip, y + py * s];
    const U = (P) => P.map(u);
    const rib = (sp, w0, w1) => U(ribbon(smooth(sp, false, 1), (t) => lerp(w0, w1, t), 0.012));
    const body = smooth(
      [
        [0.64, -0.49],
        [0.58, -0.585],
        [0.44, -0.63],
        [0.24, -0.645],
        [0.02, -0.615],
        [-0.2, -0.555],
        [-0.36, -0.455],
        [-0.44, -0.3],
        [-0.42, -0.14],
        [-0.3, -0.07],
        [-0.08, -0.07],
        [0.14, -0.13],
        [0.34, -0.25],
        [0.5, -0.37],
        [0.6, -0.43],
      ],
      true,
      2,
    );
    const toes = [],
      fingers = [],
      pads = [];
    for (const [a, L] of [
      [-0.42, 0.1],
      [-0.16, 0.13],
      [0.1, 0.12],
      [0.34, 0.09],
    ]) {
      const e = [0.02 + Math.cos(a) * L, -6e-3 + Math.sin(a) * L * 0.35];
      toes.push(rib([[0, -0.01], e], 0.016, 9e-3));
      pads.push(u(e));
    }
    for (const [ex, ey] of [
      [0.17, 4e-3],
      [0.24, 0.012],
      [0.31, 8e-3],
      [0.36, -4e-3],
    ]) {
      fingers.push(
        rib(
          [
            [0.26, -0.035],
            [ex, ey],
          ],
          0.014,
          8e-3,
        ),
      );
      pads.push(u([ex, ey]));
    }
    return {
      body: U(body),
      thigh: rib(
        [
          [-0.4, -0.3],
          [-0.2, -0.235],
          [0, -0.165],
        ],
        0.115,
        0.075,
      ),
      shin: rib(
        [
          [0.01, -0.15],
          [-0.2, -0.1],
          [-0.4, -0.05],
        ],
        0.07,
        0.045,
      ),
      foot: rib(
        [
          [-0.42, -0.04],
          [-0.2, -0.02],
          [0.02, -8e-3],
        ],
        0.042,
        0.026,
      ),
      arm: rib(
        [
          [0.13, -0.31],
          [0.25, -0.19],
          [0.26, -0.035],
        ],
        0.085,
        0.045,
      ),
      toes: toes.concat(fingers),
      pads,
      padR: 0.018 * s,
      eye: u([0.34, -0.655]),
      eyeR: 0.1 * s,
      tymp: u([0.16, -0.5]),
      tympR: 0.058 * s,
      sac: [x + 0.49 * s * flip, y - 0.25 * s, 0.15 * s],
      mouth: U(
        smooth(
          [
            [0.635, -0.475],
            [0.5, -0.466],
            [0.36, -0.49],
            [0.24, -0.455],
          ],
          false,
          1,
        ),
      ),
      thighLine: U(
        smooth(
          [
            [-0.42, -0.36],
            [-0.2, -0.3],
            [0.03, -0.22],
          ],
          false,
          1,
        ),
      ),
      knee: U(
        smooth(
          [
            [-0.02, -0.2],
            [0.04, -0.15],
            [0, -0.11],
          ],
          false,
          1,
        ),
      ),
      back: U(
        smooth(
          [
            [-0.34, -0.47],
            [-0.1, -0.575],
            [0.16, -0.625],
          ],
          false,
          1,
        ),
      ),
      spots: [
        [-0.1, -0.52],
        [0.06, -0.56],
        [-0.28, -0.42],
        [-0.2, -0.29],
        [0.08, -0.4],
        [-0.3, -0.22],
      ].map((p) => u(p)),
    };
  }
  plate(
    'frogs',
    { about: 'two frogs singing to each other in the reeds under a huge moon', mood: 'night' },
    (S, R) => {
      const HZ = 800,
        MX = 555,
        MY = 430,
        MR = 340;
      S.pink.flood();
      S.blue.tint(R, FULL, toneLin(0, -60, 0, HZ, 1, 0.25, E.io), { cell: 9 });
      const moon = circ(MX, MY, MR, 90);
      S.blue.fill(R, moon, { erase: true });
      S.pink.fill(R, moon, { erase: true });
      S.yellow.fill(R, moon);
      S.pink.tint(R, moon, (x, y) => 0.32 * a_ss(0.52, 0.6, fbm(x * 6e-3, y * 6e-3, 8)), { cell: 8 });
      for (let k = 1; k <= 4; k++)
        S.blue.ring(R, MX, MY, MR + k * 30 + k * k * 5, { w: 6 - k, erase: true });
      const water = rect(-60, HZ, LW + 120, LH);
      S.blue.fill(R, water, { rough: 0 });
      S.pink.fill(R, water, { rough: 0 });
      for (let i = 0; i < 26; i++) {
        const y = HZ + 16 + i * 9 + i * i * 0.3,
          half = MR * 0.85 * (1 - i / 32) * R.r(0.6, 1);
        for (let j = 0; j < 3; j++) {
          const x0 = MX - half + R.r(0, half * 1.4),
            L = R.r(20, half * 0.7);
          S.same(['blue', 'pink'], (sep, r) =>
            sep.line(
              r,
              [
                [x0, y],
                [x0 + L, y + R.s()],
              ],
              { w: R.r(3, 8), erase: true, tin: 0.2, tout: 0.2 },
            ),
          );
          S.yellow.line(
            R,
            [
              [x0, y],
              [x0 + L, y],
            ],
            { w: 8, tin: 0.2, tout: 0.2 },
          );
        }
      }
      const blades = [],
        heads = [];
      const reed = (x, h, lean, w) => {
        const P = smooth(
          [
            [x, LH + 40],
            [x + lean * 0.3, LH - h * 0.5],
            [x + lean, LH - h],
          ],
          false,
          2,
        );
        blades.push(ribbon(P, (t) => w * (1 - t) + 0.8, 6));
      };
      for (let i = 0; i < 22; i++) {
        const side = i % 2 ? R.r(-50, 230) : R.r(850, 1120);
        reed(side, R.r(350, 1e3), R.s() * 170, R.r(7, 15));
      }
      for (const x of [150, 260, 1e3]) reed(x, R.r(260, 420), R.s() * 90, R.r(5, 9));
      for (const [x, y] of [
        [110, 170],
        [205, 290],
        [960, 220],
        [900, 360],
        [1030, 420],
      ]) {
        blades.push(
          ribbon(
            smooth(
              [
                [x - 25, LH + 40],
                [x - 10, 600],
                [x, y],
              ],
              false,
              2,
            ),
            3.5,
            6,
          ),
        );
        heads.push(
          ribbon(
            [
              [x, y + 12],
              [x + 2, y - 95],
            ],
            (t) => 16 * Math.sin(Math.PI * clamp(t * 1.1)) ** 0.5,
            4,
          ),
        );
      }
      for (const k of ['blue', 'pink', 'yellow']) S[k].fillMany(R, blades.concat(heads));
      for (const [fx, fy, fs, fl] of [
        [330, 868, 330, 1],
        [858, 822, 205, -1],
      ]) {
        const pcx = fx - fs * 0.02 * fl,
          pcy = fy + 10,
          prx = fs * 0.82,
          pry = fs * 0.13,
          pad = [[pcx + fl * prx * 0.05, pcy]];
        for (let i = 0; i <= 44; i++) {
          const a = Math.PI / 2 + 0.2 + (i / 44) * (TAU - 0.4);
          pad.push([pcx + Math.cos(a) * prx, pcy + Math.sin(a) * pry]);
        }
        for (const k of ['blue', 'pink', 'yellow']) S[k].fill(R, pad, { rough: 1.5 });
        S.pink.line(R, arc(pcx, pcy, prx * 0.96, pry * 0.86, Math.PI * 1.06, Math.PI * 1.94, 24), {
          w: 8,
          erase: true,
          dry: 0.25,
          tin: 0.1,
          tout: 0.1,
        });
        S.same(['pink', 'blue'], (sep, r) =>
          sep.line(r, arc(pcx, pcy - 2, prx * 0.9, pry * 0.7, Math.PI * 1.2, Math.PI * 1.7, 16), {
            w: 3,
            erase: true,
            dry: 0.4,
            tin: 0.3,
            tout: 0.3,
          }),
        );
        for (let k = 0; k < 11; k++) {
          const a = Math.PI / 2 + 0.35 + (k / 10) * (TAU - 0.7);
          S.pink.line(
            R,
            [
              [pcx + Math.cos(a) * prx * 0.12, pcy + Math.sin(a) * pry * 0.12],
              [pcx + Math.cos(a) * prx * 0.9, pcy + Math.sin(a) * pry * 0.9],
            ],
            { w: 2.4, erase: true, tin: 0.2, tout: 0.5 },
          );
        }
        const F = a_frog(fx, fy, fs, fl),
          parts = [
            F.thigh,
            F.shin,
            F.foot,
            F.body,
            F.arm,
            circ(F.eye[0], F.eye[1], F.eyeR * 1.08, 30),
          ].concat(F.toes);
        S.pink.fillMany(R, parts, { erase: true });
        S.blue.fillMany(R, parts);
        S.yellow.fillMany(R, parts);
        S.pink.dots(
          R,
          F.pads.map(([px, py]) => [px, py, F.padR * 1.1]),
          { erase: true },
        );
        S.same(['blue', 'yellow'], (sep, r) =>
          sep.dots(
            r,
            F.pads.map(([px, py]) => [px, py, F.padR]),
          ),
        );
        S.pink.tint(
          R,
          F.body,
          (px, py) => 0.5 * clamp(1 - (py - (fy - fs * 0.64)) / (fs * 0.22)) ** 1.5,
          { cell: 6 },
        );
        S.blue.tint(
          R,
          F.body,
          (px, py) =>
            0.75 *
            clamp((py - (fy - fs * 0.3)) / (fs * 0.2)) *
            clamp(1 - Math.abs(px - (fx + fs * 0.2 * fl)) / (fs * 0.35)),
          { cell: 6, erase: true },
        );
        const kw = fs * 0.011 + 2;
        S.pink.line(R, F.thighLine, { w: kw, tin: 0.1, tout: 0.4 });
        S.pink.line(R, F.knee, { w: kw, tin: 0.2, tout: 0.3 });
        S.pink.line(R, F.shin.slice(0, F.shin.length >> 1), { w: kw * 0.8, tin: 0.2, tout: 0.3 });
        S.pink.line(R, F.arm.slice(0, F.arm.length >> 1), { w: kw * 0.8, tin: 0.2, tout: 0.3 });
        for (const [sx2, sy2] of F.spots) S.pink.dot(R, sx2, sy2, fs * R.r(0.02, 0.032));
        S.pink.line(R, F.mouth, { w: kw * 1.1, tin: 0.05, tout: 0.4 });
        S.blue.line(R, F.back, { w: fs * 0.02 + 2, erase: true, dry: 0.5, tin: 0.3, tout: 0.4 });
        S.pink.ring(R, F.tymp[0], F.tymp[1], F.tympR, { w: kw });
        S.blue.dot(R, F.tymp[0], F.tymp[1], F.tympR * 0.55, { erase: true });
        S.same(['blue', 'pink'], (sep, r) => sep.dot(r, F.eye[0], F.eye[1], F.eyeR, { erase: true }));
        S.same(['pink', 'blue'], (sep, r) =>
          sep.dot(r, F.eye[0] + F.eyeR * 0.12 * fl, F.eye[1] + F.eyeR * 0.05, F.eyeR * 0.52, {
            sq: 0.62,
          }),
        );
        S.yellow.dot(R, F.eye[0] - F.eyeR * 0.3 * fl, F.eye[1] - F.eyeR * 0.35, F.eyeR * 0.2, {
          erase: true,
        });
        S.pink.ring(R, F.eye[0], F.eye[1], F.eyeR, { w: kw * 0.9 });
        const [sx, sy, sr] = F.sac,
          sac = blob(R, sx, sy, sr, sr * 0.92, 0.05);
        for (const k of ['blue', 'pink', 'yellow']) S[k].fill(R, sac, { erase: true });
        S.yellow.fill(R, sac);
        S.pink.tint(R, sac, toneRad(sx - sr * 0.3 * fl, sy + sr * 0.35, 0, sr * 1.3, 0.75, 0), {
          cell: 6,
        });
        S.yellow.ring(R, sx + sr * 0.05 * fl, sy - sr * 0.2, sr * 0.6, {
          span: 1.2,
          a0: fl > 0 ? -1.8 : -2.4,
          w: sr * 0.12,
          erase: true,
        });
        S.pink.ring(R, sx, sy, sr, { w: kw, over: 0.08 });
        S.same(['pink', 'blue'], (sep, r) => {
          for (let k = 1; k <= 4; k++)
            sep.ring(r, sx, sy, sr + fs * 0.1 + k * fs * 0.13, {
              span: 1.15,
              a0: fl > 0 ? -1.3 : Math.PI + 0.15,
              w: 9 - k * 1.4,
              erase: sep.ink === 'blue',
              tin: 0.25,
              tout: 0.25,
            });
        });
      }
    },
  );
  plate(
    'ice',
    {
      about:
        'black ice on a lake at sunrise: bubble columns frozen deep, long white cracks, a snowy shore',
      mood: 'calm',
    },
    (S, R) => {
      const clear = (x, y) => a_ss(0.4, 0.62, fbm(x * 22e-4 + 3, y * 22e-4, 6, 4));
      S.blue.flood();
      S.pink.tint(R, FULL, (x, y) => 0.48 + 0.45 * clear(x, y), { cell: 7 });
      S.same(['blue', 'pink'], (sep, r) =>
        sep.tint(r, FULL, (x, y) => 0.34 * (1 - clear(x, y)) ** 1.6, {
          cell: 6,
          angle: 0.9,
          erase: true,
        }),
      );
      const sun = (x, y) => {
        const d = (x * 0.6 + y * 0.8 - 790) / 175,
          al = inv(-648, 864, x * 0.8 - y * 0.6);
        return (
          clamp(1 - Math.abs(d)) ** 1.5 *
          lerp(0.35, 1, al) *
          (0.8 + 0.2 * noise(x * 0.012, y * 0.012, 3))
        );
      };
      S.yellow.tint(R, FULL, (x, y) => sun(x, y) * 1.4, { cell: 8 });
      S.blue.tint(R, FULL, (x, y) => sun(x, y) * 1.15, { cell: 8, erase: true });
      S.pink.tint(R, FULL, (x, y) => sun(x, y) ** 2.4 * 1.1, { cell: 8, erase: true });
      S.blue.crayon(R, FULL, {
        angle: -0.64,
        sp: 7,
        w: 2.2,
        v: (x, y) => sun(x, y) ** 0.8 * 0.8,
        erase: true,
      });
      const groups = [
        [290, 350, 170, 20],
        [800, 360, 180, 21],
        [260, 830, 150, 17],
        [790, 830, 140, 16],
        [960, 110, 90, 7],
      ];
      for (const [gx, gy, gr, n] of groups) {
        for (let i = 0; i < n; i++) {
          const a = R.r(0, TAU),
            d = gr * Math.sqrt(R.f()),
            x = gx + Math.cos(a) * d,
            y = gy + Math.sin(a) * d * 0.85;
          const k = R.i(4, 7),
            r0 = R.r(10, 40) * (1.15 - (d / gr) * 0.5),
            da = 1.25 + R.s() * 0.15,
            step = r0 * R.r(0.85, 1.15);
          for (let j = k - 1; j >= 1; j--) {
            const bx = x + Math.cos(da) * step * j + R.s() * r0 * 0.12,
              by = y + Math.sin(da) * step * j,
              br = r0 * (1 - (j / k) * 0.55) * R.r(0.8, 1.05);
            S.same(['blue', 'pink', 'yellow'], (sep, r) =>
              sep.tint(r, oval(bx, by, br, br * 0.5, 0.1, 20), 0.85 * (1 - j / k) ** 1.1, {
                cell: 4.5,
                angle: 0.4,
                erase: true,
              }),
            );
          }
          const top = oval(x, y, r0, r0 * 0.55, 0.1, 26);
          S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, top, { erase: true, rough: 0.5 }));
          S.blue.line(R, arc(x, y, r0 * 0.96, r0 * 0.6, 0.25, 2.5, 12), {
            w: Math.max(1.5, r0 * 0.09),
            tin: 0.25,
            tout: 0.3,
          });
        }
      }
      const lines = [
        [
          [-60, 560],
          [180, 500],
          [420, 430],
          [610, 470],
          [820, 420],
          [1140, 300],
        ],
        [
          [400, -60],
          [460, 170],
          [560, 320],
          [610, 470],
          [660, 690],
          [600, 900],
          [650, 1140],
        ],
        [
          [-60, 960],
          [210, 880],
          [430, 890],
          [660, 690],
          [910, 630],
          [1140, 690],
        ],
      ];
      const side = [];
      for (const C of lines) {
        const base = resample(smooth(C, false, 3), 26),
          P = [base[0]];
        for (let i = 1; i < base.length; i++)
          P.push(...a_jag(R, base[i - 1], base[i], 0.12, 2).slice(1));
        const w = R.r(7, 10);
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.line(r, P, { w, erase: true, press: 0.9, tin: 0.04, tout: 0.06, wob: 2, jit: 0.8 }),
        );
        S.blue.line(R, shift(P, 1.5, 2.5), { w: w * 0.3, tin: 0.05, tout: 0.1, press: 0.8, jit: 0.5 });
        for (let b = 0; b < 12; b++) {
          const q = along(P, R.r(0.03, 0.97)),
            a2 = q.a + (R.p(0.5) ? 1 : -1) * R.r(0.35, 0.9),
            L2 = R.r(40, 150);
          side.push(a_jag(R, [q.x, q.y], [q.x + Math.cos(a2) * L2, q.y + Math.sin(a2) * L2], 0.16, 3));
        }
      }
      for (const P of side)
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.line(r, P, { w: 2.6, erase: true, tin: 0.02, tout: 0.7, jit: 0.4 }),
        );
      const drift = (x, y) =>
        a_ss(0.55, 0.72, fbm(x * 4e-3 + 11, y * 0.01 - x * 4e-3, 17, 4)) *
        clamp(1.2 - Math.hypot(x - 1080, y - 1080) / 700);
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.stipple(r, rect(500, 560, 580, 520), (x, y) => drift(x, y) * 0.75, {
          sp: 3.6,
          size: 2.2,
          erase: true,
        }),
      );
      const edge = smooth(
        [
          [520, -60],
          [470, 30],
          [400, 70],
          [350, 130],
          [270, 150],
          [210, 220],
          [130, 250],
          [90, 330],
          [-60, 380],
        ],
        false,
        3,
      );
      const shore = [[-60, -60]].concat(edge);
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, shore, { erase: true, rough: 5 }));
      S.blue.stipple(
        R,
        rect(-60, -60, 600, 480),
        (x, y) => {
          const d = y - a_yAt(edge.slice().reverse(), x);
          return d > 0 ? 0 : 0.7 * clamp(1 + d / 70) ** 1.5;
        },
        { sp: 3.5, size: 2 },
      );
      S.pink.stipple(
        R,
        rect(-60, -60, 600, 480),
        (x, y) => 0.3 * clamp(1 - Math.hypot(x + 40, y + 40) / 380),
        { sp: 5, size: 2 },
      );
      const stems = [],
        heads = [],
        shadows = [];
      for (let c = 0; c < 5; c++) {
        const p = along(edge, 0.12 + c * 0.17),
          cx0 = p.x - 40,
          cy0 = p.y - 30;
        for (let i = 0; i < 7; i++) {
          const bx = cx0 + R.s() * 26,
            by = cy0 + R.s() * 14,
            h = R.r(40, 120),
            lean = R.r(-0.1, 0.7),
            bend = R.s() * 0.5;
          const P = [
            [bx, by],
            [bx + Math.sin(lean) * h * 0.5, by - Math.cos(lean) * h * 0.5],
            [bx + Math.sin(lean + bend) * h, by - Math.cos(lean + bend) * h * 0.95],
          ];
          stems.push(ribbon(smooth(P, false, 2), (u) => lerp(2.6, 0.7, u), 3));
          if (R.p(0.4)) heads.push(oval(P[2][0], P[2][1], 3.5, 11, lean + bend, 12));
          shadows.push([
            [bx, by],
            [bx - h * 0.6, by + h * 0.4 + R.s() * 6],
          ]);
        }
      }
      for (const P of shadows) S.blue.line(R, P, { w: 2.4, tin: 0.05, tout: 0.8, dry: 0.3 });
      for (const k of ['blue', 'pink', 'yellow']) S[k].fillMany(R, stems.concat(heads));
    },
  );
  function b_bat(x, y, s, rot = 0, flap = 0) {
    const W = [0.4, -0.3 + flap * 0.3],
      T3 = [1, -0.05 + flap * 0.55],
      T4 = [0.8, 0.3 + flap * 0.34],
      T5 = [0.5, 0.42 + flap * 0.14],
      H = [0.12, 0.3];
    const sc = (A, B, dep) => {
      const mx = (A[0] + B[0]) / 2,
        my = (A[1] + B[1]) / 2,
        dx = W[0] - mx,
        dy = W[1] - my,
        L = Math.hypot(dx, dy) || 1,
        ch = Math.hypot(B[0] - A[0], B[1] - A[1]);
      const kx = mx + (dx / L) * ch * dep * 2,
        ky = my + (dy / L) * ch * dep * 2,
        o = [];
      for (let i = 1; i <= 7; i++) {
        const t = i / 7,
          u = 1 - t;
        o.push([
          u * u * A[0] + 2 * u * t * kx + t * t * B[0],
          u * u * A[1] + 2 * u * t * ky + t * t * B[1],
        ]);
      }
      return o;
    };
    const half = [
      [0, -0.17],
      [0.035, -0.19],
      [0.075, -0.35],
      [0.1, -0.16],
      [0.13, -0.12],
      [0.27, -0.21 + flap * 0.12],
      W,
      [0.62, -0.25 + flap * 0.4],
      [0.84, -0.14 + flap * 0.48],
      T3,
      ...sc(T3, T4, 0.2),
      ...sc(T4, T5, 0.19),
      ...sc(T5, H, 0.16),
      [0.07, 0.37],
      [0, 0.32],
    ];
    const c = Math.cos(rot),
      sn = Math.sin(rot),
      M = ([u, v]) => [x + (u * c - v * sn) * s, y + (u * sn + v * c) * s];
    const P = half
      .concat(
        half
          .slice(1, -1)
          .reverse()
          .map(([u, v]) => [-u, v]),
      )
      .map(M);
    return { P, M, W, T3, T4, T5 };
  }
  const b_BATUP = [
    [0, -0.16],
    [0.05, -0.3],
    [0.1, -0.13],
    [0.28, -0.24],
    [0.44, -0.44],
    [1, -0.02],
    [0.84, 0.08],
    [0.72, 0.26],
    [0.58, 0.14],
    [0.46, 0.36],
    [0.32, 0.16],
    [0.14, 0.28],
    [0, 0.18],
  ];
  const b_BATDN = [
    [0, -0.16],
    [0.05, -0.3],
    [0.1, -0.13],
    [0.34, -0.08],
    [0.5, 0.02],
    [0.96, 0.46],
    [0.78, 0.44],
    [0.64, 0.56],
    [0.52, 0.4],
    [0.36, 0.46],
    [0.26, 0.24],
    [0.12, 0.28],
    [0, 0.18],
  ];
  function b_glyph(G, x, y, s, rot) {
    const c = Math.cos(rot),
      sn = Math.sin(rot),
      P = G.concat(
        G.slice(1, -1)
          .reverse()
          .map(([u, v]) => [-u, v]),
      );
    return P.map(([u, v]) => [x + (u * c - v * sn) * s, y + (u * sn + v * c) * s]);
  }
  function b_rag(R, P, step, amt, closed = true) {
    const s = R.r(0, 900);
    return resample(P, step, closed).map(([x, y], i) => [
      x + amt * (noise(i * 0.37 + s, 1, 5) - 0.5) * 2,
      y + amt * (noise(i * 0.37 + s, 2, 5) - 0.5) * 2,
    ]);
  }
  function b_gauss(R) {
    return (R.f() + R.f() + R.f() - 1.5) / 0.5;
  }
  plate(
    'bat',
    { about: 'bats pouring out of a cave mouth into a dusk sky, calling in rings', mood: 'wild' },
    (S, R) => {
      S.yellow.tint(R, FULL, toneLin(0, 180, 0, 900, 0, 1, E.io), { cell: 10 });
      S.pink.tint(R, FULL, toneLin(0, 60, 0, 1e3, 1, 0.42, E.io), { cell: 10 });
      S.blue.tint(R, FULL, toneLin(0, -40, 0, 560, 0.74, 0, E.io), { cell: 10 });
      const stars = [];
      for (let i = 0; i < 60; i++) {
        const x = R.r(0, 1080),
          y = R.r(0, 230);
        stars.push([x, y, R.r(1, 2.6)]);
      }
      S.same(['blue', 'pink'], (sep, r) => sep.dots(r, stars, { erase: true }));
      const hills = [];
      for (let x = 380; x <= 1140; x += 14)
        hills.push([
          x,
          900 -
            70 * fbm(x * 5e-3, 3, 41, 3) -
            26 * Math.sin(x * 7e-3 + 1) -
            20 * noise(x * 0.04, 1, 42),
        ]);
      hills.push([1140, 1140], [380, 1140]);
      S.yellow.fill(R, hills, { erase: true, rough: 1.5 });
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, hills, { rough: 1.5 }));
      S.yellow.tint(R, hills, toneLin(0, 850, 0, 1080, 0.3, 0), { cell: 8 });
      const rockPts = [
        [-60, 300],
        [40, 312],
        [72, 278],
        [150, 290],
        [188, 334],
        [252, 338],
        [290, 384],
        [352, 394],
        [380, 446],
        [440, 468],
        [452, 522],
        [504, 548],
        [522, 612],
        [572, 640],
        [578, 702],
        [622, 742],
        [634, 820],
        [684, 878],
        [700, 958],
        [752, 1020],
        [770, 1140],
        [-60, 1140],
      ];
      const rock = b_rag(R, rockPts, 16, 7);
      const facet = (x, y) => {
        const u = x * 0.97 + y * 0.24,
          v = -x * 0.24 + y * 0.97;
        return (
          clamp(inv(-200, 760, x) * 0.7 + inv(1150, 250, y) * 0.3) * 0.95 +
          (fbm(u * 35e-4, v * 0.018, 11, 3) - 0.5) * 1.3 +
          0.34 * inv(1.5, 1.08, Math.hypot((x - 300) / 190, (y - 860) / 200))
        );
      };
      const band = (x, y) => {
        const f = facet(x, y);
        return f < 0.34 ? 0 : f < 0.6 ? 1 : 2;
      };
      const inkRock = (P) => {
        S.pink.fill(R, P, { rough: 0 });
        S.yellow.tint(R, P, (x, y) => [0.3, 0.62, 0.95][band(x, y)], { cell: 8 });
        S.blue.tint(R, P, (x, y) => [0.9, 0.6, 0.22][band(x, y)], { cell: 8 });
      };
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, rock, { erase: true, rough: 0 }));
      inkRock(rock);
      S.blue.hatch(R, rock, {
        angle: 2.2,
        sp: 8,
        w: 2,
        v: (x, y) => (band(x, y) === 0 ? 0.9 : 0),
        thr: 0.5,
        cross: 0.8,
        crossAngle: 1.1,
      });
      for (let i = 0; i < 18; i++) {
        const y0 = R.r(360, 1120),
          x0 = R.r(-60, 360),
          L = R.r(140, 460),
          sl = R.r(0.14, 0.3),
          pts = [];
        for (let k = 0; k <= 12; k++) {
          const x = x0 + (L * k) / 12;
          pts.push([x, y0 + (x - x0) * sl + 8 * (noise(x * 0.03, y0, 7) - 0.5) * 2]);
        }
        const seg = pts.filter((p) => inside(rock, p[0] + 24, p[1] - 14));
        if (seg.length < 3) continue;
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.line(r, seg, { w: R.r(3, 7), dry: 0.4, press: 0.9, tin: 0.1, tout: 0.4 }),
        );
        S.blue.line(R, shift(seg, 3, -8), { w: R.r(3, 6), erase: true, dry: 0.7, tin: 0.3, tout: 0.5 });
      }
      const rim = rock.filter(([x, y]) => x > 20 && x < 755 && y < 1030 && y > 270);
      for (let k = 0; k < 7; k++) {
        const a = k / 7 + R.r(5e-3, 0.03),
          b = (k + 1) / 7 - R.r(0.01, 0.04),
          seg = rim.slice(Math.floor(a * rim.length), Math.ceil(b * rim.length));
        if (seg.length < 3) continue;
        S.yellow.line(R, shift(seg, -5, 7), { w: R.r(12, 20), tin: 0.1, tout: 0.2 });
        S.blue.line(R, shift(seg, -5, 7), {
          w: R.r(10, 16),
          erase: true,
          dry: 0.45,
          tin: 0.1,
          tout: 0.2,
        });
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.line(r, rim, { w: 4, tin: 0.02, tout: 0.05 }));
      for (let i = 0; i < 20; i++) {
        const p = along(rim, R.r(0.03, 0.97)),
          L = R.r(24, 70);
        S.blue.line(
          R,
          [
            [p.x - 10, p.y + 12],
            [p.x - 10 - L * 0.55, p.y + 12 + L * 0.6],
          ],
          { w: R.r(3, 6), erase: true, dry: 0.6, tout: 0.7 },
        );
      }
      const mouthPts = [
        [150, 1e3],
        [118, 900],
        [128, 800],
        [168, 722],
        [228, 676],
        [300, 664],
        [372, 690],
        [432, 746],
        [470, 830],
        [482, 930],
        [456, 1010],
        [380, 1044],
        [260, 1046],
      ];
      const mouth = b_rag(R, smooth(mouthPts, true, 2), 12, 9);
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(r, shift(mouth.slice(0, Math.floor(mouth.length * 0.6)), -8, -10), {
          w: 30,
          press: 0.6,
          dry: 0.3,
          tin: 0.1,
          tout: 0.2,
        }),
      );
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, mouth, { rough: 2.5 }));
      const lipTop = mouth.filter(([x, y]) => y < 760 && x > 180);
      S.blue.line(R, shift(lipTop, 6, -16), { w: 10, erase: true, dry: 0.5, tin: 0.2, tout: 0.3 });
      const teeth = [];
      for (const [tx, L, w] of [
        [196, 70, 28],
        [246, 104, 34],
        [300, 62, 24],
        [338, 118, 36],
        [392, 76, 26],
        [430, 44, 22],
      ]) {
        let ty = 600;
        while (ty < 900 && !inside(mouth, tx, ty)) ty += 4;
        teeth.push(
          b_rag(
            R,
            [
              [tx - w / 2, ty - 16],
              [tx - w * 0.32, ty + L * 0.5],
              [tx + R.s() * 4, ty + L],
              [tx + w * 0.3, ty + L * 0.45],
              [tx + w / 2, ty - 16],
            ],
            6,
            2.5,
          ),
        );
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fillMany(r, teeth, { erase: true }));
      for (const T of teeth) {
        S.pink.fill(R, T, { rough: 0 });
        S.yellow.tint(R, T, 0.5, { cell: 6 });
        S.blue.tint(R, T, 0.72, { cell: 6 });
      }
      for (const T of teeth)
        S.blue.line(R, T.slice(Math.floor(T.length * 0.55)), {
          w: 4,
          erase: true,
          dry: 0.4,
          tin: 0.2,
          tout: 0.4,
        });
      const path = smooth(
        [
          [290, 880],
          [420, 820],
          [540, 700],
          [590, 560],
          [560, 420],
          [610, 290],
          [760, 190],
          [960, 120],
          [1120, 90],
        ],
        false,
        3,
      );
      const inDark = [],
        onSky = [];
      const leads = [
        [830, 390, 150, 0.16, -0.3],
        [960, 650, 88, -0.1, 0.45],
        [340, 190, 104, -0.2, -0.5],
      ];
      const placed = leads.map(([x, y, s]) => [x, y, s * 1.05]);
      for (let i = 0; i < 1600 && inDark.length + onSky.length < 175; i++) {
        const t = R.f() ** 1.25,
          p = along(path, t),
          spread = lerp(24, 190, t ** 0.9) * b_gauss(R) * 0.5;
        const x = p.x - Math.sin(p.a) * spread + R.s() * 6,
          y = p.y + Math.cos(p.a) * spread + R.s() * 6;
        const s = lerp(11, 44, t ** 1.2) * R.r(0.8, 1.2);
        if (placed.some(([px, py, ps]) => Math.hypot(x - px, y - py) < (ps + s) * 0.8)) continue;
        placed.push([x, y, s]);
        const G = b_glyph(R.p(0.4) ? b_BATDN : b_BATUP, x, y, s, R.s() * 0.35);
        (inside(mouth, x, y) ? inDark : onSky).push(G);
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fillMany(r, onSky));
      S.blue.fillMany(R, inDark, { erase: true });
      for (const [x, y, s, rot, fl] of leads) {
        const { P, M, W, T3, T4, T5 } = b_bat(x, y, s, rot, fl),
          hd = M([0, -0.2]);
        S.same(['blue', 'pink', 'yellow'], (sep, r) => {
          for (let k = 1; k <= 5; k++)
            sep.ring(r, hd[0], hd[1], s * 0.42 + k * s * 0.24, {
              a0: rot - Math.PI / 2 - 0.62 + k * 0.03,
              span: 1.24,
              w: lerp(9, 3.5, k / 5) * Math.min(1, s / 130 + 0.35),
              erase: true,
              tin: 0.25,
              tout: 0.25,
            });
        });
        S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, P, { rough: 1 }));
        for (const sd of [-1, 1]) {
          const m = ([u, v]) => M([sd * u, v]);
          const sail = [[0.14, -0.1], W, T3, T4, T5, [0.14, 0.28]].map(m);
          S.blue.tint(R, sail, (xx, yy) => 0.55 * inv(s * 0.1, s * 0.9, Math.hypot(xx - x, yy - y)), {
            erase: true,
            cell: 6,
          });
          const bone = (A, B, w) =>
            S.blue.line(R, [m(A), m([(A[0] + B[0]) / 2 + 0.02, (A[1] + B[1]) / 2 - 0.02]), m(B)], {
              w,
              tin: 0.05,
              tout: 0.5,
              press: 0.3,
            });
          bone([0.12, -0.12], W, s * 0.06);
          bone(W, T3, s * 0.042);
          bone(W, T4, s * 0.036);
          bone(W, T5, s * 0.032);
          S.blue.line(R, [m([0.13, 0.05]), m([0.32, 0.22]), m(T5)], {
            w: s * 0.02,
            tin: 0.2,
            tout: 0.5,
          });
        }
        S.blue.fill(
          R,
          [
            [-0.1, -0.16],
            [0.1, -0.16],
            [0.12, 0.1],
            [0.07, 0.34],
            [-0.07, 0.34],
            [-0.12, 0.1],
          ].map(M),
          { rough: 0.5 },
        );
        const ey = M([0.045, -0.13]),
          ey2 = M([-0.045, -0.13]);
        S.same(['blue', 'pink'], (sep, r) => {
          sep.dot(r, ey[0], ey[1], s * 0.016, { erase: true });
          sep.dot(r, ey2[0], ey2[1], s * 0.016, { erase: true });
        });
      }
    },
  );
  plate(
    'owl',
    {
      about: 'a great horned owl in the hollow of an old tree at first light, eyes wide',
      mood: 'calm',
    },
    (S, R) => {
      S.yellow.tint(R, FULL, toneLin(0, 0, 0, LH, 0.3, 0.7), { cell: 10 });
      S.pink.tint(R, FULL, toneLin(0, 0, 0, LH, 0.5, 0.1), { cell: 10 });
      const edge = [
        [905, -60],
        [884, 200],
        [896, 420],
        [944, 700],
        [1004, 900],
        [1060, 1140],
      ];
      const trunk = b_rag(R, [[-60, -60]].concat(edge, [[-60, 1140]]), 14, 5);
      const stub = b_rag(
        R,
        [
          [860, 236],
          [1e3, 206],
          [1140, 186],
          [1140, 256],
          [1010, 290],
          [880, 344],
        ],
        12,
        4,
      );
      const HX = 545,
        HY = 560;
      const hollow = b_rag(
        R,
        smooth(
          [
            [540, 96],
            [690, 128],
            [800, 250],
            [856, 450],
            [864, 680],
            [812, 872],
            [690, 972],
            [540, 994],
            [388, 972],
            [268, 872],
            [222, 680],
            [232, 450],
            [290, 250],
            [400, 128],
          ],
          true,
          2,
        ),
        10,
        12,
      );
      const lit = (x, y) => clamp(inv(-100, 1e3, x) + 0.2 * (noise(x * 6e-3, y * 3e-3, 4) - 0.5));
      const inkBark = (P, top = 1) => {
        S.yellow.tint(R, P, (x, y) => 0.45 + 0.45 * lit(x, y) * top, { cell: 8 });
        S.blue.tint(R, P, (x, y) => 0.86 - 0.5 * lit(x, y) * top, { cell: 8 });
        S.pink.tint(R, P, (x, y) => 0.38 - 0.26 * lit(x, y) * top, { cell: 8 });
      };
      S.same(['blue', 'pink', 'yellow'], (sep, r) => {
        sep.fill(r, trunk, { erase: true, rough: 0 });
        sep.fill(r, stub, { erase: true, rough: 0 });
      });
      inkBark(trunk);
      inkBark(stub, 0.6);
      S.blue.hatch(R, trunk, {
        angle: 1.62,
        sp: 7,
        w: 1.8,
        v: (x, y) => 1 - lit(x, y),
        thr: 0.45,
        cross: 0.66,
        crossAngle: 0.9,
      });
      S.blue.hatch(R, stub, { angle: -0.2, sp: 6, w: 1.8, v: (x, y) => inv(220, 330, y), thr: 0.4 });
      const flow = (x0, y) => {
        let x = x0 + (y - 540) * 0.06 + 18 * (noise(x0 * 0.02, y * 4e-3, 9) - 0.5) * 2;
        const dx = (x - HX) / 340,
          dy = (y - HY) / 460,
          d = Math.hypot(dx, dy);
        if (d < 1.5) x += Math.sign(dx || 1) * 340 * (1.5 - d) * 0.62;
        return [x, y];
      };
      for (let i = 0; i < 230; i++) {
        const x0 = R.r(-40, 1e3),
          ya = R.r(-100, 1e3),
          yb = ya + R.r(140, 620),
          pts = [];
        for (let y = ya; y <= yb; y += 22) pts.push(flow(x0, y));
        const seg = pts.filter(
          ([x, y]) =>
            inside(trunk, x - 10, y) &&
            inside(trunk, x + 10, y) &&
            Math.hypot((x - HX) / 340, (y - HY) / 460) > 1.1,
        );
        if (seg.length < 3) continue;
        const L = lit(seg[0][0], seg[0][1]),
          w = R.r(5, 15);
        S.blue.line(R, seg, { w, press: 0.8, dry: 0.5, tin: 0.2, tout: 0.3 });
        if (R.p(0.6)) S.pink.line(R, shift(seg, 3, 0), { w: w * 0.5, press: 0.8, tin: 0.3, tout: 0.3 });
        if (L > 0.3)
          S.same(['blue', 'pink'], (sep, r) =>
            sep.line(r, shift(seg, w * 0.5 + 5, 4), {
              w: R.r(2, 5),
              erase: true,
              dry: 0.6,
              tin: 0.3,
              tout: 0.4,
            }),
          );
      }
      for (let k = 0; k < 5; k++)
        S.blue.ring(R, 110, 780, 20 + k * 14, { w: lerp(9, 3, k / 4), sq: 1.7, dry: 0.4 });
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dot(r, 110, 780, 15, { sq: 1.6 }));
      const edgeR = b_rag(R, edge, 20, 3, false);
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(
          r,
          edgeR.map(([x, y]) => [x - 4, y]),
          { w: 12, press: 0.7, tin: 0.02, tout: 0.02 },
        ),
      );
      S.blue.line(
        R,
        edgeR.map(([x, y]) => [x - 22, y]),
        { w: 8, erase: true, dry: 0.5, tin: 0.1, tout: 0.1 },
      );
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(
          r,
          [
            [880, 344],
            [1010, 292],
            [1140, 258],
          ],
          { w: 9, press: 0.6 },
        ),
      );
      const snow = [
        [872, 250],
        [940, 222],
        [1010, 202],
        [1080, 186],
        [1140, 176],
        [1140, 196],
        [1010, 222],
        [884, 264],
      ];
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.fill(r, smooth(snow, true, 2), { erase: true, rough: 2.5 }),
      );
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, hollow, { rough: 3 }));
      const roll = hollow.concat([hollow[0]]);
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(r, grow(roll, HX, 545, 1.06, 1.035), {
          w: 16,
          press: 0.7,
          dry: 0.3,
          tin: 0.02,
          tout: 0.02,
        }),
      );
      const runs = [[]];
      for (const [x, y] of grow(roll, HX, 545, 1.1, 1.06)) {
        if (x > 500 || y < 200) runs[runs.length - 1].push([x, y]);
        else if (runs[runs.length - 1].length) runs.push([]);
      }
      for (const run of runs) {
        if (run.length < 3) continue;
        S.blue.line(R, run, { w: 14, erase: true, dry: 0.5, tin: 0.1, tout: 0.2 });
        S.yellow.line(R, run, { w: 10, tin: 0.1, tout: 0.2 });
      }
      const HC = [536, 352],
        tilt = 0.13,
        ct = Math.cos(tilt),
        st = Math.sin(tilt),
        hs2 = 1.1;
      const Hd = (P) =>
        P.map(([u, v]) => [HC[0] + (u * ct - v * st) * hs2, HC[1] + (u * st + v * ct) * hs2]);
      const head = Hd(
        smooth(
          [
            [-156, 12],
            [-150, -58],
            [-126, -104],
            [-128, -150],
            [-138, -206],
            [-96, -150],
            [-62, -124],
            [0, -116],
            [58, -126],
            [92, -146],
            [120, -186],
            [118, -110],
            [146, -80],
            [158, -16],
            [150, 44],
            [124, 98],
            [70, 132],
            [0, 142],
            [-76, 130],
            [-128, 96],
          ],
          true,
          2,
        ),
      );
      const body = smooth(
        [
          [404, 450],
          [352, 504],
          [330, 590],
          [322, 700],
          [334, 810],
          [370, 896],
          [430, 952],
          [650, 952],
          [700, 896],
          [730, 810],
          [738, 700],
          [728, 590],
          [700, 504],
          [650, 454],
          [534, 480],
        ],
        true,
        2,
      );
      const brown = (P, dark = 0) => {
        S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, P, { erase: true, rough: 1.5 }));
        S.yellow.fill(R, P, { rough: 0 });
        S.pink.tint(R, P, 0.62 + dark * 0.14, { cell: 6 });
        S.blue.tint(R, P, (x, y) => 0.14 + dark * 0.36 + 0.16 * inv(90, 210, Math.abs(x - 534)), {
          cell: 6,
        });
      };
      brown(body);
      const breast = smooth(
        [
          [430, 490],
          [560, 480],
          [650, 500],
          [630, 630],
          [612, 770],
          [580, 906],
          [540, 952],
          [490, 906],
          [456, 770],
          [440, 630],
        ],
        true,
        2,
      );
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, breast, { erase: true, rough: 2 }));
      S.pink.tint(R, breast, 0.26, { cell: 6 });
      for (let y = 570; y < 940; y += R.r(15, 21)) {
        for (let x = 440; x < 640; x += R.r(24, 40)) {
          if (!inside(breast, x, y) || !inside(breast, x + 20, y)) continue;
          const L = R.r(14, 30);
          S.same(['blue', 'pink'], (sep, r) =>
            sep.line(
              r,
              [
                [x, y],
                [x + L * 0.5, y + R.r(-4, 4)],
                [x + L, y + R.r(-2, 5)],
              ],
              { w: R.r(3, 5.5), tin: 0.3, tout: 0.4, wob: 1 },
            ),
          );
        }
      }
      const bib = b_rag(
        R,
        smooth(
          [
            [436, 478],
            [534, 502],
            [636, 472],
            [620, 540],
            [560, 558],
            [534, 584],
            [500, 558],
            [446, 538],
          ],
          true,
          2,
        ),
        8,
        6,
      );
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, bib, { erase: true, rough: 2 }));
      S.blue.stipple(R, bib, 0.06, { sp: 5, size: 2.4 });
      for (const sd of [-1, 1]) {
        const wx = (x) => 534 + sd * x;
        const wing = smooth(
          [
            [wx(166), 510],
            [wx(118), 500],
            [wx(96), 590],
            [wx(92), 710],
            [wx(80), 830],
            [wx(50), 926],
            [wx(30 + (sd > 0 ? 8 : 0)), 986],
            [wx(110), 936],
            [wx(172), 850],
            [wx(206), 730],
            [wx(208), 610],
          ],
          true,
          2,
        );
        brown(wing, 1);
        for (let k = 0; k < 11; k++) {
          const y = 570 + k * 38 + R.s() * 4,
            x0 = wx(100 + k * -3),
            x1 = wx(206 - k * 7);
          S.same(['blue', 'pink'], (sep, r) =>
            sep.line(
              r,
              [
                [x0, y + 12],
                [lerp(x0, x1, 0.5), y],
                [x1, y + 8],
              ],
              { w: R.r(7, 11), tin: 0.2, tout: 0.3, dry: 0.3 },
            ),
          );
        }
        for (let k = 0; k < 4; k++)
          S.blue.line(
            R,
            [
              [wx(150 - k * 18), 790 + k * 20],
              [wx(110 - k * 16), 946 + k * 10],
            ],
            { w: 3, erase: true, tin: 0.2, tout: 0.5 },
          );
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, wing.slice(Math.floor(wing.length * 0.1), Math.floor(wing.length * 0.55)), {
            w: 5,
            tin: 0.1,
            tout: 0.3,
          }),
        );
      }
      brown(head);
      S.blue.crayon(R, head, { v: 0.3, angle: 0.5, w: 3, sp: 6 });
      for (const [sd, tip] of [
        [-1, [-138, -206]],
        [1, [120, -186]],
      ]) {
        const tuft = Hd(
          smooth(
            [[sd * 40, -112], [tip[0] * 0.8, tip[1] * 0.72], tip, [sd * 140, -118], [sd * 110, -90]],
            true,
            1,
          ),
        );
        brown(tuft, 0.3);
        for (let k = 0; k < 3; k++)
          S.same(['blue', 'pink'], (sep, r) =>
            sep.line(
              r,
              Hd([
                [sd * (78 + k * 16), -104 - k * 4],
                [tip[0] - sd * (14 - k * 7), tip[1] + 22 - k * 6],
              ]),
              { w: 6 - k, tin: 0.2, tout: 0.7 },
            ),
          );
        S.blue.line(
          R,
          Hd([
            [sd * 136, -114],
            [tip[0] + sd * 4, tip[1] + 14],
          ]),
          { w: 5, erase: true, dry: 0.4, tin: 0.2, tout: 0.6 },
        );
      }
      for (const sd of [-1, 1]) {
        const disc = Hd(blob(R, sd * 74, 8, 84, 92, 0.06, 40));
        S.blue.fill(R, disc, { erase: true });
        S.pink.tint(R, disc, 0.7, { cell: 6 });
        S.blue.stipple(R, disc, 0.12, { sp: 5, size: 2.2 });
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, Hd(arc(sd * 74, 8, 90, 96, sd < 0 ? 1.3 : 1.84, sd < 0 ? 4.4 : -1.26, 24)), {
            w: 12,
            press: 0.6,
            tin: 0.15,
            tout: 0.2,
            dry: 0.2,
          }),
        );
      }
      for (const sd of [-1, 1])
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.line(
            r,
            Hd(
              smooth(
                [
                  [sd * 3, 26],
                  [sd * 16, -30],
                  [sd * 36, -78],
                  [sd * 56, -104],
                ],
                false,
                2,
              ),
            ),
            { w: 14, erase: true, dry: 0.3, tin: 0.1, tout: 0.55 },
          ),
        );
      for (const sd of [-1, 1]) {
        const [ex, ey] = Hd([[sd * 72, -2]])[0];
        S.same(['blue', 'pink'], (sep, r) => sep.fill(r, circ(ex, ey, 50, 40), { erase: true }));
        S.yellow.dot(R, ex, ey, 49);
        S.same(['blue', 'pink'], (sep, r) => sep.ring(r, ex, ey, 50, { w: 6, over: 0.08 }));
        S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dot(r, ex + sd * 2, ey + 2, 31));
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.ring(r, ex + sd * 2, ey + 2, 20, {
            a0: -2.6,
            span: 0.8,
            w: 4.5,
            erase: true,
            tin: 0.3,
            tout: 0.4,
          }),
        );
      }
      S.blue.line(
        R,
        head.filter(([x, y]) => x > HC[0] + 30).map(([x, y]) => [x - 7, y + 2]),
        { w: 11, erase: true, dry: 0.5, tin: 0.15, tout: 0.3 },
      );
      S.blue.line(
        R,
        smooth(
          [
            [716, 520],
            [736, 620],
            [742, 720],
            [732, 820],
            [700, 900],
          ],
          false,
          2,
        ),
        { w: 10, erase: true, dry: 0.55, tin: 0.2, tout: 0.3 },
      );
      const beak = Hd([
        [-14, 24],
        [14, 24],
        [8, 62],
        [0, 72],
        [-6, 60],
      ]);
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.fill(r, smooth(beak, true, 1), { rough: 0.6 }),
      );
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(
          r,
          Hd([
            [-5, 32],
            [-2, 54],
          ]),
          { w: 3.5, erase: true },
        ),
      );
      const lip = b_rag(
        R,
        [
          [120, 1140],
          [190, 986],
          [330, 950],
          [470, 968],
          [610, 948],
          [770, 962],
          [890, 1e3],
          [960, 1140],
        ],
        12,
        5,
      );
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, lip, { erase: true, rough: 1.5 }));
      inkBark(lip);
      S.blue.hatch(R, lip, {
        angle: 0.1,
        sp: 8,
        w: 2,
        v: (x, y) => 1 - lit(x, y) + inv(980, 1080, y) * 0.4,
        thr: 0.35,
        cross: 0.7,
      });
      const lipEdge = [
        [196, 984],
        [330, 952],
        [470, 970],
        [610, 950],
        [770, 964],
        [880, 1e3],
      ];
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(r, shift(lipEdge, 0, 26), { w: 12, press: 0.7, dry: 0.3 }),
      );
      S.blue.line(R, shift(lipEdge, 0, 6), { w: 12, erase: true, dry: 0.45, tin: 0.1, tout: 0.2 });
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.fill(
          r,
          smooth(
            [
              [200, 986],
              [260, 966],
              [330, 958],
              [300, 976],
              [230, 994],
            ],
            true,
            2,
          ),
          { erase: true, rough: 2 },
        ),
      );
      for (const fx of [470, 604]) {
        const toes = [];
        for (let k = 0; k < 3; k++) {
          const x = fx + (k - 1) * 30;
          toes.push(blob(R, x, 952, 17, 12, 0.15, 16));
          S.same(['blue', 'pink', 'yellow'], (sep, r) =>
            sep.line(
              r,
              [
                [x - 4, 958],
                [x + 2, 980],
                [x - 3, 1e3],
                [x - 12, 1008],
              ],
              { w: 9, tin: 0.05, tout: 0.8, press: 0.2 },
            ),
          );
        }
        S.same(['blue', 'pink'], (sep, r) => sep.fillMany(r, toes, { erase: true }));
        for (const t of toes) S.pink.tint(R, t, 0.28, { cell: 5 });
      }
      const flakes = [];
      for (let i = 0; i < 80; i++) {
        const x = R.r(0, LW),
          y = R.r(0, LH);
        if (!inside(hollow, x, y)) flakes.push([x, y, R.r(1.6, 4)]);
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dots(r, flakes, { erase: true }));
    },
  );
  plate(
    'cricket',
    { about: 'a cricket singing on a bent grass stem across an enormous moon', mood: 'night' },
    (S, R) => {
      const MX = 560,
        MY = 470,
        MR = 440;
      S.blue.flood();
      S.pink.flood();
      const stars = [];
      for (let i = 0; i < 160; i++) {
        const x = R.r(0, LW),
          y = R.r(0, LH);
        if (Math.hypot(x - MX, y - MY) > MR + 50) stars.push([x, y, R.r(1, 3.2)]);
      }
      S.same(['blue', 'pink'], (sep, r) => sep.dots(r, stars, { erase: true }));
      for (const [x, y] of [
        [70, 90],
        [1010, 960],
        [980, 70],
        [60, 700],
        [1030, 540],
        [150, 1e3],
      ]) {
        const L = R.r(10, 18);
        S.same(['blue', 'pink'], (sep, r) => {
          sep.line(
            r,
            [
              [x - L, y],
              [x + L, y],
            ],
            { w: 3.4, erase: true },
          );
          sep.line(
            r,
            [
              [x, y - L],
              [x, y + L],
            ],
            { w: 3.4, erase: true },
          );
          sep.dot(r, x, y, 4.5, { erase: true });
        });
        S.yellow.dot(R, x, y, 6);
      }
      const moon = circ(MX, MY, MR, 180);
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, moon, { erase: true, rough: 0.8 }));
      S.yellow.fill(R, moon, { rough: 0.8 });
      S.pink.tint(
        R,
        moon,
        (x, y) =>
          0.45 * clamp((fbm(x * 35e-4 + 3, y * 35e-4, 17, 4) - 0.46) * 3) +
          0.35 * E.in(inv(MR * 0.7, MR, Math.hypot(x - MX, y - MY))),
        { cell: 9 },
      );
      S.pink.ring(R, MX, MY, MR + 30, { w: 7, erase: true });
      S.pink.ring(R, MX, MY, MR + 70, { w: 3, erase: true, span: 3.5, a0: 2.4 });
      const stem = smooth(
        [
          [150, 1140],
          [230, 900],
          [350, 710],
          [520, 610],
          [720, 590],
          [880, 640],
          [960, 760],
          [975, 830],
        ],
        false,
        3,
      );
      const cp = (() => {
        let best = null;
        for (let t = 0; t <= 1; t += 0.01) {
          const p = along(stem, t);
          if (!best || Math.abs(p.x - 640) < Math.abs(best.x - 640)) best = p;
        }
        return best;
      })();
      const blades = [ribbon(stem, (t) => lerp(11, 3.5, t), 5)];
      const tipP = stem[stem.length - 1];
      const heads = [];
      const oat = (x, y, a, L, n) => {
        const sp = [[x, y]];
        for (let i = 1; i <= 6; i++) {
          const t = i / 6;
          sp.push([x + Math.cos(a + t * 0.5) * L * t, y + Math.sin(a + t * 0.5) * L * t]);
        }
        blades.push(ribbon(smooth(sp, false, 1), (t) => lerp(3.5, 1.5, t), 4));
        for (let k = 0; k < n; k++) {
          const p = along(sp, 0.2 + (0.8 * k) / n),
            sd = k % 2 ? 1 : -1,
            pa = p.a + sd * 0.75,
            pl = R.r(26, 40);
          const q = [p.x + Math.cos(pa) * pl, p.y + Math.sin(pa) * pl];
          blades.push(ribbon([[p.x, p.y], q], 1.2, 4));
          heads.push(
            oval(
              q[0] + Math.cos(pa + sd * -0.4) * 18,
              q[1] + Math.sin(pa + sd * -0.4) * 18,
              22,
              8,
              pa + sd * -0.4,
              16,
            ),
          );
        }
      };
      oat(tipP[0], tipP[1], 1.5, 180, 9);
      const tall = [
        [60, 1140, -1.2, 820, 0.5],
        [110, 1140, -1.42, 640, -0.4, false],
        [300, 1140, -1.62, 360, 0.3],
        [830, 1140, -1.5, 500, -0.6],
        [1010, 1140, -1.8, 780, 0.5],
        [920, 1140, -1.35, 330, 0.2],
      ];
      const lights = [];
      for (const [x, y, a, L, bend, head2 = true] of tall) {
        const sp = [];
        for (let i = 0; i <= 8; i++) {
          const t = i / 8,
            aa = a + bend * t * t;
          sp.push([x + Math.cos(aa) * L * t, y + Math.sin(aa) * L * t]);
        }
        const s2 = smooth(sp, false, 2);
        blades.push(ribbon(s2, (t) => lerp(8, 2, t), 5));
        const top = s2[s2.length - 1],
          ta = along(s2, 1).a;
        if (!head2) continue;
        if (L > 450) oat(top[0], top[1], ta + (bend > 0 ? 0.9 : -0.9) * 1.1, L * 0.22, 7);
        else
          heads.push(
            ribbon(
              smooth(
                [
                  [top[0], top[1]],
                  [top[0] + Math.cos(ta) * 70, top[1] + Math.sin(ta) * 70],
                ],
                false,
              ),
              (t) => Math.sin(Math.PI * Math.min(1, t * 1.05)) * 16,
              4,
            ),
          );
      }
      const tuftAt = (x, n, hMax) => {
        for (let i = 0; i < n; i++) {
          const L = R.r(0.35, 1) * hMax,
            a = -Math.PI / 2 + R.s() * 0.55 + (i - n / 2) * 0.08,
            bend = R.s() * 0.9,
            sp = [],
            w0 = R.r(5, 11),
            bx = x + R.s() * 26;
          for (let k = 0; k <= 6; k++) {
            const t = k / 6,
              aa = a + bend * t * t;
            sp.push([bx + Math.cos(aa) * L * t, 1070 + Math.sin(aa) * L * t]);
          }
          blades.push(ribbon(sp, (t) => lerp(w0, 0.8, t), 6));
          if (w0 > 7 && L > 120)
            lights.push(sp.slice(1, 5).map(([px, py]) => [px + (px < MX ? 1 : -1) * w0 * 0.3, py]));
        }
      };
      for (let x = -20; x < 1120; x += R.r(60, 130)) tuftAt(x, R.i(3, 7), R.r(120, 300));
      const ground = [[-60, 1140]];
      for (let x = -60; x <= 1140; x += 12)
        ground.push([
          x,
          1052 - 26 * noise(x * 0.02, 1, 3) - 26 * Math.max(0, noise(x * 0.06, 2, 3) - 0.45) * 2,
        ]);
      ground.push([1140, 1140]);
      const ca = cp.a,
        cc = Math.cos(ca),
        cs = Math.sin(ca),
        ox = cp.x,
        oy = cp.y - 84;
      const T = (P) => P.map(([u, v]) => [ox + u * cc - v * cs, oy + u * cs + v * cc]);
      const abdomen = T(oval(-110, 8, 128, 40, 0.02, 48));
      const wing = T(
        smooth(
          [
            [-4, -42],
            [-120, -98],
            [-238, -134],
            [-258, -112],
            [-150, -62],
            [-22, -18],
          ],
          true,
          2,
        ),
      );
      const wing2 = T(
        smooth(
          [
            [-10, -32],
            [-140, -74],
            [-250, -90],
            [-256, -72],
            [-150, -40],
            [-20, -8],
          ],
          true,
          2,
        ),
      );
      const pron = T(
        smooth(
          [
            [-10, -36],
            [30, -44],
            [66, -30],
            [70, 20],
            [30, 34],
            [-10, 26],
          ],
          true,
          2,
        ),
      );
      const head = T(oval(96, 2, 38, 36, 0, 32));
      const femurSp = smooth(
        [
          [-34, 42],
          [-120, 38],
          [-206, 10],
          [-262, -26],
        ],
        false,
        2,
      );
      const fw = (t) => lerp(38, 9, E.io(t)) * (t < 0.1 ? lerp(0.7, 1, t / 0.1) : 1);
      const femur = T(ribbon(femurSp, fw, 4));
      const bug = [abdomen, wing, wing2, pron, head, femur];
      const tibia = [
        [-262, -26],
        [-244, 30],
        [-218, 80],
        [-172, 88],
      ];
      const legs = [
        tibia,
        [
          [10, 28],
          [-4, 62],
          [-30, 84],
        ],
        [
          [64, 30],
          [84, 62],
          [110, 82],
        ],
        [
          [40, 26],
          [44, 64],
          [50, 84],
        ],
      ].map(T);
      const ants = [
        smooth(
          T([
            [118, -20],
            [178, -92],
            [236, -204],
            [262, -324],
            [246, -436],
          ]),
          false,
          2,
        ),
        smooth(
          T([
            [112, -26],
            [206, -60],
            [320, -104],
            [436, -100],
            [520, -64],
          ]),
          false,
          2,
        ),
      ];
      const cerci = [
        T([
          [-232, 0],
          [-305, -14],
        ]),
        T([
          [-230, 12],
          [-300, 30],
        ]),
      ];
      S.same(['blue', 'pink', 'yellow'], (sep, r) => {
        for (const B of blades) sep.fill(r, B, { rough: 0.6 });
        sep.fillMany(r, heads);
        sep.fill(r, ground, { rough: 2 });
        for (const B of bug) sep.fill(r, B, { rough: 0.9 });
        for (const L of legs) sep.line(r, L, { w: 8, tin: 0.05, tout: 0.3, press: 0.2, wob: 0.5 });
        for (const L of ants) sep.line(r, L, { w: 3.2, tin: 0.02, tout: 0.7, wob: 1 });
        for (const L of cerci) sep.line(r, L, { w: 6, tin: 0.05, tout: 0.8 });
        for (let k = 0; k < 5; k++) {
          const p = along(
            [
              [-258, -10],
              [-244, 30],
              [-220, 76],
            ],
            0.12 + k * 0.2,
          );
          sep.line(
            r,
            T([
              [p.x, p.y],
              [p.x - 16, p.y - 2],
            ]),
            { w: 3.4, tout: 0.8 },
          );
        }
      });
      S.same(['blue', 'pink'], (sep, r) => {
        sep.line(
          r,
          T(
            smooth(
              [
                [-226, -124],
                [-120, -90],
                [-14, -44],
              ],
              false,
              2,
            ),
          ),
          { w: 4.5, erase: true, tin: 0.3, tout: 0.3 },
        );
        for (let k = 0; k < 4; k++)
          sep.line(
            r,
            T([
              [-34 - k * 4, -30 + k * 5],
              [-236 + k * 6, -118 + k * 10],
            ]),
            { w: 2.2, erase: true, tin: 0.2, tout: 0.2 },
          );
        for (let k = 0; k < 6; k++) {
          const u = -60 - k * 30;
          sep.line(
            r,
            T([
              [u, -50 - k * 11 + 8],
              [u - 16, -44 - k * 11 - 16],
            ]),
            { w: 2, erase: true, tin: 0.2, tout: 0.2 },
          );
        }
        sep.line(
          r,
          T(
            smooth(
              [
                [-244, -70],
                [-150, -36],
                [-30, -4],
              ],
              false,
              2,
            ),
          ),
          { w: 3.5, erase: true, tin: 0.2, tout: 0.3 },
        );
        const top = [];
        for (let t = 0.06; t <= 0.96; t += 0.06) {
          const p = along(femurSp, t);
          top.push([p.x - Math.sin(p.a) * -fw(t) * 0.72, p.y + Math.cos(p.a) * -fw(t) * 0.72]);
        }
        sep.line(r, T(top), { w: 5, erase: true, tin: 0.15, tout: 0.25 });
        sep.line(
          r,
          T(
            smooth(
              [
                [-60, 30],
                [-140, 26],
                [-210, 2],
              ],
              false,
              2,
            ),
          ),
          { w: 2.5, erase: true, tin: 0.3, tout: 0.4, dry: 0.3 },
        );
        sep.line(
          r,
          T(
            smooth(
              [
                [-230, 4],
                [-150, 44],
                [-40, 46],
              ],
              false,
              2,
            ),
          ),
          { w: 3, erase: true, tin: 0.3, tout: 0.4 },
        );
        sep.line(
          r,
          T([
            [0, -38],
            [60, -30],
          ]),
          { w: 4, erase: true, tin: 0.3, tout: 0.3 },
        );
        sep.line(
          r,
          T(
            smooth(
              [
                [80, -28],
                [110, -30],
                [128, -14],
              ],
              false,
              1,
            ),
          ),
          { w: 4, erase: true, tin: 0.3, tout: 0.3 },
        );
        const e = T([[104, -8]])[0];
        sep.dot(r, e[0], e[1], 6, { erase: true });
        for (const L of lights) sep.line(r, L, { w: 2.4, erase: true, tin: 0.2, tout: 0.6 });
        for (let i = 0; i < 14; i++) {
          const x = R.r(0, 1080),
            p = ground.reduce((b, q) => (Math.abs(q[0] - x) < Math.abs(b[0] - x) ? q : b));
          sep.line(
            r,
            [
              [p[0] - 16, p[1] + 9],
              [p[0], p[1] + 5],
              [p[0] + 14, p[1] + 10],
            ],
            { w: 3, erase: true, tin: 0.3, tout: 0.4, dry: 0.3 },
          );
        }
      });
      const W0 = T([[-150, -110]])[0];
      S.same(['blue', 'pink'], (sep, r) => {
        for (let k = 1; k <= 5; k++) {
          const rr = 70 + k * 80,
            w = lerp(10, 5, (k - 1) / 4),
            a0 = -3.08 + k * 0.03,
            a1 = -1.84,
            n = k % 2 ? 3 : 2,
            gap = 0.11;
          for (let j = 0; j < n; j++) {
            const s0 = lerp(a0, a1, j / n) + (j ? gap / 2 : 0),
              s1 = lerp(a0, a1, (j + 1) / n) - (j < n - 1 ? gap / 2 : 0);
            sep.ring(r, W0[0], W0[1], rr, {
              a0: s0,
              span: s1 - s0,
              w,
              erase: sep.ink === 'pink',
              tin: 0.18,
              tout: 0.18,
            });
          }
        }
      });
    },
  );
  plate(
    'starlings',
    { about: 'a murmuration of starlings folding over a field at sunset', mood: 'warm' },
    (S, R) => {
      const HZ = 820;
      S.yellow.flood();
      S.pink.tint(R, FULL, toneLin(0, -40, 0, HZ, 0.9, 0.3, E.io), { cell: 12 });
      const SX = 770,
        SY = HZ - 30,
        SR = 94;
      S.pink.tint(R, circ(SX, SY, SR * 2.6, 60), toneRad(SX, SY, SR, SR * 2.6, 0.6, 0), {
        erase: true,
        cell: 12,
      });
      S.same(['pink', 'blue'], (sep, r) =>
        sep.fill(r, circ(SX, SY, SR, 64), { erase: true, rough: 0.8 }),
      );
      S.pink.line(
        R,
        [
          [430, SY - 58],
          [700, SY - 66],
          [1010, SY - 52],
        ],
        { w: 11, dry: 0.75, tin: 0.3, tout: 0.4 },
      );
      S.pink.line(
        R,
        [
          [600, SY - 12],
          [820, SY - 20],
          [1140, SY - 8],
        ],
        { w: 7, dry: 0.7, tin: 0.2, tout: 0.3 },
      );
      const field = [
        [-60, HZ],
        [1140, HZ],
        [1140, 1140],
        [-60, 1140],
      ];
      S.pink.fill(R, field, { erase: true, rough: 0 });
      S.blue.tint(R, field, toneLin(0, HZ, 0, LH, 0.35, 0.72), { cell: 9 });
      S.pink.tint(R, field, toneLin(0, HZ, 0, LH, 0.28, 0), { cell: 9 });
      for (let i = -22; i <= 26; i++) {
        const xb = SX + i * 62,
          top = [SX + (xb - SX) * 0.03, HZ + 6],
          bot = [SX + (xb - SX) * 1.5, 1150];
        S.blue.line(R, [top, [lerp(top[0], bot[0], 0.5), lerp(top[1], bot[1], 0.5)], bot], {
          w: 9,
          tin: 0.7,
          tout: 0,
          dry: 0.3,
          press: 0.4,
        });
        S.blue.line(R, shift([top, bot], 18, 0), { w: 5, erase: true, tin: 0.8, tout: 0, dry: 0.6 });
      }
      const hedge = [[-60, HZ + 14]];
      for (let x = -60; x <= 1140; x += 10)
        hedge.push([x, HZ - 8 - 20 * noise(x * 0.04, 1, 8) - 9 * noise(x * 0.22, 2, 8)]);
      hedge.push([1140, HZ + 14]);
      const trees = [hedge];
      for (const [tx, th, tw] of [
        [120, 300, 38],
        [176, 230, 28],
      ])
        trees.push(
          b_rag(
            R,
            smooth(
              [
                [tx - 6, HZ],
                [tx - tw * 0.8, HZ - th * 0.2],
                [tx - tw, HZ - th * 0.5],
                [tx - tw * 0.6, HZ - th * 0.82],
                [tx, HZ - th],
                [tx + tw * 0.6, HZ - th * 0.8],
                [tx + tw * 0.95, HZ - th * 0.5],
                [tx + tw * 0.7, HZ - th * 0.18],
                [tx + 6, HZ],
              ],
              true,
              2,
            ),
            7,
            5,
          ),
        );
      const OX = 400;
      trees.push([
        [OX - 16, HZ + 4],
        [OX - 12, HZ - 60],
        [OX - 6, HZ - 96],
        [OX + 10, HZ - 96],
        [OX + 14, HZ - 60],
        [OX + 20, HZ + 4],
      ]);
      const limbs = [
        [
          [OX, HZ - 90],
          [OX - 50, HZ - 120],
          [OX - 110, HZ - 150],
        ],
        [
          [OX, HZ - 90],
          [OX - 20, HZ - 150],
          [OX - 60, HZ - 200],
        ],
        [
          [OX + 2, HZ - 92],
          [OX + 40, HZ - 160],
          [OX + 50, HZ - 212],
        ],
        [
          [OX + 4, HZ - 88],
          [OX + 70, HZ - 120],
          [OX + 130, HZ - 140],
        ],
      ];
      for (const [cx, cy, rx, ry] of [
        [OX - 118, HZ - 168, 58, 40],
        [OX - 62, HZ - 214, 72, 50],
        [OX + 22, HZ - 232, 80, 52],
        [OX + 104, HZ - 190, 66, 44],
        [OX + 150, HZ - 150, 40, 30],
        [OX - 4, HZ - 176, 44, 26],
      ])
        trees.push(blob(R, cx, cy, rx, ry, 0.28, 30));
      trees.push(
        b_rag(
          R,
          [
            [930, HZ],
            [918, HZ - 40],
            [950, HZ - 80],
            [1010, HZ - 108],
            [1070, HZ - 90],
            [1110, HZ - 50],
            [1120, HZ],
          ],
          6,
          9,
        ),
      );
      S.same(['blue', 'pink', 'yellow'], (sep, r) => {
        for (const T of trees) sep.fill(r, T, { rough: 1.6 });
        for (const L of limbs) sep.line(r, L, { w: 12, tin: 0.05, tout: 0.5, press: 0.3 });
        for (let k = 0; k < 9; k++) {
          const a = -Math.PI / 2 + R.s() * 1.2,
            x = 1015 + R.s() * 90,
            y = HZ - 70 + R.s() * 26;
          sep.line(
            r,
            [
              [x, y],
              [x + Math.cos(a) * 40, y + Math.sin(a) * 40],
            ],
            { w: 4, tout: 0.8 },
          );
        }
      });
      const spine = smooth(
        [
          [10, 290],
          [170, 150],
          [370, 180],
          [540, 350],
          [720, 430],
          [880, 300],
          [990, 150],
          [1090, 80],
        ],
        false,
        3,
      );
      const WM = 150,
        rs = resample(spine, 4),
        NS = rs.length,
        SP = [];
      for (let i = 0; i < NS; i++) {
        const A = rs[Math.max(0, i - 1)],
          B = rs[Math.min(NS - 1, i + 1)],
          a = Math.atan2(B[1] - A[1], B[0] - A[0]);
        SP.push([rs[i][0], rs[i][1], -Math.sin(a), Math.cos(a)]);
      }
      const pinch = (t) => 0.1 + 0.9 * Math.sin(Math.PI * (t * 3 + 0.12)) ** 2;
      const wAt = (t) => WM * pinch(t) * Math.sin(Math.PI * clamp(t)) ** 0.5;
      const thin = [],
        thick = [];
      for (let i = 0; i < 4e4; i++) {
        const t = R.f(),
          [px, py, nx, ny] = SP[Math.round(t * (NS - 1))],
          w = wAt(t),
          pf = pinch(t),
          s = R.s() * 1.15,
          as = Math.abs(s);
        const x = px + nx * s * w + R.s() * 4,
          y = py + ny * s * w + R.s() * 4;
        const edge = 0.88 + 0.16 * (noise(t * 22, s > 0 ? 1 : 2, 23) - 0.5) * 2;
        const d =
          as > edge
            ? 0.05
            : 0.2 +
              0.55 * inv(0.55, edge, as) +
              1.6 * inv(0.36, 0.1, pf) -
              0.12 * clamp((fbm(x * 0.01, y * 0.01, 29, 3) - 0.5) * 6) * inv(0.3, 0.7, pf);
        if (R.f() > d * (w / WM + 0.02)) continue;
        const sz = lerp(3.6, 6, pf) * R.r(0.75, 1.25),
          rot = R.s() * 0.7,
          c = Math.cos(rot),
          sn = Math.sin(rot),
          up = R.p(0.5) ? 1 : -1;
        const P = [
          [-1, -0.35 * up],
          [0, 0.12 * up],
          [1, -0.35 * up],
          [0.9, 0.08 * up],
          [0, 0.55 * up],
          [-0.9, 0.08 * up],
        ].map(([u, v]) => [x + (u * c - v * sn) * sz, y + (u * sn + v * c) * sz]);
        (d > 0.62 ? thick : thin).push(P);
      }
      S.blue.fillMany(R, thin.concat(thick));
      S.pink.fillMany(R, thick);
      const bird = [
        [0.44, 0],
        [0.3, -0.07],
        [0.14, -0.09],
        [-0.02, -0.95],
        [-0.16, -1],
        [-0.1, -0.5],
        [-0.2, -0.11],
        [-0.44, -0.13],
        [-0.56, -0.19],
        [-0.52, 0],
        [-0.56, 0.19],
        [-0.44, 0.13],
        [-0.2, 0.11],
        [-0.1, 0.5],
        [-0.16, 1],
        [-0.02, 0.95],
        [0.14, 0.09],
        [0.3, 0.07],
      ];
      const near = [];
      for (const [x, y, s, hd] of [
        [1016, 410, 24, -0.7],
        [1062, 482, 32, -0.35],
        [982, 462, 17, -0.95],
        [1036, 574, 36, -0.25],
        [948, 528, 21, -0.6],
        [1068, 356, 19, -0.8],
        [912, 600, 26, -0.45],
      ]) {
        const c = Math.cos(hd),
          sn = Math.sin(hd),
          fl = R.r(0.55, 1);
        near.push(
          bird.map(([u, v]) => {
            const uu = u * s * 1.2,
              vv = v * s * fl;
            return [x + uu * c - vv * sn, y + uu * sn + vv * c];
          }),
        );
      }
      S.same(['blue', 'pink'], (sep, r) => sep.fillMany(r, near));
    },
  );
  plate(
    'hummingbird',
    { about: 'a hummingbird drinking at pink trumpet flowers, wings a blur of arcs', mood: 'bright' },
    (S, R) => {
      S.yellow.flood();
      const gd = (x, y) =>
        Math.hypot((x - 560) / 440, (y - 520) / 400) + 0.22 * (fbm(x * 6e-3, y * 6e-3, 5, 3) - 0.5);
      S.blue.tint(R, FULL, (x, y) => 0.16 + 0.52 * inv(0.5, 1.4, gd(x, y)), { cell: 9 });
      S.pink.tint(R, FULL, (x, y) => 0.26 * inv(1, 1.55, gd(x, y)), { cell: 9 });
      S.yellow.tint(R, FULL, (x, y) => 0.75 * inv(0.55, 0, gd(x, y)), { erase: true, cell: 9 });
      S.blue.crayon(R, FULL, {
        v: (x, y) => 0.4 * inv(0.8, 1.4, gd(x, y)),
        angle: -0.9,
        w: 2.6,
        sp: 5,
      });
      const leaf = (x, y, a, L, W, bend, shade) => {
        const sp = [],
          curl = R.s() * 0.5;
        for (let i = 0; i <= 10; i++) {
          const t = i / 10,
            aa = a + bend * t + curl * t ** 4;
          sp.push([x + Math.cos(aa) * L * t, y + Math.sin(aa) * L * t]);
        }
        const asym = R.r(0.8, 1.2);
        const P = smooth(
          ribbon(
            sp,
            (t) => W * Math.sin(Math.PI * clamp(t)) ** 0.75 * (1 - 0.3 * t) * (t < 0.5 ? asym : 1),
            5,
          ),
          true,
          1,
        );
        S.same(['blue', 'pink'], (sep, r) => sep.fill(r, P, { erase: true, rough: 1.2 }));
        S.yellow.fill(R, P, { rough: 1.2 });
        S.blue.tint(
          R,
          P,
          toneLin(x, y, sp[10][0], sp[10][1], lerp(0.22, 1, shade), lerp(0.08, 0.85, shade)),
          { cell: 7 },
        );
        if (shade > 0.5) S.pink.tint(R, P, 0.6 * shade, { cell: 7 });
        S.blue.line(R, sp.slice(0, 9), { w: 4, erase: true, tin: 0.05, tout: 0.6 });
        const va = R.r(0.55, 1.1);
        for (let k = 1; k < 8; k++) {
          const p = along(sp, k / 9),
            wv = W * 0.85 * Math.sin((Math.PI * k) / 9) ** 0.75;
          for (const sd of [-1, 1]) {
            const aa = p.a + sd * (va + R.s() * 0.15);
            S.blue.line(
              R,
              [
                [p.x, p.y],
                [
                  p.x + Math.cos(aa) * wv * 0.6 + Math.cos(p.a) * wv * 0.3,
                  p.y + Math.sin(aa) * wv * 0.6 + Math.sin(p.a) * wv * 0.3,
                ],
              ],
              { w: 2.4, erase: true, tout: 0.8 },
            );
          }
        }
        S.blue.line(R, P.concat([P[0]]), { w: 3.2, tin: 0.01, tout: 0.02, press: 0.5 });
      };
      const leaves = [
        [-80, 980, -0.5, 420, 110, 0.3, 0.9],
        [80, 1160, -1.3, 360, 90, 0.35, 0.8],
        [300, 1170, -1.8, 240, 62, 0.2, 0.5],
        [1160, 1040, 3.7, 400, 100, -0.3, 0.9],
        [-60, 300, 0.15, 330, 84, 0.35, 0.85],
        [90, -40, 1, 260, 64, -0.35, 0.7],
        [1150, 470, 2.9, 300, 76, 0.35, 0.7],
        [920, 1160, -2.2, 290, 74, -0.2, 0.6],
        [-70, 620, -0.2, 260, 64, -0.3, 0.6],
        [620, 1170, -1.35, 220, 56, 0.3, 0.45],
        [1160, 700, 3.3, 230, 60, -0.2, 0.5],
        [360, -60, 1.7, 200, 50, 0.4, 0.6],
        [150, 860, -0.9, 170, 42, 0.4, 0.2],
        [960, 900, -2.6, 180, 44, -0.4, 0.25],
        [40, 430, 0.4, 160, 40, 0.3, 0.25],
        [220, 20, 0.6, 150, 38, 0.3, 0.3],
      ];
      for (const Lf of leaves) leaf(...Lf);
      S.same(['blue', 'pink'], (sep, r) => {
        sep.line(
          r,
          smooth(
            [
              [1150, -40],
              [1040, 60],
              [980, 130],
              [1080, 250],
              [1150, 330],
            ],
            false,
            2,
          ),
          { w: 11, press: 0.6 },
        );
        sep.line(
          r,
          smooth(
            [
              [-40, 760],
              [60, 800],
              [120, 880],
              [80, 960],
            ],
            false,
            2,
          ),
          { w: 9, press: 0.6 },
        );
      });
      const trumpet = (bx, by, a, L, bend, scale = 1) => {
        const sp = [];
        for (let i = 0; i <= 8; i++) {
          const t = i / 8,
            aa = a + bend * t;
          sp.push([bx + Math.cos(aa) * L * t, by + Math.sin(aa) * L * t]);
        }
        const tube = ribbon(smooth(sp, false, 1), (t) => (8 + 10 * t + 42 * t ** 5) * scale, 4);
        const e = along(sp, 1),
          ea = e.a,
          ce = Math.cos(ea),
          se = Math.sin(ea),
          ph = R.r(0, TAU);
        const mx = e.x + ce * 10 * scale,
          my = e.y + se * 10 * scale;
        const mouthAt = (rx, ry, lob) => {
          const P = [];
          for (let j = 0; j < 60; j++) {
            const th = (j / 60) * TAU,
              m = 1 + lob * Math.cos(5 * th + ph);
            const u = Math.cos(th) * rx * m,
              v = Math.sin(th) * ry * m;
            P.push([mx + u * ce - v * se, my + u * se + v * ce]);
          }
          return P;
        };
        const mouth = mouthAt(26 * scale, 70 * scale, 0.12),
          throat = mouthAt(10 * scale, 30 * scale, 0.05);
        for (const P of [tube, mouth]) {
          S.blue.fill(R, P, { erase: true });
          S.yellow.fill(R, P, { erase: true });
          S.pink.fill(R, P);
        }
        S.yellow.tint(R, tube, toneRad(bx, by, 0, L * 0.7, 0.9, 0), { cell: 6 });
        S.pink.tint(R, mouth, 0.3, { erase: true, cell: 6 });
        S.yellow.fill(R, throat);
        S.blue.tint(R, throat, 0.3, { cell: 5 });
        for (let k = 0; k < 5; k++) {
          const th = ((k + 0.5) / 5) * TAU - ph / 5;
          S.blue.line(
            R,
            [
              [mx, my],
              [
                mx + Math.cos(th) * 18 * scale * ce - Math.sin(th) * 64 * scale * se,
                my + Math.cos(th) * 18 * scale * se + Math.sin(th) * 64 * scale * ce,
              ],
            ],
            { w: 2.2, tin: 0.5, tout: 0.3 },
          );
        }
        S.pink.line(
          R,
          [
            [sp[1][0], sp[1][1]],
            [e.x, e.y],
          ],
          { w: 3, erase: true, tin: 0.3, tout: 0.4 },
        );
        S.blue.line(R, mouth.concat([mouth[0]]), { w: 3.2, tin: 0.01, tout: 0.02, press: 0.5 });
        S.blue.line(R, tube.slice(2, Math.floor(tube.length / 2) - 2), { w: 2.4, tin: 0.2, tout: 0.1 });
        const calyx = blob(R, bx, by, 18 * scale, 14 * scale, 0.2, 20, a);
        S.pink.fill(R, calyx, { erase: true });
        S.yellow.fill(R, calyx);
        S.blue.fill(R, calyx);
        for (let k = 0; k < 3; k++) {
          const aa = ea + R.s() * 0.25;
          S.yellow.line(
            R,
            [
              [e.x, e.y],
              [e.x + Math.cos(aa) * 50 * scale, e.y + Math.sin(aa) * 50 * scale],
            ],
            { w: 3, tout: 0.2 },
          );
          S.blue.dot(R, e.x + Math.cos(aa) * 52 * scale, e.y + Math.sin(aa) * 52 * scale, 3.4);
        }
      };
      const BX = 545,
        BY = 560,
        hd = -0.62,
        sc = 1.25,
        fx = Math.cos(hd),
        fy = Math.sin(hd);
      const T = (P) => P.map(([u, v]) => [BX + (u * fx - v * fy) * sc, BY + (u * fy + v * fx) * sc]);
      const tipL = T([[368, -44]])[0];
      trumpet(tipL[0] + fx * 240, tipL[1] + fy * 240, hd + Math.PI, 230, 0, 1.05);
      trumpet(1110, 560, 3, 200, -0.25, 0.8);
      trumpet(760, -40, 1.95, 190, 0.2, 0.8);
      trumpet(1010, 1130, -2.25, 230, 0.2, 1);
      trumpet(-40, 900, -0.4, 210, 0.2, 0.85);
      const SH = [40, -54];
      const wingAt = (ang, L, W0) => {
        const tip = [SH[0] + Math.cos(ang) * L, SH[1] + Math.sin(ang) * L],
          mid = [
            SH[0] + Math.cos(ang) * L * 0.5 - Math.sin(ang) * 22,
            SH[1] + Math.sin(ang) * L * 0.5 + Math.cos(ang) * 22,
          ];
        const sp = T(smooth([SH, mid, tip], false, 3));
        return {
          sp,
          P: ribbon(
            sp,
            (t) =>
              (6 + W0 * Math.sin(Math.PI * Math.min(1, 0.15 + t * 1.3)) ** 0.6 * (1 - 0.5 * t)) * sc,
            4,
          ),
        };
      };
      for (const [ang, v] of [
        [-1.25, 0.1],
        [-2.6, 0.15],
        [-3, 0.08],
      ]) {
        const { P } = wingAt(ang, 290, 30);
        S.yellow.tint(R, P, 0.4, { erase: true, cell: 6 });
        S.blue.tint(R, P, v, { cell: 6 });
        S.pink.tint(R, P, v * 0.6, { cell: 6 });
      }
      S.blue.line(R, T(arc(SH[0], SH[1], 300, 300, -3.1, -1.05, 40)), { w: 3.5, tin: 0.3, tout: 0.3 });
      S.blue.line(R, T(arc(SH[0], SH[1], 270, 270, -2.9, -1.3, 30)), { w: 2.4, tin: 0.3, tout: 0.3 });
      const tail = [];
      for (let k = 0; k < 5; k++) {
        const a = Math.PI + 0.18 + (k - 2) * 0.17,
          L = 92 - Math.abs(k - 2) * 8,
          b = [-100, 10];
        const sp = [b, [b[0] + Math.cos(a) * L, b[1] + Math.sin(a) * L]];
        tail.push({
          P: T(ribbon(sp, (t) => 11 + 4 * t, 3)),
          tip: T([[b[0] + Math.cos(a) * (L - 9), b[1] + Math.sin(a) * (L - 9)]])[0],
          ta: a + hd,
        });
      }
      for (const { P } of tail) {
        S.same(['pink', 'blue', 'yellow'], (sep, r) => sep.fill(r, P, { erase: true, rough: 0.6 }));
        S.yellow.fill(R, P, { rough: 0.6 });
        S.blue.fill(R, P, { rough: 0.6 });
        S.pink.tint(R, P, 0.5, { cell: 5 });
      }
      for (const { P } of tail)
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, P.concat([P[0]]), { w: 2.6, tin: 0.02, tout: 0.02 }),
        );
      for (const { tip, ta } of tail) {
        const px = -Math.sin(ta) * 11,
          py = Math.cos(ta) * 11;
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.line(
            r,
            [
              [tip[0] - px, tip[1] - py],
              [tip[0] + Math.cos(ta) * 4, tip[1] + Math.sin(ta) * 4],
              [tip[0] + px, tip[1] + py],
            ],
            { w: 6, erase: true, tin: 0.3, tout: 0.3 },
          ),
        );
      }
      const body = T(
        smooth(
          [
            [70, -54],
            [20, -62],
            [-40, -54],
            [-92, -34],
            [-120, -4],
            [-110, 22],
            [-68, 46],
            [-6, 58],
            [50, 48],
            [88, 26],
            [100, -4],
            [94, -34],
          ],
          true,
          3,
        ),
      );
      const head = T(circ(122, -34, 58, 40));
      const belly = T(
        smooth(
          [
            [-104, 20],
            [-60, 14],
            [0, 20],
            [60, 16],
            [80, 32],
            [40, 52],
            [-10, 60],
            [-70, 48],
          ],
          true,
          2,
        ),
      );
      const gorget = T(
        smooth(
          [
            [64, 4],
            [118, 14],
            [166, 0],
            [176, 20],
            [150, 42],
            [104, 48],
            [66, 34],
          ],
          true,
          2,
        ),
      );
      const bill = T(
        ribbon(
          [
            [172, -42],
            [368, -46],
          ],
          (t) => lerp(4.2, 1.2, t),
          4,
        ),
      );
      for (const P of [body, head]) {
        S.same(['pink', 'blue', 'yellow'], (sep, r) => sep.fill(r, P, { erase: true, rough: 1 }));
        S.yellow.fill(R, P, { rough: 1 });
      }
      const back = (x, y) => {
        const dx = (x - BX) / sc,
          dy = (y - BY) / sc,
          v = -dx * fy + dy * fx;
        return clamp(0.92 - 0.55 * inv(-60, 30, v));
      };
      S.blue.tint(R, body, back, { cell: 6 });
      S.blue.tint(R, head, back, { cell: 6 });
      S.pink.tint(R, body, 0.12, { cell: 6 });
      for (let k = 0; k < 22; k++) {
        const u = R.r(-100, 90),
          v = R.r(-50, -12);
        S.blue.line(R, T(arc(u, v, 10, 7, 0.3, 2.8, 8)), {
          w: 2.6,
          erase: k % 3 === 0,
          tin: 0.2,
          tout: 0.2,
        });
      }
      S.same(['yellow', 'blue'], (sep, r) => sep.fill(r, belly, { erase: true, rough: 1.2 }));
      S.yellow.tint(R, belly, 0.2, { cell: 6 });
      S.blue.stipple(R, belly, 0.08, { sp: 4, size: 2 });
      S.blue.fill(R, gorget, { erase: true });
      S.pink.fill(R, gorget);
      S.yellow.fill(R, gorget);
      for (let k = 0; k < 4; k++)
        S.pink.line(R, T(arc(118, 10 + k * 9, 44, 9, -2.8, -0.4, 12)), {
          w: 3,
          erase: true,
          tin: 0.3,
          tout: 0.3,
        });
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, bill, { rough: 0.2 }));
      S.blue.line(R, T(arc(122, -34, 46, 46, -2.6, -1, 16)), {
        w: 6,
        erase: true,
        dry: 0.5,
        tin: 0.3,
        tout: 0.3,
      });
      const eye = T([[140, -46]])[0],
        spot = T([[108, -46]])[0];
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dot(r, spot[0], spot[1], 6, { erase: true }));
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dot(r, eye[0], eye[1], 12));
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.dot(r, eye[0] + 3.5, eye[1] - 4, 3.2, { erase: true }),
      );
      S.blue.line(R, body.slice(0, Math.floor(body.length * 0.45)), {
        w: 3.4,
        tin: 0.05,
        tout: 0.1,
        press: 0.5,
      });
      const { sp: wsp, P: wing } = wingAt(-1.92, 300, 28);
      S.same(['yellow', 'pink'], (sep, r) => sep.fill(r, wing, { erase: true, rough: 0.8 }));
      S.blue.tint(R, wing, 0.84, { cell: 6 });
      S.pink.tint(R, wing, 0.4, { cell: 6 });
      for (let k = 0; k < 5; k++) {
        const a = along(wsp, 0.3 + k * 0.06),
          b = along(wsp, 0.8 + k * 0.04),
          o = (k - 2) * 7;
        S.blue.line(
          R,
          [
            [a.x - Math.sin(a.a) * o, a.y + Math.cos(a.a) * o],
            [b.x - Math.sin(b.a) * o * 0.5, b.y + Math.cos(b.a) * o * 0.5],
          ],
          { w: 2.4, erase: true, tin: 0.2, tout: 0.4 },
        );
      }
      S.blue.line(R, wing.concat([wing[0]]), { w: 3.2, tin: 0.01, tout: 0.02 });
    },
  );
  plate(
    'cat',
    { about: 'a cat on a windowsill, one ear turned, listening to rain on the glass', mood: 'warm' },
    (S, R) => {
      S.yellow.flood();
      S.pink.tint(R, FULL, toneRad(80, 980, 100, 1300, 0.38, 0.78), { cell: 10 });
      S.pink.crayon(R, FULL, { v: 0.18, angle: -1.2, w: 2.4, sp: 7 });
      const WX0 = 200,
        WY0 = 50,
        WX1 = 880,
        WY1 = 850;
      const glass = b_rag(R, rect(WX0, WY0, WX1 - WX0, WY1 - WY0), 20, 3);
      S.same(['yellow', 'pink'], (sep, r) => sep.fill(r, glass, { erase: true, rough: 1.8 }));
      S.blue.fill(R, glass, { rough: 1.8 });
      S.pink.tint(R, glass, toneLin(0, WY0, 0, WY1, 0.72, 0.2), { cell: 9 });
      const town = [[WX0 - 10, WY1 + 10]],
        lit = [];
      let tx = WX0 - 10;
      const kinds = [
        'gable',
        'flat',
        'tower',
        'gable',
        'steeple',
        'flat',
        'gable',
        'chimney',
        'flat',
        'gable',
      ];
      for (let i = 0; tx < WX1 + 10; i++) {
        const kind = kinds[i % kinds.length],
          w = R.r(56, 110),
          h = R.r(560, 700);
        town.push([tx, h]);
        if (kind === 'gable') town.push([tx + w * 0.5, h - R.r(40, 70)]);
        else if (kind === 'chimney')
          town.push(
            [tx + w * 0.6, h],
            [tx + w * 0.6, h - 44],
            [tx + w * 0.75, h - 44],
            [tx + w * 0.75, h],
          );
        else if (kind === 'steeple')
          town.push(
            [tx + w * 0.3, h],
            [tx + w * 0.3, h - 90],
            [tx + w * 0.5, h - 200],
            [tx + w * 0.7, h - 90],
            [tx + w * 0.7, h],
          );
        else if (kind === 'tower') {
          const c = tx + w * 0.5;
          town.push(
            [c - 22, h],
            [c - 24, h - 60],
            [c - 32, h - 62],
            [c - 30, h - 120],
            [c, h - 146],
            [c + 30, h - 120],
            [c + 32, h - 62],
            [c + 24, h - 60],
            [c + 22, h],
          );
        }
        town.push([tx + w, h + R.s() * 6]);
        for (let yy = h + 36; yy < WY1 - 20; yy += R.r(34, 52))
          for (let xx = tx + 12; xx < tx + w - 20; xx += R.r(22, 34))
            if (R.p(0.32)) lit.push(b_rag(R, rect(xx, yy, R.r(9, 15), R.r(12, 18)), 4, 1.2));
        tx += w;
      }
      town.push([WX1 + 10, WY1 + 10]);
      S.blue.tint(R, glass, (x, y) => 0.5 * inv(420, 620, y) * inv(760, 620, y), {
        erase: true,
        cell: 9,
      });
      S.pink.fill(
        R,
        town.map(([x, y]) => [clamp(x, WX0 - 10, WX1 + 10), y]),
        { rough: 1.5 },
      );
      S.blue.tint(R, glass, (x, y) => 0.5 * inv(760, 560, y), { cell: 9 });
      S.same(['blue', 'pink'], (sep, r) => sep.fillMany(r, lit, { erase: true }));
      S.yellow.fillMany(R, lit);
      for (const [x, y, rr] of [
        [300, 520, 60],
        [760, 470, 80],
        [640, 640, 40],
        [850, 660, 50],
      ]) {
        const c = circ(x, y, rr, 40);
        S.blue.tint(R, c, toneRad(x, y, 0, rr, 0.95, 0, E.io), { erase: true, cell: 7 });
        S.yellow.tint(R, c, toneRad(x, y, 0, rr, 0.9, 0, E.io), { cell: 7 });
      }
      for (let i = 0; i < 70; i++) {
        const x = R.r(WX0, WX1),
          y = R.r(WY0, WY1 - 80),
          L = R.r(30, 220),
          pts = [];
        for (let k = 0; k <= 8; k++)
          pts.push([x + 6 * (noise(x * 0.1, k * 0.5, 3) - 0.5) * 2, y + (L * k) / 8]);
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, pts, { w: R.r(1.4, 3.2), erase: true, tin: 0.5, tout: 0.05, jit: 0.6 }),
        );
      }
      for (let i = 0; i < 120; i++) {
        const x = R.r(WX0 + 6, WX1 - 6),
          y = R.r(WY0 + 6, WY1 - 6),
          rr = R.r(3, 11);
        S.pink.dot(R, x, y, rr, { erase: true, sq: 1.2 });
        S.pink.ring(R, x, y + rr * 0.1, rr * 0.9, { w: Math.max(1.6, rr * 0.28), span: 2.4, a0: 0.1 });
        S.same(['blue', 'pink'], (sep, r) =>
          sep.dot(r, x - rr * 0.32, y - rr * 0.38, Math.max(1.2, rr * 0.3), { erase: true }),
        );
      }
      const RAIL = 330;
      const wood = [
        rect(WX0 - 46, WY0 - 60, WX1 - WX0 + 92, 62),
        rect(WX0 - 46, WY0 - 60, 48, WY1 - WY0 + 70),
        rect(WX1 - 2, WY0 - 60, 48, WY1 - WY0 + 70),
        rect(WX0, RAIL, WX1 - WX0, 30),
      ].map((P) => b_rag(R, P, 18, 2.5));
      S.same(['blue'], (sep, r) => sep.fillMany(r, wood, { erase: true }));
      S.pink.fillMany(R, wood);
      for (const P of wood) S.blue.tint(R, P, 0.5, { cell: 7 });
      S.blue.crayon(R, rect(WX0 - 50, WY0 - 64, WX1 - WX0 + 100, WY1 - WY0 + 80), {
        v: (x, y) =>
          x < WX0 + 2 || x > WX1 - 2 || y < WY0 + 2 || (y > RAIL && y < RAIL + 30) ? 0.35 : 0,
        angle: 1.5,
        w: 2,
        sp: 5,
      });
      const wl = (pts, o) =>
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, pts, { tin: 0.02, tout: 0.04, wob: 2, press: 0.5, ...o }),
        );
      wl(
        [
          [WX0 + 2, WY1],
          [WX0 + 2, WY0 + 2],
          [WX1, WY0 + 2],
        ],
        { w: 8 },
      );
      wl(
        [
          [WX0 + 4, RAIL + 32],
          [WX1, RAIL + 32],
        ],
        { w: 6 },
      );
      wl(
        [
          [WX0 - 46, WY0 - 58],
          [WX0 - 46, WY1 + 8],
        ],
        { w: 5 },
      );
      wl(
        [
          [WX1 + 46, WY0 - 58],
          [WX1 + 46, WY1 + 8],
        ],
        { w: 5 },
      );
      S.blue.line(
        R,
        [
          [WX0 - 38, WY0 - 50],
          [WX0 - 38, WY1],
        ],
        { w: 5, erase: true, dry: 0.6, wob: 2 },
      );
      S.blue.line(
        R,
        [
          [WX1 + 8, WY0 - 50],
          [WX1 + 8, WY1],
        ],
        { w: 5, erase: true, dry: 0.6, wob: 2 },
      );
      S.blue.line(
        R,
        [
          [WX0 + 4, RAIL + 5],
          [WX1 - 4, RAIL + 5],
        ],
        { w: 5, erase: true, dry: 0.6, wob: 2 },
      );
      const SY = WY1 + 4;
      const top = b_rag(
          R,
          [
            [120, SY - 8],
            [960, SY - 8],
            [996, SY + 44],
            [84, SY + 44],
          ],
          16,
          2,
        ),
        face = b_rag(R, rect(84, SY + 44, 912, 76), 16, 2);
      S.blue.fill(R, top, { erase: true });
      S.pink.tint(R, top, 0.7, { cell: 8 });
      S.blue.tint(R, top, 0.2, { cell: 8 });
      S.pink.fill(R, face);
      S.blue.tint(R, face, 0.62, { cell: 8 });
      wl(
        [
          [84, SY + 44],
          [996, SY + 44],
        ],
        { w: 7 },
      );
      S.blue.line(
        R,
        [
          [88, SY + 49],
          [992, SY + 49],
        ],
        { w: 4, erase: true, dry: 0.5, wob: 2 },
      );
      wl(
        [
          [84, SY + 120],
          [996, SY + 120],
        ],
        { w: 9 },
      );
      const rad = rect(170, SY + 150, 740, 140);
      S.blue.tint(R, rad, 0.55, { cell: 7 });
      for (let x = 184; x < 900; x += 36) {
        wl(
          [
            [x, SY + 152],
            [x, 1140],
          ],
          { w: 6 },
        );
        S.blue.line(
          R,
          [
            [x + 12, SY + 156],
            [x + 12, 1140],
          ],
          { w: 4, erase: true, dry: 0.5 },
        );
      }
      const blanket = b_rag(
        R,
        smooth(
          [
            [250, SY - 4],
            [520, SY - 16],
            [640, SY - 4],
            [660, SY + 60],
            [640, SY + 170],
            [600, SY + 210],
            [520, SY + 190],
            [420, SY + 214],
            [330, SY + 196],
            [270, SY + 120],
            [240, SY + 40],
          ],
          true,
          2,
        ),
        10,
        4,
      );
      S.same(['blue'], (sep, r) => sep.fill(r, blanket, { erase: true, rough: 2 }));
      S.yellow.fill(R, blanket, { erase: true, rough: 2 });
      S.pink.crayon(R, blanket, { v: 0.7, angle: -0.2, w: 3, sp: 4.5 });
      for (let row = 0; row < 9; row++) {
        const y = SY + 10 + row * 24;
        for (let x = 250; x < 670; x += 22) {
          if (!inside(blanket, x, y) || !inside(blanket, x + 20, y + 14)) continue;
          S.blue.line(
            R,
            [
              [x, y],
              [x + 10, y + 14],
              [x + 20, y],
            ],
            { w: 3.2, tin: 0.2, tout: 0.2, wob: 0.6 },
          );
        }
      }
      S.blue.line(R, blanket.concat([blanket[0]]), { w: 3.5, tin: 0.02, tout: 0.02, wob: 1.5 });
      const TIE = 600;
      for (const sd of [-1, 1]) {
        const xin = (y) =>
          CX +
          sd *
            (y < TIE
              ? lerp(360, 452, E.io(inv(-60, TIE, y)))
              : lerp(452, 356, E.out(inv(TIE, 1140, y))));
        const edge = [];
        for (let y = -60; y <= 1140; y += 20)
          edge.push([xin(y) + sd * 8 * (noise(y * 0.01, sd + 5, 4) - 0.5) * 2, y]);
        const P = edge.concat([
          [CX + sd * 700, 1140],
          [CX + sd * 700, -60],
        ]);
        S.blue.fill(R, P, { erase: true, rough: 2 });
        S.pink.fill(R, P, { rough: 2 });
        S.blue.tint(R, P, 0.18, { cell: 8 });
        const outer = CX + sd * 600;
        const folds = [0.18, 0.44, 0.7, 0.9];
        S.blue.crayon(R, P, {
          v: (x, y) => {
            const e = xin(y),
              f = clamp((x - e) / (outer - e));
            return 0.12 + 0.55 * Math.max(0, Math.sin(f * 3.4 * Math.PI + 0.6)) ** 2;
          },
          angle: 1.52,
          w: 2.8,
          sp: 5,
        });
        for (const [k, f0] of folds.entries()) {
          const fold = edge.map(([x, y]) => {
            const e = xin(y);
            return [
              lerp(
                e,
                outer,
                f0 * (y < TIE ? lerp(1, 0.35, inv(200, TIE, y)) : lerp(0.35, 1.1, inv(TIE, 1040, y))),
              ),
              y,
            ];
          });
          S.blue.line(R, fold, {
            w: R.r(5, 13) * (k === 1 ? 1.3 : 1),
            press: 0.8,
            dry: 0.45,
            tin: 0.03,
            tout: 0.03,
          });
          S.pink.line(R, shift(fold, -sd * R.r(10, 20), 0), {
            w: R.r(3, 6),
            erase: true,
            dry: 0.6,
            tin: 0.1,
            tout: 0.1,
          });
        }
        S.blue.line(R, edge, { w: 6, press: 0.6, tin: 0.01, tout: 0.01 });
        const tie = b_rag(
          R,
          [
            [xin(TIE) - sd * 6, TIE - 24],
            [CX + sd * 610, TIE - 36],
            [CX + sd * 610, TIE + 10],
            [xin(TIE) - sd * 6, TIE + 20],
          ],
          8,
          2,
        );
        S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, tie, { erase: true, rough: 1.5 }));
        S.yellow.fill(R, tie);
        S.pink.tint(R, tie, 0.35, { cell: 5 });
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, tie.concat([tie[0]]), { w: 3.5, tin: 0.02, tout: 0.02 }),
        );
        S.same(['blue', 'pink'], (sep, r) => {
          for (let k = 0; k < 5; k++)
            sep.line(
              r,
              [
                [xin(TIE) + sd * 10 + k * 5 * sd, TIE + 18],
                [xin(TIE) + sd * (4 + k * 7), TIE + 76 + k * 3],
              ],
              { w: 3, tout: 0.7 },
            );
        });
      }
      const cat = smooth(
        shift(
          [
            [392, 872],
            [378, 804],
            [390, 726],
            [420, 680],
            [432, 632],
            [448, 588],
            [474, 552],
            [494, 526],
            [480, 490],
            [474, 444],
            [484, 404],
            [476, 372],
            [470, 300],
            [498, 316],
            [530, 342],
            [572, 334],
            [612, 346],
            [694, 320],
            [664, 388],
            [680, 422],
            [676, 466],
            [654, 508],
            [638, 530],
            [664, 558],
            [690, 602],
            [702, 652],
            [722, 704],
            [750, 772],
            [754, 832],
            [738, 872],
          ],
          0,
          -8,
        ),
        true,
        2,
      );
      const tail = ribbon(
        smooth(
          [
            [720, 852],
            [810, 858],
            [890, 850],
            [944, 874],
            [952, 940],
            [938, 1010],
          ],
          false,
          2,
        ),
        (t) => lerp(22, 13, t),
        4,
      );
      S.same(['blue', 'pink'], (sep, r) => {
        sep.fill(r, cat, { rough: 1.6 });
        sep.fill(r, tail, { rough: 1.2 });
      });
      S.yellow.fill(R, cat);
      S.yellow.fill(R, tail);
      const rimL = cat.slice(4, 46);
      S.blue.line(R, shift(rimL, 6, 0), { w: 12, erase: true, dry: 0.5, tin: 0.1, tout: 0.2 });
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(r, shift(rimL.slice(Math.floor(rimL.length * 0.25)), 4, 0), {
          w: 4,
          erase: true,
          tin: 0.2,
          tout: 0.3,
        }),
      );
      S.blue.line(
        R,
        smooth(
          [
            [430, 858],
            [412, 800],
            [424, 740],
            [470, 704],
            [520, 700],
          ],
          false,
          2,
        ),
        { w: 8, erase: true, dry: 0.55, tin: 0.2, tout: 0.5 },
      );
      S.blue.line(
        R,
        smooth(
          [
            [462, 600],
            [498, 572],
            [540, 566],
          ],
          false,
          2,
        ),
        { w: 6, erase: true, dry: 0.6, tin: 0.3, tout: 0.6 },
      );
      S.blue.line(
        R,
        smooth(
          [
            [600, 578],
            [640, 570],
            [672, 600],
          ],
          false,
          2,
        ),
        { w: 5, erase: true, dry: 0.6, tin: 0.3, tout: 0.6 },
      );
      S.blue.line(
        R,
        smooth(
          [
            [536, 336],
            [612, 338],
            [690, 316],
          ],
          false,
          1,
        ),
        { w: 5, erase: true, dry: 0.4, tin: 0.2, tout: 0.3 },
      );
      for (let i = 0; i < 24; i++) {
        const p = along(rimL, R.r(0.1, 1)),
          L = R.r(12, 28);
        S.blue.line(
          R,
          [
            [p.x + 10, p.y],
            [p.x + 10 + L * 0.7, p.y + L * 0.6],
          ],
          { w: 2.4, erase: true, tout: 0.8 },
        );
      }
      S.blue.line(R, shift(tail.slice(0, Math.floor(tail.length / 2)), 0, -3), {
        w: 5,
        erase: true,
        dry: 0.6,
        tin: 0.2,
        tout: 0.4,
      });
      for (const sd of [-1, 1])
        for (let k = 0; k < 3; k++) {
          const x0 = 580 + sd * 92,
            y0 = 462 + k * 10;
          S.same(['blue', 'pink'], (sep, r) =>
            sep.line(
              r,
              [
                [x0, y0],
                [x0 + sd * 60, y0 - 8 + k * 8],
                [x0 + sd * 120, y0 - 4 + k * 16],
              ],
              { w: 2.6, erase: true, tin: 0.05, tout: 0.8 },
            ),
          );
        }
    },
  );
  plate(
    'bee',
    { about: 'a bee landing on a sunflower, its florets a spiral of seeds', mood: 'bright' },
    (S, R) => {
      const FX = 430,
        FY = 660,
        DR = 300;
      S.blue.tint(R, FULL, toneLin(0, 0, 0, LH, 0.78, 0.5), { cell: 10 });
      S.pink.tint(R, FULL, toneLin(0, 0, 0, LH, 0.12, 0), { cell: 10 });
      const petals = [];
      for (const [n, len, off, W, back] of [
        [30, 590, 0.1, 58, true],
        [26, 520, 0, 64, false],
      ]) {
        for (let k = 0; k < n; k++)
          petals.push({
            a: off + (k / n) * TAU + R.s() * 0.08,
            L: len * R.r(0.82, 1.18),
            W: W * R.r(0.85, 1.15),
            back,
            twist: !back && R.p(0.2),
            droop: R.p(0.1),
          });
      }
      const front = petals.filter((p) => !p.back);
      for (let i = front.length - 1; i > 0; i--) {
        const j = R.i(0, i);
        [front[i], front[j]] = [front[j], front[i]];
      }
      for (const p of petals.filter((q) => q.back).concat(front)) {
        const { a, W, back, twist, droop } = p,
          L = droop ? p.L * 0.74 : p.L,
          b0 = DR * 0.88,
          curl = R.s() * 0.2;
        const sp = [];
        for (let i = 0; i <= 8; i++) {
          const t = i / 8,
            aa = a + curl * t * t,
            rr = b0 + (L - b0) * t;
          sp.push([FX + Math.cos(aa) * rr, FY + Math.sin(aa) * rr + (droop ? 110 * t * t : 0)]);
        }
        const wf = (t) =>
          W *
            Math.sin(Math.PI * Math.min(1, t ** 0.8)) ** 0.75 *
            (twist && t > 0.5 ? lerp(1, 0.5, inv(0.5, 0.64, t)) : 1) +
          2;
        const P = ribbon(sp, wf, 5);
        S.blue.fill(R, P, { erase: true });
        S.pink.fill(R, P, { erase: true });
        S.yellow.fill(R, P);
        S.pink.tint(R, P, toneRad(FX, FY, DR * 0.9, DR + (back ? 240 : 150), back ? 0.7 : 0.5, 0), {
          cell: 7,
        });
        if (back) S.blue.hatch(R, P, { angle: a + 1.4, sp: 7, w: 1.8, v: 0.6, thr: 0.2 });
        if (twist) {
          const tipP = ribbon(sp.slice(5), (t) => wf(0.625 + t * 0.375), 5),
            m = along(sp, 0.62),
            w = wf(0.62);
          S.pink.tint(R, tipP, 0.55, { cell: 6 });
          S.blue.hatch(R, tipP, { angle: a + 1.3, sp: 6, w: 1.8, v: 0.8, thr: 0.2 });
          S.blue.line(
            R,
            [
              [m.x - Math.sin(m.a) * w, m.y + Math.cos(m.a) * w],
              [m.x + Math.sin(m.a) * w, m.y - Math.cos(m.a) * w],
            ],
            { w: 3, tin: 0.2, tout: 0.2 },
          );
        }
        S.pink.line(R, sp.slice(1, 7), { w: 2.6, tin: 0.3, tout: 0.5 });
        S.blue.line(R, P.concat([P[0]]), { w: 2.8, tin: 0.01, tout: 0.02, press: 0.5 });
      }
      const disc = blob(R, FX, FY, DR, DR, 0.025, 96);
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, disc, { rough: 2 }));
      const N = 1300,
        GA = Math.PI * (3 - Math.sqrt(5)),
        c = (DR / Math.sqrt(N)) * 0.97;
      const green = [],
        orange = [],
        gold = [];
      for (let i = 0; i < N; i++) {
        if (R.p(0.08)) continue;
        const rr = c * Math.sqrt(i + 0.5),
          a = i * GA,
          q = rr / DR;
        const x = FX + Math.cos(a) * rr + R.s() * c * 0.2,
          y = FY + Math.sin(a) * rr + R.s() * c * 0.2;
        const zone = q + (R.f() - 0.5) * 0.18,
          sz = c * lerp(0.3, 0.6, E.io(inv(0.12, 0.92, q))) * R.r(0.75, 1.25);
        const P = oval(x, y, sz, sz * 0.62, a + 1.1, 10);
        (zone < 0.22 ? green : zone < 0.86 ? orange : gold).push(P);
      }
      S.pink.fillMany(R, green, { erase: true });
      S.blue.fillMany(R, orange, { erase: true });
      S.same(['blue', 'pink'], (sep, r) => sep.fillMany(r, gold, { erase: true }));
      S.same(['blue', 'pink'], (sep, r) => {
        sep.ring(r, FX, FY, DR - 16, { w: 10, erase: true, span: 1.7, a0: 3.55, dry: 0.5 });
        sep.ring(r, FX, FY, DR - 40, { w: 4, erase: true, span: 1.1, a0: 3.8, dry: 0.6 });
      });
      const bx = 730,
        by = 350,
        ha = Math.atan2(FY - by, FX - bx),
        ch = Math.cos(ha),
        shh = Math.sin(ha),
        bs = 1.3;
      const T = (P) => P.map(([u, v]) => [bx + (u * ch - v * shh) * bs, by + (u * shh + v * ch) * bs]);
      S.blue.tint(R, oval(bx - 60, by + 130, 130, 70, ha, 40), 0.5, { cell: 6 });
      const legs = [
        [
          [50, 36],
          [84, 70],
          [110, 98],
        ],
        [
          [22, 40],
          [34, 86],
          [22, 120],
        ],
        [
          [-6, 38],
          [-32, 82],
          [-12, 126],
        ],
      ];
      for (const sd of [-1, 1])
        for (const [k, [A, K, F]] of legs.entries()) {
          const Av = [A[0], sd * A[1]],
            Kv = [K[0], sd * K[1]],
            Fv = [F[0], sd * F[1]],
            Tv = [F[0] + (k === 0 ? 12 : k === 1 ? -4 : 10), sd * (F[1] + 16)];
          S.same(['blue', 'pink', 'yellow'], (sep, r) => {
            sep.line(r, T([Av, Kv]), { w: 13, tin: 0.05, tout: 0.15, press: 0.2 });
            sep.line(r, T([Kv, Fv]), { w: 7, tin: 0.05, tout: 0.1 });
            sep.line(r, T([Fv, Tv]), { w: 3.5, tin: 0.05, tout: 0.6 });
            for (let j = 0; j < 4; j++) {
              const p = T([[lerp(Av[0], Kv[0], 0.2 + j * 0.2), lerp(Av[1], Kv[1], 0.2 + j * 0.2)]])[0],
                hh = T([
                  [lerp(Av[0], Kv[0], 0.2 + j * 0.2) - 10, lerp(Av[1], Kv[1], 0.2 + j * 0.2) + sd * 7],
                ])[0];
              sep.line(r, [p, hh], { w: 2.4, tout: 0.8 });
            }
          });
          if (k === 2) {
            const pb = T([[lerp(Kv[0], Fv[0], 0.45), lerp(Kv[1], Fv[1], 0.45)]])[0];
            S.same(['blue', 'pink'], (sep, r) => sep.dot(r, pb[0], pb[1], 11, { erase: true }));
            S.pink.dot(R, pb[0] + 2, pb[1] + 2, 5);
          }
        }
      const abd = T(oval(-80, 0, 94, 62, 0, 48));
      S.blue.fill(R, abd, { erase: true });
      S.pink.fill(R, abd, { erase: true });
      S.yellow.fill(R, abd);
      S.pink.tint(R, abd, 0.28, { cell: 6 });
      const hAt = (u) => 62 * Math.sqrt(Math.max(0, 1 - ((u + 80) / 94) ** 2));
      const fur = [],
        lightFur = [];
      for (const [u, w] of [
        [-30, 20],
        [-74, 24],
        [-120, 26],
        [-162, 20],
      ]) {
        const u0 = Math.max(-172, u - w / 2),
          u1 = Math.min(12, u + w / 2),
          top = [],
          bot = [];
        for (let i = 0; i <= 10; i++) {
          const uu = lerp(u0, u1, i / 10);
          top.push([uu, -hAt(uu) + 1]);
          bot.push([uu, hAt(uu) - 1]);
        }
        const band = T(
          top.concat(bot.reverse()).map(([uu, vv]) => [uu - 10 * (1 - Math.abs(vv) / 62), vv]),
        );
        S.same(['blue', 'pink'], (sep, r) => sep.fill(r, band, { rough: 1.2 }));
        for (const ue of [u0, u1])
          for (let j = 0; j < 30; j++) {
            const vv = R.s() * hAt(ue) * 0.95,
              uu = ue - 10 * (1 - Math.abs(vv) / 62) + R.s() * 8,
              p = T([[uu, vv]])[0];
            (R.p(0.6) ? fur : lightFur).push([p[0], p[1], R.r(1.4, 3)]);
          }
      }
      S.same(['blue', 'pink'], (sep, r) => sep.dots(r, fur));
      S.same(['blue', 'pink'], (sep, r) => sep.dots(r, lightFur, { erase: true }));
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(
          r,
          T(
            smooth(
              [
                [-150, -40],
                [-80, -56],
                [-20, -46],
              ],
              false,
              2,
            ),
          ),
          { w: 6, erase: true, dry: 0.5, tin: 0.3, tout: 0.3 },
        ),
      );
      const thor = T(blob(R, 28, 0, 58, 54, 0.06, 40)),
        tc = T([[20, -8]])[0];
      S.blue.fill(R, thor, { erase: true });
      S.pink.fill(R, thor, { erase: true });
      S.yellow.fill(R, thor);
      S.pink.tint(R, thor, 0.62, { cell: 5 });
      S.blue.tint(R, thor, (x, y) => 0.1 + 0.32 * inv(10, 56, Math.hypot(x - tc[0], y - tc[1])), {
        cell: 5,
      });
      const tf = [];
      for (let i = 0; i < 180; i++) {
        const a = R.r(0, TAU),
          rr = R.r(46, 66);
        const p = T([[28 + Math.cos(a) * rr, Math.sin(a) * rr]])[0];
        tf.push([p[0], p[1], R.r(1.4, 3)]);
      }
      S.same(['pink', 'yellow'], (sep, r) => sep.dots(r, tf));
      S.pink.dots(
        R,
        tf.map(([x, y, r]) => [x + 3, y + 2, r * 0.8]),
      );
      const headP = T(
        smooth(
          [
            [62, -46],
            [106, -38],
            [136, -14],
            [142, 6],
            [130, 28],
            [104, 40],
            [62, 46],
            [70, 0],
          ],
          true,
          1,
        ),
      );
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, headP, { rough: 0.8 }));
      for (const sd of [-1, 1]) {
        const eyeP = T(oval(98, sd * 30, 28, 14, sd * 0.3, 20));
        S.blue.tint(R, eyeP, 0.6, { erase: true, cell: 4 });
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, T(arc(98, sd * 30, 22, 9, sd > 0 ? 0.4 : -2.7, sd > 0 ? 2.3 : -0.8, 10)), {
            w: 3.5,
            erase: true,
            tin: 0.3,
            tout: 0.3,
          }),
        );
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.line(
            r,
            T([
              [134, sd * 10],
              [168, sd * 36],
              [196, sd * 26],
            ]),
            { w: 5, tout: 0.3 },
          ),
        );
      }
      const onBody = (x, y) => inside(abd, x, y) || inside(thor, x, y) || inside(headP, x, y);
      for (const sd of [-1, 1]) {
        const hw = T(
          smooth(
            [
              [12, sd * 30],
              [-40, sd * 84],
              [-122, sd * 106],
              [-158, sd * 90],
              [-62, sd * 42],
            ],
            true,
            2,
          ),
        );
        const fw = T(
          smooth(
            [
              [36, sd * 22],
              [4, sd * 94],
              [-80, sd * 158],
              [-166, sd * 164],
              [-178, sd * 126],
              [-64, sd * 56],
            ],
            true,
            2,
          ),
        );
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.tint(r, hw, (x, y) => (onBody(x, y) ? 0.4 : 1), { erase: true, cell: 4 }),
        );
        S.blue.line(R, hw.concat([hw[0]]), { w: 2.6, tin: 0.01, tout: 0.02 });
        S.blue.line(
          R,
          T([
            [0, sd * 34],
            [-100, sd * 92],
          ]),
          { w: 2, tin: 0.2, tout: 0.4 },
        );
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.tint(r, fw, (x, y) => (onBody(x, y) ? 0.4 : 1), { erase: true, cell: 4 }),
        );
        S.blue.tint(R, fw, (x, y) => (inside(hw, x, y) ? 0.26 : 0), { cell: 5 });
        S.blue.line(R, fw.concat([fw[0]]), { w: 3, tin: 0.01, tout: 0.02 });
        S.blue.line(
          R,
          T([
            [32, sd * 26],
            [-60, sd * 92],
            [-160, sd * 150],
          ]),
          { w: 2.4, tin: 0.2, tout: 0.4 },
        );
        S.blue.line(
          R,
          T([
            [-10, sd * 54],
            [-104, sd * 128],
          ]),
          { w: 2, tin: 0.2, tout: 0.4 },
        );
        S.blue.line(
          R,
          T(
            smooth(
              [
                [-60, sd * 92],
                [-86, sd * 104],
                [-104, sd * 128],
              ],
              false,
              2,
            ),
          ),
          { w: 1.8, tin: 0.2, tout: 0.3 },
        );
      }
    },
  );
  function b_pines(R, x0, x1, base, hMin, hMax, gap = 0.7) {
    const P = [[x0, 1140]];
    let x = x0;
    while (x < x1) {
      const h = R.r(hMin, hMax),
        w = h * R.r(0.34, 0.44),
        yb = base(x),
        tiers = 6;
      const side = [];
      for (let k = 0; k < tiers; k++) {
        const f = k / tiers,
          hw = w * 0.5 * (1 - f * 0.92);
        side.push([x - hw, yb - h * f * 0.92], [x - hw * 0.45, yb - h * (f + 0.6 / tiers)]);
      }
      P.push(
        ...side,
        [x + R.s() * 2, yb - h],
        ...side
          .slice()
          .reverse()
          .map(([sx, sy]) => [2 * x - sx, sy + R.s() * 3]),
      );
      x += w * gap * R.r(0.7, 1.2);
    }
    P.push([x1, 1140]);
    return P;
  }
  plate(
    'wolf',
    {
      about: 'a wolf howling on a snowy ridge under the northern lights, the howl rising in rings',
      mood: 'night',
    },
    (S, R) => {
      S.blue.flood();
      S.pink.tint(R, FULL, toneLin(0, 0, 0, 900, 0.55, 0.2, E.io), { cell: 10 });
      const hem = resample(
        smooth(
          [
            [-80, 640],
            [120, 480],
            [300, 350],
            [460, 210],
            [600, 90],
            [760, -80],
          ],
          false,
          3,
        ),
        6,
      );
      const HY = new Float32Array(1300);
      for (let xi = 0; xi < 1300; xi++) {
        const x = xi - 100;
        let y = -200;
        for (let i = 1; i < hem.length; i++)
          if (hem[i][0] >= x && hem[i - 1][0] <= x) {
            const u = (x - hem[i - 1][0]) / (hem[i][0] - hem[i - 1][0] || 1);
            y = lerp(hem[i - 1][1], hem[i][1], u);
            break;
          }
        HY[xi] = y + 34 * Math.sin(x * 0.018 + 1.3) + 20 * (noise(x * 0.012, 3, 61) - 0.5) * 2;
      }
      const hy = (x) => HY[clamp(Math.round(x) + 100, 0, 1299)];
      const glow = (x, y) => {
        const h = hy(x),
          d = h - y,
          H = 250 + 140 * noise(x * 6e-3, 1, 62);
        if (d < 0) return 0.35 * Math.exp(d / 26);
        return clamp(1 - d / H) ** 1.3 * (0.5 + 0.5 * noise(x * 0.05, y * 2e-3, 63));
      };
      S.yellow.tint(R, FULL, (x, y) => 0.95 * glow(x, y), { cell: 8 });
      S.pink.tint(R, FULL, (x, y) => 0.9 * glow(x, y), { erase: true, cell: 8 });
      S.blue.tint(
        R,
        FULL,
        (x, y) => {
          const g = glow(x, y);
          return 0.6 * g * g;
        },
        { erase: true, cell: 8 },
      );
      S.blue.tint(
        R,
        FULL,
        (x, y) => {
          const d = hy(x) - y;
          return d > 0 ? 0.3 * Math.exp(-(((d - 290) / 60) ** 2)) : 0;
        },
        { erase: true, cell: 8 },
      );
      for (let i = 0; i < 46; i++) {
        const x = R.r(-40, 760),
          h = hy(x);
        if (h < -20) continue;
        const L = R.r(90, 320);
        S.blue.line(
          R,
          [
            [x, h + 6],
            [x + R.s() * 4, h - L * 0.5],
            [x + R.s() * 8, h - L],
          ],
          { w: R.r(2, 6), erase: true, dry: 0.6, tin: 0.05, tout: 0.9 },
        );
      }
      const stars = [];
      for (let i = 0; i < 150; i++) {
        const x = R.r(0, LW),
          y = R.r(0, 760);
        if (glow(x, y) < 0.03) stars.push([x, y, R.r(1, 2.8)]);
      }
      S.same(['blue', 'pink'], (sep, r) => sep.dots(r, stars, { erase: true }));
      const far = b_pines(
        R,
        -60,
        1160,
        (x) => 800 - 60 * noise(x * 4e-3, 1, 6) + x * 0.02,
        50,
        110,
        0.55,
      );
      S.pink.fill(R, far, { rough: 1 });
      S.blue.tint(R, rect(-60, 640, 1200, 320), toneLin(0, 730, 0, 860, 0, 0.75, E.io), {
        erase: true,
        cell: 8,
      });
      S.pink.tint(R, rect(-60, 640, 1200, 320), toneLin(0, 730, 0, 880, 0, 0.4), {
        erase: true,
        cell: 8,
      });
      const near = b_pines(
        R,
        640,
        1160,
        (x) => 1036 - (x - 640) * 0.06 + 30 * noise(x * 0.01, 2, 6),
        170,
        330,
        0.6,
      );
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, near, { rough: 1.2 }));
      S.yellow.tint(R, near, 0.45, { cell: 8 });
      for (let i = 0; i < 40; i++) {
        const x = R.r(660, 1100),
          y = R.r(740, 1060);
        if (inside(near, x, y) && inside(near, x, y - 14))
          S.same(['blue', 'pink'], (sep, r) =>
            sep.line(
              r,
              [
                [x - 12, y + 4],
                [x, y],
                [x + 12, y + 5],
              ],
              { w: 4, erase: true, tin: 0.3, tout: 0.3 },
            ),
          );
      }
      const ridge = smooth(
        [
          [-60, 846],
          [80, 834],
          [260, 830],
          [420, 832],
          [560, 846],
          [660, 886],
          [760, 960],
          [880, 1024],
          [1e3, 1066],
          [1140, 1096],
          [1140, 1140],
          [-60, 1140],
        ],
        false,
        2,
      );
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, ridge, { erase: true, rough: 2 }));
      S.blue.tint(
        R,
        ridge,
        (x, y) => 0.12 + 0.5 * inv(840, 1110, y) * inv(0, 700, x) + 0.15 * inv(860, 1100, y),
        { cell: 8 },
      );
      S.pink.tint(R, ridge, toneLin(0, 860, 0, 1100, 0.04, 0.3), { cell: 8 });
      S.yellow.tint(R, ridge, toneLin(0, 840, 0, 1e3, 0.22, 0), { cell: 8 });
      S.blue.hatch(R, ridge, {
        angle: -0.3,
        sp: 8,
        w: 2,
        v: (x, y) => inv(880, 1100, y) + 0.25 * noise(x * 0.01, y * 0.01, 7),
        thr: 0.5,
      });
      for (let i = 0; i < 9; i++) {
        const x0 = R.r(-40, 700),
          y0 = R.r(900, 1080),
          L = R.r(120, 300);
        S.blue.line(
          R,
          [
            [x0, y0],
            [x0 + L * 0.5, y0 - 10 + R.s() * 6],
            [x0 + L, y0 + 14],
          ],
          { w: R.r(4, 8), tin: 0.4, tout: 0.5, press: 0.6 },
        );
      }
      for (let i = 0; i < 16; i++) {
        const x = R.r(0, 760),
          y = R.r(900, 1080);
        if (!inside(ridge, x, y - 40)) continue;
        for (let k = 0; k < 5; k++) {
          const a = -Math.PI / 2 + R.s() * 0.6,
            L = R.r(18, 36);
          S.same(['blue', 'pink'], (sep, r) =>
            sep.line(
              r,
              [
                [x + k * 4, y],
                [x + k * 4 + Math.cos(a) * L, y + Math.sin(a) * L],
              ],
              { w: 3, tout: 0.9 },
            ),
          );
        }
      }
      S.blue.line(R, ridge.slice(0, 26), { w: 6, press: 0.6, tin: 0.02, tout: 0.2 });
      const HX = 470,
        HYd = 322,
        ha = -0.75,
        hc = Math.cos(ha),
        hsn = Math.sin(ha);
      const Hm = (P) => P.map(([u, v]) => [HX + u * hc - v * hsn, HYd + u * hsn + v * hc]);
      const headL = [
        [-72, -8],
        [-44, -44],
        [-8, -54],
        [30, -42],
        [80, -30],
        [138, -22],
        [160, -18],
        [172, -6],
        [166, 4],
        [150, 10],
        [110, 14],
        [144, 28],
        [138, 38],
        [82, 48],
        [20, 60],
        [-30, 64],
        [-72, 42],
      ];
      const head = Hm(smooth(headL, true, 1));
      const ears = [
        Hm([
          [-16, -50],
          [-100, -70],
          [-58, -30],
        ]),
        Hm([
          [4, -52],
          [-76, -92],
          [-40, -46],
        ]),
      ];
      const body = smooth(
        [
          [130, 830],
          [114, 792],
          [118, 740],
          [140, 690],
          [182, 640],
          [238, 586],
          [298, 532],
          [348, 482],
          [382, 432],
          [402, 394],
          [416, 362],
          [504, 366],
          [530, 420],
          [530, 482],
          [520, 542],
          [506, 602],
          [494, 642],
          [440, 656],
          [384, 664],
          [340, 654],
          [372, 696],
          [390, 752],
          [378, 792],
          [400, 802],
          [424, 814],
          [422, 832],
        ],
        true,
        1,
      );
      const legNear = smooth(
        [
          [456, 600],
          [502, 604],
          [500, 700],
          [496, 790],
          [522, 812],
          [528, 834],
          [460, 834],
          [464, 790],
          [452, 700],
        ],
        true,
        1,
      );
      const legFar = smooth(
        [
          [500, 622],
          [538, 628],
          [540, 712],
          [538, 800],
          [564, 818],
          [570, 836],
          [508, 838],
          [510, 800],
          [502, 712],
        ],
        true,
        1,
      );
      const tailSp = smooth(
        [
          [150, 768],
          [80, 796],
          [60, 838],
          [118, 864],
          [220, 866],
          [314, 852],
        ],
        false,
        2,
      );
      const tail = ribbon(tailSp, (t) => 12 + 24 * Math.sin(Math.PI * Math.min(1, t * 1.1)) ** 0.7, 5);
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, legFar, { rough: 1.5 }));
      S.yellow.fill(R, legFar, { erase: true, rough: 1.5 });
      S.same(['blue', 'pink', 'yellow'], (sep, r) => {
        for (const P of [body, head, legNear, ...ears]) sep.fill(r, P, { rough: 1.8 });
        sep.fill(r, tail, { rough: 2.5 });
      });
      const tuftsAlong = (pts, n, dir, L, w = 8) => {
        for (let i = 0; i < n; i++) {
          const p = along(pts, R.f()),
            aa = dir + R.s() * 0.45,
            LL = L * R.r(0.5, 1.2);
          S.same(['blue', 'pink', 'yellow'], (sep, r) =>
            sep.line(
              r,
              [
                [p.x, p.y],
                [p.x + Math.cos(aa) * LL * 0.6 + R.s() * 3, p.y + Math.sin(aa) * LL * 0.6],
                [p.x + Math.cos(aa) * LL, p.y + Math.sin(aa) * LL],
              ],
              { w, tin: 0.05, tout: 0.9 },
            ),
          );
        }
      };
      tuftsAlong(
        [
          [416, 366],
          [396, 404],
          [370, 450],
          [338, 500],
        ],
        16,
        2.5,
        26,
      );
      tuftsAlong(
        [
          [520, 380],
          [534, 440],
          [530, 500],
          [518, 560],
        ],
        14,
        1.75,
        24,
      );
      tuftsAlong(
        [
          [140, 690],
          [118, 740],
          [114, 790],
        ],
        8,
        2.9,
        18,
      );
      for (let i = 0; i < 22; i++) {
        const t = R.f(),
          p = along(tailSp, t),
          sd = R.p(0.5) ? 1 : -1,
          ww = 12 + 24 * Math.sin(Math.PI * Math.min(1, t * 1.1)) ** 0.7,
          aa = p.a + sd * (Math.PI / 2 + 0.5);
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.line(
            r,
            [
              [p.x - Math.sin(p.a) * ww * sd * 0.7, p.y + Math.cos(p.a) * ww * sd * 0.7],
              [
                p.x - Math.sin(p.a) * ww * sd * 0.7 + Math.cos(aa) * 16,
                p.y + Math.cos(p.a) * ww * sd * 0.7 + Math.sin(aa) * 16,
              ],
            ],
            { w: 7, tout: 0.9 },
          ),
        );
      }
      const rimHead = Hm(
        smooth(
          [
            [-66, -4],
            [-44, -38],
            [-8, -48],
            [30, -36],
            [80, -24],
            [140, -16],
            [164, -12],
          ],
          false,
          2,
        ),
      );
      const rimBack = smooth(
        [
          [410, 376],
          [390, 418],
          [356, 474],
          [304, 528],
          [244, 582],
          [188, 636],
          [148, 686],
          [126, 740],
          [124, 790],
        ],
        false,
        2,
      );
      const rimEar = Hm([
        [-18, -46],
        [-92, -64],
      ]);
      for (const [pts, w] of [
        [rimHead, 9],
        [rimBack, 12],
        [rimEar, 6],
      ]) {
        const inset = shift(pts, 4, 5);
        S.pink.line(R, inset, {
          w,
          erase: true,
          dry: 0.75,
          wob: 2.5,
          press: 0.8,
          tin: 0.1,
          tout: 0.25,
        });
        const n = pts.length,
          cuts = [0, 0.22, 0.3, 0.58, 0.66, 1];
        for (let k = 0; k < cuts.length - 1; k += 2) {
          const seg = inset.slice(Math.floor(cuts[k] * n), Math.ceil(cuts[k + 1] * n));
          if (seg.length > 1)
            S.same(['blue', 'pink'], (sep, r) =>
              sep.line(r, seg, { w: w * 0.3, erase: true, dry: 0.5, wob: 1.5, tin: 0.3, tout: 0.4 }),
            );
        }
      }
      for (let i = 0; i < 24; i++) {
        const p = along(rimBack, R.r(0.02, 0.95)),
          nx = Math.sin(p.a),
          ny = -Math.cos(p.a),
          L = R.r(10, 22);
        S.pink.line(
          R,
          [
            [p.x - nx * 4, p.y - ny * 4],
            [
              p.x + nx * L * 0.4 - Math.cos(p.a) * L * 0.6,
              p.y + ny * L * 0.4 - Math.sin(p.a) * L * 0.6,
            ],
          ],
          { w: 3, erase: true, tin: 0.2, tout: 0.8 },
        );
      }
      S.pink.line(R, shift(tailSp.slice(0, Math.floor(tailSp.length * 0.6)), 0, -18), {
        w: 6,
        erase: true,
        dry: 0.6,
        tin: 0.2,
        tout: 0.4,
      });
      const eye = Hm([
        [36, -24],
        [52, -22],
      ]);
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(r, eye, { w: 4.5, erase: true, tin: 0.2, tout: 0.2 }),
      );
      const mz = Hm([[176, 8]])[0];
      S.same(['blue', 'pink', 'yellow'], (sep, r) => {
        for (let k = 1; k <= 7; k++) {
          const rr = 40 + k * 44,
            span = lerp(1.1, 0.8, k / 7);
          sep.ring(r, mz[0], mz[1], rr, {
            a0: -0.55 - span / 2,
            span,
            w: lerp(11, 4.5, k / 7),
            erase: true,
            tin: 0.12,
            tout: 0.12,
          });
        }
      });
    },
  );
  const c_INKS = ['yellow', 'pink', 'blue'];
  function c_area(P) {
    let a = 0;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += P[j][0] * P[i][1] - P[i][0] * P[j][1];
    return a / 2;
  }
  function c_off(P, d) {
    const n = P.length,
      sg = c_area(P) > 0 ? -1 : 1,
      o = [];
    for (let i = 0; i < n; i++) {
      const A = P[(i - 1 + n) % n],
        B = P[(i + 1) % n];
      let nx = A[1] - B[1],
        ny = B[0] - A[0];
      const l = Math.hypot(nx, ny) || 1;
      o.push([P[i][0] + (nx / l) * d * sg, P[i][1] + (ny / l) * d * sg]);
    }
    return o;
  }
  function c_ko(S, R, P, keep, o = {}) {
    const E0 = o.trap ? c_off(P, o.trap) : P;
    for (const k of c_INKS) if (!keep.includes(k)) S[k].fill(R, E0, { erase: true, rough: 0 });
    if (keep.length) S.same(keep, (sep, r) => sep.fill(r, P, { rough: o.rough ?? 1 }));
  }
  const c_closed = (P) => P.concat([P[0]]);
  plate(
    'bell',
    {
      about: 'a great temple bell struck by a swinging log at dusk, its note going out in rings',
      mood: 'warm',
    },
    (S, R) => {
      S.yellow.tint(R, FULL, toneLin(0, 0, 0, LH, 0.5, 1, E.io), { cell: 10 });
      S.pink.tint(R, FULL, toneLin(0, 0, 0, LH, 1, 0.55, E.io), { cell: 10 });
      S.pink.fill(R, circ(840, 835, 118), { erase: true });
      S.yellow.fill(R, circ(840, 835, 118));
      for (const [y, x0, x1, h] of [
        [215, 600, 1140, 22],
        [258, 760, 1140, 12],
        [470, -60, 230, 18],
        [505, -60, 150, 9],
        [720, 800, 1140, 16],
      ]) {
        const P = smooth(
          [
            [x0, y],
            [x0 + 50, y - h * 0.7],
            [x1, y - h],
            [x1, y + h * 0.5],
            [x0 + 70, y + h * 0.45],
          ],
          true,
          2,
        );
        S.pink.crayon(R, P, { v: 0.75, angle: 0, sp: 3.4, erase: true });
      }
      const ridge = (base, amp, fs, sd) => {
        const P = [[-60, LH + 60]];
        for (let x = -60; x <= LW + 60; x += 15) P.push([x, base - amp * fbm(x * fs, sd, 3, 4)]);
        P.push([LW + 60, LH + 60]);
        return P;
      };
      const far = ridge(930, 240, 5e-3, 1.3),
        near = ridge(1030, 170, 8e-3, 7.7);
      S.yellow.fill(R, far, { erase: true });
      S.pink.fill(R, far, { erase: true, rough: 0 });
      S.pink.tint(R, far, 0.66, { cell: 10 });
      S.blue.tint(R, far, 0.45, { cell: 10 });
      S.blue.tint(R, near, 0.85, { cell: 10 });
      S.pink.fill(R, near);
      const BX = 430,
        YT = 250,
        YL = 905,
        BH = YL - YT;
      const hw = (t) =>
        (t < 0.14
          ? 70 + 150 * Math.sqrt(Math.max(0, 1 - (1 - t / 0.14) ** 2))
          : lerp(220, 232, (t - 0.14) / 0.72) - 8 * Math.sin(Math.PI * clamp((t - 0.14) / 0.62))) +
        (t > 0.82 ? 55 * E.in((t - 0.82) / 0.18) : 0);
      const HX = BX + hw(0.62) + 2,
        HY = 652;
      S.same(['blue', 'pink'], (sep, r) => {
        for (let k = 1; k <= 11; k++)
          sep.ring(r, HX, HY, 46 * k ** 1.22, {
            w: lerp(11, 3.5, k / 11),
            erase: true,
            a0: 0.5,
            span: TAU - 1,
            tin: 0.08,
            tout: 0.08,
          });
      });
      const beam = [
        [-60, -60],
        [LW + 60, -60],
        [LW + 60, 96],
        [-60, 82],
      ];
      S.same(c_INKS, (sep, r) => sep.fill(r, beam));
      for (let i = 0; i < 4; i++)
        S.blue.line(
          R,
          [
            [-40, 18 + i * 15 + R.s() * 4],
            [LW + 40, 24 + i * 15 + R.s() * 4],
          ],
          { w: 3, erase: true, dry: 0.8, tin: 0.3, tout: 0.3 },
        );
      S.blue.line(
        R,
        [
          [-40, 76],
          [LW + 40, 90],
        ],
        { w: 5, erase: true, dry: 0.3 },
      );
      const bulge = (t) => 6 + 16 * t;
      const right = [],
        left = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40,
          y = YT + t * BH;
        right.push([BX + hw(t), y]);
        left.push([BX - hw(t), y]);
      }
      const lip = [];
      for (let i = 1; i < 20; i++) {
        const u = i / 20;
        lip.push([BX + hw(1) * (1 - 2 * u), YL + Math.sin(u * Math.PI) * 22]);
      }
      const crown = [];
      for (let i = 1; i < 16; i++) {
        const u = i / 16;
        crown.push([BX - 70 + 140 * u, YT - Math.sin(u * Math.PI) * 16]);
      }
      const bell2 = right.concat(lip, left.reverse(), crown);
      S.same(c_INKS, (sep, r) => {
        sep.line(
          r,
          [
            [BX, 80],
            [BX + 2, YT - 60],
          ],
          { w: 28, tin: 0, tout: 0, press: 0.2 },
        );
        sep.line(r, arc(BX, YT - 6, 50, 66, Math.PI, TAU, 20), { w: 26, tin: 0, tout: 0 });
        sep.fill(r, bell2);
      });
      const xAt = (t, u) => BX + hw(t) * u,
        yAt = (t, u) => YT + t * BH + bulge(t) * (1 - u * u);
      S.blue.tint(
        R,
        bell2,
        (x, y) => {
          const u = (x - BX) / 236;
          return (
            0.9 * Math.exp(-(((u - 0.44) / 0.2) ** 2)) + 0.55 * Math.exp(-(((u - 0.86) / 0.07) ** 2))
          );
        },
        { erase: true, cell: 7 },
      );
      const band = (t, w) => {
        const P = [];
        for (let i = 0; i <= 24; i++) {
          const u = -1 + (2 * i) / 24;
          P.push([xAt(t, u * 0.985), yAt(t, u)]);
        }
        S.blue.line(R, P, { w, erase: true, tin: 0.03, tout: 0.03, dry: 0.15 });
      };
      for (const [t, w] of [
        [0.1, 7],
        [0.125, 4],
        [0.47, 6],
        [0.5, 4],
        [0.8, 7],
        [0.83, 4],
      ])
        band(t, w);
      for (const u of [-0.62, -0.22, 0.22, 0.62]) {
        const P = [];
        for (let t = 0.125; t <= 0.47; t += 0.02) P.push([xAt(t, u), yAt(t, u)]);
        S.blue.line(R, P, { w: 5, erase: true, tin: 0, tout: 0 });
      }
      for (const u of [-0.9, -0.78, -0.12, 0, 0.12, 0.78, 0.9])
        for (let j = 0; j < 5; j++) {
          const t = 0.165 + j * 0.066,
            x = xAt(t, u),
            y = yAt(t, u),
            rr = 10 * Math.sqrt(1 - u * u * 0.6);
          S.blue.dot(R, x, y, rr, { erase: true });
          S.pink.dot(R, x - rr * 0.3, y - rr * 0.3, rr * 0.36, { erase: true });
        }
      const sx = xAt(0.655, 0.3),
        sy = yAt(0.655, 0.3);
      S.blue.ring(R, sx, sy, 42, { w: 5, erase: true, sq: 0.9 });
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * TAU;
        S.blue.line(
          R,
          [
            [sx + Math.cos(a) * 12, sy + Math.sin(a) * 11],
            [sx + Math.cos(a) * 31, sy + Math.sin(a) * 28],
          ],
          { w: 9, erase: true, tin: 0.4, tout: 0.5 },
        );
      }
      S.blue.dot(R, sx, sy, 7, { erase: true });
      for (const rr of [470, 505, 540])
        S.pink.ring(R, 880, 70, rr, { a0: 1.36, span: 0.22, w: 6, erase: true, tin: 0.5, tout: 0.1 });
      const LR = 50,
        LX0 = HX;
      for (const [tx, bx] of [
        [885, 815],
        [1095, 1025],
      ]) {
        S.same(c_INKS, (sep, r) =>
          sep.line(
            r,
            [
              [tx, 70],
              [bx, HY - LR + 4],
            ],
            { w: 12, tin: 0, tout: 0 },
          ),
        );
        for (let k = 1; k < 20; k++) {
          const p = [lerp(tx, bx, k / 20), lerp(70, HY - LR, k / 20)];
          S.blue.line(
            R,
            [
              [p[0] - 5, p[1] - 4],
              [p[0] + 4, p[1] + 5],
            ],
            { w: 2.5, erase: true, tin: 0.2, tout: 0.2 },
          );
        }
      }
      const logP = [
        [1160, HY - LR - 4],
        [1160, HY + LR - 4],
      ].concat(arc(LX0 + 16, HY, 16, LR, Math.PI / 2, Math.PI * 1.5, 16));
      S.same(c_INKS, (sep, r) => sep.fill(r, logP));
      for (let k = 0; k < 7; k++) {
        const y = HY - LR + 12 + k * 13 + R.s() * 3;
        S.blue.line(
          R,
          [
            [LX0 + 40 + R.r(0, 60), y],
            [1150, y + R.s() * 5],
          ],
          { w: R.r(2, 4), erase: true, dry: 0.75, tin: 0.2, tout: 0.2 },
        );
      }
      S.blue.line(
        R,
        [
          [LX0 + 30, HY - LR + 6],
          [1150, HY - LR + 3],
        ],
        { w: 6, erase: true, dry: 0.4 },
      );
      S.blue.ring(R, LX0 + 18, HY, LR - 6, { rot: Math.PI / 2, sq: 0.28, w: 3, erase: true });
      S.blue.ring(R, LX0 + 18, HY, LR - 22, { rot: Math.PI / 2, sq: 0.28, w: 2.5, erase: true });
      const bough = smooth(
        [
          [-60, 132],
          [40, 150],
          [120, 186],
          [178, 236],
        ],
        false,
        2,
      );
      S.same(c_INKS, (sep, r) => sep.line(r, bough, { w: 17, tin: 0, tout: 0.6 }));
      const tuft = (x, y, a, L) => {
        for (let k = 0; k < 17; k++) {
          const aa = a + (k / 16 - 0.5) * 2.7,
            l = L * (0.72 + 0.3 * Math.sin((k / 16) * Math.PI)) * R.r(0.85, 1.05);
          const pts = [
            [x, y],
            [x + Math.cos(aa) * l * 0.55, y + Math.sin(aa) * l * 0.55 + l * 0.04],
            [x + Math.cos(aa) * l, y + Math.sin(aa) * l + l * 0.12],
          ];
          S.pink.line(R, pts, { w: 9, erase: true, tin: 0.1, tout: 0.4 });
          S.same(['blue', 'yellow'], (sep, r) => sep.line(r, pts, { w: 4.4, tin: 0.05, tout: 0.7 }));
        }
      };
      for (const [t, a, L] of [
        [0.1, 1.9, 62],
        [0.3, 1.4, 70],
        [0.45, -1, 56],
        [0.62, 1.9, 74],
        [0.78, 0.9, 66],
        [0.98, 1.5, 76],
        [0.2, -1.5, 48],
      ]) {
        const p = along(bough, t),
          tx = p.x + Math.cos(a) * 30,
          ty = p.y + Math.sin(a) * 30;
        S.same(c_INKS, (sep, r) =>
          sep.line(
            r,
            [
              [p.x, p.y],
              [tx, ty],
            ],
            { w: 6, tin: 0, tout: 0.4 },
          ),
        );
        tuft(tx, ty, a, L);
      }
    },
  );
  plate(
    'chimes',
    {
      about: 'brass wind chimes swinging under a porch eave in a spring wind, blossom blowing past',
      mood: 'bright',
    },
    (S, R) => {
      S.blue.tint(R, FULL, toneLin(0, 0, 0, LH, 0.8, 0.28, E.io), { cell: 10 });
      const shaft = [
        [1140, -60],
        [1140, 260],
        [260, LH + 60],
        [-200, LH + 60],
      ];
      S.blue.tint(R, shaft, toneLin(1100, 60, 100, LH, 0.5, 0.08), { erase: true, cell: 10 });
      S.yellow.tint(R, shaft, toneLin(1100, 60, 100, LH, 0.55, 0.12), { cell: 10 });
      for (let i = 0; i < 9; i++) {
        const P = blob(
          R,
          -40 + i * 145 + R.s() * 30,
          1050 + R.s() * 30,
          R.r(100, 140),
          R.r(70, 95),
          0.22,
          40,
        );
        S.pink.tint(R, P, toneLin(0, 960, 0, 1100, 0.45, 0.8), { cell: 9 });
      }
      const tilt = -0.06,
        T = (P) => turn(P, 540, 120, tilt);
      const eaveY = (x) => 118 + (x / LW) * 22;
      const DY = 250,
        DRX = 176,
        DRY = 32,
        DTH = 15,
        CY2 = DY + DTH + 370;
      const Ls = [340, 420, 460, 395, 375, 310],
        SW = [-0.05, 0.07, 0.08, 0.06, -0.09, 0.05];
      const tubes = [];
      for (let i = 0; i < 6; i++) {
        const th = -Math.PI / 4 + (i * Math.PI) / 3,
          z = Math.sin(th);
        tubes.push({
          i,
          x: 540 + Math.cos(th) * 174,
          z,
          L: Ls[i],
          sw: SW[i],
          hw: 29 + z * 3,
          y0: DY + DTH + 122 + z * 22,
        });
      }
      const tx = (tb, y) => tb.x - Math.sin(tb.sw) * (y - tb.y0);
      const hitTube = tubes[1],
        SR = 64,
        cxT = tx(hitTube, CY2) - hitTube.hw,
        SX = cxT - SR + 2;
      const [KX2, KY2] = T([[cxT, CY2]])[0];
      for (let k = 1; k <= 9; k++)
        S.blue.ring(R, KX2, KY2, 44 * k ** 1.25, {
          w: lerp(10, 3.5, k / 9),
          erase: true,
          a0: R.r(0, TAU),
          span: TAU - 0.8,
          tin: 0.08,
          tout: 0.08,
        });
      S.same(['blue', 'pink'], (sep, r) =>
        sep.fill(r, [
          [-60, -60],
          [LW + 60, -60],
          [LW + 60, eaveY(LW + 60)],
          [-60, eaveY(-60)],
        ]),
      );
      S.blue.line(
        R,
        [
          [-40, eaveY(-40) - 22],
          [LW + 40, eaveY(LW + 40) - 22],
        ],
        { w: 8, erase: true, dry: 0.35, tin: 0, tout: 0 },
      );
      S.blue.line(
        R,
        [
          [-40, eaveY(-40) - 62],
          [LW + 40, eaveY(LW + 40) - 62],
        ],
        { w: 3, erase: true, dry: 0.6, tin: 0, tout: 0 },
      );
      S.same(['blue', 'pink'], (sep, r) =>
        sep.fill(
          r,
          smooth(
            [
              [520, eaveY(520) - 4],
              [560, eaveY(560) - 4],
              [556, eaveY(556) + 22],
              [524, eaveY(524) + 22],
            ],
            true,
            1,
          ),
        ),
      );
      const branch = smooth(
        [
          [-60, 196],
          [80, 214],
          [200, 250],
          [300, 262],
          [390, 300],
        ],
        false,
        2,
      );
      S.same(c_INKS, (sep, r) => sep.line(r, branch, { w: 15, tin: 0, tout: 0.7 }));
      for (const [t, a, L] of [
        [0.3, -0.9, 60],
        [0.62, 1.1, 50],
      ]) {
        const p = along(branch, t);
        S.same(c_INKS, (sep, r) =>
          sep.line(
            r,
            [
              [p.x, p.y],
              [p.x + Math.cos(a) * L, p.y + Math.sin(a) * L],
            ],
            { w: 6, tin: 0, tout: 0.6 },
          ),
        );
      }
      const flower = (x, y, r, a) => {
        for (let k = 0; k < 5; k++) {
          const aa = a + (k / 5) * TAU,
            tip = [x + Math.cos(aa) * r, y + Math.sin(aa) * r];
          const pet = ribbon(
            [[x, y], tip],
            (t) => Math.sin(Math.PI * Math.min(1, t * 1.04)) ** 0.7 * r * 0.48,
            3,
          );
          S.same(['blue', 'yellow'], (sep, rr) => sep.fill(rr, pet, { erase: true, rough: 0 }));
          S.pink.fill(R, pet);
          S.pink.line(
            R,
            [
              [x + Math.cos(aa) * r * 0.3, y + Math.sin(aa) * r * 0.3],
              [x + Math.cos(aa) * r * 0.78, y + Math.sin(aa) * r * 0.78],
            ],
            { w: 2, erase: true },
          );
        }
        S.yellow.dot(R, x, y, r * 0.24);
        S.blue.dots(
          R,
          Array.from({ length: 8 }, (_, k) => {
            const aa = (k / 8) * TAU + a;
            return [x + Math.cos(aa) * r * 0.36, y + Math.sin(aa) * r * 0.36, 2.4];
          }),
        );
      };
      for (const [t, dy, r] of [
        [0.08, 28, 34],
        [0.2, -30, 30],
        [0.34, 30, 38],
        [0.48, -28, 32],
        [0.6, 36, 30],
        [0.76, -26, 36],
        [0.92, 30, 30],
      ]) {
        const p = along(branch, t);
        flower(p.x + R.s() * 10, p.y + dy, r, R.r(0, TAU));
      }
      S.blue.line(
        R,
        T([
          [540, eaveY(540)],
          [540, DY - DRY + 4],
        ]),
        { w: 4, tin: 0, tout: 0 },
      );
      for (let y = eaveY(540) + 10; y < DY - DRY; y += 16)
        S.blue.ring(R, ...T([[540, y]])[0], 6, { w: 2.6 });
      const drawTube = (tb) => {
        const { x, hw, y0, L, sw, z } = tb,
          y1 = y0 + L,
          ry = hw * 0.3;
        const Wt = (P) => T(turn(P, x, y0, sw));
        const sx = 540 + (x - 540) * 0.86,
          sy = DY + DTH + z * DRY * 0.8;
        S.blue.line(
          R,
          T([
            [sx, sy],
            [x, y0 + 4],
          ]),
          { w: 2.8, tin: 0, tout: 0 },
        );
        const body = Wt(
          arc(x, y0, hw, ry, Math.PI, TAU, 12).concat(arc(x, y1, hw, ry, 0, Math.PI, 12)),
        );
        c_ko(S, R, body, ['yellow']);
        const [ox, oy] = T([[x, y0]])[0],
          cs = Math.cos(-(sw + tilt)),
          sn = Math.sin(-(sw + tilt));
        const U = (px, py) => ((px - ox) * cs - (py - oy) * sn) / hw,
          back = z < 0 ? 1 : 0;
        S.pink.tint(R, body, (px, py) => clamp(0.1 + 0.5 * clamp(U(px, py) + 0.1) + back * 0.2), {
          cell: 7,
        });
        S.blue.tint(R, body, (px, py) => clamp((U(px, py) - 0.35) * 1.3) * 0.75 + back * 0.14, {
          cell: 7,
        });
        S.same(c_INKS, (sep, r) =>
          sep.line(
            r,
            Wt([
              [x - hw * 0.5, y0 + 12],
              [x - hw * 0.5, y1 - 10],
            ]),
            { w: hw * 0.3, erase: true, dry: 0.25, tin: 0.05, tout: 0.2 },
          ),
        );
        S.blue.line(R, c_closed(body), { w: 2.6, tin: 0, tout: 0 });
        S.blue.fill(R, Wt(oval(x, y0, hw * 0.74, ry * 0.6, 0, 18)));
        S.blue.line(R, Wt(arc(x, y0, hw, ry, 0, Math.PI, 12)), { w: 2.2, tin: 0, tout: 0 });
      };
      for (const tb of tubes.filter((t) => t.z < 0).sort((a, b) => a.z - b.z)) drawTube(tb);
      const top = T(oval(540, DY, DRX, DRY, 0, 60)),
        side = T(
          arc(540, DY, DRX, DRY, 0, Math.PI, 24).concat(arc(540, DY + DTH, DRX, DRY, Math.PI, 0, 24)),
        );
      S.same(c_INKS, (sep, r) => {
        sep.fill(r, side);
        sep.fill(r, top);
      });
      S.blue.tint(R, top, 0.45, { erase: true, cell: 7 });
      S.same(c_INKS, (sep, r) =>
        sep.line(r, T(arc(540, DY, DRX - 12, DRY - 6, Math.PI * 0.12, Math.PI * 0.7, 16)), {
          w: 4,
          erase: true,
          dry: 0.4,
          tin: 0.2,
          tout: 0.3,
        }),
      );
      S.blue.line(
        R,
        T([
          [540, DY + DTH],
          [SX, CY2 - 10],
        ]),
        { w: 2.4, tin: 0, tout: 0 },
      );
      const strk = T(
        arc(SX, CY2, SR, 13, Math.PI, TAU, 16).concat(arc(SX, CY2 + 10, SR, 13, 0, Math.PI, 16)),
      );
      S.same(c_INKS, (sep, r) => sep.fill(r, strk));
      S.same(c_INKS, (sep, r) =>
        sep.line(r, T(arc(SX, CY2 + 1, SR - 8, 9, Math.PI * 0.1, Math.PI * 0.6, 10)), {
          w: 3,
          erase: true,
          dry: 0.3,
        }),
      );
      const STX = SX + 14,
        STY = 880;
      S.blue.line(
        R,
        T([
          [SX, CY2 + 16],
          [STX, STY + 4],
        ]),
        { w: 2.6, tin: 0, tout: 0 },
      );
      const sail = T(
        turn(
          smooth(
            [
              [-30, 0],
              [30, 0],
              [42, 24],
              [44, 96],
              [32, 136],
              [0, 164],
              [-32, 136],
              [-44, 96],
              [-42, 24],
            ].map(([u, v]) => [STX + u, STY + v]),
            true,
            2,
          ),
          STX,
          STY,
          -0.36,
        ),
      );
      c_ko(S, R, sail, ['pink', 'yellow']);
      S.same(c_INKS, (sep, r) =>
        sep.line(
          r,
          T(
            turn(
              [
                [STX - 22, STY + 22],
                [STX - 24, STY + 108],
              ],
              STX,
              STY,
              -0.36,
            ),
          ),
          { w: 6, erase: true, dry: 0.3, tin: 0.2, tout: 0.3 },
        ),
      );
      S.blue.line(R, c_closed(sail), { w: 3, tin: 0, tout: 0 });
      for (const tb of tubes.filter((t) => t.z >= 0).sort((a, b) => a.z - b.z)) drawTube(tb);
      const g = tubes[2];
      S.same(c_INKS, (sep, r) =>
        sep.line(
          r,
          T(
            turn(
              [
                [g.x + g.hw * 0.12, g.y0 + 40],
                [g.x + g.hw * 0.12, g.y0 + g.L - 40],
              ],
              g.x,
              g.y0,
              g.sw,
            ),
          ),
          { w: 5, erase: true, dry: 0.6, tin: 0.3, tout: 0.3 },
        ),
      );
      for (let i = 0; i < 46; i++) {
        const t = R.f(),
          x = lerp(-40, 1120, t),
          y = lerp(330, 880, t) + Math.sin(t * 5 + 1) * 60 + R.s() * 70;
        const sz = R.r(8, 16),
          a = R.r(0, TAU);
        const pet = ribbon(
          [
            [x - Math.cos(a) * sz, y - Math.sin(a) * sz],
            [x + Math.cos(a) * sz, y + Math.sin(a) * sz],
          ],
          (u) => Math.sin(Math.PI * u) ** 0.8 * sz * 0.55,
          2,
        );
        S.same(['blue', 'yellow'], (sep, rr) => sep.fill(rr, pet, { erase: true, rough: 0 }));
        S.pink.fill(R, pet, { rough: 0 });
      }
    },
  );
  plate(
    'cello',
    { about: 'a cello close up: f-holes, bridge and strings, the strings still humming', mood: 'deep' },
    (S, R) => {
      const ANG = -0.36,
        OX = 560,
        OY = 520,
        ca = Math.cos(ANG),
        sa = Math.sin(ANG);
      const W = (P) => P.map(([u, v]) => [OX + u * ca - v * sa, OY + u * sa + v * ca]);
      const Lu = (x, y) => (x - OX) * ca + (y - OY) * sa,
        Lv = (x, y) => -(x - OX) * sa + (y - OY) * ca;
      S.blue.flood();
      S.pink.flood();
      S.yellow.flood();
      S.same(['blue', 'yellow'], (sep, r) =>
        sep.tint(r, FULL, toneRad(1010, 40, 0, 780, 0.9, 0, E.io), { erase: true, cell: 10 }),
      );
      const rightSide = [
        [0, -1080],
        [170, -1065],
        [300, -1010],
        [362, -900],
        [372, -760],
        [348, -620],
        [322, -500],
        [336, -392],
        [300, -350],
        [238, -300],
        [210, -200],
        [206, -80],
        [226, 20],
        [272, 66],
        [350, 84],
        [382, 130],
        [418, 260],
        [434, 420],
        [420, 580],
        [368, 740],
        [250, 850],
        [0, 885],
      ];
      const loc = smooth(
        rightSide.concat(
          rightSide
            .slice(1, -1)
            .reverse()
            .map(([u, v]) => [-u, v]),
        ),
        true,
        3,
      );
      const HWT = new Float32Array(260);
      for (let i = 0; i < loc.length; i++) {
        const [u0, v0] = loc[i],
          [u1, v1] = loc[(i + 1) % loc.length];
        if (u0 < 0 && u1 < 0) continue;
        const a = Math.round((Math.min(v0, v1) + 1300) / 10),
          b = Math.round((Math.max(v0, v1) + 1300) / 10);
        for (let k = Math.max(0, a); k <= Math.min(259, b); k++)
          HWT[k] = Math.max(
            HWT[k],
            Math.abs(v1 - v0) < 1e-6
              ? Math.max(u0, u1)
              : lerp(u0, u1, clamp((k * 10 - 1300 - v0) / (v1 - v0))),
          );
      }
      const hwAt = (v) => HWT[clamp(Math.round((v + 1300) / 10), 0, 259)] || 1;
      const body = W(loc);
      c_ko(S, R, body, ['pink', 'yellow']);
      S.blue.tint(
        R,
        body,
        (x, y) => {
          const u = Lu(x, y),
            v = Lv(x, y);
          return 0.6 * inv(0.55, 1.02, Math.abs(u) / hwAt(v)) ** 1.4 + 0.08;
        },
        { cell: 8 },
      );
      S.blue.hatch(R, body, {
        angle: ANG + Math.PI / 2,
        sp: 10,
        w: 1.3,
        v: (x, y) => noise(Lu(x, y) * 0.09, Lv(x, y) * 4e-3, 5),
        thr: 0.6,
      });
      S.pink.tint(
        R,
        body,
        (x, y) => {
          const u = Lu(x, y) / hwAt(Lv(x, y));
          return 0.75 * Math.exp(-(((u + 0.42) / 0.16) ** 2));
        },
        { erase: true, cell: 8 },
      );
      S.same(['blue', 'yellow'], (sep, r) => {
        for (let k = 1; k <= 4; k++) {
          const [x, y] = W([[0, -80]])[0];
          sep.ring(r, x, y, 420 + k * 90, {
            w: lerp(5, 2.6, k / 4),
            erase: sep.ink === 'blue',
            span: 0.9,
            a0: ANG - 0.45,
          });
          sep.ring(r, x, y, 420 + k * 90, {
            w: lerp(5, 2.6, k / 4),
            erase: sep.ink === 'blue',
            span: 0.9,
            a0: ANG + Math.PI - 0.45,
          });
        }
      });
      S.blue.line(R, c_closed(body), { w: 6, tin: 0, tout: 0, press: 0.2 });
      S.blue.line(R, c_closed(W(c_off(loc, -18))), { w: 3.4, tin: 0, tout: 0 });
      S.blue.line(R, c_closed(W(c_off(loc, -27))), { w: 2, tin: 0, tout: 0 });
      S.blue.line(R, c_closed(W(c_off(loc, 10))), { w: 7, erase: true, dry: 0.35, tin: 0, tout: 0 });
      const fhole = (m) => {
        const M = (P) => P.map(([u, v]) => [u * m, v]);
        const spine = smooth(
          M([
            [122, -262],
            [100, -170],
            [110, -60],
            [150, 50],
            [180, 150],
            [168, 232],
          ]),
          false,
          3,
        );
        const slot = ribbon(spine, (t) => 7.5 * (0.5 + 0.5 * Math.sin(Math.PI * t)), 4);
        const shapes = [slot, circ(118 * m, -282, 22, 24), circ(166 * m, 252, 25, 24)].map(W);
        S.same(c_INKS, (sep, r) => {
          for (const P of shapes) sep.fill(r, P);
        });
        S.pink.line(R, W(spine.map(([u, v]) => [u - 14 * m, v])), {
          w: 4,
          erase: true,
          dry: 0.4,
          tin: 0.2,
          tout: 0.3,
        });
        S.same(c_INKS, (sep, r) => {
          sep.line(
            r,
            W(
              M([
                [112, 4],
                [146, -8],
              ]),
            ),
            { w: 5 },
          );
          sep.line(
            r,
            W(
              M([
                [152, 30],
                [186, 18],
              ]),
            ),
            { w: 5 },
          );
        });
      };
      fhole(1);
      fhole(-1);
      const fb = W([
        [-38, -1400],
        [38, -1400],
        [52, -330],
        [0, -318],
        [-52, -330],
      ]);
      S.same(c_INKS, (sep, r) => sep.fill(r, fb));
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(
          r,
          W([
            [-30, -1300],
            [-40, -380],
          ]),
          { w: 5, erase: true, dry: 0.6, tin: 0.1, tout: 0.3 },
        ),
      );
      const tailL = [
        [-74, 258],
        [74, 258],
        [76, 290],
        [42, 748],
        [-42, 748],
        [-76, 290],
      ];
      const tail = W(smooth(tailL, true, 1));
      S.blue.tint(
        R,
        W(
          smooth(
            tailL.map(([u, v]) => [u + 22, v + 16]),
            true,
            1,
          ),
        ),
        0.9,
        { cell: 7 },
      );
      S.same(c_INKS, (sep, r) => sep.fill(r, tail));
      S.same(['blue', 'pink'], (sep, r) => {
        sep.line(
          r,
          W([
            [-62, 296],
            [-34, 734],
          ]),
          { w: 6, erase: true, dry: 0.5, tin: 0.05, tout: 0.2 },
        );
        sep.line(
          r,
          W([
            [-66, 286],
            [66, 286],
          ]),
          { w: 4, erase: true, dry: 0.3, tin: 0.1, tout: 0.1 },
        );
      });
      const bridgeL = smooth(
        [
          [-126, 10],
          [-64, -8],
          [0, -14],
          [64, -8],
          [126, 10],
          [124, 40],
          [112, 52],
          [70, 54],
          [58, 36],
          [-58, 36],
          [-70, 54],
          [-112, 52],
          [-124, 40],
        ],
        true,
        2,
      );
      const bridge = W(bridgeL);
      S.blue.tint(R, W(bridgeL.map(([u, v]) => [u + 6, v + 30])), 0.9, { cell: 6 });
      c_ko(S, R, bridge, ['yellow']);
      S.pink.tint(R, W(bridgeL.map(([u, v]) => [u, v * 0.5 + 26])), 0.35, { cell: 6 });
      S.blue.line(R, c_closed(bridge), { w: 3.4, tin: 0, tout: 0 });
      S.same(c_INKS, (sep, r) => {
        for (const s of [-1, 1]) sep.fill(r, W(rect(s * 91 - 24, 50, 48, 12)));
      });
      const kidney = W(
        smooth(
          [
            [-18, 16],
            [0, 20],
            [18, 16],
            [20, 26],
            [0, 30],
            [-20, 26],
          ],
          true,
          2,
        ),
      );
      S.pink.fill(R, kidney, { rough: 0.4 });
      S.blue.line(R, c_closed(kidney), { w: 2.2, tin: 0, tout: 0 });
      const ub = [-60, -20, 20, 60],
        un = [-34, -11, 11, 34],
        ut = [-44, -15, 15, 44],
        sw = [7.5, 6.5, 5.2, 4.2],
        amp = [24, 19, 15, 11];
      for (let i = 0; i < 4; i++) {
        const uu = (v) => lerp(ub[i], un[i], -v / 2200),
          A = (v) => amp[i] * Math.sin(Math.PI * clamp(-v / 2200));
        const e1 = [],
          e2 = [];
        for (let v = -4; v >= -1500; v -= 25) {
          e1.push([uu(v) - A(v), v]);
          e2.push([uu(v) + A(v), v]);
        }
        for (let v0 = -4; v0 > -1500; v0 -= 200) {
          const a = [],
            b = [];
          for (let v = v0; v >= Math.max(-1510, v0 - 220); v -= 20) {
            a.push([uu(v) - A(v), v]);
            b.push([uu(v) + A(v), v]);
          }
          const piece = W(a.concat(b.reverse()));
          S.same(['blue', 'pink'], (sep, r) => sep.tint(r, piece, 0.62, { erase: true, cell: 5 }));
        }
        S.same(['blue', 'pink'], (sep, r) => {
          sep.line(r, W(e1), { w: sw[i] * 0.6, erase: true, tin: 0.05, tout: 0 });
          sep.line(r, W(e2), { w: sw[i] * 0.6, erase: true, tin: 0.05, tout: 0 });
        });
        S.yellow.line(R, W(e1), { w: sw[i] * 0.6, tin: 0.05, tout: 0 });
        S.yellow.line(R, W(e2), { w: sw[i] * 0.6, tin: 0.05, tout: 0 });
        const low = W([
          [ub[i], -6],
          [ut[i], 300],
        ]);
        S.blue.line(
          R,
          low.map(([x, y]) => [x + 7, y + 8]),
          { w: sw[i] * 0.7, tin: 0, tout: 0 },
        );
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, low, { w: sw[i], erase: true, tin: 0, tout: 0 }),
        );
        S.yellow.line(R, low, { w: sw[i], tin: 0, tout: 0 });
        S.blue.dot(R, ...W([[ut[i], 300]])[0], 7);
      }
    },
  );
  plate(
    'piano',
    {
      about:
        'inside a grand piano from above: the gold plate and its arches, the strings crossing, one damper lifted, the keys',
      mood: 'warm',
    },
    (S, R) => {
      const curve = smooth(
        [
          [240, -100],
          [430, 60],
          [615, 232],
          [772, 424],
          [880, 624],
          [946, 806],
          [972, 960],
        ],
        false,
        3,
      );
      const nrm = (P, i) => {
        const A = P[Math.max(0, i - 1)],
          B = P[Math.min(P.length - 1, i + 1)],
          dx = B[0] - A[0],
          dy = B[1] - A[1],
          l = Math.hypot(dx, dy) || 1;
        return [dy / l, -dx / l];
      };
      const offC = (d) =>
        curve.map((p, i) => {
          const n = nrm(curve, i);
          return [p[0] + n[0] * d, p[1] + n[1] * d];
        });
      const xOn = (P, y) => {
        for (let i = 1; i < P.length; i++)
          if ((P[i - 1][1] - y) * (P[i][1] - y) <= 0) {
            const t = (y - P[i - 1][1]) / (P[i][1] - P[i - 1][1] || 1);
            return lerp(P[i - 1][0], P[i][0], t);
          }
        return y < P[0][1] ? P[0][0] : P[P.length - 1][0];
      };
      const LEAN = -0.16,
        KT = 944;
      S.blue.flood();
      S.pink.tint(R, FULL, 0.6, { cell: 10 });
      S.yellow.hatch(R, FULL, { angle: -0.62, sp: 86, w: 3 });
      S.blue.crayon(R, FULL, { angle: -0.62, v: 0.1, sp: 9, w: 2, erase: true });
      const inner = [[64, -100]].concat(curve, [[64, 1e3]]);
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, inner, { erase: true, rough: 0 }));
      S.yellow.fill(R, inner, { rough: 0 });
      S.pink.tint(R, inner, toneLin(100, 0, 900, 800, 0.12, 0.3), { cell: 8 });
      S.pink.crayon(R, inner, { angle: -1.2, v: 0.1, sp: 7, w: 1.6 });
      const arch = (xb, y0, y1, w) => {
        const hw = w / 2,
          P = [
            [-hw, y1 - 16],
            [-hw + 5, y1 - 4],
            [-hw + 16, y1],
            [hw - 16, y1],
            [hw - 5, y1 - 4],
            [hw, y1 - 16],
          ].concat(arc(0, y0 + hw, hw, hw, 0, -Math.PI, 24));
        return P.map(([u, y]) => [xb + u + LEAN * (y1 - y), y]);
      };
      const opens = [
        arch(290, 170, 660, 210),
        arch(668, 360, 660, 140),
        arch(792, 566, 676, 80),
        arch(232, -150, 90, 120),
      ];
      for (const P of opens) {
        const [x0, y0, x1, y1] = bbox(P);
        S.pink.fill(R, P, { erase: true, rough: 0 });
        S.pink.tint(R, P, 0.44, { cell: 8 });
        S.blue.tint(R, P, toneLin(x0, y0, x1, y1, 0.04, 0.2), { cell: 8 });
        S.blue.hatch(R, P, {
          angle: -0.8,
          sp: 13,
          w: 1.1,
          v: (x, y) => noise(x * 0.01, y * 0.01, 9),
          thr: 0.42,
        });
        S.blue.line(R, c_closed(P), { w: 7, tin: 0, tout: 0, press: 0.4 });
        const lit = resample(c_off(P, 9), 6, true).filter(
          ([x, y]) => (x - (x0 + x1) / 2) * 0.8 + (y - (y0 + y1) / 2) * 0.6 < -10,
        );
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, lit, { w: 5, erase: true, dry: 0.3, tin: 0.1, tout: 0.1 }),
        );
      }
      const bolts = resample(offC(-24), 112)
        .filter(([, y]) => y > -20 && y < 740)
        .map(([x, y]) => [x, y, 7.5]);
      S.blue.dots(R, bolts);
      S.same(c_INKS, (sep) =>
        sep.dots(
          R,
          bolts.map(([x, y]) => [x - 2, y - 2, 2.4]),
          { erase: true },
        ),
      );
      const dxs = [];
      for (let x = 100; x < xOn(curve, 690) - 56; x += 23) dxs.push(x);
      let HIT = 0;
      dxs.forEach((x, i) => {
        if (Math.abs(x - 612) < Math.abs(dxs[HIT] - 612)) HIT = i;
      });
      const hx = dxs[HIT],
        hy = 688;
      c_ko(S, R, oval(hx, 748, 11, 24, 0, 20), ['pink']);
      const hitch = offC(-42);
      const topAt = (x0, y0, lean) => {
        const l = Math.hypot(lean, 1),
          dx = lean / l,
          dy = -1 / l;
        let x = x0,
          y = y0;
        for (let k = 0; k < 600; k++) {
          const nx = x + dx * 4,
            ny = y + dy * 4;
          if (ny < -110 || nx > xOn(hitch, ny) || nx < 76) break;
          x = nx;
          y = ny;
        }
        return [x, y];
      };
      const strokeAll = (segs, lw, dx, dy, seed) => (c) => {
        const r = Rng(seed);
        c.lineCap = 'round';
        for (const [a, b] of segs) {
          c.lineWidth = lw * (0.85 + r.f() * 0.3);
          c.beginPath();
          c.moveTo(a[0] + dx, a[1] + dy);
          c.quadraticCurveTo(
            (a[0] + b[0]) / 2 + dx + r.s() * 1.4,
            (a[1] + b[1]) / 2 + dy,
            b[0] + dx,
            b[1] + dy,
          );
          c.stroke();
        }
      };
      const tre = [];
      {
        let x = 404,
          k = 0;
        while (x < xOn(hitch, 876) - 6) {
          tre.push([[x, 876], topAt(x, 876, LEAN)]);
          x += k++ % 3 === 2 ? 15 : 7.5;
        }
      }
      S.blue.raw(strokeAll(tre, 1.3, 3.2, 2, 12));
      S.same(c_INKS, (sep) => sep.raw(strokeAll(tre, 2.4, 0, 0, 11), { erase: true }));
      S.blue.dots(
        R,
        tre.map(([, b]) => [b[0], b[1], 3.2]),
      );
      const bass = [];
      for (let x = 96; x < 380; x += 23) bass.push([[x, 876], topAt(x, 876, 0.2)]);
      S.blue.raw(strokeAll(bass, 3, 7, 4, 13));
      S.blue.raw(strokeAll(bass, 9, 0, 0, 14), { erase: true });
      S.same(['pink', 'yellow'], (sep) => sep.raw(strokeAll(bass, 8, 0, 0, 14)));
      S.blue.raw(strokeAll(bass, 2.2, 2.6, 0, 15));
      S.same(c_INKS, (sep) => sep.raw(strokeAll(bass, 1.6, -2, 0, 16), { erase: true }));
      S.blue.dots(
        R,
        bass.map(([, b]) => [b[0], b[1], 4.6]),
      );
      const xr = (y) => xOn(curve, y) - 18;
      S.blue.line(
        R,
        [
          [64, 820],
          [xr(820), 820],
        ],
        { w: 6, tin: 0, tout: 0 },
      );
      S.same(['pink', 'yellow'], (sep, r) =>
        sep.fill(
          r,
          [
            [64, 794],
            [xr(794), 794],
            [xr(814), 814],
            [64, 814],
          ],
          { rough: 0.6 },
        ),
      );
      S.blue.fill(
        R,
        [
          [64, 794],
          [xr(794), 794],
          [xr(814), 814],
          [64, 814],
        ],
        { erase: true, rough: 0.6 },
      );
      S.same(c_INKS, (sep, r) =>
        sep.line(
          r,
          [
            [70, 798],
            [xr(798), 798],
          ],
          { w: 3, erase: true, dry: 0.4, tin: 0, tout: 0 },
        ),
      );
      const pins = [];
      for (let row = 0; row < 3; row++) {
        const y = 836 + row * 20;
        for (let x = 84 + row * 8; x < xr(y) - 6; x += 17) pins.push([x + R.s(), y, 5.4]);
      }
      S.blue.dots(R, pins);
      S.same(c_INKS, (sep) =>
        sep.dots(
          R,
          pins.map(([x, y]) => [x - 1.8, y - 1.8, 1.9]),
          { erase: true },
        ),
      );
      const felt = [],
        heads = [],
        shade = [],
        shine = [];
      dxs.forEach((x, i) => {
        const L = i === HIT ? -52 : 0;
        felt.push(rect(x - 8.5, 712 + L, 17, 64));
        heads.push(rect(x - 8.5, 694 + L, 17, 20));
        shade.push(rect(x - 3.5, 700 + L + 14, 17, 68));
        shine.push(rect(x - 5, 720 + L, 2.6, 48));
      });
      for (const P of shade) S.blue.tint(R, P, 0.7, { cell: 5 });
      S.same(c_INKS, (sep, r) => sep.fillMany(r, felt));
      S.same(c_INKS, (sep, r) => sep.fillMany(r, heads, { erase: true }));
      S.yellow.fillMany(R, heads);
      S.pink.fillMany(
        R,
        heads.map(([[x, y]]) => rect(x, y + 14, 17, 6)),
      );
      S.same(c_INKS, (sep, r) => sep.fillMany(r, shine, { erase: true }));
      const rimP = offC(-4).concat(offC(84).reverse());
      S.same(c_INKS, (sep, r) => {
        sep.fill(r, rimP);
        sep.fill(r, rect(-60, -100, 124, 1060));
      });
      S.same(c_INKS, (sep, r) => {
        sep.line(r, offC(42), { w: 7, erase: true, dry: 0.6, tin: 0.2, tout: 0.2 });
        sep.line(
          r,
          [
            [28, -60],
            [30, 900],
          ],
          { w: 5, erase: true, dry: 0.6 },
        );
      });
      S.pink.line(R, offC(66), { w: 3, erase: true, dry: 0.5 });
      for (const [r0, w] of [
        [66, 11],
        [144, 10],
        [238, 9],
        [350, 8],
        [486, 7],
        [646, 6],
        [830, 5],
      ]) {
        S.same(c_INKS, (sep, r) =>
          sep.ring(r, hx, hy, r0, {
            a0: Math.PI + 0.1,
            span: Math.PI - 0.2,
            w,
            erase: true,
            tin: 0.15,
            tout: 0.15,
          }),
        );
      }
      S.same(c_INKS, (sep, r) =>
        sep.fill(
          r,
          [
            [-60, KT],
            [1140, KT],
            [1140, 1140],
            [-60, 1140],
          ],
          { erase: true, rough: 0 },
        ),
      );
      S.same(c_INKS, (sep, r) =>
        sep.fill(
          r,
          [
            [-60, 898],
            [1140, 890],
            [1140, KT + 2],
            [-60, KT + 2],
          ],
          { rough: 1.5 },
        ),
      );
      S.same(c_INKS, (sep, r) =>
        sep.line(
          r,
          [
            [-40, 906],
            [1120, 899],
          ],
          { w: 4, erase: true, dry: 0.55, tin: 0, tout: 0 },
        ),
      );
      S.blue.tint(R, rect(-60, KT, 1200, 28), toneLin(0, KT, 0, KT + 28, 0.6, 0), { cell: 6 });
      const KW = 47,
        K0 = -12,
        pressed = Math.floor((hx - K0) / KW);
      S.blue.tint(R, rect(K0 + pressed * KW + 2, KT, KW - 4, 200), 0.3, { cell: 6 });
      for (let i = 0; i <= 24; i++)
        S.blue.line(
          R,
          [
            [K0 + i * KW, KT + 2],
            [K0 + i * KW + 0.5, 1110],
          ],
          { w: 2.6, tin: 0, tout: 0 },
        );
      for (let i = -1; i <= 23; i++) {
        const note = (((i + 3) % 7) + 7) % 7;
        if (![0, 1, 3, 4, 5].includes(note)) continue;
        const x = K0 + (i + 1) * KW;
        S.same(c_INKS, (sep, r) => sep.fill(r, rect(x - 13, KT - 2, 26, 98), { rough: 0.8 }));
        S.same(c_INKS, (sep, r) =>
          sep.line(
            r,
            [
              [x - 6, KT + 12],
              [x - 5, KT + 86],
            ],
            { w: 3, erase: true, dry: 0.35, tin: 0.1, tout: 0.3 },
          ),
        );
      }
    },
  );
  plate(
    'record',
    {
      about: 'a record spinning on a turntable seen from above, grooves shining, the tonearm down',
      mood: 'calm',
    },
    (S, R) => {
      const RX = 450,
        RY = 590,
        RR = 448;
      S.yellow.flood();
      S.blue.tint(R, FULL, toneLin(0, 0, LW, LH, 0.34, 0.5), { cell: 9 });
      S.blue.crayon(R, FULL, { angle: 0, v: 0.22, sp: 8, w: 1.6 });
      S.pink.tint(R, circ(RX + 26, RY + 30, RR + 22, 90), 0.75, { cell: 8 });
      const rim = circ(RX, RY, RR + 22, 110);
      c_ko(S, R, rim, []);
      S.blue.tint(R, rim, 0.18, { cell: 6 });
      const strobe = [];
      for (let row = 0; row < 2; row++)
        for (let k = 0; k < 150; k++) {
          const a = (k / 150) * TAU,
            r0 = RR + 8 + row * 8;
          strobe.push([RX + Math.cos(a) * r0, RY + Math.sin(a) * r0, 2.6]);
        }
      S.blue.dots(R, strobe);
      S.blue.ring(R, RX, RY, RR + 22, { w: 3.5, over: 0.02 });
      const disc = circ(RX, RY, RR, 110);
      S.same(c_INKS, (sep, r) => sep.fill(r, disc, { rough: 0.6 }));
      const TH = -0.85;
      S.pink.raw(
        (c) => {
          const r = Rng(31);
          for (let rr = 165; rr < RR - 6; rr += 3.3) {
            c.lineWidth = 0.7 + r.f() * 0.4;
            c.beginPath();
            c.arc(RX, RY, rr + r.s() * 0.4, 0, TAU);
            c.stroke();
          }
        },
        { erase: true },
      );
      const sheen = (c, core) => {
        const r = Rng(57);
        for (let rr = 165; rr < RR - 6; rr += 3.3) {
          const k = (rr - 165) / (RR - 165);
          for (const base of [TH, TH + Math.PI]) {
            let sp = (0.07 + 0.22 * k) * (0.88 + 0.24 * noise(rr * 8e-3, base, 3));
            if (core) sp *= 0.38;
            c.lineWidth = core ? 1.1 + r.f() * 0.5 : 2 + r.f() * 0.5;
            c.beginPath();
            c.arc(RX, RY, rr, base - sp, base + sp);
            c.stroke();
            if (!core) {
              c.lineWidth = 0.9;
              c.beginPath();
              c.arc(RX, RY, rr, base - sp * 1.7, base + sp * 1.25);
              c.stroke();
            }
          }
        }
      };
      S.same(['blue', 'pink'], (sep) => sep.raw((c) => sheen(c, false), { erase: true }));
      S.yellow.raw((c) => sheen(c, true), { erase: true });
      for (const base of [TH, TH + Math.PI])
        for (const [d, w] of [
          [-0.05, 9],
          [0.03, 6],
          [0.1, 4],
        ])
          S.same(['blue', 'pink'], (sep, r) =>
            sep.line(
              r,
              [
                [RX + Math.cos(base + d) * 180, RY + Math.sin(base + d) * 180],
                [RX + Math.cos(base + d * 1.6) * (RR - 16), RY + Math.sin(base + d * 1.6) * (RR - 16)],
              ],
              { w, erase: true, dry: 0.7, tin: 0.3, tout: 0.3 },
            ),
          );
      for (const rr of [262, 338, 404]) S.blue.ring(R, RX, RY, rr, { w: 2, erase: true, over: 0.02 });
      const label = circ(RX, RY, 150, 60);
      c_ko(S, R, label, ['pink']);
      S.pink.ring(R, RX, RY, 112, { w: 9, erase: true });
      S.yellow.fill(R, circ(RX, RY, 108, 48));
      S.pink.fill(R, circ(RX, RY, 60, 40), { erase: true });
      for (let k = 0; k < 3; k++) {
        const a0 = (k / 3) * TAU - 0.15;
        S.blue.line(R, arc(RX, RY, 84, 84, a0, a0 + 1.3, 16), {
          w: 16,
          tin: 0.05,
          tout: 0.9,
          dry: 0.3,
        });
      }
      for (const rr of [128, 138]) S.blue.ring(R, RX, RY, rr, { a0: 2, span: 2.2, w: 3, tout: 0.6 });
      S.same(c_INKS, (sep, r) => sep.fill(r, circ(RX, RY, 16, 20), { erase: true, rough: 0 }));
      S.blue.ring(R, RX, RY, 16, { w: 3 });
      for (const [rr, a0] of [
        [RR - 20, 1.2],
        [RR - 38, 1.5],
        [RR - 28, 4.4],
      ])
        S.same(['blue', 'pink'], (sep, r) =>
          sep.ring(r, RX, RY, rr, { a0, span: 0.9, w: 4, erase: true, tin: 0.7, tout: 0.2 }),
        );
      const PX = 905,
        PY = 205;
      const arm = smooth(
        [
          [PX, PY],
          [898, 390],
          [862, 560],
          [800, 690],
          [748, 752],
        ],
        false,
        3,
      );
      const armP = ribbon(arm, 11, 4);
      S.pink.tint(
        R,
        armP.map(([x, y]) => [x + 24, y + 28]),
        0.8,
        { cell: 7 },
      );
      c_ko(S, R, armP, []);
      S.blue.tint(
        R,
        ribbon(
          arm.map(([x, y]) => [x + 5, y + 2]),
          5,
          4,
        ),
        0.45,
        { cell: 5 },
      );
      S.blue.line(R, c_closed(armP), { w: 3, tin: 0, tout: 0 });
      const hs0 = along(arm, 1),
        ha = hs0.a;
      const head = turn(rect(hs0.x - 20, hs0.y - 30, 40, 70), hs0.x, hs0.y, ha - Math.PI / 2);
      S.pink.tint(
        R,
        head.map(([x, y]) => [x + 20, y + 24]),
        0.8,
        { cell: 7 },
      );
      c_ko(S, R, head, ['blue']);
      S.blue.fill(R, turn(rect(hs0.x - 12, hs0.y + 18, 24, 30), hs0.x, hs0.y, ha - Math.PI / 2), {
        erase: true,
      });
      S.blue.line(
        R,
        turn(
          [
            [hs0.x + 20, hs0.y + 10],
            [hs0.x + 58, hs0.y + 18],
          ],
          hs0.x,
          hs0.y,
          ha - Math.PI / 2,
        ),
        { w: 6 },
      );
      const CWX = PX + 12,
        CWY = PY - 110;
      S.pink.tint(R, circ(CWX + 20, CWY + 24, 50, 32), 0.8, { cell: 7 });
      S.same(c_INKS, (sep, r) => {
        sep.line(
          r,
          [
            [PX, PY - 40],
            [CWX, CWY],
          ],
          { w: 22, tin: 0, tout: 0 },
        );
        sep.fill(r, circ(CWX, CWY, 50, 40));
      });
      S.same(['blue', 'pink'], (sep, r) => {
        sep.ring(r, CWX, CWY, 30, { w: 3, erase: true, a0: 2.4, span: 2.6 });
        sep.line(r, arc(CWX, CWY, 42, 42, 3.3, 4.6, 10), { w: 6, erase: true, dry: 0.4 });
      });
      S.pink.tint(R, circ(PX + 20, PY + 24, 72, 40), 0.8, { cell: 7 });
      c_ko(S, R, circ(PX, PY, 72, 48), []);
      S.blue.tint(R, circ(PX, PY, 72, 48), toneLin(PX - 60, PY - 60, PX + 60, PY + 60, 0, 0.6), {
        cell: 6,
      });
      S.blue.ring(R, PX, PY, 72, { w: 4 });
      S.blue.ring(R, PX, PY, 40, { w: 3 });
      S.blue.dot(R, PX, PY, 14);
      for (const [x, y, on] of [
        [900, 960, 1],
        [990, 960, 0],
        [110, 1e3, 0],
      ]) {
        S.pink.tint(R, circ(x + 8, y + 10, 30, 24), 0.8, { cell: 6 });
        c_ko(S, R, circ(x, y, 30, 24), on ? ['pink'] : []);
        S.blue.ring(R, x, y, 30, { w: 3.5 });
      }
    },
  );
  plate(
    'telephone',
    { about: 'an old rotary telephone ringing, the handset jumping off its cradle', mood: 'wild' },
    (S, R) => {
      S.pink.flood();
      for (let k = 0; k < 16; k++) {
        const a0 = (k / 16) * TAU + 0.15,
          a1 = a0 + TAU / 34;
        const P = [
          [540, 560],
          [540 + Math.cos(a0) * 1200, 560 + Math.sin(a0) * 1200],
          [540 + Math.cos(a1) * 1200, 560 + Math.sin(a1) * 1200],
        ];
        S.yellow.tint(R, P, toneRad(540, 560, 120, 900, 0.15, 0.75), { cell: 11 });
      }
      const HX = 540,
        HY = 372,
        HT = -0.15;
      for (const [r0, w] of [
        [350, 13],
        [462, 11],
        [596, 9],
        [752, 7],
      ])
        S.same(['pink', 'yellow'], (sep, r) =>
          sep.ring(r, HX, HY, r0, {
            w,
            erase: true,
            a0: Math.PI / 2 + 0.75,
            span: TAU - 1.5,
            tin: 0.06,
            tout: 0.06,
          }),
        );
      const table = [
        [-60, 925],
        [LW + 60, 915],
        [LW + 60, LH + 60],
        [-60, LH + 60],
      ];
      S.yellow.fill(R, table);
      S.blue.line(
        R,
        [
          [-40, 925],
          [LW + 40, 915],
        ],
        { w: 5, tin: 0, tout: 0 },
      );
      S.blue.tint(R, oval(560, 958, 470, 30), 0.28, { cell: 8 });
      const body = smooth(
        [
          [160, 950],
          [196, 760],
          [262, 640],
          [350, 598],
          [730, 598],
          [818, 640],
          [884, 760],
          [920, 950],
        ],
        true,
        3,
      );
      c_ko(S, R, body, ['blue'], { rough: 2.5 });
      S.pink.crayon(R, body, {
        v: (x, y) => clamp((x - 520) / 340) * 0.95 + clamp((y - 880) / 80) * 0.5,
        angle: -1.1,
        sp: 4,
        w: 2.6,
      });
      S.blue.line(
        R,
        [
          [222, 900],
          [240, 770],
          [292, 672],
          [370, 636],
          [520, 628],
        ],
        { w: 16, erase: true, dry: 0.6, tin: 0.1, tout: 0.6 },
      );
      S.blue.line(
        R,
        [
          [180, 935],
          [900, 935],
        ],
        { w: 4, erase: true, dry: 0.5 },
      );
      for (const x of [390, 690]) {
        const P = smooth(
          [
            [x - 44, 612],
            [x - 36, 538],
            [x - 16, 530],
            [x - 12, 566],
            [x + 12, 566],
            [x + 16, 530],
            [x + 36, 538],
            [x + 44, 612],
          ],
          true,
          1,
        );
        c_ko(S, R, P, ['blue']);
        S.blue.line(
          R,
          [
            [x - 32, 600],
            [x - 28, 548],
          ],
          { w: 5, erase: true, dry: 0.3 },
        );
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.fill(r, rect(x - 9, 548, 18, 28), { erase: true, rough: 0 }),
        );
        S.blue.line(R, c_closed(rect(x - 9, 548, 18, 28)), { w: 2.5, tin: 0, tout: 0 });
      }
      const DX = 540,
        DY = 782;
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.fill(r, circ(DX, DY, 164, 60), { erase: true, rough: 0 }),
      );
      S.yellow.ring(R, DX, DY, 157, { w: 13, tin: 0, tout: 0 });
      S.blue.fill(R, circ(DX, DY, 146, 60));
      const holes = [];
      for (let k = 0; k < 10; k++) {
        const a = 0.95 - k * 0.49;
        holes.push([DX + Math.cos(a) * 102, DY + Math.sin(a) * 102, 26]);
      }
      S.blue.dots(R, holes, { erase: true });
      S.pink.dots(
        R,
        holes.map(([x, y]) => [x + 3, y + 5, 7]),
      );
      S.blue.fill(R, circ(DX, DY, 50, 30), { erase: true });
      S.pink.dot(R, DX, DY, 20);
      S.blue.ring(R, DX, DY, 50, { w: 4 });
      S.blue.ring(R, DX, DY, 165, { w: 5 });
      S.blue.line(R, arc(DX, DY, 150, 150, -2.6, -1.3, 16), { w: 6, erase: true, dry: 0.5 });
      S.blue.line(
        R,
        [
          [DX + Math.cos(1.42) * 120, DY + Math.sin(1.42) * 120],
          [DX + Math.cos(1.42) * 176, DY + Math.sin(1.42) * 176],
        ],
        { w: 9, tin: 0, tout: 0.2 },
      );
      const H = (P) =>
        turn(
          P.map(([u, v]) => [HX + u, HY + v]),
          HX,
          HY,
          HT,
        );
      const handle = H(
        ribbon(
          smooth(
            [
              [-262, 44],
              [-150, -6],
              [0, -24],
              [150, -6],
              [262, 44],
            ],
            false,
            2,
          ),
          34,
          5,
        ),
      );
      const cup = (u) =>
        H(
          smooth(
            [
              [u - 98, 104],
              [u - 84, 30],
              [u - 40, 4],
              [u + 40, 4],
              [u + 84, 30],
              [u + 98, 104],
              [u + 40, 116],
              [u - 40, 116],
            ],
            true,
            2,
          ),
        );
      const parts = [handle, cup(-280), cup(280)];
      for (const u of [-280, 280])
        for (let k = -1; k <= 1; k++) {
          const p = H([[u + k * 50, 150]])[0];
          S.blue.line(
            R,
            [
              [p[0], p[1] + 10],
              [p[0], p[1] + 44 + (1 - Math.abs(k)) * 20],
            ],
            { w: 7, tin: 0.2, tout: 0.5 },
          );
        }
      for (const P of parts) {
        S.pink.line(
          R,
          c_closed(P).map(([x, y]) => [x - 20, y - 18]),
          { w: 7, erase: true, tin: 0, tout: 0 },
        );
        S.pink.line(
          R,
          c_closed(P).map(([x, y]) => [x - 40, y - 36]),
          { w: 3.5, erase: true, tin: 0, tout: 0, dry: 0.5 },
        );
      }
      S.same(['pink', 'yellow'], (sep, r) => {
        for (const P of parts) sep.fill(r, P, { erase: true, rough: 0 });
      });
      S.blue.fill(R, parts[0]);
      S.blue.fill(R, parts[1]);
      S.blue.fill(R, parts[2]);
      for (const P of parts)
        S.pink.tint(R, P, (x, y) => clamp((y - (HY + 20 + (x - HX) * Math.tan(HT))) / 90) * 0.9, {
          cell: 8,
        });
      S.blue.line(
        R,
        H(
          smooth(
            [
              [-250, 18],
              [-150, -26],
              [0, -44],
              [150, -26],
              [236, 12],
            ],
            false,
            2,
          ),
        ),
        { w: 12, erase: true, dry: 0.55, tin: 0.2, tout: 0.3 },
      );
      for (const u of [-280, 280])
        S.blue.line(
          R,
          H([
            [u - 70, 34],
            [u - 20, 14],
            [u + 40, 16],
          ]),
          { w: 8, erase: true, dry: 0.4 },
        );
      const cs = resample(
        smooth([H([[-300, 112]])[0], [150, 560], [90, 700], [110, 840], [180, 880]], false, 3),
        2,
      );
      const coil = [];
      let th = 0;
      for (let i = 0; i < cs.length; i++) {
        const A = cs[Math.max(0, i - 1)],
          B = cs[Math.min(cs.length - 1, i + 1)],
          dx = B[0] - A[0],
          dy = B[1] - A[1],
          l = Math.hypot(dx, dy) || 1;
        th += (TAU * 2) / 26;
        coil.push([
          cs[i][0] - (dy / l) * Math.cos(th) * 18 + (dx / l) * Math.sin(th) * 10,
          cs[i][1] + (dx / l) * Math.cos(th) * 18 + (dy / l) * Math.sin(th) * 10,
        ]);
      }
      S.blue.line(R, coil, { w: 7, tin: 0.02, tout: 0.02 });
    },
  );
  plate(
    'radio',
    {
      about: 'an old valve radio glowing on a table at night, music pouring out of it in waves',
      mood: 'night',
    },
    (S, R) => {
      const RC = 476,
        TY = 978;
      S.blue.flood();
      S.pink.tint(R, FULL, toneRad(RC, 620, 150, 950, 1, 0.45, E.io), { cell: 10 });
      S.blue.tint(R, FULL, toneRad(RC, 620, 180, 620, 0.62, 0, E.io), { erase: true, cell: 10 });
      const stars = [];
      for (let i = 0; i < 70; i++) {
        const x = R.r(10, 1070),
          y = R.r(10, 800);
        if (Math.hypot(x - RC, y - 620) > 540) stars.push([x, y, R.r(1.5, 3.8)]);
      }
      S.same(['blue', 'pink'], (sep, r) => sep.dots(r, stars, { erase: true }));
      const WX = RC,
        WY = 580;
      const segs = (a0, a1) => {
        const out = [];
        let a = a0 + R.r(0, 0.3);
        while (a < a1) {
          const L = R.r(0.4, 1.1),
            g = R.r(0.06, 0.24);
          out.push([a, Math.min(a1, a + L)]);
          a += L + g;
        }
        return out;
      };
      [
        [330, 17, 6, 1],
        [450, 15, 10, 0],
        [590, 13, 16, 1],
        [750, 12, 22, 0],
        [930, 10, 28, 1],
        [1130, 9, 34, 0],
      ].forEach(([r0, w, A, dbl], k) => {
        const f = 5 + k * 1.3,
          ph = R.r(0, TAU);
        const band = (s0, s1, sh, am = 1) => {
          const pts = [],
            n = Math.max(8, Math.round(((s1 - s0) * r0) / 9));
          for (let i = 0; i <= n; i++) {
            const a = s0 + ((s1 - s0) * i) / n,
              rr = r0 + A * am * Math.sin(a * f + ph + sh) * (0.65 + 0.35 * Math.sin(a * 2.3 + k));
            pts.push([WX + Math.cos(a) * rr, WY + Math.sin(a) * rr]);
          }
          return pts;
        };
        for (const [s0, s1] of segs(-Math.PI - 0.45, 0.45)) {
          const pts = band(s0, s1, 0);
          S.same(['blue', 'pink'], (sep, r) =>
            sep.line(r, pts, { w: w + 6, erase: true, tin: 0.12, tout: 0.12, press: 0.6 }),
          );
          S.yellow.line(R, pts, { w, tin: 0.12, tout: 0.12, dry: 0.35, press: 0.6 });
        }
        if (dbl)
          for (const [s0, s1] of segs(-Math.PI + 0.1, -0.2)) {
            if (R.p(0.3)) continue;
            const pts = band(s0, s1, Math.PI, 2.6);
            S.same(['blue', 'pink'], (sep, r) =>
              sep.line(r, pts, { w: w + 5, erase: true, tin: 0.15, tout: 0.15 }),
            );
            S.same(['pink', 'yellow'], (sep, r) =>
              sep.line(r, pts, { w: w * 0.9, tin: 0.15, tout: 0.15, dry: 0.2, press: 0.7 }),
            );
          }
      });
      const table = [
        [-60, TY],
        [LW + 60, TY - 4],
        [LW + 60, LH + 60],
        [-60, LH + 60],
      ];
      S.same(c_INKS, (sep, r) => sep.fill(r, table, { erase: true, rough: 0 }));
      S.pink.fill(R, table, { rough: 0 });
      S.blue.tint(R, table, toneRad(RC + 40, TY + 30, 60, 620, 0.35, 0.92, E.io), { cell: 9 });
      S.yellow.tint(R, table, toneRad(RC + 40, TY + 20, 0, 380, 0.8, 0, E.io), { cell: 9 });
      S.same(c_INKS, (sep, r) =>
        sep.line(
          r,
          [
            [-40, TY + 4],
            [LW + 40, TY],
          ],
          { w: 4, erase: true, dry: 0.5, tin: 0, tout: 0 },
        ),
      );
      const archL = smooth(
        [
          [RC - 214, 720],
          [RC - 214, 600],
          [RC - 196, 440],
          [RC - 118, 340],
          [RC, 292],
          [RC + 118, 340],
          [RC + 196, 440],
          [RC + 214, 600],
          [RC + 214, 720],
        ],
        false,
        3,
      );
      const front = [[RC - 214, 944]].concat(archL, [[RC + 214, 944]]);
      const half = archL.filter(([x]) => x >= RC - 30).concat([[RC + 214, 944]]),
        D = [46, -28];
      const sideP = half.concat(
        half
          .slice()
          .reverse()
          .map(([x, y]) => [x + D[0], y + D[1]]),
      );
      const box = (x0, x1, y0, y1) => {
        const topF = [
          [x0, y0],
          [x1, y0],
          [x1 + D[0], y0 + D[1]],
          [x0 + D[0], y0 + D[1]],
        ];
        const sideF = [
          [x1, y0],
          [x1 + D[0], y0 + D[1]],
          [x1 + D[0], y1 + D[1]],
          [x1, y1],
        ];
        const frontF = rect(x0, y0, x1 - x0, y1 - y0);
        for (const [P, v] of [
          [topF, 0.3],
          [sideF, 0.92],
          [frontF, 0.7],
        ]) {
          c_ko(S, R, P, ['pink', 'yellow'], { rough: 0.5 });
          S.blue.tint(R, P, v, { cell: 6 });
        }
        S.same(['blue', 'pink'], (sep, r) => {
          for (const P of [topF, sideF, frontF]) sep.line(r, c_closed(P), { w: 4, tin: 0, tout: 0 });
        });
        S.same(c_INKS, (sep, r) =>
          sep.line(
            r,
            [
              [x0 + 4, y0 + 3],
              [x1 - 4, y0 + 3],
            ],
            { w: 3, erase: true, dry: 0.45, tin: 0, tout: 0 },
          ),
        );
      };
      box(RC - 250, RC + 250, 956, 984);
      box(RC - 232, RC + 232, 934, 956);
      c_ko(S, R, sideP, ['pink', 'yellow']);
      S.blue.tint(R, sideP, 0.72, { cell: 8 });
      S.blue.crayon(R, sideP, { angle: Math.PI / 2, v: 0.3, sp: 6, w: 1.6 });
      S.same(['blue', 'pink'], (sep, r) => sep.line(r, c_closed(sideP), { w: 8, tin: 0, tout: 0 }));
      c_ko(S, R, front, ['pink', 'yellow']);
      S.blue.tint(
        R,
        front,
        (x, y) =>
          inv(RC - 120, RC - 214, x) * 0.55 +
          inv(RC + 120, RC + 214, x) * 0.35 +
          inv(880, 944, y) * 0.35 +
          0.06,
        { cell: 8 },
      );
      S.blue.crayon(R, front, { angle: Math.PI / 2 + 0.02, v: 0.18, sp: 8, w: 1.5 });
      S.pink.tint(R, front, toneRad(RC, 600, 60, 300, 0.5, 0), { erase: true, cell: 8 });
      S.pink.line(
        R,
        [
          [RC - 190, 920],
          [RC - 190, 610],
          [RC - 172, 470],
          [RC - 112, 382],
        ],
        { w: 12, erase: true, dry: 0.6, tin: 0.1, tout: 0.5 },
      );
      for (const x of [RC - 174, RC + 174]) {
        S.blue.tint(R, rect(x - 16, 600, 32, 336), 0.5, { cell: 7 });
        for (const d of [-16, 16])
          S.blue.line(
            R,
            [
              [x + d, 600],
              [x + d, 936],
            ],
            { w: 3, tin: 0, tout: 0 },
          );
        S.pink.line(
          R,
          [
            [x - 6, 620],
            [x - 6, 920],
          ],
          { w: 4, erase: true, dry: 0.5 },
        );
      }
      S.blue.line(
        R,
        c_off(front, -30).filter((p) => p[1] < 600),
        { w: 4, tin: 0.02, tout: 0.02 },
      );
      const grille = [[RC - 140, 690]].concat(
        smooth(
          [
            [RC - 140, 540],
            [RC - 114, 452],
            [RC - 50, 402],
            [RC, 388],
            [RC + 50, 402],
            [RC + 114, 452],
            [RC + 140, 540],
          ],
          false,
          3,
        ),
        [[RC + 140, 690]],
      );
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, grille, { erase: true, rough: 0 }));
      S.pink.tint(R, grille, toneRad(RC, 600, 30, 280, 0.05, 0.8, E.io), { cell: 7 });
      S.pink.hatch(R, grille, { angle: 0.78, sp: 6, w: 1.1, cross: 0, crossAngle: Math.PI / 2 });
      const hub = [RC, 690];
      const toEdge = (a) => {
        let d = 60;
        while (d < 600) {
          if (!inside(grille, hub[0] + Math.cos(a) * d, hub[1] + Math.sin(a) * d)) break;
          d += 5;
        }
        return d + 6;
      };
      S.same(['blue', 'pink'], (sep, r) => {
        for (let k = 0; k < 8; k++) {
          const a = Math.PI + 0.2 + (k / 7) * (Math.PI - 0.4),
            d = toEdge(a);
          sep.line(
            r,
            [
              [hub[0] + Math.cos(a) * 50, hub[1] + Math.sin(a) * 50],
              [hub[0] + Math.cos(a) * d, hub[1] + Math.sin(a) * d],
            ],
            { w: 14, tin: 0.25, tout: 0 },
          );
        }
        sep.fill(r, arc(RC, 696, 66, 58, Math.PI, TAU, 20));
        sep.line(r, c_closed(grille), { w: 16, tin: 0, tout: 0 });
      });
      S.blue.line(R, arc(RC, 696, 46, 40, Math.PI + 0.5, Math.PI + 1.5, 10), {
        w: 5,
        erase: true,
        dry: 0.3,
      });
      const DYd = 778,
        dial = smooth(rect(RC - 132, DYd - 24, 264, 48), true, 1);
      S.pink.tint(R, oval(RC, DYd, 210, 80), toneRad(RC, DYd, 60, 210, 0.8, 0), {
        erase: true,
        cell: 7,
      });
      S.blue.tint(R, oval(RC, DYd, 210, 80), toneRad(RC, DYd, 60, 210, 0.45, 0), {
        erase: true,
        cell: 7,
      });
      c_ko(S, R, dial, ['yellow'], { rough: 0.6 });
      S.pink.tint(R, dial, (x, y) => clamp(Math.abs(x - RC) / 132 - 0.5) * 1.3, { cell: 6 });
      for (let k = 0; k <= 22; k++) {
        const x = RC - 116 + (k * 232) / 22,
          l = k % 4 ? 7 : 14;
        S.blue.line(
          R,
          [
            [x, DYd - 19],
            [x, DYd - 19 + l],
          ],
          { w: 2.2, tin: 0, tout: 0 },
        );
      }
      S.pink.line(
        R,
        [
          [RC + 40, DYd - 22],
          [RC + 41, DYd + 22],
        ],
        { w: 5, tin: 0, tout: 0 },
      );
      S.same(['blue', 'pink'], (sep, r) => sep.line(r, c_closed(dial), { w: 7, tin: 0, tout: 0 }));
      for (const x of [RC - 100, RC, RC + 100]) {
        S.blue.tint(R, circ(x + 5, 878, 22, 20), 0.9, { cell: 5 });
        S.same(c_INKS, (sep, r) => sep.fill(r, circ(x, 872, 20, 24)));
        S.same(c_INKS, (sep, r) =>
          sep.line(r, arc(x, 872, 12, 12, 3.5, 5.2, 8), { w: 4, erase: true, dry: 0.3 }),
        );
      }
      S.same(['blue', 'pink'], (sep, r) => sep.line(r, c_closed(front), { w: 11, tin: 0, tout: 0 }));
      S.pink.line(
        R,
        c_off(front, -8).filter((p) => p[1] < 700 && p[0] < RC),
        { w: 3, erase: true, dry: 0.5 },
      );
    },
  );
  plate(
    'kettle',
    {
      about: 'a red enamel kettle whistling on a gas ring, steam billowing up the tiled wall',
      mood: 'warm',
    },
    (S, R) => {
      const TS = 136,
        GX = -24,
        GY = -40;
      S.blue.tint(
        R,
        FULL,
        (x, y) => 0.36 + (ih(Math.floor((x - GX) / TS), Math.floor((y - GY) / TS), 3) - 0.5) * 0.12,
        { cell: 9 },
      );
      for (let k = 0; k < 9; k++) {
        S.same(['blue', 'yellow'], (sep, r) => {
          sep.line(
            r,
            [
              [GX + k * TS, -60],
              [GX + k * TS + 3, 1140],
            ],
            { w: 7, erase: true, tin: 0, tout: 0 },
          );
          sep.line(
            r,
            [
              [-60, GY + k * TS],
              [1140, GY + k * TS + 3],
            ],
            { w: 7, erase: true, tin: 0, tout: 0 },
          );
        });
      }
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 7; j++)
          if (R.p(0.5)) {
            const x = GX + i * TS + 22,
              y = GY + j * TS + 24;
            S.blue.line(
              R,
              [
                [x, y + 30],
                [x + 30, y],
              ],
              { w: 6, erase: true, dry: 0.3 },
            );
          }
      const KX = 600,
        BOT = 832;
      const bodyAt = (dx, dy) =>
        smooth(
          [
            [KX - 290 + dx, BOT + dy],
            [KX - 300 + dx, BOT - 62 + dy],
            [KX - 275 + dx, BOT - 162 + dy],
            [KX - 215 + dx, BOT - 276 + dy],
            [KX - 150 + dx, BOT - 329 + dy],
            [KX + 150 + dx, BOT - 329 + dy],
            [KX + 215 + dx, BOT - 276 + dy],
            [KX + 275 + dx, BOT - 162 + dy],
            [KX + 300 + dx, BOT - 62 + dy],
            [KX + 290 + dx, BOT + dy],
          ],
          true,
          2,
        );
      S.blue.tint(R, bodyAt(56, -14), 0.6, { cell: 9 });
      S.pink.tint(R, bodyAt(56, -14), 0.2, { cell: 9 });
      const stove = [
        [-60, 880],
        [LW + 60, 872],
        [LW + 60, LH + 60],
        [-60, LH + 60],
      ];
      S.same(c_INKS, (sep, r) => sep.fill(r, stove));
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(
          r,
          [
            [-40, 888],
            [LW + 40, 880],
          ],
          { w: 5, erase: true, dry: 0.35, tin: 0, tout: 0 },
        ),
      );
      for (const [x0, x1] of [
        [40, 260],
        [930, 1060],
      ])
        S.blue.line(
          R,
          [
            [x0, 945],
            [x1, 940],
          ],
          { w: 4, erase: true, dry: 0.5 },
        );
      for (let i = 0; i < 15; i++) {
        const t = i / 14,
          x = KX - 270 + t * 540,
          h = (44 + Math.sin(t * Math.PI) * 16) * (0.72 + 0.58 * noise(i * 1.7, 3, 41)),
          lean = (t - 0.5) * 120 * (0.3 + Math.abs(t - 0.5) * 1.6);
        const spine2 = smooth(
          [
            [x, 908],
            [x + lean * 0.25, 908 - h * 0.5],
            [x + lean, 908 - h],
          ],
          false,
          2,
        );
        const outer = ribbon(spine2, (u) => Math.sin(Math.PI * Math.min(1, u ** 0.7 * 1.02)) * 13, 3);
        const core = ribbon(
          smooth(
            [
              [x, 906],
              [x + lean * 0.15, 906 - h * 0.3],
              [x + lean * 0.5, 906 - h * 0.55],
            ],
            false,
            2,
          ),
          (u) => Math.sin(Math.PI * Math.min(1, u ** 0.7 * 1.02)) * 6,
          3,
        );
        S.same(c_INKS, (sep, r) => sep.fill(r, outer, { erase: true, rough: 0 }));
        S.blue.fill(R, outer, { rough: 0.5 });
        S.blue.fill(R, core, { erase: true, rough: 0 });
        if (i % 3 !== 1) {
          const tipP = ribbon(
            resample(spine2, 3).filter((_, j, A) => j > A.length * 0.55),
            (u) => Math.sin(Math.PI * Math.min(1, (0.55 + u * 0.45) ** 0.7 * 1.02)) * 11,
            3,
          );
          S.pink.fill(R, tipP, { rough: 0.4 });
        }
      }
      S.same(c_INKS, (sep, r) => {
        sep.line(
          r,
          [
            [KX - 350, 842],
            [KX + 350, 838],
          ],
          { w: 13, tin: 0, tout: 0, press: 0.2 },
        );
        for (const u of [-340, -118, 118, 340])
          sep.line(
            r,
            [
              [KX + u, 842],
              [KX + u * 1.06, 884],
            ],
            { w: 11, tin: 0, tout: 0.1 },
          );
      });
      S.same(c_INKS, (sep, r) =>
        sep.line(
          r,
          [
            [KX - 344, 836],
            [KX + 344, 832],
          ],
          { w: 3, erase: true, dry: 0.45, tin: 0.05, tout: 0.05 },
        ),
      );
      const handle = ribbon(
        smooth(
          [
            [KX - 196, BOT - 262],
            [KX - 186, BOT - 420],
            [KX - 110, BOT - 540],
            [KX, BOT - 562],
            [KX + 110, BOT - 540],
            [KX + 186, BOT - 420],
            [KX + 196, BOT - 262],
          ],
          false,
          3,
        ),
        (t) => 16 + 5 * Math.sin(Math.PI * t),
        4,
      );
      S.same(c_INKS, (sep, r) => sep.fill(r, handle));
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(
          r,
          smooth(
            [
              [KX - 196, BOT - 300],
              [KX - 180, BOT - 420],
              [KX - 105, BOT - 530],
              [KX - 20, BOT - 550],
            ],
            false,
            2,
          ),
          { w: 5, erase: true, dry: 0.4, tin: 0.2, tout: 0.4 },
        ),
      );
      const spine = smooth(
        [
          [KX - 240, BOT - 80],
          [KX - 330, BOT - 148],
          [KX - 392, BOT - 232],
          [KX - 430, BOT - 312],
        ],
        false,
        3,
      );
      const spout = ribbon(spine, (t) => lerp(60, 24, t), 4);
      const body = bodyAt(0, 0);
      const lid = smooth(
        [
          [KX - 150, BOT - 316],
          [KX - 122, BOT - 364],
          [KX - 50, BOT - 388],
          [KX + 50, BOT - 388],
          [KX + 122, BOT - 364],
          [KX + 150, BOT - 316],
        ],
        true,
        2,
      );
      for (const P of [spout, body, lid]) c_ko(S, R, P, ['pink'], { rough: 2.5 });
      const shade = (x, y) => inv(KX + 40, KX + 300, x) * 0.8 + inv(BOT - 60, BOT, y) * 0.25;
      for (const P of [spout, body, lid]) {
        S.blue.tint(R, P, shade, { cell: 8 });
        S.yellow.tint(R, P, (x, y) => Math.max(0.74, inv(BOT - 110, BOT - 20, y) * 0.95), { cell: 8 });
      }
      S.blue.tint(R, spout, toneLin(KX - 300, BOT - 180, KX - 250, BOT - 120, 0, 0.5), { cell: 8 });
      S.blue.tint(R, body, toneLin(0, BOT - 90, 0, BOT - 20, 0.5, 0), { erase: true, cell: 8 });
      for (const s of [-1, 1])
        S.same(c_INKS, (sep, r) =>
          sep.fill(r, smooth(rect(KX + s * 196 - 20, BOT - 282, 40, 44), true, 1)),
        );
      const win = [
        [KX - 240, BOT - 200],
        [KX - 196, BOT - 246],
        [KX - 110, BOT - 264],
        [KX - 124, BOT - 214],
        [KX - 212, BOT - 154],
      ];
      S.same(c_INKS, (sep, r) => sep.fill(r, win, { erase: true }));
      S.pink.line(
        R,
        [
          [KX - 222, BOT - 176],
          [KX - 118, BOT - 240],
        ],
        { w: 4, tin: 0, tout: 0 },
      );
      S.pink.line(
        R,
        [
          [KX - 170, BOT - 254],
          [KX - 166, BOT - 184],
        ],
        { w: 4, tin: 0, tout: 0 },
      );
      S.same(c_INKS, (sep, r) =>
        sep.line(
          r,
          c_off(body, -16).filter(([x, y]) => x < KX - 40 && y < BOT - 40 && y > BOT - 320),
          { w: 7, erase: true, dry: 0.55, tin: 0.2, tout: 0.4 },
        ),
      );
      S.same(c_INKS, (sep, r) =>
        sep.line(
          r,
          [
            [KX - 130, BOT - 352],
            [KX - 60, BOT - 376],
          ],
          { w: 6, erase: true, dry: 0.4 },
        ),
      );
      S.same(c_INKS, (sep) =>
        sep.raw((c) => {
          pathOf(c, body);
          c.clip();
          c.fillRect(0, BOT - 26, LW, 60);
        }),
      );
      S.same(c_INKS, (sep) =>
        sep.raw(
          (c) => {
            pathOf(c, body);
            c.clip();
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(0, BOT - 22);
            c.lineTo(KX - 40, BOT - 22);
            c.stroke();
          },
          { erase: true },
        ),
      );
      S.blue.line(
        R,
        [
          [KX - 152, BOT - 316],
          [KX + 152, BOT - 316],
        ],
        { w: 6, tin: 0, tout: 0 },
      );
      S.same(c_INKS, (sep, r) => sep.fill(r, blob(R, KX, BOT - 404, 30, 24, 0.08, 24)));
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(r, arc(KX, BOT - 404, 18, 14, 3.4, 4.6, 8), { w: 5, erase: true }),
      );
      S.blue.line(R, c_closed(body), { w: 4.5, tin: 0, tout: 0, press: 0.4 });
      const tip = along(spine, 1),
        ta = tip.a,
        TW = (P) =>
          turn(
            P.map(([u, v]) => [tip.x + u, tip.y + v]),
            tip.x,
            tip.y,
            ta,
          );
      const cone = TW(
        smooth(
          [
            [-14, -27],
            [30, -22],
            [68, -13],
            [76, 0],
            [68, 13],
            [30, 22],
            [-14, 27],
          ],
          true,
          1,
        ),
      );
      S.same(c_INKS, (sep, r) => sep.fill(r, cone, { rough: 0.8 }));
      S.same(c_INKS, (sep, r) =>
        sep.line(
          r,
          TW([
            [6, 15],
            [62, 8],
          ]),
          { w: 4, erase: true, dry: 0.3, tin: 0.1, tout: 0.3 },
        ),
      );
      S.same(c_INKS, (sep, r) =>
        sep.line(
          r,
          TW([
            [18, 24],
            [-6, 54],
            [-30, 60],
          ]),
          { w: 6, tin: 0, tout: 0 },
        ),
      );
      S.same(c_INKS, (sep, r) => sep.dot(r, ...TW([[-32, 60]])[0], 8));
      const mouth = TW([[80, 0]])[0];
      const path = smooth(
        [
          mouth,
          [mouth[0] - 30, mouth[1] - 80],
          [mouth[0] - 10, mouth[1] - 170],
          [mouth[0] + 70, mouth[1] - 260],
          [mouth[0] + 180, mouth[1] - 350],
          [mouth[0] + 320, mouth[1] - 430],
          [mouth[0] + 480, -80],
        ],
        false,
        3,
      );
      const plume = ribbon(path, (t) => 14 + 110 * E.out(t), 5);
      S.same(['blue', 'yellow'], (sep, r) =>
        sep.stipple(r, plume, 0.5, { sp: 4.2, size: 2.6, erase: true }),
      );
      const puffs = [];
      for (let k = 0; k < 16; k++) {
        const t = 0.015 + 0.985 * (k / 15) ** 1.45;
        puffs.push([t, 16 + 132 * t ** 1.1]);
      }
      for (let k = puffs.length - 1; k >= 0; k--) {
        const [t, r0] = puffs[k],
          p = along(path, t),
          cx = p.x + R.s() * r0 * 0.22,
          cy = p.y + R.s() * r0 * 0.15;
        const P = blob(R, cx, cy, r0, r0 * 0.86, 0.22, 40);
        S.same(['blue', 'yellow'], (sep, rr) => sep.fill(rr, P, { erase: true, rough: 2 }));
        S.blue.crayon(R, c_off(P, 18), {
          v: toneRad(cx, cy, r0 * 0.9, r0 + 18, 0.75, 0),
          angle: 0.9,
          sp: 4,
          w: 2.4,
          erase: true,
        });
        if (r0 > 56 && k % 2 === 0)
          S.blue.ring(R, cx + r0 * 0.06, cy + r0 * 0.06, r0 * 0.9, {
            a0: -0.1,
            span: 1.6,
            w: Math.max(2, r0 * 0.03),
            dry: 0.6,
            tin: 0.3,
            tout: 0.4,
          });
      }
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(
          r,
          [
            [-40, 986],
            [LW + 40, 980],
          ],
          { w: 4, erase: true, dry: 0.5, tin: 0, tout: 0 },
        ),
      );
      for (const x of [150, 930]) {
        S.same(c_INKS, (sep, r) => sep.fill(r, circ(x, 1040, 34, 30), { erase: true }));
        S.blue.ring(R, x, 1040, 34, { w: 5 });
        S.blue.line(
          R,
          [
            [x - 20, 1040],
            [x + 20, 1032],
          ],
          { w: 9 },
        );
      }
    },
  );
  function d_tints(sep, R, polys, v, o = {}) {
    const cell = o.cell ?? 8,
      ang = o.angle ?? SCREEN[sep.ink],
      seed = R.seed();
    const P = polys.map((Q) => Q.map((p) => p.slice()));
    let x0 = 1e9,
      y0 = 1e9,
      x1 = -1e9,
      y1 = -1e9;
    for (const Q of P) {
      const b = bbox(Q);
      x0 = Math.min(x0, b[0]);
      y0 = Math.min(y0, b[1]);
      x1 = Math.max(x1, b[2]);
      y1 = Math.max(y1, b[3]);
    }
    return sep.raw(
      (c) => {
        c.beginPath();
        for (const Q of P) {
          c.moveTo(Q[0][0], Q[0][1]);
          for (let i = 1; i < Q.length; i++) c.lineTo(Q[i][0], Q[i][1]);
          c.closePath();
        }
        c.clip(o.rule || 'nonzero');
        const r = Rng(seed),
          ca = Math.cos(ang),
          sa = Math.sin(ang);
        let u0 = 1e9,
          u1 = -1e9,
          w0 = 1e9,
          w1 = -1e9;
        for (const [x, y] of [
          [x0, y0],
          [x1, y0],
          [x0, y1],
          [x1, y1],
        ]) {
          const u = x * ca + y * sa,
            w = -x * sa + y * ca;
          u0 = Math.min(u0, u);
          u1 = Math.max(u1, u);
          w0 = Math.min(w0, w);
          w1 = Math.max(w1, w);
        }
        u0 = Math.floor(u0 / cell) * cell;
        w0 = Math.floor(w0 / cell) * cell;
        c.beginPath();
        for (let w = w0; w <= w1 + cell; w += cell)
          for (let u = u0; u <= u1 + cell; u += cell) {
            const x = u * ca - w * sa,
              y = u * sa + w * ca;
            if (x < x0 - cell || x > x1 + cell || y < y0 - cell || y > y1 + cell) continue;
            const tv = clamp(typeof v === 'function' ? v(x, y) : v),
              q = r.f();
            if (tv < 0.01) continue;
            const rr =
              (tv < 0.785
                ? cell * Math.sqrt(tv / Math.PI)
                : cell * lerp(0.5, 0.72, (tv - 0.785) / 0.215)) *
              (1 + (q - 0.5) * 0.16);
            c.moveTo(x + rr, y);
            c.arc(x, y, rr, 0, TAU);
          }
        c.fill();
      },
      { erase: o.erase },
    );
  }
  const d_quad = (R, x, y, w, h, j = 1.5) => [
    [x + R.s() * j, y + R.s() * j],
    [x + w + R.s() * j, y + R.s() * j],
    [x + w + R.s() * j, y + h + R.s() * j],
    [x + R.s() * j, y + h + R.s() * j],
  ];
  plate(
    'city',
    {
      about:
        'a tower block at night, every window a different little room, the moon between the towers',
      mood: 'night',
    },
    (S, R) => {
      const MX = 596,
        MY = 232,
        MR = 70;
      S.blue.flood();
      S.blue.tint(R, FULL, toneRad(MX, MY, MR + 16, 380, 0.66, 0, E.out), { erase: true, cell: 9 });
      S.pink.tint(R, FULL, toneLin(0, 380, 0, 1e3, 0, 0.55, E.io), { cell: 9 });
      S.yellow.tint(
        R,
        circ(MX, MY, 220),
        (x, y) => {
          const d = Math.hypot(x - MX, y - MY);
          return d < MR + 12 ? 0 : 0.42 * (1 - E.io(inv(MR + 16, 220, d)));
        },
        { cell: 9 },
      );
      S.blue.dots(
        R,
        Array.from({ length: 60 }, () => {
          const x = R.r(0, LW),
            y = R.r(0, 560);
          return Math.hypot(x - MX, y - MY) < 230 ? [-99, -99, 1] : [x, y, R.r(1.2, 3.2)];
        }),
        { erase: true },
      );
      const moon = blob(R, MX, MY, MR, MR, 0.025, 64);
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, moon, { erase: true, rough: 0.6 }));
      S.yellow.tint(R, moon, (x, y) => 0.16 * E.io(inv(MX - 20, MX + MR, x + (y - MY) * 0.3)), {
        cell: 6,
      });
      for (const [dx, dy, rr] of [
        [-20, -16, 14],
        [18, 20, 10],
        [30, -26, 6],
      ])
        S.yellow.tint(R, blob(R, MX + dx, MY + dy, rr), 0.22, { cell: 5 });
      const shL = (x, y) => [x - (1080 - y) * 0.026 * clamp((x + 60) / 546), y];
      const shR = (x, y) => [x + (1080 - y) * 0.026 * clamp(1 - (x - 704) / 560), y];
      const qd = (sh, x, y, w, h, j = 1.1) => [
        sh(x + R.s() * j, y + R.s() * j),
        sh(x + w + R.s() * j, y + R.s() * j),
        sh(x + w + R.s() * j, y + h + R.s() * j),
        sh(x + R.s() * j, y + h + R.s() * j),
      ];
      const far = [
        [430, 1140],
        [430, 610],
        [520, 610],
        [520, 588],
        [596, 588],
        [596, 610],
        [770, 610],
        [770, 1140],
      ];
      const left = [
        [-60, 1140],
        [-60, 158],
        [150, 158],
        [150, 132],
        [310, 132],
        [310, 158],
        [486, 158],
        [486, 1140],
      ].map(([x, y]) => shL(x, y));
      const right = [
        [704, 1140],
        [704, 372],
        [860, 372],
        [860, 346],
        [990, 346],
        [990, 372],
        [1140, 372],
        [1140, 1140],
      ].map(([x, y]) => shR(x, y));
      S.pink.fill(R, far, { rough: 1 });
      S.yellow.tint(R, far, 0.2, { cell: 9 });
      S.same(['blue', 'pink', 'yellow'], (sep, r) => {
        sep.fill(r, [
          [616, 612],
          [616, 566],
          [684, 566],
          [684, 612],
        ]);
        sep.line(
          r,
          [
            [534, 590],
            [530, 548],
          ],
          { w: 4 },
        );
        sep.line(
          r,
          [
            [572, 590],
            [576, 548],
          ],
          { w: 4 },
        );
        sep.line(
          r,
          [
            [530, 572],
            [576, 560],
          ],
          { w: 2.4 },
        );
        sep.fill(r, [
          [522, 552],
          [522, 508],
          [553, 486],
          [584, 508],
          [584, 552],
        ]);
      });
      S.same(['blue', 'pink'], (sep, r) =>
        sep.fill(
          r,
          qd((x, y) => [x, y], 630, 578, 40, 20),
          { erase: true },
        ),
      );
      S.yellow.fill(
        R,
        qd((x, y) => [x, y], 630, 578, 40, 20),
      );
      S.pink.line(
        R,
        [
          [434, 612],
          [766, 614],
        ],
        { w: 3.4, erase: true, dry: 0.5 },
      );
      for (const B of [left, right]) {
        S.same(['blue', 'pink'], (sep, r) => sep.fill(r, B, { rough: 1.4 }));
        S.yellow.tint(R, B, 0.42, { cell: 9 });
      }
      const tank = [
        [168, 132],
        [168, 70],
        [196, 44],
        [262, 44],
        [290, 70],
        [290, 132],
      ].map(([x, y]) => shL(x, y));
      S.same(['blue', 'pink'], (sep, r) => {
        sep.fill(r, tank);
        sep.line(r, [shL(400, 160), shL(402, 40)], { w: 5, tout: 0.5 });
        sep.line(r, [shL(380, 76), shL(424, 72)], { w: 4 });
        sep.line(r, [shL(386, 104), shL(418, 102)], { w: 4 });
        sep.line(r, [shR(930, 348), shR(932, 250)], { w: 5, tout: 0.5 });
        sep.line(r, [shR(910, 282), shR(952, 278)], { w: 4 });
      });
      S.yellow.tint(R, tank, 0.42, { cell: 9 });
      for (const y of [80, 106])
        S.pink.line(R, [shL(176, y), shL(284, y + 1)], { w: 3, erase: true, tin: 0.2, tout: 0.3 });
      const EA = [],
        FY = [],
        FP = [],
        FB = [],
        TB = [],
        DK = [];
      const heroes = [
        [10, 870, 142, 112],
        [322, 530, 128, 96],
        [872, 458, 124, 100],
        [930, 850, 132, 94],
      ];
      const hit = (x, y, w, h) =>
        heroes.some(
          ([hx, hy, hw, hh]) => x < hx + hw + 8 && x + w > hx - 8 && y < hy + hh + 8 && y + h > hy - 8,
        );
      const small = (sh, x, y, w, h, k) => {
        const W = qd(sh, x, y, w, h);
        EA.push(W);
        const at = (u, v) => sh(x + w * u, y + h * v),
          box = (u0, v0, u1, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
        if (k === 'Y') FY.push(W);
        else if (k === 'O') {
          FY.push(W);
          FP.push(W);
        } else if (k === 'P') {
          FP.push(W);
          const c = at(0.5, 0.35);
          FY.push(circ(c[0], c[1], w * 0.2, 10));
        } else if (k === 'B') {
          for (let i = 0; i < 4; i++) FB.push(box(0, 0.08 + i * 0.22, 1, 0.18 + i * 0.22));
        } else if (k === 'T') {
          TB.push(W);
          FB.push(box(0.2, 0.55, 0.8, 0.85));
        } else if (k === 'C') {
          FY.push(W);
          FP.push(box(0, 0, 0.28, 1), box(0.72, 0, 1, 1));
        } else if (k === 'H') {
          FY.push(W);
          DK.push(box(0, 0, 1, 0.45));
        } else {
          FY.push(W);
          FB.push(box(0.45, 0, 0.55, 1), box(0, 0.45, 1, 0.53));
        }
      };
      const pick = (col, row, sd) => {
        const n = noise(col * 0.42, row * 0.42, sd),
          warm = noise(col * 0.3 + 9, row * 0.3, sd + 1);
        if (n < 0.47) return null;
        return R.pick(warm > 0.5 ? ['Y', 'Y', 'O', 'C', 'N', 'H'] : ['P', 'B', 'T', 'Y', 'O', 'P']);
      };
      const rails = [],
        bal = [],
        slabs = [];
      for (let row = 0; row < 16; row++) {
        const y0 = 196 + row * 56,
          darkFloor = R.p(0.12);
        for (let p = 0; p < 5; p++) {
          const px = [10, 96, 182, 304, 390][p];
          if (hit(px, y0, 60, 44)) continue;
          for (let i = 0; i < 2; i++) {
            const k = darkFloor ? null : pick(p * 2 + i, row, 3);
            if (k) small(shL, px + i * 32, y0, 28, 40, k);
            else if (R.p(0.3)) TB.push(qd(shL, px + i * 32, y0, 28, 40));
          }
          rails.push([shL(px - 4, y0 + 26), shL(px + 64, y0 + 26)]);
          slabs.push([shL(px - 8, y0 + 44), shL(px + 68, y0 + 44)]);
          for (let b = 0; b <= 8; b++) {
            const bx = px - 2 + b * 8.2;
            bal.push([
              shL(bx, y0 + 26),
              shL(bx + 2.2, y0 + 26),
              shL(bx + 2.2, y0 + 44),
              shL(bx, y0 + 44),
            ]);
          }
        }
        if (row % 2 === 0 || R.p(0.3)) small(shL, 266, y0 + 30, 14, 18, 'Y');
      }
      for (let row = 0; row < 12; row++) {
        const y0 = 404 + row * 56,
          darkFloor = R.p(0.1);
        for (let col = 0; col < 9; col++) {
          const x = 738 + col * 38;
          if (hit(x, y0, 20, 44)) continue;
          const k = darkFloor ? null : pick(col, row, 7);
          if (k) small(shR, x, y0, 20, 44, k);
          else if (R.p(0.25)) TB.push(qd(shR, x, y0, 20, 44));
        }
      }
      for (let row = 0; row < 8; row++)
        for (let col = 0; col < 5; col++) {
          const k = pick(col + 20, row, 11);
          if (k && R.p(0.6)) small((x, y) => [x, y], 452 + col * 64, 640 + row * 56, 24, 28, k);
        }
      const [h1, h2, h3, h4] = heroes;
      const hq = (sh, h, j) => qd(sh, h[0], h[1], h[2], h[3], j);
      const H1 = hq(shL, h1, 1.5),
        H2 = hq(shL, h2, 1.5),
        H3 = hq(shR, h3, 1.5),
        H4 = hq(shR, h4, 1.5);
      for (const k of ['blue', 'pink', 'yellow'])
        S[k].fillMany(R, EA.concat([H1, H2, H3, H4]), { erase: true });
      S.yellow.fillMany(R, FY.concat([H1, H2]));
      S.pink.fillMany(R, FP.concat([H3]));
      S.yellow.fill(R, H3, { rough: 0 });
      S.blue.fillMany(R, FB);
      S.same(['blue', 'pink'], (sep, r) => sep.fillMany(r, DK));
      d_tints(S.blue, R, TB, 0.42, { cell: 6 });
      const P1 = (sh, h) => (u, v) => sh(h[0] + h[2] * u, h[1] + h[3] * v);
      {
        const p = P1(shL, h1);
        S.pink.fill(R, [p(0, 0), p(0.24, 0), p(0.14, 0.6), p(0.2, 1), p(0, 1)]);
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, [p(0.62, 0), p(0.62, 0.26)], { w: 2.4, tin: 0, tout: 0 }),
        );
        S.yellow.fill(R, [p(0.52, 0.26), p(0.72, 0.26), p(0.8, 0.44), p(0.44, 0.44)], { erase: true });
        S.pink.tint(R, [p(0.52, 0.26), p(0.72, 0.26), p(0.8, 0.44), p(0.44, 0.44)], 0.2, { cell: 5 });
        S.same(['pink', 'yellow'], (sep, r) =>
          sep.fill(r, [p(0.3, 0.72), p(0.5, 0.72), p(0.47, 1), p(0.33, 1)]),
        );
        const lv = [];
        for (let i = 0; i < 9; i++) {
          const a = -Math.PI / 2 + (i - 4) * 0.32,
            c = p(0.4, 0.72),
            L = R.r(26, 44);
          lv.push(
            ribbon(
              [c, [c[0] + Math.cos(a) * L, c[1] + Math.sin(a) * L * 0.9]],
              (t) => Math.sin(Math.PI * t) ** 0.7 * 7,
              3,
            ),
          );
        }
        S.blue.fillMany(R, lv);
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(r, [p(0, 1), p(1, 1)], { w: 5, tin: 0, tout: 0 }),
        );
      }
      {
        const p = P1(shL, h2);
        S.blue.tint(R, [p(0, 0.62), p(1, 0.62), p(1, 1), p(0, 1)], 0.5, { cell: 5 });
        S.same(['blue', 'pink'], (sep, r) => {
          sep.line(r, [p(0.36, 0), p(0.36, 0.3)], { w: 2.2, tin: 0, tout: 0 });
          sep.line(r, [p(0.6, 0.38), p(0.98, 0.38)], { w: 3, tin: 0, tout: 0 });
        });
        S.same(['blue', 'pink'], (sep, r) =>
          sep.fill(r, [p(0.27, 0.3), p(0.45, 0.3), p(0.5, 0.42), p(0.22, 0.42)]),
        );
        S.yellow.fill(R, circ(...p(0.36, 0.47), 7, 10), { erase: true });
        S.pink.fillMany(R, [
          [p(0.64, 0.22), p(0.72, 0.22), p(0.72, 0.38), p(0.64, 0.38)],
          [p(0.8, 0.26), p(0.86, 0.26), p(0.86, 0.38), p(0.8, 0.38)],
        ]);
        S.blue.fill(R, [p(0.9, 0.18), p(0.96, 0.18), p(0.96, 0.38), p(0.9, 0.38)]);
      }
      {
        const p = P1(shR, h3),
          c = p(0.46, 0.96);
        S.yellow.tint(R, circ(...p(0.7, 0.3), 22, 14), 0.1, { cell: 5 });
        S.same(['blue', 'pink', 'yellow'], (sep, r) => {
          sep.fill(r, blob(r, c[0], c[1] - 22, 22, 24, 0.1, 20));
          sep.fill(r, circ(c[0] + 2, c[1] - 52, 14, 14));
          sep.fill(r, [
            [c[0] - 12, c[1] - 58],
            [c[0] - 10, c[1] - 76],
            [c[0] - 1, c[1] - 64],
          ]);
          sep.fill(r, [
            [c[0] + 5, c[1] - 64],
            [c[0] + 14, c[1] - 76],
            [c[0] + 16, c[1] - 56],
          ]);
          sep.line(
            r,
            smooth(
              [
                [c[0] + 18, c[1] - 4],
                [c[0] + 40, c[1] - 2],
                [c[0] + 50, c[1] - 20],
                [c[0] + 44, c[1] - 32],
              ],
              false,
              2,
            ),
            { w: 6, tin: 0, tout: 0.5 },
          );
          sep.line(r, [p(0, 1), p(1, 1)], { w: 5, tin: 0, tout: 0 });
          sep.line(r, [p(0.5, 0), p(0.5, 0.6)], { w: 3, tin: 0, tout: 0 });
        });
      }
      {
        const p = P1(shR, h4);
        S.blue.tint(R, H4, 0.5, { cell: 5 });
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.fill(r, [p(0.52, 0.3), p(0.9, 0.3), p(0.9, 0.66), p(0.52, 0.66)]),
        );
        S.same(['blue', 'pink'], (sep, r) =>
          sep.fill(r, [p(0.56, 0.34), p(0.86, 0.34), p(0.86, 0.62), p(0.56, 0.62)], { erase: true }),
        );
        S.blue.tint(R, [p(0.56, 0.34), p(0.86, 0.34), p(0.86, 0.62), p(0.56, 0.62)], 0.2, { cell: 4 });
        S.same(['blue', 'pink'], (sep, r) =>
          sep.fill(
            r,
            smooth(
              [
                p(-0.02, 1),
                p(-0.02, 0.76),
                p(0.1, 0.7),
                p(0.3, 0.74),
                p(0.5, 0.7),
                p(0.64, 0.76),
                p(0.66, 1),
              ],
              true,
              1,
            ),
          ),
        );
      }
      S.same(['blue', 'pink'], (sep, r) => {
        sep.fillMany(r, bal);
        for (const L of rails) sep.line(r, L, { w: 2.6, tin: 0, tout: 0, wob: 0.8 });
      });
      for (const L of slabs)
        S.pink.line(R, L, { w: 3, erase: true, wob: 1, dry: 0.4, tin: 0.05, tout: 0.1 });
      for (let row = 1; row < 12; row++)
        S.pink.line(R, [shR(712, 400 + row * 56), shR(1100, 398 + row * 56 + R.s() * 2)], {
          w: 2.2,
          erase: true,
          dry: 0.6,
          press: 0.6,
        });
      const rimL = [shL(476, 166), shL(479, 620), shL(482, 1100)];
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(r, rimL, { w: 7, erase: true, tout: 0.8, dry: 0.4 }),
      );
      S.yellow.line(R, rimL, { w: 8, tout: 0.8 });
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(r, [shR(716, 380), shR(713, 720)], { w: 5, erase: true, tout: 0.9, dry: 0.5 }),
      );
      S.blue.line(R, [shL(489, 156), shL(489, 1100)], { w: 3.6, press: 0.5, tin: 0.02, tout: 0.1 });
      S.blue.line(R, [shR(701, 370), shR(701, 1100)], { w: 3.6, press: 0.5, tin: 0.02, tout: 0.1 });
      S.blue.line(R, [shL(300, 158), shL(488, 158)], { w: 4, press: 0.5 });
      S.blue.line(R, [shR(990, 372), shR(1100, 372)], { w: 4, press: 0.5 });
    },
  );
  function d_rough(R, P, amt = 1.2, step = 4) {
    const rs = resample(P, step, true),
      s = R.r(0, 900);
    let acc = 0;
    return rs.map((p, i) => {
      const A = rs[(i - 1 + rs.length) % rs.length],
        B = rs[(i + 1) % rs.length];
      let nx = A[1] - B[1],
        ny = B[0] - A[0];
      const d = Math.hypot(nx, ny) || 1;
      acc += step;
      const off =
        amt *
        ((noise(acc * 0.05 + s, 1, 31) - 0.5) * 2 + 0.4 * (noise(acc * 0.3 + s, 2, 32) - 0.5) * 2);
      return [p[0] + (nx / d) * off, p[1] + (ny / d) * off];
    });
  }
  function d_holed(sep, R, polys, o = {}) {
    const P = polys.map((Q) => d_rough(R, Q, o.rough ?? 1.2));
    return sep.raw(
      (c) => {
        c.beginPath();
        for (const Q of P) {
          c.moveTo(Q[0][0], Q[0][1]);
          for (let i = 1; i < Q.length; i++) c.lineTo(Q[i][0], Q[i][1]);
          c.closePath();
        }
        c.fill('evenodd');
      },
      { erase: o.erase },
    );
  }
  plate(
    'train',
    {
      about: 'a night train crossing a stone viaduct over a misty valley, its headlight reaching ahead',
      mood: 'night',
    },
    (S, R) => {
      const yT = (x) => lerp(372, 518, x / LW),
        sc = (x) => lerp(0.55, 1.3, x / LW),
        slope = Math.atan2(146, LW);
      const rY = (x) => 640 - x * 0.06 + (fbm(x * 32e-4, 1.5, 3) - 0.5) * 190;
      S.blue.flood();
      S.blue.tint(R, FULL, toneLin(0, 200, 0, 760, 0, 0.42, E.io), { erase: true, cell: 9 });
      S.pink.tint(R, FULL, toneLin(0, 0, 0, 720, 0.3, 0.62, E.io), { cell: 9 });
      const mwP = [
        [-60, 560],
        [-60, 380],
        [1140, -60],
        [1140, 160],
      ];
      const mw = (x, y) => {
        const d = (x * 0.38 + y * 0.92 - 420) / 110;
        return Math.exp(-d * d) * (0.4 + 0.8 * fbm(x * 6e-3, y * 6e-3, 17, 3));
      };
      S.blue.tint(R, mwP, (x, y) => 0.55 * mw(x, y), { erase: true, cell: 9 });
      S.pink.tint(R, mwP, (x, y) => 0.3 * mw(x, y), { erase: true, cell: 9 });
      const st = [];
      for (let i = 0; i < 70; i++)
        st.push([R.r(0, LW), R.r(0, 540), R.r(1.3, 2.8) + (R.p(0.12) ? 1.8 : 0)]);
      S.same(['blue', 'pink'], (sep, r) => sep.dots(r, st, { erase: true }));
      S.yellow.dots(
        R,
        st.filter((_, i) => i % 9 === 0),
      );
      const top = [];
      for (let x = -60; x <= 1140; x += 12) top.push([x, rY(x)]);
      const ridge = top.concat([
        [1140, 1160],
        [-60, 1160],
      ]);
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, ridge, { rough: 1 }));
      S.yellow.tint(R, ridge, (x, y) => 0.3 * inv(rY(x) + 10, rY(x) + 120, y), { cell: 9 });
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(r, top, { w: 3.4, erase: true, dry: 0.55, press: 0.7 }),
      );
      S.yellow.line(R, top, { w: 2.2, dry: 0.6, press: 0.6 });
      const vill = [];
      for (let i = 0; i < 24; i++) {
        const x = R.r(0, LW),
          y = rY(x) + R.r(16, 80);
        vill.push([x, y, R.r(2, 3.8)]);
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dots(r, vill, { erase: true }));
      S.yellow.dots(
        R,
        vill.filter((_, i) => i % 4),
      );
      S.pink.dots(
        R,
        vill.filter((_, i) => i % 4 === 1),
      );
      for (let k = 0; k < 3; k++) {
        const y0 = 690 + k * 110,
          h = 110 + k * 20,
          ph = R.r(0, 9);
        const band = [
          [-60, y0 - 40],
          [1140, y0 - 90],
          [1140, y0 + h - 40],
          [-60, y0 + h + 10],
        ];
        const mv = (x, y) => {
          const yc = y - (y0 - 40 - (x + 60) * 0.042);
          return (
            (0.85 - k * 0.12) *
            Math.sin(Math.PI * clamp(yc / (h + 50))) ** 1.4 *
            (0.55 + 0.45 * Math.sin(x * 52e-4 + ph))
          );
        };
        S.same(['blue', 'pink', 'yellow'], (sep, r) =>
          sep.tint(r, band, mv, { erase: true, cell: 8, angle: 0.5 }),
        );
        S.same(['blue', 'pink'], (sep, r) =>
          sep.crayon(r, band, {
            v: (x, y) => 0.45 * mv(x, y),
            angle: -0.045,
            sp: 5,
            w: 2.6,
            erase: true,
          }),
        );
      }
      const rv = smooth(
        [
          [-40, 1044],
          [260, 1004],
          [560, 1030],
          [860, 988],
          [1120, 1008],
        ],
        false,
        3,
      );
      const river = ribbon(rv, (t) => lerp(12, 28, t), 6);
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.crayon(r, river, { v: 0.66, angle: -0.03, sp: 4, w: 3, erase: true }),
      );
      const rf = [];
      for (let i = 0; i < 40; i++) {
        const p = along(rv, R.r(0, 0.7)),
          w = R.r(8, 30),
          y = p.y + R.s() * 10;
        rf.push([
          [p.x - w / 2, y],
          [p.x + w / 2, y - 1],
          [p.x + w / 2 - 2, y + 3.5],
          [p.x - w / 2 + 2, y + 3.5],
        ]);
      }
      S.blue.fillMany(R, rf, { erase: true });
      S.pink.fillMany(R, rf, { erase: true });
      S.yellow.fillMany(R, rf);
      const deckTop = [],
        deckBot = [];
      for (let x = -60; x <= 1140; x += 30) {
        deckTop.push([x, yT(x)]);
        deckBot.push([x, yT(x) + 44 * sc(x)]);
      }
      const stone = deckTop.concat([
          [1140, 1160],
          [-60, 1160],
        ]),
        holes = [];
      let px = 1180;
      while (px > -80) {
        const s = sc(px),
          pw = 50 * s,
          span = 132 * s,
          xr = px - pw,
          xl = xr - span,
          cx = (xl + xr) / 2,
          rr = span / 2;
        const ys = yT(cx) + 44 * sc(cx) + 14 * s + rr,
          bat = (1200 - ys) * 0.045;
        holes.push(
          [
            [xl + bat, 1200],
            [xl, ys],
          ]
            .concat(arc(cx, ys, rr, rr, Math.PI, TAU, 18))
            .concat([
              [xr, ys],
              [xr - bat, 1200],
            ]),
        );
        px = xl;
      }
      S.same(['blue', 'pink'], (sep, r) => d_holed(sep, r, [stone, ...holes], { rough: 1.3 }));
      d_tints(S.yellow, R, [stone, ...holes], 0.42, { cell: 9, rule: 'evenodd' });
      const solid = (x, y) => inside(stone, x, y) && !holes.some((H) => inside(H, x, y));
      for (let k = 0; k < 16; k++) {
        let run = [];
        const flush = () => {
          if (run.length > 3)
            S.pink.line(R, run, { w: 1.6, erase: true, dry: 0.8, press: 0.7, tin: 0.1, tout: 0.15 });
          run = [];
        };
        for (let x = -40; x <= 1120; x += 6) {
          const y = yT(x) + (70 + k * 40) * sc(x);
          if (y < 1090 && solid(x, y) && noise(x * 0.012, k * 1.7, 61) > 0.42)
            run.push([x, y + R.s() * 0.6]);
          else flush();
        }
        flush();
      }
      S.pink.line(R, deckBot, { w: 4, erase: true, dry: 0.35 });
      for (const H of holes) {
        const s = sc(H[H.length - 2][0]),
          xr = H[H.length - 2][0],
          xb = H[H.length - 1][0];
        S.pink.line(
          R,
          [
            [xr + 7 * s, H[1][1] + 6],
            [xb + 9 * s, 1100],
          ],
          { w: 10 * s, erase: true, dry: 0.7, tin: 0.02, press: 0.6 },
        );
        const cx = (H[1][0] + xr) / 2,
          rr = (xr - H[1][0]) / 2,
          ys = H[1][1];
        for (let k = 0; k <= 8; k++) {
          const a = Math.PI + (k / 8) * Math.PI;
          S.pink.line(
            R,
            [
              [cx + Math.cos(a) * (rr + 2), ys + Math.sin(a) * (rr + 2)],
              [cx + Math.cos(a) * (rr + 16 * s), ys + Math.sin(a) * (rr + 16 * s)],
            ],
            { w: 2.2, erase: true, tin: 0, tout: 0.3 },
          );
        }
      }
      const rail = (x) => yT(x) - 5,
        th = (x) => 96 * sc(x),
        xf = 736;
      const cars = [];
      let xe = xf,
        first = true;
      while (xe > -100) {
        const s = sc(xe),
          L = (first ? 230 : 262) * s,
          xa = xe - L;
        cars.push([xa, xe, first]);
        xe = xa - 16 * s;
        first = false;
      }
      const bodies = [],
        under = [],
        wins = [],
        orange = [],
        glowP = [],
        wheels = [],
        coupl = [];
      let screen = null;
      for (const [xa, xb, loco] of cars) {
        const s = sc((xa + xb) / 2);
        if (loco) {
          const nose = smooth(
            [
              [xb - 84 * s, rail(xb - 84 * s) - th(xb)],
              [xb - 40 * s, rail(xb - 40 * s) - th(xb) * 0.96],
              [xb - 12 * s, rail(xb) - th(xb) * 0.72],
              [xb, rail(xb) - th(xb) * 0.34],
              [xb - 2 * s, rail(xb)],
            ],
            false,
            2,
          );
          bodies.push(
            [
              [xa, rail(xa)],
              [xa, rail(xa) - th(xa) * 0.9],
              [xa + 5 * s, rail(xa) - th(xa)],
            ].concat(nose),
          );
          screen = [
            [xb - 70 * s, rail(xb - 70 * s) - th(xb) * 0.84],
            [xb - 34 * s, rail(xb - 34 * s) - th(xb) * 0.84],
            [xb - 12 * s, rail(xb) - th(xb) * 0.52],
            [xb - 70 * s, rail(xb - 70 * s) - th(xb) * 0.52],
          ];
        } else
          bodies.push([
            [xa, rail(xa)],
            [xa, rail(xa) - th(xa) * 0.9],
            [xa + 6 * s, rail(xa) - th(xa)],
            [xb - 6 * s, rail(xb) - th(xb)],
            [xb, rail(xb) - th(xb) * 0.9],
            [xb, rail(xb)],
          ]);
        under.push([
          [xa + 4 * s, rail(xa) - th(xa) * 0.2],
          [xb - (loco ? 10 : 4) * s, rail(xb) - th(xb) * 0.2],
          [xb - (loco ? 14 : 8) * s, rail(xb) + 2],
          [xa + 8 * s, rail(xa) + 2],
        ]);
        for (const u of [0.18, 0.3, 0.7, 0.82]) {
          const x = lerp(xa, xb, u);
          if (!loco || u < 0.6) wheels.push([x, rail(x) - th(x) * 0.08, 6 * s]);
        }
        if (!loco)
          coupl.push([
            [xb - 2 * s, rail(xb) - th(xb) * 0.3],
            [xb + 18 * s, rail(xb + 18 * s) - th(xb) * 0.3],
          ]);
        const ww = 27 * s,
          gap = 11 * s,
          x1 = loco ? xb - 96 * s : xb - 18 * s;
        for (let x = xa + 18 * s; x + ww <= x1; x += ww + gap) {
          const q = R.f(),
            P = [
              [x, rail(x) - th(x) * 0.8],
              [x + ww, rail(x + ww) - th(x + ww) * 0.8],
              [x + ww, rail(x + ww) - th(x + ww) * 0.42],
              [x, rail(x) - th(x) * 0.42],
            ];
          if (q < 0.08) continue;
          (q < 0.26 ? orange : wins).push(P);
          glowP.push([
            [x - 6 * s, rail(x) + 4],
            [x + ww + 6 * s, rail(x + ww) + 4],
            [x + ww + 14 * s, rail(x + ww) + 40 * s],
            [x - 2 * s, rail(x) + 40 * s],
          ]);
        }
      }
      d_tints(S.blue, R, glowP, (x, y) => 0.85 * (1 - inv(rail(x), rail(x) + 40 * sc(x), y)), {
        cell: 6,
        erase: true,
      });
      S.blue.fillMany(R, bodies, { erase: true });
      S.pink.fillMany(R, bodies);
      S.yellow.fillMany(R, bodies, { erase: true });
      d_tints(S.blue, R, bodies, 0.5, { cell: 6 });
      S.same(['blue', 'pink', 'yellow'], (sep, r) => {
        sep.fillMany(r, under);
        for (const C of coupl) sep.line(r, C, { w: 5, tin: 0, tout: 0 });
      });
      S.same(['blue', 'pink'], (sep, r) =>
        sep.dots(
          r,
          wheels.map(([x, y, rr]) => [x, y, rr * 0.45]),
          { erase: true },
        ),
      );
      for (const [x, y, rr] of wheels)
        S.same(['blue', 'pink'], (sep, r) => sep.ring(r, x, y, rr, { w: 2, erase: true, over: 0.02 }));
      const lit = wins.concat(orange);
      for (const k of ['blue', 'pink', 'yellow']) S[k].fillMany(R, lit, { erase: true });
      S.yellow.fillMany(R, lit);
      S.pink.fillMany(R, orange);
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, screen, { erase: true, rough: 0.6 }));
      S.yellow.tint(R, screen, 0.4, { cell: 6 });
      for (const [xa, xb] of cars) {
        const s = sc(xb);
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(
            r,
            [
              [xa + 8 * s, rail(xa) - th(xa) + 3],
              [xb - 10 * s, rail(xb) - th(xb) + 3],
            ],
            { w: 3, erase: true, dry: 0.45, tin: 0.05, tout: 0.1 },
          ),
        );
        S.pink.line(
          R,
          [
            [xa + 6 * s, rail(xa) - th(xa) * 0.32],
            [xb - 6 * s, rail(xb) - th(xb) * 0.32],
          ],
          { w: 2.6 * s, erase: true, dry: 0.3, tin: 0.02, tout: 0.02 },
        );
      }
      S.pink.line(
        R,
        deckTop.filter((p) => p[0] > xf).map(([x, y]) => [x, y + 4]),
        { w: 4, erase: true, dry: 0.5 },
      );
      const hx = xf + 2,
        hy = rail(xf) - th(xf) * 0.3,
        ba = slope - 0.03;
      const beam = [
        [hx, hy - 5],
        [hx + Math.cos(ba - 0.12) * 820, hy + Math.sin(ba - 0.12) * 820],
        [hx + Math.cos(ba + 0.07) * 820, hy + Math.sin(ba + 0.07) * 820],
        [hx, hy + 5],
      ];
      const bt = toneRad(hx, hy, 0, 720, 1, 0.42, E.out);
      S.same(['blue', 'pink'], (sep, r) => sep.tint(r, beam, bt, { erase: true, cell: 7 }));
      S.same(['blue', 'pink'], (sep, r) =>
        sep.crayon(r, beam, { v: (x, y) => 0.85 * bt(x, y), angle: ba, sp: 5, w: 2.8, erase: true }),
      );
      S.yellow.tint(R, beam, (x, y) => 0.2 + 0.75 * bt(x, y), { cell: 7 });
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dot(r, hx, hy, 9, { erase: true }));
      S.same(['blue', 'pink'], (sep, r) => sep.dot(r, hx, hy, 20, { erase: true }));
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU + 0.2,
          L = k % 2 ? 26 : 44;
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(
            r,
            [
              [hx + Math.cos(a) * 22, hy + Math.sin(a) * 22],
              [hx + Math.cos(a) * L + 0, hy + Math.sin(a) * L],
            ],
            { w: 3.2, erase: true, tout: 0.7 },
          ),
        );
      }
    },
  );
  plate(
    'lighthouse',
    {
      about: 'a striped lighthouse on rocks in fog, its beam sweeping, its horn sounding out in rings',
      mood: 'calm',
    },
    (S, R) => {
      const TX = 600,
        LY = 236,
        yTop = 322,
        yBot = 846,
        SEA = 818;
      const tw = (y) => lerp(52, 98, inv(yTop, yBot, y));
      S.blue.tint(R, FULL, toneLin(0, 0, 0, SEA, 0.8, 0.4, E.io), { cell: 10 });
      S.pink.tint(R, FULL, toneLin(0, 120, 0, SEA, 0.14, 0.46, E.io), { cell: 10 });
      for (const [bx, by, rx, ry, v] of [
        [260, 520, 520, 70, 0.7],
        [900, 640, 440, 60, 0.6],
        [120, 170, 380, 44, 0.45],
        [820, 770, 560, 46, 0.75],
      ]) {
        const P = blob(R, bx, by, rx, ry, 0.22, 48),
          tv = (x, y) =>
            v *
            E.io(clamp(1.2 - Math.hypot((x - bx) / rx, (y - by) / ry))) *
            (0.6 + 0.6 * fbm(x * 6e-3, y * 0.02, 41, 2));
        S.same(['blue', 'pink'], (sep, r) => sep.tint(r, P, tv, { erase: true, cell: 10 }));
        S.same(['blue', 'pink'], (sep, r) =>
          sep.crayon(r, grow(P, bx, by, 1.08, 1.4), {
            v: (x, y) => 0.55 * tv(x, y),
            angle: -0.04,
            sp: 5.5,
            w: 3.6,
            erase: true,
          }),
        );
      }
      const wedge = (a, s0, s1, L) => [
        [TX, LY],
        [TX + Math.cos(a - s0) * L, LY + Math.sin(a - s0) * L],
        [TX + Math.cos(a + s1) * L, LY + Math.sin(a + s1) * L],
      ];
      const main = wedge(Math.PI + 0.2, 0.12, 0.15, 1e3),
        ghost = wedge(Math.PI - 0.42, 0.06, 0.07, 900),
        back = wedge(-0.24, 0.06, 0.08, 700);
      S.same(['blue', 'pink'], (sep, r) =>
        sep.crayon(r, wedge(Math.PI + 0.2, 0.17, 0.2, 1e3), {
          v: toneRad(TX, LY, 40, 900, 0.8, 0.1),
          angle: Math.PI + 0.2,
          sp: 4.5,
          w: 3,
          erase: true,
        }),
      );
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, main, { erase: true, rough: 2.5 }));
      S.blue.tint(R, main, toneRad(TX, LY, 120, 1e3, 0, 0.42, E.io), { cell: 9 });
      S.yellow.tint(R, main, toneRad(TX, LY, 0, 1e3, 1, 0.3, E.io), { cell: 9 });
      S.blue.tint(R, ghost, toneRad(TX, LY, 40, 900, 0.8, 0.15), { erase: true, cell: 9 });
      S.pink.tint(R, ghost, toneRad(TX, LY, 40, 900, 0.8, 0.15), { erase: true, cell: 9 });
      S.yellow.tint(R, ghost, toneRad(TX, LY, 40, 900, 0.55, 0), { cell: 9 });
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, back, { erase: true, rough: 2 }));
      S.yellow.tint(R, back, toneRad(TX, LY, 0, 700, 0.75, 0.1), { cell: 9 });
      S.blue.tint(R, back, toneRad(TX, LY, 0, 700, 0.05, 0.45), { cell: 9 });
      const sea = [
        [-60, SEA + 8],
        [1140, SEA - 6],
        [1140, 1140],
        [-60, 1140],
      ];
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, sea, { rough: 2 }));
      S.pink.tint(R, sea, toneLin(0, SEA, 0, 1080, 0.6, 0), { erase: true, cell: 9 });
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(
          r,
          [
            [-40, SEA + 10],
            [1120, SEA - 4],
          ],
          { w: 3, erase: true, dry: 0.6 },
        ),
      );
      for (let k = 0; k < 11; k++) {
        const y = SEA + 22 + k * (16 + k * 2.2),
          W = wave(-40, 1120, y, 2.5 + k * 0.8, 60 + k * 16, k * 1.9, 8);
        let run = [];
        const flush = () => {
          if (run.length > 2) {
            const w = 2.6 + k * 0.5;
            S.same(['blue', 'pink'], (sep, r) =>
              sep.line(r, run, { w, erase: true, dry: 0.5, press: 0.7, tin: 0.2, tout: 0.3 }),
            );
          }
          run = [];
        };
        for (const p of W) {
          if (noise(p[0] * 6e-3 + k * 3.1, k, 71) > 0.38) run.push(p);
          else flush();
        }
        flush();
      }
      for (let k = 1; k <= 7; k++) {
        const r = 130 * k ** 1.06,
          w = lerp(11, 4, k / 7);
        S.same(['blue', 'pink'], (sep, rr) =>
          sep.ring(rr, TX + 20, 330, r + w * 1.4, {
            a0: -1,
            span: 2.3,
            w: w * 0.7,
            erase: true,
            tin: 0.15,
            tout: 0.2,
          }),
        );
        S.blue.ring(R, TX + 20, 330, r, { a0: -1, span: 2.3, w, tin: 0.15, tout: 0.2, press: 0.5 });
      }
      const Lp = [],
        Rp = [];
      for (let y = yTop; y <= yBot; y += 20) {
        Lp.push([TX - tw(y), y]);
        Rp.push([TX + tw(y), y]);
      }
      const tower = Lp.concat(Rp.slice().reverse());
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, tower, { erase: true, rough: 0.8 }));
      const bands = 5,
        bh = (yBot - yTop) / bands;
      for (let b = 0; b < bands; b += 2) {
        const ya = yTop + b * bh,
          yb = ya + bh,
          P = [];
        for (let u = -1; u <= 1.001; u += 0.1) {
          const y = ya + 12 * Math.sqrt(1 - u * u);
          P.push([TX + u * tw(y), y]);
        }
        for (let u = 1; u >= -1.001; u -= 0.1) {
          const y = yb + 12 * Math.sqrt(1 - u * u);
          P.push([TX + u * tw(y), y]);
        }
        S.pink.fill(
          R,
          P.map(([x, y]) => [clamp(x, TX - tw(y), TX + tw(y)), y]),
          { rough: 0.8 },
        );
      }
      S.blue.tint(R, tower, (x, y) => 0.72 * E.io(inv(TX - tw(y) * 0.2, TX + tw(y), x)), { cell: 7 });
      S.yellow.tint(R, tower, (x, y) => 0.35 * E.io(inv(TX, TX - tw(y), x)) * inv(yBot, yTop, y), {
        cell: 7,
      });
      S.pink.line(
        R,
        [
          [TX - 30, yTop + 24],
          [TX - 60, yBot - 30],
        ],
        { w: 12, erase: true, dry: 0.6, tin: 0.1, tout: 0.2 },
      );
      for (const [y, s] of [
        [450, 1],
        [610, 1.1],
      ])
        S.same(['blue', 'pink'], (sep, r) =>
          sep.fill(
            r,
            [
              [TX + 8 * s, y + 22],
              [TX + 8 * s, y],
              [TX + 17 * s, y - 10],
              [TX + 26 * s, y],
              [TX + 26 * s, y + 22],
            ],
            { rough: 0.6 },
          ),
        );
      const door = [
        [TX - 18, yBot - 6],
        [TX - 18, yBot - 44],
      ].concat(arc(TX, yBot - 44, 18, 16, Math.PI, TAU, 8), [[TX + 18, yBot - 6]]);
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, door, { rough: 0.6 }));
      S.blue.line(R, Lp, { w: 5, press: 0.5, tin: 0.02, tout: 0.05 });
      S.blue.line(R, Rp, { w: 6.5, press: 0.5, tin: 0.02, tout: 0.05 });
      const gal = [
        [TX - 92, yTop - 22],
        [TX + 92, yTop - 22],
        [TX + 86, yTop + 2],
        [TX - 86, yTop + 2],
      ];
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, gal));
      S.blue.line(
        R,
        [
          [TX - 86, LY + 36],
          [TX + 86, LY + 38],
        ],
        { w: 4 },
      );
      for (let k = 0; k <= 8; k++)
        S.blue.line(
          R,
          [
            [TX - 80 + k * 20, LY + 36],
            [TX - 80 + k * 20 + R.s(), yTop - 22],
          ],
          { w: 2.6 },
        );
      const glass = [
        [TX - 46, LY - 36],
        [TX + 46, LY - 36],
        [TX + 46, LY + 36],
        [TX - 46, LY + 36],
      ];
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, glass, { erase: true }));
      S.yellow.fill(R, glass);
      S.yellow.dot(R, TX, LY, 19, { erase: true });
      for (const x of [TX - 46, TX - 16, TX + 16, TX + 46])
        S.blue.line(
          R,
          [
            [x, LY - 38],
            [x, LY + 38],
          ],
          { w: 4, tin: 0.02, tout: 0.02 },
        );
      const dome = [[TX - 60, LY - 34]].concat(arc(TX, LY - 34, 60, 52, Math.PI, TAU, 16));
      S.same(['blue', 'pink'], (sep, r) => {
        sep.fill(r, dome);
        sep.line(
          r,
          [
            [TX, LY - 84],
            [TX + 1, LY - 116],
          ],
          { w: 5, tout: 0.6 },
        );
        sep.dot(r, TX, LY - 90, 8);
      });
      S.pink.line(R, arc(TX, LY - 34, 44, 38, Math.PI + 0.5, Math.PI + 1.3, 8), { w: 5, erase: true });
      const rockO = [
        [250, 1140],
        [270, 1010],
        [330, 992],
        [352, 952],
        [430, 940],
        [452, 900],
        [496, 892],
        [506, 846],
        [712, 840],
        [724, 872],
        [806, 878],
        [826, 922],
        [902, 932],
        [930, 986],
        [1e3, 1004],
        [1030, 1140],
      ];
      const rock = d_rough(R, rockO, 2.5, 6);
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, rock, { rough: 0 }));
      S.yellow.tint(R, rock, 0.5, { cell: 8 });
      S.blue.tint(
        R,
        rock,
        (x, y) => 0.36 * clamp((x - TX + 60) / 320) * (0.4 + 0.6 * noise(x * 0.02, y * 0.02, 5)),
        { erase: true, cell: 8 },
      );
      const ledges = [
        [
          [270, 1010],
          [330, 992],
        ],
        [
          [352, 952],
          [430, 940],
        ],
        [
          [452, 900],
          [496, 892],
        ],
        [
          [506, 846],
          [712, 840],
        ],
        [
          [724, 872],
          [806, 878],
        ],
        [
          [826, 922],
          [902, 932],
        ],
        [
          [930, 986],
          [1e3, 1004],
        ],
      ];
      for (const [a, b] of ledges)
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(
            r,
            [
              [a[0] + 2, a[1] + 4],
              [b[0] - 2, b[1] + 4],
            ],
            { w: 6, erase: true, dry: 0.45, tin: 0.1, tout: 0.2, press: 0.6 },
          ),
        );
      const spray = (x, y, dir, s) => {
        for (let i = 0; i < 9; i++) {
          const a = -Math.PI / 2 + dir * R.r(0.15, 1.05),
            L = R.r(70, 170) * s,
            b = a + dir * R.r(0.15, 0.45);
          const P = [
            [x + R.s() * 14, y],
            [x + Math.cos(a) * L * 0.55, y + Math.sin(a) * L * 0.55],
            [x + Math.cos(b) * L, y + Math.sin(b) * L + L * 0.12],
          ];
          S.same(['blue', 'pink'], (sep, r) =>
            sep.line(r, smooth(P, false, 2), {
              w: R.r(5, 11) * s,
              erase: true,
              tin: 0.15,
              tout: 0.85,
              dry: 0.25,
            }),
          );
        }
        const D = [];
        for (let i = 0; i < 26; i++) {
          const a = -Math.PI / 2 + dir * R.r(-0.1, 1.3),
            d = R.r(60, 210) * s;
          D.push([x + Math.cos(a) * d, y + Math.sin(a) * d, R.r(2.5, 7) * s]);
        }
        S.same(['blue', 'pink'], (sep, r) => sep.dots(r, D, { erase: true }));
      };
      spray(268, 1016, -1, 1);
      spray(1004, 1010, 1, 0.95);
      spray(430, 944, -1, 0.55);
    },
  );
  plate(
    'bicycle',
    {
      about:
        'a blue bicycle leaning on a sunny wall of bougainvillea, its green shadow beside it, its bell ringing',
      mood: 'bright',
    },
    (S, R) => {
      const GY = 928;
      const wall = [
          [-60, -60],
          [1140, -60],
          [1140, GY],
          [-60, GY + 6],
        ],
        pave = [
          [-60, GY],
          [1140, GY - 4],
          [1140, 1140],
          [-60, 1140],
        ];
      S.yellow.fill(R, wall, { rough: 1.5 });
      S.pink.stipple(R, wall, (x, y) => 0.05 + 0.1 * fbm(x * 0.01, y * 0.01, 4), { sp: 5, size: 2.2 });
      S.yellow.tint(R, pave, 0.2, { cell: 9 });
      S.pink.tint(
        R,
        [
          [-60, GY - 26],
          [1140, GY - 30],
          [1140, GY],
          [-60, GY + 4],
        ],
        0.5,
        { cell: 8 },
      );
      S.blue.line(
        R,
        [
          [-40, GY + 2],
          [1120, GY - 3],
        ],
        { w: 5, press: 0.4 },
      );
      for (const [a, b] of [
        [
          [-40, 1010],
          [1120, 1e3],
        ],
        [
          [-40, 1100],
          [1120, 1092],
        ],
        [
          [120, GY],
          [60, 1100],
        ],
        [
          [480, GY],
          [450, 1100],
        ],
        [
          [850, GY],
          [880, 1100],
        ],
      ])
        S.blue.line(R, [a, b], { w: 2.4, dry: 0.4 });
      const A = [292, 772],
        B = [806, 772],
        WR = 168,
        C = [530, 812],
        D = [478, 520],
        Ht = [744, 506],
        Hb = [760, 590];
      const tubes = [
        [[C, D], 15],
        [[D, Ht], 14],
        [[C, Hb], 16],
        [[A, C], 11],
        [[A, [484, 548]], 9],
        [[Ht, Hb], 18],
        [[Hb, [782, 680], [800, 740], B], 9],
        [[D, [464, 466]], 9],
        [[Ht, [736, 452], [752, 430]], 10],
        [
          [
            [752, 430],
            [700, 418],
            [660, 432],
          ],
          10,
        ],
      ];
      const saddle = smooth(
        [
          [410, 456],
          [470, 446],
          [520, 452],
          [502, 474],
          [440, 474],
        ],
        true,
        2,
      );
      const shadowOf = (P) => P.map(([x, y]) => [x + 118 + (GY - y) * 0.2, y - 26 + (GY - y) * 0.05]);
      const tubeP = (pts, w) => ribbon(smooth(pts, false, 2), w * 0.5, 5);
      const annulus = (c, r0, r1) =>
        circ(c[0], c[1], r1, 72).concat(
          [circ(c[0], c[1], r1, 72)[0]],
          circ(c[0], c[1], r0, 72).reverse(),
          [circ(c[0], c[1], r0, 72)[0]],
        );
      const shad = [];
      for (const [pts, w] of tubes) shad.push(shadowOf(tubeP(pts, w)));
      for (const c of [A, B]) shad.push(shadowOf(annulus(c, WR - 16, WR + 4)));
      shad.push(shadowOf(saddle), shadowOf(circ(C[0], C[1], 46, 32)));
      d_tints(S.blue, R, shad, 0.62, { cell: 7 });
      const mass = [
        [-60, -60],
        [1140, -60],
        [1140, 560],
        [1040, 600],
        [960, 470],
        [860, 330],
        [700, 250],
        [520, 300],
        [360, 230],
        [250, 360],
        [220, 560],
        [160, 780],
        [60, 880],
        [-60, 900],
      ];
      const LV = [],
        LD = [],
        FH = [],
        FO = [],
        FW = [];
      const inMass = (x, y) =>
        inside(
          mass,
          x + (noise(x * 0.02, y * 0.02, 8) - 0.5) * 70,
          y + (noise(x * 0.02, y * 0.02, 9) - 0.5) * 70,
        );
      for (let i = 0; i < 520; i++) {
        const x = R.r(-30, 1110),
          y = R.r(-30, 900);
        if (!inMass(x, y)) continue;
        const a = R.r(0, TAU),
          L = R.r(26, 44),
          leaf = ribbon(
            [
              [x, y],
              [x + Math.cos(a) * L, y + Math.sin(a) * L],
            ],
            (t) => Math.sin(Math.PI * t) ** 0.7 * L * 0.28,
            4,
          );
        (R.p(0.4) ? LD : LV).push(leaf);
      }
      S.blue.fillMany(R, LD);
      d_tints(S.blue, R, LV, 0.58, { cell: 6 });
      const bract = (x, y, rr, a0) => {
        const P = [];
        for (let k = 0; k < 9; k++) {
          const aa = a0 + (k / 9) * TAU,
            m = k % 3 === 0 ? 1 : k % 3 === 1 ? 0.9 : 0.32;
          P.push([x + Math.cos(aa) * rr * m, y + Math.sin(aa) * rr * m]);
        }
        return smooth(P, true, 2);
      };
      const hearts = [];
      for (let c = 0; c < 300; c++) {
        const cx = R.r(-30, 1110),
          cy = R.r(-30, 900);
        if (!inMass(cx, cy) || noise(cx * 7e-3, cy * 7e-3, 13) < 0.46) continue;
        const q = R.f(),
          bin = q < 0.6 ? FH : q < 0.88 ? FO : FW,
          n = R.i(7, 13);
        for (let i = 0; i < n; i++) {
          const a = R.r(0, TAU),
            d = R.r(0, 44),
            x = cx + Math.cos(a) * d,
            y = cy + Math.sin(a) * d * 0.8;
          bin.push(bract(x, y, R.r(9, 15), R.r(0, TAU)));
          if (R.p(0.5)) hearts.push([x, y, 2.4]);
        }
      }
      S.yellow.fillMany(R, FH.concat(FW), { erase: true });
      S.blue.fillMany(R, FH.concat(FO, FW), { erase: true });
      S.pink.fillMany(R, FH.concat(FO));
      S.pink.dots(R, hearts, { erase: true });
      S.yellow.dots(R, hearts);
      for (const s of [
        [
          [240, 380],
          [205, 520],
          [220, 660],
          [180, 780],
        ],
        [
          [880, 360],
          [930, 470],
          [990, 560],
        ],
        [
          [610, 280],
          [590, 360],
          [600, 420],
        ],
      ])
        S.blue.line(R, smooth(s, false, 2), { w: 4, tout: 0.6 });
      const pave2 = [
        oval(A[0] + 120, 978, 200, 30, 0.04, 40),
        oval(B[0] + 120, 978, 200, 30, 0.04, 40),
        [
          [A[0] + 40, 968],
          [B[0] + 200, 962],
          [B[0] + 220, 990],
          [A[0] + 60, 996],
        ],
      ].map((P) => d_rough(R, P, 3));
      d_tints(S.blue, R, pave2, 0.55, { cell: 8 });
      d_tints(S.pink, R, pave2, 0.4, { cell: 8 });
      for (const c of [A, B]) {
        S.same(['blue', 'yellow', 'pink'], (sep, r) => {
          if (sep.ink !== 'pink')
            sep.fill(r, annulus(c, WR - 18, WR + 3), {
              erase: sep.ink === 'yellow',
              rough: 0.8,
              rule: 'nonzero',
            });
          else sep.fill(r, annulus(c, WR - 8, WR + 3), { rough: 0.8 });
        });
        S.blue.ring(R, c[0], c[1], WR - 13, { w: 3.5, erase: true, over: 0.02 });
        for (let k = 0; k < 32; k++) {
          const a = (k / 32) * TAU + 0.1,
            hub = [
              c[0] + Math.cos(a + (k % 2 ? 0.3 : -0.3)) * 14,
              c[1] + Math.sin(a + (k % 2 ? 0.3 : -0.3)) * 14,
            ],
            rim = [c[0] + Math.cos(a) * (WR - 18), c[1] + Math.sin(a) * (WR - 18)];
          S.same(['blue', 'yellow'], (sep, r) =>
            sep.line(r, [hub, rim], {
              w: sep.ink === 'blue' ? 2 : 4.4,
              erase: sep.ink === 'yellow',
              tin: 0,
              tout: 0,
              wob: 0.6,
              jit: 0.1,
            }),
          );
        }
        S.same(['blue', 'yellow'], (sep, r) =>
          sep.dot(r, c[0], c[1], sep.ink === 'blue' ? 14 : 18, { erase: sep.ink === 'yellow' }),
        );
        S.blue.ring(R, c[0], c[1] - 4, WR + 18, {
          a0: Math.PI + 0.25,
          span: 2.3,
          w: 9,
          tin: 0.05,
          tout: 0.05,
        });
      }
      S.same(['blue', 'yellow'], (sep, r) => {
        const e = sep.ink === 'yellow';
        sep.ring(r, C[0], C[1], 44, { w: e ? 16 : 9, erase: e, over: 0.02 });
        sep.dot(r, C[0], C[1], e ? 14 : 10, { erase: e });
        sep.line(r, [C, [C[0] + 60, C[1] + 58]], { w: e ? 14 : 9, erase: e });
        sep.line(
          r,
          [
            [C[0] + 44, C[1] + 70],
            [C[0] + 84, C[1] + 66],
          ],
          { w: e ? 18 : 12, erase: e },
        );
        sep.line(
          r,
          [
            [A[0], A[1] - 6],
            [C[0], C[1] - 46],
          ],
          { w: e ? 6 : 3, erase: e, dry: e ? 0 : 0.5 },
        );
        sep.line(
          r,
          [
            [A[0], A[1] + 6],
            [C[0], C[1] + 46],
          ],
          { w: e ? 6 : 3, erase: e },
        );
      });
      for (const [pts, w] of tubes)
        S.same(['blue', 'yellow'], (sep, r) =>
          sep.line(r, smooth(pts, false, 2), {
            w: sep.ink === 'yellow' ? w + 7 : w,
            erase: sep.ink === 'yellow',
            tin: 0.03,
            tout: 0.03,
            press: 0.15,
            wob: 1.2,
          }),
        );
      S.blue.line(
        R,
        [
          [500, 540],
          [716, 526],
        ],
        { w: 3, erase: true, dry: 0.5 },
      );
      S.blue.line(
        R,
        [
          [544, 790],
          [740, 604],
        ],
        { w: 3.4, erase: true, dry: 0.5 },
      );
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, saddle));
      S.yellow.fill(R, saddle);
      S.same(['blue', 'pink'], (sep, r) => {
        sep.line(
          r,
          [
            [660, 432],
            [626, 440],
          ],
          { w: 16, tin: 0.1, tout: 0.1 },
        );
        sep.line(
          r,
          [
            [690, 426],
            [652, 456],
            [640, 470],
          ],
          { w: 4, tin: 0.05, tout: 0.3 },
        );
      });
      S.same(['blue', 'yellow'], (sep, r) => {
        const e = sep.ink === 'yellow';
        sep.line(
          r,
          [
            [754, 560],
            [828, 604],
          ],
          { w: e ? 13 : 6, erase: e, tin: 0.05, tout: 0.05 },
        );
        sep.line(
          r,
          [
            [900, 670],
            [812, 770],
          ],
          { w: e ? 11 : 5, erase: e, tin: 0.05, tout: 0.05 },
        );
      });
      const bask = [
        [820, 560],
        [980, 552],
        [962, 668],
        [838, 672],
      ];
      S.same(['blue', 'pink'], (sep, r) => sep.fill(r, bask, { erase: true }));
      S.pink.fill(R, bask);
      S.blue.hatch(R, bask, { angle: 0.7, sp: 12, w: 3, cross: 0, crossAngle: 1.5 });
      S.blue.line(R, bask.concat([bask[0]]), { w: 5, tin: 0.01, tout: 0.01 });
      const bf = [];
      for (let i = 0; i < 26; i++) {
        const x = R.r(826, 976),
          y = R.r(516, 566),
          rr = R.r(10, 17),
          a0 = R.r(0, TAU),
          P = [];
        for (let k = 0; k < 3; k++) {
          const aa = a0 + (k / 3) * TAU;
          P.push(
            [x + Math.cos(aa) * rr, y + Math.sin(aa) * rr],
            [x + Math.cos(aa + TAU / 6) * rr * 0.45, y + Math.sin(aa + TAU / 6) * rr * 0.45],
          );
        }
        bf.push(P);
      }
      S.yellow.fillMany(
        R,
        bf.filter((_, i) => i % 4 !== 0),
        { erase: true },
      );
      S.blue.fillMany(R, bf, { erase: true });
      S.pink.fillMany(
        R,
        bf.filter((_, i) => i % 4 !== 0),
      );
      const BX = 716,
        BY = 386,
        BR = 30;
      S.same(['blue', 'yellow'], (sep, r) =>
        sep.line(
          r,
          [
            [BX, BY + 22],
            [BX + 2, BY + 38],
          ],
          { w: sep.ink === 'blue' ? 12 : 18, erase: sep.ink === 'yellow', tin: 0, tout: 0 },
        ),
      );
      const bell2 = [[BX - BR, BY + 14]].concat(arc(BX, BY + 14, BR, BR * 1.1, Math.PI, TAU, 20), [
        [BX + BR, BY + 14],
        [BX + BR + 5, BY + 24],
        [BX - BR - 5, BY + 24],
      ]);
      S.same(['yellow', 'pink', 'blue'], (sep, r) => sep.fill(r, bell2, { erase: true }));
      S.blue.tint(R, bell2, (x, y) => 0.08 + 0.8 * E.io(inv(BX - 16, BX + BR, x)), { cell: 6 });
      S.yellow.tint(R, bell2, (x, y) => 0.5 * E.io(inv(BX + 10, BX - BR, x)), { cell: 6 });
      S.blue.line(R, bell2.concat([bell2[0]]), { w: 5.5, tin: 0.02, tout: 0.02 });
      S.blue.line(R, arc(BX - 5, BY + 10, 16, 22, Math.PI + 0.35, Math.PI + 1.2, 6), {
        w: 4.5,
        erase: true,
      });
      S.blue.dot(R, BX, BY - 18, 5);
      S.blue.line(
        R,
        [
          [BX + 18, BY + 26],
          [BX + 34, BY + 32],
          [BX + 46, BY + 26],
        ],
        { w: 6 },
      );
      for (let k = 1; k <= 4; k++)
        S.same(['blue', 'yellow'], (sep, r) =>
          sep.ring(r, BX, BY - 4, 34 + k * 34, {
            a0: -1.95,
            span: 1.25,
            w: sep.ink === 'yellow' ? 13 : lerp(8, 4, k / 4),
            erase: sep.ink === 'yellow',
            tin: 0.2,
            tout: 0.25,
          }),
        );
    },
  );
  function d_clip(sep, clip, shapes, o = {}) {
    const C = clip.map((p) => p.slice()),
      P = shapes.map((Q) => Q.map((p) => p.slice()));
    return sep.raw(
      (c) => {
        pathOf(c, C);
        c.clip();
        c.beginPath();
        for (const Q of P) {
          c.moveTo(Q[0][0], Q[0][1]);
          for (let i = 1; i < Q.length; i++) c.lineTo(Q[i][0], Q[i][1]);
          c.closePath();
        }
        c.fill();
      },
      { erase: o.erase },
    );
  }
  plate(
    'fireworks',
    {
      about:
        'fireworks bursting over a harbour, their light doubled in the water, boats at anchor in silhouette',
      mood: 'wild',
    },
    (S, R) => {
      const HY = 700;
      S.blue.flood();
      S.pink.flood();
      S.pink.tint(R, FULL, toneLin(0, 0, 0, HY, 0.5, 0, E.io), { erase: true, cell: 10 });
      S.blue.dots(
        R,
        Array.from({ length: 50 }, () => [R.r(0, LW), R.r(0, 300), R.r(1, 2.4)]),
        { erase: true },
      );
      const bursts = [
        [300, 290, 250, 'gold', 72],
        [800, 200, 205, 'pink', 60],
        [650, 520, 118, 'white', 44],
        [110, 560, 92, 'orange', 34],
        [985, 530, 78, 'gold', 30],
      ];
      const kinds = {
        gold: [['blue', 'pink'], true],
        pink: [['blue'], false],
        white: [['blue', 'pink'], false],
        orange: [['blue'], true],
      };
      const refl = { gold: [], pink: [], white: [], orange: [] };
      for (const [cx, cy, r, kind, n] of bursts) {
        const [er, yel] = kinds[kind],
          s = r / 200;
        for (const k of er)
          S[k].tint(R, circ(cx, cy, r * 1.3), toneRad(cx, cy, r * 0.1, r * 1.3, 0.5, 0, E.io), {
            erase: true,
            cell: 8,
          });
        const trail = [];
        for (let y = HY - 10; y > cy + r * 0.15; y -= 14) trail.push([cx + Math.sin(y * 0.03) * 5, y]);
        for (const k of er)
          S[k].line(R, trail, {
            w: 3.2 * Math.max(0.7, s),
            erase: true,
            dry: 0.8,
            tin: 0.5,
            tout: 0.1,
          });
        const rays = [],
          stars = [],
          inner = [];
        for (let i = 0; i < n; i++) {
          const a = (i / n) * TAU + R.s() * 0.06,
            L = r * R.r(0.78, 1.04),
            g = r * 0.2,
            P = [];
          for (let t = 0.14; t <= 1.001; t += 0.086)
            P.push([cx + Math.cos(a) * L * t, cy + Math.sin(a) * L * t + g * t * t]);
          rays.push(P);
          const e = P[P.length - 1];
          stars.push([e[0], e[1], R.r(3, 6.5) * Math.max(0.6, s)]);
          if (i % 2 === 0)
            inner.push([
              cx + Math.cos(a + 0.05) * r * 0.42,
              cy + Math.sin(a + 0.05) * r * 0.42 + g * 0.15,
              R.r(2.4, 4.4) * Math.max(0.6, s),
            ]);
        }
        S.same(er.concat(yel ? ['yellow'] : []), (sep, rr) => {
          const e = sep.ink !== 'yellow';
          for (const P of rays)
            sep.line(rr, P, { w: 5.5 * Math.max(0.6, s), tin: 0.7, tout: 0.1, erase: e, press: 0.4 });
          sep.dots(rr, stars, { erase: e });
        });
        if (kind === 'gold') {
          S.blue.dots(R, inner, { erase: true });
          S.yellow.dots(R, inner, { erase: true });
        } else {
          S.same(['blue', 'pink'], (sep, rr) => sep.dots(rr, inner, { erase: true }));
          if (kind === 'pink') S.yellow.dots(R, inner);
        }
        const cr = [];
        for (let i = 0; i < 40 * s + 8; i++) {
          const a = R.r(0, TAU),
            d = R.r(0.3, 1.2) * r;
          cr.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.8 + r * 0.35, R.r(1.2, 2.6)]);
        }
        for (const k of er) S[k].dots(R, cr, { erase: true });
        const col = refl[kind];
        for (let i = 0; i < 120 * s + 20; i++) {
          const u = R.f() ** 1.5,
            y = HY + 10 + u * 380,
            sx = r * (0.3 + u * 0.55),
            x2 = cx + R.s() * sx * (0.3 + 0.7 * R.f());
          const w = R.r(8, 44) * (1 - u * 0.5) * Math.max(0.6, s),
            h = R.r(2.5, 6);
          col.push([
            [x2 - w / 2, y + R.s()],
            [x2 + w / 2, y + R.s()],
            [x2 + w / 2 - 2, y + h],
            [x2 - w / 2 + 2, y + h],
          ]);
        }
      }
      const rip = [];
      for (let i = 0; i < 320; i++) {
        const u = R.f() ** 1.3,
          y = HY + 12 + u * 390,
          x2 = R.r(-60, 1100),
          w = R.r(30, 170) * (0.4 + u),
          h = R.r(1.4, 3.4);
        rip.push([
          [x2, y],
          [x2 + w, y + R.s()],
          [x2 + w - 5, y + h],
          [x2 + 5, y + h],
        ]);
      }
      S.pink.fillMany(R, rip, { erase: true });
      for (const kind of Object.keys(refl)) {
        const [er, yel] = kinds[kind];
        for (const k of er) S[k].fillMany(R, refl[kind], { erase: true });
        if (yel) S.yellow.fillMany(R, refl[kind]);
      }
      const sky = [[-60, HY + 4]];
      let x = -60;
      while (x < 1140) {
        const w = R.r(40, 120),
          h = R.r(10, 58);
        sky.push([x, HY - h], [x + w, HY - h]);
        x += w;
      }
      sky.push([1140, HY + 4]);
      const CR = 880;
      S.same(['blue', 'pink', 'yellow'], (sep, r) => {
        sep.fill(r, sky, { rough: 0.8 });
        sep.line(
          r,
          [
            [CR - 14, HY],
            [CR - 10, HY - 250],
          ],
          { w: 9 },
        );
        sep.line(
          r,
          [
            [CR + 14, HY],
            [CR + 10, HY - 250],
          ],
          { w: 9 },
        );
        for (let k = 0; k < 8; k++) {
          const y0 = HY - k * 31,
            y1 = y0 - 31;
          sep.line(
            r,
            [
              [CR - 13, y0],
              [CR + 12, y1],
            ],
            { w: 3 },
          );
        }
        sep.line(
          r,
          [
            [CR - 210, HY - 250],
            [CR + 90, HY - 254],
          ],
          { w: 10 },
        );
        sep.line(
          r,
          [
            [CR - 190, HY - 236],
            [CR + 70, HY - 238],
          ],
          { w: 4 },
        );
        sep.line(
          r,
          [
            [CR, HY - 300],
            [CR - 200, HY - 252],
          ],
          { w: 3 },
        );
        sep.line(
          r,
          [
            [CR, HY - 300],
            [CR + 86, HY - 256],
          ],
          { w: 3 },
        );
        sep.line(
          r,
          [
            [CR, HY - 250],
            [CR, HY - 304],
          ],
          { w: 7 },
        );
        sep.line(
          r,
          [
            [CR - 150, HY - 250],
            [CR - 150, HY - 110],
          ],
          { w: 2.2 },
        );
        sep.fill(r, rect(CR - 170, HY - 110, 40, 30));
      });
      const lamps = [];
      for (let i = 0; i < 18; i++) lamps.push([R.r(0, LW), HY - R.r(8, 40), R.r(2, 3.4)]);
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dots(r, lamps, { erase: true }));
      S.yellow.dots(
        R,
        lamps.filter((_, i) => i % 3),
      );
      const boat = (bx, by, L, mast, dir, kind) => {
        const f = (P) => P.map(([x2, y]) => [bx + (x2 - bx) * dir, y]);
        const hull = f([
          [bx - L * 0.47, by - L * 0.08],
          [bx - L * 0.2, by - L * 0.07],
          [bx + L * 0.1, by - L * 0.075],
          [bx + L * 0.3, by - L * 0.09],
          [bx + L * 0.45, by - L * 0.115],
          [bx + L * 0.54, by - L * 0.14],
          [bx + L * 0.5, by - L * 0.07],
          [bx + L * 0.43, by + L * 0.02],
          [bx - L * 0.43, by + L * 0.025],
          [bx - L * 0.45, by - L * 0.02],
        ]);
        const xm = bx + dir * L * 0.1;
        const lit = [];
        S.same(['blue', 'pink', 'yellow'], (sep, r) => {
          sep.fill(r, hull, { rough: 1 });
          if (kind === 'sloop') {
            sep.fill(
              r,
              f([
                [bx - L * 0.27, by - L * 0.07],
                [bx - L * 0.25, by - L * 0.125],
                [bx + L * 0.02, by - L * 0.125],
                [bx + L * 0.07, by - L * 0.075],
              ]),
            );
            const top = [xm, by - mast],
              bow = f([[bx + L * 0.54, by - L * 0.14]])[0],
              stern = f([[bx - L * 0.46, by - L * 0.08]])[0];
            sep.line(r, [[xm, by - L * 0.09], [xm + dir * 2, by - mast * 0.5], top], {
              w: Math.max(3, L * 0.015),
              tin: 0,
              tout: 0.12,
              press: 0.3,
              wob: 0.8,
            });
            sep.line(
              r,
              [top, [lerp(top[0], bow[0], 0.5) + dir * 3, lerp(top[1], bow[1], 0.5) + 6], bow],
              { w: 2, tin: 0.1, tout: 0.08, press: 0.3, wob: 0.6 },
            );
            sep.line(
              r,
              [top, [lerp(top[0], stern[0], 0.5) - dir * 2, lerp(top[1], stern[1], 0.5) + 5], stern],
              { w: 1.7, tin: 0.1, tout: 0.08, press: 0.3, wob: 0.6 },
            );
            sep.line(r, [[xm, by - L * 0.2], f([[bx - L * 0.38, by - L * 0.165]])[0]], {
              w: Math.max(4, L * 0.02),
              tin: 0.05,
              tout: 0.2,
            });
            const ref2 = [];
            for (let k = 0; k < 8; k++) {
              const y = by + L * 0.07 + 8 + k * mast * 0.07,
                x2 = xm + (k % 2 ? 5 : -5) + r.s() * 3;
              ref2.push([
                [x2, y],
                [x2 + (k % 2 ? -8 : 8), y + mast * 0.04],
              ]);
            }
            for (const P of ref2) sep.line(r, P, { w: 3.2, tin: 0.2, tout: 0.3 });
          } else if (kind === 'launch') {
            sep.fill(
              r,
              f([
                [bx - L * 0.22, by - L * 0.075],
                [bx - L * 0.2, by - L * 0.25],
                [bx + L * 0.06, by - L * 0.25],
                [bx + L * 0.16, by - L * 0.08],
              ]),
            );
            sep.line(
              r,
              f([
                [bx - L * 0.12, by - L * 0.25],
                [bx - L * 0.12, by - L * 0.4],
              ]),
              { w: 3, tin: 0, tout: 0.2 },
            );
          } else
            sep.fill(
              r,
              f([
                [bx - L * 0.5, by - L * 0.11],
                [bx - L * 0.42, by - L * 0.11],
                [bx - L * 0.42, by + L * 0.14],
                [bx - L * 0.48, by + L * 0.14],
              ]),
            );
          const ref = [];
          for (let k = 1; k < 7; k++) {
            const y = by + L * 0.05 + k * Math.min(L * 0.035, 18),
              w = L * (0.8 - k * 0.1) * (kind === 'sloop' ? 0.7 : 1),
              h = Math.min(L * 0.018, 7);
            for (const s of [-1, 1]) {
              const x0 = bx + r.s() * 12 + (s < 0 ? -w / 2 : r.r(0, w * 0.12)),
                x1 = x0 + w * r.r(0.3, 0.45);
              ref.push([
                [x0, y],
                [x1, y],
                [x1 - 3, y + h],
                [x0 + 3, y + h],
              ]);
            }
          }
          sep.fillMany(r, ref);
        });
        if (kind === 'sloop')
          for (const u of [-0.2, -0.12, -0.04]) lit.push([bx + dir * L * u, by - L * 0.1, 3.2]);
        if (kind === 'launch')
          lit.push(
            ...f([
              [bx - L * 0.12, by - L * 0.17],
              [bx - L * 0.02, by - L * 0.17],
            ]).map(([x2, y]) => [x2, y, L * 0.03]),
          );
        if (lit.length) {
          S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dots(r, lit, { erase: true }));
          S.yellow.dots(R, lit);
        }
        if (kind === 'sloop') {
          S.same(['blue', 'pink'], (sep, r) => sep.dots(r, [[xm, by - mast - 2, 5]], { erase: true }));
          S.pink.dots(R, [[xm, by - mast - 2, 3]]);
        }
      };
      boat(170, 772, 84, 0, 1, 'dinghy');
      boat(830, 806, 196, 0, -1, 'launch');
      boat(420, 944, 440, 390, 1, 'sloop');
    },
  );
  plate(
    'balloons',
    {
      about:
        'hot-air balloons rising at dawn over layered hills, each balloon banded with its own pattern',
      mood: 'warm',
    },
    (S, R) => {
      S.yellow.tint(R, FULL, toneLin(0, 0, 0, 600, 0.32, 0.95, E.io), { cell: 8 });
      S.pink.tint(R, FULL, toneLin(0, 0, 0, 380, 0.42, 0, E.io), { cell: 7 });
      S.blue.tint(R, FULL, toneLin(0, 0, 0, 250, 0.26, 0, E.io), { cell: 9 });
      const SX = 720,
        SY = 548,
        SR = 84;
      S.yellow.tint(R, FULL, toneRad(SX, SY, SR, 420, 0.92, 0, E.out), { erase: true, cell: 8 });
      S.same(['yellow', 'pink', 'blue'], (sep, r) =>
        sep.fill(r, blob(r, SX, SY, SR, SR, 0.025, 60), { erase: true }),
      );
      for (let k = 0; k < 3; k++)
        S.yellow.ring(R, SX, SY, SR + 26 + k * 30, {
          w: 4 - k,
          span: R.r(1.2, 2.2),
          a0: Math.PI + R.r(0, 1.4),
          tin: 0.3,
          tout: 0.3,
        });
      const ridges = [
        [604, 46, 4e-3, -0.03, 3, 0.22, 0.16, 0.5, 0],
        [676, 80, 32e-4, 0.05, 7, 0.32, 0.42, 0.62, 0],
        [770, 120, 26e-4, -0.09, 11, 0.6, 0.6, 0.38, 0],
        [860, 140, 36e-4, 0.11, 13, 1, 0.5, 0, 1],
        [960, 150, 3e-3, -0.13, 17, 1, 0.82, 0.08, 0],
        [1052, 80, 5e-3, 0.06, 19, 1, 1, 0.5, 2],
      ];
      for (const [y0, amp, fs, tilt, sd, yv, bv, pv, trees] of ridges) {
        const crest = (x) => y0 + tilt * (x - 540) - amp * (fbm(x * fs + sd, sd, 5, 3) - 0.42) * 2.2;
        const top = [];
        for (let x = -60; x <= 1140; x += 10) top.push([x, crest(x)]);
        const P = top.concat([
          [1140, 1160],
          [-60, 1160],
        ]);
        S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, P, { erase: true, rough: 1 }));
        if (yv >= 1) S.yellow.fill(R, P, { rough: 1 });
        else S.yellow.tint(R, P, yv, { cell: 9 });
        S.blue.tint(R, P, (x, y) => bv * lerp(1, 0.55, E.io(inv(crest(x), crest(x) + 180, y))), {
          cell: 9,
        });
        if (pv)
          S.pink.tint(R, P, (x, y) => pv * lerp(1, 0.4, inv(crest(x), crest(x) + 160, y)), { cell: 9 });
        if (sd < 19) {
          const mv = (x, y) =>
            0.8 *
            E.io(inv(crest(x) + 40, crest(x) + 170, y)) *
            clamp((noise(x * 55e-4 + sd, sd, 9) - 0.28) * 2.4);
          const foot = top
            .map(([x, y]) => [x, y + 30])
            .concat(top.map(([x, y]) => [x, y + 190]).reverse());
          S.same(['blue', 'pink', 'yellow'], (sep, r) =>
            sep.tint(r, foot, mv, { erase: true, cell: 7, angle: 0.5 }),
          );
          S.same(['blue', 'pink'], (sep, r) =>
            sep.crayon(r, foot, {
              v: (x, y) => 0.5 * mv(x, y),
              angle: tilt * 0.6,
              sp: 4.6,
              w: 3,
              erase: true,
            }),
          );
        }
        if (trees) {
          const T = [];
          for (let i = 0; i < (trees === 2 ? 220 : 240); i++) {
            const x = R.r(-40, 1120);
            if (noise(x * 9e-3, sd, 4) < (trees === 2 ? 0.36 : 0.48)) continue;
            const d = trees === 2 ? R.r(2, 26) : R.r(4, 150),
              y = crest(x) + d,
              h = R.r(15, 36) * (trees === 2 ? 1.7 : lerp(0.7, 1.25, d / 150));
            T.push(
              R.p(trees === 2 ? 0.25 : 0.5)
                ? smooth(
                    [
                      [x - h * 0.3, y + 4],
                      [x - h * 0.26, y - h * 0.5],
                      [x, y - h * 1.25],
                      [x + h * 0.26, y - h * 0.5],
                      [x + h * 0.3, y + 4],
                    ],
                    true,
                    1,
                  )
                : blob(R, x, y - h * 0.45, h * 0.42, h * 0.52, 0.18, 14),
            );
          }
          S.blue.fillMany(R, T);
          if (trees === 2) {
            S.yellow.fillMany(R, T);
          }
        }
        S.blue.line(R, top.slice(1, -1), {
          w: 2.4 + sd * 0.12,
          dry: 0.5,
          press: 0.6,
          tin: 0.02,
          tout: 0.02,
        });
      }
      const balloon = (cx, cy, r, scheme, rot, ax) => {
        const T = (P) => turn(grow(P, cx, cy, ax, 1), cx, cy + r * 0.4, rot),
          C = (Q) => Q.map(T);
        const L = [];
        for (let i = 0; i <= 16; i++) {
          const a = -Math.PI / 2 - (i / 16) * Math.PI * 0.7;
          L.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
        }
        L.push([cx - r * 0.45, cy + r * 1], [cx - r * 0.23, cy + r * 1.22]);
        const env = T(smooth(L.concat(mirrorX(L, cx).reverse()), true, 1));
        const hw = (y) =>
          y <= cy + 0.59 * r
            ? Math.sqrt(Math.max(0, r * r - (y - cy) ** 2))
            : lerp(0.81 * r, 0.23 * r, inv(cy + 0.59 * r, cy + 1.22 * r, y));
        const cv = (x, y) => y + r * 0.13 * Math.sqrt(Math.max(0, 1 - ((x - cx) / r) ** 2));
        const X = (n) => Array.from({ length: n + 1 }, (_, i) => cx - r - 10 + (i * (2 * r + 20)) / n);
        const band = (y0, y1) => {
          const xs = X(16);
          return xs
            .map((x) => [x, cv(x, y0)])
            .concat(
              xs
                .slice()
                .reverse()
                .map((x) => [x, cv(x, y1)]),
            );
        };
        const zig = (y0, h, n) => {
          const A = [],
            B = [];
          X(n).forEach((x, i) => {
            const dy = i % 2 ? h * 0.5 : 0;
            A.push([x, cv(x, y0 + dy)]);
            B.push([x, cv(x, y0 + dy + h * 0.5)]);
          });
          return [A.concat(B.reverse())];
        };
        const dotsRow = (y, rr, n) =>
          Array.from({ length: n }, (_, i) => {
            const x = cx - r + ((i + 0.5) * 2 * r) / n,
              u = (x - cx) / r;
            return circ(x, cv(x, y), rr * Math.sqrt(Math.max(0.08, 1 - u * u)) * 1.15, 14);
          });
        const checks = (y0, h, n) => {
          const Q = [];
          for (let i = 0; i < n; i++)
            for (let j = 0; j < 2; j++)
              if ((i + j) % 2) {
                const xa = cx - r + (i * 2 * r) / n,
                  xb = xa + (2 * r) / n,
                  ya = y0 + (j * h) / 2,
                  yb = ya + h / 2;
                Q.push([
                  [xa, cv(xa, ya)],
                  [xb, cv(xb, ya)],
                  [xb, cv(xb, yb)],
                  [xa, cv(xa, yb)],
                ]);
              }
          return Q;
        };
        const gores = (n, pick) => {
          const Q = [];
          for (let k = 0; k < n; k++) {
            if (!pick(k)) continue;
            const f0 = Math.sin(-Math.PI / 2 + (k / n) * Math.PI),
              f1 = Math.sin(-Math.PI / 2 + ((k + 1) / n) * Math.PI),
              A = [],
              B = [];
            for (let y = cy - r; y <= cy + 1.23 * r; y += r / 14) {
              A.push([cx + hw(y) * f0, y]);
              B.push([cx + hw(y) * f1, y]);
            }
            Q.push(A.concat(B.reverse()));
          }
          return Q;
        };
        S.same(['blue', 'pink', 'yellow'], (sep, rr) => sep.fill(rr, env, { erase: true, rough: 0.6 }));
        if (scheme === 0) {
          S.pink.fill(R, env, { rough: 0.6 });
          d_clip(S.yellow, env, C(zig(cy - r * 0.56, r * 0.36, 12)));
          d_clip(S.pink, env, C([band(cy - r * 0.02, cy + r * 0.3)]), { erase: true });
          d_clip(S.blue, env, C(dotsRow(cy + r * 0.14, r * 0.065, 9)));
          d_clip(S.yellow, env, C([band(cy + r * 0.52, cy + r * 0.72)]));
        } else if (scheme === 1) {
          S.yellow.fill(R, env, { rough: 0.6 });
          d_clip(
            S.blue,
            env,
            C([
              band(cy - r * 0.12, cy),
              band(cy + r * 0.12, cy + r * 0.24),
              band(cy + r * 0.36, cy + r * 0.48),
            ]),
          );
          d_clip(S.pink, env, C(zig(cy - r * 0.76, r * 0.4, 10)));
        } else if (scheme === 2) {
          S.blue.fill(R, env, { rough: 0.6 });
          d_clip(S.blue, env, C(zig(cy - r * 0.54, r * 0.34, 10)), { erase: true });
          d_clip(S.yellow, env, C(checks(cy + r * 0.06, r * 0.36, 10)));
          d_clip(S.pink, env, C([band(cy + r * 0.66, cy + r * 1.3)]));
        } else if (scheme === 3) {
          d_clip(S.pink, env, C(gores(8, (k) => k % 2 === 0)));
          d_clip(S.yellow, env, C(gores(8, (k) => k % 4 === 0)));
        } else {
          S.pink.fill(R, env, { rough: 0.6 });
          S.yellow.fill(R, env, { rough: 0.6 });
          d_clip(S.pink, env, C(gores(10, (k) => k % 2 === 1)), { erase: true });
          d_clip(S.blue, env, C(gores(10, (k) => k % 4 === 1)));
        }
        S.blue.tint(R, env, (x, y) => 0.55 * E.io(inv(cx - r * 0.05, cx + r * 1.05, x)), {
          cell: r > 90 ? 8 : 6,
        });
        if (r > 90)
          S.yellow.tint(R, env, toneRad(cx, cy + r * 1.1, 0, r * 0.6, 0.9, 0, E.io), { cell: 7 });
        S.same(['blue', 'pink', 'yellow'], (sep, rr) =>
          sep.crayon(rr, env, {
            v: toneRad(cx - r * 0.42, cy - r * 0.42, 0, r * 0.5, 0.8, 0),
            angle: -0.9,
            sp: 3.4,
            w: 2.2,
            erase: true,
          }),
        );
        for (const f of [-0.82, -0.42, 0, 0.42, 0.82]) {
          const M = [];
          for (let y = cy - r * 0.99; y <= cy + 1.2 * r; y += r / 12) M.push([cx + hw(y) * f, y]);
          S.blue.line(R, T(M), { w: Math.max(1.6, r * 0.02), tin: 0.1, tout: 0.05, dry: 0.2 });
        }
        S.blue.line(R, env.concat([env[0]]), {
          w: Math.max(2.5, r * 0.03),
          tin: 0.01,
          tout: 0.01,
          press: 0.5,
        });
        const by = cy + r * 1.52,
          bw = r * 0.15;
        S.blue.line(
          R,
          T([
            [cx - r * 0.22, cy + r * 1.22],
            [cx - bw, by],
          ]),
          { w: 1.8, tin: 0, tout: 0, wob: 0.5 },
        );
        S.blue.line(
          R,
          T([
            [cx + r * 0.22, cy + r * 1.22],
            [cx + bw, by],
          ]),
          { w: 1.8, tin: 0, tout: 0, wob: 0.5 },
        );
        const bask = T([
          [cx - bw, by],
          [cx + bw, by],
          [cx + bw * 0.85, by + r * 0.17],
          [cx - bw * 0.85, by + r * 0.17],
        ]);
        S.same(['blue', 'pink', 'yellow'], (sep, rr) =>
          sep.fill(rr, bask, { erase: sep.ink === 'blue' }),
        );
        S.blue.tint(R, bask, 0.45, { cell: 5 });
        S.blue.line(R, bask.concat([bask[0]]), { w: Math.max(2, r * 0.02), tin: 0, tout: 0 });
        const flame = T(
          smooth(
            [
              [cx - r * 0.07, cy + r * 1.22],
              [cx, cy + r * 1],
              [cx + r * 0.07, cy + r * 1.22],
              [cx, cy + r * 1.28],
            ],
            true,
            2,
          ),
        );
        S.same(['blue', 'pink'], (sep, rr) => sep.fill(rr, flame, { erase: true }));
        S.same(['pink', 'yellow'], (sep, rr) => sep.fill(rr, flame));
      };
      balloon(150, 100, 36, 4, -0.05, 0.95);
      balloon(606, 132, 58, 2, 0.06, 1.06);
      balloon(706, 790, 40, 3, 0.04, 0.9);
      balloon(962, 632, 62, 1, -0.06, 1);
      balloon(826, 300, 104, 4, 0.05, 0.93);
      balloon(318, 352, 152, 0, -0.035, 1.03);
    },
  );
  plate(
    'rocket',
    {
      about:
        'a rocket lifting off beside its gantry on a pink and yellow flame, into a huge rolling plume of smoke',
      mood: 'bright',
    },
    (S, R) => {
      const RX = 452,
        NY = 60,
        BY = 500,
        RW = 46;
      S.blue.tint(R, FULL, toneLin(0, 0, 0, 800, 0.88, 0.34, E.io), { cell: 9 });
      S.pink.tint(R, FULL, toneLin(0, 380, 0, 900, 0, 0.2), { cell: 9 });
      const GX0 = 640,
        GX1 = 716,
        GT = 150;
      S.same(['blue', 'pink'], (sep, r) => {
        sep.line(
          r,
          [
            [GX0, 1100],
            [GX0 + 2, GT],
          ],
          { w: 9, tin: 0, tout: 0 },
        );
        sep.line(
          r,
          [
            [GX1, 1100],
            [GX1 - 1, GT],
          ],
          { w: 9, tin: 0, tout: 0 },
        );
        for (let y = GT; y < 1080; y += 46) {
          sep.line(
            r,
            [
              [GX0, y],
              [GX1, y + 46],
            ],
            { w: 3.4, tin: 0.02, tout: 0.02, wob: 0.8, press: 0.3 },
          );
          sep.line(
            r,
            [
              [GX1, y],
              [GX0, y + 46],
            ],
            { w: 3.4, tin: 0.02, tout: 0.02, wob: 0.8, press: 0.3 },
          );
          sep.line(
            r,
            [
              [GX0 - 4, y],
              [GX1 + 4, y],
            ],
            { w: 4.6, tin: 0.02, tout: 0.02, wob: 0.8, press: 0.3 },
          );
        }
        sep.line(
          r,
          [
            [GX0 - 50, GT],
            [GX1 + 130, GT - 4],
          ],
          { w: 11 },
        );
        sep.line(
          r,
          [
            [GX0 + 38, GT],
            [GX0 + 38, GT - 56],
          ],
          { w: 6 },
        );
        sep.line(
          r,
          [
            [GX0 + 38, GT - 56],
            [GX0 - 50, GT - 2],
          ],
          { w: 2.5 },
        );
        sep.line(
          r,
          [
            [GX0 + 38, GT - 56],
            [GX1 + 130, GT - 6],
          ],
          { w: 2.5 },
        );
        sep.line(
          r,
          [
            [GX1 + 110, GT - 4],
            [GX1 + 110, GT + 90],
          ],
          { w: 2 },
        );
        sep.fill(r, rect(GX1 + 98, GT + 90, 24, 16));
        for (const y of [310, 430, 560]) {
          sep.line(
            r,
            [
              [GX1, y],
              [GX1 + 110, y - 36],
            ],
            { w: 8 },
          );
          sep.line(
            r,
            [
              [GX1, y + 24],
              [GX1 + 110, y - 36],
            ],
            { w: 3 },
          );
        }
        sep.line(
          r,
          [
            [GX0, 240],
            [GX0 - 78, 236],
          ],
          { w: 9 },
        );
        sep.line(
          r,
          [
            [GX0, 264],
            [GX0 - 78, 238],
          ],
          { w: 3 },
        );
      });
      const FT = BY + 32,
        FL = 330,
        glB = blob(R, RX, FT + 150, 340, 380, 0.35, 48),
        gl2 = (x, y) =>
          toneRad(RX, FT + 150, 40, 360, 1, 0, E.io)(x, y) *
          (0.7 + 0.5 * fbm(x * 8e-3, y * 8e-3, 51, 2));
      S.blue.tint(R, glB, gl2, { erase: true, cell: 9 });
      S.yellow.tint(R, glB, (x, y) => 0.7 * gl2(x, y), { cell: 9 });
      S.pink.tint(R, glB, (x, y) => 0.4 * gl2(x, y), { cell: 9 });
      const fw = (t) =>
        t < 0.1
          ? lerp(28, 56, E.out(t / 0.1))
          : t < 0.5
            ? lerp(56, 46, (t - 0.1) / 0.4)
            : lerp(46, 96, E.in((t - 0.5) / 0.5) ** 0.7) *
              (1 + 0.16 * Math.sin(t * 30) * inv(0.55, 1, t));
      const spine = smooth(
        [
          [RX, FT],
          [RX + 3, FT + FL * 0.45],
          [RX - 4, FT + FL],
        ],
        false,
        2,
      );
      const outer = ribbon(spine, (t) => fw(t) * 1.2 + 2, 5),
        mid = ribbon(spine, (t) => fw(t) * 0.74, 5),
        core = ribbon(spine, (t) => Math.min(fw(t), 50) * 0.3 * (1 - t), 5);
      S.blue.fill(R, outer, { erase: true, rough: 5 });
      S.same(['pink', 'yellow'], (sep, r) => sep.fill(r, outer, { rough: 5 }));
      S.pink.fill(R, mid, { erase: true, rough: 4 });
      S.pink.crayon(R, outer, {
        v: (x, y) => 0.5 * inv(FT + FL * 0.45, FT + FL, y),
        angle: Math.PI / 2 - 0.06,
        sp: 5,
        w: 3,
        erase: true,
      });
      S.pink.crayon(R, outer, { v: 0.3, angle: Math.PI / 2 + 0.04, sp: 6, w: 3.4, erase: true });
      S.yellow.fill(R, core, { erase: true, rough: 1.2 });
      for (let k = 0; k < 4; k++) {
        const y = FT + 50 + k * 46,
          s = 17 - k * 3.5;
        S.yellow.fill(
          R,
          [
            [RX, y - s * 1.7],
            [RX + s, y],
            [RX, y + s * 1.7],
            [RX - s, y],
          ],
          { erase: true, rough: 0.6 },
        );
      }
      const sparks = [];
      for (let i = 0; i < 70; i++) {
        const a = R.r(0, TAU),
          d = R.r(60, 260);
        sparks.push([RX + Math.cos(a) * d * 1.1, FT + 230 + Math.sin(a) * d * 0.5, R.r(1.8, 4.2)]);
      }
      S.blue.dots(R, sparks, { erase: true });
      S.yellow.dots(R, sparks);
      const glow = toneRad(RX, 860, 0, 560, 1, 0, E.io),
        puffs = [];
      for (let i = 0; i < 18; i++) {
        const side = i % 2 ? 1 : -1,
          d = R.r(130, 720),
          x = RX + side * d,
          y = 800 - 290 * E.io(inv(100, 700, d)) + R.r(-30, 30);
        puffs.push([x, y, R.r(80, 128) * (0.85 + d / 1500)]);
      }
      for (let i = 0; i < 12; i++) {
        const x = lerp(-60, 1140, i / 11) + R.r(-40, 40),
          d = Math.abs(x - RX);
        puffs.push([x, 900 - 170 * E.io(inv(100, 650, d)) + R.r(0, 50), R.r(110, 160)]);
      }
      puffs.push([RX - 130, 870, 115], [RX + 140, 860, 120], [RX, 915, 125]);
      for (let i = 0; i < 9; i++)
        puffs.push([-100 + i * 165 + R.r(-30, 30), 1070 + R.r(-30, 30), R.r(140, 190)]);
      for (const [x, y, r] of puffs) {
        const P = blob(R, x, y, r, r * 0.84, 0.2, 40);
        S.same(['blue', 'pink', 'yellow'], (sep, rr) => sep.fill(rr, P, { erase: true, rough: 1.5 }));
        const sgn = x > RX ? 1 : -1;
        S.blue.tint(
          R,
          P,
          (px, py) =>
            0.82 *
            E.io(clamp(((px - x) * sgn * 0.55 + (py - y) * 0.8) / r + 0.35)) *
            (1 - glow(px, py) * 0.85),
          { cell: 8 },
        );
        S.yellow.tint(
          R,
          P,
          (px, py) =>
            glow(px, py) * clamp(1.15 - Math.hypot(px - x + (x - RX) * 0.25, py - y + r * 0.2) / r),
          { cell: 8 },
        );
        S.pink.tint(
          R,
          P,
          (px, py) => 0.6 * glow(px, py) ** 1.6 * clamp(1.2 - Math.hypot(px - x, py - y) / r),
          { cell: 8 },
        );
        const n = P.length,
          top = [];
        for (let k = Math.floor(n * 0.52); k <= Math.floor(n * 0.98); k++) top.push(P[k % n]);
        S.blue.line(R, top, { w: 3.4, tin: 0.2, tout: 0.3, dry: 0.35, press: 0.5 });
      }
      const nose = [];
      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        nose.push([RX - RW * Math.sin((t * Math.PI) / 2) ** 0.62, NY + t * 130]);
      }
      const bodyL = nose.concat([[RX - RW, BY]]),
        rocket = bodyL.concat(mirrorX(bodyL, RX).reverse());
      const finL = [
          [RX - RW + 2, BY - 120],
          [RX - RW - 46, BY - 34],
          [RX - RW - 50, BY + 22],
          [RX - RW + 2, BY - 4],
        ],
        finR = mirrorX(finL, RX);
      const bell2 = [
        [RX - 26, BY - 2],
        [RX + 26, BY - 2],
        [RX + 36, BY + 36],
        [RX - 36, BY + 36],
      ];
      S.same(['blue', 'pink', 'yellow'], (sep, r) => {
        for (const P of [rocket, finL, finR, bell2]) sep.fill(r, P, { erase: true, rough: 0.5 });
      });
      S.blue.tint(R, rocket, (x) => 0.72 * E.io(inv(RX - 8, RX + RW, x)), { cell: 6 });
      const cap = nose.slice(0, 8).concat(mirrorX(nose.slice(0, 8), RX).reverse());
      S.pink.fill(R, cap, { rough: 0.5 });
      S.pink.fill(R, rect(RX - RW, 250, RW * 2, 22), { rough: 0.5 });
      S.pink.fill(R, rect(RX - RW, BY - 132, RW * 2, 26), { rough: 0.5 });
      S.blue.fill(R, rect(RX - RW, 320, RW, 30), { rough: 0.5 });
      S.blue.fill(R, rect(RX, 350, RW, 30), { rough: 0.5 });
      for (const P of [finL, finR, bell2])
        S.same(['blue', 'pink'], (sep, r) => sep.fill(r, P, { rough: 0.5 }));
      S.yellow.tint(R, bell2, 0.6, { cell: 5 });
      S.blue.line(R, rocket.concat([rocket[0]]), {
        w: 4.2,
        tin: 0.01,
        tout: 0.01,
        press: 0.6,
        wob: 1.5,
      });
      S.same(['blue', 'pink'], (sep, r) =>
        sep.line(
          r,
          [
            [RX - RW * 0.55, 170],
            [RX - RW * 0.6, BY - 20],
          ],
          { w: 6, erase: true, dry: 0.6, tin: 0.2, tout: 0.3 },
        ),
      );
      S.blue.dot(R, RX, 200, 10);
      S.blue.dot(R, RX, 200, 5, { erase: true });
    },
  );
  plate(
    'ferris',
    {
      about: 'a ferris wheel lit up at a fair at dusk, strings of bulbs, a thin crescent moon',
      mood: 'warm',
    },
    (S, R) => {
      const WX = 612,
        WY = 420,
        WR = 322,
        N = 18;
      S.pink.tint(R, FULL, toneLin(0, 0, 0, 900, 1, 0.55, E.io), { cell: 9 });
      S.yellow.tint(R, FULL, toneLin(0, 180, 0, 900, 0, 0.95, E.io), { cell: 9 });
      S.blue.tint(R, FULL, toneLin(0, 0, 0, 470, 0.74, 0, E.io), { cell: 9 });
      S.same(['blue', 'pink'], (sep, r) =>
        sep.dots(
          r,
          Array.from({ length: 30 }, () => [R.r(0, LW), R.r(0, 240), R.r(1.4, 3)]),
          { erase: true },
        ),
      );
      const cres = ribbon(
        arc(150, 158, 50, 50, -1, -4.9, 30),
        (t) => Math.sin(Math.PI * t) ** 0.9 * 20 + 0.6,
        3,
      );
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, cres, { erase: true, rough: 0.5 }));
      S.same(['blue', 'pink'], (sep, r) => {
        sep.ring(r, WX, WY, WR, { w: 11, over: 0.02 });
        sep.ring(r, WX, WY, WR * 0.88, { w: 6, over: 0.02 });
        sep.ring(r, WX, WY, WR * 0.3, { w: 5, over: 0.02 });
        for (let k = 0; k < N; k++) {
          const a = (k / N) * TAU,
            a2 = ((k + 1) / N) * TAU;
          sep.line(
            r,
            [
              [WX + Math.cos(a) * 20, WY + Math.sin(a) * 20],
              [WX + Math.cos(a) * WR, WY + Math.sin(a) * WR],
            ],
            { w: 5.5, tin: 0.02, tout: 0.02, press: 0.3, wob: 0.8 },
          );
          sep.line(
            r,
            [
              [WX + Math.cos(a) * WR * 0.88, WY + Math.sin(a) * WR * 0.88],
              [WX + Math.cos(a2) * WR, WY + Math.sin(a2) * WR],
            ],
            { w: 2.4, tin: 0, tout: 0 },
          );
        }
        sep.line(
          r,
          [
            [WX, WY],
            [WX - 250, 1120],
          ],
          { w: 20, tin: 0.01, tout: 0, press: 0.3, wob: 0.8 },
        );
        sep.line(
          r,
          [
            [WX, WY],
            [WX + 250, 1120],
          ],
          { w: 20, tin: 0.01, tout: 0, press: 0.3, wob: 0.8 },
        );
        sep.line(
          r,
          [
            [WX - 130, 780],
            [WX + 130, 780],
          ],
          { w: 8 },
        );
        sep.line(
          r,
          [
            [WX - 190, 950],
            [WX + 190, 950],
          ],
          { w: 8 },
        );
        sep.line(
          r,
          [
            [WX - 130, 780],
            [WX + 190, 950],
          ],
          { w: 4 },
        );
        sep.line(
          r,
          [
            [WX + 130, 780],
            [WX - 190, 950],
          ],
          { w: 4 },
        );
        sep.dot(r, WX, WY, 28);
      });
      const bulbs = [];
      for (let k = 0; k < N; k++) {
        const a = (k / N) * TAU;
        for (let t = 0.17; t < 0.86; t += 0.075)
          bulbs.push([WX + Math.cos(a) * WR * t, WY + Math.sin(a) * WR * t, R.r(3.6, 5)]);
      }
      for (let k = 0; k < 96; k++) {
        const a = (k / 96) * TAU;
        bulbs.push([WX + Math.cos(a) * WR, WY + Math.sin(a) * WR, R.r(4.4, 6)]);
      }
      for (let i = bulbs.length - 1; i >= 0; i--) if (R.p(1 / 12)) bulbs.splice(i, 1);
      S.blue.dots(
        R,
        bulbs.map(([x, y, r]) => [x, y, r * 1.6]),
        { erase: true },
      );
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dots(r, bulbs, { erase: true }));
      S.yellow.dots(
        R,
        bulbs.filter((_, i) => i % 3 !== 0),
      );
      S.same(['blue', 'pink'], (sep, r) => sep.dot(r, WX, WY, 11, { erase: true }));
      S.yellow.dot(R, WX, WY, 11);
      const cab = { Y: [], O: [], B: [], W: [] },
        roofs = [],
        hang = [],
        win = { paper: [], blue: [] };
      for (let k = 0; k < N; k++) {
        const a = (k / N) * TAU + TAU / N / 2,
          x = WX + Math.cos(a) * WR,
          y = WY + Math.sin(a) * WR,
          key = 'YBOW'[k % 4];
        const body = smooth(
          [
            [x - 22, y + 26],
            [x + 22, y + 26],
            [x + 25, y + 54],
            [x + 14, y + 68],
            [x - 14, y + 68],
            [x - 25, y + 54],
          ],
          true,
          1,
        );
        cab[key].push(body);
        roofs.push([
          [x - 28, y + 28],
          [x - 4, y + 12],
          [x + 4, y + 12],
          [x + 28, y + 28],
        ]);
        hang.push([x, y]);
        (key === 'Y' || key === 'W' ? win.blue : win.paper).push(d_quad(R, x - 15, y + 34, 30, 13, 1));
      }
      const allCab = cab.Y.concat(cab.O, cab.B, cab.W);
      for (const k of ['blue', 'pink', 'yellow']) S[k].fillMany(R, allCab, { erase: true });
      S.yellow.fillMany(R, cab.Y.concat(cab.O));
      S.pink.fillMany(R, cab.O);
      S.blue.fillMany(R, cab.B);
      d_tints(S.pink, R, cab.W, 0.35, { cell: 5 });
      for (const k of ['blue', 'pink', 'yellow']) S[k].fillMany(R, win.paper, { erase: true });
      S.blue.fillMany(R, win.blue);
      S.same(['blue', 'pink'], (sep, r) => {
        sep.fillMany(r, roofs);
        for (const [x, y] of hang)
          sep.line(
            r,
            [
              [x, y],
              [x + r.s(), y + 16],
            ],
            { w: 3, tin: 0, tout: 0 },
          );
      });
      for (const P of allCab) S.blue.line(R, P.concat([P[0]]), { w: 2.6, tin: 0.02, tout: 0.02 });
      const tent = (cx, base, hw, peak, n) => {
        const L = [];
        for (let i = 0; i <= 10; i++) {
          const t = i / 10;
          L.push([cx - hw * t, peak + (base - peak) * t ** 1.7]);
        }
        const roof = L.slice().reverse().concat(mirrorX(L, cx).slice(1));
        const P = roof.concat([
          [cx + hw, 1160],
          [cx - hw, 1160],
        ]);
        S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, P, { erase: true, rough: 1 }));
        const st = [];
        for (let i = 0; i < n; i += 2) {
          const x0 = cx - hw + (i * 2 * hw) / n,
            x1 = x0 + (2 * hw) / n;
          st.push([
            [cx, peak],
            [x0, base],
            [x0, 1160],
            [x1, 1160],
            [x1, base],
          ]);
        }
        d_clip(S.pink, P, st);
        S.blue.tint(R, P, (x) => 0.5 * E.io(inv(cx - hw * 0.2, cx + hw, x)), { cell: 7 });
        S.yellow.tint(R, P, (x, y) => 0.35 * inv(base, base + 200, y), { cell: 7 });
        const val = [];
        for (let i = 0; i < n * 2; i++) {
          const x = cx - hw + ((i + 0.5) * hw) / n;
          val.push(arc(x, base - 2, hw / n / 2, (hw / n) * 0.45, 0, Math.PI, 10));
        }
        S.same(['pink', 'yellow'], (sep, r) => sep.fillMany(r, val));
        S.blue.fillMany(R, val, { erase: true });
        S.blue.line(R, roof, { w: 4.5, tin: 0.02, tout: 0.02 });
        S.same(['blue', 'pink'], (sep, r) =>
          sep.line(
            r,
            [
              [cx, peak + 4],
              [cx + 1, peak - 50],
            ],
            { w: 4, tin: 0, tout: 0.2 },
          ),
        );
        S.pink.fill(
          R,
          [
            [cx + 2, peak - 50],
            [cx + 34, peak - 40],
            [cx + 2, peak - 30],
          ],
          { rough: 0.5 },
        );
        S.blue.fill(
          R,
          [
            [cx + 2, peak - 50],
            [cx + 34, peak - 40],
            [cx + 2, peak - 30],
          ],
          { erase: true },
        );
        return [cx, peak - 40];
      };
      const t1 = tent(170, 850, 210, 700, 10),
        t2 = tent(975, 890, 150, 790, 8);
      const stalls = [];
      let sx = 300;
      while (sx < 850) {
        const w = R.r(96, 150),
          h = R.r(996, 1024);
        stalls.push([sx, w, h]);
        sx += w + R.r(6, 16);
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) =>
        sep.fillMany(
          r,
          stalls.map(([x, w, h]) => d_quad(r, x + 4, h, w - 8, 200, 1)),
        ),
      );
      const counters = [],
        vals = [];
      for (const [x, w, h] of stalls) {
        const roof = [
            [x - 8, h + 4],
            [x + w * 0.5, h - 36],
            [x + w + 8, h + 4],
          ],
          n = 6,
          st = [];
        S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fill(r, roof, { erase: true, rough: 0.6 }));
        for (let i = 0; i < n; i += 2)
          st.push([
            [x + w * 0.5, h - 36],
            [x - 8 + (i * (w + 16)) / n, h + 6],
            [x - 8 + ((i + 1) * (w + 16)) / n, h + 6],
          ]);
        d_clip(S.pink, roof, st);
        S.yellow.tint(R, roof, 0.3, { cell: 6 });
        S.blue.tint(R, roof, (x0) => 0.4 * inv(x + w * 0.5, x + w + 8, x0), { cell: 6 });
        for (let i = 0; i < n; i++)
          vals.push(arc(x - 8 + ((i + 0.5) * (w + 16)) / n, h + 3, (w + 16) / n / 2, 8, 0, Math.PI, 8));
        S.blue.line(R, roof, { w: 3.4, tin: 0.02, tout: 0.02, press: 0.4 });
        counters.push(d_quad(R, x + w * 0.2, 1040 + R.r(-5, 5), w * 0.6, 24, 2));
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.fillMany(r, vals, { erase: true }));
      S.same(['pink', 'yellow'], (sep, r) => sep.fillMany(r, vals));
      for (const k of ['blue', 'pink', 'yellow']) S[k].fillMany(R, counters, { erase: true });
      S.yellow.fillMany(
        R,
        counters.filter((_, i) => i % 2 === 0),
      );
      S.pink.fillMany(
        R,
        counters.filter((_, i) => i % 3 === 0),
      );
      const sag = (a, b, s, n) =>
        Array.from({ length: n + 1 }, (_, i) => {
          const t = i / n;
          return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + s * 4 * t * (1 - t)];
        });
      const lines = [
        sag([-60, 640], t1, 60, 20),
        sag(t1, [WX - 180, 860], 70, 28),
        sag([WX + 180, 860], t2, 60, 20),
        sag(t2, [1140, 700], 40, 12),
        sag([-60, 930], [1140, 900], 110, 60),
      ];
      const sb = [];
      for (const P of lines) {
        S.same(['blue', 'pink'], (sep, r) => sep.line(r, P, { w: 2.4, tin: 0, tout: 0 }));
        for (let i = 1; i < P.length; i++) sb.push([P[i][0], P[i][1] + 5, 5.4]);
      }
      S.same(['blue', 'pink', 'yellow'], (sep, r) => sep.dots(r, sb, { erase: true }));
      S.yellow.dots(
        R,
        sb.filter((_, i) => i % 3 !== 2),
      );
      S.pink.dots(
        R,
        sb.filter((_, i) => i % 3 === 0),
      );
    },
  );
  function e_stars(R, n, ok, r0 = 0.8, r1 = 3) {
    const out = [];
    for (let g = 0; out.length < n && g < n * 12; g++) {
      const x = R.r(-8, LW + 8),
        y = R.r(-8, LH + 8);
      if (ok && !ok(x, y)) continue;
      const q = R.f();
      out.push([x, y, lerp(r0, r1, q * q * q)]);
    }
    return out;
  }
  function e_glint(sep, R, x, y, L, o = {}) {
    const w = o.w ?? 2.6;
    sep.line(
      R,
      [
        [x - L, y],
        [x + L, y],
      ],
      { w, tin: 0.5, tout: 0.5, wob: 0.3, jit: 0.1, ...o },
    );
    sep.line(
      R,
      [
        [x, y - L * 1.3],
        [x, y + L * 1.3],
      ],
      { w, tin: 0.5, tout: 0.5, wob: 0.3, jit: 0.1, ...o },
    );
    return sep;
  }
  const e_dash = (x, y, a, L, w) => {
    const c = Math.cos(a),
      s = Math.sin(a);
    return [
      [x - (c * L) / 2, y - (s * L) / 2],
      [x - (s * w) / 2, y + (c * w) / 2],
      [x + (c * L) / 2, y + (s * L) / 2],
      [x + (s * w) / 2, y - (c * w) / 2],
    ];
  };
  function e_pine(R, x, yb, h, w, tiers = 7) {
    const L = [],
      Rt = [],
      ledges = [];
    for (let i = 0; i < tiers; i++) {
      const t = i / tiers,
        y = yb - h * 0.08 - h * 0.86 * t,
        hw = w * Math.pow(1 - t, 0.85) * R.r(0.85, 1.12),
        up = ((h * 0.86) / tiers) * 0.62;
      const dl = hw * R.r(0.85, 1.1),
        dr = hw * R.r(0.85, 1.1);
      L.push([x - dl, y + R.r(-1, 3)], [x - dl * 0.28 - 1.5, y - up]);
      Rt.push([x + dr, y + R.r(-1, 3)], [x + dr * 0.28 + 1.5, y - up]);
      ledges.push(
        [
          [x - dl * 0.3, y - up * 0.7],
          [x - dl * 0.95, y - 1],
        ],
        [
          [x + dr * 0.3, y - up * 0.7],
          [x + dr * 0.95, y - 1],
        ],
      );
    }
    const poly = [[x - w * 0.07, yb + 6]].concat(L, [[x, yb - h]], Rt.reverse(), [
      [x + w * 0.07, yb + 6],
    ]);
    return { poly, ledges };
  }
  const e_ridged = (x, s) => 1 - Math.abs(noise(x, 0.5, s) * 2 - 1);
  plate(
    'dish',
    {
      about: 'a radio telescope dish listening to a spiral galaxy in a sky full of stars',
      mood: 'night',
    },
    (S, R) => {
      S.pink.flood();
      S.blue.flood();
      S.blue.tint(R, FULL, toneLin(0, 400, 0, 860, 0, 0.92, E.io), { erase: true, cell: 10 });
      const gx = 800,
        gy = 222,
        gq = 0.56,
        ga = -0.42,
        gc = Math.cos(ga),
        gs = Math.sin(ga);
      const G = (u, v) => [gx + u * gc - v * gq * gs, gy + u * gs + v * gq * gc];
      const gd = (x, y) => {
        const dx = x - gx,
          dy = y - gy;
        return Math.hypot(dx * gc + dy * gs, (-dx * gs + dy * gc) / gq);
      };
      const gbox = rect(gx - 380, gy - 300, 760, 600);
      S.blue.tint(R, gbox, (x, y) => 0.6 * Math.pow(1 - inv(0, 190, gd(x, y)), 2.4), {
        erase: true,
        cell: 7,
      });
      S.pink.tint(R, gbox, (x, y) => Math.pow(1 - inv(0, 80, gd(x, y)), 1.2), { erase: true, cell: 6 });
      S.yellow.tint(R, gbox, (x, y) => Math.pow(1 - inv(0, 130, gd(x, y)), 1.1), { cell: 6 });
      const arm = [],
        armW = [],
        armY = [],
        lane = [];
      const armAt = (k, t, off) => {
        const a = k * Math.PI + t * 4.4 + 0.2,
          r = 22 + 250 * Math.pow(t, 1.05) + off;
        return G(Math.cos(a) * r, Math.sin(a) * r);
      };
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < 1500; i++) {
          const t = Math.pow(R.f(), 0.8) * 0.9;
          if (t > 0.55 && R.p(inv(0.55, 0.9, t) * 0.85)) continue;
          const off = lerp(26, 8, t) * Math.pow(R.f(), 1.5) * (R.p(0.5) ? 1 : -1);
          const [x, y] = armAt(k, t, off),
            s = lerp(4.2, 1.4, t) * R.r(0.5, 1.1);
          arm.push([x, y, s]);
          if (t < 0.5 && Math.abs(off) < 10 && R.p(0.6)) armW.push([x, y, s * 0.8]);
          if (R.p(0.05)) armY.push([x, y, s * 1.3]);
        }
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < 360; i++) {
          const t = R.r(0.18, 0.72),
            [x, y] = armAt(k, t, -lerp(18, 12, t));
          lane.push([x + R.s() * 4, y + R.s() * 4, R.r(1.4, 3.4)]);
        }
      S.blue.dots(R, arm, { erase: true });
      S.pink.dots(R, armW, { erase: true });
      S.yellow.dots(R, armY);
      S.same(['blue', 'pink'], (sep, q) => sep.dots(q, lane));
      const stars = e_stars(R, 1100, (x, y) => y < 870 && gd(x, y) > 150, 0.7, 4.2);
      S.same(['blue', 'pink'], (sep) => sep.dots(R, stars, { erase: true }));
      S.yellow.dots(
        R,
        stars.filter((p, i) => i % 7 === 0).map(([x, y, r]) => [x, y, r + 1]),
      );
      const dx0 = 390,
        dy0 = 640,
        rx = 320,
        ry = 122,
        rot = 0.42,
        nx = Math.sin(rot),
        ny = -Math.cos(rot),
        rc = Math.cos(rot),
        rsn = Math.sin(rot);
      const rim = (a) => [
        dx0 + Math.cos(a) * rx * rc - Math.sin(a) * ry * rsn,
        dy0 + Math.cos(a) * rx * rsn + Math.sin(a) * ry * rc,
      ];
      const er = (x, y) => {
        const u = (x - dx0) * rc + (y - dy0) * rsn,
          v = -(x - dx0) * rsn + (y - dy0) * rc;
        return Math.hypot(u / rx, v / ry);
      };
      const face = oval(dx0, dy0, rx, ry, rot, 110);
      const vx = dx0 - nx * 46,
        vy = dy0 - ny * 46;
      const fx = vx + nx * 340,
        fy = vy + ny * 340;
      const toF = Math.atan2(fy - gy, fx - gx),
        dist = Math.hypot(fy - gy, fx - gx);
      for (let k = 0; k < 4; k++) {
        const r = dist * (0.42 + k * 0.17),
          span = 0.46 + k * 0.1;
        S.same(['blue', 'pink', 'yellow'], (sep, q) =>
          sep.ring(q, gx, gy, r, {
            a0: toF - span / 2,
            span,
            w: sep.ink === 'yellow' ? 5 : 10,
            erase: sep.ink !== 'yellow',
            tin: 0.3,
            tout: 0.3,
            dr: 4e-3,
          }),
        );
      }
      const far = [],
        near = [];
      const farY = (x) =>
        842 +
        Math.sin(x * 6e-3 + 2.2) * 30 +
        (noise(x * 0.015, 2, 52) - 0.5) * 26 -
        Math.max(0, x - 700) * 0.12;
      const nearY = (x) => 955 + Math.sin(x * 42e-4 + 0.3) * 30 + (noise(x * 0.012, 1, 51) - 0.5) * 26;
      for (let x = -60; x <= 1140; x += 12) {
        far.push([x, farY(x)]);
        near.push([x, nearY(x)]);
      }
      const farP = far.concat([
          [1140, 1140],
          [-60, 1140],
        ]),
        nearP = near.concat([
          [1140, 1140],
          [-60, 1140],
        ]);
      S.yellow.fill(R, farP, { erase: true });
      S.pink.fill(R, farP, { erase: true });
      S.blue.fill(R, farP);
      S.pink.tint(R, farP, toneLin(0, 820, 0, 960, 0.4, 0.75), { cell: 8 });
      const farDishes = [];
      for (const [x, s] of [
        [760, 1],
        [880, 0.8],
        [985, 0.64],
        [1070, 0.5],
      ]) {
        const hy = farY(x) + 10;
        farDishes.push(oval(x, hy - 92 * s, 58 * s, 22 * s, 0.42, 40), [
          [x - 8 * s, hy - 86 * s],
          [x + 8 * s, hy - 86 * s],
          [x + 22 * s, hy + 6],
          [x - 22 * s, hy + 6],
        ]);
        S.same(['blue', 'pink'], (sep, q) =>
          sep.line(
            q,
            [
              [x - 20 * s, hy - 88 * s],
              [x + 12 * s, hy - 150 * s],
            ],
            { w: 4 * s, tin: 0, tout: 0 },
          ),
        );
      }
      S.same(['blue', 'pink'], (sep, q) => sep.fillMany(q, farDishes));
      const mount = [
        [318, 690],
        [440, 690],
        [516, 985],
        [238, 985],
      ];
      const yokeL = ribbon([[300, 760], rim(2.55)], (t) => lerp(22, 10, t), 6),
        yokeR = ribbon([[452, 760], rim(0.35)], (t) => lerp(22, 10, t), 6);
      const back = oval(dx0 - nx * 38, dy0 - ny * 38, rx * 0.97, ry * 1.12, rot, 90);
      const hub = [dx0 - nx * 118, dy0 - ny * 118];
      S.yellow.fillMany(R, [nearP, mount, yokeL, yokeR, back], { erase: true });
      S.same(['blue', 'pink'], (sep, q) => {
        sep.fill(q, nearP);
        sep.fill(q, back);
        sep.fill(q, mount);
        sep.fill(q, yokeL);
        sep.fill(q, yokeR);
      });
      for (let k = 0; k < 7; k++) {
        const p = rim(1.05 + k * 0.36);
        S.blue.line(R, [hub, p], { w: 3, erase: true, tin: 0.1, tout: 0.2 });
      }
      S.blue.ring(R, dx0 - nx * 70, dy0 - ny * 70, rx * 0.72, {
        sq: ry / rx,
        rot,
        a0: 1,
        span: 2.4,
        w: 3,
        erase: true,
      });
      S.same(['blue', 'pink'], (sep, q) =>
        sep.line(
          q,
          [
            [322, 694],
            [282, 850],
            [242, 982],
          ],
          { w: 5, erase: true, tin: 0.05, tout: 0.1, wob: 0.8 },
        ),
      );
      S.pink.line(
        R,
        [
          [436, 700],
          [476, 850],
          [512, 980],
        ],
        { w: 4, erase: true, tin: 0.05, tout: 0.3 },
      );
      for (const [a, b] of [
        [
          [300, 780],
          [470, 940],
        ],
        [
          [456, 780],
          [276, 940],
        ],
      ])
        S.blue.line(R, [a, b], { w: 4, erase: true, tin: 0.1, tout: 0.1 });
      S.blue.line(
        R,
        near.filter((p) => p[0] < 1090),
        { w: 4.4, erase: true, tin: 0.02, tout: 0.02, press: 0.6, wob: 1.5 },
      );
      S.same(['blue', 'pink', 'yellow'], (sep, q) => sep.fill(q, face, { erase: true }));
      const Lx = 0.6,
        Ly = -0.8;
      S.blue.tint(R, face, (x, y) => 0.05 + 0.5 * E.io(inv(0.86, 1.12, er(x + Lx * 80, y + Ly * 80))), {
        cell: 7,
      });
      S.pink.tint(R, face, toneLin(dx0 - 220, dy0 + 60, dx0 + 120, dy0 - 40, 0.4, 0), { cell: 7 });
      for (const s of [0.24, 0.46, 0.68, 0.88])
        S.blue.ring(R, lerp(vx, dx0, s), lerp(vy, dy0, s), rx * s, {
          sq: ry / rx,
          rot,
          w: 2.6,
          dr: 6e-3,
        });
      for (let k = 0; k < 20; k++) {
        const a = (k / 20) * TAU,
          p = rim(a);
        S.blue.line(R, [[lerp(vx, p[0], 0.2), lerp(vy, p[1], 0.2)], p], {
          w: 2.1,
          tin: 0.3,
          tout: 0.05,
        });
      }
      S.same(['blue', 'pink'], (sep, q) =>
        sep.ring(q, dx0, dy0, rx, { sq: ry / rx, rot, w: 9, dr: 4e-3, over: 0.04 }),
      );
      S.blue.ring(R, dx0, dy0, rx - 13, {
        sq: (ry - 9) / (rx - 13),
        rot,
        a0: 4.3,
        span: 2.3,
        w: 4,
        erase: true,
        dr: 4e-3,
        tin: 0.3,
        tout: 0.3,
      });
      S.same(['blue', 'pink'], (sep, q) =>
        sep.ring(q, dx0 + nx * 5, dy0 + ny * 5, rx + 6, {
          sq: (ry + 6) / (rx + 6),
          rot,
          a0: 3.6,
          span: 2.6,
          w: 4,
          erase: true,
          dr: 4e-3,
        }),
      );
      for (const a of [1.35, 3.55, 5.9]) {
        const p = rim(a);
        S.same(['blue', 'pink'], (sep, q) =>
          sep.line(q, [p, [fx, fy]], { w: 12, erase: true, tin: 0, tout: 0, wob: 1 }),
        );
        S.same(['blue', 'pink'], (sep, q) =>
          sep.line(q, [p, [fx, fy]], { w: 4.5, tin: 0, tout: 0, wob: 1 }),
        );
      }
      const cab = turn(rect(fx - 22, fy - 30, 44, 50), fx, fy, rot);
      S.yellow.fill(R, cab, { erase: true });
      S.same(['blue', 'pink'], (sep, q) => sep.fill(q, cab));
      S.same(['blue', 'pink'], (sep, q) =>
        sep.line(
          q,
          turn(
            [
              [fx + 14, fy - 24],
              [fx + 14, fy + 14],
            ],
            fx,
            fy,
            rot,
          ),
          { w: 3, erase: true },
        ),
      );
    },
  );
  plate(
    'saturn',
    { about: 'saturn with its rings and a few moons among the stars', mood: 'deep' },
    (S, R) => {
      S.blue.flood();
      S.pink.tint(R, FULL, toneRad(60, 1020, 0, 1e3, 0.8, 0.22, E.io), { cell: 10 });
      S.blue.tint(R, FULL, toneRad(1040, 40, 0, 560, 0.3, 0, E.io), { erase: true, cell: 10 });
      S.pink.stipple(
        R,
        FULL,
        (x, y) => {
          const d = (x - y + 80) / 170;
          return 0.85 * Math.exp(-(d * d)) * fbm(x * 8e-3, y * 8e-3, 63, 3);
        },
        { sp: 3.4, size: 2 },
      );
      const stars = e_stars(R, 560, null, 0.7, 3.4);
      S.same(['blue', 'pink'], (sep) => sep.dots(R, stars, { erase: true }));
      for (let i = 0; i < 9; i++) {
        const x = R.r(30, 1050),
          y = R.pick([R.r(20, 190), R.r(910, 1060)]),
          L = R.r(8, 17);
        S.same(['blue', 'pink'], (sep, r) => e_glint(sep, r, x, y, L, { erase: true, w: 3 }));
      }
      const px = 540,
        py = 560,
        PR = 236,
        rr = -0.33,
        rq = 0.29;
      const rings2 = [];
      for (let i = 0; i < 48; i++) {
        const t = i / 47;
        if (t > 0.565 && t < 0.69) continue;
        rings2.push({
          r: lerp(PR * 1.27, PR * 2.32, t) + R.s() * 2.5,
          w: R.r(2.5, 8) * (t < 0.18 ? 0.55 : t > 0.9 ? 0.7 : 1),
          pale: R.p(0.22),
        });
      }
      const drawRings2 = (a0, span) => {
        for (const g of rings2)
          S.same(['blue', 'pink', 'yellow'], (sep, q) => {
            if (sep.ink === 'yellow')
              sep.ring(q, px, py, g.r, {
                sq: rq,
                rot: rr,
                a0,
                span,
                w: g.w,
                tin: 0,
                tout: 0,
                dr: 4e-3,
                erase: g.pale,
              });
            else
              sep.ring(q, px, py, g.r, {
                sq: rq,
                rot: rr,
                a0,
                span,
                w: g.w * 1.25,
                tin: 0,
                tout: 0,
                dr: 4e-3,
                erase: true,
              });
          });
      };
      drawRings2(Math.PI - 0.03, Math.PI + 0.06);
      S.blue.raw((c) => {
        c.translate(px, py);
        c.rotate(rr);
        c.beginPath();
        c.ellipse(0, 0, PR * 2.42, PR * 2.42 * rq, 0, 0, TAU);
        c.ellipse(0, 0, PR * 1.2, PR * 1.2 * rq, 0, 0, TAU);
        c.clip('evenodd');
        c.beginPath();
        c.rect(-PR * 3, -PR * 3, PR * 6, PR * 3);
        c.clip();
        c.rotate(-rr);
        c.beginPath();
        c.arc(-34, 10, PR * 0.985, 0, TAU);
        c.fill();
      });
      const disc = circ(px, py, PR, 140);
      S.same(['blue', 'yellow'], (sep, q) => sep.fill(q, disc, { erase: true, rough: 0.6 }));
      S.pink.fill(R, disc, { rough: 0.6 });
      const rs = Math.sin(rr),
        rc = Math.cos(rr);
      S.yellow.tint(
        R,
        disc,
        (x, y) => {
          const lx = ((x - px) * rc + (y - py) * rs) / PR,
            ly =
              ((-(x - px) * rs + (y - py) * rc) / PR - rq * Math.sqrt(Math.max(0, 1 - lx * lx))) *
                1.05 +
              (noise(x * 6e-3, y * 0.01, 61) - 0.5) * 0.05;
          const b = Math.sin(ly * 10 + Math.sin(ly * 3.3) * 1.6);
          return 0.08 + 0.8 * E.io(inv(-0.35, 0.35, b));
        },
        { cell: 7 },
      );
      S.blue.tint(
        R,
        disc,
        (x, y) => 0.98 * E.io(inv(-0.15, 0.95, -((x - px) * 0.64 + (y - py) * -0.77) / PR)),
        { cell: 7 },
      );
      const sh = [];
      for (let a = 0.1; a < Math.PI - 0.1; a += 0.03) {
        const r = PR * 1.33,
          x0 = Math.cos(a) * r,
          y0 = Math.sin(a) * r * rq + 34;
        const x = px + x0 * rc - y0 * rs,
          y = py + x0 * rs + y0 * rc;
        if (Math.hypot(x - px, y - py) < PR - 3) sh.push([x, y]);
      }
      if (sh.length > 2) S.blue.line(R, sh, { w: 18, tin: 0.1, tout: 0.1, press: 0.2 });
      drawRings2(-0.03, Math.PI + 0.06);
      const moon = (x, y, r, warm) => {
        const d = circ(x, y, r, 40);
        S.same(['blue', 'pink'], (sep, q) => sep.fill(q, d, { erase: true, rough: 0.5 }));
        if (warm) {
          S.pink.fill(R, d, { rough: 0.5 });
          S.yellow.fill(R, d, { rough: 0.5 });
        }
        S.blue.tint(
          R,
          d,
          (xx, yy) => E.io(inv(-0.2, 0.75, -((xx - x) * 0.64 + (yy - y) * -0.77) / r)),
          { cell: 5 },
        );
      };
      moon(900, 168, 40, true);
      moon(166, 872, 24, false);
      moon(952, 850, 14, false);
      moon(118, 232, 10, true);
    },
  );
  plate(
    'volcano',
    { about: 'a volcano erupting at night, lava rivers, an ash cloud lit from below', mood: 'wild' },
    (S, R) => {
      const vx = 640,
        vy = 610;
      S.yellow.tint(R, FULL, toneRad(vx, vy - 60, 60, 700, 1, 0.06, E.io), { cell: 10 });
      S.pink.tint(R, FULL, toneRad(vx, vy - 60, 200, 900, 1, 0.5, E.io), { cell: 10 });
      S.blue.flood();
      S.blue.tint(R, FULL, toneRad(vx, vy - 60, 90, 600, 1, 0, E.io), { erase: true, cell: 10 });
      const stars = e_stars(R, 160, (x, y) => Math.hypot(x - vx, y - vy) > 600, 0.7, 2.6);
      S.same(['blue', 'pink'], (sep) => sep.dots(R, stars, { erase: true }));
      const puffs = [];
      for (let i = 0; i < 26; i++) {
        const t = i / 25,
          cx = vx - 30 - Math.sin(t * 2.4) * 40 - t * t * 170,
          cy = lerp(vy - 190, -60, Math.pow(t, 0.85));
        const spread = lerp(40, 300, E.out(t)),
          r = lerp(84, 175, E.out(t)) * R.r(0.85, 1.15);
        puffs.push([cx + R.s() * spread * 0.75, cy + R.s() * 24, r]);
      }
      puffs.sort((a, b) => b[1] - a[1]);
      for (const [x, y, r] of puffs) {
        const P = blob(R, x, y, r, r * 0.8, 0.22, 36),
          heat = 1 - inv(120, 760, Math.hypot(x - vx, y - vy)),
          up = shift(P, R.s() * r * 0.08, -r * 0.1);
        S.same(['blue', 'pink'], (sep, q) => sep.fill(q, P, { rough: 0.8 }));
        S.yellow.fill(R, P, { erase: true, rough: 0.8 });
        const shade = toneLin(x, y - r * 0.1, x, y + r * 0.9, 0, 0.08 + 0.55 * heat * heat, E.in);
        S.blue.tint(R, P, shade, { erase: true, cell: 8 });
        if (heat > 0.4)
          S.yellow.tint(R, P, (xx, yy) => shade(xx, yy) * inv(0.4, 0.8, heat), { cell: 8 });
        if (heat > 0.74) {
          S.blue.raw(
            (c) => {
              pathOf(c, P);
              c.clip();
              c.beginPath();
              pathOf(c, up);
              c.rect(x - r * 2, y - r * 2, r * 4, r * 4);
              c.fill('evenodd');
            },
            { erase: true },
          );
          S.yellow.raw((c) => {
            pathOf(c, P);
            c.clip();
            c.beginPath();
            pathOf(c, up);
            c.rect(x - r * 2, y - r * 2, r * 4, r * 4);
            c.fill('evenodd');
          });
        }
      }
      const glowC = rect(vx - 460, -60, 920, vy - 60);
      S.blue.tint(R, glowC, (x, y) => 0.7 * E.io(inv(430, 110, Math.hypot(x - vx, (y - vy) * 1.3))), {
        erase: true,
        cell: 9,
      });
      S.yellow.tint(R, glowC, (x, y) => 0.6 * E.io(inv(360, 110, Math.hypot(x - vx, (y - vy) * 1.3))), {
        cell: 9,
      });
      const bolt = [[vx - 180, 70]];
      for (let i = 0; i < 9; i++) {
        const p = bolt[bolt.length - 1];
        bolt.push([p[0] + R.r(-8, 34), p[1] + R.r(24, 38)]);
      }
      const forks = [
        [bolt[3], -1, 5],
        [bolt[6], 1, 4],
      ].map(([p, d, n]) => {
        const f = [p];
        for (let i = 0; i < n; i++) {
          const q = f[f.length - 1];
          f.push([q[0] + d * R.r(12, 30), q[1] + R.r(10, 28)]);
        }
        return f;
      });
      S.blue.line(R, bolt, { w: 22, erase: true, tin: 0.1, tout: 0.4, wob: 0.5 });
      S.same(['blue', 'pink', 'yellow'], (sep, q) => {
        sep.line(q, bolt, { w: 7, erase: true, tin: 0.1, tout: 0.4, wob: 0.5, jit: 0.1 });
        for (const f of forks)
          sep.line(q, f, { w: 3.5, erase: true, tin: 0.05, tout: 0.8, wob: 0.4, jit: 0.1 });
      });
      const cone = smooth(
        [
          [-90, 1170],
          [-90, 948],
          [60, 900],
          [210, 812],
          [330, 760],
          [380, 716],
          [450, 700],
          [540, 650],
          [590, vy + 8],
          [618, vy - 4],
          [650, vy + 16],
          [690, vy + 2],
          [712, vy + 10],
          [790, 690],
          [900, 772],
          [1030, 846],
          [1170, 900],
          [1170, 1170],
        ],
        true,
        3,
      );
      S.yellow.fill(R, cone, { erase: true });
      S.same(['blue', 'pink'], (sep, q) => sep.fill(q, cone));
      const ridgeL = [
          [590, vy + 12],
          [540, 654],
          [450, 704],
          [380, 720],
        ],
        ridgeR = [
          [712, vy + 14],
          [790, 694],
          [900, 776],
        ];
      S.blue.line(R, smooth(ridgeL, false, 2), { w: 6, erase: true, tin: 0.05, tout: 0.9, dry: 0.4 });
      S.blue.line(R, smooth(ridgeR, false, 2), { w: 5, erase: true, tin: 0.05, tout: 0.9, dry: 0.4 });
      const flow = (x, y, a0, n, w0, w1, sd, fork) => {
        const p = [[x, y]];
        for (let i = 0; i < n; i++) {
          const a = a0 + (noise(i * 0.16, sd, 41) - 0.5) * 0.9;
          x += Math.cos(a) * 16;
          y += Math.sin(a) * 16;
          p.push([x, y]);
        }
        const sp = smooth(p, false, 2),
          wf = (t) => lerp(w0, w1, Math.pow(t, 0.8)) * (1 + 0.15 * Math.sin(t * 17 + sd));
        const body = ribbon(sp, (t) => wf(t) * 0.5, 5),
          halo = ribbon(sp, (t) => wf(t) * 0.5 + 12 + 26 * t, 6),
          halo2 = ribbon(sp, (t) => wf(t) * 0.5 + 5 + 10 * t, 6),
          core = ribbon(sp, (t) => wf(t) * 0.27 * (1 - t * 0.45), 5);
        S.blue.tint(R, halo, 0.22, { erase: true, cell: 8 });
        S.blue.tint(R, halo2, 0.5, { erase: true, cell: 7 });
        S.yellow.tint(R, halo2, 0.3, { cell: 7 });
        S.blue.fill(R, body, { erase: true });
        S.yellow.fill(R, body);
        S.pink.fill(R, core, { erase: true });
        const crust = [];
        for (let t = R.r(0.35, 0.45); t < 0.98; t += R.r(0.1, 0.2)) {
          const q = along(sp, t),
            w = wf(t);
          for (let j = R.i(1, 3); j > 0; j--)
            crust.push(
              blob(
                R,
                q.x + R.s() * w * 0.3,
                q.y + R.s() * w * 0.3,
                w * R.r(0.12, 0.3),
                w * R.r(0.08, 0.2),
                0.35,
                12,
                q.a,
              ),
            );
        }
        S.same(['blue', 'pink'], (sep, q) => sep.fillMany(q, crust));
        if (fork)
          for (const [ft, da, len] of fork) {
            const q = along(sp, ft);
            flow(q.x, q.y, q.a + da, len, wf(ft) * 0.5, w1 * 0.6, sd + 7 + da, null);
          }
        return sp;
      };
      flow(600, vy + 18, 2.05, 36, 8, 46, 3, [
        [0.62, 0.5, 14],
        [0.8, -0.45, 10],
      ]);
      flow(660, vy + 20, 1.55, 30, 7, 36, 11, [[0.7, -0.5, 10]]);
      flow(700, vy + 14, 0.95, 34, 8, 42, 23, [
        [0.55, 0.55, 12],
        [0.78, -0.35, 10],
      ]);
      S.yellow.dot(R, 650, vy + 2, 38, { sq: 0.45 });
      S.same(['blue', 'pink'], (sep, q) => sep.dot(q, 650, vy + 2, 26, { sq: 0.4, erase: true }));
      for (let k = 0; k < 22; k++) {
        const d = (k - 10.5) / 10.5,
          a = -Math.PI / 2 + d * 0.55 + R.s() * 0.06,
          L = R.r(170, 290) * (1 - Math.abs(d) * 0.45),
          x0 = 650 + d * 22,
          y0 = vy + 4;
        const pts = [];
        for (let i = 0; i <= 6; i++) {
          const t = i / 6;
          pts.push([
            x0 + Math.cos(a) * L * t,
            y0 + Math.sin(a) * L * t + L * 0.7 * t * t * Math.abs(d),
          ]);
        }
        const w = lerp(24, 10, Math.abs(d)) * R.r(0.8, 1.1);
        S.blue.line(R, pts, { w, erase: true, tin: 0.05, tout: 0.8 });
        S.yellow.line(R, pts, { w, tin: 0.05, tout: 0.8 });
        S.pink.line(R, pts.slice(0, 5), { w: w * 0.45, erase: true, tin: 0.05, tout: 0.8 });
        if (Math.abs(d) < 0.15)
          S.blue.line(R, pts.slice(0, 4), { w: w * 0.18, erase: true, tin: 0.05, tout: 0.7 });
      }
      const hot = [],
        white = [];
      for (let i = 0; i < 210; i++) {
        const a = -Math.PI / 2 + R.s() * 1.05,
          sp = R.r(320, 820),
          t = R.r(0.15, 1.1),
          x0 = 650 + R.s() * 30;
        const vx1 = Math.cos(a) * sp,
          vy1 = Math.sin(a) * sp + 900 * t;
        const x = x0 + vx1 * t,
          y = vy + Math.sin(a) * sp * t + 450 * t * t;
        if (y > 1100 || y < -40) continue;
        const L = clamp(Math.hypot(vx1, vy1) * 0.045, 9, 34),
          w = R.r(3.5, 8) * (1 - t * 0.4),
          ang = Math.atan2(vy1, vx1);
        hot.push(e_dash(x, y, ang, L, w));
        if (R.p(0.3)) white.push(e_dash(x, y, ang, L * 0.45, w * 0.4));
      }
      S.blue.fillMany(R, hot, { erase: true });
      S.yellow.fillMany(R, hot);
      S.pink.fillMany(R, white, { erase: true });
    },
  );
  plate(
    'valley',
    { about: 'mountain ranges receding in mist at sunrise, a bird far off', mood: 'calm' },
    (S, R) => {
      const sx = 640,
        sy = 432;
      S.yellow.tint(R, FULL, toneRad(sx, sy, 50, 900, 1, 0.2, E.out), { cell: 9 });
      S.pink.tint(R, FULL, toneLin(0, -40, 0, 560, 0.78, 0.04, E.io), { cell: 9 });
      S.same(['pink', 'yellow'], (sep, q) => sep.dot(q, sx, sy, 74, { erase: true }));
      S.yellow.ring(R, sx, sy, 78, { w: 10, dr: 4e-3 });
      for (let k = 0; k < 4; k++)
        S.pink.ring(R, sx, sy, 120 + k * 52 + k * k * 8, { w: 7 - k * 1.2, erase: true, dr: 6e-3 });
      const L = [
        // base, amp, freq, blue, pink, mist depth
        [488, 80, 42e-4, 0.12, 0.38, 150],
        [572, 130, 36e-4, 0.22, 0.46, 170],
        [668, 150, 31e-4, 0.45, 0.52, 190],
        [770, 165, 34e-4, 0.7, 0.58, 200],
        [890, 160, 29e-4, 0.9, 0.66, 220],
        [1020, 120, 45e-4, 1, 0.82, 0],
      ];
      const tops = L.map(([yb, amp, f], k) => {
        const s = 17 + k * 13;
        return (x) =>
          yb - amp * (Math.pow(e_ridged(x * f, s), 1.6) * 0.7 + fbm(x * f * 2.6, 0.3, s + 5, 3) * 0.55);
      });
      L.forEach(([yb, amp, f, vb, vp, md], k) => {
        const top = tops[k],
          ridge = [];
        for (let x = -60; x <= 1140; x += 8) ridge.push([x, top(x)]);
        const bot = k < L.length - 1 ? L[k + 1][0] + 14 : 1160;
        const band = ridge.concat([
          [1140, bot],
          [-60, bot],
        ]);
        const mist = md ? (x, y) => 1 - E.io(inv(top(x) + 16, top(x) + md, y)) : () => 1;
        const glow = (x, y) => 1 - inv(0, 700, Math.hypot(x - sx, y - sy));
        S.same(['blue', 'pink', 'yellow'], (sep, q) => sep.fill(q, band, { erase: true, rough: 0 }));
        const cell = [7, 8, 9, 9, 10, 11][k];
        if (k === 5) S.same(['blue', 'pink'], (sep, q) => sep.fill(q, band, { rough: 0 }));
        else {
          S.blue.tint(R, band, (x, y) => vb * mist(x, y), { cell });
          S.pink.tint(
            R,
            band,
            (x, y) => vp * mist(x, y) + (md ? 0.12 * (1 - mist(x, y)) * glow(x, y) : 0),
            { cell },
          );
        }
        if (md) S.yellow.tint(R, band, (x, y) => (1 - mist(x, y)) * glow(x, y) * 0.75, { cell });
        if (k < 3) {
          const lit = ridge.filter((p) => Math.abs(p[0] - sx) < 380);
          if (lit.length > 2)
            S.pink.line(R, lit, { w: 3.4, erase: true, tin: 0.3, tout: 0.3, dry: 0.4 });
        }
        if (k === 3 || k === 4) S.blue.line(R, ridge, { w: 3, tin: 0, tout: 0, dry: 0.25, press: 0.4 });
        if (k === 5) S.blue.line(R, ridge, { w: 4, erase: true, tin: 0, tout: 0, press: 0.5 });
        if (k >= 4) {
          const trees = [];
          for (let x = -40; x < 1120; x += R.r(12, 34)) {
            const edge = Math.pow(Math.min(1, Math.abs(x - sx) / 560), 2);
            if (R.p(0.3 * (1 - edge))) continue;
            const h = R.r(24, 70) * (k === 5 ? 1.6 : 0.8 + 1.4 * edge),
              p = e_pine(R, x, top(x) + 10, h, h * 0.28, 5);
            trees.push(p.poly);
          }
          S.same(['blue', 'pink'], (sep, q) => sep.fillMany(q, trees));
        }
      });
      const bird = (x, y, s) =>
        S.same(['blue', 'pink'], (sep, q) => {
          sep.line(
            q,
            [
              [x - 30 * s, y - 8 * s],
              [x - 14 * s, y - 12 * s],
              [x, y],
            ],
            { w: 5 * s, tin: 0.6, tout: 0.05 },
          );
          sep.line(
            q,
            [
              [x, y],
              [x + 12 * s, y - 14 * s],
              [x + 32 * s, y - 10 * s],
            ],
            { w: 5 * s, tin: 0.05, tout: 0.6 },
          );
        });
      bird(300, 250, 1);
      bird(368, 292, 0.55);
    },
  );
  function e_sunflower(S, R, x, y, r, rot, sq) {
    const c = Math.cos(rot),
      s = Math.sin(rot);
    const T = (u, v) => [x + u * c - v * sq * s, y + u * s + v * sq * c];
    const petal = (a, r0, r1, w) => {
      const sp = [];
      for (let i = 0; i <= 6; i++) {
        const t = i / 6,
          rr = lerp(r0, r1, t),
          aa = a + Math.sin(t * 2.2) * 0.06;
        sp.push([Math.cos(aa) * rr, Math.sin(aa) * rr]);
      }
      return ribbon(sp, (t) => w * Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.08)) ** 0.7, 4).map(
        ([u, v]) => T(u, v),
      );
    };
    for (const [n, r1, w, off] of [
      [22, 1, 0.12, 0],
      [22, 0.86, 0.11, 0.5],
    ]) {
      for (let k = 0; k < n; k++) {
        const a = ((k + off) / n) * TAU + R.s() * 0.05,
          P = petal(a, r * 0.36, r * r1 * R.r(0.92, 1.06), r * w);
        S.same(['blue', 'pink'], (sep, q) => sep.fill(q, P, { erase: true }));
        S.pink.tint(R, P, toneRad(x, y, r * 0.35, r * 0.95, 0.72, 0, E.io), { cell: 7 });
        S.blue.line(R, P.concat([P[0]]), {
          w: lerp(2, 3.6, clamp(r / 250)),
          tin: 0.02,
          tout: 0.05,
          press: 0.5,
        });
        S.pink.line(
          R,
          [
            T(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45),
            T(Math.cos(a) * r * r1 * 0.85, Math.sin(a) * r * r1 * 0.85),
          ],
          { w: lerp(1.5, 3, clamp(r / 250)), erase: true, tout: 0.6 },
        );
      }
    }
    const disc = circ(0, 0, r * 0.42, 60).map(([u, v]) => T(u, v));
    S.same(['blue', 'pink'], (sep, q) => sep.fill(q, disc));
    const N = Math.round(r * 4),
      seeds = [],
      inner = [];
    for (let i = 3; i < N; i++) {
      const a = i * 2.39996,
        rr = r * 0.4 * Math.sqrt(i / N),
        [px, py] = T(Math.cos(a) * rr, Math.sin(a) * rr),
        sz = (lerp(1, 3.4, Math.sqrt(i / N)) * r) / 160;
      seeds.push([px, py, sz]);
      if (i < N * 0.07) inner.push([px, py, sz * 0.9]);
    }
    S.blue.dots(
      R,
      seeds.filter((p, i) => i > N * 0.12).map(([px, py, sz]) => [px, py, sz * 0.5]),
      { erase: true },
    );
    S.pink.dots(R, inner, { erase: true });
    S.blue.ring(R, x, y, r * 0.42, { sq, rot, w: lerp(3, 7, clamp(r / 250)), dr: 6e-3 });
  }
  plate(
    'sunflowers',
    { about: 'a field of sunflowers at noon, rows to the horizon, huge heads near', mood: 'bright' },
    (S, R) => {
      const hy = 430,
        VX = 610;
      S.yellow.flood();
      S.pink.tint(R, FULL, toneLin(0, -40, 0, hy, 0.6, 0.06, E.io), { cell: 9 });
      const sunx = 950,
        suny = 30;
      for (let k = 0; k < 11; k++) {
        const a = 1.4 + k * 0.19 + R.s() * 0.03,
          h = 0.05,
          r0 = 140,
          r1 = R.r(420, 640);
        const W = [
          [sunx + Math.cos(a - h) * r0, suny + Math.sin(a - h) * r0],
          [sunx + Math.cos(a - h * 0.4) * r1, suny + Math.sin(a - h * 0.4) * r1],
          [sunx + Math.cos(a + h * 0.4) * r1, suny + Math.sin(a + h * 0.4) * r1],
          [sunx + Math.cos(a + h) * r0, suny + Math.sin(a + h) * r0],
        ];
        S.pink.crayon(R, W, {
          erase: true,
          angle: a,
          sp: 4.2,
          w: 2.8,
          v: toneRad(sunx, suny, r0, r1, 0.95, 0.15),
        });
      }
      S.same(['pink', 'yellow'], (sep, q) => sep.dot(q, sunx, suny, 104, { erase: true }));
      const field = [
        [-60, hy],
        [1140, hy],
        [1140, 1140],
        [-60, 1140],
      ];
      S.blue.tint(
        R,
        field,
        (x, y) => {
          const u = (x - VX) / (y - hy + 6);
          return (
            (0.5 + 0.3 * inv(hy + 10, hy + 160, y) * Math.sin((u * TAU * 580) / 120 - Math.PI / 2)) *
            (0.6 + 0.4 * inv(hy, hy + 300, y))
          );
        },
        { cell: 8 },
      );
      const heads = [];
      for (let row = -60; row <= 60; row++)
        for (let z = 60, j = 0; z > 1.08; z /= 1.11, j++) {
          const s = 1 / z,
            X = row * 120;
          const x = VX + X * s,
            y = hy + 580 * s,
            r = 62 * s;
          if (x < -r || x > LW + r) continue;
          if (Math.hypot(x - 170, y - 330) < 250 || Math.hypot(x - 860, y - 880) < 330) continue;
          heads.push([x + R.s() * r * 0.12, y + R.s() * r * 0.2, r * R.r(0.85, 1.15)]);
        }
      heads.sort((a, b) => a[2] - b[2]);
      const tiny = heads.filter((h) => h[2] < 9),
        mid = heads.filter((h) => h[2] >= 9);
      S.same(['blue', 'pink'], (sep, q) =>
        sep.dots(
          q,
          tiny.map(([x, y, r]) => [x, y, r * 1.05]),
          { erase: true },
        ),
      );
      S.same(['blue', 'pink'], (sep, q) =>
        sep.dots(
          q,
          tiny.map(([x, y, r]) => [x, y + r * 0.1, r * 0.42]),
        ),
      );
      for (const [x, y, r] of mid) {
        S.blue.line(
          R,
          [
            [x, y + r * 0.6],
            [x + R.s() * 3, y + r * 1.9],
          ],
          { w: r * 0.14 + 1, tin: 0, tout: 0.2 },
        );
        if (r > 18)
          for (const sd of [-1, 1]) {
            const lx = x + sd * r * 0.45,
              ly = y + r * 1.25;
            S.blue.fill(
              R,
              ribbon(
                [
                  [x, ly - r * 0.1],
                  [lx, ly - r * 0.2],
                  [x + sd * r * 0.8, ly + r * 0.05],
                ],
                (t) => Math.sin(Math.PI * t) * r * 0.16,
                3,
              ),
            );
          }
        const P = star(x, y, r, r * 0.6, 16, R.r(0, 1)).map(([px, py]) => [px, y + (py - y) * 0.88]);
        S.same(['blue', 'pink'], (sep, q) => sep.fill(q, P, { erase: true, rough: 0.4 }));
        S.pink.tint(R, P, toneRad(x, y, r * 0.3, r, 0.6, 0), { cell: 6 });
        if (r > 16) S.blue.line(R, P.concat([P[0]]), { w: clamp(r * 0.06, 1.2, 2.6), tin: 0, tout: 0 });
        S.same(['blue', 'pink'], (sep, q) => sep.dot(q, x, y, r * 0.42, { sq: 0.88 }));
        if (r > 22)
          S.blue.dots(
            R,
            Array.from({ length: 14 }, () => {
              const a = R.r(0, TAU),
                d = Math.sqrt(R.f()) * r * 0.3;
              return [x + Math.cos(a) * d, y + Math.sin(a) * d * 0.88, r * 0.035 + 0.6];
            }),
            { erase: true },
          );
      }
      const leaf = (x0, y0, a, L, w) => {
        const sp = [
          [x0, y0],
          [x0 + Math.cos(a) * L * 0.5, y0 + Math.sin(a) * L * 0.5 - L * 0.08],
          [x0 + Math.cos(a) * L, y0 + Math.sin(a) * L],
        ];
        const S2 = smooth(sp, false, 2),
          wf = (t) => w * Math.sin(Math.PI * t) ** 0.8,
          P = ribbon(S2, (t) => wf(t) * (1 + 0.1 * Math.sin(t * 40)), 5);
        S.pink.fill(R, P, { erase: true });
        S.blue.fill(R, P);
        S.blue.tint(R, P, toneLin(x0, y0, sp[2][0], sp[2][1], 0.1, 0.5), { erase: true, cell: 7 });
        S.blue.line(R, S2, { w: 3.4, erase: true, tout: 0.5 });
        for (let k = 1; k <= 5; k++) {
          const q = along(S2, k / 6.3),
            ww = wf(k / 6.3);
          for (const sd of [-1, 1])
            S.blue.line(
              R,
              [
                [q.x, q.y],
                [
                  q.x + Math.cos(q.a) * ww * 0.55 - Math.sin(q.a) * sd * ww * 0.78,
                  q.y + Math.sin(q.a) * ww * 0.55 + Math.cos(q.a) * sd * ww * 0.78,
                ],
              ],
              { w: 2.2, erase: true, tin: 0.05, tout: 0.7 },
            );
        }
        S.blue.line(R, P.concat([P[0]]), { w: 3, tin: 0.02, tout: 0.02 });
      };
      const stem = (pts, w0, w1) => {
        const sp = smooth(pts, false, 2);
        S.pink.fill(
          R,
          ribbon(sp, (t) => lerp(w0, w1, t) / 2 + 3, 5),
          { erase: true },
        );
        S.blue.fill(
          R,
          ribbon(sp, (t) => lerp(w0, w1, t) / 2, 5),
        );
        for (const o of [-0.22, 0.18])
          S.blue.line(
            R,
            sp.map(([x, y], i) => [x + o * lerp(w0, w1, i / (sp.length - 1)), y]),
            { w: 2, erase: true, tin: 0.2, tout: 0.3 },
          );
      };
      stem(
        [
          [178, 470],
          [158, 700],
          [150, 900],
          [124, 1140],
        ],
        28,
        42,
      );
      leaf(152, 700, 3.1, 260, 70);
      leaf(146, 880, 0.35, 300, 80);
      e_sunflower(S, R, 170, 330, 236, -0.25, 0.9);
      stem(
        [
          [880, 1e3],
          [905, 1160],
        ],
        44,
        48,
      );
      leaf(640, 1080, -0.2, 200, 60);
      leaf(520, 1150, -1.05, 230, 58);
      e_sunflower(S, R, 860, 880, 300, 0.35, 0.86);
    },
  );
  plate(
    'dunes',
    {
      about:
        'desert dunes at dusk with knife-edge crests, wind ripples, a shooting star and the milky way rising',
      mood: 'night',
    },
    (S, R) => {
      S.blue.tint(R, FULL, toneLin(0, 60, 0, 680, 1, 0.08, E.io), { cell: 10 });
      S.pink.tint(R, FULL, toneLin(0, -40, 0, 620, 0.55, 1, E.io), { cell: 10 });
      S.yellow.tint(R, FULL, toneLin(0, 380, 0, 720, 0, 0.82, E.io), { cell: 10 });
      const ux = 0.768,
        uy = -0.64,
        nx = 0.64,
        ny = 0.768,
        ox = 60,
        oy = 660;
      const bend = (s) => 90 * Math.sin(inv(0, 1100, s) * Math.PI),
        at = (s, b) => [ox + ux * s + nx * b, oy + uy * s + ny * b];
      const dd = (x, y) => (x - ox) * nx + (y - oy) * ny - bend((x - ox) * ux + (y - oy) * uy);
      const sky = (x, y) => 1 - inv(420, 660, y);
      const band = (x, y) => Math.exp(-((dd(x, y) / 120) ** 2)) * sky(x, y);
      const clump = (x, y) => 0.3 + 0.95 * fbm(x * 8e-3, y * 8e-3, 71, 3);
      const zone = [];
      for (let i = 0; i <= 24; i++) {
        const s = lerp(-100, 1200, i / 24);
        zone.push(at(s, bend(s) - 300));
      }
      for (let i = 24; i >= 0; i--) {
        const s = lerp(-100, 1200, i / 24);
        zone.push(at(s, bend(s) + 300));
      }
      S.blue.tint(R, zone, (x, y) => band(x, y) * clump(x, y) * 1.05, { erase: true, cell: 7 });
      S.same(['blue', 'pink'], (sep, q) =>
        sep.stipple(q, zone, (x, y) => Math.pow(band(x, y), 1.4) * clump(x, y) * 0.75, {
          sp: 3,
          size: 1.9,
          erase: true,
        }),
      );
      S.yellow.tint(R, zone, (x, y) => Math.pow(band(x, y), 2.4) * clump(x, y) * 0.9, { cell: 7 });
      for (const [s0, s1, off] of [
        [120, 420, -14],
        [470, 760, 10],
        [800, 1060, -6],
      ]) {
        const sp = [];
        for (let i = 0; i <= 20; i++) {
          const s = lerp(s0, s1, i / 20),
            b = bend(s) + off + (noise(i * 0.35, s0 * 0.01, 73) - 0.5) * 40;
          sp.push(at(s, b));
        }
        const P = ribbon(
          smooth(sp, false, 2),
          (t) => (3 + 13 * noise(t * 7, s0 * 0.01, 75) ** 1.5) * Math.sin(Math.PI * t) ** 0.7,
          5,
        );
        S.blue.tint(R, P, 0.42, { cell: 6 });
        S.blue.stipple(R, P, 0.35, { sp: 3, size: 2 });
      }
      const stars = e_stars(
        R,
        760,
        (x, y) => y < 660 && R.f() < 0.22 + 0.78 * band(x, y) - 0.6 * inv(260, 660, y),
        0.7,
        3.4,
      );
      S.same(['blue', 'pink'], (sep) => sep.dots(R, stars, { erase: true }));
      S.yellow.dots(
        R,
        stars.filter((p, i) => i % 9 === 0).map(([x, y, r]) => [x, y, r + 0.8]),
      );
      const trail = smooth(
          [
            [1060, 120],
            [960, 190],
            [840, 300],
          ],
          false,
          2,
        ),
        head = trail[trail.length - 1];
      S.same(['blue', 'pink'], (sep, q) =>
        sep.line(q, trail, { w: 11, erase: true, tin: 0.95, tout: 0.03, wob: 0.6 }),
      );
      S.yellow.line(R, trail, { w: 5, tin: 0.9, tout: 0.05, dry: 0.5, wob: 0.6 });
      S.same(['blue', 'pink'], (sep, q) =>
        sep.dots(
          q,
          Array.from({ length: 26 }, (_, i) => {
            const a = i * 2.4,
              d = 5 + Math.sqrt(i) * 3.4;
            return [head[0] + Math.cos(a) * d, head[1] + Math.sin(a) * d, lerp(2.6, 0.8, i / 26)];
          }),
          { erase: true },
        ),
      );
      S.same(['blue', 'pink', 'yellow'], (sep, q) => sep.dot(q, head[0], head[1], 5, { erase: true }));
      const dune = (top, crest, toe, dusk, rip) => {
        const T = smooth(top, false, 3),
          C = smooth(crest, false, 3),
          Tq = smooth(toe, false, 3);
        const body = T.concat([
          [T[T.length - 1][0], 1160],
          [T[0][0], 1160],
        ]);
        const px = C[0][0],
          tx = Tq[Tq.length - 1][0];
        const shadow = C.concat(Tq.slice(1), T.filter((p) => p[0] > px && p[0] < tx).reverse());
        const [, ty] = bbox(T);
        S.same(['blue', 'pink', 'yellow'], (sep, q) => sep.fill(q, body, { erase: true, rough: 0.6 }));
        S.pink.fill(R, body, { rough: 0.6 });
        S.yellow.tint(R, body, (x, y) => lerp(0.95, 0.45, inv(ty, ty + 420, y)), { cell: 8 });
        if (dusk) S.blue.tint(R, body, dusk, { cell: 8 });
        const lit = (x, y) => inside(body, x, y + 4) && !inside(shadow, x, y + 6) && y < LH + 20;
        const topAt = (x) => {
          for (let i = 1; i < T.length; i++)
            if (T[i][0] >= x) {
              const u = (x - T[i - 1][0]) / (T[i][0] - T[i - 1][0] || 1);
              return lerp(T[i - 1][1], T[i][1], u);
            }
          return T[T.length - 1][1];
        };
        for (let j = 0, o = rip.o0; o < rip.depth; j++, o += rip.sp * (1 + j * rip.grow)) {
          for (let x = -60 + R.r(0, 40); x < 1140;) {
            const L = R.r(30, 150) * (1 + j * rip.grow * 0.6),
              amp = R.r(1.2, 3.2) * (1 + j * rip.grow * 0.3),
              lam = R.r(70, 130),
              ph = R.r(0, TAU),
              y1 = R.s() * rip.sp * 0.25,
              ns = R.r(0, 99),
              pts = [];
            for (let u = 0; u <= L; u += 6) {
              const xx = x + u,
                yy =
                  topAt(xx) +
                  o +
                  y1 +
                  amp * Math.sin((u / lam) * TAU + ph) +
                  (noise(u * 0.03, ns, 76) - 0.5) * amp * 2;
              if (!lit(xx, yy)) {
                if (pts.length) break;
                continue;
              }
              pts.push([xx, yy]);
            }
            if (pts.length > 3) {
              const w = lerp(rip.w0, rip.w1, inv(ty, 1080, pts[0][1]));
              S.pink.line(R, pts, { w: w * 1.15, erase: true, tin: 0.4, tout: 0.4, press: 0.6 });
              S.blue.line(
                R,
                pts.map(([a, b]) => [a + 1, b + w * 1.2]),
                { w: w * 0.6, tin: 0.45, tout: 0.45, press: 0.6 },
              );
            }
            x += L + R.r(10, 36);
          }
        }
        S.yellow.fill(R, shadow, { erase: true, rough: 0.5 });
        S.blue.fill(R, shadow, { rough: 0.5 });
        S.blue.tint(R, shadow, toneLin(C[0][0], C[0][1], Tq[0][0], Tq[0][1], 0, 0.35), {
          erase: true,
          cell: 8,
        });
        S.same(['blue', 'pink', 'yellow'], (sep, q) =>
          sep.line(q, C.slice(0, Math.floor(C.length * 0.85)), {
            w: rip.w1 + 2.5,
            erase: true,
            tin: 0.02,
            tout: 0.6,
            wob: 0.6,
          }),
        );
        S.pink.line(
          R,
          T.filter((p) => p[0] < px),
          { w: 3, erase: true, tin: 0.6, tout: 0.02 },
        );
      };
      dune(
        [
          [-70, 700],
          [200, 684],
          [420, 694],
          [650, 706],
          [900, 692],
          [1150, 704],
        ],
        [
          [1150, 704],
          [1150, 704],
        ],
        [
          [1150, 704],
          [1150, 704],
        ],
        0.55,
        { o0: 999, sp: 10, grow: 0, depth: 0, w0: 1, w1: 1 },
      );
      dune(
        [
          [430, 742],
          [560, 704],
          [700, 676],
          [830, 650],
          [900, 662],
          [1e3, 692],
          [1150, 722],
        ],
        [
          [830, 650],
          [850, 692],
          [900, 732],
          [980, 770],
          [1060, 800],
        ],
        [
          [1060, 800],
          [1120, 780],
          [1150, 764],
        ],
        0.38,
        { o0: 8, sp: 9, grow: 0.08, depth: 150, w0: 1.2, w1: 1.9 },
      );
      dune(
        [
          [-70, 722],
          [80, 682],
          [200, 652],
          [300, 634],
          [380, 650],
          [520, 702],
          [700, 772],
          [900, 842],
          [1150, 902],
        ],
        [
          [300, 634],
          [330, 682],
          [330, 732],
          [380, 792],
          [470, 842],
          [540, 882],
        ],
        [
          [540, 882],
          [640, 852],
          [720, 792],
          [742, 786],
        ],
        0.18,
        { o0: 10, sp: 11, grow: 0.1, depth: 280, w0: 1.5, w1: 2.4 },
      );
      dune(
        [
          [-70, 962],
          [120, 902],
          [300, 852],
          [450, 816],
          [560, 800],
          [640, 816],
          [760, 872],
          [1e3, 962],
          [1150, 1012],
        ],
        [
          [560, 800],
          [600, 852],
          [610, 912],
          [650, 982],
          [740, 1052],
          [800, 1162],
        ],
        [
          [800, 1162],
          [950, 1122],
          [1080, 1062],
          [1150, 1042],
        ],
        null,
        { o0: 14, sp: 16, grow: 0.15, depth: 340, w0: 2, w1: 3.2 },
      );
    },
  );
  plate(
    'aurora',
    { about: 'northern lights over snowy pines and a still lake that mirrors them', mood: 'calm' },
    (S, R) => {
      const y0 = 650;
      const curtains = [
        { hem: (x) => 168 + x * 0.2 + 34 * Math.sin(x * 6e-3 + 1.2), H: 200, s: 0.75, sd: 91 },
        {
          hem: (x) =>
            300 + 240 * Math.exp(-(((x - 540) / 320) ** 2)) + 56 * Math.sin(x * 9e-3 + 0.5) - x * 0.08,
          H: 330,
          s: 1,
          sd: 93,
        },
      ];
      const streak = (x, y, sd) =>
        clamp(
          0.1 +
            1.25 *
              (0.55 * noise(x * 0.07, y * 3e-3, sd) + 0.6 * noise(x * 0.016, y * 15e-4, sd + 1) - 0.32),
        );
      const field = (x, y) => {
        let g = 0,
          h = 0,
          p = 0;
        for (const c of curtains) {
          const d = c.hem(x) - y;
          if (d < -34 || d > c.H * 2.1) continue;
          const st = streak(x, y, c.sd),
            v = d < 0 ? Math.exp(-(d * d) / 130) : Math.exp(-d / (c.H * 0.42));
          g = Math.max(g, c.s * v * (0.3 + 0.95 * st));
          h = Math.max(h, c.s * Math.exp(-(((d - 4) / 13) ** 2)) * st);
          p = Math.max(p, c.s * Math.exp(-(((d - c.H * 0.95) / (c.H * 0.33)) ** 2)) * (0.3 + 0.8 * st));
        }
        return [g, h, p];
      };
      const GS = 5,
        GN = Math.ceil((LW + 120) / GS) + 1,
        gG = new Float32Array(GN * GN),
        gH = new Float32Array(GN * GN),
        gP = new Float32Array(GN * GN);
      for (let j = 0; j < GN; j++)
        for (let i = 0; i < GN; i++) {
          const x = -60 + i * GS,
            y = -60 + j * GS,
            k = j * GN + i;
          const [g, h, p] =
            y < y0 ? field(x, y) : field(x + 6 * Math.sin(y * 0.09), y0 - (y - y0) / 0.55);
          const m =
            y < y0
              ? 1
              : 1 *
                (1 - inv(y0 + 160, y0 + 320, y)) *
                E.io(
                  inv(0.25, 0.75, 0.5 + 0.5 * Math.sin(y * 0.21 + 4 * noise(x * 4e-3, y * 0.01, 94))),
                );
          gG[k] = g * m;
          gH[k] = h * m * 0.5;
          gP[k] = p * m;
        }
      const at = (A, x, y) =>
        A[
          Math.min(GN - 1, Math.max(0, Math.round((y + 60) / GS))) * GN +
            Math.min(GN - 1, Math.max(0, Math.round((x + 60) / GS)))
        ];
      const skyP = (x, y) =>
        y < y0 ? lerp(0.72, 0, E.io(inv(40, y0 - 60, y))) : lerp(0.08, 0.62, E.io(inv(y0 + 40, LH, y)));
      const stars = e_stars(R, 520, (x, y) => y < y0 - 50 && at(gG, x, y) < 0.16, 0.7, 3);
      S.blue.flood();
      S.blue.tint(R, FULL, (x, y) => at(gH, x, y) * 1.3 + at(gP, x, y) * 0.55, {
        erase: true,
        cell: 8,
      });
      S.pink.tint(R, FULL, (x, y) => skyP(x, y) * (1 - at(gG, x, y) * 1.5) + at(gP, x, y) * 0.85, {
        cell: 10,
      });
      S.yellow.tint(R, FULL, (x, y) => at(gG, x, y) * 1.2, { cell: 8 });
      S.same(['blue', 'pink'], (sep) => sep.dots(R, stars, { erase: true }));
      const rays = (c, n, lake) => {
        for (let i = 0; i < n; i++) {
          const x = R.r(-40, 1120),
            hy = c.hem(x),
            st = streak(x, hy - 40, c.sd);
          if (st < 0.22) continue;
          const L = c.H * R.r(0.45, 1.1) * (0.5 + st * 0.6),
            b = hy + R.r(-14, 26),
            lean = R.s() * 0.035,
            w = R.r(2.4, 6);
          let pts = [
            [x, b],
            [x + lean * L * 0.5, b - L * 0.5],
            [x + lean * L, b - L],
          ];
          if (lake)
            pts = pts.map(([px, py]) => {
              const yy = y0 + (y0 - py) * 0.72;
              return [px + 7 * Math.sin(yy * 0.07), yy];
            });
          S.same(['yellow', 'pink'], (sep, q) =>
            sep.line(q, pts, {
              w: lake ? w * 0.8 : w,
              erase: sep.ink === 'pink',
              tin: 0.04,
              tout: 0.85,
              dry: lake ? 0.8 : 0.55,
              wob: 0.8,
            }),
          );
          if (!lake && R.p(0.45 * c.s))
            S.blue.line(
              R,
              [pts[0], [lerp(pts[0][0], pts[2][0], 0.22), lerp(pts[0][1], pts[2][1], 0.22)]],
              { w: w * 0.7, erase: true, tin: 0.02, tout: 0.9 },
            );
        }
      };
      rays(curtains[0], 110, false);
      rays(curtains[1], 170, false);
      const trees = [],
        refl = [];
      for (let x = -30; x < 1110; x += R.r(10, 26)) {
        const edge = Math.pow(Math.abs(x - 540) / 540, 2.4),
          h = R.r(40, 88) + edge * R.r(200, 360) + (R.p(0.12) ? 40 : 0);
        const p = e_pine(R, x, y0 + 2, h, h * R.r(0.19, 0.24), Math.max(5, Math.round(h / 28)));
        trees.push(p.poly);
        refl.push(
          resample(p.poly, 5, true).map(([px, py]) => {
            const ry = 2 * y0 - py + 12;
            return [px + 5 * Math.sin(ry * 0.09), ry];
          }),
        );
      }
      S.yellow.fillMany(R, trees.concat(refl), { erase: true });
      S.same(['blue', 'pink'], (sep, q) => sep.fillMany(q, trees.concat(refl)));
      for (let x = -60, seg = []; x <= 1148; x += 8) {
        if (noise(x * 0.016, 4, 98) > 0.27 && x < 1140) {
          seg.push(x);
          continue;
        }
        if (seg.length > 2) {
          const n = seg.length,
            top = seg.map((sx, i) => [
              sx,
              y0 -
                1 -
                (2 + 16 * noise(sx * 0.05, 5, 99) ** 2.5) * Math.sin((Math.PI * i) / (n - 1)) ** 0.6,
            ]);
          const bot = seg
            .map((sx, i) => [
              sx,
              y0 + 2 + (1 + 6 * noise(sx * 0.04, 6, 99)) * Math.sin((Math.PI * i) / (n - 1)) ** 0.6,
            ])
            .reverse();
          const P = top.concat(bot);
          S.same(['blue', 'pink', 'yellow'], (sep, q) => sep.fill(q, P, { erase: true }));
          S.blue.line(R, bot, { w: 2.4, tin: 0.2, tout: 0.2, dry: 0.4 });
          S.blue.hatch(R, P, {
            angle: -0.2,
            sp: 4,
            w: 1.2,
            v: (x2, y) => inv(y0 - 2, y0 + 8, y),
            thr: 0.45,
          });
        }
        seg = [];
      }
      for (let i = 0; i < 6; i++) {
        const y = y0 + R.r(26, 250),
          x = R.r(40, 900),
          L = R.r(60, 180);
        for (let k = 0; k < 3; k++) {
          const a = x + k * L * 0.38,
            w = R.r(1.8, 3.2);
          S.same(['blue', 'pink'], (sep, q) =>
            sep.line(
              q,
              [
                [a, y],
                [a + L * 0.15, y + 0.8],
                [a + L * 0.3, y],
              ],
              { w, erase: true, tin: 0.4, tout: 0.4 },
            ),
          );
        }
      }
    },
  );
  plate(
    'campfire',
    { about: 'a campfire in a dark wood, sparks rising in spirals, a circle of light', mood: 'warm' },
    (S, R) => {
      const fx = 540,
        fy = 800;
      const light = (x, y) =>
        Math.max(
          1 - E.io(inv(0, 1, Math.hypot((x - fx) / 600, (y - fy - 50) / 290))),
          0.8 * (1 - E.io(inv(0, 1, Math.hypot((x - fx) / 380, (y - fy + 90) / 520)))),
        );
      S.yellow.tint(R, FULL, (x, y) => 0.3 + 0.7 * E.io(inv(0.05, 0.55, light(x, y))), { cell: 9 });
      S.blue.tint(R, FULL, (x, y) => 0.92 * (1 - E.io(inv(0.38, 0.9, light(x, y)))), { cell: 9 });
      S.pink.tint(
        R,
        FULL,
        (x, y) => {
          const L = light(x, y);
          return L < 0.3 ? lerp(0.78, 0.5, L / 0.3) : lerp(0.5, 0, inv(0.3, 0.95, L));
        },
        { cell: 9 },
      );
      const trunks = [
        [150, 26, 588],
        [965, 30, 586],
        [610, 20, 570],
        [405, 40, 604],
        [700, 46, 606],
        [300, 56, 650],
        [230, 70, 716],
        [868, 80, 724],
        [40, 170, 740],
        [1050, 180, 752],
      ];
      for (const [x, w, yb] of trunks) {
        const P = [
          [x - w * 0.44, -60],
          [x + w * 0.44, -60],
          [x + w * 0.5, yb - 30],
          [x + w * 0.5 + 7, yb - 6],
          [x + w * 0.5 + 12, yb + 6],
          [x - w * 0.5 - 12, yb + 6],
          [x - w * 0.5 - 7, yb - 6],
          [x - w * 0.5, yb - 30],
        ];
        const dir = Math.sign(x - fx) || 1,
          k = clamp(1 - Math.abs(x - fx) / 620) * inv(20, 90, w);
        const ux = x - fx,
          uy = (yb - fy) * 0.6,
          ul = Math.hypot(ux, uy) || 1,
          sl = 220 + w * 2,
          ex = x + (ux / ul) * sl,
          ey = yb + (uy / ul) * sl * 0.45;
        const shadow = [
          [x - w * 0.5, yb + 2],
          [x + w * 0.5, yb + 2],
          [ex + w * 0.22, ey],
          [ex - w * 0.22, ey],
        ];
        S.blue.tint(R, shadow, toneLin(x, yb, ex, ey, 0.8, 0.2), { cell: 7 });
        S.pink.tint(R, shadow, 0.55, { cell: 7 });
        S.yellow.fill(R, P, { erase: true });
        S.same(['blue', 'pink'], (sep, q) => sep.fill(q, P));
        if (k > 0.05) {
          const ex0 = x - dir * w * 0.5,
            top = yb - 60 - 520 * k,
            depth = w * (0.25 + 0.35 * k);
          const strip = [
            [ex0 - dir * 12, top],
            [ex0 + dir * depth, top],
            [ex0 + dir * depth, yb + 8],
            [ex0 - dir * 16, yb + 8],
          ];
          const tone = (xx, yy) =>
            clamp(1 - Math.abs(xx - ex0) / depth) ** 1.3 *
            E.io(inv(top, yb - 40, yy)) *
            (0.45 + 0.6 * k);
          S.blue.tint(R, strip, tone, { erase: true, cell: 7 });
          S.yellow.tint(R, strip, (xx, yy) => tone(xx, yy) * 1.2, { cell: 7 });
          if (k > 0.35) {
            const edge = [
              [ex0 + dir * 2, lerp(top, yb, 0.45)],
              [ex0 + dir * 1, lerp(top, yb, 0.75)],
              [ex0, yb - 4],
            ];
            S.blue.line(R, edge, { w: 2 + k * 6, erase: true, tin: 0.9, tout: 0.1, wob: 0.8 });
            S.yellow.line(R, edge, { w: 2 + k * 6, tin: 0.9, tout: 0.1, dry: 0.5, wob: 0.8 });
          }
        }
      }
      const stones = [];
      for (let k = 0; k < 13; k++) {
        const a = (k / 13) * TAU + 0.15;
        stones.push([
          fx + Math.cos(a) * 250,
          fy + 40 + Math.sin(a) * 76,
          R.r(24, 34) * (1 + Math.sin(a) * 0.25),
        ]);
      }
      stones.sort((a, b) => a[1] - b[1]);
      const stone = ([x, y, r]) => {
        const P = blob(R, x, y, r, r * 0.62, 0.18, 24);
        S.yellow.fill(R, P, { erase: true });
        S.same(['blue', 'pink'], (sep, q) => sep.fill(q, P));
        const top = P.filter((p, i) => i > P.length / 2).sort((a, b) => a[0] - b[0]);
        S.blue.line(R, top, { w: 7, erase: true, tin: 0.3, tout: 0.3 });
        S.yellow.line(R, top, { w: 6, tin: 0.3, tout: 0.3 });
      };
      stones.filter((s) => s[1] < fy + 40).forEach(stone);
      const bed = blob(R, fx, fy + 38, 200, 46, 0.2, 40);
      S.same(['blue', 'pink'], (sep, q) => sep.fill(q, bed, { erase: true }));
      S.yellow.tint(R, bed, toneRad(fx, fy + 38, 20, 190, 0.85, 0), { erase: true, cell: 7 });
      const tongues = [
        [-0.95, 170, 44, 1, -60],
        [-0.62, 290, 56, -1, -46],
        [-0.3, 370, 62, 1, -12],
        [0.02, 480, 72, -1, 56],
        [0.33, 330, 60, 1, 34],
        [0.63, 250, 52, -1, 66],
        [0.93, 150, 40, 1, 74],
      ].map(([d, h, W, s, lean]) => {
        const x0 = fx + d * 120 + R.s() * 8;
        h *= R.r(0.92, 1.06);
        return {
          d,
          W,
          sp: smooth(
            [
              [x0, fy + 36],
              [x0 + s * 24 + lean * 0.1, fy - h * 0.3],
              [x0 - s * 30 + lean * 0.55, fy - h * 0.62],
              [x0 + s * 12 + lean, fy - h],
            ],
            false,
            2,
          ),
        };
      });
      const shape = (sp, W, cut) =>
        ribbon(
          sp.slice(0, Math.max(3, Math.floor(sp.length * cut))),
          (t) => W * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.75 + 0.25)), 0.9) * (1 - t * 0.3),
          4,
        );
      for (const g of tongues) {
        const P = shape(g.sp, g.W, 1);
        S.blue.fill(R, P, { erase: true });
        S.pink.fill(R, P);
        S.yellow.fill(R, P);
      }
      for (const g of tongues)
        if (Math.abs(g.d) < 0.7) S.pink.fill(R, shape(g.sp, g.W * 0.6, 0.8), { erase: true });
      const heart = tongues[3];
      S.yellow.fill(R, shape(heart.sp, heart.W * 0.2, 0.55), { erase: true });
      S.yellow.fill(R, shape(tongues[2].sp, tongues[2].W * 0.12, 0.35), { erase: true });
      const log = (x0, y0, x1, y1, w) => {
        const P = ribbon(
            [
              [x0, y0],
              [x1, y1],
            ],
            w,
            6,
          ),
          a = Math.atan2(y1 - y0, x1 - x0),
          nx = Math.sin(a),
          ny = -Math.cos(a);
        S.yellow.fill(R, P, { erase: true });
        S.same(['blue', 'pink'], (sep, q) => sep.fill(q, P));
        S.blue.line(
          R,
          [
            [x0 + nx * w * 0.55, y0 + ny * w * 0.55],
            [x1 + nx * w * 0.55, y1 + ny * w * 0.55],
          ],
          { w: 7, erase: true, tin: 0.3, tout: 0.3 },
        );
        S.yellow.line(
          R,
          [
            [x0 + nx * w * 0.55, y0 + ny * w * 0.55],
            [x1 + nx * w * 0.55, y1 + ny * w * 0.55],
          ],
          { w: 7, tin: 0.3, tout: 0.3, dry: 0.5 },
        );
        const end = oval(x1, y1, w * 0.45, w, a, 30);
        S.same(['blue', 'pink'], (sep, q) => sep.fill(q, end, { erase: true }));
        S.yellow.fill(R, end);
        S.pink.tint(R, end, 0.35, { cell: 5 });
        for (const s of [0.3, 0.62, 0.92])
          S.blue.ring(R, x1, y1, w * s, { sq: 0.45, rot: a + Math.PI / 2, w: 2.4 });
      };
      log(340, 820, 650, 850, 30);
      log(760, 800, 440, 862, 32);
      log(575, 770, 300, 885, 27);
      log(510, 780, 800, 892, 29);
      const em = [];
      for (let i = 0; i < 80; i++) em.push([fx + R.s() * 180, fy + 58 + R.s() * 24, R.r(1.5, 5)]);
      S.same(['blue', 'pink'], (sep, q) => sep.dots(q, em, { erase: true }));
      stones.filter((s) => s[1] >= fy + 40).forEach(stone);
      const blades = [];
      for (let i = 0; i < 90; i++) {
        const x = R.r(-20, 1100),
          yb = 1100,
          e = Math.abs(x - fx) / 560,
          h = R.r(60, 170) * (0.55 + e * 0.6),
          lean = R.s() * 30;
        blades.push(
          ribbon(
            [
              [x, yb],
              [x + lean * 0.4, yb - h * 0.5],
              [x + lean, yb - h],
            ],
            (t) => (1 - t) * 4.5 + 0.6,
            4,
          ),
        );
      }
      S.yellow.fillMany(R, blades, { erase: true });
      S.same(['blue', 'pink'], (sep, q) => sep.fillMany(q, blades));
      const sparks = [],
        cores = [];
      for (let s = 0; s < 5; s++) {
        const ph = R.r(0, TAU),
          turns = R.r(0.9, 1.5),
          drift = (s - 2) * 110 + R.s() * 40,
          dir = s % 2 ? 1 : -1,
          r0 = R.r(10, 30),
          y0 = fy - R.r(330, 440);
        for (let t = 0.02; t < 1; t += R.r(0.025, 0.07)) {
          const a = ph + dir * t * turns * TAU,
            rad = r0 + t * R.r(170, 230),
            x = fx + Math.cos(a) * rad + drift * t + R.s() * 3,
            y = y0 - t * 680 + Math.sin(a) * rad * 0.3 + R.s() * 3;
          if (y < -30) break;
          const ta = Math.atan2(-680, -dir * Math.sin(a) * rad * turns * TAU),
            L = lerp(26, 10, t) * R.r(0.7, 1.2),
            w = lerp(8, 3, t);
          sparks.push(e_dash(x, y, ta, L, w));
          if (t < 0.45 && R.p(0.5)) cores.push(e_dash(x, y, ta, L * 0.45, w * 0.4));
        }
      }
      for (let i = 0; i < 40; i++) {
        const x = fx + R.s() * 280,
          y = R.r(40, fy - 320);
        sparks.push(e_dash(x, y, -Math.PI / 2 + R.s() * 0.6, R.r(6, 13), R.r(2.4, 4.5)));
      }
      S.same(['blue', 'pink'], (sep, q) => sep.fillMany(q, sparks, { erase: true }));
      S.yellow.fillMany(R, sparks);
      S.yellow.fillMany(R, cores, { erase: true });
    },
  );
  const boil = (f, id) => Rng((hs(String(id)) + Math.imul(Math.floor(f / 2) + 7, 625341585)) >>> 0);
  const fixed = (id) => Rng(hs(String(id)));
  const DOT = 24;
  let VIEW = [0, 0, LW, LH],
    ZOOM = 1;
  function cam(x = CX, y = CY, z = 1, rot = 0) {
    LIVE.cam(x, y, z, rot);
    const h = (540 / z) * (Math.abs(Math.cos(rot)) + Math.abs(Math.sin(rot)));
    VIEW = [x - h, y - h, x + h, y + h];
    ZOOM = z;
  }
  function ringVis(sep, R, cx, cy, r, o = {}) {
    if (r < 1) return;
    if (o.minPx && r * ZOOM * LIVE.bs < o.minPx) return;
    const [x0, y0, x1, y1] = VIEW,
      sq = o.sq ?? 1,
      rot = o.rot ?? 0,
      m = (o.w || 6) + 12,
      rmax = r * Math.max(1, sq),
      rmin = r * Math.min(1, sq);
    const nx = clamp(cx, x0, x1),
      ny = clamp(cy, y0, y1);
    if (Math.hypot(cx - nx, cy - ny) > rmax + m) return;
    const far = Math.max(
      Math.hypot(cx - x0, cy - y0),
      Math.hypot(cx - x1, cy - y0),
      Math.hypot(cx - x0, cy - y1),
      Math.hypot(cx - x1, cy - y1),
    );
    if (far < rmin - m) return;
    if (cx - rmax - m > x0 && cx + rmax + m < x1 && cy - rmax - m > y0 && cy + rmax + m < y1) {
      sep.ring(R, cx, cy, r, o);
      return;
    }
    const c = Math.cos(rot),
      s = Math.sin(rot);
    const seen = (a) => {
      const px = Math.cos(a) * r,
        py = Math.sin(a) * r * sq,
        X = cx + px * c - py * s,
        Y = cy + px * s + py * c;
      return X > x0 - m && X < x1 + m && Y > y0 - m && Y < y1 + m;
    };
    if (o.span != null && Math.abs(o.span) < TAU - 0.01) {
      const A0 = o.a0 ?? 0,
        SP = o.span,
        N2 = Math.max(8, Math.ceil((Math.abs(SP) / TAU) * 144));
      let run = -1;
      for (let i = 0; i <= N2; i++) {
        const v = seen(A0 + (SP * i) / N2);
        if (v && run < 0) run = i;
        if ((!v || i === N2) && run >= 0) {
          const e = v ? i : i - 1,
            b = Math.max(0, run - 1),
            en = Math.min(N2, e + 1);
          if (en > b)
            sep.ring(R, cx, cy, r, { ...o, a0: A0 + (SP * b) / N2, span: (SP * (en - b)) / N2 });
          run = -1;
        }
      }
      return;
    }
    const N = 144,
      vis = new Array(N);
    for (let i = 0; i < N; i++) vis[i] = seen((i / N) * TAU);
    const start = vis.indexOf(false);
    if (start < 0) {
      sep.ring(R, cx, cy, r, o);
      return;
    }
    for (let k = 1; k <= N; k++) {
      const i = (start + k) % N;
      if (vis[i] && !vis[(i - 1 + N) % N]) {
        let j = i,
          len = 0;
        while (vis[j % N] && len < N) {
          j++;
          len++;
        }
        sep.ring(R, cx, cy, r, { ...o, a0: ((i - 1) / N) * TAU, span: ((len + 2) / N) * TAU });
      }
    }
  }
  const ringEase = (u) => 0.55 * E.out(u) + 0.45 * u;
  function ringsOf(t, x, y, o = {}) {
    const out = [],
      len = o.len ?? 20,
      lags = o.lags || [
        [0, 1],
        [3, 0.52],
        [6, 0.32],
      ];
    for (let j = 0; j < lags.length; j++) {
      const [lag, k] = lags[j],
        tt = t - lag;
      if (tt < 0 || tt > len) continue;
      const u = tt / len,
        r = lerp(o.r0 ?? 20, o.reach ?? 820, (o.ease || E.out)(u));
      let cx = x,
        cy = y,
        rr = r,
        sq = 1,
        rot = 0;
      if (o.toward != null) {
        const s = j === 0 ? (o.stretch ?? 0.13) : 0.13;
        cx += Math.cos(o.toward) * r * s * 0.7;
        cy += Math.sin(o.toward) * r * s * 0.7;
        rr = r * (1 + s);
        sq = 1 / (1 + s);
        rot = o.toward;
      }
      out.push({
        ink: o.ink || 'blue',
        cx,
        cy,
        r: rr,
        sq,
        rot,
        w: Math.max(1.1, lerp(o.w0 ?? 14, o.w1 ?? 2.5, E.out(u)) * k),
        dry: lerp(o.dry0 ?? 0.05, o.dry1 ?? 0.85, u),
        lag,
        id: (o.id || '') + ':' + j,
      });
    }
    return out;
  }
  function drawRings(L, f, list) {
    for (const q of list)
      ringVis(L[q.ink], boil(f, 'ring' + q.id), q.cx, q.cy, q.r, {
        w: q.w,
        sq: q.sq,
        rot: q.rot,
        dry: q.dry,
        over: 0.07,
        dr: 0.01,
        tin: 0.06,
        tout: 0.16,
      });
  }
  const rings = (L, f, t, x, y, o) => drawRings(L, f, ringsOf(t, x, y, o));
  const bell = (
    S,
    R,
    cx,
    cy,
    r,
    rot,
    hr = 0.85,
    nt = 12,
    curl = 1,
    phase = 0,
    withHalo = true,
    strand = null,
  ) => {
    const h = r * hr,
      T = (P) => turn(P, cx, cy, rot);
    if (withHalo) {
      const halo = circ(cx, cy, r * 2.3, 40);
      S.yellow.tint(R, halo, toneRad(cx, cy, r * 0.8, r * 2.3, 1, 0, E.io), { cell: 9, erase: true });
      S.pink.tint(R, halo, toneRad(cx, cy, r * 0.8, r * 2, 0.9, 0, E.io), { cell: 9 });
    }
    const rimY = cy + h * 0.12,
      tents = [];
    for (let i = 0; i < nt; i++) {
      const u = (i + 0.5) / nt,
        x = cx + r * 0.9 * (u * 2 - 1),
        L = r * R.r(2, 4.2),
        ph = R.r(0, 6),
        f = R.r(3, 7 + curl * 4),
        amp = r * (0.12 + 0.16 * curl) * R.r(0.6, 1.2),
        P = [];
      for (let t = 0; t <= 1.001; t += 0.03)
        P.push([
          x +
            Math.sin(t * f + ph - phase) * amp * t ** 0.8 +
            (u - 0.5) * r * 0.7 * t +
            Math.sin(t * 2.3 + ph * 2) * r * 0.12 * curl * t,
          rimY + t * L,
        ]);
      tents.push(strand ? strand(T([P[0]])[0], i, nt, L / r, false) : T(P));
    }
    const tw = curl > 1 ? r * 0.012 + 2 : r * 0.018 + 2;
    S.same(['blue', 'yellow'], (sep, rr) => {
      for (const P of tents)
        sep.line(rr, P, { w: tw + 2 + r * 0.01, erase: true, tin: 0.02, tout: 0.9 });
    });
    for (const P of tents) S.pink.line(R, P, { w: tw, tin: 0.02, tout: 0.9 });
    for (let i = 0; i < 4; i++) {
      const x = cx + (i - 1.5) * r * 0.2,
        L = r * R.r(1.3, 1.9),
        P = [],
        ph = R.r(0, 6);
      for (let t = 0; t <= 1.001; t += 0.08)
        P.push([x + Math.sin(t * 5 + ph - phase * 0.82) * r * 0.12 * t, cy + h * 0.05 + t * L]);
      const spine = strand ? strand(T([P[0]])[0], i, 4, L / r, true) : T(P),
        arm = ribbon(
          smooth(spine),
          (t) => r * 0.075 * (1 - t * 0.75) * (1 + 0.5 * Math.abs(Math.sin(t * 30 + i))),
          3,
        );
      S.blue.fill(R, arm, { erase: true });
      S.yellow.fill(R, arm, { erase: true });
      S.pink.fill(R, arm);
      S.pink.line(R, smooth(spine), { w: r * 0.02 + 1, erase: true, tin: 0.1, tout: 0.6 });
    }
    const dome = [];
    const flare = 1 + 0.12 * clamp((0.79 - hr) / 0.21);
    for (let i = 0; i <= 40; i++) {
      const t = i / 40,
        a = Math.PI + t * Math.PI,
        fl = 1 + (flare - 1) * Math.abs(Math.cos(a)) ** 6;
      dome.push([
        cx + Math.cos(a) * r * fl,
        cy +
          Math.sin(a) *
            h *
            (1 + 0.08 * Math.sin(t * Math.PI)) *
            (1 - 0.12 * clamp((hr - 0.87) / 0.25) * Math.abs(Math.cos(a))),
      ]);
    }
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      dome.push([
        cx + r * flare * (1 - 2 * t) * 0.98,
        cy + h * 0.1 + Math.abs(Math.sin(t * Math.PI * 8)) * h * 0.07,
      ]);
    }
    const bell2 = T(dome);
    for (const k of ['blue', 'yellow', 'pink']) S[k].fill(R, bell2, { erase: true });
    S.pink.tint(
      R,
      bell2,
      (x, y) => {
        const q = turn([[x, y]], cx, cy, -rot)[0];
        return 0.22 + 0.78 * clamp(Math.hypot((q[0] - cx) / r, (q[1] - cy - h * 0.1) / h)) ** 2.2;
      },
      { cell: 7 },
    );
    S.yellow.tint(
      R,
      bell2,
      (x, y) =>
        clamp(1 - Math.hypot((x - cx) / (r * 0.5), (y - (cy - h * 0.32)) / (h * 0.42))) ** 0.7 * 0.95,
      { cell: 7 },
    );
    S.pink.line(R, T(dome.slice(41)), { w: r * 0.06 + 3, tin: 0.05, tout: 0.05 });
    S.pink.line(R, T(dome.slice(0, 41)), { w: r * 0.035 + 3, tin: 0.1, tout: 0.1, press: 0.6 });
    for (let k = 1; k < 8; k++) {
      const a = Math.PI + (k / 8) * Math.PI;
      S.pink.line(
        R,
        T([
          [cx + Math.cos(a) * r * 0.3, cy + Math.sin(a) * h * 0.3],
          [cx + Math.cos(a) * r * 0.95, cy + Math.sin(a) * h * 0.95],
        ]),
        { w: r * 0.012 + 1.5, tin: 0.3, tout: 0.1 },
      );
    }
    S.pink.line(R, T(arc(cx - r * 0.05, cy, r * 0.74, h * 0.78, -2.75, -1.95, 12)), {
      w: r * 0.09,
      erase: true,
      dry: 0.5,
      tin: 0.3,
      tout: 0.4,
    });
  };
  return {
    canvas,
    boil,
    rings,
    ringsOf,
    drawRings,
    ringVis,
    cam,
    LIVE,
    Sep,
    PLATES,
    INK,
    SCREEN,
    DRUMS,
    plate,
    printNow,
    misFor,
    grainFor,
    paperFor,
    arc,
    oval,
    rect,
    circ,
    spiral,
    star,
    toneLin,
    toneRad,
    smooth,
    blob,
    turn,
    ribbon,
    bell,
    INKS: INK,
    Rng,
    hs,
  };
}
export { createHand };
