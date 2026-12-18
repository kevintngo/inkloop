const maps = [
  ['.B..#', 'S.#.G', '#B.B.'],
  ['....B.', '..#..G', 'S..B#.', '.#B.B.'],
  ['..B##B.', '.B.#..G', 'S..B...', 'B..#.#.'],
];

function readLevel(rows) {
  const cells = rows.join('');
  const width = rows[0].length;
  const start = cells.indexOf('S');
  const gate = cells.indexOf('G');
  const bells = [...cells].flatMap((cell, i) => (cell === 'B' ? [i] : []));
  return { cells, width, height: rows.length, start, gate, bells };
}

export const levels = maps.map(readLevel);

export function begin(index = 0) {
  const level = levels[index];
  return { index, level, path: [level.start] };
}

export function collected({ level, path }) {
  return level.bells.filter((i) => path.includes(i)).length;
}

export function nearby({ level, path }) {
  const current = path.at(-1);
  const x = current % level.width;
  const cells = [current - level.width, current + level.width];
  if (x > 0) cells.push(current - 1);
  if (x < level.width - 1) cells.push(current + 1);
  return cells.filter((i) => level.cells[i] && level.cells[i] !== '#');
}

export function options(state) {
  const { path, level } = state;
  if (path.at(-1) === level.gate) return [];
  const locked = collected(state) < level.bells.length;
  return nearby(state).filter((i) => !path.includes(i) && !(locked && i === level.gate));
}

export function move(state, to) {
  if (!options(state).includes(to)) return false;
  state.path.push(to);
  return true;
}

export function undo(state) {
  if (state.path.length <= 1) return false;
  state.path.pop();
  return true;
}

export function directionTarget({ level, path }, direction, portrait) {
  const { width } = level;
  const offset = portrait
    ? { up: 1, down: -1, left: -width, right: width }
    : { up: -width, down: width, left: -1, right: 1 };
  const step = offset[direction],
    current = path.at(-1);
  if (Math.abs(step) === 1 && Math.floor((current + step) / width) !== Math.floor(current / width))
    return -1;
  return current + step;
}

export function layout(level, view) {
  const { portrait, width, height } = view;
  const cols = portrait ? level.height : level.width;
  const rows = portrait ? level.width : level.height;
  const dx = Math.min((width * 0.81) / (cols - 0.2), 186);
  const dy = Math.min(height / (rows + 0.67), 166);
  const scale = Math.min(dx / 139, dy / 134, 1.26);
  const points = Array.from(level.cells, (_, index) => {
    const col = index % level.width,
      row = Math.floor(index / level.width);
    const u = portrait ? row : col,
      v = portrait ? level.width - 1 - col : row;
    return {
      x: width / 2 + (u - (cols - 1) / 2) * dx + Math.sin(index * 39) * dx * 0.038,
      y: height / 2 + scale * 26 + (v - (rows - 1) / 2) * dy + Math.cos(index * 13.3) * dy * 0.046,
    };
  });
  return { points, scale };
}
