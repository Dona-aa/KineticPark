import { createRandom, V, TAU, abs, max, min, each, clamp, mod } from '../scene/math.js';
import { buildModel, disposeModel } from '../scene/model.js';
import { createViewport } from '../scene/viewport.js';
import { createOverlay } from '../scene/overlay.js';
import { createPose } from '../animation/pose.js';
import { createTimelines, progress } from '../animation/timelines.js';
import { buildProfile, timeAt } from '../animation/coaster.js';
import { createFireworks } from '../animation/fireworks.js';
import { durations } from '../data/rides.js';
import { listen } from './inputs.js';

// Browser resources and simulation state belong to this mount only.
export function createController({ canvas, overlay, dusk }, ui) {
  const random = createRandom(),
    { rand } = random;
  const model = buildModel(random);
  const { horses, hub, trackSample } = model;
  const timelines = createTimelines(),
    { clock, proxy } = timelines;
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const viewport = createViewport(canvas, overlay, model, clock, reduce, ui);
  const { project, where } = viewport;
  const fireworks = createFireworks(clock, rand);
  let mode = 0,
    dirty = true,
    drag = null,
    night = 0,
    bounceClock = 0,
    frameId;
  let masters = durations.map((d, i) => clock(d, i === 4 ? 1 : Infinity)),
    speeds = [1, 1, 1, 1, 1],
    sign = [1, 1, 1, 1, 1];
  const master = () => masters[mode];
  const isPlaying = () => master().playState === 'running';
  let wheelPhase = 0.052,
    travel = 0.17,
    orbit = 0.08,
    sway = 0,
    coast = null,
    throwStart = 0,
    throwBy = 0;
  const heights = each(8, (i) => 0.64),
    horseMotions = horses.map(() =>
      proxy([{ opacity: 0 }, { opacity: 0.64 }, { opacity: 0 }], {
        duration: 1760,
        iterations: Infinity,
        easing: 'ease-in-out'
      })
    );
  let choice = 0,
    curve = 'gravity',
    taps = [],
    lastTap = 0;
  let paths = each(361, (i) => trackSample(i / 360)),
    profile = [];
  let trainMotion = proxy([{ opacity: 0 }, { opacity: 1 }], { duration: 9800, fill: 'both' });
  let zone = null,
    zoneKind = 'slow',
    scatter = 220;
  let echo = null,
    recording = true;

  const glow = createOverlay(overlay, viewport, model, paths, fireworks);
  function changeCurve(name) {
    curve = name;
    ui.curve = curve;
    profile = buildProfile(paths, curve, zone, zoneKind);
    trainMotion.effect.setKeyframes(profile.map((offset, j) => ({ opacity: j / 360, offset })));
  }

  const timeOf = (p) => timeAt(profile, p);
  changeCurve(curve);
  const lightMotions = each(8, () => clock(1760, Infinity));
  const applyPose = createPose(model, clock, horseMotions, lightMotions);
  const duskAnimation = dusk.animate(
    [{ opacity: 0 }, { opacity: 1, offset: 0.44 }, { opacity: 1 }],
    { duration: durations[4], fill: 'both' }
  );
  duskAnimation.pause();
  function pattern(name) {
    ui.pattern = name;
    horseMotions.forEach((a, i) => {
      let delay =
        name === 'wave'
          ? -i * 220
          : name === 'alternate'
            ? -(i % 2) * 880
            : name === 'custom'
              ? -i * scatter
              : 0;
      a.effect.updateTiming({ delay });
      lightMotions[i].effect.updateTiming({ delay });
    });

    ui.gap = name === 'wave' ? 220 : name === 'together' ? 0 : name === 'alternate' ? 880 : scatter;
  }
  pattern('wave');
  const cue = (t, start, end) => {
    let p = clamp((t - start) / (end - start));
    return p * p * (3 - 2 * p);
  };
  function shoot(x, y) {
    const time = progress(master()) * 18000;
    if (time > 16400) setPosition(0.79);
    let instant = progress(master()) * 18000;
    let at = clamp(instant + 510, 510, 17000);

    fireworks.add(x, y, at);
    sign[4] = 1;
    run();
    dirty = true;
  }

  // Read the active timeline once per frame, then apply it to the scene.
  function sample() {
    let t = master().currentTime || 0,
      p = progress(master()),
      show = mode === 4;
    if (mode === 0) {
      wheelPhase = mod(2 * p + 0.058);
      travel = mod(3 * p + 0.13);
      orbit = mod(2 * p + 0.09);
      bounceClock = p * 24000;
    }
    if (mode === 1) {
      wheelPhase = coast ? mod(throwStart + throwBy * progress(coast)) : echo ? echoPose(p) : p;
    }
    if (mode === 2) {
      trainMotion.currentTime = p * 9800;
      travel = +getComputedStyle(trainMotion.effect.target).opacity;
    }
    if (mode === 3) {
      orbit = p;
      bounceClock = mod(t, 8800);
    }
    if (show) {
      wheelPhase = echo
        ? echoPose(((p * 18) / echo.seconds) * speeds[1] * sign[1])
        : mod(p * 1.75 * speeds[1] * sign[1]);
      trainMotion.currentTime = 9800 * mod(p * 2 * speeds[2] * sign[2]);
      travel = +getComputedStyle(trainMotion.effect.target).opacity;
      orbit = p * 2 * speeds[3] * sign[3];
      bounceClock = mod(t * speeds[3] * sign[3], 8800);

      duskAnimation.currentTime = t;
    }
    night = show ? cue(p, 0.01, 0.46) : 0;

    applyPose({
      show,
      t,
      night,
      wheelPhase,
      coast,
      sway,
      travel,
      orbit,
      bounceClock,
      drag,
      heights
    });
  }
  function stopped() {
    return coast ? coast.playState !== 'running' : !isPlaying();
  }

  function controls() {
    ui.playing = !stopped();
    ui.reverse = sign[mode] === -1;
    ui.speed = speeds[mode];
  }
  function updateProgress() {
    let p = coast ? wheelPhase : progress(master());
    let val =
      mode === 1
        ? Math.round(360 * wheelPhase) + '°'
        : mode === 2
          ? Math.round(travel * 100) + '%'
          : mode === 3
            ? Math.round(orbit * 360) + '°'
            : ((p * durations[mode]) / 1000).toFixed(1) + ' s';

    ui.value = val;
    ui.position = Math.round(1000 * (mode === 2 ? travel : p));
    if (mode === 4)
      ui.cue =
        p < 0.09
          ? 'Abendlicht'
          : p < 0.36
            ? 'Lichter an'
            : p < 0.47
              ? 'Tore auf'
              : p < 0.997
                ? 'Feuerwerk'
                : 'Der Park ist offen!';
  }
  function mark() {
    if (mode > 0 && mode < 4) ui.visited[mode] = true;
  }
  function choose(i) {
    choice = i;
    ui.horse = i;
    ui.height = Math.round(heights[i] * 100);
  }
  function lift(i, v) {
    heights[i] = clamp(v, 0.08, 1);
    horseMotions[i].effect.setKeyframes([{ opacity: 0 }, { opacity: heights[i] }, { opacity: 0 }]);
    choose(i);
    dirty = true;
    mark();
  }
  function tempo() {
    let now = performance.now(),
      delta = now - lastTap;
    if (delta > 2200) taps = [];
    else if (delta >= 150 && lastTap) taps.push(delta);
    lastTap = now;

    ui.taps = taps.length + 1;
    ui.tapNumber++;
    if (taps.length === 3) {
      let d = (taps[0] + taps[1] + taps[2]) / 3;
      setSpeed(clamp(880 / d, 0.25, 2.5));
      if (!isPlaying()) run();
      lastTap = 0;
      taps = [];
      mark();
    }
  }

  // A generous iteration offset allows reverse playback across the loop boundary.
  function setPosition(p) {
    let a = master(),
      d = durations[mode];
    a.currentTime = mode === 4 ? clamp(p) * d : (400 + clamp(p, 0, 0.999999)) * d;
    dirty = true;
  }
  function stopCoast() {
    if (!coast) return;
    let c = coast;
    wheelPhase = mod(throwStart + throwBy * progress(c));
    coast = null;
    c.cancel();
    masters[1].currentTime = (400 + wheelPhase) * 12000;
    dirty = true;
  }
  function run() {
    stopCoast();
    let a = master(),
      d = durations[mode];
    if (
      mode === 4 &&
      ((progress(a) >= 0.99999 && sign[mode] > 0) || (progress(a) < 0.00001 && sign[mode] < 0))
    )
      a.currentTime = sign[mode] > 0 ? 0 : d;
    if (mode !== 4 && a.currentTime < d * 4) setPosition(progress(a));
    a.playbackRate = sign[mode] * speeds[mode] * (mode === 1 && echo ? 12 / echo.seconds : 1);
    a.play();
    dirty = true;
    controls();
  }
  function pause() {
    stopCoast();
    master().pause();
    dirty = true;
    controls();
  }
  function setSpeed(v) {
    speeds[mode] = v;
    master().updatePlaybackRate(sign[mode] * v * (mode === 1 && echo ? 12 / echo.seconds : 1));
    if (coast) coast.updatePlaybackRate(v);
    controls();
    mark();
  }

  function zoneUI() {
    ui.zone = zone;
    ui.zoneKind = zoneKind;
  }
  function setZone(p) {
    let here = travel;
    zone = p;
    changeCurve(curve);
    setPosition(timeOf(here));
    zoneUI();
    dirty = true;
    if (p !== null) mark();
  }

  function wheelUI() {
    ui.recording = recording;
    ui.hasLoop = !!echo;
    ui.capturing = false;
  }
  const recorded = proxy([{ opacity: 0 }, { opacity: 1 }], { duration: 12000, fill: 'both' });
  function record(g) {
    let low = Math.min(...g.moves.map((q) => q[1])),
      high = Math.max(...g.moves.map((q) => q[1])),
      span = max(0.0001, high - low);
    let last = g.moves.at(-1)[0];
    if (last <= 0 || span < 0.005) return;
    let keys = g.moves.map((q) => ({
      offset: (0.46 * q[0]) / last,
      opacity: clamp((q[1] - low) / span)
    }));
    recorded.effect.setKeyframes([
      ...keys,
      ...keys
        .slice()
        .reverse()
        .map((k) => ({ offset: 1 - k.offset, opacity: k.opacity }))
    ]);
    echo = { low, span, seconds: clamp(last / 1000, 0.68, 4.8) * 2.18 };
    setPosition(0.46);
    speeds[1] = 1;
    sign[1] = 1;
    run();
    wheelUI();
  }
  function echoPose(p) {
    recorded.currentTime = 12000 * mod(p);
    return mod(echo.low + echo.span * parseFloat(getComputedStyle(recorded.effect.target).opacity));
  }
  function visit(m) {
    stopCoast();
    master().pause();
    mode = m;
    ui.mode = m;
    ui.visitNumber++;
    ui.hintOverride = '';
    drag = null;
    if (mode === 1) setPosition(echo ? 0 : wheelPhase);
    if (mode === 2) setPosition(timeOf(travel));
    if (mode === 3) setPosition(orbit);
    if (mode === 4) {
      sign[4] = 1;
      setPosition(0);
    }
    if (!mode) setPosition(0);

    if (mode === 3) {
      taps = [];
      lastTap = 0;
      ui.taps = 0;
    }
    wheelUI();
    zoneUI();
    viewport.visit(m);
    if (!reduce || m === 4) run();
    else pause();
    dirty = true;
  }
  function fling(v) {
    stopCoast();
    if (abs(v) < 0.00006 || reduce) return;
    throwStart = wheelPhase;
    throwBy = clamp(v * 530, -0.93, 0.93);
    sway = clamp(v * 135, -0.255, 0.255);
    coast = clock(480 + abs(throwBy) * 1560, 1, 'cubic-bezier(.14,.61,.28,1)');
    let c = coast;
    c.play();
    controls();
    c.finished
      .then(() => {
        if (coast === c) {
          stopCoast();
          controls();
        }
      })
      .catch(() => {});
  }
  let mouse = (e) => {
    let b = canvas.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  };
  let bearing = (p) => {
    let o = where(hub);
    return Math.atan2(p.y - o.y, p.x - o.x) / TAU;
  };
  function nearest(p, arr) {
    let best = Infinity,
      index = 0;
    arr.forEach((q, i) => {
      let d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
      if (d < best) {
        best = d;
        index = i;
      }
    });
    return [index, Math.sqrt(best)];
  }
  function railPoint(p) {
    return (
      nearest(
        p,
        paths.map((s) => project(s.p))
      )[0] / 360
    );
  }
  function dragTrain(p) {
    let f = railPoint(p);
    setPosition(timeOf(f));
    mark();
  }

  function pointerdown(e) {
    if (drag || e.button !== 0) return;
    let p = mouse(e);
    canvas.setPointerCapture(e.pointerId);
    drag = { ...p, id: e.pointerId, angle: viewport.angle, at: performance.now(), moved: false };
    if (mode === 1) {
      pause();
      echo = null;
      setPosition(wheelPhase);
      drag.start = wheelPhase;
      drag.last = bearing(p);
      drag.velocity = 0;
      drag.since = performance.now();
      drag.turn = wheelPhase;
      drag.moves = [[0, wheelPhase]];
      if (recording) ui.capturing = true;
    } else if (mode === 2) {
      drag.inTrain = true;
    } else if (mode === 3) {
      let [i, d] = nearest(
        p,
        horses.map((h) => where(h))
      );
      if (d > viewport.H * 0.17) {
        drag = null;
        return;
      }
      choose(i);
      drag.horse = i;
      drag.start = heights[i];
      drag.run = isPlaying();
      pause();
      dirty = true;
    }
  }

  function pointermove(e) {
    if (!drag || drag.id !== e.pointerId) return;
    let p = mouse(e),
      dx = p.x - drag.x,
      dy = p.y - drag.y;
    drag.moved ||= abs(dx) + abs(dy) > 3;
    if (mode === 1) {
      let a = bearing(p),
        delta = mod(a - drag.last + 0.5) - 0.5,
        time = performance.now();
      drag.turn += delta;
      if (time - drag.since > drag.moves.at(-1)[0]) drag.moves.push([time - drag.since, drag.turn]);
      drag.start = mod(drag.start + delta);
      drag.velocity = 0.48 * drag.velocity + (0.52 * delta) / max(12, time - drag.at);
      drag.at = time;
      drag.last = a;
      setPosition(drag.start);
      wheelPhase = drag.start;
      mark();
    } else if (mode === 2) {
      if (drag.moved) {
        pause();
        dragTrain(p);
      }
    } else if (mode === 3) lift(choice, drag.start - (dy * viewport.view[3]) / viewport.H);
    else if (drag.moved) {
      viewport.rotate(drag.angle - (dx * 4) / viewport.W);
      dirty = true;
    }
  }
  function pointerup(e) {
    const { W, H } = viewport;
    if (!drag || drag.id !== e.pointerId) return;
    let d = drag;
    drag = null;
    if (mode === 1) {
      if (d.moved) {
        if (recording) record(d);
        else fling(performance.now() - d.at > 145 ? 0 : d.velocity);
        mark();
      }
      wheelUI();
    }
    if (mode === 2 && !d.moved) {
      setZone(railPoint(mouse(e)));
      if (!isPlaying()) run();
    }
    if (mode === 4 && !d.moved) shoot(d.x / W, min(0.48, d.y / H));
    if (mode === 3) {
      dirty = true;
      if (d.run) run();
    }
    if (!mode && !d.moved) {
      let p = mouse(e),
        [i, r] = nearest(p, [where(hub), project(V(3, 3, -3.5)), project(V(4.7, 2.7, 2.28))]);
      if (r < min(H, W) * 0.225) visit(i + 1);
    }
  }

  function pointercancel() {
    if (drag?.run) run();
    drag = null;
    wheelUI();
    dirty = true;
  }
  function wheel(e) {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    viewport.zoomBy(e.deltaY);
    dirty = true;
  }
  function resize() {
    viewport.resize();
    dirty = true;
  }
  function reset() {
    echo = null;
    recording = true;
    zone = null;
    zoneKind = 'slow';
    scatter = 220;
    fireworks.reset();
    ui.visited.fill(false);
    sign.fill(1);
    speeds.fill(1);
    heights.fill(0.64);
    horseMotions.forEach((a) =>
      a.effect.setKeyframes([{ opacity: 0 }, { opacity: 0.64 }, { opacity: 0 }])
    );
    pattern('wave');
    choose(0);
    changeCurve('gravity');
    visit(0);
  }
  const actions = {
    visit,
    reset,
    resize,
    tempo,
    setSpeed,
    choose,
    toggle() {
      stopped() ? run() : pause();
      mark();
    },
    reverse() {
      stopCoast();
      sign[mode] *= -1;
      run();
      mark();
    },
    start() {
      pause();
      setPosition(0);
      sign[mode] = 1;
      controls();
    },
    seek(p) {
      pause();
      setPosition(mode === 2 ? timeOf(p) : p);
      mark();
      sample();
      updateProgress();
    },
    async fullscreen() {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        ui.hintOverride = 'Für Vollbild die Datei direkt im Browser öffnen.';
      }
    },
    selectWheel(on) {
      if (recording === on) return;
      recording = on;
      stopCoast();
      echo = null;
      setPosition(wheelPhase);
      run();
      wheelUI();
    },
    selectZone(kind) {
      if (kind !== 'remove') zoneKind = kind;
      setZone(kind === 'remove' ? null : (zone ?? travel));
    },
    selectProfile(name) {
      let p = travel;
      changeCurve(name);
      setPosition(timeOf(p));
      mark();
      dirty = true;
    },
    setPattern(name, offset = scatter) {
      scatter = offset;
      pattern(name);
      mark();
      dirty = true;
    },
    setHeight(cm) {
      lift(choice, cm / 100);
    },
    launch() {
      shoot(0.42 + rand() * 0.46, 0.11 + rand() * 0.24);
    },
    finale() {
      setPosition(0.695);
      sign[4] = 1;
      run();
    },
    destroy() {
      cancelAnimationFrame(frameId);
      detach();
      coast = null;
      duskAnimation.cancel();
      timelines.destroy();
      viewport.dispose();
      disposeModel(model);
    }
  };
  function frame() {
    if (
      !document.hidden &&
      (dirty || viewport.flying || !stopped() || (master().playState === 'finished' && ui.playing))
    ) {
      sample();
      viewport.draw(night);
      glow(mode, zone, zoneKind, night, progress(master()) * durations[4]);
      updateProgress();
      controls();
      dirty = false;
    }
    frameId = requestAnimationFrame(frame);
  }
  const detach = listen(canvas, ui, actions, {
    pointerdown,
    pointermove,
    pointerup,
    pointercancel,
    wheel
  });
  resize();
  visit(0);
  frame();
  ui.loaded = true;
  return actions;
}
