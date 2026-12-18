export const pitch = Math.PI / 6;
export const radii = [172, 117, 62];
export const names = ['Outer', 'Middle', 'Inner'];
export const mod = (n) => ((n % 12) + 12) % 12;
export const seats = (state) => state.ticks.filter((n) => !mod(n)).length;
export const ready = (state) => seats(state) === 3;
export function create() {
  const ticks = [3, -5, 4];
  return {
    ticks,
    positions: ticks.slice(),
    index: 0,
    time: 0,
    wonAt: null,
    kick: 0,
    dir: 1,
    axle: 0,
    winding: 0,
  };
}
export function turn(state, steps) {
  if (ready(state) || !steps) return false;
  const i = state.index;
  state.ticks[i] += steps;
  if (i < 2) state.ticks[i + 1] -= steps;
  state.kick = 1;
  state.winding += steps;
  state.dir = Math.sign(steps);
  if (ready(state)) state.wonAt = state.time;
  return true;
}
export function layout(v) {
  const x = v.width / 2,
    y = v.height / 2;
  if (v.portrait) {
    const k = Math.min(v.width / 480, v.height / 765);
    return { x, y: y + 134 * k, k, ax: x, ay: y - 247 * k, ak: 0.595 * k };
  }
  const k = Math.min(v.width / 1000, v.height / 522);
  return { x: x + 239 * k, y, k, ax: x - 239 * k, ay: y + 2 * k, ak: 0.976 * k };
}
export function hit(point, v) {
  const { x, y, k } = layout(v),
    dx = (point.x - x) / k,
    dy = (point.y - y) / k;
  const radius = Math.hypot(dx, dy);
  const index = radii.findIndex((r) => Math.abs(r - radius) <= 27.5);
  return { index, angle: Math.atan2(dx, -dy) / pitch, radius };
}
