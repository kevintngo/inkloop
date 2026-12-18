export const route = [
  [0.61, 0.35],
  [0.26, 0.68],
  [0.78, 0.18],
  [0.45, 0.66],
  [0.17, 0.27],
];

export function start() {
  return { x: 0.285, y: 0.44, facing: 1, phase: 'ready', time: 0, score: 0, lives: 3, shield: 0 };
}

export function scaleFor(view) {
  return Math.min(view.width / 850, view.height / 495, 1.22);
}

export function swimmers({ time, score }, { width, height }) {
  const lanes = [0.24, 0.57, 0.36, 0.69, 0.15];
  const offsets = [0.81, 0.72, 0.065, 0.46, 0.83];
  return lanes.slice(0, 3 + Math.floor(score / 2)).map((lane, i) => {
    const direction = i % 3 === 2 ? 1 : -1;
    const x = offsets[i] + direction * time * (0.147 + i * 0.019);
    return {
      x: ((((x + 0.1) % 1.2) + 1.2) % 1.2) * width - 0.1 * width,
      y: (lane + 0.082 * Math.sin(time * 2.5 + i * 7.75)) * height,
      direction,
      size: i % 3 === 0 ? 1.13 : 0.93,
    };
  });
}

export function advance(state, dt, input, view) {
  if (state.phase !== 'playing') return;
  const { width, height } = view;
  const size = scaleFor(view);
  const speed = 0.535 * Math.min(width, height);
  const dx = input.target ? input.target.x - state.x * width : input.x;
  const dy = input.target ? input.target.y - state.y * height : input.y;
  const distance = Math.hypot(dx, dy);
  const step = input.target ? Math.min(speed * dt, distance) : speed * dt;
  if (distance > 0) {
    if (Math.abs(dx) > distance * 0.1) state.facing = Math.sign(dx);
    state.x += ((dx / distance) * step) / width;
    state.y += ((dy / distance) * step) / height;
  }
  state.x = Math.max(0.1, Math.min(0.9, state.x));
  state.y = Math.max(0.14, Math.min(0.78, state.y));
  state.time += dt;
  state.shield = Math.max(0, state.shield - dt);
  const [tx, ty] = route[state.score];
  const px = state.x * width,
    py = state.y * height;
  if (Math.hypot((px - tx * width) / 63, (py - ty * height) / 49) < size) {
    state.score++;
    state.shield = Math.max(state.shield, 0.62);
    if (state.score === route.length) state.phase = 'won';
    return;
  }
  if (state.shield > 0) return;
  for (const fish of swimmers(state, view)) {
    if (Math.hypot((px - fish.x) / 55, (py - fish.y) / 36) < size) {
      state.lives--;
      state.shield = 1.75;
      if (!state.lives) state.phase = 'lost';
      break;
    }
  }
}
