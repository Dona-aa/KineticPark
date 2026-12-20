<script>
  import { profiles } from '$lib/data/rides.js';
  let { ui, park } = $props();
  const slow = $derived(ui.zoneKind === 'slow');
</script>

<div class="row">
  <button
    class={['pill', { on: slow }]}
    id="slow"
    aria-pressed={slow}
    onclick={() => park.selectZone('slow')}>Zeitlupe</button
  >
  <button
    class={['pill', { on: !slow }]}
    id="boost"
    aria-pressed={!slow}
    onclick={() => park.selectZone('boost')}>Turbo</button
  >
  <button
    class="pill"
    id="remove"
    disabled={ui.zone == null}
    onclick={() => park.selectZone('remove')}>Löschen</button
  >
</div>
<div id="zoneInfo" role="status">
  {#if ui.zone == null}Wähle eine Stelle auf der Bahn.{:else}{slow ? 'Zeitlupe' : 'Turbo'} bei {Math.round(
      ui.zone * 100
    )} % der Strecke{/if}
</div>
<label class="field" for="curve">Fahrprofil</label>
<select id="curve" value={ui.curve} onchange={(e) => park.selectProfile(e.currentTarget.value)}>
  {#each Object.entries(profiles) as [key, label]}<option value={key}>{label}</option>{/each}
</select>
