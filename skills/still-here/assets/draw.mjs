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

// wings/wax.mjs
/*! Solve the dry crayon zigzags in wing coordinates and carry the
    points forward. Screen-space pigment breakup belongs to the hand. */
function waxButterfly(h, phase, opts) {
  const Q = plan(phase, opts),
    { place: A, body, ring } = Q,
    M = h.M,
    m = [];
  function hatch(poly, T, color, seed, key) {
    for (const s of h.egg.crayonFill(poly, {
      color,
      key,
      seed,
      gap: 14,
      w: 19,
      p: 0.69,
      inset: 0.13,
      skip: 0.04,
      angle: 43,
      off: [3, 4],
      cross: true,
    })) {
      m.push({ ...s, pts: s.pts.map(T) });
    }
  }
  for (const side of [-1, 1]) {
    wings.forEach(({ rim, cells, front }, i) => {
      const id = 'butterfly.' + side + '.' + i,
        T = Q.wing(side, front);
      const keep = front ? [0, 2, 3, 5] : [1, 2, 3, 4];
      for (const j of keep) {
        const color = front ? (j === 2 ? 'marigold' : 'teal') : j === 2 ? 'scarlet' : 'tangerine';
        hatch(inset(cells[j], 1.09), T, color, 18 + j, id + '.colour' + j);
      }
      m.push(M.loop(rim.map(T), { key: id + '.edge', w: 4.9, p: 0.92 }));
      m.push(M.line(inset(rim, 0.971).slice(4, 48).map(T), { key: id + '.again', w: 2.4, p: 0.62 }));
      const dash = h.M.rng(91);
      for (let k = 12; k < 40; k++) {
        const [x, y] = rim[k];
        m.push(
          M.line([T([x, y]), T([x - 10 * dash() - 4, y + 4 * dash()])], {
            key: id + '.hatch' + k,
            w: 1.92,
            p: 0.73,
          }),
        );
      }
    });
  }
  for (const [i, P] of Q.feelers.entries())
    m.push(
      M.line(P.slice(4), { key: 'feel' + i, w: 4.8, p: 0.83 }),
      M.dot(...P.at(-1), 8, { key: 'tip' + i, p: 0.94 }),
    );
  hatch(body[0], (p) => p, 'tangerine', 73, 'belly');
  m.push(M.line(body[0].slice(1, 43), { key: 'abdomen', w: 4.6, p: 0.82 }));
  for (let i = 0; i < 5; i++) {
    const y = i * 38 + 36,
      rx = 30 - Math.max(0, 9 * (i - 2));
    m.push(
      M.line([A([-rx, y]), A([0, y + 7]), A([rx, y - 3])], { w: 3.3, p: 0.69, key: 'stripes.' + i }),
    );
  }
  m.push(M.loop(ring(0, -28, 43, 52), { w: 4.2, key: 'coat' }));
  const face = ring(0, -132, 74, 68);
  hatch(ring(-7, -179, 53, 20), (p) => p, 'marigold', 79, 'fringe');
  m.push(M.loop(face, { w: 4.1, p: 0.86, key: 'face' }));
  m.push(
    M.line(
      [
        [-29, -99],
        [-13, -91],
        [5, -89],
        [18, -92],
        [32, -104],
      ].map(A),
      { w: 3.4, key: 'smile' },
    ),
  );
  for (const k of [-1, 1]) {
    const [cx, cy] = A([29 * k, -141]);
    m.push(
      h.egg.eyeball({
        cx,
        cy,
        r: 23.6,
        key: 'eye.' + k,
        pupil: 0.78,
        look: [0.56 * Math.cos(TAU * phase), -0.29],
      }),
    );
    for (const [x, y] of [
      [45, -108],
      [55, -116],
      [55, -103],
    ])
      m.push(M.dot(...A([k * x, y]), 2.9, { key: 'cheek.' + k + x + y, p: 0.84 }));
  }
  return m;
}

// still-here.mjs
/*! Rig, action and placement on the paper. The last number selects
    the pose for the illustration sheet or the viewer. */
var models = {
  subject: ['Hatchling', 'hatchling', 'grin', 598, 834, 3.28, 7],
  calf: ['Triceratops calf', 'triceratops.calf', 'calfIdle', 446, 806, 3.51, 17],
  trex: ['T. rex', 'trex', 'roar', 437, 858, 0.796, 13],
  triceratops: ['Triceratops', 'triceratops', 'chew', 533, 765, 1.31, 11],
  sauropod: ['Sauropod', 'sauropod', 'sway', 482, 845, 0.78, 14],
  stegosaurus: ['Stegosaurus', 'stegosaurus', 'plod', 481, 768, 2.41, 26],
  raptor: ['Raptor', 'raptor', 'sprint', 512, 785, 2.56, 8],
  hadrosaur: ['Hadrosaur', 'hadrosaur', 'graze', 512, 730, 1.85, 20],
  pterosaur: ['Pterosaur', 'pterosaur', 'flap', 501, 594, 2.72, 5],
  skeleton: ['Skeleton', 'skeleton', 'jawDrop', 497, 684, 0.871, 18],
  robin: ['Robin', 'robin', 'lookAround', 590, 814, 4.64, 6],
  dragonfly: ['Dragonfly', 'dragonfly', 'hover', 603, 663, 6.47, 4],
  beetle: ['Beetle', 'bugs.beetle', 'beetleWalk', 447, 740, 17, 9],
  moth: ['Moth', 'bugs.moth', 'mothFlutter', 486, 997, 12, 1],
  worm: ['Worm', 'bugs.worm', 'wormWriggle', 421, 619, 8.64, 9],
  shrew: ['Shrew', 'mammal.shrew', 'sniff', 529, 704, 6.27, 3],
  mammoth: ['Mammoth', 'mammal.mammoth', 'mammothWalk', 475, 796, 2.97, 24],
  deer: ['Deer', 'mammal.deer', 'deerWalk', 487, 864, 3.78, 2],
  rabbit: ['Rabbit', 'mammal.mouseRabbit', 'hopRabbit', 449, 749, 6.15, 6],
};
var spec = {
  title: 'Still Here',
  summary: 'Blue ballpoint lines and pressure marks, with quick passes of dry crayon.',
  width: 1080,
  height: 1080,
  frames: 96,
  fps: 24,
  step: 1,
  poster: 18,
  modes: [
    mode('scene', 'Learning a call', 18, false),
    mode('hatch', 'Peeking from the shell', 16),
    mode('egg', 'Eye in the egg', 23),
    mode('eye', 'T. rex eye', 11),
    mode('fern', 'Fern', 62),
    ...Object.entries(models).map(([id, [label, rig, action, x, y, s, f]], j) => ({
      ...mode(id, label, f),
      group: j < 10 ? 'Prehistoric animals' : 'Other animals',
    })),
    newArt,
  ],
};
function actor(h, name, f, extra = {}) {
  const [label, model, action, x, y, s] = models[name];
  const [rig, draw2 = rig] = model.split('.');
  const module = h[rig],
    act = module.actions[action];
  const a = act(f % (act.len || spec.frames));
  return module[draw2]({ ...a, x, y, s, fwd: 0, ...extra });
}
function sun(h, x, y, r) {
  const M = h.M,
    points = [];
  for (let j = 0; j < 78; j++) {
    const t = j / 78,
      a = TAU * t * 3.49;
    points.push([x - 7 + t * r * Math.cos(a), y + 3 + t * r * Math.sin(a)]);
  }
  const lines = [
    M.line(points, { tool: 'wax', color: 'marigold', w: r * 0.42, p: 0.82, key: 'sun' }),
    M.circle(x, y, r + 17, { w: 3.77, p: 0.79, key: 'sun.pencil' }),
  ];
  for (let j = 0; j < 10; j++) {
    const a = (TAU * j) / 10 + 0.13 * Math.cos(5 * j);
    lines.push(
      M.line(
        [r + 29, r + 59 + (j % 4) * 6].map((d) => [x + d * Math.cos(a), y + d * Math.sin(a)]),
        { w: 2.82, p: 0.68, seed: j + 17, key: 'ray' + j },
      ),
    );
  }
  return lines;
}
/*! Reply with the same rising intervals, drawn from the hatchling's
    snout instead of a fixed spot on the screen. */
function imitate(h, f) {
  const M = h.M,
    R = h.robin,
    H = h.hatchling;
  const ka = f - 10,
    kb = f - 40;
  const call = ka >= 0 && ka < 18 ? R.actions.chirp(ka) : R.actions.idle(f);
  const echo = kb >= 0 && kb < 18 ? R.actions.chirp(kb) : {};
  const shout = echo.beak || 0;
  const bird = {
    ...call,
    flip: true,
    x: 856,
    y: 891,
    s: 2.08,
    headRot: (call.headRot ?? 0) - 0.1 * ease(f, 49, 56),
  };
  const pick = keys(f, [0, 1], [11, 1], [17, 0.65], [26, 1], [55, 1], [67, 0.36], [82, 1]);
  const chick = {
    x: 410,
    y: 884,
    s: 2.33,
    head: 0.122 + 0.445 * (echo.headRot || 0) - 0.18 * shout,
    hip: 72 + 4 * shout,
    face: pick,
    look: [0.96, -0.12],
    t: f,
    neck: -0.122 * shout,
    tailAmp: 0.092,
    tailPhase: f / 40,
    cap: 1,
    armUp: 0.41 + shout * 0.51,
    armBend: 0.4,
    mouth: 0.084 + 0.807 * shout,
    pupil: 0.74,
    smile: 0.57,
    blink: Math.max(0, 1 - Math.abs(f - 32) / 2) + Math.max(0, 1 - Math.abs(f - 65) / 2),
  };
  const { Hn } = H.rig(chick);
  const arcs = [];
  if (echo.song)
    for (let i = 0; i < 3; i++) {
      const k = echo.songT;
      if (k >= 0)
        arcs.push(
          M.arc(
            chick.x + (Hn[0] + 7) * chick.s,
            chick.y + Hn[1] * chick.s,
            37 + i * 21 + k * 10,
            -0.94,
            -0.35 + i * 0.12,
            {
              w: 3.55,
              p: 0.88,
              key: 'reply.' + i,
              alpha: 1 - ease(k, 2, 6),
            },
          ),
        );
    }
  return [
    sun(h, 811, 242, 66),
    M.line(
      [
        [-19, 897],
        [173, 894],
        [367, 890],
        [684, 891],
        [809, 892],
        [1082, 886],
      ],
      { w: 3, key: 'ground' },
    ),
    M.line(
      [
        [315, 896],
        [489, 899],
        [342, 904],
      ],
      { w: 2.74, p: 0.55, key: 'nest.shade' },
    ),
    M.line(
      [
        [765, 895],
        [917, 896],
        [814, 904],
      ],
      { w: 2.27, p: 0.62, key: 'robin.shade' },
    ),
    h.plants.fern({ x: 8, y: 894, s: 1.43, flip: true }),
    h.plants.grassTuft({ x: 1026, y: 891, s: 1.46 }),
    h.plants.pebble({ x: 638, y: 893, s: 1.42 }),
    H.hatchling(chick),
    R.robin(bird),
    arcs,
  ];
}
function peek(h, f) {
  const e = { lid: 1, hideLid: true, eye: 0, x: 510, y: 969, s: 2.67, chip: 0 };
  const H = h.hatchling,
    p = { ...H.peekAt(e), ...H.actions.peek(f % 24) };
  p.lift *= e.s;
  return [h.egg.egg(e), H.hatchling(p)];
}
function draw(g, h, f, m = 'scene') {
  let marks;
  switch (m) {
    case 'scene':
      marks = imitate(h, f);
      break;
    case 'hatch':
      marks = peek(h, f);
      break;
    case 'egg':
      marks = h.egg.egg({ ...h.egg.actions.stare(f % 48), x: 540, y: 888, s: 2.37 });
      break;
    case 'eye':
      marks = h.trex.eyeClose({
        x: 539,
        y: 579,
        r: 242,
        look: [Math.sin(f * 0.14), -0.29],
        blink: Math.max(0, 1 - Math.abs(f - 54) / 3),
      });
      break;
    case 'fern':
      marks = h.plants.fern({ x: 539, y: 788, s: 3.25, sway: 0.22 * Math.sin((f * TAU) / 48) });
      break;
    case 'butterfly':
      marks = waxButterfly(h, f / 32);
      break;
    default:
      marks = actor(h, m, f);
  }
  g.drawImage(h.render(marks, f, null, m !== 'scene'), 0, 0, 1080, 1080);
}
export { actor, draw, imitate, models, spec, waxButterfly };
