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
function inset(P, t) {
  const x = P.reduce((a, p) => a + p[0], 0) / P.length,
    y = P.reduce((a, p) => a + p[1], 0) / P.length;
  return P.map(([u, v]) => [x + (u - x) * t, y + (v - y) * t]);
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
function melonButterfly(g, h, phase, opts) {
  const Q = plan(phase, opts);
  for (const side of [-1, 1])
    for (const { rim, front } of wings) {
      const T = Q.wing(side, front),
        inner = inset(rim, 0.735);
      for (const [scale, color, w] of [
        [1, [38, 78, 45], 4],
        [0.935, [156, 199, 104], 0],
        [0.84, [251, 237, 198], 0],
        [0.735, [234, 97, 117], 0],
      ]) {
        skin(g, h, inset(rim, scale).map(T), color, 0.13, w);
      }
      g.save();
      g.beginPath();
      h.pathOf(g, inner.map(T));
      g.clip();
      const R = h.rng(165);
      for (const { p: p2, x, y, t } of h.pulpCells()) {
        const u = 194 + 407 * x,
          v = (front ? -353 : -66) + 407 * y;
        if (!h.inPoly(rim, u, v)) continue;
        const P = p2.map(([x2, y2]) => T([u + 407 * x2, v + 407 * y2]));
        h.spot(g, P, h.mixc([175, 25, 44], [224, 45, 66], t), {
          op: 'source-over',
          mis: 0.35,
          tooth: 0.13,
        });
        h.pen(g, P.slice(1, Math.floor(0.52 * P.length)), { w: 1.7, col: [118, 27, 36], wob: 0.2 });
        if (t > 0.42) h.dot(g, ...T([u - R() * 5, v - R() * 5]), 1.7, pale, 0.82);
      }
      for (const [x, y, r] of front
        ? [
            [187, -93, 19],
            [316, -240, 18],
            [304, -89, 19],
          ]
        : [
            [183, 178, 18],
            [256, 88, 19],
            [138, 71, 11],
          ]) {
        const [a, b] = T([x, y]),
          angle = Math.atan2(b - Q.place([0, -25])[1], a - Q.place([0, -25])[0]);
        h.seed(g, a, b, r, angle + Math.PI / 2);
      }
      g.restore();
      const p = inset(rim, 0.942),
        q = inset(rim, 0.97);
      h.lines(
        g,
        p.map((v, i) => [T(v), T(q[(i + 1) % p.length])]),
        { w: 1.9, jit: 0.73, col: [185, 216, 135] },
      );
    }
  build(
    g,
    h,
    Q,
    [
      [76, 44, 35],
      [89, 50, 39],
      [77, 42, 36],
    ],
    [33, 22, 32],
  );
  for (const [x, y, k] of [
    [-16, -93, 0.88],
    [-13, 39, 0.74],
  ]) {
    const P = h.spline(
      [
        [x, y],
        [x - 10 * k, y + 34 * k],
        [x - 8 * k, y + 68 * k],
      ].map(Q.place),
      false,
      5,
    );
    h.pen(g, P, { w: 3.64, col: pale, wob: 0.47 });
  }
}

// watermelon.mjs
var spec = {
  title: 'Watermelon',
  summary: 'Ants in profile, sunlit paper and a cut watermelon drawn cell by cell.',
  width: 1080,
  height: 1080,
  frames: 90,
  fps: 24,
  step: 1,
  poster: 43,
  modes: [
    mode('scene', 'Carrying crumbs', 43, false),
    mode('garden', 'A season on the vine', 74, false),
    mode('subject', 'Ant carrying a bite', 28),
    mode('ant', 'Walking ant', 15),
    { ...mode('slice', 'Cut watermelon'), still: true },
    mode('melon', 'Whole watermelon', 56),
    mode('seed', 'Seed', 40),
    mode('vine', 'Growing vine', 83),
    newArt,
  ],
};
var march = (f) => keys(f, [0, 0], [39, 0.545], [46, 0.545], [89, 1]);
/*! A step spans s times stride in ground coordinates. Drive phase by
    distance traveled so a planted foot stays on the surface during a pan. */
function walker({
  start = 0,
  dx = 0,
  y,
  s,
  dir = 1,
  carry: carry2 = 0,
  rest = 0,
  stride = 0.37,
  shadow = true,
}) {
  const walk = dx / (s * stride),
    a = TAU * walk;
  return {
    x: start + dir * dx,
    y,
    s,
    dir,
    walk,
    stride,
    shadow,
    jaws: carry2 ? 0.66 : 0.21,
    pitch: -0.074 - 0.064 * carry2 - 0.093 * rest,
    nod: -0.157 * carry2 - 0.386 * rest + 0.025 * Math.sin(a),
    rise: 0.014 * Math.sin(a * 2) + 0.021 * rest,
    feel: 0.03 - 0.175 * Math.sin(a + 0.916) - 0.178 * carry2,
    bend: 0.473 + 0.14 * Math.cos(a) + 0.36 * rest,
    back: 0.032 * Math.sin(a - 0.7),
  };
}
function porter(g, h, pose, r) {
  const T = h.drawAnt(g, pose);
  h.wedge(g, ...T.grip(r), r, T.dir * T.headAng);
  return T;
}
function carry(g, h, f) {
  const top = 495,
    d = 400 * march(f);
  const adult = walker({
    start: 412,
    dx: d,
    y: top,
    s: 243,
    carry: 1,
    rest: ease(f, 32, 43) * (1 - ease(f, 46, 58)) * 0.74,
  });
  const scout = walker({
    start: 162,
    dx: 380 * march(f - 5),
    y: top,
    s: 130,
    carry: 1,
    rest: ease(f, 42, 49) * (1 - ease(f, 50, 57)),
  });
  const s = keys(f, [0, 1.12], [33, 1.797], [47, 1.87], [89, 1.02]);
  h.antGround(g);
  h.sun(g, 685 - f * 0.82, 159, 91);
  g.save();
  const follow = (adult.x + scout.x) / 2 + 9;
  const close = (s - 1.02) / 0.85;
  g.translate(540, top + 176 * close);
  g.scale(s, s);
  g.translate(-540 - (follow - 540) * close, -top);
  const b = (f >> 1) % 3;
  const slab = h.layer(
    'slice' + b,
    (c) => h.slice(c, 530, top + 476 * 0.085 * 0.43, 476, { depth: 0.085 }),
    { boil: b },
  );
  h.drawLayer(g, slab);
  for (let i = 0; i < 9; i++) {
    const x = 260 + i * 62 + 25 * Math.sin(i);
    h.dot(g, x, top + 6 * Math.sin(2.48 * i), 3.5, [177, 24, 40]);
  }
  h.mark(264);
  porter(g, h, scout, 20);
  h.mark(873);
  porter(g, h, adult, 41);
  g.restore();
}
function garden(g, h, f) {
  h.antGround(g);
  h.sun(g, 156, 157, 78);
  const y = 878;
  h.spot(
    g,
    [
      [0, y],
      [1080, y],
      [1080, 1080],
      [0, 1080],
    ],
    [174, 207, 125],
    { op: 'source-over', tooth: 0.29 },
  );
  h.pen(
    g,
    [
      [-14, y],
      [375, y + 4],
      [871, y],
      [1090, y],
    ],
    { w: 3, col: h.INK, wob: 0.66, taper: 0, land: 0 },
  );
  const R = h.rng(164),
    blades = [];
  for (let i = 0; i < 167; i++) {
    const x = R() * 1080,
      v = y + R() * 19 + 5;
    blades.push([
      [x, v],
      [x - 11 + 21 * R(), v - R() ** 2 * 73],
    ]);
  }
  h.lines(g, blades, { col: [63, 106, 43], a: 0.82, w: 2, jit: 0.73 });
  const p = ease(f, 0, 57);
  h.mark(233);
  const end = h.vine(g, 532, y - 361, 361, p);
  if (p < 0.972) h.dot(g, end.x, end.y, 7, [112, 173, 56]);
  const swell = ease(f, 48, 90);
  if (swell > 0.03) {
    const t = swell,
      rot = 0.91 * Math.sin(4.95 * t) * (1 - 0.46 * t) + 0.13;
    const r = 106 * t,
      x = 628 + 29 * t,
      z = 270 + 97 * t;
    const [sx, sy] = h.melon(g, x - r * 1.13 * Math.sin(rot), z + r * 1.13 * Math.cos(rot), r, {
      sy: 1.13,
      rot,
    });
    h.pen(
      g,
      h.spline(
        [
          [618, 241],
          [636, 263],
          [sx, sy],
        ],
        false,
        9,
      ),
      { col: [35, 93, 49], w: 3 + r * 0.044, taper: 0.14 },
    );
  }
  h.mark(281);
  const ant = walker({ start: 192, dx: 392 * ease(f, 6, 54), s: 259, y: y + 3, rest: ease(f, 50, 65) });
  ant.nod -= 0.46 * ease(f, 57, 71);
  h.drawAnt(g, ant);
}
function draw(g, h, f, m = 'scene') {
  const u = f / spec.frames;
  canvasHand(g, h, m === 'slice' ? 0 : f);
  if (m === 'scene' || m === 'garden') {
    if (m === 'scene') carry(g, h, f);
    else garden(g, h, f);
    h.finishGrain(g, f, false, 0.82);
  } else if (m === 'subject')
    porter(
      g,
      h,
      walker({
        start: 534,
        y: 796,
        s: 628,
        carry: 1,
        shadow: false,
        rest: 0.47 - 0.47 * Math.cos(TAU * u),
      }),
      94,
    );
  else if (m === 'ant') {
    const s = 578;
    const pose = walker({ dx: s * 0.37 * 4 * u, s, y: 775, shadow: false });
    pose.x = 547;
    h.drawAnt(g, pose);
  } else if (m === 'slice') h.slice(g, 524, 326, 449);
  else if (m === 'melon') h.melon(g, 537, 540, 347, { rot: 1.54 - 0.38 * Math.cos(TAU * u) });
  else if (m === 'vine') h.vine(g, 536, 524, 342, 0.13 + 0.87 * ease(f, 0, 79));
  else if (m === 'seed') h.seed(g, 540, 540, 286, -0.63 + 0.271 * Math.sin(u * TAU));
  else if (m === 'butterfly') melonButterfly(g, h, 3 * u);
}
export { draw, melonButterfly, porter, spec, walker };
