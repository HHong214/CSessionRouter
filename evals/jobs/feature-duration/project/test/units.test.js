import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UNITS } from '../src/units.js';

test('units are largest first', () => {
  const ms = UNITS.map(([, n]) => n);
  assert.deepEqual([...ms].sort((a, b) => b - a), ms);
});
