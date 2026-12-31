<svelte:options namespace="svg" />

<script>
  let { age } = $props(); // seconds since it was thrown

  const COLOURS = ['#cf1d4b', '#2f7de1', '#fff', '#1f8a70'];
  const pieces = Array.from({ length: 46 }, (_, j) => j);
</script>

{#each pieces as j (j)}
  <rect
    x={((j * 83) % 400) + 12 * Math.sin(age * 3 + j)}
    y={-30 - ((j * 47) % 200) + age * (110 + ((j * 29) % 80))}
    width="8"
    height={3 + 9 * Math.abs(Math.sin(age * 5 + j))}
    fill={COLOURS[j % 4]}
  />
{/each}
