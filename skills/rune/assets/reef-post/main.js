import { createStage } from '../rune/stage.js';
import { bindControls } from '../rune/controls.js';
import { route, start, advance } from './rules.js';
import { reef } from './reef.js';
import { current } from './scene.js';

const field = document.querySelector('#field');
const lives = document.querySelector('#lives');
const score = document.querySelector('#score');
const status = document.querySelector('#status');
const pause = document.querySelector('#pause');
const dialog = document.querySelector('dialog');
const next = document.querySelector('#next');
let state = start();
let target = null;
let elapsed = 0;

function headsUp() {
  const health = state.lives + ' ' + (state.lives === 1 ? 'life' : 'lives');
  lives.textContent = '♥ '.repeat(state.lives);
  lives.setAttribute('aria-label', health);
  score.textContent = `${state.score} / ${route.length} letters`;
  status.textContent = health + '. ' + score.textContent;
  pause.disabled = state.phase === 'ready';
}

function play() {
  if (state.phase === 'ready') {
    state.phase = 'playing';
    pause.disabled = false;
  }
}

function steer(point, view) {
  play();
  target = { x: point.x / view.width, y: point.y / view.height };
}

function promptPlayer() {
  controls.clear();
  const paused = state.phase === 'paused';
  document.querySelector('#result').textContent = paused
    ? 'On hold'
    : state.phase === 'won'
      ? 'Every letter rescued'
      : 'Back to port';
  document.querySelector('#summary').textContent = paused
    ? 'The reef will wait for you.'
    : `You collected ${state.score} of ${route.length} letters.`;
  next.textContent = paused ? 'Resume' : 'Play again';
  dialog.showModal();
}
function suspend() {
  if (state.phase !== 'playing') return;
  state.phase = 'paused';
  promptPlayer();
}
function reset() {
  controls.clear();
  state = start();
  elapsed = 0;
  headsUp();
  stage.render();
  field.focus({ preventScroll: true });
}

function update(dt, view) {
  if (dialog.open) return;
  elapsed += dt;
  if (state.phase !== 'playing') return;
  const { lives, score } = state;
  advance(
    state,
    dt,
    {
      x: Number(controls.down('right')) - Number(controls.down('left')),
      y: Number(controls.down('down')) - Number(controls.down('up')),
      target: target && { x: target.x * view.width, y: target.y * view.height },
    },
    view,
  );
  if (lives !== state.lives || score !== state.score) headsUp();
  if (state.phase === 'lost' || state.phase === 'won') promptPlayer();
}

const stage = createStage(document.querySelector('canvas'), field, {
  tint: '#f5f8ef',
  ground: reef,
  draw: (pen, view) => current(pen, view, state, elapsed),
  update,
});
const controls = bindControls(field, stage, {
  move() {
    target = null;
    play();
  },
  press: steer,
  drag: steer,
  release() {
    target = null;
  },
  leave: suspend,
  key(code) {
    if (code === 'KeyR') reset();
    else if (code === 'KeyP' || code === 'Escape') suspend();
    else return false;
    return true;
  },
});

pause.onclick = suspend;
document.querySelector('#restart').onclick = reset;
next.onclick = () => dialog.close();
dialog.onkeydown = (event) => {
  if (event.code === 'KeyP' && state.phase === 'paused') dialog.close();
};
dialog.onclose = () => {
  if (state.phase === 'paused') {
    state.phase = 'playing';
    field.focus({ preventScroll: true });
  } else reset();
};
if (new URLSearchParams(location.search).has('still')) window.rune = stage;
headsUp();
