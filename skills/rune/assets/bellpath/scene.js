import { INK } from '../rune/pigment.js';
import { layout, options, collected } from './rules.js';
import { mouse, bell } from './traveler.js';
import { garden, steppingStone, arch } from './garden.js';

export function paths(pen, view, level) {
  garden(pen, view);
  const { points, scale } = layout(level, view);
  const { cells, width } = level;
  pen.seed(83);
  for (const [i, a] of points.entries()) {
    if (cells[i] === '#') continue;
    for (const j of [i + 1, i + width]) {
      if ((j === i + 1 && j % width === 0) || !cells[j] || cells[j] === '#') continue;
      const b = points[j];
      const angle = Math.atan2(b.y - a.y, b.x - a.x);
      const length = Math.hypot(a.x - b.x, a.y - b.y) / scale;
      pen.at(
        a.x,
        a.y,
        angle,
        () => {
          pen.line([0, -1, length * 0.5, 2, length, -1], '#94734f', 2.1, 0.82, 1.11);
          for (let k = 20; k < length - 12; k += 11)
            pen.line([k - 2, -2, k + 1, 5], '#5a4236', 1.35, 0.85, 0.69);
        },
        scale,
      );
    }
  }
}

export function actors(pen, view, state, time, hop) {
  const { level, path } = state;
  const { points, scale } = layout(level, view);
  const active = options(state);
  const current = path.at(-1);
  const ready = collected(state) === level.bells.length;
  const destination = points[current],
    start = points[hop.from] || destination;
  const phase = view.reduced ? 1 : Math.min(1, hop.age / 0.21);
  const progress = phase * phase * (3 - 2 * phase);
  const leap = Math.sin(Math.PI * phase);
  const x = start.x + (destination.x - start.x) * progress;
  const y = start.y + (destination.y - start.y) * progress;
  const layers = [];
  for (const [i, point] of points.entries()) {
    if (level.cells[i] === '#') continue;
    const spent = path.includes(i) && i !== current && !(hop.from === i && phase < 0.55);
    pen.at(point.x, point.y, 0, () => steppingStone(pen, i, active.includes(i), spent), scale);
    if (i === level.gate) layers.push({ point, draw: () => arch(pen, ready) });
    if (level.cells[i] === 'B' && !path.includes(i)) {
      layers.push({ point, draw: () => bell(pen, 0.081 * Math.sin(time * 2.58 + i)) });
    }
  }
  pen.at(
    x,
    y,
    0,
    () => {
      pen.seed(149);
      for (let j = 0; j < 6; j++) pen.line([-22 + j, 1 + j, 23 - j, j], INK, 1.3, 0.49, 1.19);
    },
    scale * (1 - leap * 0.47),
  );
  layers.push({
    point: { x, y: y + 2 },
    draw: () => {
      pen.at(0, -3 - 23 * leap, leap * 0.12, () => mouse(pen, time, leap), hop.facing, 1);
    },
  });
  layers.sort((a, b) => a.point.y - b.point.y);
  for (const layer of layers) pen.at(layer.point.x, layer.point.y, 0, layer.draw, scale);
}
