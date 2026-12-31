<script>
  import { evening } from '../lib/evening.svelte.js';
  import { inClaude } from '../lib/viewer.js';
  import BlowPanel from './BlowPanel.svelte';

  let { onmake, onshare, onpicture, onvideo } = $props();

  let wishText = $state('');
  let wishBox = $state();

  const year = $derived(evening.cake.year);
  const screen = $derived(evening.screen);
  const canShare = $derived(evening.own && !inClaude);
  const wishDayCame = $derived(new Date() >= new Date(year + 1, 11, 31));

  // Coming back to change the wish: start from the old one, ready to type
  export function askForWish() {
    evening.askForWish();
    queueMicrotask(() => wishBox?.focus());
  }

  function saveWish() {
    const text = wishText.trim();
    if (!text) return wishBox.focus();
    evening.makeWish(text);
    onpicture('voucher');
  }

  $effect(() => {
    if (screen?.name === 'wish') wishText = evening.wish ?? '';
  });
</script>

<section aria-live="polite">
  {#key screen}
    {#if screen?.name === 'lit'}
      <BlowPanel {onmake} />
    {:else if screen?.name === 'cut'}
      <h2>Something is hiding inside</h2>
      <button onclick={() => evening.cut()}>Cut this slice</button>
      <p>Or swipe across the cake. Slices left: {evening.count}.</p>
    {:else if screen?.name === 'win'}
      {const moment = $derived(evening.cake.wins[screen.i])}
      <h2>{moment.t}</h2>
      {#if moment.s}<p>{moment.s}</p>{/if}
      {const left = $derived(evening.count - 1 - screen.i)}
      {#if left}
        <button onclick={() => evening.cut()}>Cut the next slice</button>
        <p>Or swipe across the cake. Slices left: {left}.</p>
      {:else}
        <button onclick={() => evening.cut()}>
          {evening.viewing ? 'See the whole cake' : `Cut the ${year + 1} slice`}
        </button>
      {/if}
    {:else if screen?.name === 'wish'}
      <h2>This slice is for {year + 1}</h2>
      <label for="wish">What do you hope to celebrate next year?</label>
      <textarea
        id="wish"
        maxlength="200"
        placeholder="Write your wish here"
        bind:value={wishText}
        bind:this={wishBox}></textarea>
      <div class="row">
        <button onclick={saveWish}>Save my wish</button>
        <button class="q" onclick={() => evening.finish()}>{evening.wish ? 'Keep it' : 'Not now'}</button>
      </div>
    {:else if screen?.name === 'end'}
      <h2>{evening.count} moments. What a sweet year.</h2>
      {#if evening.viewing}
        <p>What would be on yours?</p>
        <div class="row">
          <button onclick={onmake}>Make your own</button>
          <button class="q" onclick={() => evening.replay()}>Replay</button>
        </div>
      {:else}
        <p>
          {#if !evening.wish}
            The {year + 1} slice is still empty.
          {:else if wishDayCame}
            Your {year + 1} wish: {evening.wish}
          {:else}
            Save your {year + 1} wish as an image, then look back next December to see if it came true.
          {/if}
        </p>
        <div class="row">
          {#if canShare}<button onclick={onshare}>Share cake</button>{/if}
          <button class={{ q: canShare }} onclick={() => onpicture('cake')}>Save {year} as image</button>
          <button class="q" onclick={onvideo}>Make a video</button>
          <button class="q" onclick={() => evening.replay()}>Replay</button>
          <button class="q" onclick={() => (evening.wish ? onpicture('voucher') : askForWish())}>
            {evening.wish ? `See my ${year + 1} wish` : `Fill the ${year + 1} slice`}
          </button>
        </div>
      {/if}
    {/if}
  {/key}
</section>

<style>
  section {
    position: relative;
    z-index: 1;
    padding: 8px 20px 28px;
    text-align: center;
    display: grid;
    gap: 12px;
    justify-items: center;
    align-content: start;
    min-height: 212px;
  }
  section :global(h2) {
    font-size: clamp(25px, 6.5vw, 36px);
    overflow-wrap: anywhere;
  }
  section :global(p) {
    max-width: 44ch;
    overflow-wrap: anywhere;
  }
  textarea {
    width: min(100%, 420px);
    min-height: 76px;
    border: 0;
    border-radius: 16px;
    padding: 12px 14px;
    background: #fff;
    color: #3b0d2b;
  }
</style>
