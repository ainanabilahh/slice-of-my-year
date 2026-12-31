<script>
  import { evening } from '../lib/evening.svelte.js';
  import Cake from './Cake.svelte';

  let svg = $state();
  let from = null;

  // Swipe across the cake to cut it
  function onCake(e) {
    const { x, y } = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return { x, y };
  }
  function start(e) {
    if (!['cut', 'win'].includes(evening.screen?.name) || evening.moving) return;
    from = onCake(e);
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e) {
    if (from) evening.knife = { from, to: onCake(e) };
  }
  function stop() {
    from = null;
    evening.knife = null;
  }
  function end() {
    const { knife } = evening;
    stop();
    if (knife && Math.hypot(knife.to.x - knife.from.x, knife.to.y - knife.from.y) > 80) evening.cut();
  }
</script>

<!-- The panel has a button that does the same, for keyboards and screen readers -->
<div
  class="stage"
  role="presentation"
  onpointerdown={start}
  onpointermove={move}
  onpointerup={end}
  onpointercancel={stop}
>
  <Cake
    bind:svg
    class="cake"
    cake={evening.cake}
    turn={evening.turn.current}
    light={evening.light.current}
    lit={evening.lit}
    now={evening.now}
    out={evening.out}
    blowing={evening.blowing}
    gone={evening.gone}
    pulled={evening.pulled}
    pullOut={evening.pullOut.current}
    slideOff={evening.slideOff.current}
    knife={evening.knife}
    confetti={evening.confetti}
  />
</div>

<style>
  .stage {
    position: relative;
    display: grid;
    place-items: center;
    touch-action: pan-y;
    user-select: none;
    -webkit-user-select: none;
  }
  .stage :global(.cake) {
    width: 100%;
    height: 100%;
    max-height: 58vh;
    min-height: 260px;
    display: block;
    overflow: visible;
  }
</style>
