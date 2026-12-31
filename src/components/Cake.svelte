<script>
  import {
    CENTRE,
    HEIGHT,
    RADIUS,
    SQUASH,
    cos,
    point,
    shade,
    sin,
    sliceAngle,
    turnTo,
  } from '../lib/geometry.js';
  import Candle from './Candle.svelte';
  import Confetti from './Confetti.svelte';
  import NextYearGift from './NextYearGift.svelte';
  import Slice from './Slice.svelte';
  import Topping from './Topping.svelte';

  // Give it only a cake and it draws a whole one in daylight.
  // Anything else goes on the <svg> itself.
  let {
    cake,
    turn = turnTo(cake, 0),
    light = 1,
    lit = false,
    now = 0,
    out = [],
    blowing = false,
    gone = new Set(),
    pulled = null,
    pullOut = 0,
    slideOff = 0,
    knife = null,
    confetti = 0,
    viewBox = '0 0 400 450',
    svg = $bindable(),
    ...attributes
  } = $props();

  const count = $derived(cake.moments.length);
  const width = $derived(sliceAngle(cake));
  // How far from the middle the candles stand, as part of the radius
  const candleRing = $derived(count > 8 ? 0.36 : 0.27);
  const toppingSize = $derived(count > 9 ? 0.65 : count > 6 ? 0.8 : 0.95);

  // Slices still on the big plate, furthest first so that near ones cover them
  const slices = $derived(
    Array.from({ length: count + 1 }, (_, i) => ({
      i,
      start: turn + i * width,
      middle: turn + (i + 0.5) * width,
    }))
      .filter(({ i }) => !gone.has(i) && i !== pulled)
      .sort((a, b) => sin(a.middle) - sin(b.middle)),
  );

  // Toppings and candles share one order for the same reason
  const standing = $derived(
    slices
      .flatMap(({ i, middle }) => {
        const topping = { id: `topping${i}`, i, middle, depth: sin(middle) * 0.63 };
        const candle = { id: `candle${i}`, i, candle: true, depth: sin(middle) * candleRing };
        return lit && i < count
          ? [topping, { ...candle, ...point(CENTRE, middle, RADIUS * candleRing, HEIGHT) }]
          : [topping];
      })
      .sort((a, b) => a.depth - b.depth),
  );

  // The slice being served swings round and lands on the small plate
  const served = $derived.by(() => {
    if (pulled === null) return null;
    const angle = 90 + 155 * pullOut;
    const from = CENTRE.y + 0.6 * RADIUS * SQUASH;
    const plate = { x: 200 + slideOff, y: from + (386 - from) * pullOut };
    const at = {
      x: plate.x - 0.6 * RADIUS * cos(angle),
      y: plate.y - 0.6 * RADIUS * SQUASH * sin(angle),
    };
    return { angle, plate, at };
  });
</script>

{#snippet topping(i, angle, at, scale)}
  {const { x, y } = $derived(point(at, angle, RADIUS * 0.63, HEIGHT))}
  <ellipse cx={x} cy={y} rx={20 * scale} ry={6 * scale} fill="#000" opacity=".28" />
  <g
    transform="translate({x} {y}) scale({scale})"
    opacity={light < 0.95 ? Math.min(1, light + 0.12) : undefined}
  >
    {#if i === count}
      <NextYearGift year={cake.year + 1} />
    {:else}
      <Topping kind={cake.moments[i].topping} />
    {/if}
  </g>
{/snippet}

<svg bind:this={svg} {viewBox} role="img" aria-label="Year-end cake" {...attributes}>
  {#if lit}
    <defs>
      <radialGradient id="glow">
        <stop offset="0" stop-color="#ffb347" stop-opacity=".75" />
        <stop offset=".5" stop-color="#ff7a59" stop-opacity=".28" />
        <stop offset="1" stop-color="#ff7a59" stop-opacity="0" />
      </radialGradient>
    </defs>
    <circle cx="200" cy="130" r="215" fill="url(#glow)" opacity={1 - out.length / count} />
  {/if}

  <ellipse cx="200" cy={CENTRE.y + 18} rx="180" ry="88" fill="#000" opacity=".16" />
  <ellipse cx="200" cy={CENTRE.y + 11} rx="173" ry="84" fill={shade('#8fc9ee', light * 0.8, light)} />
  <ellipse cx="200" cy={CENTRE.y + 5} rx="173" ry="84" fill={shade('#d8f0ff', light, light)} />
  <ellipse cx="200" cy={CENTRE.y + 4} rx="156" ry="75" fill={shade('#b9e1f8', light, light)} />

  {#each slices as { i, start } (i)}
    <Slice {cake} {i} angle={start} at={CENTRE} {light} />
  {/each}

  {#each standing as item (item.id)}
    {#if item.candle}
      <Candle i={item.i} x={item.x} y={item.y} {light} {now} {blowing} wentOut={out[item.i]} />
    {:else}
      {@render topping(item.i, item.middle, CENTRE, toppingSize)}
    {/if}
  {/each}

  {#if served}
    {const { angle, plate, at } = $derived(served)}
    <ellipse
      cx={plate.x}
      cy={plate.y + 6}
      rx={92 * pullOut}
      ry={42 * pullOut}
      fill="#fff"
      opacity={0.95 * pullOut}
    />
    <ellipse
      cx={plate.x}
      cy={plate.y + 4}
      rx={76 * pullOut}
      ry={33 * pullOut}
      fill="#ffe3ea"
      opacity={pullOut}
    />
    <Slice {cake} i={pulled} angle={angle - width / 2} {at} {light} />
    {@render topping(pulled, angle, at, 0.95 + 0.25 * pullOut)}
  {/if}

  {#if knife}
    {const d = $derived(`M${knife.from.x} ${knife.from.y}L${knife.to.x} ${knife.to.y}`)}
    <path {d} stroke="#fff" stroke-width="6" stroke-linecap="round" />
    <path {d} stroke="#3b0d2b" stroke-width="1.5" />
  {/if}

  {#if confetti && now - confetti < 4}
    <Confetti age={now - confetti} />
  {/if}
</svg>
