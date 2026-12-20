// Native Animation timelines drive the scene. Only pose sampling and drawing use RAF.
export function progress(a) {
  return a.effect.getComputedTiming().progress ?? 0;
}

// Targetless clocks and DOM interpolation targets live for one mounted park.
export function createTimelines() {
  const clocks = new Set(),
    targets = [];
  function clock(duration, iterations = 1, easing = 'linear') {
    let a = new Animation(
      new KeyframeEffect(null, [], { duration, iterations, easing, fill: 'both' }),
      document.timeline
    );
    a.currentTime = 0;
    clocks.add(a);
    a.oncancel = () => clocks.delete(a);
    return a;
  }
  function proxy(frames, opts) {
    let el = document.createElement('div');
    el.style.cssText = 'position:absolute;width:1px;height:1px;top:-100px;pointer-events:none';
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
    targets.push(el);
    let a = el.animate(frames, opts);
    clocks.add(a);
    a.pause();
    return a;
  }

  return {
    clock,
    proxy,
    destroy() {
      for (const a of clocks) {
        a.oncancel = null;
        a.cancel();
      }
      clocks.clear();
      for (const el of targets) el.remove();
    }
  };
}
