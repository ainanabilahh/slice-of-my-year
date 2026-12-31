<script>
  import { tick } from 'svelte';
  import { evening } from '../lib/evening.svelte.js';
  import { FLAVOURS, SPONGES, flavour } from '../lib/flavours.js';
  import { THIS_YEAR } from '../lib/sample.js';
  import { MOST_MOMENTS, clean, goodYear, loadMine } from '../lib/storage.js';
  import { TOPPINGS } from '../lib/toppings.js';
  import { TAGLINE } from '../lib/words.js';
  import Cake from './Cake.svelte';
  import Dialog from './Dialog.svelte';

  let open = $state(false);
  let name = $state('');
  let line = $state('');
  let year = $state(THIS_YEAR);
  let look = $state({});
  let moments = $state([]);
  let missing = $state(false);
  let unfinished = false; // closed without Done or Cancel, so what they typed is still here

  const nameFor = (y) => `Slice of my ${y}`;
  const cakeYear = $derived(goodYear(year));
  const usualName = $derived(nameFor(cakeYear));
  const draft = $derived({ name: name.trim() || usualName, line, year: cakeYear, look, wins: moments });

  export function edit() {
    if (evening.moving) return;
    open = true;
    if (unfinished) return;
    unfinished = true;
    const mine = loadMine();
    name = mine && mine.name !== nameFor(mine.year) ? mine.name : ''; // the usual name follows the year
    line = mine?.line ?? '';
    year = mine?.year ?? THIS_YEAR;
    look = { ...(mine ?? evening.cake).look };
    moments = mine?.wins ?? ['star', 'heart', 'cup'].map((k) => ({ k, t: '', s: '' }));
    missing = false;
  }

  const isPicked = (f) => Object.entries(flavour(f)).every(([key, value]) => look[key] === value);
  const isEmoji = (moment) => moment.k.startsWith('e:');
  const focus = (id) => tick().then(() => document.getElementById(id)?.focus());

  // One emoji can be several characters long, such as a family or a flag
  function firstCharacter(text) {
    text = text.trim();
    if (!text) return '';
    const [first] = window.Intl?.Segmenter
      ? Array.from(new Intl.Segmenter().segment(text), (part) => part.segment)
      : [...text];
    return first.slice(0, 16);
  }

  function pickTopping(i, kind) {
    moments[i].k = kind;
    if (kind === 'e:') focus(`emoji${i}`);
  }
  function add() {
    const kinds = Object.keys(TOPPINGS);
    moments.push({ k: kinds[moments.length % kinds.length], t: '', s: '' });
    focus(`title${moments.length - 1}`);
  }
  function moveUp(i) {
    moments.splice(i - 1, 0, ...moments.splice(i, 1));
  }

  function cancel() {
    unfinished = false;
    open = false;
  }

  function save() {
    const empty = moments.findIndex((moment) => !moment.t.trim());
    missing = empty >= 0;
    if (missing) return focus(`title${empty}`);
    if (evening.viewing) history.replaceState(null, '', location.pathname + location.search);
    unfinished = false;
    open = false;
    evening.saveCake(clean($state.snapshot(draft)));
  }
</script>

<Dialog bind:open label="Make your cake">
  <div class="preview" style:background={look.b}>
    <Cake cake={draft} viewBox="40 60 320 300" aria-label="Cake preview" width="100%" height="100%" />
  </div>
  <h2>Make your cake</h2>
  <div class="two">
    <div>
      <label for="cake-name">Cake name</label>
      <input id="cake-name" maxlength="28" placeholder={usualName} bind:value={name} />
    </div>
    <div>
      <label for="cake-year">Year</label>
      <input id="cake-year" type="number" inputmode="numeric" min="2000" max="2098" bind:value={year} />
    </div>
  </div>

  <label for="cake-line">Line under the name</label>
  <input id="cake-line" maxlength="50" placeholder={TAGLINE} bind:value={line} />

  <h3>Flavour</h3>
  <div class="flavours">
    {#each FLAVOURS as f (f[0])}
      <button type="button" aria-pressed={isPicked(f)} onclick={() => (look = flavour(f))}>
        <i style:background={f[1]} style:border-color={f[3]}></i>{f[0]}<small>{f[5]}</small>
      </button>
    {/each}
  </div>
  <div class="two">
    <div><label for="frosting">Frosting</label><input type="color" id="frosting" bind:value={look.f} /></div>
    <div><label for="side">Cake side</label><input type="color" id="side" bind:value={look.s} /></div>
    <div>
      <label for="backdrop">Background</label><input type="color" id="backdrop" bind:value={look.b} />
    </div>
    <div>
      <label for="sponge">Inside</label>
      <select id="sponge" bind:value={look.g}>
        {#each Object.entries(SPONGES) as [key, [label]] (key)}<option value={key}>{label}</option>{/each}
      </select>
    </div>
  </div>

  <h3>Moments</h3>
  <p class="help">Add up to {MOST_MOMENTS} moments, one for each slice.</p>
  {#each moments as moment, i (moment)}
    <div class="moment">
      <select
        aria-label="Topping slice {i + 1}"
        value={isEmoji(moment) ? 'e:' : moment.k}
        onchange={(e) => pickTopping(i, e.currentTarget.value)}
      >
        {#each Object.entries(TOPPINGS) as [key, [label]] (key)}<option value={key}>{label}</option>{/each}
        <option value="e:">Your own emoji</option>
      </select>
      <button class="q" aria-label="Move slice {i + 1} up" disabled={i === 0} onclick={() => moveUp(i)}>
        ↑
      </button>
      <button
        class="q"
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
          value={moment.k.slice(2)}
          oninput={(e) => (moment.k = 'e:' + firstCharacter(e.currentTarget.value))}
        />
      {/if}
      <input
        id="title{i}"
        maxlength="60"
        placeholder="What happened?"
        aria-label="Moment {i + 1}"
        bind:value={moment.t}
      />
      <input
        maxlength="140"
        placeholder="Short story (optional)"
        aria-label="Story {i + 1}"
        bind:value={moment.s}
      />
    </div>
  {/each}

  <div class="row">
    <button class="q" disabled={moments.length >= MOST_MOMENTS} onclick={add}>
      Add a moment ({moments.length} of {MOST_MOMENTS})
    </button>
    <button class="q" onclick={cancel}>Cancel</button>
    <button onclick={save}>{missing ? 'Fill in every moment first' : 'Done, light the candles'}</button>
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
  .two {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    margin-bottom: 12px;
  }
  .two input[type='color'] {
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
  .flavours i {
    display: block;
    height: 26px;
    border-radius: 9px;
    border: 4px solid;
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
</style>
