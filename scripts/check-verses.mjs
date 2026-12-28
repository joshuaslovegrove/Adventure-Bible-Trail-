#!/usr/bin/env node
/* Standalone exact-BSB checker (Meta outside-proof, Dec 27, 2026).
   No dependencies. Run from anywhere:
     node scripts/check-verses.mjs [path/to/radar-books-dir]
   Without a bundle it recomputes the pinned verse-list checksum.
   With a Radar books dir (genesis.js, exodus.js, ...) it also
   checks every milestone verse reference-by-reference against
   that bundle, byte for byte.
   Defined bytes: UTF-8, no normalization applied by this checker;
   checksum input is ref + "\n" + verse for all 484 milestones in
   road order, joined by "\n", no trailing newline. Curly vs
   straight punctuation and whitespace count exactly as stored. */
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(here, f), 'utf8');
globalThis.window = {};
eval(read('data.js'));
const genesis = globalThis.window.TRAIL_GENESIS.map(m => ({book: 'Genesis', ...m}));
eval(read('books.js'));
const all = genesis.concat(globalThis.window.TRAIL_BOOKS || []);
console.log('milestones:', all.length);
console.log('unique refs:', new Set(all.map(m => m.ref)).size);
const digest = createHash('sha256')
  .update(all.map(m => m.ref + '\n' + m.verse).join('\n'), 'utf8').digest('hex');
console.log('verse-list SHA-256:', digest);
console.log('pinned            : a56340a7175c88e784d4bb00bc4fbef48578f84ca344db2cd366f592ddea4043');
let fail = digest !== 'a56340a7175c88e784d4bb00bc4fbef48578f84ca344db2cd366f592ddea4043';
const dir = process.argv[2];
if (dir) {
  const slug = b => b === 'Psalms' ? 'psalm' : b.toLowerCase().replace(/\s+/g, '-');
  const cache = {}; let exact = 0;
  for (const m of all) {
    const mm = m.ref.match(/^(.+?) (\d+):(\d+)$/);
    if (!cache[mm[1]]) {
      const f = join(dir, slug(mm[1]) + '.js');
      if (!existsSync(f)) { console.log('missing bundle file:', f); fail = true; continue; }
      globalThis.window.RADAR_BOOKS = {};
      eval(readFileSync(f, 'utf8'));
      cache[mm[1]] = globalThis.window.RADAR_BOOKS[mm[1]] || globalThis.window.RADAR_BOOKS.Psalm;
    }
    const v = cache[mm[1]] && cache[mm[1]].chapters[+mm[2] - 1] &&
      cache[mm[1]].chapters[+mm[2] - 1][+mm[3] - 1];
    if (v === m.verse) exact++;
    else { console.log('mismatch', m.ref); fail = true; }
  }
  console.log('byte-exact vs bundle:', exact + '/' + all.length);
} else {
  console.log('info: pass a Radar books dir to check reference-by-reference against that bundle');
}
console.log(fail ? 'FAIL' : 'PASS');
process.exit(fail ? 1 : 0);
