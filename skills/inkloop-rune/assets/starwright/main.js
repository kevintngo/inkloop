import { createStage } from '../rune/stage.js';
import { bindControls } from '../rune/controls.js';
import { create, turn, hit, mod, ready, names, seats } from './rules.js';
import { casework, sky } from './lens.js';
import { figure } from './astronomer.js';
const $ = (id) => document.getElementById(id);
let state = create(),
  grab,
  audio;
const stage = createStage(document.querySelector('canvas'), $('field'), {
  tint: '#fff5e4',
  ground(p, v) {
    casework(p, v);
  },
  draw(p, v) {
    figure(p, v, state);
    sky(p, v, state);
  },
  update(dt, v) {
    state.time += dt;
    state.axle = v.reduced
      ? state.winding
      : state.axle + (state.winding - state.axle) * (1 - Math.exp(-dt * 24));
    state.kick = Math.max(0, state.kick - dt * 4.7);
    state.positions = state.positions.map((n, i) => {
      const goal = state.ticks[i],
        d = goal - n;
      return v.reduced || Math.abs(d) < 0.001 ? goal : n + d * (1 - Math.exp(-dt * 35));
    });
  },
});
function tone(frequency, length, delay = 0, gain = 0.04, style = 'sine') {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === 'suspended') audio.resume();
  const oscillator = audio.createOscillator(),
    volume = audio.createGain();
  const start = audio.currentTime + delay;
  oscillator.type = style;
  oscillator.frequency.setValueAtTime(frequency, start);
  volume.gain.setValueAtTime(0.0001, start);
  volume.gain.exponentialRampToValueAtTime(gain, start + 0.005);
  volume.gain.exponentialRampToValueAtTime(0.0001, start + length);
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + length);
}
function describe() {
  const won = ready(state);
  $('score').textContent = won ? 'Restored!' : seats(state) + ' / 3 aligned';
  $('hint').textContent = won
    ? 'A star moth opens its wings. The telescope works again!'
    : 'Align the stars at twelve. Each ring turns the one just inside it.';
  $('guide').textContent = won
    ? 'Press R or choose Play again.'
    : 'Drag a ring or use ↑ ↓ to select and ← → to turn.';
  $('pick').textContent = names[state.index];
  $('pick').setAttribute('aria-label', names[state.index] + ' ring. Select next ring');
  $('reset').textContent = won ? 'Play again' : 'Reset';
  $('reset').classList.toggle('won', won);
  for (const id of ['pick', 'left', 'right']) $(id).disabled = won;
  $('status').textContent =
    $('score').textContent +
    '. ' +
    names[state.index] +
    ' selected. ' +
    state.ticks.map((n, i) => names[i] + ' at ' + (mod(n) || 12)).join(', ') +
    '. ' +
    $('hint').textContent;
  stage.render();
}
function spin(n) {
  const before = state.ticks.map(mod);
  if (!turn(state, n)) return;
  if (stage.view.reduced) {
    state.positions = state.ticks.slice();
    state.axle = state.winding;
  }
  describe();
  tone(230 + 35 * state.index, 0.045, 0, 0.035, 'triangle');
  tone(1270, 0.04, 0.02, 0.028, 'triangle');
  if (ready(state)) {
    [392, 493.88, 587.33, 784, 987.77, 1174.66].forEach((f, i) => tone(f, 0.9, i * 0.11, 0.054));
    grab = null;
  } else if (state.ticks.some((x, i) => before[i] && !mod(x))) {
    tone(659.25, 0.48, 0.03, 0.05);
    tone(987.77, 0.32, 0.085, 0.02);
  }
}
function choose(index) {
  if (ready(state)) return;
  grab = null;
  state.index = (index + 3) % 3;
  describe();
}
function reset() {
  state = create();
  controls.clear();
  describe();
  $('field').focus({ preventScroll: true });
}
const controls = bindControls($('field'), stage, {
  move(d) {
    if (d === 'up' || d === 'down') choose(state.index + (d === 'up' ? -1 : 1));
    else spin(d === 'right' ? 1 : -1);
  },
  key(code) {
    if (code === 'KeyR') {
      reset();
      return true;
    }
    if (/^Digit[123]$/.test(code)) {
      choose(+code.slice(-1) - 1);
      return true;
    }
  },
  press(point, v) {
    if (ready(state)) return;
    const h = hit(point, v);
    if (h.index < 0) return;
    choose(h.index);
    grab = { angle: h.angle };
  },
  drag(point, v) {
    if (!grab) return;
    const h = hit(point, v);
    if (h.radius < 22) return;
    const delta = mod(h.angle - grab.angle + 6) - 6,
      steps = Math.round(delta);
    if (steps) {
      grab.angle += steps;
      spin(steps);
    }
  },
  release() {
    grab = null;
  },
});
$('left').onclick = () => spin(-1);
$('right').onclick = () => spin(1);
$('pick').onclick = () => choose(state.index + 1);
$('reset').onclick = reset;
if (new URLSearchParams(location.search).has('still')) window.rune = stage;
describe();
