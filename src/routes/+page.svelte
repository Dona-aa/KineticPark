<script>
  import ParkHeader from '$lib/components/ParkHeader.svelte';
  import ParkStage from '$lib/components/ParkStage.svelte';
  import Playback from '$lib/components/Playback.svelte';
  import { createParkState } from '$lib/park/state.svelte.js';

  const ui = createParkState();
  let park = $state.raw(null);
</script>

<svelte:head><title>Kinetic Park · Opening Night</title></svelte:head>
<div id="app">
  <ParkHeader {park} {ui} />
  <ParkStage bind:park {ui} />
  <Playback {park} {ui} />
</div>
