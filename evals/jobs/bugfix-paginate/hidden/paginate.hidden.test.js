// Hidden acceptance tests for the bugfix-paginate eval. Copied into test/ only after the job.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paginate } from '../src/paginate.js';

const seven = [1, 2, 3, 4, 5, 6, 7];

test('H1 the partial last page is there', () => {
  assert.deepEqual(paginate(seven, 3, 3), { items: [7], page: 3, totalPages: 3, hasNext: false, hasPrev: true });
});
test('H2 totalPages rounds up', () => {
  assert.equal(paginate(seven, 1, 3).totalPages, 3);
  assert.equal(paginate(seven, 1, 7).totalPages, 1);
  assert.equal(paginate(seven, 1, 8).totalPages, 1);
});
test('H3 an empty list has 0 pages and page 1 is out of range', () => {
  assert.deepEqual(paginate([], 1, 5), { items: [], page: 1, totalPages: 0, hasNext: false, hasPrev: false });
});
test('H4 a page past the end has hasPrev false', () => {
  assert.deepEqual(paginate(seven, 9, 3), { items: [], page: 9, totalPages: 3, hasNext: false, hasPrev: false });
});
test('H5 a page that is not an integer is out of range', () => {
  assert.deepEqual(paginate(seven, 1.5, 3), { items: [], page: 1.5, totalPages: 3, hasNext: false, hasPrev: false });
  assert.deepEqual(paginate(seven, 0, 3), { items: [], page: 0, totalPages: 3, hasNext: false, hasPrev: false });
});
test('H6 middle page', () => {
  assert.deepEqual(paginate(seven, 2, 3), { items: [4, 5, 6], page: 2, totalPages: 3, hasNext: true, hasPrev: true });
});
test('H7 items is never changed', () => {
  const a = [1, 2, 3];
  const copy = [...a];
  paginate(a, 1, 2);
  assert.deepEqual(a, copy);
});
test('H8 size checks', () => {
  assert.throws(() => paginate(seven, 1, -1), RangeError);
  assert.throws(() => paginate(seven, 1, 2.5), RangeError);
  assert.throws(() => paginate(seven, 1, '3'), RangeError);
});
