<script>
  let { ui, park } = $props();
</script>

<div id="cue">{ui.cue}</div>
<div class="row">
  <button class="pill" id="fireNow" onclick={() => park.launch()}>Rakete zünden</button>
  <button class="pill" id="endShow" onclick={() => park.finale()}>Finale</button>
</div>
