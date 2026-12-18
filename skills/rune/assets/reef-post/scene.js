import { INK, IVORY } from '../rune/pigment.js';
import { bubble, letter, submarine } from './submarine.js';
import { scaleFor, swimmers, route } from './rules.js';
export function fish(pen) {
  const { shape, line, oval, hatch, dot } = pen;
  shape([12, 0, 42, -17, 37, -2, 44, 12, 26, 9], 'ochre', INK, 2.15);
  shape([-9, -10, -2, -29, 14, -22, 18, -7], 'ember', INK, 1.8);
  shape([-20, 6, 5, 25, 18, 3], 'ochre', INK, 2);
  shape([-29, 2, [-11, -31, 14, -20, 25, 0], [7, 17, -3, 22, -29, 2]], 'saffron', INK, 2.25);
  shape([-7, -15, [2, -7, -2, 6, -7, 13], 0, 14, [9, 2, 8, -8, 1, -18]], 'navy', INK, 1.5);
  shape([8, -15, [14, -5, 13, 5, 7, 12], 15, 8, [19, 1, 18, -6, 15, -10]], 'navy', INK, 1.2);
  hatch(23, -1, 4, 4, 3, 4, INK, 0.89, 0.97);
  oval(-14, -3, 6, 6, 'chalk', INK, 1.6);
  dot(-16, -3, 3.9, 4, INK);
  dot(-17, -5, 1.3, 1, IVORY);
  line([-27, 3, -21, 4], INK, 1.6);
  line([-9, -12, 2, -15], IVORY, 1.5);
}

export function parcel(pen) {
  const { oval, line, at } = pen;
  pen.seed(328);
  oval(0, 0, 43, 43.6, null, '#305776', 2.57, 0.61);
  line([-41, 11, [-29, 52, 24, 55, 40, 15]], 'turquoise', 4.2);
  line([-36, -13, [-36, -25, -22, -33]], IVORY, 7);
  line([-37, -14, [-33, -29, -22, -31]], '#266281', 1.8);
  line([-10, -37, -2, -38], '#266281', 2.4);
  letter(pen, 0, 0, 1.26, -0.16);
  for (let i = 0; i < 6; i++)
    at(0, 0, (i * Math.PI) / 3 + 0.18, () => line([0, -50, -1, -61], 'bronze', 1.87));
}

export function current(pen, view, state, elapsed) {
  const { width, height } = view;
  const size = scaleFor(view);
  const time = view.reduced ? 0 : elapsed;
  const post = route[state.score];
  if (post)
    pen.at(
      post[0] * width,
      post[1] * height + 3 * Math.sin(time * 2),
      0.08 * Math.sin(time),
      () => parcel(pen),
      size * 0.87,
    );

  for (const [i, swimmer] of swimmers(state, view).entries()) {
    pen.seed(531 + i * 24);
    const scale = swimmer.size * size;
    pen.at(
      swimmer.x,
      swimmer.y,
      0.1 * Math.sin(time * 4 + i),
      () => {
        fish(pen);
        bubble(pen, -39, -8, 4);
        bubble(pen, -48, -18, 2.8);
      },
      -swimmer.direction * scale,
      scale,
    );
  }
  const x = state.x * width,
    y = state.y * height;
  const scale = 0.69 * size;
  pen.at(
    x,
    y + 0.8 * Math.sin(time * 2),
    -0.04,
    () => {
      pen.seed(809);
      for (let i = 0; i < 9; i++) {
        const fade = (i * 0.21 + time * 0.54) % 1;
        bubble(pen, -134 - fade * 149, Math.sin(i * 34) * 17 - 54 * fade * fade, 8 - fade * 5);
      }
      for (let i = 0; i < 4; i++) {
        pen.line([-129, 5 * i - 6, -165 - i * 11, 6 * i - 12], '#214c67', 1.5, 0.85, 0.73);
      }
      submarine(pen, time);
      if (state.shield > 0) {
        pen.oval(0, 0, 131, 106, null, 'sea', 3, 0.94);
        pen.line([-109, -48, [-81, -97, -49, -99]], 'turquoise', 6);
      }
    },
    scale * state.facing,
    scale,
  );
}
