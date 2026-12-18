import { INK, IVORY } from '../rune/pigment.js';
import { seeded } from '../rune/random.js';

const sandstone = '#7c5941';

function rose(pen, size) {
  const { shape, line, at } = pen;
  at(
    0,
    0,
    0,
    () => {
      shape(
        [-13, -1, -8, -11, 0, -10, 5, -14, 12, -7, 11, 3, 5, 12, -7, 10, -14, 5],
        'crimson',
        INK,
        1.9,
      );
      shape([-9, 1, -6, -8, 5, -8, 9, -1, 5, 7, -4, 9], 'red', INK, 1.3);
      line([-10, -3, 1, 3, 5, -2, 1, -5, -4, -3, -1, 0], INK, 1.5);
      line([-6, 0, -2, 7, 6, 2, 9, -4], INK, 1.31);
      line([-9, -5, -6, -8, 0, -8], 'apricot', 1.36);
    },
    size,
  );
}

function leaf(pen, color) {
  pen.shape([0, 0, -6, -11, [-9, -20, -2, -22], 3, -30, 8, -15, 6, -7], color, INK, 1.5);
  pen.line([1, -3, 2, -19], 'celadon', 1.4);
  pen.line([1, -12, 6, -17], INK, 0.89);
  pen.line([2, -15, -3, -19], INK, 0.84);
}

function sprig(pen, x, y, angle, size, flower) {
  pen.at(
    x,
    y,
    angle,
    () => {
      for (let j = -2; j < 3; j++)
        pen.at(0, 0, j * 0.57, () => leaf(pen, j % 2 ? 'alga' : 'petrol'), j % 2 ? 0.9 : 0.76);
      if (flower) pen.at(-1, -7, -0.18, () => rose(pen, 1.09));
    },
    size,
  );
}

function thorn(pen, roll, length) {
  const { shape, line, at } = pen;
  let last = 0;
  for (let i = 0; i < length; i++) {
    const x = roll(-22, 27),
      y = -i * 45,
      w = 8 - i * 0.64,
      side = i % 2 ? -1 : 1;
    shape([last - w, y + 6, last + w, y, x + w * 0.8, y - 48, x - w * 0.7, y - 45], 'wood', INK, 2.2);
    line([last - 2, y - 1, x - 2, y - 42], 'tawny', 1.45);
    line([last + 4, y - 5, x + 4, y - 44], INK, 1.32);
    at(
      x,
      y - 44,
      0,
      () => {
        shape(
          [1, 4, 17, -7, 32, -26, 27, -11, 40, -15, 21, -1, 18, 9, 12, 2, 2, 11],
          'wood',
          INK,
          1.83,
        );
        shape([-4, 8, -18, -8, -5, -4], 'sable', INK, 1.29);
        if (i % 2 === 0) sprig(pen, 25, -10, 0.52, 0.79, true);
        else at(31, -18, 0.72, () => leaf(pen, 'pine'), 0.78);
      },
      side,
      1,
    );
    last = x;
  }
  sprig(pen, last, -length * 45, 0.23, 0.92, true);
}

function crag(pen, roll) {
  const { shape, line, hatch } = pen;
  const peak = roll(-25, -12);
  shape([-25, 1, -17, peak + 6, -6, peak, 16, peak + 4, 23, -3, 18, 4, -12, 6], 'iron', INK, 1.84);
  shape(
    [-17, peak + 6, -5, peak, 16, peak + 4, 7, peak * 0.5, -10, peak * 0.5 + 1],
    'chalk',
    INK,
    0.94,
  );
  line([6, peak * 0.5, 2, 2, 19, 1], INK, 1.42);
  hatch(12, peak * 0.5, 4, 7, 2.5, -4, INK, 0.79, 0.9);
}

function bank(pen, seed, branches) {
  const roll = seeded(seed);
  pen.seed(seed);
  for (let j = 0; j < 11; j++) {
    const x = roll(-35, 46),
      y = roll(0, 13);
    pen.line([x, y, x + roll(18, 65), y + roll(-3, 3)], sandstone, roll(0.52, 1.6), 0.76, 0.9);
  }
  pen.at(8, -3, -0.08, () => thorn(pen, roll, branches), 1.12);
  pen.at(35, -3, 0.57, () => thorn(pen, roll, 2), 0.72);
  for (let i = 0; i < 6; i++)
    pen.at(roll(-42, 70), roll(-7, 3), roll(-0.17, 0.21), () => crag(pen, roll), roll(0.68, 1.27));
  sprig(pen, 48, -2, 0.35, 1.22, true);
  sprig(pen, 74, 6, 1.04, 0.89, false);
  sprig(pen, 15, 6, -0.64, 0.97, true);
}

export function garden(pen, { width, height, portrait }) {
  const size = Math.min(width / 1000, height / 510);
  const roll = seeded('rose beds');
  pen.seed(761);
  for (let i = 0; i < Math.ceil((width * height) / 5100); i++) {
    const x = roll(-12, width + 12),
      y = roll(0, height);
    const hue = roll() < 0.3 ? '#678379' : '#997652';
    for (let j = 0; j < 4; j++) {
      const u = x + roll(-10, 12),
        v = y + roll(-3, 4);
      pen.line([u, v, u + roll(2, 12), v + roll(-2, 2)], hue, roll(0.6, 1.25), 0.51, 0.78);
    }
    if (i % 6 === 0) pen.at(x, y, roll(-1.4, 1.4), () => leaf(pen, i % 4 ? 'moss' : 'alga'), 0.36);
  }
  for (const side of [-1, 1]) {
    const edge = side === 1 ? 0 : width;
    pen.at(
      edge + side * 23 * size,
      height - 18 * size,
      0.05,
      () => bank(pen, side + 14, side === 1 ? 5 : 3),
      side * size,
      size,
    );
    pen.at(
      edge - side * 30 * size,
      23 * size,
      side * 2.52,
      () => bank(pen, side + 4, side === 1 ? 3 : 5),
      -side * 0.87 * size,
      0.87 * size,
    );
    if (portrait)
      pen.at(edge + side * 12, height * 0.61, 0, () => bank(pen, side + 24, 6), side * 0.51, 0.65);
  }
}

export function arch(pen, open) {
  const { shape, line, hatch, oval, at, band } = pen;
  pen.seed('arch');
  shape(
    [-39, 1, -39, -59, -20, -85, 0, -98, 22, -85, 39, -59, 39, 1],
    open ? 'ochre' : 'ash',
    INK,
    2.56,
  );
  if (open) {
    shape([-29, -1, -29, -52, -14, -75, 0, -81, 15, -69, 27, -55, 28, 1], 'saffron', 'bronze', 2.1);
    shape([0, -62, 5, -38, 14, -32, 5, -27, 0, -11, -5, -27, -14, -32, -5, -38], IVORY, 'bronze', 1.64);
  } else {
    for (let j = -2; j <= 2; j++) band(j * 10, -64 + Math.abs(j) * 6, j * 10, 0, 4.6, 'sable');
    line([-28, -22, 28, -22], INK, 5);
    oval(0, -28, 9, 11, 'brass', INK, 2.2);
    oval(0, -28, 5, 6, 'ash', INK, 1.27);
    shape([-13, -25, 12, -25, 13, -8, -12, -8], 'ochre', INK, 1.86);
    oval(0, -19, 3, 3, 'sable', INK, 1);
    line([0, -19, 0, -12], INK, 2.74);
  }
  for (const side of [-1, 1]) {
    at(
      0,
      0,
      0,
      () => {
        for (let y = -20; y >= -65; y -= 21) {
          shape([25, y, 43, y - 3, 44, y + 19, 25, y + 18], 'iron', INK, 1.65);
          line([27, y + 15, 27, y + 2, 41, y], IVORY, 2);
          hatch(35, y + 9, 4, 7, 2, -3, INK, 0.83, 1.06);
        }
        shape([21, -58, 6, -75, 9, -90, 27, -82, 34, -72, 46, -65, 41, -52, 25, -53], 'flax', INK, 2.1);
        line([21, -58, 28, -80, 13, -86], INK, 1.8);
        line([32, -54, 41, -67], INK, 1.47);
        shape([20, -9, 46, -10, 50, 4, 19, 3], 'chalk', INK, 1.8);
        line([35, -8, 34, 2], INK, 1.4);
        sprig(pen, 42, -2, side * 0.37, 0.77, true);
        sprig(pen, 34, -58, 0.36, 0.59, false);
      },
      side,
      1,
    );
  }
  shape([-14, -88, 0, -100, 16, -88, 8, -68, -7, -67], 'chalk', INK, 2.1);
  at(0, -84, 0, () => rose(pen, 0.8));
}

export function steppingStone(pen, index, available, spent) {
  const { shape, line, hatch, oval } = pen;
  pen.seed(index + 208);
  const rand = seeded(index + 125);
  const rise = rand(-3, 2);
  for (let i = 0; i < 8; i++) {
    const x = rand(-48, 20),
      y = rand(8, 19);
    line([x, y, x + rand(19, 48), y + rand(-2, 3)], sandstone, 0.92, 0.66, 0.91);
  }
  if (spent) {
    for (let j = 0; j < 3; j++)
      oval(rand(-6, 6), 0, 21 + 11 * j, 6 + 4 * j, null, '#797064', 1.19, 0.7);
    line([-8, -5, 7, 6], INK, 1.88);
    line([-8, 6, 7, -6], INK, 1.88);
    return;
  }
  const key = available ? '#07566a' : INK;
  shape(
    [-44, 0, -23, -10, 37, -4, 45, 0, 41, 11, 20, 18, -21, 17, -42, 11],
    available ? 'sea' : 'iron',
    key,
    1.95,
  );
  hatch(13, 10, 9, 6, 3, -4, INK, 0.86, 1.05);
  shape(
    [-44, 0, -36, -10, -12, -16, 17, -14 + rise, 39, -8, 45, 1, 26, 10, 6, 13, -22, 10],
    available ? 'celadon' : 'chalk',
    key,
    available ? 2.65 : 1.91,
    0.71,
  );
  line([-40, -1, -22, 7, 12, 9], IVORY, 2.22);
  line([-28, -11, -19, -6, -22, -3, -14, 0], sandstone, 1.12);
  line([27, 8, 21, 4, 25, 0], sandstone, 1.02);
  if (available) {
    shape([-7, 0, 0, -7, 8, 0, 0, 6], 'turquoise', key, 1.88);
    line([-51, -5, -59, -10], key, 2.14);
    line([50, -4, 58, -10], key, 2.14);
  }
}
