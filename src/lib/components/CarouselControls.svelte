<script>
  import RangeControl from './RangeControl.svelte';
  import { patterns } from '$lib/data/rides.js';
  let { ui, park } = $props();
  let dot;
  const bpm = $derived(Math.round((ui.speed * 60000) / 880));
  $effect(() => {
    if (ui.tapNumber && ui.taps)
      dot.animate([{ transform: 'scale(2.1)' }, { transform: 'scale(1)' }], { duration: 290 });
  });
</script>

<button id="tap" onclick={() => park.tempo()}
  ><b bind:this={dot}></b>Takt tippen <span id="beats">{ui.taps} / 4</span> ·
  <span id="bpm">{bpm} BPM</span></button
>
<div class="row">
  {#each Object.entries(patterns) as [key, label]}
    <button
      class={['pill', { on: ui.pattern === key }]}
      data-pat={key}
      aria-pressed={ui.pattern === key}
      onclick={() => park.setPattern(key)}>{label}</button
    >
  {/each}
</div>
<label for="phase" class="field">Abstand <output id="gap">{ui.gap} ms</output></label>
<RangeControl
  id="phase"
  label="Abstand"
  max={880}
  step={10}
  value={ui.gap}
  onchange={(v) => park.setPattern('custom', v)}
/>
<div class="field">
  <select
    id="sel"
    aria-label="Pferd"
    style:width="51%"
    value={ui.horse}
    onchange={(e) => park.choose(+e.currentTarget.value)}
  >
    {#each Array(8) as _, i}<option value={i}>Pferd {i + 1}</option>{/each}
  </select>
  <output id="howHigh">{ui.height} cm</output>
</div>
<RangeControl
  id="height"
  label="Sprunghöhe"
  min={8}
  max={100}
  value={ui.height}
  onchange={(v) => park.setHeight(v)}
/>
