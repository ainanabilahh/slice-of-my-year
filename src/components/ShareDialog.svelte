<script>
  import { evening } from '../lib/evening.svelte.js';
  import { pack } from '../lib/link.js';
  import Dialog from './Dialog.svelte';

  let { open = $bindable(false) } = $props();

  let message = $state('');
  let box = $state();
  const link = $derived(open ? `${location.href.split('#')[0]}#k=${pack(evening.cake)}` : '');

  $effect(() => {
    if (open) message = '';
  });

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      message = 'Link copied.';
    } catch {
      box.select();
      message = 'Press and hold the link to copy it.';
    }
  }
  const send = () => navigator.share({ title: evening.cake.name, url: link }).catch(() => {});
</script>

<Dialog bind:open label="Share your cake">
  <h2>Share your cake</h2>
  <p>
    Anyone with this link can read every moment on the cake. Your wish for next year is not included. Leave
    out private details.
  </p>
  <p class="below" role="status">{message}</p>
  <input class="below" readonly aria-label="Cake link" value={link} bind:this={box} />
  <div class="row">
    <button onclick={copy}>Copy link</button>
    {#if navigator.share}<button class="q" onclick={send}>Send</button>{/if}
    <button class="q" onclick={() => (open = false)}>Close</button>
  </div>
</Dialog>

<style>
  .below {
    margin-top: 10px;
  }
</style>
