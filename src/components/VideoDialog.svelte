<script>
  import { evening } from '../lib/evening.svelte.js';
  import { canFilm, film } from '../lib/film.js';
  import { inClaude } from '../lib/viewer.js';
  import Dialog from './Dialog.svelte';

  let { open = $bindable(false) } = $props();

  let step = $state('choose'); // choose, making, ready, failed or unsupported
  let withMoments = $state(false);
  let progress = $state(0);
  let file = $state.raw();
  let url = $state('');
  let message = $state('');
  let making;

  const percent = $derived(Math.round(progress * 100));
  // Phones save to Photos through their share menu. Computers just download.
  const canShare = $derived(
    !!file && matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [file] }),
  );

  // Closing the dialog stops the work and lets go of the video
  $effect(() => {
    if (!open) return;
    return () => {
      making?.abort();
      if (url) URL.revokeObjectURL(url);
      step = 'choose';
      file = undefined;
      url = '';
    };
  });

  async function make() {
    const mine = (making = new AbortController());
    step = 'making';
    progress = 0;
    try {
      if (!(await canFilm())) {
        step = 'unsupported';
        return;
      }
      const made = await film(evening.cake, {
        withMoments,
        signal: mine.signal,
        onProgress: (done) => (progress = done),
      });
      if (mine.signal.aborted) return;
      file = made;
      url = URL.createObjectURL(made);
      message = '';
      step = 'ready';
    } catch (error) {
      if (mine.signal.aborted) return;
      console.error(error);
      step = 'failed';
    }
  }

  async function save() {
    if (canShare) {
      try {
        await navigator.share({ files: [file] });
      } catch (error) {
        if (error.name !== 'AbortError') message = 'That did not open. Please try again.';
      }
      return;
    }
    const link = document.createElement('a');
    link.href = url;
    link.download = file.name;
    link.click();
    message = 'Video sent to your downloads.';
  }
</script>

<Dialog bind:open label="Your video">
  {#if step === 'choose'}
    <h2>Make a video</h2>
    <p>A short clip of your cake being cut, sized for Instagram Stories. It is made on your device.</p>
    <label class="choice">
      <input type="checkbox" bind:checked={withMoments} /> Show my moments and their stories
    </label>
    <div class="row">
      <button onclick={make}>Make the video</button>
      <button class="secondary" onclick={() => (open = false)}>Close</button>
    </div>
  {:else if step === 'making'}
    <h2>Cutting your cake</h2>
    <progress value={progress} aria-label="Making the video"></progress>
    <p>{percent}% done. Keep this page open until it finishes.</p>
    <div class="row"><button class="secondary" onclick={() => (open = false)}>Cancel</button></div>
  {:else if step === 'ready'}
    <!-- The video has no sound, so there is nothing to caption -->
    <video src={url} controls playsinline autoplay loop muted></video>
    <p class="note" role="status">{message}</p>
    <div class="row">
      {#if !inClaude}<button onclick={save}>{canShare ? 'Save or share' : 'Save video'}</button>{/if}
      <button class="secondary" onclick={() => (open = false)}>Close</button>
    </div>
  {:else}
    <h2>No video this time</h2>
    <p>
      {#if step === 'unsupported'}
        This browser can't make videos. On an iPhone, update to iOS 16.4 or newer. On Android, use Chrome.
      {:else}
        The video stopped before it was done. Keep this page open and try again.
      {/if}
    </p>
    <div class="row">
      {#if step === 'failed'}<button onclick={make}>Try again</button>{/if}
      <button class="secondary" onclick={() => (open = false)}>Close</button>
    </div>
  {/if}
</Dialog>

<style>
  .choice {
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: 48px;
    margin-top: 10px;
  }
  .choice input {
    width: 24px;
    height: 24px;
    min-height: 0;
    flex: none;
    accent-color: #3b0d2b;
  }
  progress {
    width: 100%;
    height: 16px;
    margin-bottom: 8px;
    accent-color: #3b0d2b;
  }
  video {
    display: block;
    height: 62vh;
    max-width: 100%;
    margin: 0 auto;
    border-radius: 12px;
  }
  .note {
    margin-top: 10px;
    text-align: center;
  }
</style>
