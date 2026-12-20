import { clamp } from '../scene/math.js';
// Keyboard shortcuts leave native range and select navigation alone.
export function listen(canvas, ui, actions, handlers) {
  const events = new AbortController();
  const { signal } = events;
  for (const [name, handler] of Object.entries(handlers)) {
    canvas.addEventListener(name, handler, { signal, passive: false });
  }
  window.addEventListener('resize', actions.resize, { signal });
  window.addEventListener(
    'keydown',
    (e) => {
      const { visit, tempo, setSpeed, toggle, reverse, start, fullscreen } = actions;
      const { mode, speed } = ui;
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.matches('input,select')) return;
      let k = e.key.toLowerCase();
      if (k === ' ') {
        e.preventDefault();
        if (!e.repeat) toggle();
      }
      if (k === 'arrowright') visit((mode + 1) % 5);
      if (k === 'arrowleft') visit((mode + 4) % 5);
      if (k === 'escape') visit(0);
      if (k === 'r') reverse();
      if (k === 's') start();
      if (k === 'f') fullscreen();
      if (k === 't' && mode === 3 && !e.repeat) tempo();
      if (k === 'arrowup' || k === 'arrowdown') {
        e.preventDefault();
        setSpeed(clamp(speed + (k === 'arrowup' ? 0.25 : -0.25), 0.25, 2.5));
      }
    },
    { signal }
  );
  return () => events.abort();
}
