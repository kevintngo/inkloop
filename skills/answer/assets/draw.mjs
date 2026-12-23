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

// wings/print.mjs
/*! Keep knocked-out flecks empty on all three masters. The bloom
    at the roots comes only from the overprint of the pink and yellow. */
function printButterfly(h, S, f, phase, opts) {
  const R = h.Rng(928),
    T = plan(phase, opts);
  const edge = (ink, P, w) => S[ink].line(R, [...P, P[0]], { w, tin: 0, tout: 0, rough: 0.68 });
  for (const side of [-1, 1]) {
    for (const { rim, cells, front } of wings) {
      const M = T.wing(side, front),
        border = rim.map(M);
      const start = M([25, front ? -32 : 25]),
        tip = M(front ? [417, -316] : [316, 190]);
      const dye = (a, b) => h.toneLin(...start, ...tip, a, b);
      S.blue.fill(R, border);
      S.pink.tint(R, border, dye(0.95, 0.32), { cell: 7 });
      for (const [i, cell] of cells.entries()) {
        const P = inset(cell, 0.98).map(M);
        S.blue.fill(R, P, { erase: true });
        S.pink.fill(R, P, { erase: true });
        if (front) {
          S.yellow.tint(R, P, dye(1, 0), { cell: 8 });
          S.pink.tint(R, P, dye(0.22, 1.5), { cell: 7 });
          S.blue.tint(R, P, dye(-0.82, 0.56), { cell: 7 });
        } else {
          S.yellow.tint(R, P, dye(1.17, 0.57), { cell: 8 });
          S.pink.tint(R, P, dye(-0.03, 1), { cell: 6 });
        }
        if (i % 2) edge('pink', P, 3);
        const C = inset(P, 0.78);
        for (const ink of h.DRUMS) S[ink].line(R, C.slice(2, 12), { w: 4.4, tin: 0.38, erase: true });
      }
      edge('blue', border, 5.6);
    }
    for (const [x, y, r] of spots) {
      const p = T.wing(side, y < 20)([x, y]);
      S.same(h.DRUMS, (ink, rng) => ink.dot(rng, ...p, r, { erase: true }), R);
      if (x % 3 === 0) S.yellow.dot(R, ...p, r - 1);
    }
  }
  for (const P of T.feelers) S.blue.line(R, P, { w: 7.31, tin: 0.43, tout: 0 });
  for (const P of T.body) {
    S.blue.fill(R, P);
    S.pink.tint(R, P, 0.73, { cell: 6 });
    edge('blue', P, 4);
    for (const k of h.DRUMS)
      S[k].line(R, inset(P, 0.77).slice(1, 13), { w: 3.6, erase: true, tin: 0.15, tout: 0.2 });
  }
  for (let j = 0; j < 5; j++) {
    const y = 49 + j * 26,
      dx = 29 - j * 2.34;
    for (const k of h.DRUMS)
      S[k].line(
        R,
        [
          [-dx, y],
          [0, y + 7],
          [dx, y],
        ].map(T.place),
        { w: 5.67, tin: 0.23, tout: 0.26, erase: true },
      );
  }
}

// answer.mjs
var prints =
  'pond whale storm falls wave snow jelly shell frogs ice bat owl cricket starlings hummingbird cat bee wolf bell chimes cello piano record telephone radio kettle city train lighthouse bicycle fireworks balloons rocket ferris dish saturn volcano valley sunflowers dunes aurora campfire'.split(
    ' ',
  );
var spec = {
  title: 'Answer',
  summary: 'Three inks overprint on warm paper. A traveling ring reveals a world.',
  width: 1080,
  height: 1080,
  fps: 24,
  frames: 96,
  poster: 21,
  step: 1,
  modes: [
    mode('scene', 'Against the current', 21, false),
    mode('echo', 'Wolf song', 19, false),
    mode('subject', 'Jellyfish', 13),
    mode('fish', 'Flying fish', 19),
    newArt,
    ...prints.map((id) => ({
      id: 'print-' + id,
      label: id[0].toUpperCase() + id.slice(1),
      still: true,
      poster: 0,
      group: 'Print library',
    })),
  ],
};
/*! The separation canvases are device pixel sized. Remove the output
    scale only for the stamp. Never render the background into a cutout. */
function press(g, h, f) {
  g.save();
  g.scale(1 / h.LIVE.bs, 1 / h.LIVE.bs);
  h.LIVE.print(g, f, { boil: 0.75 });
  g.restore();
}
function picture(h, id, bs) {
  const key = id + '@' + bs;
  h.pictures ??= /* @__PURE__ */ new Map();
  if (!h.pictures.has(key)) {
    if (h.pictures.size > 1) h.pictures.delete(h.pictures.keys().next().value);
    h.pictures.set(key, h.printNow(id, { bs }));
    h.PLATES.get(id).rec = null;
  }
  return h.pictures.get(key);
}
var swing = (u) => -0.48 + 0.27 * Math.sin(u * TAU);
function swim(h, L, phase, x, y, r, rot = swing(phase)) {
  const push = keys((phase * 3) % 1, [0, 0], [0.24, 1], [0.43, 0.8], [0.96, 0]);
  const strand = ([u, v], i, count, length, arm) => {
    const p = [[u, v]],
      s = (r * length) / 27,
      edge = (i + 0.5) / count - 0.5;
    for (let j = 1; j <= 27; j++) {
      const t = (j / 27) * (arm ? 0.69 : 1);
      const a =
        -rot +
        swing(phase) -
        swing(phase - t * 0.23) +
        0.85 * edge +
        0.26 * Math.sin(t * 13 + i * 4 - TAU * phase * 4) +
        0.38 * Math.sin(t * 6.6 + i * 0.78 - TAU * phase * 2);
      u += s * Math.sin(a);
      v += s * Math.cos(a);
      p.push([u, v]);
    }
    return p;
  };
  h.bell(
    L,
    h.Rng(819),
    x,
    y,
    r * (1.22 - 0.33 * push),
    rot,
    0.696 + 0.46 * push,
    20,
    1.38,
    0,
    false,
    strand,
  );
}
function fish(h, L, u, x, y, s) {
  const R = h.Rng(42),
    turn = Math.sin(TAU * u),
    w = 2.5 + s * 0.021;
  const X = ([a, b]) => [
    x + s * a,
    y + s * (b - 0.34 * a + Math.min(0, a) ** 2 * Math.sin(TAU * u + a * 4.2) * 0.23),
  ];
  const back = [
    [-0.6, 0.01],
    [-0.31, -0.034],
    [-0.03, -0.13],
    [0.21, -0.141],
    [0.44, -0.073],
    [0.5, -0.031],
  ];
  const hull = h.smooth([...back, [0.38, 0.047], [0.06, 0.081], [-0.27, 0.048], back[0]]).map(X);
  const wing = h
    .smooth([
      [0.22, 0],
      [-0.07, -0.387],
      [-0.42, -0.63 - 0.105 * turn],
      [-0.383, -0.34],
      [-0.28, -0.175],
      [-0.04, -0.035],
      [0.22, 0],
    ])
    .map(X);
  const tail = [
    [-0.5, 0],
    [-0.74, -0.195],
    [-0.63, 0],
    [-0.776, 0.243],
    [-0.45, 0.032],
  ].map(X);
  for (const b of [tail, hull, wing]) {
    L.same(h.DRUMS, (ink, r) => ink.fill(r, b, { erase: true, rough: 0.27 }), R);
    L.yellow.fill(R, b);
    if (s > 125) {
      L.pink.tint(R, b, h.toneLin(x, y - 0.42 * s, x, y + 0.18 * s, 0.04, 0.84), { cell: 8 });
      L.blue.line(R, [...b, b[0]], { w: w * 0.7, dry: 0.25, tin: 0.22, tout: 0.6 });
    }
  }
  if (s > 125) {
    for (let i = 0; i < 5; i++) {
      L.blue.line(
        R,
        [
          [0.11, -0.051],
          [-0.37 + 0.025 * i, -0.5 - 0.088 * turn + 0.047 * i],
        ].map(X),
        { w: w * 0.54, dry: 0.46, tout: 0.61 },
      );
    }
    L.blue.line(
      R,
      h.smooth(
        [
          [0.3, 0.024],
          [0.236, -0.028],
          [0.25, -0.13],
        ].map(X),
      ),
      { w: w * 0.6 },
    );
  }
  L.blue.dot(R, ...X([0.363, -0.057]), s * 0.028);
  if (s > 160) L.blue.dot(R, ...X([0.371, -0.07]), s * 8e-3, { erase: true });
}
function sea(h, L, bs) {
  if (h.depth?.bs !== bs) {
    const R = h.Rng(119);
    L.blue.flood();
    const all = h.rect(-5, -5, 1090, 1090);
    L.pink.tint(R, all, h.toneLin(100, -65, 268, 890, 0.06, 0.92), { cell: 9 });
    L.yellow.tint(R, all, h.toneLin(80, 20, 130, 657, 0.65, 0), { cell: 10 });
    for (let i = 0; i < 8; i++) {
      const x = R.r(-675, 555),
        w = R.r(10, 85);
      const P = [
        [x, -20],
        [x + w, -20],
        [x + 708 + w, 885],
        [x + 673, 885],
      ];
      L.blue.tint(R, P, h.toneLin(0, 0, 0, 848, 0.72, 0), { cell: 9, erase: true });
    }
    h.depth = { bs };
    for (const k of h.DRUMS) {
      const C = h.canvas(h.LIVE.W, h.LIVE.H);
      C.getContext('2d').drawImage(h.LIVE.cvs[k], 0, 0);
      h.depth[k] = C;
      L[k].cx.clearRect(0, 0, 1080, 1080);
    }
  }
  for (const k of h.DRUMS) L[k].raw((c) => c.drawImage(h.depth[k], 0, 0, 1080, 1080));
}
function school(h, L, u) {
  const R = h.Rng(615);
  const dust = Array.from({ length: 334 }, () => [
    R.f() * 1080,
    (2160 + R.f() * 1080 - 1080 * u) % 1080,
    R.f() * 2 + 0.75,
  ]);
  for (const k of h.DRUMS) L[k].dots(R, dust, { erase: true });
  for (let j = 0; j < 46; j++) {
    const x = ((R.f() * 1700 + u * 1700) % 1700) - 460;
    const y = R.f() * 247 + (j % 2 ? 855 : 313) - 0.352 * x + 20 * Math.sin(TAU * (u + j * 0.07));
    fish(h, L, u * 3 + j, x, y, R.r(18, 105));
  }
  swim(h, L, u, 481 - 78 * Math.sin(TAU * u), 386 + 27 * Math.cos(TAU * u * 3 + 1.6), 237);
  for (let j = 0; j < 2; j++) {
    const x = (((u + j * 0.41) * 1960) % 1960) - 535;
    fish(h, L, u * 3 + j, x, (j ? 978 : 1110) - 0.362 * x + Math.sin(TAU * u) * 50, 262 - 54 * j);
  }
}
function echo(g, h, L, bs, f) {
  const x = 600,
    y = 211;
  const r = 1200 * ease(f, 4, 64);
  g.drawImage(picture(h, 'wolf', bs), 0, 0, 1080, 1080);
  if (r < 2) return;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.clip();
  g.drawImage(picture(h, 'aurora', bs), 0, 0, 1080, 1080);
  g.restore();
  for (const lag of [0, 12, 22]) {
    const size = 1200 * ease(f - lag, 4, 64);
    if (size <= 4) continue;
    const p = h.arc(x, y, size, size, 0.67, 6.96, 90);
    g.save();
    g.beginPath();
    g.moveTo(...p[0]);
    for (const point of p.slice(1)) g.lineTo(...point);
    g.strokeStyle = '#fffbe9';
    g.lineWidth = lag ? 5 : 13;
    g.stroke();
    g.restore();
    L[lag ? 'pink' : 'blue'].ring(h.boil(f, 'echo' + lag), x, y, size + 2, {
      w: lag ? 3 : 5.7,
      dry: 0.34,
    });
  }
}
function draw(g, h, f, m = 'scene') {
  const bs = g.canvas.width / 1080,
    u = f / spec.frames;
  if (m.startsWith('print-')) {
    g.drawImage(picture(h, m.slice(6), bs), 0, 0, 1080, 1080);
    return;
  }
  const L = h.LIVE.begin(bs);
  if (m === 'subject') swim(h, L, u, 355 + 62 * Math.sin(TAU * u - 0.45), 338, 155);
  else if (m === 'fish') fish(h, L, u, 629, 558, 669);
  else if (m === 'butterfly') printButterfly(h, L, f, 3 * u);
  else if (m === 'echo') echo(g, h, L, bs, f);
  else {
    g.drawImage(h.paperFor(bs), 0, 0, 1080, 1080);
    sea(h, L, bs);
    school(h, L, u);
  }
  press(g, h, f);
}
export { draw, fish, printButterfly, spec, swim };
