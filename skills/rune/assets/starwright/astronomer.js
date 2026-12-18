import { INK, IVORY } from '../rune/pigment.js';
import { layout, ready, pitch } from './rules.js';
import { star, gear } from './lens.js';

function pedestal(p) {
  p.seed('pedestal');
  p.band(67, 8, 42, 159, 21, 'wood');
  p.band(12, 117, 139, 117, 10, 'bronze');
  for (const s of [-1, 1])
    p.at(
      69,
      26,
      0,
      () => {
        p.shape([-11, 0, 10, 0, 102, 152, 86, 156], 'wood', INK, 2.7);
        p.line([7, 11, 89, 151], 'brass', 4);
        p.shape([70, 134, 88, 123, 110, 151, 88, 162], 'brass', INK, 2.6);
        p.hatch(87, 139, 4, 12, 3, 5);
        p.dot(90, 136, 3);
        p.shape([35, 74, 55, 61, 61, 72, 41, 85], 'bronze', INK, 2.1);
        p.line([39, 75, 54, 66], IVORY, 1.9);
      },
      s,
      1,
    );
  p.shape([28, -15, 107, -15, 92, 43, 83, 58, 49, 58, 36, 46], 'brass', INK, 3.2);
  p.hatch(73, 32, 6, 18, 3, -6);
  p.line([38, 12, 46, 46, 56, 49], IVORY, 2.3);
}

function telescope(p, angle) {
  p.at(64, -14, angle, () => {
    p.seed('scope');
    p.shape([-130, -17, -129, 16, -27, 21, -27, -23], 'bronze', INK, 2.5);
    p.shape([-144, -12, -116, -13, -117, 14, -144, 12], 'smoke', INK, 2);
    p.oval(-143, 0, 6, 13, 'inkblue', INK, 2.5);
    p.line([-137, -8, -119, -9], IVORY, 1.8);
    for (let x = -114; x < -57; x += 9) p.line([x, -16, x, 17], INK, 1.6);
    p.shape([-101, -24, 56, -31, 59, 33, -101, 24], 'petrol', INK, 3);
    p.shape([-99, 10, 57, 12, 55, 33, -97, 23], 'inkblue', null);
    p.line([-91, -17, -34, -21], IVORY, 2.4);
    p.shape([7, -36, 150, -50, 150, 49, 7, 35], 'sea', INK, 3.4);
    p.shape([14, 14, 151, 23, 150, 49, 15, 35], 'navy', null);
    p.hatch(47, 17, 13, 15, 6, -10, INK, 0.67, 1.4);
    p.line([22, -28, [71, -34, 119, -37]], IVORY, 2.8);
    p.line([71, -30, 96, -32], IVORY, 1.5);
    p.line([24, 26, 117, 35], 'brass', 3.2);
    for (const [x, h, w] of [
      [-100, 27, 15],
      [-53, 30, 13],
      [1, 40, 17],
      [112, 52, 13],
      [137, 57, 20],
    ]) {
      p.shape(
        [x, -h, x + w, -h - 1, [x + w - 8, 0, x + w, h + 1], x, h, [x - 10, 4, x, -h]],
        'brass',
        INK,
        2.5,
      );
      p.line([x + 2, -h + 6, x + w - 3, -h + 6], IVORY, 2.1);
      p.line([x + 1, h - 8, x + w - 4, h - 8], 'bronze', 3.5);
      p.dot(x + w / 2 - 4, 4, 2.3);
    }
    p.shape([30, -42, 38, -59, 85, -60, 90, -46], 'bronze', INK, 2.2);
    p.band(18, -62, 99, -65, 13, 'brass');
    p.oval(99, -65, 3, 9, 'turquoise', INK, 2.1);
    p.oval(155, 0, 18, 58, 'ochre', INK, 3.6);
    p.oval(158, -1, 12, 49, 'petrol', INK, 2.5);
    p.oval(160, -8, 7, 33, 'turquoise', null);
    p.line([163, -31, [155, -15, 158, 10]], IVORY, 3);
    p.line([160, 15, 161, 21], IVORY, 2.4);
    star(p, 63, -3, 21, 'ochre', INK);
    for (const s of [-1, 1]) {
      p.line([63 + 19 * s, -3, 63 + 34 * s, -4], 'brass', 2.1);
      p.dot(63 + 27 * s, -4, 3, 3, IVORY);
    }
  });
}

function face(p, time, won) {
  p.at(-123, -19, won ? -0.13 : -0.05 + Math.sin(time * 1.7) * 0.025, () => {
    p.seed('astronomer');
    p.shape(
      [-56, 16, [-86, -15, -59, -75, -6, -79], [43, -93, 64, -46, 51, -8], 40, 30, -24, 56],
      'sable',
      INK,
      3,
    );
    p.shape(
      [-40, -31, 31, -53, [47, -37, 47, -15], 58, -3, 44, 2, [43, 30, 22, 38], -18, 37, -41, 20],
      'apricot',
      INK,
      2.7,
    );
    p.oval(-39, 4, 13, 16, 'apricot', INK, 2.5);
    p.line([-43, -1, [-37, -4, -34, 7, -40, 9]], INK, 1.5);
    p.dot(-43, 17, 4, 5, 'ochre');
    p.shape(
      [
        -59,
        4,
        [-78, -45, -29, -69],
        [23, -101, 47, -51],
        [38, -32, 20, -29, 11, -40],
        [-2, -18, -25, -21],
        [-22, -5, -34, 1],
        -45,
        -11,
        -49,
        15,
      ],
      'chalk',
      INK,
      2.9,
    );
    p.shape(
      [
        -60,
        -13,
        [-54, 16, -36, 12],
        [-21, 22, -43, 36, -33, 45],
        -60,
        37,
        -52,
        30,
        [-76, 26, -60, -13],
      ],
      'iron',
      INK,
      2.5,
    );
    p.line([-40, -20, [-12, -25, -10, -45]], '#6d4c45', 1.7);
    p.hatch(-36, -36, 5, 8, 4, -4);
    p.line([-24, 1, 1, -7, 28, -12], INK, 3);
    for (const [x, y, r] of [
      [40, -11, 14],
      [8, -7, 20],
    ]) {
      p.oval(x, y, r, r, 'brass', INK, 2.3);
      p.oval(x, y, r - 4, r - 4, 'chalk', INK, 1.7);
      p.dot(x + 5, y - 2, r * 0.37, r * 0.45, 'inkblue');
      p.dot(x + 7, y - 6, 2, 2, IVORY);
      p.line([x - r * 0.62, y - 2, x - 3, y - r * 0.55], IVORY, 2.8);
    }
    p.hatch(-6, 15, 4, 5, 3, -3, '#9e4033', 0.74, 1.4);
    p.line(won ? [18, 19, [28, 27, 36, 14]] : [22, 20, [27, 22, 33, 18]], INK, 1.9);
    p.shape(
      [
        -84,
        -26,
        [-35, -63, 32, -51],
        57,
        -55,
        [3, -94, -66, -109, -89, -92],
        -78,
        -73,
        -97,
        -55,
        -65,
        -54,
      ],
      'mulberry',
      INK,
      3.1,
    );
    p.shape([-88, -86, -48, -79, -58, -59, -96, -55, -78, -73], 'raisin', null);
    p.shape([-76, -37, [-15, -81, 56, -55], 60, -46, [2, -63, -77, -24]], 'brass', INK, 2.7);
    p.hatch(-37, -79, 6, 14, 4, -5, INK, 0.7, 1);
    star(p, -19, -62, 16, 'ochre');
    p.line([-84, -84, -82, -108, -99, -125], 'bronze', 2.6);
    p.line([-81, -82, [-69, -97, -42, -93]], '#e49e82', 1.9);
    p.dot(-58, -80, 2, 2, 'ochre');
    p.dot(-47, -73, 1.5, 1.5, IVORY);
    star(p, -99, -125, 12);
  });
}
function robe(p) {
  p.seed('robe');
  p.shape([-160, 126, -108, 129, -92, 183, -117, 193, -174, 186, -195, 182], 'raisin', INK, 3);
  for (const x of [-150, -89]) {
    p.shape(
      [x - 19, 147, x + 10, 150, x + 12, 172, [x + 42, 176, x + 37, 189], x - 17, 190],
      'wood',
      INK,
      2.5,
    );
    p.line([x - 14, 185, x + 31, 184], 'brass', 3);
  }
  p.shape(
    [
      -150,
      9,
      [-192, 37, -182, 97, -214, 155],
      -172,
      143,
      -168,
      159,
      -139,
      151,
      -115,
      166,
      -72,
      153,
      -39,
      151,
      [-75, 83, -71, 36],
      -109,
      7,
    ],
    'mulberry',
    INK,
    3.4,
  );
  p.shape(
    [-154, 62, -156, 109, -178, 140, -168, 116, -211, 153, [-184, 100, -178, 57]],
    'raisin',
    null,
  );
  p.shape([-93, 29, -96, 145, -56, 147, -76, 114], 'raisin', INK, 2.3);
  p.line([-200, 141, -168, 130, -164, 145, -136, 138, -113, 153, -73, 141], 'brass', 3.7);
  p.line([-165, 115, -148, 73, -142, 116], INK, 1.9);
  p.hatch(-140, 115, 6, 18, 4, 5);
  p.shape([-160, 14, -145, -1, -89, 12, -76, 28, -126, 56, -173, 31], 'sea', INK, 2.7);
  p.line([-165, 21, -125, 44, -85, 23], IVORY, 2);
  p.line([-159, 85, [-173, 108, -182, 119]], '#d97876', 2);
  for (const [x, y, r] of [
    [-153, 111, 8],
    [-129, 129, 6],
    [-166, 125, 4],
  ]) {
    star(p, x, y, r, 'ochre', null);
  }
  p.line([-153, 111, -129, 129, -166, 125, -153, 111], '#efba63', 0.97, 0.68);
  star(p, -124, 42, 13, 'ochre');
}
function crank(p, state, pulse) {
  const a = -0.46 + state.dir * 0.19 * pulse;
  const x = 56 - 92 * Math.cos(a),
    y = 18 - 92 * Math.sin(a);
  p.seed('wrench');
  p.at(56, 18, a, () => {
    p.shape(
      [-116, -7, -114, 8, -17, 8, [-3, 28, 23, 14], 7, 8, 4, -9, 22, -16, [-3, -28, -16, -7]],
      'iron',
      INK,
      2.7,
    );
    p.line([-99, -3, -26, -3], IVORY, 2.2);
    p.dot(-107, 0, 3.5);
  });
  p.shape(
    [-137, 62, [-128, 102, -95, 105], x - 9, y + 30, x - 21, y - 16, -99, 54, [-123, 31, -137, 62]],
    'sea',
    INK,
    2.8,
  );
  p.shape([-132, 78, -99, 91, x - 20, y + 15, x - 8, y + 29, -94, 104], 'inkblue', null);
  p.line([-119, 56, -96, 68, x - 28, y - 5], IVORY, 2.1);
  p.hatch(-108, 79, 6, 14, 4, 6);
  p.band(x - 16, y - 16, x - 5, y + 29, 14, 'brass');
  p.oval(x, y, 16, 16, 'apricot', INK, 2.4);
  p.shape(
    [x - 13, y - 7, [x - 17, y - 25, x - 6, y - 21], x + 8, y - 11, x + 4, y - 4, x - 6, y - 6],
    'apricot',
    INK,
    2.1,
  );
  p.hatch(x + 1, y, 3, 8, 4, 1);
}
export function figure(p, v, state) {
  const { ax, ay, ak } = layout(v),
    won = ready(state);
  const t = v.reduced ? 0 : state.time,
    pulse = v.reduced ? 0 : Math.sin(state.kick * Math.PI);
  const lift = won ? (v.reduced ? 1 : Math.min(1, (t - state.wonAt) * 1.65)) : 0;
  p.at(
    ax,
    ay,
    0,
    () => {
      p.seed('contact');
      if (won) {
        const scale = v.reduced ? 1 : Math.min(1, Math.max(0, t - state.wonAt - 0.16) * 2.2);
        p.at(64, -14, -0.49 - 0.22 * lift, () => {
          for (const [x, y, r] of [
            [206, -22, 11],
            [196, 19, 6],
            [176, -48, 5],
            [222, 28, 4],
            [201, 49, 3],
          ]) {
            p.at(162 + (x - 162) * scale, y * scale, 0, () => star(p, 0, 0, r, 'ochre'), scale);
          }
        });
      }
      p.line([-217, 190, -130, 194, -53, 192, -28, 194, 40, 193, 157, 191, 192, 187], INK, 1.7, 0.7);
      p.hatch(-187, 186, 20, 8, 7, 15, '#553339', 0.6, 1);
      p.hatch(121, 181, 8, 8, 6, 14, '#553339', 0.6, 1);
      pedestal(p);
      telescope(p, -0.49 - 0.22 * lift + 0.026 * pulse);
      p.seed('gear one');
      gear(p, 119, 9, 32.5, 10, -state.axle * pitch * 1.2 - 0.142);
      p.seed('gear two');
      gear(p, 56, 18, 39, 12, state.axle * pitch - 0.142, 'ochre');
      robe(p);
      face(p, t, won);
      crank(p, state, pulse);
    },
    ak,
  );
}
