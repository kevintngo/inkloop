import { INK, IVORY } from '../../skills/inkloop-rune/assets/rune/pigment.js';
import { seeded } from '../../skills/inkloop-rune/assets/rune/random.js';

export function star(pen, x, y, size, fill) {
  pen.at(
    x,
    y,
    0.13,
    () => {
      pen.shape([0, -17, 3, -4, 11, 0, 3, 3, 0, 17, -3, 3, -11, 0, -3, -4], fill, INK, 1.44);
      pen.line([-1, -9, 1, 3], IVORY, 1);
    },
    size,
  );
}

function disk(pen, p) {
  const { oval, line, at, shape } = pen;
  at(379, 221, 0, () => {
    oval(0, 0, 178, 174, p.sun, p.line, 1.8, 0.87);
    oval(1, -1, 184, 181, null, p.line, 0.94, 0.8);
    oval(2, 2, 193, 192, null, p.line, 0.85, 1.4);
    for (let i = 0; i < 72; i++) {
      at(0, 0, (i * Math.PI) / 36, () => {
        if (i % 9 === 0) {
          shape([0, -182, 6, -196, 0, -214, -5, -195], p.foil, p.line, 1.15);
          line([0, -186, 0, -209], p.line, 1.12);
        } else {
          line([0, -183, 0, i % 3 ? -190 : -201], p.line, i % 3 ? 0.8 : 1.51);
        }
      });
    }
    const dashes = seeded(78033);
    for (let j = 0; j < 250; j++) {
      const y = dashes(-158, 158),
        w = Math.sqrt(166 ** 2 - y * y);
      const x = dashes(-w, w);
      line(
        [x, y, Math.min(w, x + dashes(4, 75)), y - dashes(-1, 4)],
        dashes() < 0.68 ? IVORY : p.line,
        dashes(0.38, 2.18),
        dashes(0.14, 0.55),
        0.57,
      );
    }
  });
}

function spire(pen, p, seed) {
  const roll = seeded(seed);
  const { shape, line, hatch, oval } = pen;
  pen.seed(seed);
  const edge = p.line;
  shape([-17, 0, -13, -83, 14, -83, 19, 1], IVORY, edge, 1.6, 0.73);
  shape([4, -80, 14, -80, 19, -4, 5, -1], p.stone, edge, 0.85, 0.57, 0.6);
  shape([-18, -78, -16, -96, 13, -96, 19, -79], p.stone, edge, 1.13);
  shape([-22, -91, -11, -108, 0, -146, 10, -112, 23, -91, 0, -88], p.ridge, edge, 1.9, 0.58, 0.88);
  for (let j = 0; j < 5; j++) {
    line([-4 - j * 2, -122 + j * 7, 1, -121 + j * 7, j * 2 + 4, -122 + j * 7], p.stone, 1.3);
  }
  line([0, -147, 0, -177], edge, 2.05);
  shape([0, -175, -19, -177, -36, -171, -30, -169, -39, -164, -22, -168, 0, -163], p.bloom, edge, 1.48);
  for (let j = 0; j < 2; j++) {
    const y = -65 + j * 36;
    shape([-8, y + 7, -8, y - 5, -4, y - 9, -1, y - 5, -1, y + 7], p.ridge, edge, 1);
    line([-4, y, -4, y + 5], IVORY, 0.95);
  }
  for (let j = 0; j < 18; j++) {
    const x = roll(-13, 6),
      y = roll(-73, 0);
    line([x, y, x + roll(1, 8), y + 1], edge, 0.81, 0.68);
  }
  oval(0, -143, 2, 2, p.rib, edge, 1.48);
  hatch(7, -58, 4, 46, 2, 1, edge, 0.65, 0.75);
}

function study(pen, p) {
  const { oval, line, hatch } = pen;
  for (const [x, y, r] of [
    [216, 195, 106],
    [386, 265, 145],
    [625, 325, 87],
  ]) {
    oval(x, y, r, r, null, p.line, 0.87, 1.35);
    line([x - r - 18, y, x + r + 18, y], p.line, 0.86, 0.7);
    line([x, y - r - 22, x, y + r + 15], p.line, 0.86, 0.7);
  }
  for (const y of [77, 221, 392]) {
    line([53, y, 703, y - 1], p.line, 0.85, 0.65);
    for (const x of [64, 692]) line([x - 5, y + 9, x + 5, y - 9], p.line, 1.59);
  }
  hatch(598, 93, 17, 23, 4, -11, p.line, 0.82, 1.4);
  hatch(629, 95, 9, 20, 4, 5, p.line, 0.89, 1.55);
  line([584, 123, 674, 124], p.line, 1.12);
}

function flake(pen, p) {
  for (let i = 0; i < 6; i++)
    pen.at(0, 0, (i * Math.PI) / 3, () => {
      pen.line([0, 0, 0, -21], p.line, 2.2);
      pen.line([-5, -16, 0, -10, 6, -16], p.line, 1.7);
    });
  pen.oval(0, 0, 4, 4, IVORY, p.line, 1.6);
}

export function horizon(pen, p, kind) {
  pen.seed('sunrise');
  if (kind === 'graphite') return study(pen, p);
  disk(pen, p);
  const { shape, line, at } = pen;
  const rng = seeded('peaks');
  for (const side of [-1, 1]) {
    at(
      380,
      0,
      0,
      () => {
        for (let i = 0; i < 4; i++) {
          const x = 215 + i * 33,
            y = 248 + rng(-14, 72);
          shape(
            [
              x - 70,
              376 + rng(-9, 14),
              x - 18,
              y + 39,
              x - 8,
              y + 21,
              x,
              y,
              x + 13,
              y + 21,
              x + 16,
              y + 36,
              x + 64,
              372 + rng(-7, 13),
            ],
            IVORY,
            p.line,
            0.98,
            0.78,
          );
          for (let k = 0; k < 14; k++) {
            const z = rng(10, 65);
            line(
              [x + z * 0.27, y + z, x + rng(16, 36), y + z + 39],
              p.line,
              rng(0.45, 1.24),
              0.55,
              1.31,
            );
          }
          line(
            [x - 15, y + 41, x + 1, y + 20, x - 1, y + 34, x + 8, y + 23, x + 18, y + 41],
            p.line,
            1.1,
            0.84,
            1.05,
          );
        }
        for (let j = 0; j < 11; j++) {
          const x = rng(170, 342),
            y = rng(102, 342);
          line([x, y, x + rng(5, 22), y - 1, x + 42, y - 1], p.line, 1.03, 0.57, 0.92);
        }
      },
      side,
      1,
    );
  }
  at(108, 380, 0.016, () => spire(pen, p, 31), 0.74);
  at(139, 373, -0.052, () => spire(pen, p, 41), 0.52);
  at(706, 375, 0.03, () => spire(pen, p, 61), 0.57);
  for (let i = 0; i < 41; i++) {
    const x = rng(44, 702),
      y = rng(350, 413);
    line([x - 25, y, x + rng(8, 37), y + rng(-3, 4)], p.line, rng(0.58, 1.66), 0.71, 1.07);
  }
  for (const [x, y, size] of [
    [54, 117, 0.56],
    [155, 105, 0.62],
    [46, 193, 0.41],
    [559, 84, 0.82],
    [628, 123, 0.56],
    [694, 192, 0.69],
    [518, 64, 0.51],
  ]) {
    if (kind === 'frost') at(x, y, 0.21, () => flake(pen, p), size * 1.27);
    else if (kind === 'grove')
      at(
        x,
        y,
        x * 0.1,
        () => {
          shape([0, 17, [-20, -1, -5, -10, 5, -18], [12, -8, 17, 7, 0, 17]], p.light, p.line, 1.77);
          line([-2, 23, 2, 4, 4, -11], p.line, 1.46);
          line([-5, -2, 2, 5, 8, 1], p.line, 1.46);
        },
        size,
      );
    else star(pen, x, y, size, p.spark);
  }
}

export function blossom(pen, p, size) {
  const { at, shape, line } = pen;
  at(
    0,
    0,
    0.31,
    () => {
      for (let i = 0; i < 6; i++) {
        at(0, 0, (i * Math.PI) / 3, () => {
          shape([-5, 0, -8, -10, -5, -14, 2, -12, 6, -10, 5, -1], p.bloom, INK, 1.4);
          line([-4, -10, -2, -6], p.horn, 1);
        });
      }
      pen.oval(0, 0, 6, 6, p.shade, INK, 1.21);
      line([-4, -4, 4, -2, 0, 3, -3, 0, 1, -1], p.rib, 1.45);
    },
    size,
  );
}

function cluster(pen, p, roll) {
  const { at, shape, line } = pen;
  for (let j = -4; j <= 4; j++) {
    at(
      roll(-14, 14),
      roll(-5, 7),
      j * 0.35,
      () => {
        shape(
          [0, 1, -8, -15, -5, -14, -6, -23, 2, -37, 7, -24, 5, -19, 9, -18],
          j % 3 ? p.leaf : p.light,
          INK,
          1.46,
          0.66,
        );
        line([0, -6, 1, -17, 2, -28], p.horn, 1.2);
        line([1, -12, 5, -17], p.horn, 0.94);
      },
      roll(0.66, 1.4),
    );
  }
  for (let j = -1; j < 2; j++) at(j * 16, -6 + roll(-6, 4), j, () => blossom(pen, p, roll(0.56, 1.1)));
}

function crystals(pen, p, roll) {
  for (let i = -2; i <= 2; i++)
    pen.at(
      i * 7,
      0,
      i * 0.47,
      () => {
        pen.shape([-8, 0, -10, -31, 0, -51, 10, -34, 9, 0], p.stone, INK, 1.54);
        pen.shape([0, -50, 10, -34, 9, 0, 0, -7], p.wing, p.line, 1.16);
        pen.line([-6, -11, -6, -30, -2, -38], IVORY, 2.6);
        pen.line([-9, -32, 0, -27, 9, -34], p.line, 1.26);
      },
      roll(0.38, 1.04),
    );
}

export function ledge(pen, p, kind) {
  const { at, line, shape, hatch } = pen;
  pen.seed('crag');
  const roll = seeded(298);
  for (let j = 0; j < 35; j++) {
    const x = roll(68, 666),
      y = roll(397, 443);
    line([x - 25, y, x + 54, y + roll(-3, 3), x + roll(5, 75), y], INK, roll(0.64, 1.85), 0.83, 1.21);
  }
  for (let j = 0; j < 13; j++) {
    const k = j - 6;
    at(
      376 + k * 45 + roll(-10, 10),
      406 + roll(-4, 5) + Math.abs(k) * 2.5,
      roll(-0.21, 0.12),
      () => {
        shape([-40, -2, -19, -28, 8, -33, 34, -25, 46, 6, 21, 18, -30, 16], p.stone, INK, 2.04, 1.1);
        shape([-40, -2, -19, -28, 8, -33, 34, -25, 22, -11, 9, -3, -10, -6], p.horn, INK, 1.41, 0.88);
        shape([18, 17, 22, -11, 34, -25, 46, 6], p.ridge, INK, 1.36, 0.79);
        hatch(-17, -1, 9, 13, 4, -10, INK, 0.82, 1.13);
        line([-18, -25, 1, -29, 25, -25], IVORY, 2.52);
        line([-17, -21, -4, -14, -10, -9, -6, 0], INK, 1.4);
      },
      roll(0.73, 1.31),
    );
  }
  for (const [x, y, k] of [
    [73, 419, 1.5],
    [143, 434, 0.98],
    [205, 430, 0.74],
    [578, 424, 1.4],
    [648, 407, 1.76],
    [490, 432, 0.83],
  ]) {
    if (kind === 'graphite') {
      at(x, y, 0, () => hatch(-36, -4, 17, 12, 4, -7, p.line, 0.88, 0.97), k);
    } else {
      const detail = kind === 'frost' ? crystals : cluster;
      at(x, y, 0, () => detail(pen, p, roll), k);
    }
  }
  for (let j = 0; j < 33; j++) {
    const x = roll(96, 665),
      y = roll(430, 458);
    at(x, y, 0, () => shape([-6, 0, -3, -5, 2, -7, 8, 0, 3, 3], p.stone, INK, 0.97), roll(0.36, 1.29));
  }
}
