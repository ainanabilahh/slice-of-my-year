<svelte:options namespace="svg" />

<script>
  import { sliceShapes } from '../lib/geometry.js';

  let { cake, i, angle, at, light } = $props();

  const slice = $derived(sliceShapes(cake, i, angle, at, light));
</script>

{#each slice.shapes as { d, fill }, j (j)}
  <path {d} {fill} stroke={fill} stroke-width=".7" stroke-linejoin="round" />
{/each}
{#each slice.dots as { x, y, r, fill }, j (j)}
  <circle cx={x} cy={y} {r} {fill} />
{/each}
