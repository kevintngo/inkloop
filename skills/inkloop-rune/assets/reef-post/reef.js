import { INK, IVORY } from '../rune/pigment.js';
import { seeded } from '../rune/random.js';
import { bubble } from './submarine.js';
export function reef(pen, { width, height, portrait }) {
  const { at, shape, line, oval, hatch, dot, band } = pen;
  const { cos, sin, PI } = Math;
  const roll = seeded('seabed');
  const rivet = (x, y, k = 1.9) => {
    oval(x, y, k, k, 'brass', INK, 0.94);
    dot(x - 0.45 * k, y - 0.45 * k, k * 0.45, k * 0.39, IVORY);
  };
  function kelp(x, y, size, lean) {
    at(
      x,
      y,
      lean,
      () => {
        for (let j = -3; j <= 3; j++) {
          at(
            j * 2,
            0,
            j * 0.27 + roll(-0.15, 0.15),
            () => {
              const a = roll(-28, 26);
              shape(
                [
                  0,
                  0,
                  [-36, -65, a, -59, a, -120],
                  [a + 30, -87, 2, -59, 8, -37],
                  [14, -27, 9, -10, 0, 0],
                ],
                ['alga', 'petrol', 'sea', 'jadeite'][Math.abs(j)],
                INK,
                1.77,
              );
              line([1, -4, [-18, -53, a + 7, -61, a, -109]], j % 2 ? '#8dc7aa' : '#eed489', 1.5);
            },
            roll(0.58, 1.05),
            roll(0.59, 1.3) - 0.088 * Math.abs(j),
          );
        }
      },
      size,
    );
  }
  function coral(x, y, k, flip) {
    at(
      x,
      y,
      0,
      () => {
        const limbs = [
          [0, 7, -9, -39, 2, -51, -2, -87],
          [-7, -40, -29, -47, -29, -66, -41, -73],
          [-26, -47, -48, -54, -51, -65],
          [0, -52, 17, -69, 15, -92],
          [2, -21, 33, -43, 33, -67],
          [28, -41, 48, -50, 52, -62],
          [-3, -70, -14, -78, -15, -94],
          [1, -16, -27, -25, -38, -33],
        ];
        for (const [color, w] of [
          [INK, 9],
          ['carmine', 6.4],
          ['red', 3.7],
        ])
          for (const a of limbs) line(a, color, w, 0.99, 0.75);
        for (const a of limbs)
          line(
            a.map((q, i) => q - (i % 2 ? 0 : 1.8)),
            IVORY,
            1,
            0.78,
            0.76,
          );
        for (let i = 0; i < 21; i++)
          dot(roll(-50, 47), roll(-105, -16), roll(0.69, 2.07), 1.25, 'carmine');
      },
      k * flip,
      k,
    );
  }
  function rocks(x, y, z, n) {
    at(
      x,
      y,
      0,
      () => {
        for (let j = 0; j < 12; j++) {
          const a = roll(-115, 92),
            b = roll(0, 17);
          line([a, b, a + roll(6, 67), b + roll(-3, 1)], INK, roll(0.54, 1.69), 0.75, 0.94);
        }
        for (let i = 0; i < n; i++) {
          at(
            roll(-86, 86),
            roll(-6, 6),
            roll(-0.16, 0.12),
            () => {
              shape(
                [-22, 4, -17, -8, -5, -16, 11, -13, 22, -3, 18, 5, -2, 7],
                ['iron', 'zinc', 'flax', 'ash'][i % 4],
                INK,
                1.62,
                0.7,
              );
              shape([-17, -8, -5, -16, 11, -13, 3, -6, -12, -4], 'chalk', INK, 0.88);
              hatch(7, -5, 4, 7, 3, -5, INK, 0.93, 1.1);
            },
            roll(0.36, 1.18),
          );
        }
      },
      z,
    );
  }
  function anchor() {
    oval(0, -98, 16, 16, 'smoke', INK, 2.4);
    oval(0, -98, 9, 9, 'chalk', INK, 1.7);
    shape(
      [
        -7,
        -84,
        -4,
        -8,
        [-21, -8, -38, -25],
        -25,
        -25,
        -54,
        -46,
        -55,
        -15,
        -48,
        -20,
        [-38, 1, 1, 14],
        [35, 3, 48, -22],
        55,
        -15,
        54,
        -46,
        27,
        -25,
        38,
        -25,
        [19, -7, 5, -8],
        7,
        -84,
      ],
      'navy',
      INK,
      2.3,
    );
    line([-3, -80, 0, -4, [-25, -5, -42, -23]], 'zinc', 2.1);
    line([4, 3, [38, -13, 45, -31]], 'cobalt', 2);
    band(-37, -65, 37, -65, 12, 'copper');
    for (let x of [-32, 32]) rivet(x, -65, 5);
    for (let j = 0; j < 4; j++) band(-9, -56 + j * 6, 10, -50 + j * 6, 5, 'brass');
    const rope = [-7, -53, [-69, -22, 65, -31, 21, 7], [8, 24, -43, 9, -55, 28]];
    line(rope, INK, 6);
    line(rope, 'brass', 3.5);
    line(rope, IVORY, 0.9);
  }
  function starfish(x, y, k) {
    at(
      x,
      y,
      -0.24,
      () => {
        const a = [];
        for (let j = 0; j < 10; j++) {
          const z = j % 2 ? 7 : 21;
          a.push(sin((j * PI) / 5) * z, -cos((j * PI) / 5) * z);
        }
        shape(a, 'ember', INK, 1.64);
        for (let j = 0; j < 5; j++)
          at(0, 0, (2 * j * PI) / 5, () => {
            line([0, -3, -1, -15], 'ochre', 1.58);
            dot(-1, -7, 1.45, 1.54, IVORY);
          });
      },
      k,
    );
  }
  const scale = Math.min(width / 1000, height / 510);
  pen.seed('currents');
  for (let i = 0; i < 15; i++) {
    const x = roll(0, width),
      y = roll(0, height);
    for (let j = 0; j < 4; j++) {
      const start = x + roll(-25, 15),
        top = y + roll(-6, 9),
        w = roll(11, 51);
      line(
        [start, top, [start + 12, top - 4, start + w - 4, top + 2, start + w, top - 2]],
        j % 2 ? '#577c83' : '#9d8662',
        roll(0.41, 1.07),
        0.8,
        0.9,
      );
    }
  }
  at(
    0,
    height,
    0,
    () => {
      kelp(40, -38, 1.32, -0.11);
      coral(106, -43, 1, 1);
      kelp(146, -36, 0.54, 0.05);
      rocks(58, -27, 1.39, 15);
      starfish(102, -36, 1.12);
    },
    portrait ? 0.8 : scale,
  );
  at(
    width,
    height,
    0,
    () => {
      rocks(-125, -22, 1.52, 12);
      kelp(-53, -48, 1.43, 0.06);
      coral(-24, -29, 1, -1);
      kelp(-187, -44, 0.72, -0.2);
      at(-129, -66, 0.23, anchor, 1.25);
      coral(-77, -43, 0.86, 1);
      rocks(-145, -31, 0.98, 10);
      starfish(-180, -42, 1.15);
    },
    portrait ? 0.84 : scale,
  );
  for (let j = 0; j < 19; j++) {
    const x = roll(0.21, 0.71) * width,
      y = height - roll(7, 57);
    oval(x, y, roll(1, 4), roll(0.7, 2), 'iron', INK, 0.61);
    line([x + 3, y + 3, x + 13, y + 2], '#ac805a', 0.64);
  }
  for (const [x, y] of [
    [0.08, 0.46],
    [0.13, 0.21],
    [0.87, 0.55],
    [0.48, 0.76],
    [0.72, 0.17],
    [0.97, 0.16],
    [0.36, 0.34],
  ]) {
    for (let j = 0; j < 3; j++)
      bubble(pen, x * width + roll(-16, 16), y * height - j * 21, roll(2.6, 9.8));
  }
}
