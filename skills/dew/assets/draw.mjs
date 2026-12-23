// common.mjs
var TAU = 2 * Math.PI;
var mix = (x, y, t) => x + (y - x) * t;
function ease(t, a, b) {
  const u = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return u * u * (3 - 2 * u);
}
function keys(f, ...pairs) {
  for (let i = 1; i < pairs.length; i++) {
    const [start, a] = pairs[i - 1],
      [end, b] = pairs[i];
    if (f <= end) return mix(a, b, ease(f, start, end));
  }
  return pairs.at(-1)[1];
}
function canvasHand(g, h, f, dark = false) {
  h.begin(Math.floor(f), dark, g.canvas.width / 1080);
  g.lineJoin = 'round';
  g.lineCap = 'round';
}
function mode(id, label, poster = 0, transparent = true) {
  return { id, label, poster, transparent };
}
var newArt = {
  id: 'butterfly',
  label: 'Butterfly',
  poster: 0,
  transparent: true,
  group: 'New subject',
};

// wings/plan.mjs
/*! One forewing and one hindwing in the resting plane of the thorax. */
var fore = [
  [25, -50],
  [96, -156],
  [255, -299],
  [386, -369],
  [420, -345],
  [404, -213],
  [385, -132],
  [378, -60],
  [364, -15],
  [331, 9],
  [274, 22],
  [168, 19],
  [32, -8],
];
var hind = [
  [28, -4],
  [179, -8],
  [310, 5],
  [351, 73],
  [337, 146],
  [302, 178],
  [271, 214],
  [239, 223],
  [209, 247],
  [177, 250],
  [142, 265],
  [108, 240],
  [58, 129],
];
var frontCells = [
  [
    [45, -53],
    [103, -128],
    [221, -231],
    [251, -188],
    [224, -123],
    [137, -72],
    [48, -37],
  ],
  [
    [223, -244],
    [337, -315],
    [309, -259],
    [256, -200],
  ],
  [
    [267, -182],
    [318, -253],
    [347, -234],
    [326, -176],
    [243, -130],
  ],
  [
    [235, -108],
    [356, -158],
    [339, -99],
    [254, -77],
  ],
  [
    [55, -30],
    [199, -101],
    [236, -78],
    [191, -53],
    [137, -38],
  ],
  [
    [85, -21],
    [171, -35],
    [321, -74],
    [333, -39],
    [313, -17],
    [206, -4],
  ],
];
var rearCells = [
  [
    [44, 20],
    [135, 43],
    [171, 93],
    [144, 115],
    [105, 90],
  ],
  [
    [59, 68],
    [116, 115],
    [130, 209],
    [106, 173],
  ],
  [
    [136, 126],
    [162, 117],
    [197, 201],
    [162, 214],
  ],
  [
    [180, 105],
    [193, 89],
    [257, 162],
    [219, 195],
  ],
  [
    [160, 58],
    [263, 65],
    [311, 99],
    [267, 136],
    [209, 94],
  ],
  [
    [141, 37],
    [301, 25],
    [319, 65],
    [245, 56],
  ],
];
function smooth(P, closed = true, k = 0.34) {
  const out = [],
    n = P.length;
  const at = (i) => P[closed ? (n + i) % n : Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const A = at(i - 1),
      B = at(i),
      C = at(i + 1),
      D = at(i + 2);
    for (let j = 0; j < 6; j++) {
      const u = j / 6;
      out.push(
        [0, 1].map(
          (d) =>
            B[d] +
            (C[d] - B[d]) * (3 - 2 * u) * u * u +
            u * (1 - u) * k * ((1 - u) * (C[d] - A[d]) + u * (B[d] - D[d])),
        ),
      );
    }
  }
  if (!closed) out.push(P[n - 1]);
  return out;
}
function oval(x, y, rx, ry) {
  return Array.from({ length: 38 }, (_, i) => [
    x + rx * Math.cos((i * TAU) / 38),
    y + ry * Math.sin((i * TAU) / 38),
  ]);
}
var anten = (side) =>
  smooth(
    [
      [side * 16, -159],
      [side * 31, -226],
      [side * 77, -283],
      [side * 119, -324],
      [side * 114, -341],
    ],
    false,
    0.54,
  );
var wings = [
  { rim: smooth(hind), cells: rearCells.map((p) => smooth(p)), front: false },
  { rim: smooth(fore), cells: frontCells.map((p) => smooth(p)), front: true },
];
var abdomen = smooth([
  [18, 9],
  [32, 56],
  [29, 119],
  [15, 187],
  [0, 204],
  [-15, 187],
  [-29, 119],
  [-32, 56],
  [-18, 9],
]);
var trunk = [abdomen, oval(0, -44, 41, 78), oval(0, -134, 35, 34)];
/*! Rotate paired wings about the shoulder in 3D. The hind pair lags
    slightly. All markings use the same projection as their own wing. */
function plan(phase, opts = {}) {
  const a = opts.roll ?? -0.19,
    pitch = opts.pitch ?? 0.19;
  const size = opts.scale ?? 0.983;
  const place = ([x, y, z = 0]) => {
    const v = y * Math.cos(pitch) - z * Math.sin(pitch);
    return [
      (opts.x ?? 549) + size * (Math.cos(a) * x - Math.sin(a) * v),
      (opts.y ?? 612) + size * (Math.cos(a) * v + Math.sin(a) * x),
    ];
  };
  const wing = (side, front = true) => {
    const w = phase * TAU - (front ? 0 : 0.23);
    const lift = (opts.flap ?? 0.124 + 0.445 * (1 - Math.cos(w))) + 0.037 * side;
    return ([x, y]) => place([side * (23 + (x - 23) * Math.cos(lift)), y, (x - 23) * Math.sin(lift)]);
  };
  return {
    place,
    wing,
    ring: (...args) => oval(...args).map(place),
    body: trunk.map((P) => P.map(place)),
    feelers: [-1, 1].map((i) => anten(i).map(place)),
  };
}

// wings/pen.mjs
var pale = [254, 249, 229];
var ink = [42, 30, 40];
function skin(g, h, P, col, tooth = 0.2, weight = 3) {
  h.spot(g, P, col, { op: 'source-over', mis: 0.44, wob: 0.83, tooth });
  if (weight) h.pen(g, h.close(P), { w: weight, col: ink, wob: 0.64, taper: 0, land: 0 });
}
function build(g, h, Q, palette, headColor) {
  const { place: A } = Q;
  for (const feeler of Q.feelers) {
    h.pen(g, feeler, { col: ink, w: 4, taper: 0.1, press: (u) => 0.72 + 2.12 * u ** 6 });
    h.dot(g, ...feeler.at(-1), 4, ink);
  }
  Q.body.forEach((P, i) => skin(g, h, P, palette[i]));
  for (let i = 0; i < 7; i++) {
    const y = 50 + i * 21,
      dx = 31 - 14 * (i / 6) ** 2;
    const edge = h.spline(
      [
        [-dx, y],
        [0, y + 10],
        [dx, y],
      ].map(A),
      false,
      7,
    );
    h.pen(g, edge, { col: ink, w: i === 0 ? 4 : 6, land: 0.3, wob: 0.51 });
    h.pen(
      g,
      edge.slice(3, 7).map(([x, v]) => [x, v - 5]),
      { col: pale, w: 2.85 },
    );
  }
  const eyes = [];
  for (const sd of [-1, 1]) {
    const x = sd * 31,
      y = -132;
    skin(g, h, Q.ring(x, y, 19, 29), headColor);
    eyes.push([x, y]);
    h.dot(g, ...A([x - 5, y - 12]), 3.6, pale);
  }
  return eyes;
}
function feathery(g, h, Q, count, colors) {
  const R = h.rng(462),
    fans = colors.map(() => []);
  for (let i = 0; i < count; i++) {
    const a = TAU * R(),
      k = Math.sqrt(R()),
      z = R() * 9 + 6;
    const x = Math.cos(a),
      y = Math.sin(a),
      u = x * k * 42,
      v = y * k * 75 - 39;
    const q = Q.place([u, v]),
      p = Q.place([u + x * z * 0.72, v + y * z + 3.5]);
    fans[i % colors.length].push([q, p]);
  }
  for (const [i, c] of colors.entries()) h.lines(g, fans[i], { w: 1.46, a: 0.85, col: c, jit: 0.28 });
}
function dewButterfly(g, h, phase, opts) {
  const Q = plan(phase, opts),
    { place } = Q;
  h.mark(29);
  /*! Compute the thin-film contour tracts once in wing coordinates. */
  const bands = h.memo('new-butterfly-film', () => {
    const field = (x, y) =>
      0.15 +
      218e-5 * x +
      0.054 * Math.sin(0.022 * y + 0.015 * x) +
      0.23 * (h.fbm(x * 0.013, y * 9e-3, 7, 3) - 0.5) -
      45e-5 * Math.abs(y + 30);
    const levels = Array.from({ length: 59 }, (_, i) => 0.03 + 0.019 * i);
    return h.isolines(field, 20, -383, 430, 282, 8, levels).map((paths, i) => {
      const col = h
        .filmColor(0.13 + levels[i] * 0.9)
        .map((d) => Math.max(23, Math.min(250, 150 + (d - 163) * 2.14)));
      return { paths, col };
    });
  });
  for (const side of [-1, 1])
    for (const { rim, cells, front } of wings) {
      const M = Q.wing(side, front),
        edge = rim.map(M);
      h.spot(g, edge, [218, 237, 246], { a: 0.41, mis: 0.68, tooth: 0.25 });
      g.save();
      g.beginPath();
      h.pathOf(g, edge);
      g.clip();
      for (const { paths, col } of bands) {
        h.lines(
          g,
          paths.map((s) => s.map(M)),
          { w: 3.1, a: 0.61, col, jit: 0.33 },
        );
      }
      h.hatch(g, edge, {
        ang: side * 0.62,
        sp: 6.9,
        w: 1.12,
        col: [74, 42, 37],
        a: 0.42,
        jit: 0.39,
        tone: (x, y) =>
          Math.max(0, 1 - Math.hypot(x - place([0, -50])[0], y - place([0, -50])[1]) / 224),
      });
      g.restore();
      for (const p of cells)
        h.pen(g, h.close(p.map(M)), { w: 2.94, col: [71, 48, 55], a: 0.74, wob: 0.38, taper: 0.19 });
      h.pen(g, h.close(edge), { w: 3.65, col: ink, land: 0, taper: 0.09 });
      if (front) h.pen(g, edge.slice(0, 24), { w: 7.17, col: [112, 72, 42], wob: 0.47 });
      const z = h.resample(edge, 5.63).map(([x, y]) => [
        [x, y],
        [x + side * 3.8, y - 3.65],
      ]);
      h.lines(g, z, { col: ink, w: 1.16, a: 0.68, jit: 0.52 });
    }
  const eyes = build(
    g,
    h,
    Q,
    [
      [194, 118, 70],
      [172, 124, 68],
      [110, 67, 45],
    ],
    [178, 43, 32],
  );
  feathery(g, h, Q, 174, [ink, [224, 157, 79]]);
  for (const [u, v] of eyes) {
    for (const c of h.hexCells(15, 23, 3.77)) {
      const [x, y] = place([u + c.x, v + c.y]);
      g.beginPath();
      h.hexPath(g, x, y, 1.7);
      g.fillStyle = h.rgb(c.y < 0 ? [245, 112, 42] : [67, 27, 25], 0.89);
      g.fill();
    }
    h.dot(g, ...place([u - 6, v - 15]), 3.4, pale);
  }
}

// dew.mjs
var spec = {
  title: 'Dew',
  summary: 'An insect drawn in ink, down to the facets of its eyes and the color in its wings.',
  width: 1080,
  height: 1080,
  frames: 84,
  fps: 24,
  step: 1,
  poster: 39,
  modes: [
    mode('scene', 'The second sip', 39, false),
    mode('blueprint', 'Dissect the wing', 67, false),
    mode('subject', 'Adult fly', 31),
    mode('lens', 'Window in a drop', 13),
    mode('egg', 'Egg', 72),
    mode('larva', 'Larva', 29),
    mode('pupa', 'Puparium', 59),
    newArt,
  ],
};
var pulse = (f, t, k) => (f < t ? 0 : Math.exp((t - f) / k));
var first = 32;
var second = 51;
/*! Work in the optical model's own coordinates. Move and resize the entire
    drop so its caustic, ripple center, glass and reflected insect agree. */
function lens(g, h, { x, y, r, time = 0, fly, sips = [first, second] }) {
  const d = h.dawn;
  const t = sips.filter((k) => time >= k).at(-1) ?? 1e6,
    dt = time - t;
  let silhouette;
  if (fly) {
    const dx = (fly.x - x) / r,
      dy = (fly.y - y) / r,
      m = Math.hypot(dx, dy, 0.66);
    silhouette = { q: [(0.43 * dx) / m, (0.43 * dy) / m], rot: fly.rot, k: Math.min(0.41, 0.81 / m) };
  }
  g.save();
  g.translate(x, y);
  g.scale(r / d.DR, r / d.DR);
  g.translate(-d.DROP[0], -d.DROP[1]);
  d.drawDrop(
    g,
    { f: time },
    {
      R: d.DR,
      D: d.DROP,
      stage: 4,
      fly: silhouette,
      wp: [1, 1, 1],
      peach: 1,
      sun: 1,
      tr: dt * 1.25,
      rip: 1.55 * pulse(time, t, 5.4),
      ring: (dt + 1) / 17,
      glint: 66 * pulse(time, t + 2, 4),
      plip: 44 * pulse(time, t, 1.7),
    },
  );
  g.restore();
}
function drinkingPose(h, f) {
  const d = h.dawn,
    drink2 = d.DRINK;
  const at = [536, 649],
    r = 258 * (1 - 0.04 * ease(f, first, first + 9) - 0.034 * ease(f, second, second + 12));
  const water = {
    r,
    x: at[0] + ((d.DROP[0] - drink2.e[0]) * r) / d.DR,
    y: at[1] + ((d.DROP[1] - drink2.e[1]) * r) / d.DR,
  };
  const s = 400,
    a = d.FROT;
  const u = ease(f, 0, 20),
    settle = ease(f, 19, 32);
  const back = keys(
    f,
    [0, 116],
    [17, 98],
    [29, 29],
    [32, 0],
    [38, 14],
    [41, 21],
    [51, 0],
    [57, 7],
    [78, 42],
  );
  const distance = 0.539 * s + back;
  const x = at[0] - Math.sin(a) * distance + 360 * (1 - u) - 130 * Math.sin(u * Math.PI);
  const y = at[1] + Math.cos(a) * distance - 890 * (1 - u);
  const rot = keys(
    f,
    [0, 4.15],
    [13, 3.47],
    [18, 1.4],
    [26, a],
    [51, a],
    [62, 0.96],
    [68, 0.56],
    [78, 0.77],
  );
  const wings2 = (1 - settle) * 0.84;
  const pose = {
    x,
    y,
    s,
    rot,
    detail: 0.97,
    lw: 1.35,
    film: 1,
    legs: f > 18 && f < 29 ? 'walk' : 'stand',
    tuck: 1 - ease(f, 12, 19),
    legPhase: -distance / (s * 0.13),
    shadow: f >= 19,
    wingL: wings2 + 0.15 * pulse(f, 39, 5) + 0.24 * pulse(f, 60, 4),
    wingR: wings2 + 0.21 * pulse(f, 40, 7) + 0.37 * pulse(f, 65, 5),
  };
  if (f < 19) {
    pose.beat = (f - 19) * 0.204 + 0.25;
    pose.stroke = 0.93 * (1 - ease(f, 15, 19));
  }
  return { at, water, pose };
}
function drink(g, h, f) {
  const { at, water, pose } = drinkingPose(h, f);
  h.dawn.dawnPlate(g);
  for (const [x, y, r] of [
    [909, 346, 29],
    [1012, 313, 47],
    [721, 792, 33],
    [686, 818, 12],
  ])
    h.dewDrop(g, x, y, r);
  h.mark(1841);
  lens(g, h, { ...water, time: f, fly: pose });
  h.compass(g, water.x, water.y, water.r + 9, {
    center: false,
    ry: water.r * 0.9 + 9,
    a0: -2.65,
    a1: -0.37,
    w: 2.4,
    a: 0.72,
  });
  h.cross(g, ...at, 11, { a: 0.54 });
  h.mark(76);
  h.dawn.underlay(g, pose);
  h.drawFly(g, pose);
  h.finishGrain(g, f, false, 0.82);
}
function draw(g, h, f, m = 'scene') {
  const u = f / spec.frames;
  const night = m === 'blueprint';
  canvasHand(g, h, f, night);
  const p = { x: 524, y: 570, s: 603, rot: -0.5, shadow: false, lw: 1.1, detail: 1, film: 1 };
  if (m === 'butterfly') dewButterfly(g, h, 2 * u);
  else if (m === 'lens') lens(g, h, { x: 508, y: 442, r: 356, time: f, sips: [9, 27, 54] });
  else if (m === 'egg')
    h.drawEgg(g, { x: 556, y: 585, rot: -0.49, s: 636, prog: mix(0.47, 1, ease(f, 0, 37)) });
  else if (m === 'pupa')
    h.drawPupa(g, {
      ...p,
      s: 731,
      rot: 0.31,
      tan: 0.32 + 0.62 * ease(f, 0, 35),
      open: ease(f, 49, 66),
    });
  else if (m === 'larva') {
    const path = Array.from({ length: 49 }, (_, i) => {
      const t = i / 48;
      return [936 - t * 767, 381 + t * 282 + 86 * Math.sin(TAU * (t - u))];
    });
    h.drawLarva(g, { path, w: 72, phase: u * 4 });
  } else if (night) {
    h.ground(g, h.NIGHT);
    h.drawFly(g, {
      ...p,
      rot: 0.19,
      dark: true,
      guides: 0.69,
      prog: 0.085 + 0.915 * ease(f, -5, 59),
      wingL: 0.11,
      wingR: 0.7 * ease(f, 35, 69),
    });
    h.finishGrain(g, f, true, 0.78);
  } else if (m === 'subject') {
    const o = {
      ...p,
      wingL: 0.07 + 0.55 * (0.5 - 0.5 * Math.cos(TAU * u)),
      wingR: 0.01 + 0.45 * (0.5 - 0.5 * Math.cos(TAU * u + 0.32)),
    };
    h.dawn.underlay(g, o);
    h.drawFly(g, o);
  } else drink(g, h, f);
}
export { dewButterfly, draw, drinkingPose, lens, spec };
