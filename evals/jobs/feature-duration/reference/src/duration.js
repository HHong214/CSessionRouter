// Reference solution for the eval (not shown to the router).
import { UNITS } from './units.js';

const PART = /^(\d+(?:\.\d+)?)(ms|h|m|s)/;

export function parseDuration(text) {
  if (typeof text !== 'string') throw new RangeError('text must be a string');
  let rest = text.trim();
  if (rest === '') throw new RangeError('empty duration');
  const order = UNITS.map(([u]) => u);
  let lastIndex = -1;
  let total = 0;
  while (rest !== '') {
    const m = PART.exec(rest);
    if (!m) throw new RangeError(`bad duration: ${text}`);
    const index = order.indexOf(m[2]);
    if (index <= lastIndex) throw new RangeError(`units out of order or repeated: ${text}`);
    lastIndex = index;
    total += Number(m[1]) * UNITS[index][1];
    rest = rest.slice(m[0].length);
    const trimmed = rest.replace(/^\s+/, '');
    if (trimmed !== rest && trimmed === '') break;
    rest = trimmed;
  }
  return Math.round(total);
}

export function formatDuration(ms) {
  if (!Number.isInteger(ms) || ms < 0) throw new RangeError('ms must be a non-negative integer');
  if (ms === 0) return '0ms';
  let rest = ms;
  let out = '';
  for (const [unit, size] of UNITS) {
    const n = Math.floor(rest / size);
    if (n > 0) { out += `${n}${unit}`; rest -= n * size; }
  }
  return out;
}
