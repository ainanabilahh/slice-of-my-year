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

test('a full cake with long stories in any language still fits in a link', () => {
  const full = { ...cake, wins: Array(12).fill({ k: 'star', t: '日'.repeat(60), s: '本'.repeat(140) }) };
  assert.deepEqual(unpack(pack(full)), full);
  assert.ok(pack(full).length < 11900); // fromLink() ignores longer ones
});

test('links made by the first version of the page still open', () => {
  // Made with pack() from the single-file index.html
  const old =
    'WzEsIlNsaWNlIG9mIG15IDIwMjYiLDIwMjYsIiNmNDcwOWIiLCIjZmZmMWYzIiwiI2ZmZDIzZiIsInZhbmlsYSIsW1siY3VwIiwiQ2Fmw6kgb3BlbmVkIOKYlSIsIkZpbmFsbHkuIl0sWyJlOvCfkIgiLCJHb3QgYSBjYXQiLCIiXV1d';
  assert.deepEqual(unpack(old), cake);
});

test('a broken link gives no cake', () => {
  assert.equal(unpack('not-a-cake'), null);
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
