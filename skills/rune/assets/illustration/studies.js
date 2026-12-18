import { createPen } from '../rune/pen.js';
import { createPaper } from '../rune/paper.js';
import { initial } from './initial.js';
import { moth } from './moth.js';
import { lantern } from './lantern.js';

const pieces = [
  { name: 'Rose initial', slug: 'rose-initial', draw: initial },
  { name: 'Moon moth', slug: 'moon-moth', draw: moth },
  { name: 'Chapel lantern', slug: 'chapel-lantern', draw: lantern },
];

function render(draw, size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const pen = createPen(ctx);
  pen.at(size / 2, size / 2, 0, () => draw(pen), size / 360);
  ctx.globalCompositeOperation = 'source-atop';
  createPaper(ctx).weather(size, size);
  return canvas;
}

function download(piece) {
  const link = document.createElement('a');
  link.href = render(piece.draw, 1440).toDataURL('image/png');
  link.download = 'rune-' + piece.slug + '.png';
  link.click();
}

export function mountStudies(container) {
  for (const piece of pieces) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Download ' + piece.name + ' as a transparent PNG');
    const preview = render(piece.draw, 720);
    preview.setAttribute('aria-hidden', 'true');
    button.append(preview, piece.name);
    button.onclick = () => download(piece);
    container.append(button);
  }
}
