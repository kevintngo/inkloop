import { createStage } from '../rune/stage.js';
import { bindControls } from '../rune/controls.js';
import { levels, begin, move, undo, collected, options, layout, directionTarget } from './rules.js';
import { paths, actors } from './scene.js';

const field = document.querySelector('#field');
const hint = document.querySelector('#hint');
const status = document.querySelector('#status');
const undoButton = document.querySelector('#undo');
const dialog = document.querySelector('dialog');
const next = document.querySelector('#next');
const intro = hint.textContent;
const chapters = ['The Orchard', 'Rose Court', 'The Last Arch'];
const directions = ['up', 'right', 'down', 'left'];
const hop = { age: 1, facing: 1, from: -1 };
let state = begin();
let time = 0;

const stage = createStage(document.querySelector('canvas'), field, {
  ground: (pen, view) => paths(pen, view, state.level),
  draw: (pen, view) => actors(pen, view, state, view.reduced ? 0 : time, hop),
  update(dt, view) {
    if (dialog.open) return;
    time += dt;
    hop.age += dt;
    if (state.path.at(-1) === state.level.gate && (view.reduced || hop.age > 0.34)) finish();
  },
});

function describe() {
  const { level, path, index } = state;
  const n = collected(state);
  const choices = options(state);
  const score = `${n} / ${level.bells.length} bells`;
  document.querySelector('#chapter').textContent = chapters[index];
  document.querySelector('#score').textContent = score;
  undoButton.disabled = path.length === 1;
  const guide = [];
  for (const direction of directions) {
    const to = directionTarget(state, direction, stage.view.portrait);
    if (!choices.includes(to)) continue;
    guide.push(direction + ' to ' + ({ B: 'bell', G: 'gate' }[level.cells[to]] || 'stone'));
  }
  const won = path.at(-1) === level.gate;
  if (won) hint.textContent = 'The gate is open.';
  else if (!choices.length)
    hint.textContent = 'No path ahead. Undo your last hop or restart this garden.';
  else if (n === level.bells.length) hint.textContent = 'Every bell is ringing. Reach the open gate.';
  else if (path.length === 1 && index === 0) hint.textContent = intro;
  else hint.textContent = 'Tap a blue stone or use the arrow keys. Ring every bell before the gate.';
  const text = [score, hint.textContent, guide.join(', ')].join('. ');
  if (status.textContent !== text) status.textContent = text;
}

function finish() {
  const last = state.index === levels.length - 1;
  document.querySelector('#result').textContent = last ? 'All the bells are ringing' : 'Garden cleared';
  document.querySelector('#summary').textContent = last
    ? 'You crossed all three gardens. The little keeper is home.'
    : `Next up is ${chapters[state.index + 1]}.`;
  next.textContent = last ? 'Play again' : 'Next garden';
  dialog.showModal();
}

function reset(index) {
  state = begin(index);
  Object.assign(hop, { age: 1, facing: 1, from: -1 });
  time = 0;
  stage.refresh();
  describe();
  field.focus({ preventScroll: true });
}

function jump(to) {
  if (dialog.open || state.path.at(-1) === state.level.gate) return;
  const from = state.path.at(-1);
  if (!move(state, to)) {
    if (to === state.level.gate && collected(state) < state.level.bells.length) {
      hint.textContent = 'The gate is locked. Find the remaining bells.';
      status.textContent = hint.textContent;
    }
    return;
  }
  const { points } = layout(state.level, stage.view);
  hop.from = from;
  hop.facing = points[to].x < points[from].x - 12 ? -1 : 1;
  hop.age = 0;
  describe();
  stage.render();
}

function goBack() {
  if (!undo(state)) return;
  hop.age = 1;
  hop.from = -1;
  describe();
  stage.render();
  field.focus({ preventScroll: true });
}

bindControls(field, stage, {
  move(direction, view) {
    jump(directionTarget(state, direction, view.portrait));
  },
  key(code) {
    if (code === 'KeyU') goBack();
    else if (code === 'KeyR') reset(state.index);
    else return false;
    return true;
  },
  press({ x, y }, view) {
    const { points, scale } = layout(state.level, view);
    let closest = -1,
      best = 65 * scale;
    for (const i of [...options(state), state.level.gate]) {
      const point = points[i];
      const isTall = 'BG'.includes(state.level.cells[i]);
      const dy = Math.max(0, point.y - y - (isTall ? 60 * scale : 0), y - point.y);
      const distance = Math.hypot(point.x - x, dy * 1.27);
      if (distance < best) {
        closest = i;
        best = distance;
      }
    }
    if (closest >= 0) jump(closest);
  },
});
undoButton.onclick = goBack;
document.querySelector('#restart').onclick = () => reset(state.index);
dialog.oncancel = (event) => {
  event.preventDefault();
  dialog.close();
  goBack();
};
next.onclick = () => {
  dialog.close();
  reset((state.index + 1) % levels.length);
};
new ResizeObserver(describe).observe(field);
if (new URLSearchParams(location.search).has('still')) window.rune = stage;
describe();
