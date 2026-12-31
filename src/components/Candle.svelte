<svelte:options namespace="svg" />

<script>
  import { shade } from '../lib/geometry.js';

  // wentOut is the time the flame died, or undefined while it burns
  let { i, x, y, light, now, blowing, wentOut } = $props();

  const WAX = ['#8fd3ff', '#ffe066', '#ffffff'];

  // The flame leans while someone blows
  const lean = $derived(blowing ? 14 + 6 * Math.sin(now * 30 + i) : 2 * Math.sin(now * 5 + i * 2));
  const tall = $derived(blowing ? 14 : 21 + 2 * Math.sin(now * 9 + i));
  const smoke = $derived(wentOut === undefined ? 0 : now - wentOut);
</script>

<path d="M{x} {y - 40}v-6" stroke="#3b0d2b" stroke-width="2" />
<rect
  x={x - 4}
  y={y - 41}
  width="8"
  height="41"
  rx="2"
  fill={shade(WAX[i % 3], Math.max(0.75, light), light)}
/>
<path d="M{x - 4} {y - 10}l8-6v5l-8 6zM{x - 4} {y - 24}l8-6v5l-8 6z" fill={shade('#cf1d4b', light, light)} />

{#if wentOut === undefined}
  <circle cx={x} cy={y - 54} r="17" fill="#ffd36b" opacity=".3" />
  <path
    d="M{x - 5} {y - 47}Q{x - 7 + lean * 0.4} {y - 56} {x + lean} {y - 46 - tall}Q{x + 8 + lean * 0.4} {y -
      56} {x + 5} {y - 47}Q{x} {y - 41} {x - 5} {y - 47}Z"
    fill="#ffb52e"
  />
  <ellipse cx={x + lean * 0.15} cy={y - 49} rx="2.6" ry="5" fill="#fff6cf" />
{:else if smoke < 1.6}
  <path
    d="M{x} {y - 46}q{-8 - smoke * 4} {-10 - smoke * 8} 2 {-20 - smoke * 14}t3 {-14 - smoke * 10}"
    fill="none"
    stroke="#e8d5df"
    stroke-width="3"
    stroke-linecap="round"
    opacity={0.7 * (1 - smoke / 1.6)}
  />
{/if}
