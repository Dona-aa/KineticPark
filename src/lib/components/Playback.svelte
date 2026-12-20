<script>
  import RangeControl from './RangeControl.svelte';
  import Icon from './Icon.svelte';
  import { names, endLabels } from '$lib/data/rides.js';
  let { park, ui } = $props();
  const playTitle = $derived(ui.playing ? 'Pause (Leertaste)' : 'Abspielen (Leertaste)');
</script>

<footer>
  <div id="caption"><small>Wiedergabe</small>{names[ui.mode]}</div>
  <div class="row">
    <button
      id="start"
      title="Zum Anfang (S)"
      aria-label="Zum Anfang (S)"
      onclick={() => park?.start()}><Icon name="start" /></button
    >
    <button id="play" title={playTitle} aria-label={playTitle} onclick={() => park?.toggle()}
      ><Icon name={ui.playing ? 'pause' : 'play'} /></button
    >
    <button
      id="rev"
      class={{ on: ui.reverse }}
      aria-pressed={ui.reverse}
      title="Richtung wechseln (R)"
      aria-label="Richtung wechseln (R)"
      onclick={() => park?.reverse()}><Icon name="rev" /></button
    >
  </div>
  <div id="mixer">
    <span id="value">{ui.value}</span>
    <RangeControl
      id="seek"
      label="Position"
      max={1000}
      value={ui.position}
      onchange={(v) => park?.seek(v / 1000)}
    />
    <span id="end">{endLabels[ui.mode]}</span>
  </div>
  <div class="row" id="rate">
    <label for="speed">Tempo</label>
    <RangeControl
      id="speed"
      label="Tempo"
      min={0.25}
      max={2.5}
      step={0.05}
      value={ui.speed}
      onchange={(v) => park?.setSpeed(v)}
    />
    <output id="factor">{+ui.speed.toFixed(2)}×</output>
  </div>
</footer>
