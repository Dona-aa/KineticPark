<script>
  import WheelControls from './WheelControls.svelte';
  import CoasterControls from './CoasterControls.svelte';
  import CarouselControls from './CarouselControls.svelte';
  import NightControls from './NightControls.svelte';
  import Icon from './Icon.svelte';
  import { text } from '$lib/data/rides.js';
  let { ui, park } = $props();
  const mode = $derived(ui.mode);
  const copy = $derived(text[mode]);
  const free = $derived(mode === 1 && !ui.recording);
  let content;
  $effect(() => {
    if (ui.visitNumber && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
      const animation = content.animate(
        [
          { opacity: 0, transform: 'translateY(15px)' },
          { opacity: 1, transform: 'none' }
        ],
        { duration: 400, easing: 'ease-out' }
      );
      return () => animation.cancel();
    }
  });
</script>

<aside class={{ home: mode === 0 }}>
  <div id="content" bind:this={content}>
    <div id="tag">{copy[0]}</div>
    <h1>
      {#if mode === 0}Opening<br /> Night<span>.</span>{:else}{copy[1]}{/if}
    </h1>
    <p>
      {free
        ? 'Greif das Rad und gib ihm Schwung. Die Gondeln pendeln beim Ausrollen nach.'
        : copy[2]}
    </p>
    <div id="details">
      {#if mode === 1}<WheelControls {ui} {park} />
      {:else if mode === 2}<CoasterControls {ui} {park} />
      {:else if mode === 3}<CarouselControls {ui} {park} />
      {:else if mode === 4}<NightControls {ui} {park} />{/if}
    </div>
    <button id="next" class="primary" onclick={() => park?.visit((mode + 1) % 5)}>{copy[3]}</button>
  </div>
</aside>
<div id="hint">
  {#if ui.hintOverride}{ui.hintOverride}{:else}
    <Icon name="hint" />{free ? 'Wirf das Rad nach links oder rechts.' : copy[4]}
  {/if}
</div>
