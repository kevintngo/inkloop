import { INK, IVORY } from '../rune/pigment.js';
import { seeded } from '../rune/random.js';
import { pitch, radii, layout, ready, mod } from './rules.js';

export function star(p, x, y, r, fill = 'ochre', edge = INK) {
  p.at(x, y, 0, () => {
    p.shape(
      [
        0,
        -r,
        0.23 * r,
        -0.25 * r,
        0.82 * r,
        0,
        0.22 * r,
        0.23 * r,
        0,
        r,
        -0.23 * r,
        0.22 * r,
        -0.82 * r,
        0,
        -0.23 * r,
        -0.23 * r,
      ],
      fill,
      edge,
      1.35,
      0.22,
    );
    if (fill && r >= 9) {
      p.shape([0, -r * 0.8, 0, 0, -r * 0.6, 0, -r * 0.16, -r * 0.16], IVORY, null);
      p.shape([0, r * 0.84, 0, 0, r * 0.64, 0, r * 0.15, r * 0.15], '#af562a', null);
    }
  });
}
export function gear(p, x, y, r, n, angle, fill = 'brass') {
  p.at(x, y, angle, () => {
    const path = [];
    for (let i = 0; i < n; i++) {
      for (const [step, scale] of [
        [-0.5, 0.8],
        [-0.24, 0.8],
        [-0.18, 1],
        [0.17, 1],
        [0.21, 0.8],
      ]) {
        let a = ((i + step) * Math.PI * 2) / n;
        path.push(Math.sin(a) * r * scale, -Math.cos(a) * r * scale);
      }
    }
    p.shape(path, fill, INK, 2.1, 0.36);
    p.oval(0, 0, r * 0.59, r * 0.59, 'bronze', INK, 1.6);
    p.oval(0, 0, r * 0.34, r * 0.34, 'ochre', INK, 1.6);
    p.line([-r * 0.14, -r * 0.09, r * 0.14, r * 0.09], INK, 1.8);
    p.line([-r * 0.2, -r * 0.15, -r * 0.12, -r * 0.22], IVORY, 1.6);
  });
}

export function casework(p, v) {
  const { x, y, k } = layout(v);
  p.at(
    x,
    y,
    0,
    () => {
      p.seed('housing');
      for (let i = 0; i < 4; i++)
        p.at(0, 0, Math.PI * 0.25 + i * Math.PI * 0.5, () => {
          p.shape([-24, -200, 0, -244, 24, -200], 'bronze', INK, 2.8);
          p.line([0, -237, 0, -211], 'ochre', 3);
          p.dot(0, -220, 2.6);
        });
      p.oval(0, 5, 217, 217, 'wood', INK, 3.3);
      p.oval(0, 0, 216, 216, 'brass', INK, 3.2);
      p.oval(0, 0, 209, 209, 'bronze', INK, 1.6);
      p.oval(0, 0, 204, 204, 'ochre', INK, 1.9);
      p.oval(0, 0, 199, 199, 'inkblue', INK, 3);
      p.line([-207, -46, [-190, -129, -113, -179]], IVORY, 2.3, 0.94);
      p.line([-103, -184, [-91, -190, -70, -198]], IVORY, 2.1, 0.94);
      p.line([200, 71, [174, 145, 107, 183]], INK, 2.6, 0.7);
      for (let i = 0; i < 48; i++)
        p.at(0, 0, i * pitch * 0.25, () => {
          if (!(i % 4)) {
            p.oval(0, -207, 4, 4, 'iron', INK, 1.4);
            p.line([-2, -205, 2, -209], INK, 1);
          } else p.line([0, -214, 0, -209], '#44242f', 1, 0.88);
        });
      const roll = seeded('winter');
      for (let i = 0; i < 170; i++) {
        const a = roll(0, 2 * Math.PI),
          r = 190 * Math.sqrt(roll());
        p.dot(
          r * Math.sin(a),
          r * Math.cos(a),
          roll(0.45, 1.5),
          roll(0.45, 1.6),
          i % 4 ? '#8792ae' : '#ffefcc',
        );
      }
      for (let i = 0; i < 14; i++) {
        const r = roll(35, 185),
          a = roll(0, Math.PI * 2);
        star(p, r * Math.sin(a), r * Math.cos(a), roll(3, 6), IVORY, null);
      }
      p.shape([0, -191, -16, -217, -13, -236, 0, -246, 14, -235, 16, -217], 'mulberry', INK, 2.9);
      star(p, 0, -226, 12, 'ochre', IVORY);
      p.line([-5, -211, 0, -201, 5, -211], '#ffc867', 2.8);
    },
    k,
  );
}
function moth(p, t) {
  const glow = Math.max(0, Math.min(1, (t - 0.13) / 0.7));
  if (glow <= 0) return;
  p.seed('swallow');
  const points = [
    [0, -117],
    [43, -80],
    [106, -101],
    [154, -61],
    [144, -13],
    [93, -50],
    [65, -18],
    [93, 30],
    [144, 75],
    [122, 106],
    [40, 84],
    [0, 154],
  ];
  for (const direction of [-1, 1])
    p.at(
      0,
      0,
      0,
      () => {
        const reach = glow * (points.length - 1);
        for (let i = 0; i < reach; i++) {
          const [x, y] = points[i],
            [u, v] = points[i + 1],
            w = Math.min(1, reach - i);
          p.line([x, y, x + w * (u - x), y + w * (v - y)], '#ffb246', 5, 0.32);
          p.line([x, y, x + w * (u - x), y + w * (v - y)], '#fff5c6', 1.8);
          if (i > 0) star(p, x, y, 7 + (i % 3) * 2, '#ffc24c', IVORY);
        }
      },
      direction,
      1,
    );
  if (glow === 1) {
    star(p, 0, 154, 17, 'ochre', IVORY);
    p.line([0, -61, 0, 154], IVORY, 1.9);
    p.line([0, -117, 0, -61], IVORY, 1.9);
    for (const s of [-1, 1]) {
      p.line([s * 43, -80, 0, -61, s * 65, -18, 0, 30, s * 40, 84], '#ffc764', 1.7);
      p.line([s * 93, -50, s * 43, -80], IVORY, 1.4);
    }
    star(p, 0, 30, 11, 'ochre', IVORY);
  }
}

export function sky(p, v, state) {
  const { x, y, k } = layout(v);
  const won = ready(state),
    age = won ? (v.reduced ? 3 : state.time - state.wonAt) : -1;
  p.at(
    x,
    y,
    0,
    () => {
      const sleep = age > 0.14;
      if (!sleep)
        for (const [i, r] of radii.entries()) {
          p.seed('track' + i);
          const active = state.index === i && !won;
          p.oval(0, 0, r, r, null, active ? '#f4b649' : '#938697', active ? 3.3 : 1.8);
          if (active) p.oval(0, 0, r + 4, r + 4, null, '#fceabe', 0.9);
          p.at(0, 0, state.positions[i] * pitch, () => {
            for (let j = 0; j < 12; j++)
              p.at(0, 0, j * pitch, () => {
                p.line([0, -r - 6, 0, -r + 6], active ? '#fff0bd' : '#c7b6ac', 1.7);
              });
          });
          p.line([0, -r - 24, 0, -r - 18], '#fff6ca', 1.7);
          p.oval(0, -r, 17, 17, '#25233b', '#ffce6a', 2.3);
          star(p, 0, -r, 11, null, '#ffe5ab');
        }
      if (!sleep) gear(p, 0, 0, 26, 10, -state.positions[2] * pitch);
      if (won) moth(p, age);
      for (const [i, r] of radii.entries()) {
        const selected = !won && state.index === i,
          aligned = !mod(state.ticks[i]);
        p.seed('pointer' + i);
        const angle = pitch * state.positions[i];
        p.at(r * Math.sin(angle), -r * Math.cos(angle), 0, () => {
          if (!sleep) {
            p.oval(0, 0, 20, 20, aligned ? 'jadeite' : selected ? 'mulberry' : '#452842', INK, 2.5);
            p.oval(0, 0, 18, 18, null, selected || aligned ? IVORY : '#b4824a', selected ? 2.3 : 1.5);
            if (selected)
              for (const sign of [-1, 1])
                p.at(0, 0, angle, () => {
                  p.line([25 * sign, -6, 32 * sign, 0, 25 * sign, 6], IVORY, 2.7);
                });
          }
          star(p, 0, 0, sleep ? 23 : 16, aligned ? '#ffe89a' : 'ochre', IVORY);
        });
      }
      if (won && !v.reduced) {
        p.seed('light');
        for (let j = 0; j < 23; j++)
          p.at(0, 0, (j * Math.PI * 2) / 23, () => {
            const a = Math.min(1, Math.max(0, (age - 0.08 - (j % 4) * 0.04) / 0.76));
            const r = 41 + 212 * (1 - (1 - a) ** 3);
            if (a > 0 && a < 1)
              p.line([0, -r, 0, -r - 42 * Math.sin(a * Math.PI)], '#ffcb5c', 2.8, 0.95 - a * 0.7);
          });
      }
    },
    k,
  );
}
