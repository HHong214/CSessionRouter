import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paginate } from '../src/paginate.js';

const ten = Array.from({ length: 10 }, (_, i) => i + 1);

test('first page of an even split', () => {
  assert.deepEqual(paginate(ten, 1, 5), { items: [1, 2, 3, 4, 5], page: 1, totalPages: 2, hasNext: true, hasPrev: false });
});

test('last page of an even split', () => {
  assert.deepEqual(paginate(ten, 2, 5), { items: [6, 7, 8, 9, 10], page: 2, totalPages: 2, hasNext: false, hasPrev: true });
});

test('size must be a positive integer', () => {
  assert.throws(() => paginate(ten, 1, 0), RangeError);
});
