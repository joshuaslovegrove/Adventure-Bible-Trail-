#!/usr/bin/env node
/* Build books.js (Exodus–Revelation, 468 milestones) from curated
   specs/*.json + exact BSB verses pulled programmatically from the
   Radar bundle. Verses are never retyped. Choices/journal/talk are
   Trail words generated from each stop's title/keywords with rotating
   templates — none wrong, none punished, each choice +1 supply. */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const radarBooks = join(here, '..', 'radar-for-truth-standalone', 'data', 'books');
const slug = b => b === 'Psalms' ? 'psalm' : b.toLowerCase().replace(/\s+/g, '-');
globalThis.window = {};
eval(readFileSync(join(here, 'map.js'), 'utf8'));
const eras = globalThis.window.TRAIL_MAP.eras;
const eraOf = {}, countOf = {};
for (const e of eras) for (const b of e.books) { eraOf[b.name] = e.name; countOf[b.name] = b.count; }

let specs = [];
for (const f of readdirSync(join(here, 'specs')).filter(f => f.endsWith('.json')).sort())
  specs = specs.concat(JSON.parse(readFileSync(join(here, 'specs', f), 'utf8')));
/* Canonical order by map book order, then chapter:verse */
const bookOrder = eras.flatMap(e => e.books.map(b => b.name));
const cv = r => { const m = r.match(/(\d+):(\d+)$/); return +m[1] * 1000 + +m[2]; };
specs.sort((a, b) => bookOrder.indexOf(a.book) - bookOrder.indexOf(b.book) || cv(a.ref) - cv(b.ref));

/* Audit Dec 25, 2026: templates expanded to 16 per kind and
   offset per category below, so choice/journal/talk combos no
   longer repeat in lockstep every 8 stops. Keyword/title slots
   are quoted — keywords are phrases ("God sees"), not nouns,
   and unquoted slots produced broken grammar. */
const FOOD = [
  ['Share a meal and remember “{kw}”', 'Provision is a gift to share, not a prize to guard.'],
  ['Gather food for the road', 'God feeds travelers one stop at a time.'],
  ['Set a place for someone else', 'A shared table is its own kind of strength.'],
  ['Thank God before eating', 'Gratitude turns food into a reminder of the Giver.'],
  ['Carry extra for a hungry neighbor', 'What we carry can bless the next traveler.'],
  ['Eat slowly and rest', 'Rest is part of the journey, not a detour from it.'],
  ['Remember “{kw}” over bread', 'Meals are good places to remember what God has done.'],
  ['Pack food with hope', 'Preparing is a quiet way of trusting God for tomorrow.'],
  ['Break bread with a friend', 'Food tastes better shared, and so does faith.'],
  ['Save a portion for later', 'Saving a little today is trust for tomorrow.'],
  ['Feed someone who is tired', 'A meal can be mercy with hands.'],
  ['Eat and tell the story', 'Tables are where families pass the story down.'],
  ['Gather only what you need', 'Enough is a gift; grasping is a heavy pack.'],
  ['Thank the hands that cooked', 'Gratitude names the people God used.'],
  ['Share your best bite', 'Generosity starts with what we would rather keep.'],
  ['Sit down together and eat', 'Slowing down together is part of the road.']];
const WATER = [
  ['Drink deep and keep walking', 'Refreshment is given so the journey can continue.'],
  ['Find water and wash', 'Washing is a picture of starting clean again.'],
  ['Share your water skin', 'A shared drink can carry two travelers farther.'],
  ['Rest by the stream', 'Still water and a quiet heart go together.'],
  ['Remember “{kw}” at the well', 'Wells in Scripture are meeting places with God.'],
  ['Fill every jar you carry', 'Carrying grace with you helps on dry stretches.'],
  ['Splash and laugh a little', 'Joy on the road is a gift, not a distraction.'],
  ['Thank God for rain', 'Water from heaven reminds us who sends every good gift.'],
  ['Cup your hands and drink', 'Receiving is the first move of faith.'],
  ['Pour water for someone else', 'Serving refreshment refreshes the server too.'],
  ['Wash the dust off your feet', 'Clean feet, lighter heart, next stretch.'],
  ['Listen to the stream', 'Quiet water teaches a hurried heart to slow.'],
  ['Carry water for the camp', 'What you carry for others counts double.'],
  ['Drink and breathe slowly', 'Breath and water — God gives both freely.'],
  ['Find shade near the water', 'Rest in the shade is not quitting.'],
  ['Thank God for every sip', 'Small gifts named become big gratitude.']];
const WONDER = [
  ['Stop and wonder at “{kw}”', 'Wonder keeps travelers humble and awake.'],
  ['Look up and listen', 'Listening is how travelers learn the road.'],
  ['Tell someone what you noticed', 'Telling the story helps the whole camp remember.'],
  ['Hold this verse in your heart', 'A carried verse is light for the next stretch.'],
  ['Ask a good question', 'Honest questions are welcome on this trail.'],
  ['Pray about “{kw}”', 'Prayer turns noticing into trusting.'],
  ['Mark this stop in memory', 'Remembering is how faith grows roots.'],
  ['Wonder who God is here', 'Every stop shows another side of the same faithful God.'],
  ['Say the verse out loud', 'Hearing it in your own voice plants it deeper.'],
  ['Look for God’s hand here', 'Noticing is the beginning of thanking.'],
  ['Sit quiet for one minute', 'Silence can be a supply too.'],
  ['Draw what you see in your mind', 'Pictures in the mind help verses stay.'],
  ['Thank God for this stop', 'Thanking turns a stop into a landmark.'],
  ['Wonder what comes next', 'Curiosity pulls travelers forward gently.'],
  ['Name one thing you learned', 'Naming it makes it yours to carry.'],
  ['Look back at the road so far', 'Looking back shows how far grace carried you.']];
const JOURNAL = [
  'What did you notice in this verse about “{kw}”?',
  'Where do you need God’s help, like the people at this stop?',
  'What is one line from this verse you want to carry?',
  'Who could you encourage with what you learned here?',
  'What are you thankful for on this stretch of road?',
  'What question would you ask God about “{title}”?',
  'Where have you seen God keep a promise like this?',
  'What small step of trust can you take this week?',
  'What word in this verse stayed with you, and why?',
  'When have you felt like the people in this story?',
  'What can you thank God for after this stop?',
  'Who can you pray for because of this verse?',
  'What did this stop teach you about who God is?',
  'What hard thing can you hand to God today?',
  'What would you tell a friend about this stop?',
  'Where do you need courage or patience this week?'];
const TALK_KID = [
  'What part of “{title}” would you tell a friend first?',
  'If you were standing at this stop, what would you see and hear?',
  'What does “{kw}” teach us about God?',
  'When do you feel like the people in this story?',
  'What is the bravest or kindest thing in this stop?',
  'What would you pray about after hearing this verse?',
  'What surprised you most at this stop?',
  'How can our family remember “{kw}” this week?',
  'Which person in this stop would you like to meet?',
  'What sound or picture from this stop sticks in your mind?',
  'When is it hard to trust God like this?',
  'What good gift from God do you see here?',
  'How could we be kind like this at home?',
  'What question would you ask someone in this story?',
  'What part of this verse could we say together?',
  'Where do you need God’s help this week?'];
const TALK_GROWN = [
  'Where does “{title}” meet our family’s road right now?',
  'What promise or warning here do we need to carry together?',
  'How does this stop point us to God’s faithfulness over time?',
  'What would trusting God look like here, in our actual week?',
  'Where do we need grace, patience, or courage like this?',
  'What might God be teaching our family through “{kw}”?',
  'How does this verse shape how we treat each other at home?',
  'What should we remember from this stop when the road gets hard?',
  'Where have we seen this same pattern in our own story?',
  'What needs to change in our week because of this verse?',
  'How do we explain this stop to our kids in plain words?',
  'Where are we waiting on God like the people here?',
  'What gratitude does this stop stir up in us?',
  'Who outside our family needs what this verse offers?',
  'What fear does this verse answer for us?',
  'How will we remember this stop a month from now?'];
const fill = (s, m) => s.replaceAll('{kw}', m.keywords[0]).replaceAll('{title}', m.title);

const cache = {};
function verseOf(ref) {
  const m = ref.match(/^(.+?)\s+(\d+):(\d+)$/);
  if (!m) throw new Error('bad ref ' + ref);
  const book = m[1];
  if (!cache[book]) {
    globalThis.window.RADAR_BOOKS = {};
    eval(readFileSync(join(radarBooks, slug(book) + '.js'), 'utf8'));
    cache[book] = globalThis.window.RADAR_BOOKS[book] || globalThis.window.RADAR_BOOKS.Psalm;
    if (!cache[book]) throw new Error('no bundle book ' + book);
  }
  const v = cache[book].chapters[+m[2] - 1]?.[+m[3] - 1];
  if (typeof v !== 'string' || !v) throw new Error('no verse ' + ref);
  return v;
}

const counts = {};
const out = specs.map((s, i) => {
  counts[s.book] = (counts[s.book] || 0) + 1;
  const pick = (arr, off) => arr[(i + (off || 0)) % arr.length];
  return {
    book: s.book, era: eraOf[s.book], title: s.title, ref: s.ref,
    verse: verseOf(s.ref), context: s.context, keywords: s.keywords,
    choices: [
      {label: fill(pick(FOOD, 0)[0], s), supply: 'food', teach: pick(FOOD, 0)[1]},
      {label: fill(pick(WATER, 5)[0], s), supply: 'water', teach: pick(WATER, 5)[1]},
      {label: fill(pick(WONDER, 11)[0], s), supply: 'wonder', teach: pick(WONDER, 11)[1]}],
    journal: fill(pick(JOURNAL, 3), s),
    talk: {kid: fill(pick(TALK_KID, 7), s), grown: fill(pick(TALK_GROWN, 13), s)}
  };
});
let bad = 0;
for (const b of bookOrder.slice(1))
  if (counts[b] !== countOf[b]) { console.log('COUNT', b, counts[b], 'want', countOf[b]); bad++; }
const refs = out.map(m => m.ref);
if (new Set(refs).size !== refs.length) { console.log('DUP REFS'); bad++; }
console.log('specs', specs.length, 'books', Object.keys(counts).length, 'bad', bad);
if (bad || specs.length !== 468) process.exit(1);
writeFileSync(join(here, 'books.js'),
  '/* Adventure Bible Trail — Exodus through Revelation (468 milestones).\n' +
  '   Generated by build-books.mjs from specs/*.json; every verse pulled\n' +
  '   programmatically from the Radar BSB bundle, never retyped. Story,\n' +
  '   choices, journal, and talk prompts are Trail words, not Scripture. */\n' +
  'window.TRAIL_BOOKS=' + JSON.stringify(out, null, 1) + ';\n');
console.log('books.js written', out.length);
