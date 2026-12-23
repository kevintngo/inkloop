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
var spots = [
  [383, -322, 15],
  [349, -275, 9],
  [380, -255, 11],
  [367, -215, 14],
  [355, -187, 7],
  [330, -159, 6],
  [360, -94, 7],
  [354, -59, 5],
  [324, 0, 6],
  [300, 5, 5],
  [309, 141, 8],
  [283, 162, 7],
  [262, 189, 8],
  [232, 202, 5],
  [204, 223, 7],
  [170, 233, 5],
  [145, 244, 6],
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
function honeyButterfly(g, h, phase, opts) {
  const Q = plan(phase, opts);
  h.mark(51);
  for (const side of [-1, 1]) {
    for (const { rim, cells: cells2, front } of wings) {
      const M = Q.wing(side, front);
      skin(g, h, rim.map(M), [46, 35, 41], 0.08);
      cells2.forEach((cell, i) => {
        const P = cell.map(M);
        const col = (
          front
            ? [
                [226, 112, 31],
                [253, 169, 45],
              ]
            : [
                [252, 185, 54],
                [246, 134, 32],
              ]
        )[i % 2];
        skin(g, h, P, col, 0.18, 1.48);
        const parts = inset(P, 0.83),
          tail = parts.slice(0, Math.floor(P.length * 0.39));
        h.pen(g, tail, { col: [253, 231, 144], w: 4.7, taper: 0.18, wob: 0.77 });
        h.hatch(g, P, {
          sp: 7.2,
          ang: side * (front ? -0.7 : 0.63),
          col: [96, 47, 30],
          a: 0.63,
          w: 1.24,
          st: 4,
          jit: 0.71,
          tone: (x, y) => 0.82 - Math.hypot(561 - x, 542 - y) / 463,
        });
      });
    }
    for (const [x, y, r] of spots) {
      const M = Q.wing(side, y < 20);
      h.spot(g, h.ellipse(x, y, r * 0.85, r, y * 0.015, 15).map(M), pale, {
        mis: 0,
        tooth: 0.12,
        op: 'source-over',
      });
    }
  }
  build(g, h, Q, [[174, 106, 56], [168, 114, 71], ink], ink);
  feathery(g, h, Q, 959, [[75, 42, 27], [232, 201, 138], [161, 98, 51], ink]);
  const R = h.rng(635);
  for (let i = 0; i < 148; i++) {
    const a = TAU * R(),
      s = Math.sqrt(R());
    const [x, y] = Q.place([35 * s * Math.cos(a), 86 * s * Math.sin(a) - 7]);
    h.dot(g, x, y, 1.6 + 1.83 * R(), i % 3 ? [254, 194, 52] : [250, 238, 169]);
  }
}

// honey-bearer.mjs
var spec = {
  title: 'Honey Bearer',
  summary: 'Brushes of fur, engraved wax and the chain from a worker’s visit to a ripe apple.',
  width: 1080,
  height: 1080,
  frames: 96,
  fps: 24,
  step: 1,
  poster: 32,
  modes: [
    mode('scene', 'Apple set', 32, false),
    mode('dance', 'Waggle on the comb', 19, false),
    mode('subject', 'Worker bee', 31),
    mode('flower', 'A flower in ultraviolet', 40),
    mode('blossom', 'Apple blossom', 53),
    mode('apple', 'Apple', 89),
    mode('cell', 'Stores and brood', 37),
    mode('grub', 'Grub', 37),
    mode('egg', 'Egg', 68),
    newArt,
  ],
};
function visit(h, f) {
  const O = h.orchard,
    v = O.VISIT[3];
  const b =
    f <= 36
      ? 41 + (f - 18) / 16
      : f <= 62
        ? mix(42.125, 52.9, ease(f, 36, 62))
        : 52.9 + (f - 62) * 0.102;
  const z = keys(f, [0, 2.1], [24, 2.83], [42, 2.83], [72, 2.29], [94, 3.12]);
  O.set(v.x - (140 - 90 * ease(f, 37, 89)) / z, v.y + 89 / z, z);
  const n = O.nodOf(3, b);
  const [x, y] = O.SP([v.x + n[0], v.y + n[1]]);
  const land = ease(f, 0, 18),
    leave = ease(f, 42, 63);
  const reach = ease(f, 19, 25) * (1 - ease(f, 31, 39));
  const rot = keys(
    f,
    [0, 0.31],
    [11, 1.36],
    [18, 0.73],
    [25, 0.89],
    [35, 0.73],
    [48, -0.16],
    [65, 0.59],
  );
  const s = (v.r * 1.19 + 32 * leave) * z;
  const distance = s * (0.52 + 0.084 * reach);
  const flight = f < 18 || f >= 43;
  return {
    b,
    pose: {
      x: x - Math.sin(rot) * distance - (1 - land) * 385 - 221 * Math.sin(Math.PI * leave),
      y: y + Math.cos(rot) * distance + (1 - land) * 598 - 1190 * leave,
      rot,
      s,
      legs: flight ? 'stand' : 'groom',
      tuck: 1 - ease(f, 14, 18) + ease(f, 41, 47),
      legPhase: f / 12,
      beat: flight ? 0.173 * f : void 0,
      stroke: 0.89,
      wings: keys(f, [18, 0.68], [21, 0.09], [35, 0.05], [42, 0.79]),
      tongue: 0.521 * reach,
      antL: 0.33 * Math.sin(0.36 * f),
      antR: 0.21 * Math.cos(0.31 * f),
      dust: 0.66 * ease(f, 21, 34),
      pollen: 0.085 + 0.85 * ease(f, 18, 31),
      pollenScale: 1.52,
      waggle: 0.13 * Math.sin(f * 0.57) * reach,
      detail: 1,
      opaque: true,
      lw: 1.14,
    },
  };
}
function branch(g, h, f) {
  const { b, pose } = visit(h, f);
  const O = h.orchard;
  h.mark(603);
  O.drawSky(g);
  O.world(g, b);
  O.dews(g);
  for (const p of O.FALL) if (p.k === 2 || p.k === 3) O.fallingPetal(g, p, b);
  if (f < 64) {
    h.mark(7089);
    h.drawBee(g, pose);
  }
}
function dancer(g, h, f) {
  const k = f % 48,
    t = f >= 48 ? -1 : 1;
  const up = k < 22,
    p = up ? k / 22 : (k - 22) / 26;
  const wob = up ? Math.sin((k * TAU) / 4.7) * Math.sin(Math.PI * p) : 0;
  let x, y, rot;
  if (up) {
    x = 540 + wob * 24;
    y = 693 - 308 * p;
    rot = wob * 0.135;
  } else {
    const a = TAU * p;
    x = 540 + t * 153 * (1 - Math.cos(a));
    y = 385 + p * 308 - 154 * Math.sin(a);
    rot = Math.atan2(t * 153 * TAU * Math.sin(a), 154 * TAU * Math.cos(a) - 308);
  }
  const plate = (f >> 1) % 3;
  h.drawLayer(
    g,
    h.layer(
      'cells' + plate,
      (c) => {
        h.ground(c, [227, 167, 88]);
        h.drawComb(c, {
          D: 161,
          ox: 541,
          oy: 684,
          kind: (cell) => (cell.x > 792 ? 'honey' : cell.y < 237 ? 'pollen' : 'empty'),
          seed: 613,
        });
      },
      { boil: plate },
    ),
  );
  h.mark(925);
  h.drawBee(g, {
    x,
    y,
    rot,
    s: 296,
    pollen: 1,
    pollenScale: 1.6,
    legs: 'walk',
    legPhase: f * 0.264,
    waggle: 0.436 * wob,
    wings: 0.1 + 0.24 * Math.abs(wob),
    opaque: true,
    shadow: true,
    detail: 1,
    lw: 1.5,
  });
}
function cells(g, h, u) {
  const d = 262;
  const content = ['honey', 'nectar', 'brood', 'pollen', 'egg', 'empty', 'larva'];
  content.forEach((kind, j) => {
    const a = (j * TAU) / 6;
    const x = 540 + (j === 6 ? 0 : d * Math.cos(a)),
      y = 540 + (j === 6 ? 0 : d * Math.sin(a));
    const c = { x, y, R: d / Math.sqrt(3), D: d, i: j, j: 0, rot: 0 };
    g.beginPath();
    h.hexPath(g, x, y, c.R + 0.62);
    g.fillStyle = '#f6d179';
    g.fill();
    h.drawCell(g, c, {
      kind,
      grow: 0.46 + 0.37 * u,
      fill: kind === 'nectar' ? 0.08 + 0.84 * u : 1,
      detail: 1,
      lw: 1.25,
    });
  });
}
function draw(g, h, f, m = 'scene') {
  const u = f / spec.frames;
  canvasHand(g, h, f);
  if (m === 'scene' || m === 'dance') {
    (m === 'scene' ? branch : dancer)(g, h, f);
    h.finishGrain(g, f, false, 0.79);
  } else if (m === 'subject') {
    const o = {
      x: 540,
      y: 554,
      s: 589,
      rot: 0.46,
      shadow: false,
      wings: 0.25 - 0.214 * Math.cos(TAU * u),
      antL: 0.41 * Math.sin(TAU * u),
      antR: 0.25 * Math.sin(TAU * u * 2),
      legs: 'stand',
      pollen: 0.88,
      pollenScale: 1.53,
      dust: 0.73,
      headTurn: 0.119 * Math.sin(TAU * u),
      waggle: 0.083 * Math.sin(TAU * u * 3),
    };
    h.drawBee(g, o);
  } else if (m === 'flower')
    h.drawFlower(g, {
      x: 540,
      y: 540,
      r: 403,
      kind: 'susan',
      uv: ease(f, 15, 34) * (1 - ease(f, 61, 81)),
      rot: -0.69,
      lw: 0.68,
    });
  else if (m === 'blossom')
    h.drawAppleBlossom(g, {
      x: 540,
      y: 540,
      r: 406,
      rot: -0.42,
      open: mix(0.44, 1, ease(f, 0, 38)),
      pollinated: ease(f, 55, 74),
      detail: 1,
      lw: 0.62,
    });
  else if (m === 'apple') {
    const tree = h.orchard;
    tree.set();
    h.pen(
      g,
      [
        [397, 224],
        [449, 218],
        [538, 201],
      ],
      { w: 8, col: [95, 82, 36], land: 0, taper: 0.25 },
    );
    tree.leaf(g, { x: 449, y: 219, L: 379, a: -0.21, curl: 0.084, fold: 0.82, tone: 0.24, v: 2 });
    tree.apple(g, {
      x: 544,
      y: 603,
      r: 336,
      stalk: [-0.324, -0.946],
      seed: 152,
      hang: 1,
      ripe: u,
      blush: ease(f, 0, 72),
      glint: f >= 71 ? 1 : 0,
    });
  } else if (m === 'cell') cells(g, h, u);
  else if (m === 'egg')
    h.drawBeeEgg(g, { x: 540, y: 540, s: 780, rot: -0.42, prog: mix(0.72, 1, ease(f, 0, 48)) });
  else if (m === 'grub')
    h.drawGrub(g, { x: 540, y: 543, r: 350, rot: -0.41, curl: 0.79 + 0.05 * Math.cos(TAU * u) });
  else if (m === 'butterfly') honeyButterfly(g, h, 3 * u);
}
export { draw, honeyButterfly, spec, visit };
