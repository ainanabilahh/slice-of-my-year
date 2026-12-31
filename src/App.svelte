<script>
  import { evening } from './lib/evening.svelte.js';
  import { fromLink } from './lib/link.js';
  import { roomColours } from './lib/theme.js';
  import { TAGLINE } from './lib/words.js';
  import Editor from './components/Editor.svelte';
  import InfoDialog from './components/InfoDialog.svelte';
  import Panel from './components/Panel.svelte';
  import PictureDialog from './components/PictureDialog.svelte';
  import ShareDialog from './components/ShareDialog.svelte';
  import Stage from './components/Stage.svelte';
  import VideoDialog from './components/VideoDialog.svelte';

  let editor, pictures, panel;
  let showInfo = $state(false);
  let showShare = $state(false);
  let showVideo = $state(false);

  const mine = $derived(evening.own && !evening.viewing);

  evening.load();
  $effect(() => evening.start());

  // The whole page is dark while the candles burn, then takes the cake's own colours
  $effect(() => {
    for (const [name, value] of Object.entries(roomColours(evening.cake.look, evening.lit)))
      document.body.style.setProperty(name, value);
  });
</script>

<svelte:head><title>Slice of my {evening.cake.year}</title></svelte:head>
<svelte:window onhashchange={() => fromLink() && evening.load()} />

<main>
  <header>
    <div>
      <h1>{evening.cake.name}</h1>
      <p>{evening.cake.line || TAGLINE}</p>
    </div>
    <button class={{ q: mine }} onclick={() => editor.edit()}>{mine ? 'Edit' : 'Make yours'}</button>
  </header>
  <Stage />
  <Panel
    bind:this={panel}
    onmake={() => editor.edit()}
    onshare={() => (showShare = true)}
    onvideo={() => (showVideo = true)}
    onpicture={(kind) => pictures.show(kind)}
  />
  <footer>
    Free, just for fun. Your cake stays in your browser and in any link you share.
    <button onclick={() => (showInfo = true)}>Good to know</button>
  </footer>
</main>

<Editor bind:this={editor} />
<PictureDialog bind:this={pictures} onchangewish={() => panel.askForWish()} />
<ShareDialog bind:open={showShare} />
<VideoDialog bind:open={showVideo} />
<InfoDialog bind:open={showInfo} />

<style>
  main {
    overflow: clip;
    min-height: 100%;
    display: grid;
    grid-template-rows: auto minmax(260px, 1fr) auto auto;
  }
  header {
    position: relative;
    z-index: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 16px 20px 0;
  }
  h1 {
    font-size: clamp(30px, 8vw, 46px);
    overflow-wrap: anywhere;
  }
  header p {
    margin-top: 6px;
    text-wrap: balance;
  }
  header button {
    flex: none;
    padding: 8px 16px;
  }
  footer {
    position: relative;
    z-index: 1;
    padding: 0 20px 18px;
    text-align: center;
    font-size: 13px;
    text-wrap: balance;
  }
  footer button {
    display: block;
    margin: 0 auto;
    min-height: 44px;
    padding: 4px 14px;
    background: none;
    color: inherit;
    font-size: 14px;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
</style>
