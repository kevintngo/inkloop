import { createStage } from '../rune/stage.js';

const stage = createStage(document.querySelector('canvas'), document.querySelector('#field'), {
  draw(pen, view) {
    pen.at(view.width / 2, view.height / 2, 0, () => {
      pen.shape([0, -40, 10, -8, 29, 0, 9, 8, 0, 40, -9, 8, -29, 0, -10, -8], 'brass');
      pen.shape([0, -24, 6, 0, 0, 24, -6, 0], 'red');
      pen.line([-2, -7, 0, -15], '#fffbee', 2);
    });
  },
});

if (new URLSearchParams(location.search).has('still')) window.rune = stage;
