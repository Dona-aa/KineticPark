<script>
  let { id, label, min = 0, max, step = 1, value, onchange } = $props();
  const fill = $derived(((value - min) / (max - min)) * 100);
</script>

<input
  type="range"
  {id}
  aria-label={label}
  {min}
  {max}
  {step}
  {value}
  style:--p={fill + '%'}
  oninput={(e) => onchange(e.currentTarget.valueAsNumber)}
/>
