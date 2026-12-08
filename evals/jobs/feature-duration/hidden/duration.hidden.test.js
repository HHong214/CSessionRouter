// Hidden acceptance tests for the feature-duration eval. Copied into test/ only after the job.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseDuration, formatDuration } from '../src/duration.js';

test('P1 single units', () => {
  assert.equal(parseDuration('2h'), 7_200_000);
  assert.equal(parseDuration('3m'), 180_000);
  assert.equal(parseDuration('4s'), 4_000);
  assert.equal(parseDuration('250ms'), 250);
});
test('P2 parts together', () => {
  assert.equal(parseDuration('1h30m'), 5_400_000);
  assert.equal(parseDuration('2m5s'), 125_000);
  assert.equal(parseDuration('1h0m5s'), 3_605_000);
  assert.equal(parseDuration('1s500ms'), 1_500);
});
test('P3 spaces', () => {
  assert.equal(parseDuration(' 1h 30m '), 5_400_000);
  assert.equal(parseDuration('1h   30m'), 5_400_000);
  assert.equal(parseDuration('\t2m 5s\n'), 125_000);
});
test('P4 decimals and rounding', () => {
  assert.equal(parseDuration('1.5h'), 5_400_000);
  assert.equal(parseDuration('0.25s'), 250);
  assert.equal(parseDuration('2.5ms'), 3);
  assert.equal(parseDuration('0.0004s'), 0);
});
test('P5 m and ms are told apart', () => {
  assert.equal(parseDuration('1m1ms'), 60_001);
  assert.equal(parseDuration('1ms'), 1);
});
test('P6 errors', () => {
  for (const bad of ['', '   ', '10', '1d', '1H', 'h', '.5s', '1.s', '-1s', '+1s', '1e3ms',
    '30m1h', '1m1m', '1h 30', '1 h', '1h,30m', 'ms5']) {
    assert.throws(() => parseDuration(bad), RangeError, `"${bad}" should throw a RangeError`);
  }
  for (const bad of [5, null, undefined, {}]) {
    assert.throws(() => parseDuration(bad), RangeError);
  }
});
test('F1 format', () => {
  assert.equal(formatDuration(5_400_000), '1h30m');
  assert.equal(formatDuration(1_500), '1s500ms');
  assert.equal(formatDuration(3_600_001), '1h1ms');
  assert.equal(formatDuration(0), '0ms');
  assert.equal(formatDuration(90_000_000), '25h');
  assert.equal(formatDuration(61_000), '1m1s');
  assert.equal(formatDuration(999), '999ms');
});
test('F2 format errors', () => {
  for (const bad of [-1, 1.5, NaN, Infinity, '5', null]) {
    assert.throws(() => formatDuration(bad), RangeError);
  }
});
test('R1 round trip', () => {
  for (const x of [0, 1, 999, 1000, 59_999, 60_000, 3_599_999, 3_600_000, 86_399_999, 123_456_789]) {
    assert.equal(parseDuration(formatDuration(x)), x);
  }
});
