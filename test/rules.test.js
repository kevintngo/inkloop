import test from 'node:test';
import assert from 'node:assert/strict';
import * as garden from '../skills/inkloop-rune/assets/bellpath/rules.js';
import * as reef from '../skills/inkloop-rune/assets/reef-post/rules.js';
import * as clock from '../skills/inkloop-rune/assets/starwright/rules.js';
import { seeded } from '../skills/inkloop-rune/assets/rune/random.js';

const views = [
  { width: 1000, height: 510, portrait: false },
  { width: 480, height: 860, portrait: true },
];

test('Seeded streams replay independently, including after unrelated draws', () => {
  const dice = seeded('bells');
  const roll = seeded('bells');
  const separate = seeded(1);
  for (let i = 0; i < 300; i++) {
    const n = dice(-50, 133);
    separate();
    assert.equal(roll(-50, 133), n);
    assert.ok(n >= -50 && n < 133);
  }
});

test('Every garden is solvable, permits undo and has no stranded bells', () => {
  for (const [index, level] of garden.levels.entries()) {
    const state = garden.begin(index);
    let wins = 0;
    assert.equal(garden.undo(state), false);
    const walk = () => {
      const current = state.path.at(-1);
      if (current === level.gate) {
        assert.equal(garden.collected(state), level.bells.length);
        assert.deepEqual(garden.options(state), []);
        wins++;
        return;
      }
      const snapshot = state.path.slice();
      assert.equal(garden.move(state, current), false);
      if (garden.collected(state) !== level.bells.length)
        assert.equal(garden.move(state, level.gate), false);
      for (const next of garden.options(state)) {
        assert.ok(!state.path.includes(next));
        const dx = Math.abs((next % level.width) - (current % level.width));
        const dy = Math.abs(Math.floor(next / level.width) - Math.floor(current / level.width));
        assert.equal(dx + dy, 1);
        assert.ok(garden.move(state, next));
        walk();
        assert.ok(garden.undo(state));
        assert.deepEqual(state.path, snapshot);
      }
    };
    walk();
    assert.ok(wins > 0, `Unsolvable garden ${index + 1}`);
  }
});

test('Every keyboard hop follows the visible path after rotation', () => {
  for (const view of views)
    for (const [index, level] of garden.levels.entries()) {
      const state = garden.begin(index);
      const { points } = garden.layout(level, view);
      for (const [current, point] of points.entries()) {
        if (level.cells[current] === '#') continue;
        state.path = [current];
        for (const to of garden.nearby(state)) {
          const x = points[to].x - point.x,
            y = points[to].y - point.y;
          const direction =
            Math.abs(x) > Math.abs(y) ? (x > 0 ? 'right' : 'left') : y > 0 ? 'down' : 'up';
          assert.equal(garden.directionTarget(state, direction, view.portrait), to);
        }
      }
    }
});

test('Reef Post waits for input and can be completed on both orientations', () => {
  for (const view of views) {
    const game = reef.start();
    reef.advance(game, 1 / 120, { x: 1, y: 1 }, view);
    assert.deepEqual(game, reef.start());
    game.phase = 'playing';
    for (let i = 0; game.phase === 'playing' && i < 3000; i++) {
      const [x, y] = reef.route[game.score];
      reef.advance(game, 1 / 120, { target: { x: x * view.width, y: y * view.height } }, view);
      assert.ok(game.x >= 0.1 && game.x <= 0.9 && game.y >= 0.14 && game.y <= 0.78);
    }
    assert.equal(game.phase, 'won');
    assert.equal(game.score, reef.route.length);
    const finished = { ...game };
    reef.advance(game, 1 / 120, { x: 1, y: 1 }, view);
    assert.deepEqual(game, finished);
  }
});

test('A fish hit gives a grace period and zero lives ends the dive', () => {
  const game = reef.start(),
    view = views[0];
  game.phase = 'playing';
  function hit() {
    const fish = reef.swimmers(game, view)[0];
    game.x = fish.x / view.width;
    game.y = fish.y / view.height;
    reef.advance(game, 1 / 120, { x: 0, y: 0 }, view);
  }
  hit();
  assert.equal(game.lives, 2);
  hit();
  assert.equal(game.lives, 2);
  game.shield = 0;
  hit();
  game.shield = 0;
  hit();
  assert.equal(game.phase, 'lost');
});

test('All 1,728 dial combinations can be solved outside-in and lock on success', () => {
  for (let a = 0; a < 12; a++)
    for (let b = 0; b < 12; b++)
      for (let c = 0; c < 12; c++) {
        const game = clock.create();
        game.ticks = [a, b, c];
        for (let ring = 0; ring < 3; ring++) {
          game.index = ring;
          const steps = clock.mod(game.ticks[ring]);
          for (let n = 0; n < steps; n++) assert.ok(clock.turn(game, -1));
          assert.ok(clock.seats(game) > ring);
        }
        assert.ok(clock.ready(game));
        assert.equal(clock.turn(game, 1), false);
      }
});
