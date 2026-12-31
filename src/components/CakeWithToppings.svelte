<script>
  import Cake from './Cake.svelte';
  import Topping from './Topping.svelte';

  // Used for the "Cake with titles" image: the cake, then one topping per line of text
  let { cake, top, spacing, radius } = $props();
</script>

<svg width="1080" height="1920" viewBox="0 0 1080 1920">
  <Cake {cake} x="0" y="235" width="1080" height="810" viewBox="0 80 400 300" />
  {#each cake.wins as moment, i (i)}
    <g transform="translate(170 {top + (i + 0.5) * spacing})">
      <circle r={radius} fill={cake.look.f} />
      <g transform="scale({radius / 37}) translate(0 25)"><Topping kind={moment.k} /></g>
    </g>
  {/each}
</svg>
