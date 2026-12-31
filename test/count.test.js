import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setEnvironmentContext } from '@netlify/blobs';
import { BlobsServer } from '@netlify/blobs/server';
import count from '../netlify/functions/count.js';

const add = (context = 'production', headers = {}) =>
  count(new Request('https://example.com/count', { method: 'POST', headers }), { deploy: { context } });
const read = async () => (await count(new Request('https://example.com/count'), {})).text();

test('counts every cake, even when two finish together', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'count-'));
  const server = new BlobsServer({ directory, token: 'test' });
  const { port } = await server.start();
  const url = `http://localhost:${port}`;
  setEnvironmentContext({ edgeURL: url, uncachedEdgeURL: url, token: 'test', siteID: 'test' });
  try {
    assert.equal(await read(), '0 cakes made');
    assert.equal((await add()).status, 204);
    assert.equal(await read(), '1 cake made');

    // Someone else is counted between this one's reading and saving
    const real = globalThis.fetch;
    let interrupted = false;
    globalThis.fetch = async (address, options) => {
      if (options.method?.toUpperCase() === 'PUT' && !interrupted) {
        interrupted = true;
        globalThis.fetch = real;
        await add();
      }
      return real(address, options);
    };
    assert.equal((await add()).status, 204);
    assert.ok(interrupted);
    assert.equal(await read(), '3 cakes made');

    assert.equal((await add('deploy-preview')).status, 403);
    assert.equal((await add('production', { 'Sec-Fetch-Site': 'cross-site' })).status, 403);
    assert.equal(await read(), '3 cakes made');
  } finally {
    await server.stop();
    await rm(directory, { recursive: true });
  }
});
