import { createPen } from '../../skills/inkloop-rune/assets/rune/pen.js';
import { createPaper } from '../../skills/inkloop-rune/assets/rune/paper.js';
import { surface } from '../../skills/inkloop-rune/assets/rune/surface.js';
import { submarine } from '../../skills/inkloop-rune/assets/reef-post/submarine.js';
import { editions, graphite } from './editions.js';
import { horizon, ledge } from './landscape.js';
import { dragon } from './dragon.js';
import { title } from './title.js';

function render(canvas, w, h, draw) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  draw(createPen(ctx));
}

export function decorate() {
  const texture = surface(568);
  const paper = createPaper(texture, '#fff8e9');
  paper.draw(568, 568);
  paper.weather(568, 568);
  document.body.style.backgroundImage = 'url(' + texture.canvas.toDataURL('image/webp', 0.83) + ')';
  render(document.querySelector('#lettering'), 340, 138, title);

  const drawSub = (canvas, linework) => {
    render(canvas, 296, 206, (pen) => {
      if (linework) {
        const { shape, oval, line, band } = pen;
        const edge = '#463e38';
        pen.shape = (path, fill, stroke, width, rough) =>
          shape(
            path,
            fill ? '#faf5e8' : null,
            stroke === null ? null : edge,
            Math.min(width ?? 1.2, 1.25),
            rough,
          );
        pen.oval = (x, y, a, b, fill, stroke, width) =>
          oval(
            x,
            y,
            a,
            b,
            fill ? '#faf5e8' : null,
            stroke === null ? null : edge,
            Math.min(width ?? 1, 1.2),
          );
        pen.line = (path) => line(path, edge, 0.92);
        pen.band = (x, y, u, v, w) => band(x, y, u, v, w, '#faf5e8', edge);
        pen.hatch = () => {};
      }
      pen.at(146, 124, -0.09, () => submarine(pen, 0.09));
    });
  };
  drawSub(document.querySelector('#color'), false);
  drawSub(document.querySelector('#ink'), true);
}

export function illustration(canvas) {
  const ctx = canvas.getContext('2d');
  const back = surface(1520, 960);
  const stillPen = createPen(back, graphite);
  const livePen = createPen(ctx, graphite);
  const paper = createPaper(ctx);
  let kind;

  function frame(seconds) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(back.canvas, 0, 0, canvas.width, canvas.height);
    ctx.setTransform(canvas.width / 760, 0, 0, canvas.height / 480, 0, 0);
    dragon(livePen, kind, editions[kind], seconds);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    paper.weather(canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'source-over';
  }

  function select(name, time) {
    kind = name;
    back.setTransform(2, 0, 0, 2, 0, 0);
    back.clearRect(0, 0, 760, 480);
    horizon(stillPen, editions[kind], kind);
    ledge(stillPen, editions[kind], kind);
    frame(time);
  }
  return { select, frame };
}
