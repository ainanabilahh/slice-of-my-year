<script>
  import { evening } from './lib/evening.svelte.js';
  import { fromLink } from './lib/link.js';
  import { roomColours } from './lib/theme.js';
  import { sound } from './lib/sound.svelte.js';
  import { lineUnder } from './lib/words.js';
  import Editor from './components/Editor.svelte';
  import InfoDialog from './components/InfoDialog.svelte';
  import Panel from './components/Panel.svelte';
  import PictureDialog from './components/PictureDialog.svelte';
  import ShareDialog from './components/ShareDialog.svelte';
  import Stage from './components/Stage.svelte';
  import VideoDialog from './components/VideoDialog.svelte';

  let editor, giftEditor, pictures, panel;
  let showInfo = $state(false);
  let showShare = $state(false);
  let showVideo = $state(false);

  const mine = $derived((evening.own || evening.gift) && !evening.viewing);
  const edit = () => (evening.gift ? giftEditor : editor).edit();

  // The room's colours go in a rule of our own style sheet, so that nothing needs a style attribute
  const sheet = [...document.styleSheets].find(({ href }) => !href || href.startsWith(location.origin));
  const room = sheet.cssRules[sheet.insertRule('html body {}', sheet.cssRules.length)].style;

  // A key held down on one button must not go on to press the next one
  function ignoreHeldKey(e) {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ') && e.target.tagName === 'BUTTON') e.preventDefault();
  }

  evening.load();
  $effect(() => evening.start());

  $effect(() => sound.breathe(evening.blowing));

  // The whole page is dark while the candles burn, then takes the cake's own colours
  $effect(() => {
    for (const [name, value] of Object.entries(roomColours(evening.cake.look, evening.lit)))
      room.setProperty(name, value);
  });
</script>

<svelte:head>
  <title>{evening.cake.to ? evening.cake.name : `Slice of my ${evening.cake.year}`}</title>
</svelte:head>
<svelte:window
  onhashchange={() => (fromLink() || evening.viewing) && evening.load()}
  onkeydowncapture={ignoreHeldKey}
/>

<main>
  <header>
    <div>
      <h1>{evening.cake.name}</h1>
      <p>{lineUnder(evening.cake)}</p>
    </div>
    <button class={{ secondary: mine }} onclick={edit}>{mine ? 'Edit' : 'Make yours'}</button>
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
    <div class="links">
      <button class="link" onclick={() => giftEditor.edit()}>Cake for someone</button>
      <button class="link" onclick={() => sound.toggle()}>Sound: {sound.on ? 'on' : 'off'}</button>
      <button class="link" onclick={() => (showInfo = true)}>Good to know</button>
    </div>
  </footer>
</main>

<Editor bind:this={editor} onsave={() => panel.takeFocus()} />
<Editor bind:this={giftEditor} forSomeone onsave={() => panel.takeFocus()} />
<PictureDialog bind:this={pictures} onchangewish={() => panel.askForWish()} />
<ShareDialog bind:open={showShare} />
<VideoDialog bind:open={showVideo} />
<InfoDialog bind:open={showInfo} />

<style>
  main {
    max-width: 960px;
    min-height: 100%;
    margin: 0 auto;
    overflow-y: clip; /* the candlelight may still spread past the sides */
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
  .links {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
  }
  .links button {
    font-size: 14px;
  }
</style>
