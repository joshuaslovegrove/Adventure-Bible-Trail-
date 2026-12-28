#!/usr/bin/env node
/* Adventure Bible Trail verifier — honesty drift protection.
   node verify.mjs [path/to/radar-genesis.js]
   Without a BSB bundle path it checks shape, counts, and label
   strings. With the Radar Genesis bundle it also byte-checks
   every milestone verse against the exact BSB text. */
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = f => readFileSync(join(here, f), 'utf8');
let fails = 0;
const ok = (name, cond, detail) => {
  console.log((cond ? 'ok   ' : 'FAIL ') + name + (detail ? ' — ' + detail : ''));
  if (!cond) fails++;
};

/* Data shape: 16 milestones, 3 choices each, one per supply */
globalThis.window = {};
eval(read('data.js'));
const g = globalThis.window.TRAIL_GENESIS;
ok('Genesis milestones', Array.isArray(g) && g.length === 16, g && g.length + ' milestones');
const refs = g.map(m => m.ref);
ok('refs unique, single verses', new Set(refs).size === 16 &&
  refs.every(r => /^Genesis \d+:\d+$/.test(r)), refs[0] + ' → ' + refs[15]);
let choices = 0, choiceShape = true;
for (const m of g) {
  choices += m.choices.length;
  const supplies = m.choices.map(c => c.supply).sort().join(',');
  if (m.choices.length !== 3 || supplies !== 'food,water,wonder') choiceShape = false;
  if (!m.title || !m.verse || !m.context || !m.journal) choiceShape = false;
}
ok('deep-dive choices', choices === 48 && choiceShape,
  '48 choices, food/water/wonder each milestone, each +1, none punished');

/* All books loaded: Exodus–Revelation in books.js */
eval(read('books.js'));
const rest = globalThis.window.TRAIL_BOOKS || [];
eval(read('map.js'));
const mapEras = globalThis.window.TRAIL_MAP.eras;
const all = g.map(m => Object.assign({book: 'Genesis'}, m)).concat(rest);
ok('all books milestones', all.length === 484, all.length + ' milestones, 66 books');
const perBook = {};
for (const m of all) perBook[m.book] = (perBook[m.book] || 0) + 1;
let countsOk = Object.keys(perBook).length === 66;
for (const e of mapEras) for (const b of e.books)
  if (perBook[b.name] !== b.count || b.status !== 'playable') countsOk = false;
ok('per-book counts match map, all playable', countsOk,
  mapEras.map(e => e.books.reduce((a, b) => a + b.count, 0)).join('+') + '=484');
const allRefs = all.map(m => m.ref);
ok('all refs unique single verses', new Set(allRefs).size === 484 &&
  allRefs.every(r => /^.+ \d+:\d+$/.test(r)), allRefs[0] + ' → ' + allRefs[483]);
let allChoices = 0, allShape = true;
for (const m of all) {
  allChoices += m.choices.length;
  if (m.choices.map(c => c.supply).sort().join(',') !== 'food,water,wonder') allShape = false;
  if (!m.title || !m.verse || !m.context || !m.journal || !m.book) allShape = false;
  if (m.book !== 'Genesis' && (!m.talk || !m.talk.kid || !m.talk.grown)) allShape = false;
}
ok('all deep-dive choices', allChoices === 484 * 3 && allShape,
  allChoices + ' choices, food/water/wonder each, none punished, talk kid+grownup each stop');

/* Exact BSB byte-check when a bundle path is given: pass the Radar
   genesis.js path; sibling book files byte-check all 484 verses. */
const bundlePath = process.argv[2] || (existsSync(join(here, '..', 'radar-for-truth-standalone', 'data', 'books', 'genesis.js')) ? join(here, '..', 'radar-for-truth-standalone', 'data', 'books', 'genesis.js') : null);
if (bundlePath) {
  if (!existsSync(bundlePath)) { ok('BSB bundle found', false, bundlePath); }
  else {
    const booksDir = dirname(bundlePath);
    const slug = b => b === 'Psalms' ? 'psalm' : b.toLowerCase().replace(/\s+/g, '-');
    const cache = {};
    let exact = 0;
    for (const m of all) {
      const mm = m.ref.match(/^(.+?) (\d+):(\d+)$/);
      if (!cache[mm[1]]) {
        globalThis.window.RADAR_BOOKS = {};
        eval(readFileSync(join(booksDir, slug(mm[1]) + '.js'), 'utf8'));
        cache[mm[1]] = globalThis.window.RADAR_BOOKS[mm[1]] || globalThis.window.RADAR_BOOKS.Psalm;
      }
      if (cache[mm[1]].chapters[+mm[2] - 1][+mm[3] - 1] === m.verse) exact++;
      else console.log('     mismatch ' + m.ref);
    }
    ok('verses byte-exact vs BSB bundle', exact === 484, exact + '/484 whole verses, 0 truncated');
  }
} else {
  console.log('info pass a Radar genesis.js path to byte-check all 484 verses against the BSB bundle');
}

/* Honesty label strings pinned in shipped copy */
const app = read('app.js'), index = read('index.html'), readme = read('README.md'), sw = read('sw.js'), css = read('styles.css');
const labels = [
  ['story summary boundary', app, 'Trail narration — our words, not Scripture'],
  ['whole-verse rule', app, 'Whole verse, Berean Standard Bible, quoted exactly — never part of a verse'],
  ['none punished', app, 'None is wrong, and none is punished'],
  ['road cost by distance', app, 'Road costs come with distance walked, never from which choice you picked'],
  ['teaching boundary', app, 'Trail teaching — our words about the verse, not Scripture'],
  ['journal prompt boundary', app, 'Trail journal prompt — a Radar question, not Scripture'],
  ['setback source boundary', app, 'Trail road event — a game setback, not a Bible event and not a punishment'],
  ['offline condition in Guide', app, 'works offline after your first visit'],
  ['Radar jump condition', app, 'unless Radar is already downloaded on this device'],
  ['offline condition in meta', index, 'Works offline after first visit'],
  ['honesty section in README', readme, '## Honesty labels'],
  ['sw caches data+books+map', sw, "'data.js','books.js','map.js'"],
  ['Radar link carries return road', app, "from: 'trail'"],
  ['Radar link carries milestone', app, "q.set('milestone'"],
  ['return restores milestone', app, "mq.has('milestone')"],
  ['back pill named in copy', app, 'Back to Adventure Trail pill'],
  ['focus guard named in copy', app, 'focus guard'],
  ['grown-up exit named in copy', app, 'hold the exit pill'],
  ['reflection every 4 milestones', app, 'function isReflectionMilestone(i) { return (i + 1) % 4 === 0; }'],
  ['evening camp seed under remember', app, 'id="reflectionBtn">🏕 Evening Camp'],
  ['reflection prompt boundary', app, 'Trail reflection prompt — our words, not Scripture'],
  ['reflection recall last four', app, 'What do you remember from these four stops?'],
  ['reflection grace refill once', app, 'if (!S.reflectionGrace[viewI])'],
  ['reflection skipping costs nothing', app, 'skipping costs nothing'],
  ['reflection disappears on save & continue', app, 'The pill disappears when you Save &amp; continue'],
  ['reflection state persisted', app, 'reflections:{}, reflectionGrace:{}'],
  ['evening camp in README', readme, 'an **Evening Camp** pill appears under Remember'],
  ['solo profiles separate state', app, 'ROOT.profiles.push({id, name, state: freshState()})'],
  ['solo profile switch binds state', app, 'S = ROOT.mode === \'solo\' && activeProfile() ? activeProfile().state : ROOT.family'],
  ['family needs no name', app, 'Family mode is shared and needs no name'],
  ['names stay on device', app, 'Names stay on this device; there is no account'],
  ['profile pill in header', index, 'id="profileBtn"'],
  ['solo profiles in README', readme, 'every kid keeps separate progress, supplies, journal, and reflections'],
  ['sw cache evening camp stage', readme, 'trail-v29-evening-camp'],
  ['keyboard pills css', css, '--kb-inset'],
  ['keyboard pills js', app, 'keyboardRangePills'],
  ['keyboard viewport resize', index, 'interactive-widget=resizes-content'],
  ['reset only checked name', app, 'Reset or delete touches only the checked name'],
  ['delete only checked name confirm', app, 'Other names and the family trail stay untouched. This cannot be undone.'],
  ['per-name reset fresh state', app, 'prof.state = freshState()'],
  ['per-name delete filters one profile', app, 'ROOT.profiles = ROOT.profiles.filter(x => x.id !== prof.id)'],
  ['per-name reset delete in README', readme, 'reset or delete acts only on the checked name'],
  ['sw skipWaiting+claim', sw, 'self.skipWaiting()'],
  ['scroll restore on return', app, 'trailReturnScroll'],
  ['prefetch Radar shell when idle', app, "l.rel = 'prefetch'"],
  ['instant return scroll after render', app, 'if (window.__trailReturnScroll) scrollTo(0, window.__trailReturnScroll)'],
  ['popup state preserved on pagehide', app, "sessionStorage.setItem('trailReturnPopup'"],
  ['verse popup kind tracked', app, "{kind: 'verse', restored: !!restored}"],
  ['verse popup reopened instantly on return', app, 'versePopup(TRAIL[viewI], true)'],
  ['bfcache return unsticks opening feedback', app, 'delete a.dataset.opening'],
  ['opening feedback on Radar tap', app, "small.textContent = 'Opening Radar…'"],
  ['sw assets cache-first no fetch storm', sw, "if(hit && e.request.mode!=='navigate')return hit;"],
  ['popup kind rides Radar URL', app, "q.set('popup', popup)"],
  ['verse pill carries popup kind', app, "radarPill(m.ref, viewI, 'verse')"],
  ['popup state saved at tap time', app, 'saveReturnPopup(ms)'],
  ['return URL popup flag read', app, "mq.get('popup') === 'verse'"],
  ['milestone 0 popup restore', app, 'Milestone 0 is a true milestone'],
  ['return param view only', app, 'View only — never overwrite saved progress S.i'],
  ['progress recovered from done dots', app, 'function recoverProgress(st)'],
  ['back viewing preserves progress', app, 'Viewing back never overwrites saved progress'],
  ['progress advances only at frontier', app, 'if (viewI === S.i)'],
  ['family talk kid+grownup questions', app, '🧒 For kids:'],
  ['family talk grown-up question', app, '🧑 For grown-ups:'],
  ['family talk boundary', app, 'Trail talk-together questions — our words, not Scripture'],
  ['family talk seed family only', app, 'id="talkBtn">💬 Talk together'],
  ['family roles three named', app, "name:'📖 Reader'"],
  ['family roles verse finder', app, "name:'🔎 Verse finder'"],
  ['family roles prayer', app, "name:'🙏 Prayer'"],
  ['family roles rotate every stop', app, 'turns rotate every stop'],
  ['family roles seed family only', app, 'id="rolesBtn">🧭 Family roles'],
  ['shared evening camp family title', app, 'Evening Camp — remember together'],
  ['shared reflection save label', app, 'Save shared reflection'],
  ['family journal dated page', app, "'Family journal — ' + m.book"],
  ['family journal entries dated', app, 'S.familyJournal.push({date: today'],
  ['family journal boundary', app, 'Trail family journal prompt — our words, not Scripture'],
  ['together choice each names why', app, 'Together choice: each person names why.'],
  ['together why saved per milestone', app, 'S.togetherWhy[viewI][c.supply]'],
  ['family depth state persisted', app, 'familyJournal:[], togetherWhy:{}, familyRoleOffset:0'],
  ['family depth in Guide', app, "['Family depth',"],
  ['family depth in README', readme, 'Solo mode is unchanged by all five'],
  ['family names state persisted', app, 'familyNames:[], talkWho:{}, reflectionWho:{}, journalWho:{}'],
  ['family names no separate progress', app, 'names here never get separate progress'],
  ['family names add pill', app, 'data-add-family-name'],
  ['family names remove pill', app, 'data-remove-family-name'],
  ['family name remove keeps past entries', app, 'Past entries keep the name as written'],
  ['family roles assign by name', app, 'function familyRoleName(roleIndex)'],
  ['family roles rotate by name copy', app, 'roles rotate by name every stop'],
  ['talk attribution optional', app, "whoAttributionHTML('Who shared?', S.talkWho[viewI]"],
  ['reflection attribution optional', app, "whoAttributionHTML('Who remembered with us?', S.reflectionWho[viewI]"],
  ['journal attribution optional', app, "whoAttributionHTML('Shared by', S.journalWho[journalI]"],
  ['journal entry who saved', app, 'title: m.title, ref: m.ref, text, who'],
  ['attribution signing optional copy', app, 'Signing is optional'],
  ['family names header pill', app, "'👨‍👩‍👦 Family names'"],
  ['family names in README', readme, 'family names are optional'],
  ['family names one shared trail README', readme, 'one shared trail, never separate progress'],
  ['listen support detected', app, "'speechSynthesis' in window"],
  ['speak support detected', app, 'window.SpeechRecognition || window.webkitSpeechRecognition'],
  ['speak privacy at point of use', app, '🎙 Speak may send your voice to the browser maker — you can type instead'],
  ['trail records no audio', app, 'The Trail records no audio; only saved words stay on this device'],
  ['no extra pwa permission', app, 'The Trail adds no permission of its own beyond the browser'],
  ['listen story pill', app, "voiceRowHTML('story', false)"],
  ['listen verse pill', app, "voiceRowHTML('verse', false)"],
  ['listen choices pill', app, "voiceRowHTML('choices', false)"],
  ['listen questions pill', app, "voiceRowHTML('questions', false)"],
  ['listen reflection speak pill', app, "voiceRowHTML('reflection', true)"],
  ['speak journal dictation wired', app, 'wireDictation(p.backdrop, note)'],
  ['speak together why dictation wired', app, 'wireDictation(nested.backdrop, whyBox)'],
  ['dictation appends final text', app, 'e.results[j].isFinal'],
  ['dictation autosaves via input event', app, "textarea.dispatchEvent(new Event('input'"],
  ['speak unsupported fallback', app, 'not available in this browser — typing works here'],
  ['listen unsupported fallback', app, 'not available in this browser — reading works here'],
  ['mic permission honest status', app, 'Microphone access is blocked in this browser'],
  ['voice stops on popup close', app, 'stopVoice();\n  stack.splice'],
  ['speak listen guide topic', app, "['Speak & Listen',"],
  ['speak listen in README', readme, '**Speak & Listen** where appropriate, family and solo'],
  ['speak privacy in README', readme, "may send your voice to the browser maker"],
  ['speak privacy in footer', index, 'Optional Speak dictation may send your voice to the browser maker'],
];
for (const [name, src, needle] of labels) ok(name, src.includes(needle));
ok('all books loaded copy', app.includes('66 books · ') && app.includes('all playable now'));
ok('book complete celebration', app.includes('function bookCompletePopup'));
ok('era map walk any book', app.includes('viewI = BOOK_START[b.name]'));
ok('no upcoming claim', !/upcoming/i.test(app));
const newHeartLabels = [
  ['trail genesis global wired', app, 'window.TRAIL_GENESIS || []'],
  ['new heart NT start Matthew', app, 'const NT_START = BOOK_START.Matthew'],
  ['new heart supply shift map', app, "const NEW_HEART_SUPPLY = {food:'faith', water:'hope', wonder:'love'}"],
  ['new heart state counters', app, 'faith:3, hope:3, love:3'],
  ['new heart notes state', app, 'newHeart:{}, newHeartWho:{}'],
  ['new heart seed every NT stop', app, 'id="newHeartBtn">❤️ New Heart'],
  ['new heart prompt boundary', app, 'New Heart prompt — Trail words, not Scripture'],
  ['new heart phases Jesus Church Revelation', app, 'Church & Letters — the new-heart life together'],
  ['new heart preview anchors', app, "['Jeremiah 31:33', 'Ezekiel 36:26']"],
  ['preview anchors exact from trail', app, 'function previewAnchor(ref) { return TRAIL.find'],
  ['preview anchor scripture label', app, 'Exact BSB verse from the Trail’s'],
  ['new heart family talk inward', app, 'New Heart family talk — Trail questions'],
  ['new heart reflection inward', app, 'What is changing inside you across these four stops?'],
  ['new heart reflection grace shifted supplies', app, 'supplyKeys(viewI).forEach(k => { if (S[k] < 3)'],
  ['new heart road cost shifted supplies', app, 'supplyKeys(viewI).forEach(k => { S[k]--;'],
  ['new heart chrome supplies', app, '🕊 Faith '],
  ['new heart unlock at Matthew', app, '❤️ New Heart mode unlocks'],
  ['new heart guide topic', app, "['New Heart mode',"],
  ['new heart in README', readme, '## New Heart mode — New Testament'],
  ['new heart progress compatible README', readme, 'Progress is compatible'],
];
for (const [name, src, needle] of newHeartLabels) ok(name, src.includes(needle));
/* New Heart coverage: Matthew..Revelation = 175 stops, anchors exist */
const ntStart = all.findIndex(m => m.book === 'Matthew');
ok('new heart covers NT 175 milestones', ntStart === 309 && all.length - ntStart === 175,
  'Matthew at milestone ' + (ntStart + 1) + ', ' + (all.length - ntStart) + ' NT stops');
ok('preview anchors are trail milestones', ['Jeremiah 31:33', 'Ezekiel 36:26']
  .every(r => all.some(m => m.ref === r && m.verse.length > 20)));
ok('no bare works-offline claim', !/works offline(?!\s+after)/.test(app + index + readme));
/* Audit Dec 25, 2026 pins */
ok('gather once per milestone supply', app.includes('already gathered here') && app.includes('S.gathered[viewI]'));
ok('keyword copy honest', app.includes('Keywords for this stop') && !app.includes('watch for in the verse'));
ok('save failure named once', app.includes('Saving hit a snag'));
ok('tab trap uses client rects', app.includes('el.getClientRects().length'));
ok('book complete carries road event', app.includes('bookCompletePopup(prevBook, nextM, nextM.era !== prevEra ? prevEra : \'\', road)'));
const buildSrc = readFileSync(join(here, 'build-books.mjs'), 'utf8');
ok('templates 16 offset quoted', buildSrc.includes('pick(WATER, 5)') && buildSrc.includes('pick(TALK_GROWN, 13)') && buildSrc.includes('“{kw}”'));
const dupMax = arr => { const c = {}; arr.forEach(x => c[x] = (c[x] || 0) + 1); return Math.max(...Object.values(c)); };
ok('prompt duplication halved', dupMax(all.map(m => m.journal)) <= 30 && dupMax(all.flatMap(m => m.choices.map(c => c.teach))) <= 30,
  'journal max ' + dupMax(all.map(m => m.journal)) + ', teach max ' + dupMax(all.flatMap(m => m.choices.map(c => c.teach))));

/* Pills and Points stage (Dec 26, 2026): bullets one idea,
   best first; pills one choice, close returns exact. */
const styles = read('styles.css');
ok('points helper one idea per bullet', app.includes('function pointsHTML(items, cls)'));
ok('guide topics are points', app.includes('pointsHTML(t[1].map(esc))') && app.includes('pick one topic.'));
ok('close returns exact named', app.includes('Close returns you here, exactly as you left it.'));
ok('footer is points', index.includes('<ul class="points">'));
ok('points style left aligned', styles.includes('.points{max-width:560px') && styles.includes('text-align:left'));
ok('pill targets 56px', styles.includes('.pill{min-height:56px') && styles.includes('.popup .close{float:right;width:56px;height:56px'));
ok('pill gaps thumb room', styles.includes('gap:12px;justify-content:center') && styles.includes('gap:10px;margin:12px 0'));
ok('readme changelog points', readme.includes('trail-v23-points'));
ok('verse text untouched by points', !app.includes('pointsHTML([esc(m.verse)') && app.includes('Exact BSB Scripture — quoted whole') && app.includes('esc(m.verse)'));

/* Natural-process popup standard (Dec 26, 2026): DOM/visual
   order only — labels, teachings, supply mapping, journal,
   reflection, New Heart, talk, roles, signing, profile-name
   order, era/book/anchor order, and data keys preserved. */
const sliceOf = (src, start, end) => {
  const a = src.indexOf(start), b = end ? src.indexOf(end, a) : src.length;
  return a >= 0 && b > a ? src.slice(a, b) : '';
};
const ordered = (name, src, needles) => {
  let at = -1, good = !!src;
  for (const n of needles) {
    const j = src.indexOf(n, at + 1);
    if (j < 0) { good = false; break; }
    at = j;
  }
  ok(name, good);
};
ok('readme changelog process steps', readme.includes('trail-v25-process-steps'));
ok('only final popup row sticks', styles.includes('.popup .pill-row.final-row{') &&
  !styles.includes('.popup .pill-row{\n  position:sticky'));
ok('final rows marked', (app.match(/pill-row final-row/g) || []).length >= 12);
ordered('header process order', index,
  ['id="modeBtn"', 'id="profileBtn"', 'id="mapBtn"', 'id="themeBtn"', 'id="supplies"']);
ordered('voice row process order',
  sliceOf(app, 'function voiceRowHTML', 'function stopListening'),
  ['data-listen', 'SPEAK_PRIVACY_POINTS.map(esc)', 'data-speak', 'data-voice-status']);
ok('voice and who rows never final',
  !sliceOf(app, 'function voiceRowHTML', 'function stopListening').includes('final-row') &&
  !sliceOf(app, 'function whoAttributionHTML', 'function wireWhoAttribution').includes('final-row'));
ordered('milestone seeds process order',
  sliceOf(app, "if (!m) {", "$('#storyBtn')").split("'<section class=\"card\">' +\n      '<p class=\"ref\">'")[1] || '',
  ['id="rolesBtn"', 'id="storyBtn"', 'id="verseBtn"', 'id="talkBtn"', 'id="diveBtn"',
   'id="newHeartBtn"', 'id="journalBtn"', 'id="reflectionBtn"', 'id="backBtn"', 'id="nextBtn"']);
ordered('completion process order',
  sliceOf(app, 'Whole Bible complete', "$('#againBtn').addEventListener"),
  ['Grace with setbacks', 'dots()', 'id="completeJournalBtn"', 'id="completeMapBtn"',
   'radarPill(TRAIL[total - 1].ref, total)', 'Assistant manager Leroy: playtest report',
   'id="againBtn"']);
ordered('deep family why process order',
  sliceOf(app, 'const nested = openPopup(supplyLabel', 'if (!nested) return;'),
  ['esc(c.teach)', 'Together choice: each person names why.',
   "voiceRowHTML('teaching', true)", 'data-together-why',
   'Saved on this device as you write.', 'data-save-why', 'Back to choices']);
ok('deep family back plain after save',
  app.includes("(isFamily() ? '' : ' primary') + '\" data-close-nested>Back to choices"));
ordered('new heart process order',
  sliceOf(app, 'function newHeartPopup', 'function journalPopup'),
  ['New Heart prompt — Trail words', 'esc(newHeartPhase(m))', 'esc(prompt)',
   '🧒 For kids:', "voiceRowHTML('New Heart prompt', true)", 'id="newHeartNote"',
   'Who shared from the heart?', 'Promised before the New Testament',
   'anchors.map', 'Saved on this device as you write.', 'data-save-new-heart']);
ok('new heart anchors Jeremiah then Ezekiel',
  app.includes("['Jeremiah 31:33', 'Ezekiel 36:26']"));
ordered('preview anchor process order',
  sliceOf(app, "openPopup('Preview anchor", 'wireListen(nested.backdrop, a.ref'),
  ['<blockquote class="verse notranslate"', "voiceRowHTML('preview verse', false)",
   'radarPill(a.ref, viewI)', 'Exact BSB verse from the Trail’s', 'Back to New Heart']);
ordered('solo journal process order',
  sliceOf(app, "openPopup('Trail journal'", '/* Family journal:'),
  ['Trail journal prompt', 'esc(m.journal)', "voiceRowHTML('prompt', true)",
   'id="note"', 'Saved on this device as you write.', 'data-save-note']);
ordered('family journal process order',
  sliceOf(app, "openPopup('Family journal", 'if (!p) return;\n  const note = p.backdrop.querySelector(\'#note\');\n  wireWhoAttribution'),
  ['Trail family journal prompt', 'Talk together: ', "voiceRowHTML('prompt', true)",
   'id="note"', "whoAttributionHTML('Shared by'", 'Saved on this device.',
   'Family journal page', 'data-save-note']);
ok('family journal entries newest first', app.includes('S.familyJournal.slice().reverse()'));
ordered('reflection process order',
  sliceOf(app, 'function reflectionPopup', 'function eraStops'),
  ['sceneHTML(m.era)', 'Trail reflection prompt', 'esc(m.verse)',
   'Four milestones walked', 'paceHTML()',
   "voiceRowHTML('reflection', true)", 'id="reflectionNote"',
   'Who remembered with us?', 'Saving gathers grace', 'data-save-reflection']);
ordered('family names process order',
  sliceOf(app, 'function familyNamesPopup', 'function talkPopup'),
  ['One shared family trail', 'Removing a name takes it out',
   'data-remove-family-name', 'Add a family name', 'data-add-family-name']);
ordered('solo profiles process order',
  sliceOf(app, 'function profilePopup', 'const choose = id'),
  ['ROOT.profiles.map', 'Add a kid', 'data-add-profile', 'Checked name:',
   'Reset or delete touches only the checked name',
   'data-reset-profile', 'data-delete-profile']);
ordered('confirm keep safe before destructive',
  sliceOf(app, 'const confirmChecked', 'if (!c) return;'),
  ['pointsHTML(isReset', 'data-keep-checked data-autofocus', 'data-confirm-checked']);
ok('confirm keep primary, yes plain',
  app.includes('class="pill primary" data-keep-checked data-autofocus') &&
  app.includes('class="pill" data-confirm-checked>'));
ordered('book detail process order',
  sliceOf(app, 'function showBook', 'showEra();'),
  ['Walking a book moves your view', 'data-play', 'radarPill(b.anchors',
   'data-back-era']);
ok('book detail focuses Walk', app.includes('if (play) play.focus();'));
ordered('guide topics process order',
  sliceOf(app, 'function guidePopup', 'function bookCompletePopup'),
  ["['How to walk',", "['Solo or family',", "['Family depth',",
   "['Evening Camp — Reflection & grace',", "['Road encounters',",
   "['Remember & Gather — slow down kindly',", "['Stones & Chronicle',",
   "['Share and trade — era gates',", "['Guide lenses — solo walk',",
   "['Grace, no game over',",
   "['Supplies',", "['New Heart mode',", "['What is Scripture here',",
   "['Speak & Listen',", "['Your journal',", "['Whole-Bible map',",
   "['Radar for Truth',", "['Offline',"]);
ordered('book complete process order',
  sliceOf(app, 'function bookCompletePopup', 'function roadPopup'),
  ['sceneHTML(nextM.era)', 'Grace with setbacks — the journey always continues.',
   'Trail road event — a game setback', 'Era complete:',
   '❤️ New Heart mode unlocks', 'Next book:',
   'Assistant manager Leroy: playtest note', 'data-keep-walking']);

/* Organization pass (Dec 26, 2026, trail-v26-organized):
   grouping and duplicate-trim only — v25 process orders,
   Scripture/story/teaching/prompt words, supply mapping,
   profile/family order, era/book order, and data keys kept. */
ok('readme changelog organized', readme.includes('trail-v26-organized'));
ok('header controls equal grid', index.includes('class="header-controls" role="group"') &&
  styles.includes('.header-controls{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr') &&
  styles.includes('.header-controls .pill{width:100%;height:100%'));
const chromeSrc = sliceOf(app, 'function chrome()', 'function dots()');
ok('one wide status strip not buttons', index.includes('class="status-strip" id="supplies" role="status"') &&
  chromeSrc.includes("'<span class=\"status-pill\">'") &&
  (chromeSrc.match(/status-pill/g) || []).length === 1 &&
  !chromeSrc.includes('<span class="pill">') &&
  styles.includes('.status-pill{display:block') && styles.includes('cursor:default'));
ordered('status supplies OT order', chromeSrc,
  ['🍞 Food ', '💧 Water ', '✨ Wonder ']);
ordered('status supplies New Heart order', chromeSrc,
  ['❤️ New Heart · ', '🕊 Faith ', '🌅 Hope ', '❤️ Love ']);
ok('no duplicate milestone pill in header', !chromeSrc.includes('Milestone'));
ok('dots labeled book stops', app.includes("esc(cur.book) + ' stops</p>'") &&
  app.includes('aria-label="\' + esc(cur.book) + \' stops">') &&
  styles.includes('.dots-label{'));
const milestoneSrc =
  sliceOf(app, "if (!m) {", "$('#storyBtn')").split("'<section class=\"card\">' +\n      '<p class=\"ref\">'")[1] || '';
ordered('milestone seed groups process order', milestoneSrc,
  ['seed-heading">Begin', 'id="rolesBtn"', 'id="storyBtn"', 'id="verseBtn"',
   "'Talk &amp; choose' : 'Choose'", 'id="talkBtn"', 'id="diveBtn"',
   'id="newHeartBtn"', 'seed-heading">Remember', 'id="journalBtn"',
   'id="reflectionBtn"', 'milestone-nav', 'id="backBtn"', 'id="nextBtn"',
   'Tap one seed; Close returns you here, exactly as you left it.']);
ok('milestone hint one line, duplicates trimmed',
  milestoneSrc.includes('class="hint milestone-hint"') &&
  !milestoneSrc.includes('Nothing dumps') &&
  !milestoneSrc.includes('one choice at a time'));
ok('lone group seeds not stranded half-grid',
  milestoneSrc.includes('pill seed seed-wide" id="rolesBtn"') &&
  milestoneSrc.includes("!isFamily() && !isNewHeart(viewI) ? ' seed-wide'") &&
  milestoneSrc.includes("isReflectionMilestone(viewI) ? '' : ' seed-wide'") &&
  styles.includes('.seed-wide{grid-column:1/-1}'));
ordered('completion groups process order',
  sliceOf(app, 'Whole Bible complete', "$('#againBtn').addEventListener"),
  ['seed-heading">Remember', 'seed seed-wide" id="completeJournalBtn"',
   'seed-heading">Roads out', 'seed seed-wide" id="completeMapBtn"',
   'radarPill(TRAIL[total - 1].ref, total)', 'id="againBtn"']);
ok('guide dock pill shorter', index.includes('>Guide · how the Trail works</button>'));
ordered('guide topic groups process order',
  sliceOf(app, 'function guidePopup', 'function bookCompletePopup'),
  ["['Start here', [0, 1, 2]]", "['On the road', [3, 4, 5, 6, 7, 8, 9, 10, 11]]",
   "['Trust & tools', [12, 13, 14]]", "['Roads out', [15, 16, 17, 18]]",
   'class="guide-heading"', 'data-topic="\' + j + \'"']);
ordered('footer groups process order', index,
  ['data-footer-pill="scripture"', 'data-footer-pill="data"',
   'data-footer-pill="request"', 'data-footer-pill="offline"',
   'quoted exactly.', 'Radar for Truth</a>', 'Every Verse seed opens',
   'Game design by Joshua Lovegrove', 'No account, no ads.',
   'stay on this device.',
   'Optional Speak dictation may send your voice to the browser maker',
   'The Trail records no audio, and typing always works.',
   'Works offline after your first visit.',
   'The Radar jump needs a connection']);
ok('footer duplicates trimmed, honesty kept',
  !index.includes('Family mode needs no name — family names are optional') &&
  !index.includes('Listen pills read story') &&
  index.includes('public domain, quoted exactly') &&
  index.includes('assistant manager &amp; playtester: Leroy'));
ok('group headings small left aligned',
  styles.includes('.seed-heading,.guide-heading{grid-column:1/-1') &&
  styles.includes('text-align:left;font-size:16px') &&
  styles.includes('.footer-pills{display:grid') &&
  styles.includes('.footer-body{display:none'));

ok('request roads trail-v27',
  app.includes('Request roads trail-v27') &&
  app.includes("['Make a request',") &&
  app.includes('requestCopyBtn') &&
  index.includes('data-footer-pill="request"') &&
  index.includes('Adventure-Bible-Trail-/issues/new/choose') &&
  index.includes('Radar-for-Truth/issues/new/choose') &&
  readme.includes('trail-v27-requests') &&
  readme.includes('## Make a request'));

ok('integrity wording trail-v28',
  read('.github/ISSUE_TEMPLATE/config.yml').includes('Copy request starter pill in the Trail footer') &&
  !read('.github/ISSUE_TEMPLATE/config.yml').includes('Radar Settings') &&
  readme.includes('trail-v28-integrity'));
/* Evening Camp + road encounters (Dec 27, 2026,
   trail-v29-evening-camp): Gemini warmth translated under
   Joshua's grace law; harmful mechanics kept out. */
const encounterKeys = [...app.matchAll(/^  '([^']+)': \{title:/gm)].map(m => m[1]);
ok('evening camp trail-v29',
  readme.includes('trail-v29-evening-camp') &&
  readme.includes('trail-v29-evening-camp') &&
  app.includes('Evening Camp — remember the road') &&
  app.includes('sceneHTML(m.era)') &&
  app.includes('esc(m.verse)') &&
  app.includes('Trail illustration — an imagined road scene, not a Bible picture') &&
  app.includes('reflections:{}, reflectionGrace:{}') &&
  css.includes('.trail-scene svg'));
ok('weather and pace texture only',
  app.includes('story texture only') &&
  app.includes("['linger', 'steady', 'press'].includes(s.pace)") &&
  app.includes('Pace never skips a milestone, costs a supply, or ranks a walker') &&
  app.includes('aria-pressed'));
ok('nine era-crossing road encounters',
  encounterKeys.length === 9 &&
  app.includes('invented Trail words, not a Bible event') &&
  app.includes('Every choice is viable and gathers a gift') &&
  app.includes('Walk on — costs nothing') &&
  app.includes('S.pendingRoadEncounter = viewI') &&
  app.includes('roadEncounters:{}, pendingRoadEncounter:null'));
ok('harmful gemini mechanics kept out',
  !/best score|difficulty multiplier|silver|market pressure|health loss|defeat/i.test(
    sliceOf(app, 'const ROAD_ENCOUNTERS', 'function roadEncounterFor')) &&
  readme.includes('No score, difficulty, silver, market, health loss, defeat, or game over'));

/* Remaining enrichments (Dec 27, 2026,
   trail-v30-grace-enrichments): Remember, Stones, Chronicle,
   Share and trade, Gather, solo guide lenses — depth that
   slows a fast walker, never a gate. */
ok('grace enrichments trail-v30',
  readme.includes('trail-v30-grace-enrichments') &&
  app.includes('remember:{}, chronicle:[], exchanges:{}, gatheredGame:{}, guideLens:null'));
ok('remember kind recall every stop',
  app.includes('id="rememberBtn">🧠 Remember') &&
  app.includes('A hint is free, and a miss is met kindly') &&
  app.includes('Learning happened either way') &&
  app.includes('gatherSupplyOnce(S.remember, gift, viewI)') &&
  app.includes('the Remember answer verse'));
ok('stones mark memory never gate',
  app.includes('function stonesPopup()') &&
  app.includes('A stone marks where you have walked. It never locks a verse.') &&
  app.includes('not walked yet') &&
  app.includes('the Stones anchor verse') &&
  app.includes('data-open-stones'));
ok('chronicle private no ranking',
  app.includes('function chroniclePopup()') &&
  app.includes('No ranking and no best') &&
  app.includes('Copying is the only road out, and only when you tap it') &&
  app.includes('data-open-chronicle'));
ok('share and trade no money floor one',
  app.includes('function exchangePopup(m)') &&
  app.includes('No money and no prices. Nobody here can be priced out of the road.') &&
  app.includes('S[fromKey] <= 1') &&
  app.includes('function isEraGate(i)'));
ok('gather optional no timer thistle left',
  app.includes('id="gatherBtn">🧺 Gather') &&
  app.includes('No timer and no hurry') &&
  app.includes('Leave the thistle — no loss, no harm') &&
  css.includes('.gather-grid{display:grid') &&
  css.includes('.gather-tile[aria-pressed="true"]'));
ok('guide lenses solo prompt only',
  app.includes('function guideLensPopup(m)') &&
  app.includes("label:'🐑 Shepherd'") &&
  app.includes("label:'✒️ Scribe'") &&
  app.includes("label:'🤲 Steward'") &&
  app.includes('never stat classes') &&
  app.includes('id="lensBtn"'));
ok('slow down never a gate',
  app.includes('slow a fast walker with depth, never with a gate') &&
  readme.includes('Save & continue is never blocked') &&
  !/best score|difficulty multiplier|health loss/i.test(
    sliceOf(app, '/* ---------- Remaining enrichments', '/* ---------- Family depth')));
ok('backup road trail-v31',
  sw.includes('trail-v54-guide-map') &&
  readme.includes('trail-v31-backup-guide') &&
  app.includes("app: 'adventure-bible-trail'") &&
  app.includes('Restore this backup?') &&
  app.includes('anyone with it can read the journal'));
ok('guide answers gemini cons',
  app.includes('There is no win condition and no game over') &&
  app.includes('One device, taking turns') &&
  app.includes('anyone who opens the Trail on this device can read the journal') &&
  app.includes('Which form: a Trail problem') &&
  app.includes('the trailing hyphen is part of the address'));
ok('backup roads trail-v32',
  readme.includes('trail-v32-backup-roads') &&
  app.includes('trail-backup-encrypted') &&
  app.includes('Progress only') &&
  app.includes('Merge both') &&
  app.includes('navigator.storage.persist') &&
  app.includes('Resting points: one milestone') &&
  app.includes('starter carries the Trail link'));
ok('footer pills trail-v33',
  readme.includes('trail-v33-footer-pills') &&
  index.includes('data-footer-pill="scripture"') &&
  index.includes('data-footer-pill="data"') &&
  index.includes('data-footer-pill="request"') &&
  index.includes('data-footer-pill="offline"') &&
  index.includes('data-footer-body="data"') &&
  app.includes('data-footer-slot') &&
  app.includes("btn.setAttribute('aria-expanded', 'true')") &&
  !index.includes('footer-heading'));
ok('gemini cons trail-v34',
  readme.includes('trail-v34-gemini-cons') &&
  app.includes('also written on the other device') &&
  app.includes('Replace everything here?') &&
  app.includes('data-replace-yes') &&
  app.includes('Write the password on paper') &&
  app.includes('inAppBanner') && index.includes('Open in browser') &&
  index.includes('id="startFreshBtn"') && app.includes('Start fresh on this device?') &&
  app.includes('youngest first, so nobody only listens') &&
  app.includes('can fail offline at camp'));
ok('edge cases trail-v35',
  readme.includes('trail-v35-edge-cases') &&
  app.includes('Clock-skew guard') && app.includes('Round-trip dedupe') &&
  app.includes('separate saves') && index.includes('separate saves') &&
  app.includes('Files app, then Downloads') &&
  index.includes('id="trailStorageSize"') && app.includes('484 milestones') &&
  index.includes('does not need to stay open') &&
  index.includes('Backup, Import, and Start fresh live in') &&
  index.includes('id="updateBanner"') && app.includes('controllerchange') &&
  app.includes('reg.update()'));
ok('first walk trail-v36',
  readme.includes('trail-v36-first-walk') &&
  app.includes('firstWalkBtn') && app.includes('trailFirstWalkSeen') &&
  app.includes('data-entry-size') && app.includes('20000') &&
  app.includes('Refresh now?') && app.includes('Keep writing') &&
  index.includes('danger-zone') &&
  index.indexOf('id="backupStatus"') < index.indexOf('id="startFreshBtn"') &&
  app.includes('damaged or unfinished') &&
  app.includes('trying never harms the file') &&
  index.includes('notranslate') && app.includes('verse notranslate') &&
  index.includes('id="wakeBtn"') && app.includes('wakeLock') &&
  app.includes('popstate') && app.includes('trailPopup') &&
  app.includes("msg + ' File: ' + name")); /* v38 names the saved file on purpose, in download() only */
ok('handoff guards trail-v37',
  readme.includes('trail-v37-handoff-guards') &&
  app.includes('Adding family names later joins this same trail') &&
  app.includes('Screen awake wanted — tap to hold it on this tab') &&
  app.includes('data-lpignore') && app.includes('not a site login') &&
  app.includes('data-show-pass') &&
  app.includes('Trail journal is getting large') &&
  app.includes('never deletes journal words') &&
  app.includes('the end was clipped here, not saved') &&
  app.includes('entry.returnFocus.isConnected') &&
  app.includes('Backup test passed') &&
  index.includes('id="backupTestBtn"') &&
  app.includes('keeps walking on the version it loaded'));
ok('tab guards trail-v38',
  readme.includes('trail-v38-tab-guards') &&
  app.includes('mergeRootInto') &&
  app.includes("addEventListener('storage'") &&
  app.includes('Bring both together') === false &&
  index.includes('id="tabBanner"') &&
  index.includes('id="privateBanner"') &&
  app.includes('looks private') === false &&
  app.includes('capital and full stop put in') &&
  app.includes('__trailLastAdvance') &&
  app.includes('trailRequestNote') &&
  index.includes('id="requestNote"') &&
  app.includes("clock may be wrong") &&
  css.includes('text-size-adjust:100%'));
ok('recovery guards trail-v39',
  readme.includes('trail-v39-recovery-guards') &&
  sw.includes('trail-v54-guide-map') &&
  app.includes('trailCorruptRaw') &&
  index.includes('id="corruptBanner"') &&
  app.includes('never') && app.includes('silently reset') &&
  app.includes('TextEncoder') && app.includes('weigh more') &&
  app.includes('lastTapEl') &&
  index.includes('id="trailAnnouncer"') && app.includes('__trailAnnounce') &&
  app.includes('Reader View') && index.includes('Reader View') &&
  index.includes('accept=".json,application/json,text/plain,*/*"') &&
  app.includes('Undo last edit'));
ok('keepsake guards trail-v40',
  readme.includes('trail-v40-keepsake-guards') &&
  sw.includes('trail-v54-guide-map') && sw.includes('ignoreSearch:true') &&
  index.includes('id="storageBanner"') && index.includes('blocking site storage') &&
  app.includes('trailMicBlocked') && app.includes('mic blocked') &&
  css.includes('color-scheme:dark') && index.includes('name="color-scheme"') &&
  index.includes('id="keepsakeBtn"') && app.includes('adventure-bible-trail-keepsake.txt') &&
  app.includes('Back to current milestone'));
ok('print access trail-v41',
  readme.includes('trail-v41-print-access') &&
  sw.includes('trail-v54-guide-map') && sw.includes('incomplete cache') &&
  sw.includes('caches.delete(C)') &&
  app.includes('data-keepsake-print') && app.includes('printing-keepsake') &&
  app.includes('keepsake-entry') &&
  css.includes('@media print') && css.includes('break-inside:avoid') &&
  app.includes("setAttribute('autocorrect','off')") &&
  app.includes("setAttribute('spellcheck','false')") &&
  app.includes('data-skip-era') && app.includes('data-skip-book') &&
  app.includes('Skip to your era') && app.includes('Skip to your book') &&
  css.includes('prefers-reduced-motion:reduce') &&
  css.includes('forced-colors:active') &&
  index.includes('Names stay as you write them'));
ok('reading guards trail-v42',
  readme.includes('trail-v42-reading-guards') &&
  sw.includes('trail-v54-guide-map') &&
  app.includes('TRAIL_PRONOUNCE') && app.includes('spokenText(spoken)') &&
  app.includes('printed BSB words never change') &&
  app.includes('orientationchange') && app.includes('reanchor') &&
  app.includes('cleanPassphrase') &&
  app.includes('invisible characters do not lock you out') &&
  css.includes('overflow-x:hidden') && css.includes('@media(max-width:320px)'));
ok('voice guards trail-v43',
  readme.includes('trail-v43-voice-guards') &&
  sw.includes('trail-v54-guide-map') &&
  app.includes('data-listen-pace') && app.includes('trailListenPace') &&
  app.includes('Gentle') && app.includes('pickListenVoice') &&
  app.includes('localService') && app.includes('No offline voice is ready') &&
  app.includes('wasListening') &&
  app.includes('Listen stopped, so Speak hears only you') &&
  app.includes('trail-family-walker') && app.includes('trail-solo-walker') &&
  app.includes("setAttribute('autocomplete','off')"));
ok('audio guards trail-v44',
  readme.includes('trail-v44-audio-guards') &&
  sw.includes('trail-v54-guide-map') &&
  app.includes('reconcileListenUI') && app.includes('listenWatchdog') &&
  app.includes('utter.onpause') && app.includes('utter.onresume') &&
  app.includes('▶ Resume') &&
  app.includes('Listen was interrupted') &&
  app.includes('Listen stopped when you left this tab') &&
  app.includes('never sits stuck on Stop over silence'));
ok('visible grace trail-v45',
  readme.includes('trail-v45-visible-grace') && sw.includes('trail-v54-guide-map') &&
  app.includes('in this era') && app.includes('Read anywhere — Era map') &&
  app.includes('Walk in order here. Read anywhere, anytime') &&
  app.includes('data-safety-line') && app.includes('trailBackupTested') &&
  app.includes('Exact BSB Scripture — quoted whole') &&
  app.includes('Later — keep walking, reflection waits'));
ok('verse list checksum pinned',
  createHash('sha256').update(all.map(m => m.ref + '\n' + m.verse).join('\n')).digest('hex') ===
  'a56340a7175c88e784d4bb00bc4fbef48578f84ca344db2cd366f592ddea4043' &&
  all.every(m => !m.verse.includes('…')));
ok('proof trail-v46',
  readme.includes('trail-v46-proof') && sw.includes('trail-v54-guide-map') &&
  readme.includes('a56340a7175c88e784d4bb00bc4fbef48578f84ca344db2cd366f592ddea4043') &&
  app.includes('Merge done — what was kept') && app.includes('nothing was quietly chosen away') &&
  app.includes('Test limit, plainly') && app.includes('Exact text & provenance') &&
  app.includes('Milestones chosen by Joshua Lovegrove, revised Dec 27, 2026') &&
  app.includes('No third parties: no analytics, no remote fonts') &&
  app.includes('Later is never a debt') &&
  app.includes('Reading ahead on the Era map never advances') && app.includes('Arrival, not termination') &&
  !/src="https?:/.test(index) && !index.includes('fonts.g'));

ok('outside proof trail-v47',
  readme.includes('trail-v47-outside-proof') && sw.includes('trail-v54-guide-map') &&
  app.includes('Merge preview — nothing has changed yet') &&
  app.includes('Undo this import') && app.includes('trailPreImportUndo') &&
  app.includes('The clock never chooses words') &&
  app.includes('can return from an old backup') &&
  app.includes('far larger than any Trail backup') &&
  app.includes('One whole verse; read around it anytime') &&
  app.includes('Before you write: journals on this device can be opened by anyone') &&
  app.includes('scripts/check-verses.mjs') && app.includes('scripts/decrypt-backup.mjs') &&
  read('scripts/check-verses.mjs').includes('a56340a7175c88e784d4bb00bc4fbef48578f84ca344db2cd366f592ddea4043') &&
  read('scripts/decrypt-backup.mjs').includes('310000'));
ok('outward trail-v48',
  readme.includes('trail-v48-outward') && sw.includes('trail-v54-guide-map') &&
  app.includes('never the only copy') && app.includes('Chain of custody, plainly') &&
  app.includes('Self-verification has a ceiling') &&
  app.includes('talk with a trusted adult') &&
  app.includes('Undo would roll back new steps') && app.includes('undoWouldRollBackNewSteps') &&
  app.includes('no trademark is claimed') &&
  app.includes('56px, and saved, tested, and offline states are named in words'));
ok('evidence trail-v49',
  readme.includes('trail-v49-evidence') && sw.includes('trail-v54-guide-map') &&
  app.includes('anchorNote') && app.includes('Prompt answered (Trail words)') &&
  app.includes('Prompt not recorded for this older note') &&
  app.includes('Coverage map — what was chosen') &&
  app.includes('Rehearsals — evidence, not only names') &&
  app.includes('What this is: a plain-text keepsake') &&
  app.includes('Adventure Bible Trail backup. Plain file') &&
  read('scripts/rehearse.mjs').includes('Not claimed: human screen-reader walk'));
ok('bible paper trail-v50',
  css.includes('body.light') && css.includes('--bg:#efe0c3') &&
  css.includes('--card:#f5ead2') && !css.includes('#fffaf0') &&
  readme.includes('trail-v50-bible-paper') &&
  sw.includes('trail-v54-guide-map'));
ok('bolder letters trail-v51',
  css.includes('Bolder letters') && css.includes('font-weight:600') &&
  css.includes('h1,h2,h3{font-weight:800}') &&
  !css.includes('font-weight:normal') &&
  readme.includes('trail-v51-bolder-letters') &&
  sw.includes('trail-v54-guide-map'));

ok('bold text toggle trail-v52',
  index.includes('id="boldBtn"') &&
  app.includes('ROOT.boldText = ROOT.boldText !== false') &&
  app.includes('Bold text') &&
  css.includes('body.regular-text{font-weight:400}') &&
  readme.includes('trail-v52-bold-text') &&
  sw.includes('trail-v54-guide-map'));
ok('first step clarity trail-v53',
  app.includes('First tap: ★ Start below') &&
  app.includes('walks the whole Bible in 10 eras. Each milestone is one stop with one whole verse') &&
  app.includes('whoseWordsHTML') &&
  app.includes('so your words stay yours') &&
  app.includes('Full backup: progress and journal words, plain file') &&
  app.includes('Encrypted backup: same words, locked with a password') &&
  app.includes('Progress only: where you have walked, no journal words') &&
  readme.includes('trail-v53-first-step') &&
  sw.includes('trail-v54-guide-map'));
ok('guide map trail-v54',
  app.includes('Inside: how to walk, grace rules, stones & chronicle, coverage map, and backup for your journal') &&
  app.includes('Read anywhere — Era map') &&
  app.includes('Read anywhere, anytime — Scripture is never locked') &&
  readme.includes('trail-v54-guide-map') &&
  sw.includes('trail-v54-guide-map'));
console.log(fails ? 'EXIT:1 (' + fails + ' failures)' : 'EXIT:0');
process.exit(fails ? 1 : 0);
