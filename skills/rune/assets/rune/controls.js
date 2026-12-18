const directions = new Map([
  ['ArrowLeft', 'left'],
  ['KeyA', 'left'],
  ['ArrowRight', 'right'],
  ['KeyD', 'right'],
  ['ArrowUp', 'up'],
  ['KeyW', 'up'],
  ['ArrowDown', 'down'],
  ['KeyS', 'down'],
]);

export function bindControls(field, stage, handlers) {
  const events = new AbortController();
  const { signal } = events;
  const held = new Set();
  let pointer;
  function release() {
    held.clear();
    pointer = undefined;
    handlers.release?.();
  }
  function leave() {
    release();
    handlers.leave?.();
  }
  window.addEventListener(
    'keydown',
    (event) => {
      if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.isComposing)
        return;
      if (event.target.closest?.('input,textarea,select,[contenteditable=true],dialog[open]')) return;
      const direction = directions.get(event.code);
      if (direction) {
        event.preventDefault();
        held.add(event.code);
        if (!event.repeat) handlers.move?.(direction, stage.view);
      } else if (!event.repeat && handlers.key?.(event.code)) {
        event.preventDefault();
      }
    },
    { signal },
  );
  window.addEventListener('keyup', (event) => held.delete(event.code), { signal });
  field.addEventListener(
    'pointerdown',
    (event) => {
      if (!event.isPrimary || event.button !== 0 || pointer !== undefined) return;
      field.focus({ preventScroll: true });
      field.setPointerCapture(event.pointerId);
      pointer = event.pointerId;
      handlers.press?.(stage.point(event), stage.view);
    },
    { signal },
  );
  field.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerId === pointer) handlers.drag?.(stage.point(event), stage.view);
    },
    { signal },
  );
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    field.addEventListener(
      type,
      (event) => {
        if (event.pointerId === pointer) {
          pointer = undefined;
          handlers.release?.();
        }
      },
      { signal },
    );
  }
  window.addEventListener('blur', leave, { signal });
  document.addEventListener(
    'visibilitychange',
    () => {
      if (document.hidden) leave();
    },
    { signal },
  );
  return {
    down(direction) {
      for (const code of held) if (directions.get(code) === direction) return true;
      return false;
    },
    clear: release,
    destroy() {
      release();
      events.abort();
    },
  };
}
