#!/usr/bin/env node
/* Adventure Bible Trail rehearsal evidence (trail-v49-evidence).
   Standalone, no dependencies. Run: node scripts/rehearse.mjs
   Proves what a machine can prove, and names what it cannot:
   a human screen-reader walk, an independent checker run
   published elsewhere, outside readers at the hard places, and
   observed family walks are NOT claimed here. */
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = f => readFileSync(join(root, f), 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond, note = '') => {
  console.log((cond ? 'PASS' : 'FAIL') + ' ' + name + (note ? ' — ' + note : ''));
  cond ? pass++ : fail++;
};

/* 1. Archival copy completeness: every service-worker shell
   file exists beside index.html, so the unzipped repo walks
   from files if the host vanishes. */
const sw = read('sw.js');
const shell = [...sw.matchAll(/'([^']+\.(?:html|css|js|webmanifest|svg))'/g)].map(m => m[1]);
ok('archival shell files present', shell.length >= 7 && shell.every(f => existsSync(join(root, f))),
  shell.join(', '));
ok('no remote scripts/fonts/media in shell',
  !/src="https?:|href="https?:\/\/[^"]*\.(css|js|woff)/.test(read('index.html')));

/* 2. Verse checksum recomputes from shipped data (defined
   bytes: UTF-8, ref + verse in road order, no normalization). */
globalThis.window = {};
eval(read('data.js')); eval(read('books.js')); eval(read('map.js'));
const trail = [...(window.TRAIL_GENESIS || []), ...window.TRAIL_BOOKS];
ok('484 milestones loaded', trail.length === 484, String(trail.length));
const bytes = trail.map(m => m.ref + '\n' + m.verse).join('\n');
const sum = createHash('sha256').update(bytes, 'utf8').digest('hex');
ok('verse-list checksum matches pin',
  sum === 'a56340a7175c88e784d4bb00bc4fbef48578f84ca344db2cd366f592ddea4043', sum.slice(0, 12) + '…');

/* 3. Coverage map shape: every book walks, counts sum to 484. */
const eras = window.TRAIL_MAP.eras;
const books = eras.flatMap(e => e.books);
ok('coverage: 66 books, none at zero',
  books.length === 66 && books.every(b => b.count >= 3));
ok('coverage: era counts sum to 484',
  books.reduce((a, b) => a + b.count, 0) === 484,
  eras.map(e => e.books.reduce((a, b) => a + b.count, 0)).join('/'));

/* 4. Migration fixtures: old-version save shapes carry forward
   with journal words byte-identical. cleanState is extracted
   from app.js and run against fixtures shaped like the
   pre-v29 single save and a v30-era state. */
const app = read('app.js');
const grab = name => {
  const i = app.indexOf('function ' + name);
  let d = 0, j = app.indexOf('{', i);
  for (let k = j; k < app.length; k++) {
    if (app[k] === '{') d++;
    if (app[k] === '}' && --d === 0) return app.slice(i, k + 1);
  }
  throw new Error(name);
};
const { freshState, cleanState } = new Function(grab('freshState') + '\n' + grab('cleanState') + '\nreturn { freshState, cleanState };')();
const oldSave = { i: 41, food: 2, journal: { 3: 'God sees us — café ☕' },
  reflections: { 7: 'We remembered the bush.' }, done: [0, 1, 2, 3] };
const migrated = cleanState(JSON.parse(JSON.stringify(oldSave)));
ok('migration: pre-v29 save journal byte-identical',
  migrated.journal[3] === oldSave.journal[3] &&
  migrated.reflections[7] === oldSave.reflections[7] && migrated.i === 41);
ok('migration: additive keys filled, anchors empty not guessed',
  migrated.pace === 'steady' && migrated.guideLens === null &&
  Object.keys(migrated.anchors).length === 0);
const anchored = cleanState({ journal: { 0: 'x' },
  anchors: { 'journal:0': { prompt: 'Who?', date: '12/27/2026', version: 'trail-v49-evidence' },
             'bad': 'junk' } });
ok('anchors: valid kept, junk dropped',
  anchored.anchors['journal:0'].prompt === 'Who?' && !('bad' in anchored.anchors));

/* 5. Accessibility static checks (NOT a human screen-reader
   walk — that remains invited, not claimed). */
const css = read('styles.css'), html = read('index.html');
ok('a11y static: reduced motion + forced colors respected',
  css.includes('prefers-reduced-motion') && css.includes('forced-colors'));
ok('a11y static: live region + labeled controls present',
  html.includes('aria-live') && app.includes('aria-label'));
ok('a11y static: states in words, focus return wired',
  app.includes('not tested yet') && app.includes('focus()'));

console.log('\n' + pass + ' pass, ' + fail + ' fail');
console.log('Not claimed: human screen-reader walk, independent checker run,');
console.log('outside readers at hard places, observed family walks.');
process.exit(fail ? 1 : 0);
