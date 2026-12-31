<svelte:options namespace="svg" />

<script>
  import { TOPPINGS } from '../lib/toppings.js';

  // kind is a name from toppings.js, or "e:" and an emoji
  let { kind } = $props();
</script>

{#if kind.startsWith('e:')}
  <text y="-7" text-anchor="middle" font-size="38">{kind.slice(2)}</text>
{:else}
  <!-- Our own drawings, never something a person typed -->
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html (TOPPINGS[kind] ?? TOPPINGS.star).drawing}
{/if}
