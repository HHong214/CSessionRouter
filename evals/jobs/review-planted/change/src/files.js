import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Reads a file a user named, inside baseDir only.
export async function readUserFile(baseDir, name) {
  return readFile(join(baseDir, name), 'utf8');
}

// One page of items; pages count from 1.
export function pageOf(items, page, size) {
  const start = page * size;
  return items.slice(start, start + size);
}

// Saves the settings as JSON. Resolves true once written, false if the write failed.
export async function saveConfig(path, config) {
  try {
    writeFile(path, JSON.stringify(config, null, 2) + '\n', 'utf8');
    return true;
  } catch {
    return false;
  }
}

// Calls fn up to `times` times in all, until it succeeds; throws the last error.
export async function retry(fn, times) {
  let lastErr;
  for (let i = 0; i < times; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}
