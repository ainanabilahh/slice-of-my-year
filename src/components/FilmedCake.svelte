<script>
  import Cake from './Cake.svelte';

  // The cake as the video sees it.
  let { cake, width, height } = $props();

  let scene = $state.raw({});
  let svg = $state();

  export const show = (next) => (scene = next);
  export const drawing = () => new XMLSerializer().serializeToString(svg);
</script>

<Cake {cake} {width} {height} bind:svg {...scene} />
