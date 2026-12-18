import { mountStudies } from '../../skills/rune/assets/illustration/studies.js';
import '../copy.js';
import { decorate, illustration } from './art/studio.js';

decorate();
mountStudies(document.querySelector('.studies'));
const canvas = document.querySelector('#guardian');
const art = illustration(canvas);
const styles = [...document.querySelectorAll('[data-kind]')];
const motion = document.querySelector('#motion');
const dialog = document.querySelector('#play');
const game = dialog.querySelector('iframe');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const still = new URLSearchParams(location.search).has('still');
const looks = {
  ember: 'A scarlet dragon with gold horns',
  frost: 'A blue dragon with horns of ice',
  grove: 'A green dragon with flowering antlers',
  graphite: 'A graphite study of a dragon with construction lines',
};
let paused = reduced.matches || still;
let keyboardEntry = false;
let visible = true;
let elapsed = 0,
  previous = 0,
  request;

function choose(button) {
  for (const option of styles) option.setAttribute('aria-pressed', option === button);
  const kind = button.dataset.kind;
  art.select(kind, elapsed);
  canvas.setAttribute('aria-label', looks[kind] + ' guarding a floating star.');
}

function animate(now) {
  if (now - previous >= 1000 / 30 - 1) {
    elapsed += previous ? Math.min(0.1, (now - previous) / 1000) : 0;
    art.frame(elapsed);
    previous = now;
  }
  request = requestAnimationFrame(animate);
}

function updateMotion() {
  cancelAnimationFrame(request);
  previous = 0;
  const label = paused ? 'Play illustration' : 'Pause illustration';
  motion.setAttribute('aria-label', label);
  motion.title = label;
  motion
    .querySelector('path')
    .setAttribute('d', paused ? 'M2 1 13 7 2 13Z' : 'M2 1h4v12H2zm6 0h4v12H8z');
  if (!paused && visible && !document.hidden && !dialog.open) request = requestAnimationFrame(animate);
}
for (const button of styles) button.onclick = () => choose(button);
motion.onclick = () => {
  paused = !paused;
  updateMotion();
};
reduced.onchange = () => {
  paused = reduced.matches;
  updateMotion();
};
document.addEventListener('visibilitychange', updateMotion);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateMotion();
}).observe(canvas);
choose(styles[0]);
updateMotion();

const slider = document.querySelector('input[type=range]');
slider.oninput = () => {
  slider.parentElement.style.setProperty('--split', slider.value + '%');
  slider.setAttribute('aria-valuetext', slider.value + '% linework');
};
slider.oninput();

for (const link of document.querySelectorAll('[data-game]')) {
  link.onclick = (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    keyboardEntry = event.detail === 0;
    const title = link.querySelector('h3').firstChild.textContent.trim();
    game.title = title;
    game.src = link.href;
    dialog.setAttribute('aria-label', title);
    dialog.showModal();
    updateMotion();
  };
}
game.onload = () => {
  if (!dialog.open || game.src === 'about:blank') return;
  const page = game.contentDocument;
  const target = keyboardEntry && page ? page.getElementById('field') : game;
  target?.focus({ preventScroll: true });
  page?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.defaultPrevented && !page.querySelector('dialog[open]')) {
      event.preventDefault();
      dialog.close();
    }
  });
};
dialog.onclose = () => {
  if (dialog.open) return;
  game.src = 'about:blank';
  updateMotion();
};
