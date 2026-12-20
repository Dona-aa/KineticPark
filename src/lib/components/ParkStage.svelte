<script>
  import { onMount } from 'svelte';
  import { navigation } from '$lib/data/rides.js';
  import RidePanel from './RidePanel.svelte';
  let { ui, park = $bindable() } = $props();
  let canvas, overlay, dusk;
  let failed = $state(false);
  onMount(() => {
    let disposed = false;
    // Import Three.js only after the canvas nodes have been hydrated.
    import('$lib/park/controller.js')
      .then(({ createController }) => {
        if (!disposed) park = createController({ canvas, overlay, dusk }, ui);
      })
      .catch((error) => {
        console.error(error);
        if (!disposed) failed = true;
      });
    return () => {
      disposed = true;
      park?.destroy();
    };
  });
</script>

<main class={{ close: ui.mode > 0 && ui.mode < 4 }}>
  <div id="dusk" bind:this={dusk} hidden={ui.mode !== 4}></div>
  <canvas id="model" aria-label="Kinetic Park in 3D" bind:this={canvas}></canvas>
  <canvas id="glow" aria-hidden="true" bind:this={overlay}></canvas>
  <div id="fire" hidden={ui.mode !== 4}></div>
  {#each ui.pins as pin, i}
    <button
      class={['pin', { ok: ui.visited[i + 1] }]}
      data-to={i + 1}
      hidden={!ui.loaded || ui.mode !== 0}
      style:left={pin.x + 'px'}
      style:top={pin.y + 'px'}
      onclick={() => park.visit(i + 1)}>{navigation[i + 1]}</button
    >
  {/each}
  {#if failed}
    <aside role="alert">Der Park konnte nicht geladen werden. Bitte lade die Seite neu.</aside>
  {:else}
    <RidePanel {ui} {park} />
  {/if}
</main>
