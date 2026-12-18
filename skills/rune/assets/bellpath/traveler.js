import { INK, IVORY } from '../rune/pigment.js';

export function mouse(pen, time = 0, stride = 0) {
  const { at, shape, line, oval, dot, band, hatch } = pen;
  pen.seed('keeper');
  const wave = Math.sin(time * 3.2);
  const tail = [-8, -17, [-40, -5, -43, -28, -61, -20], [-77, -12, -59, -6, -56, -15]];
  line(tail, INK, 4);
  line(tail, 'blush', 1.9);
  shape(
    [-18, -40, [-19, -27, -27, -21, -39, -15], -28, -13, -31, -6, -22, -11, -16, -7, 5, -15, 9, -37],
    'crimson',
    INK,
    2.3,
  );
  hatch(-24, -20, 5, 7, 3, -5, INK, 0.84, 1);
  for (const side of [-1, 1]) {
    at(9 * side + 6 * side * stride, -6 - Math.max(0, -stride * side * 5), side * stride * 0.32, () => {
      shape([-6, -13, 5, -12, 6, -3, 10, -2, 11, 3, 5, 5, -7, 4], 'wood', INK, 2);
      line([-5, -7, 4, -6], 'brass', 2);
      line([-5, 1, 6, 2], 'sable', 1.6);
    });
  }
  at(0, -3 + wave * 0.6 - Math.abs(stride) * 2, 0, () => {
    shape([-19, -34, -3, -47, 15, -36, 19, -10, 9, -5, 2, -10, -4, -5, -20, -10], 'navy', INK, 2.3);
    shape([-14, -41, -1, -44, 12, -32, 6, -15, -14, -22], 'blue', INK, 1.4);
    hatch(-13, -24, 5, 9, 4, -4, 'inkblue', 0.86, 1.2);
    line([-18, -13, -6, -9, 1, -14, 9, -10, 17, -13], 'saffron', 1.6);
    band(-11, -39, 9, -13, 5, 'brass');
    band(-18, -20, 16, -20, 5, 'wood');
    shape([-5, -24, 4, -24, 5, -17, -4, -17], 'brass', INK, 1);
    dot(0, -21, 1.8, 1.2);
    at(-19, -19, 0.18, () => {
      shape([-10, -7, 9, -6, 10, 8, -8, 9], 'wood', INK, 1.76);
      shape([-11, -9, 9, -9, 7, -2, -3, 0, -10, -2], 'tawny', INK, 1.1);
      oval(0, -2, 2.4, 2.4, 'ochre', INK, 1);
      line([-7, 2, -7, 6, 6, 6], 'apricot', 0.88);
    });
    at(22, -27, 0.08 + stride * 0.23, () => {
      band(6, 24, 7, -33, 5, 'wood');
      line([5, 17, 6, -24], 'brass', 1);
      for (const h of [-27, -22, 19]) band(3, h, 11, h, 3.2, 'brass');
      shape([0, -35, 7, -48, 15, -35, 7, -25], 'saffron', INK, 1.9);
      shape([3, -35, 7, -42, 11, -35, 7, -30], 'red', INK, 1);
      line([5, -36, 7, -39], IVORY, 1.44);
      band(-10, -4, 3, 2, 10, 'blue');
      oval(6, 1, 6, 5.6, 'chalk', INK, 1.85);
      line([3, -2, 10, -1], INK, 1);
    });
    at(-12, -37, 0.08 * wave, () => {
      shape(
        [0, 1, [-21, -14, -33, -2, -48 + wave, -13], -41, -1, -47, 3, [-23, 6, -13, 1, 1, 9]],
        'red',
        INK,
        2,
      );
      line([-38, -5, -34, 2, -31, 1, -35, -4], 'saffron', 1.34);
      line([-26, -4, -8, 1], 'crimson', 2);
    });
    at(0, -61, -0.038 + wave * 0.029, () => {
      for (const side of [-1, 1]) {
        at(
          side * 20,
          -13,
          side * 0.29,
          () => {
            oval(0, 0, 16, 17, 'chalk', INK, 2.15, 0.72);
            oval(0.7, 1.3, 11, 12, 'blush', INK, 1.21);
            hatch(-6, 0, 4, 5, 3, 3, 'crimson', 0.6);
            line([-9, -4, [-6, -10, 1, -8]], IVORY, 1.6);
          },
          side,
          1,
        );
      }
      shape(
        [
          -24,
          0,
          [-22, -17, -11, -20, -4, -20],
          -1,
          -25,
          3,
          -20,
          9,
          -24,
          9,
          -18,
          [20, -15, 24, -7, 25, 4],
          29,
          8,
          24,
          10,
          26,
          15,
          16,
          14,
          [7, 23, -11, 21, -17, 15],
          -26,
          15,
          -22,
          10,
          -29,
          9,
          -24,
          5,
        ],
        'chalk',
        INK,
        2.2,
      );
      shape([-18, -6, [-9, -20, 4, -17, 6, -11], 0, -5, -6, -8, -11, -3], 'flax', null);
      hatch(-21, 5, 4, 5, 2.3, 3, 'wood', 0.65);
      for (const x of [-8, 15]) {
        if (Math.cos(time * 1.9 + 2) > 0.995) line([x - 3, -1, x + 3, -1], INK, 2.3);
        else {
          oval(x, 0, 3.4, 5.6, 'sable', INK, 1.07);
          dot(x - 1, -2, 1.44, 1.6, IVORY);
        }
        oval(x, 7, 4, 1.9, 'blush', null);
      }
      shape([0.9, 5, 9, 5, 6, 9, 4, 9], 'sable', INK, 1);
      line([0, 10, [4, 14, 5, 9], [7, 13, 11, 9]], INK, 1.17);
      for (const side of [-1, 1]) {
        line([side * 17, 7, side * 36, 4], INK, 0.98);
        line([side * 18, 10, side * 33, 13], INK, 1.09);
      }
    });
    shape(
      [-20, -47, [-6, -40, 10, -42, 19, -46], 18, -37, [4, -31, -14, -32, -22, -40]],
      'red',
      INK,
      2,
    );
    line([-15, -42, -6, -38, 4, -38], 'apricot', 1.2);
    oval(-8, -35, 5, 5, 'ochre', INK, 1.45);
    dot(-9, -36, 1.6, 1.5, IVORY);
  });
}

export function bell(pen, angle = 0) {
  const { at, shape, line, dot, oval, hatch } = pen;
  pen.seed('bell');
  at(0, -58, angle, () => {
    oval(0, 0, 6, 8, 'ochre', INK, 1.7);
    oval(0, 0, 2, 4, IVORY, INK, 0.86);
    oval(0, 40, 6, 6, 'bronze', INK, 1.95);
    shape(
      [-23, 37, [-12, 30, -20, 7, 0, 5], [20, 6, 12, 29, 23, 37], [9, 43, -8, 42, -23, 37]],
      'ochre',
      INK,
      2.38,
    );
    shape([-4, 7, [-13, 14, -7, 24, -15, 33], -4, 34, [1, 22, -4, 20, 3, 7]], 'saffron', null);
    hatch(7, 20, 4, 11, 2.6, 2, 'wood', 0.81, 1.09);
    line([-14, 16, [0, 19, 14, 15]], INK, 1.3);
    line([-17, 30, [0, 34, 17, 29]], 'bronze', 2.5);
    line([-20, 34, [2, 39, 19, 34]], INK, 1.52);
    line([-10, 26, -9, 20], IVORY, 2.41);
    dot(-5, 12, 2, 1.56, IVORY);
    shape([-21, -12, -7, -10, -1, -4, 15, -14, 18, -4, 9, 2, -1, 0, -13, 4, -17, -1], 'red', INK, 1.87);
    line([-13, -6, -2, -1, 10, -6], 'blush', 1.4);
    oval(-1, -2, 5, 4, 'crimson', INK, 1.3);
  });
  for (const side of [-1, 1]) {
    at(
      0,
      -42,
      0,
      () => {
        line([22, -7, 30, -12], 'bronze', 1.98);
        line([23, 0, 33, 2], INK, 1.28);
      },
      side,
      1,
    );
  }
}
