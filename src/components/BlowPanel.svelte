<script>
  import { evening } from '../lib/evening.svelte.js';

  let { onmake } = $props();

  function hold(e) {
    e.preventDefault();
    evening.blowing = true;
  }
  const letGo = () => (evening.blowing = false);
</script>

<h2>{evening.count} candles, {evening.count} moments. Blow!</h2>
<div class="row">
  <button
    class={['blow', { blowing: evening.blowing }]}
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
</div>
<p>
  {#if evening.viewing}
    {evening.cake.from || 'Someone'} made this cake {evening.cake.to ? 'for you' : 'and shared it with you'}.
  {:else if evening.own || evening.gift}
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
  .blowing {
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
