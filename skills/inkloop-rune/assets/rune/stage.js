import { createPaper } from './paper.js';
import { createPen } from './pen.js';
import { surface } from './surface.js';

const delta = 1 / 120;

export function createStage(canvas, field, options) {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) throw new Error('Rune needs a browser with Canvas 2D.');
  const back = surface(1);
  const paper = createPaper(back, options.tint);
  const finish = createPaper(ctx);
  const ground = createPen(back, options.colors);
  const pen = createPen(ctx, options.colors);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const events = new AbortController();
  const { signal } = events;
  const manual = new URLSearchParams(location.search).has('still');
  let view,
    frame,
    last,
    dirty = true,
    remainder = 0;

  function resize() {
    const page = canvas.getBoundingClientRect();
    const box = field.getBoundingClientRect();
    if (!box.width || !box.height || !page.width || !page.height) return;
    const density = Math.min(
      devicePixelRatio || 1,
      2.5,
      Math.sqrt(3800000 / (page.width * page.height)),
    );
    canvas.width = back.canvas.width = Math.round(page.width * density);
    canvas.height = back.canvas.height = Math.round(page.height * density);
    const portrait = box.height > box.width;
    const unit = Math.min(box.width / (portrait ? 480 : 1000), box.height / (portrait ? 740 : 490));
    view = {
      width: box.width / unit,
      height: box.height / unit,
      portrait,
      reduced: motion.matches,
      scale: unit * density,
      left: (box.left - page.left) * density,
      top: (box.top - page.top) * density,
    };
    dirty = true;
    render();
  }

  function inField(context, brush, draw) {
    context.save();
    try {
      context.setTransform(view.scale, 0, 0, view.scale, view.left, view.top);
      context.beginPath();
      context.rect(0, 0, view.width, view.height);
      context.clip();
      brush.seed(1);
      draw(brush, view);
    } finally {
      context.restore();
    }
  }

  function render() {
    if (!view || signal.aborted) return;
    const { width, height } = canvas;
    if (dirty) {
      back.setTransform(1, 0, 0, 1, 0, 0);
      paper.draw(width, height);
      if (options.ground) inField(back, ground, options.ground);
      dirty = false;
    }
    ctx.drawImage(back.canvas, 0, 0);
    inField(ctx, pen, options.draw);
    finish.weather(width, height);
  }

  function step(ticks = 1) {
    if (!Number.isSafeInteger(ticks) || ticks < 0)
      throw new RangeError('Specify a nonnegative tick count.');
    if (!view || signal.aborted) return;
    for (let i = 0; i < ticks; i++) options.update?.(delta, view);
    render();
  }

  function play(now) {
    if (signal.aborted) return;
    if (!document.hidden) {
      if (last !== undefined) remainder += Math.max(0, Math.min((now - last) / 1000, 0.1));
      const ticks = Math.floor(remainder / delta);
      remainder -= ticks * delta;
      if (ticks) step(ticks);
      last = now;
    }
    frame = requestAnimationFrame(play);
  }

  function point(event) {
    const rect = field.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) * view.width) / rect.width,
      y: ((event.clientY - rect.top) * view.height) / rect.height,
    };
  }

  const observer = new ResizeObserver(resize);
  observer.observe(field);
  observer.observe(canvas);
  motion.addEventListener('change', resize, { signal });
  document.addEventListener(
    'visibilitychange',
    () => {
      last = undefined;
      remainder = 0;
    },
    { signal },
  );
  resize();
  if (!manual && options.update) frame = requestAnimationFrame(play);

  function destroy() {
    cancelAnimationFrame(frame);
    observer.disconnect();
    events.abort();
    back.canvas.width = 1;
  }

  return {
    step,
    render,
    point,
    destroy,
    get view() {
      return view;
    },
    refresh() {
      dirty = true;
      render();
    },
  };
}
