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

// wings/fold.mjs
/*! New hinged facets. A child rotates about the edge of its already
    transformed parent. Keep the pink petal in paper coordinates. */
function foldedButterfly(h, phase, { flap = 0.21 + 0.368 * (1 - Math.cos(phase * TAU)) } = {}) {
  const I = { R: [1, 0, 0, 0, 1, 0, 0, 0, 1], t: [0, 0, 0] };
  const F = [],
    fd = h.FD;
  function crease(T, a, b, angle) {
    const p = fd.ap(T, ...a),
      q = fd.ap(T, ...b);
    return fd.rotT(T, p, fd.unit(fd.sub(q, p)), angle);
  }
  function piece(T, ...P) {
    F.push({ T, P, E: P.map(() => 'c'), side: 'sq', id: 1990 + F.length });
  }
  for (const d of [-1, 1]) {
    const uv = (u, v) => [d * u, v];
    const A = uv(0.058, 0.15),
      B = uv(0.058, -0.11),
      C = uv(0.058, -0.24);
    const rib = fd.rotT(I, [0, 0, 0], [0, 1, 0], 0.435 * d);
    piece(rib, [0, 0.41], A, B, C, [0, -0.543]);
    piece(rib, [0, 0.41], uv(0.19, 0.663), uv(0.13, 0.396));
    piece(rib, [0, 0.41], uv(0.13, 0.396), A);
    const top = crease(rib, A, B, (0.435 + flap) * d);
    const tip = uv(0.948, 0.825),
      edge = uv(0.91, -0.042),
      notch = uv(0.46, -0.165);
    piece(top, A, B, tip);
    const back = crease(top, B, tip, 0.483 * d);
    piece(back, B, edge, tip);
    piece(crease(back, B, edge, -0.822 * d), B, notch, edge);
    const base = crease(rib, B, C, (0.311 + flap * 0.83) * d);
    const end = uv(0.457, -0.691),
      point = uv(0.684, -0.327);
    piece(base, B, C, end);
    piece(crease(base, B, end, -0.388 * d), B, end, point);
    piece(crease(base, B, end, -0.388 * d), B, point, uv(0.45, -0.165));
  }
  return F;
}
function foldButterfly(g, h, phase, opts = {}) {
  const F = foldedButterfly(h, phase, opts);
  const v = {
    pitch: 0.14,
    yaw: 0.166,
    roll: 0.172,
    x: 554,
    y: 600,
    s: 430,
    c: [0, 0, 0],
    ...opts.view,
  };
  h.drawPaper(g, F, v, {
    light: [-0.93, 0.21, 0.34],
    shade: [94, 85, 122],
    paper: [255, 251, 239],
    back: [249, 246, 234],
    lw: 1.73,
    stain: 0.62,
    petal: [0.63, 0.29, 0.263, 1.161],
    ...opts.look,
  });
}

// orizuru.mjs
var spec = {
  title: 'Orizuru',
  summary: 'Hinged paper, inked creases and a pink petal that follows the wing into the light.',
  width: 1080,
  height: 1080,
  frames: 160,
  fps: 24,
  step: 1,
  poster: 22,
  modes: [
    mode('scene', 'A shadow under the lotus', 22, false),
    mode('subject', 'Paper crane', 14),
    mode('fold', 'From square to crane', 119),
    mode('tancho', 'Red-crowned crane', 9),
    mode('dragonfly', 'Red dragonfly', 22),
    mode('lotus', 'Lotus flower', 57),
    mode('carp', 'Carp shadow', 11),
    newArt,
  ],
};
function paperLook(h) {
  return {
    light: [-0.7, 0.61, 0.48],
    shade: [119, 106, 134],
    paper: [255, 252, 237],
    stain: 0.66,
    petal: h.PETAL_AT,
    lw: 1.34,
  };
}
function foldPose(h, frame) {
  const b = 5.5 + frame / 20;
  const spread = ease(b, 11.3, 11.75);
  const faces = spread ? h.craneFaces({ spread }) : h.paperAt(h.foldT(b));
  const c = [
    0,
    keys(
      b,
      [6.3, 0],
      [6.5, -0.02],
      [7, -0.651],
      [8, -0.723],
      [8.49, -0.429],
      [10.75, -0.42],
      [11.18, -8e-3],
      [11.9, -0.195],
    ),
    0,
  ];
  const view = {
    x: 540,
    y: 540,
    c,
    yaw: keys(b, [5.5, 0.043], [7, 0.04], [8.48, 0.241], [10.22, -0.093], [12.55, -0.59]),
    pitch: keys(b, [6.25, 0.19], [6.49, 0.64], [7, 0.11], [10.68, 0.12], [12, 0.522]),
    s: keys(
      b,
      [5.5, 414],
      [6.15, 384],
      [6.46, 315],
      [7.24, 449],
      [8.5, 415],
      [10.59, 419],
      [11.66, 536],
    ),
  };
  return { faces, view };
}
function koi(g, h, { x, y, s, rot, t, depth = 1, a = 0.88 }) {
  const c = Math.cos(rot),
    k = Math.sin(rot);
  h.river.carp(g, { t, a, map: (u, w) => [x + s * (u * c - w * k), y + s * depth * (u * k + w * c)] });
}
/*! The carp's path is in the plane of the pond. Project the tangent and
    the tail's motion with the same foreshortening. */
function pond(g, h, f) {
  const r = h.river,
    t = f / 20,
    u = f / spec.frames,
    beat = TAU * u;
  const bg = r.getP('rv-monet' + r.slot());
  r.stripCopy(
    g,
    bg,
    [-165, 0, 1245, 1080],
    (y) => 2.2 * Math.sin(y * 0.07 + beat * 2) + 0.95 * Math.sin(y * 0.044 - beat),
    6,
  );
  const q = u * TAU - 0.58,
    deep = 0.5;
  h.mark(90);
  koi(g, h, {
    x: -212 + 1450 * u,
    y: 850 - 278 * deep * Math.sin(q),
    s: 348,
    rot: Math.atan2(-278 * TAU * Math.cos(q), 1450),
    t,
    depth: deep,
    a: 0.64,
  });
  const bloom = (x, y, s, seed) => {
    const nod = 0.134 * Math.cos(beat + seed) + 0.039;
    r.standRefl(g, x, y, 1.12 * s, 0.88 * s, [233, 159, 155], r.WAT, seed);
    r.lotusPad(g, x + 1.09 * s, y - 3, 0.98 * s, 0.32 * s, { curl: true, seed });
    r.lotusFlower(g, { x, y, h: 1.12 * s, r: s, open: 0.84, nod });
  };
  bloom(323, 204, 61, 25);
  r.lotusPad(g, 193, 258, 95, 32, { seed: 119 });
  r.lotusPad(g, 904, 141, 77, 22, { seed: 22 });
  bloom(113, 467, 106, 162);
  const dip = keys(f, [29, 0], [41, -0.14], [57, 1], [63, 0.94], [78, -0.22], [88, 0.11], [113, 0]);
  const pose = {
    x: 620 + 21 * Math.cos(beat),
    y: 614 + 6 * Math.sin(beat),
    s: 434,
    yaw: 0.39 - 0.19 * Math.sin(beat - 2.2),
    pitch: 0.45,
    roll: -0.081 + 0.16 * dip,
    neck: 0.264 * dip,
    spread: 0.973,
    flap: 0.036 - 0.145 * dip,
    tilt: 0.03 * Math.cos(beat * 2),
  };
  const crane = r.floater(pose);
  h.mark(177);
  crane.reflect(g, {
    light: r.LSUN,
    lit: [195, 215, 202],
    dark: [114, 156, 143],
    edge: r.WATR,
    water: r.WAT,
    t,
    amp: 4.6,
  });
  for (const start of [44, 55, 64]) {
    const age = (f - start) / 20;
    if (age < 0 || age > 2.3) continue;
    const rx = 15 + 124 * age;
    r.ring(g, 244, 707, rx, rx * deep, age, { life: 2.3, seed: start, light: r.WATL, dark: r.WATR });
  }
  h.mark(337);
  crane.paper(g, {
    ...paperLook(h),
    light: r.LSUN,
    shade: r.SHADE_C,
    paper: r.PAPER_SUN,
    wet: 0.4,
    glints: true,
  });
  crane.foot(g, { water: r.WAT, dark: r.WATR, glint: [251, 247, 228] });
  r.lotusPad(g, 72, 996, 182, 87, { seed: 17, near: true, curl: true });
  bloom(1006, 1050, 133, 28);
  h.finishGrain(g, f, false, 0.77);
}
function draw(g, h, f, m = 'scene') {
  canvasHand(g, h, f);
  const a = (TAU * f) / spec.frames;
  if (m === 'scene') pond(g, h, f);
  else if (m === 'subject') {
    const F = h.craneFaces({
      spread: 0.95,
      neck: -0.058 + 0.135 * Math.sin(a),
      flap: -0.283 * Math.cos(a * 4),
    });
    const v = {
      x: 545,
      y: 540,
      s: 576,
      pitch: 0.591,
      yaw: -0.611 - 0.115 * Math.cos(a),
      roll: -0.047,
      c: [0, -0.218, h.CR.zm],
    };
    h.drawPaper(g, F, v, paperLook(h));
  } else if (m === 'fold') {
    const { faces, view } = foldPose(h, f);
    h.drawPaper(g, faces, view, paperLook(h));
  } else if (m === 'tancho') {
    const cam = h.sky.mkCam([0, 0, 0], 0, 0.08, 1200);
    h.sky.tancho(g, cam, {
      p: cam.at(552, 610, 5.11),
      k: 1,
      yaw: -0.35,
      pitch: 0.21,
      bank: -0.17,
      u: f / 20,
      amp: 0.88,
      far: 0,
      id: 20,
    });
  } else if (m === 'dragonfly') {
    const s = 775;
    const v = h.paperProject({ x: 794, y: 560, s, c: [0, 0, 0], pitch: 0.39, roll: 0.2 });
    h.river.dragonfly(g, v, { pos: [0, 0, 0], s: 1, pxs: s, yaw: 0.27, beat: f / 8 });
  } else if (m === 'lotus') {
    h.river.lotusPad(g, 526, 800, 369, 126, { seed: 373, curl: true });
    h.river.lotusFlower(g, {
      x: 542,
      y: 778,
      r: 336,
      h: 366,
      open: 0.53 - 0.422 * Math.cos(a),
      nod: 0.15 * Math.sin(a),
    });
  } else if (m === 'carp') {
    koi(g, h, { x: 558, y: 526, s: 833, rot: -0.23, t: f / 20 });
  } else if (m === 'butterfly') foldButterfly(g, h, f / 40);
}
export { draw, foldButterfly, foldPose, foldedButterfly, koi, paperLook, pond, spec };
