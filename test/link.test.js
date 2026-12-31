import { test } from 'node:test';
import assert from 'node:assert/strict';

// The modules read these browser values when they load
globalThis.window = {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { getElementById: () => null };

import { pack, unpack } from '../src/lib/link.js';
import { clean, loadMine, saveMine } from '../src/lib/storage.js';

const cake = {
  name: 'Slice of my 2026',
  line: '',
  year: 2026,
  look: { frosting: '#f4709b', side: '#fff1f3', background: '#ffd23f', sponge: 'vanila' },
  moments: [
    { topping: 'cup', title: 'Café opened ☕', story: 'Finally.' },
    { topping: 'e:🐈', title: 'Got a cat', story: '' },
  ],
};

test('a cake survives the trip through a link', () => {
  assert.deepEqual(unpack(pack(cake)), cake);
});

test('your own line under the name travels in the link', () => {
  const mine = { ...cake, line: 'Penat tapi happy ♥' };
  assert.deepEqual(unpack(pack(mine)), mine);
});

test('a cake made for someone keeps both names in the link', () => {
  const gift = { ...cake, to: 'Mum', from: 'Sam' };
  assert.deepEqual(unpack(pack(gift)), gift);
  assert.deepEqual(unpack(pack({ ...gift, from: '' })), { ...gift, from: '' });
});

test('a full cake with long stories in any language still fits in a link', () => {
  const full = {
    ...cake,
    line: '年'.repeat(50),
    moments: Array(12).fill({ topping: 'star', title: '日'.repeat(60), story: '本'.repeat(140) }),
  };
  assert.deepEqual(unpack(pack(full)), full);
});

test('links made by the first version of the page still open', () => {
  // Made with pack() from the single-file index.html
  const old =
    'WzEsIlNsaWNlIG9mIG15IDIwMjYiLDIwMjYsIiNmNDcwOWIiLCIjZmZmMWYzIiwiI2ZmZDIzZiIsInZhbmlsYSIsW1siY3VwIiwiQ2Fmw6kgb3BlbmVkIOKYlSIsIkZpbmFsbHkuIl0sWyJlOvCfkIgiLCJHb3QgYSBjYXQiLCIiXV1d';
  assert.deepEqual(unpack('#k=' + old), cake);
});

test('links made by this version keep opening', () => {
  // If this fails, links that people already shared are broken. Fix link.js, not this test.
  assert.deepEqual(
    unpack('#c3u3yzlIZFCKQpw6glw643vQVbYpTMeVfgkUPte4v-3aOuO4TInhkRl6Gsoqm8D4JIggHGPoq8'),
    cake,
  );
});

test('a link has only short runs of letters and digits, so WhatsApp keeps it whole', () => {
  const long = {
    ...cake,
    moments: Array.from({ length: 12 }, (_, i) => ({
      topping: 'cup',
      title: `Moment ${i * 7919}`,
      story: '',
    })),
  };
  for (const c of [cake, long]) assert.match(pack(c), /^#c[0-9A-Za-z]{1,40}(-[0-9A-Za-z]{1,40})*$/);
  assert.deepEqual(unpack(pack(long)), long);
});

test('a broken link gives no cake', () => {
  for (const hash of ['', '#', '#c', '#c!', '#cake', '#k=', '#k=not-a-cake', pack(cake).slice(0, -9)])
    assert.equal(unpack(hash), null, hash);
});

test('cakes saved by the first version of the page still open, and are saved the same way', () => {
  const saved = {
    name: 'Slice of my 2026',
    line: '',
    year: 2026,
    look: { f: '#f4709b', s: '#fff1f3', b: '#ffd23f', g: 'vanila' },
    wins: [
      { k: 'cup', t: 'Café opened ☕', s: 'Finally.' },
      { k: 'e:🐈', t: 'Got a cat', s: '' },
    ],
  };
  const storage = { 'kek-mine': JSON.stringify(saved) };
  globalThis.localStorage = {
    getItem: (key) => storage[key] ?? null,
    setItem: (key, value) => (storage[key] = value),
  };
  assert.deepEqual(loadMine(), cake);
  saveMine(cake);
  assert.deepEqual(JSON.parse(storage['kek-mine']), saved);
});

test('unknown toppings, sponges and colours fall back to safe ones', () => {
  const c = clean({
    ...cake,
    look: { frosting: 'red', side: ['#fff1f3'], sponge: 'toString' },
    moments: [{ topping: '__proto__', title: 'a' }, { title: 'b' }],
  });
  assert.equal(c.look.frosting, '#f4709b');
  assert.equal(c.look.side, '#fff1f3');
  assert.equal(c.look.sponge, 'vanila');
  assert.deepEqual(
    c.moments.map((moment) => moment.topping),
    ['star', 'star'],
  );
});

test('a cake needs two moments and keeps at most twelve', () => {
  assert.equal(clean({ ...cake, moments: cake.moments.slice(1) }), null);
  assert.equal(clean({ ...cake, moments: Array(15).fill(cake.moments[0]) }).moments.length, 12);
});
