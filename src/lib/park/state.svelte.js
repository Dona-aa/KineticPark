// Construct per route instance. No shared mutable state during server rendering.
export function createParkState() {
  const state = $state({
    mode: 0,
    visited: [false, false, false, false],
    pins: [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
      { x: 0, y: 0 }
    ],
    playing: false,
    reverse: false,
    speed: 1,
    position: 0,
    value: '0.0 s',
    recording: true,
    capturing: false,
    hasLoop: false,
    zone: null,
    zoneKind: 'slow',
    curve: 'gravity',
    pattern: 'wave',
    gap: 220,
    horse: 0,
    height: 64,
    taps: 0,
    tapNumber: 0,
    cue: 'Abendlicht',
    hintOverride: '',
    visitNumber: 0,
    loaded: false
  });
  return state;
}
