<script>
  let { ui, park } = $props();
  const message = $derived(
    !ui.recording
      ? 'Gib dem Rad Schwung und lass es ausrollen.'
      : ui.capturing
        ? 'Aufnahme läuft …'
        : ui.hasLoop
          ? 'Deine Bewegung läuft in Schleife.'
          : 'Bereit für deine Bewegung.'
  );
</script>

<div class="row">
  <button
    id="record"
    class={['pill', { on: ui.recording }]}
    aria-pressed={ui.recording}
    onclick={() => park.selectWheel(true)}>Nachspielen</button
  >
  <button
    id="free"
    class={['pill', { on: !ui.recording }]}
    aria-pressed={!ui.recording}
    onclick={() => park.selectWheel(false)}>Freilauf</button
  >
</div>
<div id="recinfo" role="status">{message}</div>
