<script>
  import { inClaude } from '../lib/viewer.js';
  import { evening } from '../lib/evening.svelte.js';
  import { cakePicture, receiptPicture, voucherPicture } from '../lib/pictures.js';
  import Dialog from './Dialog.svelte';

  let { onchangewish } = $props();

  let open = $state(false);
  let picture = $state.raw();
  let message = $state('');

  const draw = { cake: cakePicture, receipt: receiptPicture, voucher: voucherPicture };
  const styles = { cake: 'Just the cake', receipt: 'Receipt style' };

  export async function show(kind) {
    picture = await draw[kind](evening.cake, evening.wish);
    message = picture.message;
    open = true;
  }

  function save() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(picture.blob);
    link.download = picture.filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 9000);
    message = 'Image sent to your downloads.';
  }

  function changeWish() {
    open = false;
    onchangewish();
  }
</script>

<Dialog bind:open label="Your image">
  <img src={picture.src} alt={picture.alt} />
  <p>{message}</p>
  <div class="row">
    {#if !inClaude}<button onclick={save}>Save image</button>{/if}
    {#if picture.kind === 'voucher'}
      <button class="q" onclick={changeWish}>Change wish</button>
    {:else}
      {#each Object.entries(styles) as [kind, name] (kind)}
        {#if kind !== picture.kind}<button class="q" onclick={() => show(kind)}>{name}</button>{/if}
      {/each}
    {/if}
    <button class="q" onclick={() => (open = false)}>Close</button>
  </div>
</Dialog>

<style>
  img {
    width: 100%;
    max-height: 62vh;
    object-fit: contain;
    display: block;
  }
  p {
    margin-top: 10px;
    text-align: center;
  }
</style>
