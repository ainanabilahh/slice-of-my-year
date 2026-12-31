<script>
  import { tick } from 'svelte';
  import { evening } from '../lib/evening.svelte.js';
  import { inClaude } from '../lib/viewer.js';
  import BlowPanel from './BlowPanel.svelte';

  let { onmake, onshare, onpicture, onvideo } = $props();

  let wishText = $state('');
  let wishBox = $state();

  const year = $derived(evening.cake.year);
  const screen = $derived(evening.screen);
  const canShare = $derived((evening.own || evening.gift) && !inClaude);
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

  // Every step replaces the buttons. Without this, keyboards and screen readers lose their place each time.
  let section = $state();
  let hadFocus = false;
  $effect.pre(() => {
    if (screen !== undefined && section?.contains(document.activeElement)) hadFocus = true;
  });
  $effect(() => {
    if (!screen || !hadFocus) return;
    hadFocus = false;
    if (document.activeElement !== document.body) return;
    const next = screen.name === 'wish' ? section : section.querySelector('button');
    next.focus({ preventScroll: true });
  });
  // For when a dialog closed and the button that opened it is gone
  export async function takeFocus() {
    await tick();
    if (document.activeElement === document.body) section.querySelector('button')?.focus();
  }

  // Lifting a finger that was already down when the buttons changed must not press the new one
  let touched;
  function ignoreOldTouch(e) {
    if (e.detail && touched !== screen) e.stopPropagation();
  }

  $effect(() => {
    if (screen?.name === 'wish') wishText = evening.wish ?? '';
  });
</script>

<section
  aria-live="polite"
  tabindex="-1"
  bind:this={section}
  onpointerdowncapture={() => (touched = screen)}
  onclickcapture={ignoreOldTouch}
>
  {#key screen}
    {#if screen?.name === 'lit'}
      <BlowPanel {onmake} />
    {:else if screen?.name === 'cut'}
      <h2>Something is hiding inside</h2>
      <button onclick={() => evening.cut()}>Cut this slice</button>
      <p>Or swipe across the cake. Slices left: {evening.count}.</p>
    {:else if screen?.name === 'win'}
      {const moment = $derived(evening.cake.moments[screen.i])}
      <h2>{moment.title}</h2>
      {#if moment.story}<p>{moment.story}</p>{/if}
      {const left = $derived(evening.count - 1 - screen.i)}
      {#if left}
        <button onclick={() => evening.cut()}>Cut the next slice</button>
        <p>Or swipe across the cake. Slices left: {left}.</p>
      {:else}
        <button onclick={() => evening.cut()}>
          {evening.viewing || evening.gift ? 'See the whole cake' : `Cut the ${year + 1} slice`}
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
        <button class="secondary" onclick={() => evening.finish()}>
          {evening.wish ? 'Keep it' : 'Not now'}
        </button>
      </div>
    {:else if screen?.name === 'end'}
      {#if evening.gift}
        <h2>Ready for {evening.cake.to}</h2>
        <p>They will blow out the candles and cut every slice themselves.</p>
      {:else if evening.viewing && !evening.cake.to}
        <h2>{evening.count} moments, one whole year</h2>
        <p>What would be on yours?</p>
      {:else}
        <h2>You made it through {year}</h2>
        <p>These {evening.count} moments are yours to keep.</p>
        {#if evening.wish && wishDayCame}<p>Your {year + 1} wish: {evening.wish}</p>{/if}
      {/if}

      <div class="row">
        {#if evening.viewing}
          <button onclick={onmake}>Make your own</button>
          {#if evening.cake.to}<button class="secondary" onclick={() => onpicture('receipt')}>
              Image
            </button>{/if}
        {:else}
          {#if canShare}<button onclick={onshare}>Share cake</button>{/if}
          <button class={{ secondary: canShare }} onclick={() => onpicture('cake')}>Image</button>
          <button class="secondary" onclick={onvideo}>Video</button>
        {/if}
      </div>
      <div class="row">
        <button class="link" onclick={() => evening.replay()}>Replay</button>
        {#if evening.gift}
          {#if evening.own}
            <button class="link" onclick={() => evening.load()}>Back to my cake</button>
          {:else}
            <button class="link" onclick={onmake}>Make your own</button>
          {/if}
        {:else if !evening.viewing}
          <button class="link" onclick={() => (evening.wish ? onpicture('voucher') : askForWish())}>
            {evening.wish ? `See my ${year + 1} wish` : `Make a ${year + 1} wish`}
          </button>
        {/if}
      </div>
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
  section:focus {
    outline: none;
    box-shadow: none;
  }
  section :global(h2) {
    font-size: clamp(25px, 6.5vw, 36px);
    overflow-wrap: anywhere;
  }
  section :global(p) {
    max-width: 44ch;
    overflow-wrap: anywhere;
  }
  .row button:not(.link) {
    padding-inline: 20px;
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
