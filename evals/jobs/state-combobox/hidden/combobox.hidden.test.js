// Hidden acceptance tests for the state-combobox eval. Copied into test/ only after the job.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialState, reduce } from '../src/combobox.js';

const FRUIT = ['Apple', 'Banana', 'Cherry', 'Grape'];
const deepFreeze = (o) => { Object.values(o).forEach((v) => v && typeof v === 'object' && deepFreeze(v)); return Object.freeze(o); };
const run = (state, ...events) => events.reduce((s, e) => reduce(deepFreeze(s), e), state);
const key = (k) => ({ type: 'key', key: k });

test('C1 initial state copies the options', () => {
  const src = [...FRUIT];
  const s = initialState(src);
  assert.deepEqual(s, { open: false, query: '', active: -1, options: FRUIT, filtered: FRUIT, selected: null });
  src.push('Kiwi');
  assert.equal(s.options.length, 4);
  assert.notEqual(s.options, s.filtered);
});
test('C2 open highlights the first row, or none when nothing matches', () => {
  assert.equal(run(initialState(FRUIT), { type: 'open' }).active, 0);
  const s = run(initialState(FRUIT), { type: 'input', value: 'zzz' }, { type: 'close' }, { type: 'open' });
  assert.equal(s.open, true);
  assert.equal(s.active, -1);
  assert.deepEqual(s.filtered, []);
});
test('C3 arrows wrap; ArrowUp from closed opens on the last row', () => {
  let s = run(initialState(FRUIT), { type: 'open' }, key('ArrowDown'), key('ArrowDown'), key('ArrowDown'));
  assert.equal(s.active, 3);
  s = run(s, key('ArrowDown'));
  assert.equal(s.active, 0);
  s = run(s, key('ArrowUp'));
  assert.equal(s.active, 3);
  const up = run(initialState(FRUIT), key('ArrowUp'));
  assert.equal(up.open, true);
  assert.equal(up.active, 3);
  const down = run(initialState(FRUIT), key('ArrowDown'));
  assert.equal(down.open, true);
  assert.equal(down.active, 0);
});
test('C4 close then reopen starts on the first row again', () => {
  const s = run(initialState(FRUIT), { type: 'open' }, key('ArrowDown'), key('ArrowDown'), { type: 'close' });
  assert.equal(s.active, -1);
  assert.equal(run(s, { type: 'open' }).active, 0);
  const viaEscape = run(initialState(FRUIT), key('ArrowDown'), key('ArrowDown'), key('Escape'), key('ArrowDown'));
  assert.equal(viaEscape.active, 0);
});
test('C5 Escape closes, then clears the query, then does nothing', () => {
  const typed = run(initialState(FRUIT), { type: 'input', value: 'an' });
  const closed = run(typed, key('Escape'));
  assert.equal(closed.open, false);
  assert.equal(closed.query, 'an');
  assert.deepEqual(closed.filtered, ['Banana']);
  const cleared = run(closed, key('Escape'));
  assert.equal(cleared.query, '');
  assert.deepEqual(cleared.filtered, FRUIT);
  assert.equal(reduce(deepFreeze(cleared), key('Escape')), cleared);
});
test('C6 Enter chooses the highlighted row and closes', () => {
  // 'r' matches Cherry and Grape; input highlights Cherry, ArrowDown moves to Grape.
  const s = run(initialState(FRUIT), { type: 'input', value: 'r' }, key('ArrowDown'), key('Enter'));
  assert.deepEqual(s, { open: false, query: 'Grape', active: -1, options: FRUIT, filtered: ['Grape'], selected: 'Grape' });
});
test('C7 Enter with no highlighted row, or closed, is no change', () => {
  const none = run(initialState(FRUIT), { type: 'input', value: 'zzz' });
  assert.equal(reduce(deepFreeze(none), key('Enter')), none);
  const closed = initialState(FRUIT);
  assert.equal(reduce(deepFreeze(closed), key('Enter')), closed);
});
test('C8 input matches trimmed text in any case and opens', () => {
  const s = run(initialState(FRUIT), { type: 'input', value: '  AN ' });
  assert.equal(s.open, true);
  assert.equal(s.query, '  AN ');
  assert.deepEqual(s.filtered, ['Banana']);
  assert.equal(s.active, 0);
  const again = run(s, key('ArrowDown'), { type: 'input', value: 'e' });
  assert.deepEqual(again.filtered, ['Apple', 'Cherry', 'Grape']);
  assert.equal(again.active, 0);
  assert.deepEqual(run(s, { type: 'input', value: '   ' }).filtered, FRUIT);
});
test('C9 setOptions while open keeps the highlighted option', () => {
  const s = run(initialState(FRUIT), { type: 'open' }, key('ArrowDown'), key('ArrowDown'));
  assert.equal(s.filtered[s.active], 'Cherry');
  const moved = run(s, { type: 'setOptions', options: ['Cherry', 'Apple'] });
  assert.deepEqual(moved.filtered, ['Cherry', 'Apple']);
  assert.equal(moved.active, 0);
  const gone = run(s, { type: 'setOptions', options: ['Kiwi', 'Lime'] });
  assert.equal(gone.active, 0);
  const empty = run(s, { type: 'setOptions', options: [] });
  assert.equal(empty.active, -1);
  assert.deepEqual(empty.filtered, []);
});
test('C10 setOptions while closed refilters and keeps active -1', () => {
  const s = run(initialState(FRUIT), { type: 'input', value: 'a' }, { type: 'close' }, { type: 'setOptions', options: ['Kiwi', 'Papaya', 'Lime'] });
  assert.equal(s.open, false);
  assert.equal(s.active, -1);
  assert.deepEqual(s.filtered, ['Papaya']);
  const src = ['X'];
  const t = run(initialState(FRUIT), { type: 'setOptions', options: src });
  src.push('Y');
  assert.deepEqual(t.options, ['X']);
});
test('C11 selected stays when its option goes away', () => {
  const s = run(initialState(FRUIT), { type: 'open' }, key('Enter'), { type: 'setOptions', options: ['Kiwi'] });
  assert.equal(s.selected, 'Apple');
});
test('C12 no change returns the same object', () => {
  const open = run(initialState(FRUIT), { type: 'open' });
  assert.equal(reduce(deepFreeze(open), { type: 'open' }), open);
  const closed = initialState(FRUIT);
  assert.equal(reduce(deepFreeze(closed), { type: 'close' }), closed);
  assert.equal(reduce(closed, key('Tab')), closed);
  assert.equal(reduce(closed, { type: 'nonsense' }), closed);
  const emptyOpen = run(initialState(FRUIT), { type: 'input', value: 'zzz' });
  assert.equal(reduce(deepFreeze(emptyOpen), key('ArrowDown')), emptyOpen);
  assert.equal(reduce(emptyOpen, key('ArrowUp')), emptyOpen);
});
test('C13 the reducer never changes its input', () => {
  assert.doesNotThrow(() => run(initialState(FRUIT), { type: 'input', value: 'a' }, key('ArrowDown'), key('ArrowUp'),
    key('Enter'), key('Escape'), { type: 'setOptions', options: ['A', 'B'] }, { type: 'open' }, { type: 'close' }));
});
