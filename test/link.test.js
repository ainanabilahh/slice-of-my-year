import { test } from 'node:test';
import assert from 'node:assert/strict';

// The modules read these browser values when they load
globalThis.window = {};
globalThis.matchMedia = () => ({ matches: false });
globalThis.document = { getElementById: () => null };

import { pack, unpack } from '../src/lib/link.js';
import { clean } from '../src/lib/storage.js';

const cake = {
  name: 'Slice of my 2026',
  line: '',
  year: 2026,
  look: { f: '#f4709b', s: '#fff1f3', b: '#ffd23f', g: 'vanila' },
  wins: [
    { k: 'cup', t: 'Café opened ☕', s: 'Finally.' },
    { k: 'e:🐈', t: 'Got a cat', s: '' },
  ],
};

test('a cake survives the trip through a link', () => {
  assert.deepEqual(unpack(pack(cake)), cake);
});

test('your own line under the name travels in the link', () => {
  const mine = { ...cake, line: 'Penat tapi happy ♥' };
  assert.deepEqual(unpack(pack(mine)), mine);
});

test('a full cake with long stories in any language still fits in a link', () => {
  const full = {
    ...cake,
    line: '年'.repeat(50),
    wins: Array(12).fill({ k: 'star', t: '日'.repeat(60), s: '本'.repeat(140) }),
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
    wins: Array.from({ length: 12 }, (_, i) => ({ k: 'cup', t: `Moment ${i * 7919}`, s: '' })),
  };
  for (const c of [cake, long]) assert.match(pack(c), /^#c[0-9A-Za-z]{1,40}(-[0-9A-Za-z]{1,40})*$/);
  assert.deepEqual(unpack(pack(long)), long);
});

test('a broken link gives no cake', () => {
  for (const hash of ['', '#', '#c', '#c!', '#cake', '#k=', '#k=not-a-cake', pack(cake).slice(0, -9)])
    assert.equal(unpack(hash), null, hash);
});

test('unknown toppings, sponges and colours fall back to safe ones', () => {
  const c = clean({
    ...cake,
    look: { f: 'red', g: 'toString' },
    wins: [{ k: '__proto__', t: 'a' }, { t: 'b' }],
  });
  assert.equal(c.look.f, '#f4709b');
  assert.equal(c.look.g, 'vanila');
  assert.deepEqual(
    c.wins.map((w) => w.k),
    ['star', 'star'],
  );
});

test('a cake needs two moments and keeps at most twelve', () => {
  assert.equal(clean({ ...cake, wins: cake.wins.slice(1) }), null);
  assert.equal(clean({ ...cake, wins: Array(15).fill(cake.wins[0]) }).wins.length, 12);
});
