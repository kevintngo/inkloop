import { INK, IVORY } from '../rune/pigment.js';

export function letter(pen, x, y, k, tilt) {
  const { at, shape, hatch, line, oval } = pen;
  at(
    x,
    y,
    tilt,
    () => {
      shape([-21, -13, 22, -14, 21, 13, -22, 14], 'chalk', INK, 1.95);
      shape([-21, 13, -1, -4, 21, 12], 'shell', INK, 1.1);
      hatch(-16, 10, 7, 2.2, 4, 2, INK, 0.7, 0.65);
      shape([-21, -13, [0, 6, 3, 4], 22, -14], IVORY, INK, 1.4);
      line([-18, -10, -1, 1, 18, -11], 'bronze', 0.81);
      oval(0, 3, 5, 4.8, 'crimson', INK, 1.3);
      oval(-1, 2, 3.8, 3.7, 'red', INK, 0.62);
      line([-3, 2, -1, 0, 1, 2], IVORY, 1.4);
    },
    k,
  );
}
export function bubble(pen, x, y, radius) {
  const { at, oval, line, dot } = pen;
  at(
    x,
    y,
    0,
    () => {
      oval(0, 0, 10, 10.5, null, '#315567', 1.26, 0.32);
      line([-8, 3, [-4, 12, 5, 9, 8, 3]], 'turquoise', 1.47);
      line([-4, -7, [-9, -6, -8, -1]], IVORY, 3);
      line([-2, -7, [-5, -8, -7, -4]], '#0c4166', 1);
      dot(5, 5, 1.3, 1.3, IVORY);
    },
    radius / 10,
  );
}
export function submarine(pen, time) {
  const { at, shape, line, oval, hatch, dot, band, seed } = pen;
  const { cos, sin, PI } = Math;
  const rivet = (x, y, k = 1.9) => {
    oval(x, y, k, k, 'brass', INK, 0.94);
    dot(x - 0.45 * k, y - 0.45 * k, k * 0.45, k * 0.39, IVORY);
  };
  seed(1910);

  at(
    -115,
    2,
    0,
    () => {
      shape([-1, 0, [-32, -19, -10, -39, -4, -21], 2, 0], 'brass', INK, 2);
      line([-4, -5, -11, -21], INK, 0.9);
      shape([0, 0, [25, 20, 12, 39, 4, 22], -2, 1], 'ochre', INK, 2);
      line([4, 9, 9, 23], INK, 1.2);
    },
    1,
    0.92 * cos(time * 8),
  );
  seed(1729);
  band(-117, 2, -87, 2, 10, 'iron');
  oval(-115, 2, 5, 6, 'brass', INK, 1.7);
  for (const side of [-1, 1])
    at(
      -73,
      1,
      0,
      () => {
        shape([-21, 10, -27, 42, [-17, 39, 6, 34, 20, 16]], 'navy', INK, 2.3);
        shape([-25, 37, -21, 21, 3, 19, -17, 32], 'blue', INK, 0.9);
        line([-22, 34, -14, 27, -5, 24], IVORY, 1.27);
      },
      1,
      side,
    );
  shape(
    [-33, -58, -33, -92, [-34, -102, -25, -102], -8, -102, -8, -90, -20, -90, -20, -52],
    'brass',
    INK,
    2.2,
  );
  hatch(-31, -82, 4, 15, 2, 1, INK, 0.84, 0.95);
  for (let y of [-86, -72]) shape([-35, y, -18, y - 1, -19, y + 5, -35, y + 5], 'copper', INK, 1.26);
  shape([-14, -103, -4, -107, -4, -87, -14, -90], 'ochre', INK, 1.62);
  oval(-4, -97, 4, 10, 'petrol', INK, 1.8);
  line([-4, -103, -6, -98], IVORY, 2);
  shape([-59, -36, -50, -61, -5, -67, 16, -51, 11, -38], 'crimson', INK, 2);
  shape([-55, -63, -3, -69, 2, -63, -54, -56], 'saffron', INK, 1.8);
  for (let x = -46; x < 2; x += 12) rivet(x, -56 - 0.13 * (x + 46));
  for (let x of [-42, 50]) band(x, 41, x + 3, 67, 11, 'copper');
  shape([-61, 63, 57, 63, 76, 58, 65, 70, -64, 71, -70, 65], 'navy', INK, 2);
  line([-57, 66, 53, 66], 'zinc', 1.8);
  shape(
    [
      -93,
      -19,
      [-62, -40, -27, -60, 16, -56],
      [71, -59, 95, -27, 94, 4],
      [95, 40, 53, 59, 11, 55],
      [-24, 53, -62, 39, -93, 22],
    ],
    'red',
    INK,
    2.9,
    0.87,
  );
  shape(
    [-92, 11, [-55, 24, 11, 42, 93, 5], [92, 37, 56, 60, 8, 55], [-28, 51, -66, 35, -92, 21]],
    'crimson',
    INK,
    1.38,
  );
  shape([-82, 25, [-41, 37, 32, 56, 87, 24], [53, 71, -28, 61, -82, 25]], 'navy', INK, 1.76);
  hatch(-56, 23, 10, 9, 4, 5, INK, 0.93, 1);
  hatch(-20, 39, 15, 7, 4, 7, INK, 0.96, 1.16);
  shape([-97, -19, -84, -25, -81, 27, -97, 20], 'brass', INK, 2);
  line([-94, -16, -93, 14], IVORY, 1.46);
  for (const x of [-73, -69, -65, -61]) line([x, -15, x + 2, 13], INK, 2.3);
  line([-50, -35, [-22, -47, 5, -48]], IVORY, 2.73);
  line([-46, -31, -34, -36], 'ochre', 1.17);
  for (let j = 0; j < 7; j++) rivet(-51 + j * 9, 24 + j * 1.9, 1.43);
  letter(pen, -34, -5, 0.84, -0.14);
  at(32, -7, 0, () => {
    oval(0, 2, 44, 44, 'navy', INK, 2.27);
    oval(0, -1, 44, 43, 'brass', INK, 2.43);
    oval(0, -1, 39, 38, 'ochre', INK, 1.38);
    for (let i = 0; i < 12; i++) rivet(40 * cos((i * PI) / 6), -1 + 40 * sin((i * PI) / 6), 2.38);
    oval(0, -1, 35, 34, 'sea', INK, 2.52);
    shape([-24, 22, [-19, 8, 17, 7, 24, 22], [5, 37, -7, 37, -24, 22]], 'blue', INK, 1.5);
    shape([-19, 12, -12, 25, 4, 20, 16, 24, 21, 9], 'red', INK, 1.3);
    shape(
      [-22, -5, -26, -26, -9, -16, [0, -21, 10, -16], 23, -25, 22, -4, [35, 22, -28, 26, -22, -5]],
      'chalk',
      INK,
      1.96,
    );
    shape([-21, -20, -18, -9, -13, -14], 'blush', INK, 0.91);
    shape([14, -14, 20, -19, 19, -10], 'blush', INK, 0.91);
    for (const x of [-7, 14]) {
      oval(x, -1, 2.9, 4.5, 'sable', INK, 0.8);
      dot(x - 1, -3, 1, 1, IVORY);
    }
    shape([1, 3, 7, 3, 4, 6], 'crimson', INK, 0.84);
    line([-2, 7, [2, 10, 4, 6], [7, 10, 10, 7]], INK, 1.12);
    for (const sign of [-1, 1])
      for (let j = 0; j < 3; j++)
        line([sign * 15, 4 + j * 2, sign * (29 - j * 2), 1 + 6 * j], INK, 1.18);
    at(-4, -16, -0.19, () => {
      shape([-13, 1, -20, -8, [-6, -18, 11, -15, 19, -10], 13, 0], 'navy', INK, 1.64);
      shape([-15, -3, 14, -4, 22, -1, 12, 3, -13, 1], 'sable', INK, 1.26);
      line([-14, -3, 13, -4], 'ochre', 1.55);
      rivet(1, -8, 3.12);
    });
    line([-30, -14, [-26, -28, -15, -31]], IVORY, 2.55);
    line([-29, -7, -29, -10], IVORY, 1.45);
  });
  shape([87, -16, 101, -16, 102, 12, 89, 12], 'sable', INK, 2);
  oval(101, -2, 5, 14, 'saffron', INK, 1.84);
  line([100, -10, 100, 1], IVORY, 2.37);
  for (let j = -1; j <= 1; j++) line([111, j * 6, 124 + 4 * cos(j * 2), j * 12], 'bronze', 1.76);
}
