<script>
  import { tick } from 'svelte';
  import { countMe } from '../lib/count.js';
  import { evening } from '../lib/evening.svelte.js';
  import { FLAVOURS, SPONGES, lookOf } from '../lib/flavours.js';
  import { QUESTIONS, QUESTIONS_ABOUT_THEM } from '../lib/questions.js';
  import { THIS_YEAR } from '../lib/sample.js';
  import { MOST_MOMENTS, clean, goodYear, loadGift, loadMine } from '../lib/storage.js';
  import { charactersOf } from '../lib/text.js';
  import { TOPPINGS } from '../lib/toppings.js';
  import { TAGLINE } from '../lib/words.js';
  import Cake from './Cake.svelte';
  import Dialog from './Dialog.svelte';

  // forSomeone: a cake to give away, kept apart from the person's own
  let { forSomeone = false, onsave } = $props();

  let open = $state(false);
  let name = $state('');
  let line = $state('');
  let to = $state('');
  let from = $state('');
  let year = $state(THIS_YEAR);
  let look = $state({});
  let moments = $state([]);
  let tried = $state(false); // pressed Done, so now say what is missing
  let saved = $state(false); // editing a cake that is already there
  let unfinished = false; // closed without Done or Cancel, so what they typed is still here

  const label = $derived(forSomeone ? 'Make a cake for someone' : 'Make your cake');
  const questions = $derived(forSomeone ? QUESTIONS_ABOUT_THEM : QUESTIONS);
  let asked = Math.floor(Math.random() * QUESTIONS.length);

  const emptyMoment = (topping) => ({ topping, title: '', story: '' });
  const nameFor = (y) => `Slice of ${forSomeone ? 'your' : 'my'} ${y}`;
  const cakeYear = $derived(goodYear(year));
  const usualName = $derived(nameFor(cakeYear));
  const draft = $derived({
    name: name.trim() || usualName,
    line,
    to,
    from,
    year: cakeYear,
    look,
    moments,
  });

  const nobody = $derived(forSomeone && !to.trim());
  const empty = $derived(moments.findIndex((moment) => !moment.title.trim()));
  const noEmoji = $derived(moments.findIndex((moment) => moment.topping === 'e:'));
  const missing = $derived.by(() => {
    if (nobody) return 'Write who it is for first';
    if (empty >= 0) return 'Fill in every moment first';
    if (noEmoji >= 0) return 'Add the missing emoji first';
    return '';
  });

  export function edit() {
    if (evening.moving) return;
    open = true;
    if (unfinished) return;
    unfinished = true;
    fill(forSomeone ? loadGift() : loadMine());
  }

  // Start from a saved cake, or from an empty one
  function fill(cake) {
    saved = !!cake;
    name = cake && cake.name !== nameFor(cake.year) ? cake.name : ''; // the usual name follows the year
    line = cake?.line ?? '';
    to = cake?.to ?? '';
    from = cake?.from ?? '';
    year = cake?.year ?? THIS_YEAR;
    look = { ...(cake ?? evening.cake).look };
    moments = cake?.moments ?? ['star', 'heart', 'cup'].map(emptyMoment);
    tried = false;
  }

  const isPicked = (flavour) => Object.entries(lookOf(flavour)).every(([key, value]) => look[key] === value);
  const isEmoji = (moment) => moment.topping.startsWith('e:');
  const focus = (id) => tick().then(() => document.getElementById(id)?.focus());

  // Typing another emoji replaces the first. Some keyboards build a word before they offer an emoji,
  // so nothing changes until they are done.
  function typeEmoji(moment, e) {
    if (e.isComposing) return;
    const box = e.currentTarget;
    const typed = e.data?.trim() || box.value.trim();
    const emoji = charactersOf(typed).at(-1)?.slice(0, 16) ?? '';
    moment.topping = 'e:' + emoji;
    if (box.value !== emoji) box.value = emoji;
  }

  function pickTopping(i, kind) {
    moments[i].topping = kind;
    if (kind === 'e:') focus(`emoji${i}`);
  }
  function add() {
    const kinds = Object.keys(TOPPINGS);
    moments.push(emptyMoment(kinds[moments.length % kinds.length]));
    focus(`title${moments.length - 1}`);
  }
  function moveUp(i) {
    moments.splice(i - 1, 0, ...moments.splice(i, 1));
  }

  // The question stays with its moment until the cake is done. It is not saved.
  function ask(i) {
    moments[i].question = questions[asked++ % questions.length];
    focus(`title${i}`);
  }

  function cancel() {
    unfinished = false;
    open = false;
  }

  function save() {
    tried = true;
    if (nobody) return focus('cake-to');
    if (empty >= 0) return focus(`title${empty}`);
    if (noEmoji >= 0) return focus(`emoji${noEmoji}`);
    if (evening.viewing) history.replaceState(null, '', location.pathname + location.search);
    unfinished = false;
    open = false;
    evening.saveCake(clean($state.snapshot(draft)));
    onsave();
    countMe();
  }
</script>

<Dialog bind:open {label}>
  <div class="preview">
    <svg class="backdrop" aria-hidden="true">
      <rect width="100%" height="100%" fill={look.background} />
    </svg>
    <Cake cake={draft} viewBox="40 60 320 300" aria-label="Cake preview" width="100%" height="100%" />
  </div>
  <h2>{label}</h2>
  {#if forSomeone}
    <div class="columns">
      <div>
        <label for="cake-to">For</label>
        <input id="cake-to" maxlength="20" placeholder="Their name" bind:value={to} />
      </div>
      <div>
        <label for="cake-from">From</label>
        <input id="cake-from" maxlength="20" placeholder="Your name (optional)" bind:value={from} />
      </div>
    </div>
  {/if}
  <div class="columns">
    <div>
      <label for="cake-name">Cake name</label>
      <input id="cake-name" maxlength="28" placeholder={usualName} bind:value={name} />
    </div>
    <div>
      <label for="cake-year">Year</label>
      <input id="cake-year" type="number" inputmode="numeric" min="2000" max="2098" bind:value={year} />
    </div>
  </div>

  {#if !forSomeone}
    <label for="cake-line">Line under the name</label>
    <input id="cake-line" maxlength="50" placeholder={TAGLINE} bind:value={line} />
  {/if}

  <h3>Flavour</h3>
  <div class="flavours">
    {#each FLAVOURS as flavour (flavour.name)}
      <button type="button" aria-pressed={isPicked(flavour)} onclick={() => (look = lookOf(flavour))}>
        <svg aria-hidden="true">
          <rect
            width="100%"
            height="100%"
            rx="9"
            fill={flavour.frosting}
            stroke={flavour.background}
            stroke-width="8"
          />
        </svg>
        {flavour.name}<small>{flavour.note}</small>
      </button>
    {/each}
  </div>
  <div class="columns">
    <div>
      <label for="frosting">Frosting</label><input type="color" id="frosting" bind:value={look.frosting} />
    </div>
    <div><label for="side">Cake side</label><input type="color" id="side" bind:value={look.side} /></div>
    <div>
      <label for="backdrop">Background</label><input
        type="color"
        id="backdrop"
        bind:value={look.background}
      />
    </div>
    <div>
      <label for="sponge">Inside</label>
      <select id="sponge" bind:value={look.sponge}>
        {#each Object.entries(SPONGES) as [key, { name }] (key)}<option value={key}>{name}</option>{/each}
      </select>
    </div>
  </div>

  <h3>Moments</h3>
  <p class="help">Add up to {MOST_MOMENTS} moments, one for each slice.</p>
  {#each moments as moment, i (moment)}
    <div class="moment">
      <select
        aria-label="Topping slice {i + 1}"
        value={isEmoji(moment) ? 'e:' : moment.topping}
        onchange={(e) => pickTopping(i, e.currentTarget.value)}
      >
        {#each Object.entries(TOPPINGS) as [key, { name }] (key)}<option value={key}>{name}</option>{/each}
        <option value="e:">Your own emoji</option>
      </select>
      <button
        class="secondary"
        aria-label="Move slice {i + 1} up"
        disabled={i === 0}
        onclick={() => moveUp(i)}
      >
        ↑
      </button>
      <button
        class="secondary"
        aria-label="Remove slice {i + 1}"
        disabled={moments.length < 3}
        onclick={() => moments.splice(i, 1)}
      >
        Remove
      </button>
      {#if isEmoji(moment)}
        <input
          id="emoji{i}"
          placeholder="Add one emoji"
          aria-label="Emoji slice {i + 1}"
          value={moment.topping.slice(2)}
          oninput={(e) => typeEmoji(moment, e)}
          oncompositionend={(e) => typeEmoji(moment, e)}
        />
      {/if}
      <input
        id="title{i}"
        maxlength="60"
        placeholder="What happened?"
        aria-label="Moment {i + 1}"
        bind:value={moment.title}
      />
      {#if moment.question || !moment.title.trim()}
        <div class="helper">
          <span role="status">{moment.question}</span>
          <button class="link" onclick={() => ask(i)}>
            {moment.question ? 'Ask me another' : 'Help me remember'}
          </button>
        </div>
      {/if}
      <input
        maxlength="140"
        placeholder="Short story (optional)"
        aria-label="Story {i + 1}"
        bind:value={moment.story}
      />
    </div>
  {/each}

  <div class="row">
    <button class="secondary" disabled={moments.length >= MOST_MOMENTS} onclick={add}>
      Add a moment ({moments.length} of {MOST_MOMENTS})
    </button>
    {#if forSomeone && saved}<button class="secondary" onclick={() => fill(null)}>
        Start a new one
      </button>{/if}
    <button class="secondary" onclick={cancel}>Cancel</button>
    <button onclick={save}>{(tried && missing) || 'Done, light the candles'}</button>
  </div>
</Dialog>

<style>
  .preview {
    position: sticky;
    top: -20px;
    z-index: 2;
    height: 190px;
    margin: -20px -20px 14px;
  }
  .backdrop {
    position: absolute;
    z-index: -1;
    width: 100%;
    height: 100%;
  }
  .columns {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 12px;
  }
  .columns input[type='color'] {
    padding: 4px;
    height: 46px;
  }
  .flavours {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 8px 0 16px;
  }
  .flavours button {
    border-radius: 14px;
    padding: 6px;
    background: #fff;
    color: #3b0d2b;
    box-shadow: inset 0 0 0 2px #d9c3cf;
    display: grid;
    gap: 4px;
    font-size: 15px;
  }
  .flavours button[aria-pressed='true'] {
    box-shadow: inset 0 0 0 3px #3b0d2b;
  }
  .flavours small {
    font-weight: 400;
    font-size: 13px;
    line-height: 1.2;
  }
  .flavours svg {
    width: 100%;
    height: 26px;
    border-radius: 9px;
  }
  .help {
    margin: 14px 0 8px;
  }
  .moment {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: 8px;
    padding: 14px 0;
    border-top: 2px solid #f3e4ea;
  }
  .moment input {
    grid-column: 1/-1;
  }
  .moment button {
    padding: 6px 16px;
    min-height: 46px;
  }
  .helper {
    grid-column: 1/-1;
    display: grid;
    justify-items: start;
  }
  .helper button {
    padding: 4px 0;
  }
</style>
