<script>
  import { evening } from '../lib/evening.svelte.js';
  import { canUseMic, listen } from '../lib/mic.js';

  let { onmake } = $props();

  let micOn = $state(false);
  let note = $state(null);
  let here = true;
  $effect(() => () => (here = false));

  function hold(e) {
    e.preventDefault();
    evening.blowing = true;
  }
  const letGo = () => (evening.blowing = false);

  async function useMic() {
    micOn = true;
    const waiting = () => here && evening.lit && evening.out.length < evening.count;
    try {
      await listen({
        onReady: () => (note = 'Mic is on. Blow at your phone! Nothing is recorded.'),
        onLevel: (loudness) => (evening.blowing = loudness > 0.09),
        keepGoing: waiting,
      });
      if (waiting()) note = 'Mic is off. Try again, or hold the button.';
    } catch {
      note = 'The mic is not available. Hold the button instead.';
    }
    evening.blowing = false;
    micOn = false;
  }
</script>

<h2>{evening.count} candles, {evening.count} moments. Blow!</h2>
<div class="row">
  <button
    class={['blow', { go: evening.blowing }]}
    onpointerdown={(e) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      hold(e);
    }}
    onpointerup={letGo}
    onpointercancel={letGo}
    onblur={letGo}
    oncontextmenu={(e) => e.preventDefault()}
    onkeydown={(e) => (e.key === ' ' || e.key === 'Enter') && hold(e)}
    onkeyup={letGo}
    onclick={(e) => !e.detail && evening.blow(0.4)}
  >
    Hold to blow
  </button>
  {#if canUseMic}
    <button class="q" onclick={useMic} disabled={micOn}>Blow into the mic</button>
  {/if}
</div>
<p>
  {#if note}
    {note}
  {:else if evening.viewing}
    Someone made this cake and shared it with you.
  {:else if evening.own}
    Keep holding until they are all out.
  {:else}
    Just a sample. Tap <button class="make" onclick={onmake}>Make yours</button> to start.
  {/if}
</p>

<style>
  .blow {
    min-width: 220px;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
    touch-action: none;
  }
  .go {
    transform: scale(0.96);
  }
  .make {
    min-height: 44px;
    padding: 4px 16px;
    margin: 0 2px;
    background: #ffd23f;
    color: #2b0a20;
  }
</style>
