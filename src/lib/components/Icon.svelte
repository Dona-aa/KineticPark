<script>
  let { name } = $props();
  const paths = {
    ticket: 'M2 5H22V9a3 3 0 0 0 0 6V19H2V15a3 3 0 0 0 0-6ZM15 5V7M15 11V13M15 17V19',
    reset: 'M3 5V11H9M3 11A9 9 0 1 1 5 18',
    full: 'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',
    rev: 'M21 5 12 12 21 19ZM11 5 2 12 11 19Z',
    start: 'M5 5V19M19 5 9 12 19 19Z',
    play: 'M6 4 19 12 6 20Z',
    pause: 'M8 5V19M16 5V19',
    hint: 'M4 12H20M8 8 4 12 8 16M16 8 20 12 16 16'
  };
</script>

{#if name === 'brand'}
  <svg viewBox="-24 -24 48 48" aria-hidden="true">
    <circle cy="-3" r="17" />
    <path d="M-13 21 0-3 13 21M-16 21H16M0-20V14M-17-3H17M-12-15 12 9M-12 9 12-15" />
    {#each Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4) as angle}
      <circle
        cx={17 * Math.sin(angle)}
        cy={-3 + 17 * Math.cos(angle)}
        r="2.5"
        fill="currentColor"
      />
    {/each}
  </svg>
{:else}
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path
      d={paths[name]}
      fill={name === 'play' ? 'currentColor' : undefined}
      stroke-width={name === 'pause' ? 4 : undefined}
    />
  </svg>
{/if}
