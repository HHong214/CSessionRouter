import { test } from 'node:test';
import assert from 'node:assert/strict';
import { retry } from '../src/files.js';

test('retry returns the first success', async () => {
  let calls = 0;
  const value = await retry(async () => { calls++; if (calls < 2) throw new Error('no'); return 'ok'; }, 3);
  assert.equal(value, 'ok');
  assert.equal(calls, 2);
});

test('retry throws the last error after the last try', async () => {
  let calls = 0;
  await assert.rejects(retry(async () => { calls++; throw new Error(`no ${calls}`); }, 3), /no 3/);
  assert.equal(calls, 3);
});
