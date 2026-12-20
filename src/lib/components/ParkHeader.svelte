<script>
  import Icon from './Icon.svelte';
  import { navigation } from '$lib/data/rides.js';
  let { ui, park } = $props();
  let plate;
  const count = $derived(ui.visited.filter(Boolean).length);
  $effect(() => {
    if (count > 0)
      plate.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }],
        { duration: 380 }
      );
  });
</script>

<header>
  <button id="brand" data-to="0" onclick={() => park?.visit(0)}
    ><Icon name="brand" />Kinetic Park</button
  >
  <nav aria-label="Attraktionen">
    {#each navigation as label, i}
      <button
        data-to={i}
        class={{ on: ui.mode === i }}
        aria-current={ui.mode === i ? 'page' : undefined}
        onclick={() => park?.visit(i)}>{label}</button
      >
    {/each}
  </nav>
  <div id="tools">
    <span id="plate" bind:this={plate} title="Attraktionen ausprobiert"
      ><Icon name="ticket" /><span id="count">{count} / 3</span></span
    >
    <button
      id="reset"
      title="Park zurücksetzen"
      aria-label="Park zurücksetzen"
      onclick={() => park?.reset()}><Icon name="reset" /></button
    >
    <button id="full" title="Vollbild" aria-label="Vollbild" onclick={() => park?.fullscreen()}
      ><Icon name="full" /></button
    >
  </div>
</header>
