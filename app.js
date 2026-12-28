'use strict';
/* Adventure Bible Trail — Radar pill system.
   Centered seed pills break open into centered popups; choices
   inside are pilled with at most one nested popup level. Popups
   exist only to remove scrolling. Guide docks on an opaque band,
   Top docks in flow — nothing floats over text. */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* Pills and Points (Joshua, Dec 26, 2026 ~1:43 AM — same law as
   Radar v302; the Trail gave the idea): pills are one choice at
   a time, and closing one returns you to the exact place you
   left. Points are bullets — one idea per bullet, best first —
   so no point stays buried in a paragraph wall. Editorial copy
   only: verse text and Trail story/teaching/prompt words are
   never reshaped, only the notes around them. Items arrive
   already escaped where they carry traveler words. */
function pointsHTML(items, cls) {
  return '<ul class="points' + (cls ? ' ' + cls : '') + '">' +
    items.filter(Boolean).map(x => '<li>' + x + '</li>').join('') + '</ul>';
}
/* Whole Bible loaded (Joshua, Dec 25, 2026 ~5:54 PM: "go ahead
   and load all books"): one continuous trail, 66 books, 484
   milestones. Genesis in data.js; Exodus–Revelation in books.js,
   verses pulled programmatically from the Radar BSB bundle. */
const TRAIL = (window.TRAIL_GENESIS || []).map(m =>
  Object.assign({book: 'Genesis', era: 'Genesis — Beginnings'}, m))
  .concat(window.TRAIL_BOOKS || []);
const BOOK_START = {};
TRAIL.forEach((m, j) => { if (!(m.book in BOOK_START)) BOOK_START[m.book] = j; });
function bookRange(book) {
  const start = BOOK_START[book];
  let end = start;
  while (end + 1 < TRAIL.length && TRAIL[end + 1].book === book) end++;
  return [start, end];
}

/* ---------- Speak & Listen (Joshua, Dec 25, 2026 ~5:46 PM) ----------
   Listen pills read story, verse, questions, and reflection
   prompts aloud with the browser/device voice. Speak pills
   dictate into journal, reflection, and together-why notes
   where the browser supports speech recognition.
   Privacy, plainly: the Trail itself records and stores no
   audio — only the words a traveler saves on this device.
   But dictation is the browser's speech service, and it may
   send your voice to the browser maker to turn it into text;
   the browser may also ask for microphone permission. The
   Trail PWA adds no permission of its own beyond the browser.
   Typing always works, supported or not. */
const LISTEN_OK = typeof window !== 'undefined' &&
  'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const RecognitionCtor = typeof window !== 'undefined'
  ? (window.SpeechRecognition || window.webkitSpeechRecognition || null) : null;
const SPEAK_OK = !!RecognitionCtor;
const SPEAK_PRIVACY_POINTS = [
  '🎙 Speak may send your voice to the browser maker — you can type instead.',
  'The Trail records no audio; only saved words stay on this device.'
];
const SPEAK_PRIVACY = SPEAK_PRIVACY_POINTS.join(' ');
/* trail-v42: hard biblical names get a spoken respelling for
   Listen only — the printed BSB words never change. Screen
   readers and young readers hear the name said plainly. */
const TRAIL_PRONOUNCE = {
  Methuselah:'muh-THOO-zuh-luh', Melchizedek:'mel-KIZ-uh-dek',
  Nebuchadnezzar:'neb-yuh-kud-NEZ-er', Beersheba:'beer-SHEE-buh',
  Shechem:'SHEK-em', Bethel:'BETH-el', Hebron:'HEE-bron',
  Gilgal:'GIL-gal', Jericho:'JAIR-uh-koh', Capernaum:'kuh-PER-nay-um',
  Bethlehem:'BETH-leh-hem', Nazareth:'NAZ-uh-reth',
  Gethsemane:'geth-SEM-uh-nee', Golgotha:'GOL-guh-thuh',
  Arimathea:'air-uh-muh-THEE-uh', Nicodemus:'nik-uh-DEE-mus',
  Zacchaeus:'zak-KEE-us', Bartimaeus:'bar-tuh-MAY-us',
  Onesimus:'oh-NES-uh-mus', Philemon:'fy-LEE-mun',
  Thessalonica:'thes-uh-luh-NY-kuh', Corinth:'KOR-inth',
  Ephesus:'EF-uh-sus', Philippi:'FIL-uh-py', Colossae:'kuh-LOS-ee',
  Laodicea:'lay-od-uh-SEE-uh', Sardis:'SAR-dis',
  Philadelphia:'fil-uh-DEL-fee-uh', Smyrna:'SMER-nuh',
  Pergamum:'PER-guh-mum', Thyatira:'thy-uh-TY-ruh',
  Zerubbabel:'zuh-RUB-uh-bel', Nehemiah:'nee-uh-MY-uh',
  Ezra:'EZ-ruh', Haggai:'HAG-ee-eye', Zechariah:'zek-uh-RY-uh',
  Malachi:'MAL-uh-ky', Habakkuk:'huh-BAK-uk',
  Zephaniah:'zef-uh-NY-uh', Obadiah:'oh-buh-DY-uh',
  Jonah:'JOH-nuh', Micah:'MY-kuh', Nahum:'NAY-hum',
  Jehoshaphat:'juh-HOSH-uh-fat', Hezekiah:'hez-uh-KY-uh',
  Josiah:'joh-SY-uh', Manasseh:'muh-NAS-uh',
  Jehoiakim:'juh-HOY-uh-kim', Zedekiah:'zed-uh-KY-uh',
  Belshazzar:'bel-SHAZ-er', Cyrus:'SY-rus', Darius:'duh-RY-us',
  Artaxerxes:'ar-tuh-ZERK-seez', Ahasuerus:'uh-haz-yoo-EER-us',
  Mordecai:'MOR-duh-ky', Vashti:'VASH-ty',
  Shadrach:'SHAD-rak', Meshach:'MEE-shak', Abednego:'uh-BED-nuh-goh',
  Sennacherib:'suh-NAK-uh-rib', Tiglath:'TIG-lath',
  Pileser:'py-LEE-zer', Shalmaneser:'shal-muh-NEE-zer',
  Samaria:'suh-MAIR-ee-uh', Galilee:'GAL-uh-lee',
  Judea:'joo-DEE-uh', Perea:'puh-REE-uh', Decapolis:'duh-KAP-uh-lis',
  Caesarea:'ses-uh-REE-uh', Antioch:'AN-tee-ok',
  Damascus:'duh-MAS-kus', Tyre:'TY-er', Sidon:'SY-dun',
  Ashkelon:'ASH-kuh-lon', Ashdod:'ASH-dod', Gath:'GATH',
  Ekron:'EK-ron', Moab:'MOH-ab', Ammon:'AM-un', Edom:'EE-dum',
  Midian:'MID-ee-un', Amalek:'AM-uh-lek', Philistines:'FIL-uh-steenz',
  Canaan:'KAY-nun', Hittites:'HIT-eyets', Amorites:'AM-uh-rytes',
  Jebusites:'JEB-yuh-sytes', Perizzites:'PAIR-uh-zytes',
  Hivites:'HY-vytes', Girgashites:'GER-guh-sytes',
  Issachar:'IS-uh-kar', Zebulun:'ZEB-yuh-lun', Naphtali:'NAF-tuh-ly',
  Asher:'ASH-er', Gad:'GAD', Reuben:'ROO-ben', Simeon:'SIM-ee-un',
  Levi:'LEE-vy', Judah:'JOO-duh', Benjamin:'BEN-juh-min',
  Ephraim:'EE-fray-im', Manasseh:'muh-NAS-uh',
  Jairus:'JY-rus', Jair:'JY-er', Jephthah:'JEF-thuh',
  Samson:'SAM-sun', Delilah:'duh-LY-luh', Gideon:'GID-ee-un',
  Abimelech:'uh-BIM-uh-lek', Eli:'EE-ly', Samuel:'SAM-yoo-el',
  Saul:'SAWL', Absalom:'AB-suh-lum', Joab:'JOH-ab',
  Bathsheba:'bath-SHEE-buh', Solomon:'SOL-uh-mun',
  Rehoboam:'ree-uh-BOH-um', Jeroboam:'jair-uh-BOH-um',
  Ahab:'AY-hab', Jezebel:'JEZ-uh-bel', Elijah:'uh-LY-juh',
  Elisha:'uh-LY-shuh', Naaman:'NAY-uh-mun', Gehazi:'guh-HAY-zy',
  Uzziah:'uh-ZY-uh', Jotham:'JOH-thum', Ahaz:'AY-haz',
  Isaiah:'eye-ZAY-uh', Jeremiah:'jair-uh-MY-uh',
  Ezekiel:'uh-ZEE-kee-el', Daniel:'DAN-yul', Hosea:'hoh-ZAY-uh',
  Joel:'JOH-el', Amos:'AY-mus', Ruth:'ROOTH', Naomi:'nay-OH-mee',
  Boaz:'BOH-az', Esther:'ES-ter', Job:'JOHB',
  Zacharias:'zak-uh-RY-us', Elizabeth:'uh-LIZ-uh-beth',
  Gabriel:'GAY-bree-el', Michael:'MY-kul',
  Barnabas:'BAR-nuh-bus', Silas:'SY-lus', Timothy:'TIM-uh-thee',
  Titus:'TY-tus', Apollos:'uh-POL-us', Priscilla:'pris-IL-uh',
  Aquila:'AK-wuh-luh', Lydia:'LID-ee-uh', Cornelius:'kor-NEE-lee-us',
  Festus:'FES-tus', Felix:'FEE-liks', Agrippa:'uh-GRIP-uh',
  Ephraim:'EE-fray-im', Bethsaida:'beth-SAY-uh-duh',
  Chorazin:'kor-AY-zin', Magdala:'MAG-duh-luh',
  Bethany:'BETH-uh-nee', Emmaus:'uh-MAY-us',
  Patmos:'PAT-mos', Crete:'KREET', Malta:'MAWL-tuh',
  Cyprus:'SY-prus', Pamphylia:'pam-FIL-ee-uh',
  Pisidia:'pih-SID-ee-uh', Lycaonia:'lik-ay-OH-nee-uh',
  Galatia:'guh-LAY-shuh', Bithynia:'bih-THIN-ee-uh',
  Cappadocia:'kap-uh-DOH-shuh', Pontus:'PON-tus',
  Phrygia:'FRIJ-ee-uh', Mysia:'MISH-ee-uh', Troas:'TROH-as',
  Neapolis:'nee-AP-uh-lis', Berea:'buh-REE-uh',
  Athens:'ATH-enz', Rome:'ROHM', Babylon:'BAB-uh-lun',
  Nineveh:'NIN-uh-vuh', Tarshish:'TAR-shish',
  Joppa:'JOP-uh', Carmel:'KAR-mel', Lebanon:'LEB-uh-nun',
  Jordan:'JOR-dun', Euphrates:'yoo-FRAY-teez',
  Tigris:'TY-gris', Nile:'NYLE', Sinai:'SY-ny',
  Horeb:'HOR-eb', Pisgah:'PIZ-guh', Nebo:'NEE-boh',
  Aijalon:'AY-juh-lon', Mizpah:'MIZ-puh', Ramah:'RAY-muh',
  Shiloh:'SHY-loh', Nob:'NOB', Keilah:'kee-EYE-luh',
  Ziklag:'ZIK-lag', En:'EN', Gedi:'GED-ee',
  Rehoboth:'ruh-HOH-buth', Gerar:'GEE-rar', Moriah:'muh-RY-uh',
  Paddan:'PAD-un', Aram:'AIR-um', Haran:'HAIR-un',
  Ur:'ER', Chaldeans:'kal-DEE-unz', Sumer:'SOO-mer'
};
function spokenText(text){
  return String(text).replace(/[A-Za-z]+/g, w =>
    TRAIL_PRONOUNCE[w] || TRAIL_PRONOUNCE[w[0].toUpperCase()+w.slice(1)] || w);
}
/* trail-v43: Listen pace is the family's choice, remembered on
   this device — browser voices vary from rapid to robotic, so
   Gentle / Steady / Brisk stands beside every Listen pill. */
const LISTEN_PACES = [
  {id:'gentle', label:'Gentle', rate:0.82},
  {id:'steady', label:'Steady', rate:0.95},
  {id:'brisk', label:'Brisk', rate:1.08}
];
function listenPace() {
  let id = 'steady';
  try { id = localStorage.getItem('trailListenPace') || 'steady'; } catch (e) {}
  return LISTEN_PACES.find(p => p.id === id) || LISTEN_PACES[1];
}
function pickListenVoice() {
  /* Prefer a voice that lives on the device, so Listen still
     can read offline at camp; a network voice is second choice. */
  try {
    const voices = window.speechSynthesis.getVoices() || [];
    const en = voices.filter(v => /^en/i.test(v.lang || ''));
    return en.find(v => v.localService) || en.find(v => v.default) ||
      en[0] || voices.find(v => v.localService) || null;
  } catch (e) { return null; }
}
let activeListenBtn = null;
let activeListenToken = 0;
let activeListenPaused = false;
let activeListenStatus = null;
let listenWatchdog = null;
let activeRecognition = null;
let activeSpeakBtn = null;
/* Natural-process order (Dec 26, 2026): Listen first, then
   the Speak privacy points — read before the tap — then
   Speak, then its status line. Voice rows never stick. */
function voiceRowHTML(listenLabel, withSpeak) {
  return (listenLabel
      ? '<div class="pill-row voice-row">' +
        '<button class="pill" data-listen' + (LISTEN_OK ? '' : ' disabled') + '>▶ Listen' +
        (listenLabel === true ? '' : ' · ' + esc(listenLabel)) +
        (LISTEN_OK ? '' : '<small>not available in this browser — reading works here</small>') +
        '</button>' +
        (LISTEN_OK
          ? '<button class="pill" data-listen-pace aria-label="Listen pace — tap to change">' +
            'Pace · ' + listenPace().label + '</button>'
          : '') +
        '</div>'
      : '') +
    (withSpeak && SPEAK_OK ? pointsHTML(SPEAK_PRIVACY_POINTS.map(esc), 'hint') : '') +
    (withSpeak
      ? '<div class="pill-row voice-row">' +
        '<button class="pill" data-speak' + (SPEAK_OK ? '' : ' disabled') + '>🎙 Speak' +
        (SPEAK_OK ? '<small>dictate your note</small>'
          : '<small>not available in this browser — typing works here</small>') +
        '</button></div>'
      : '') +
    '<p class="hint voice-status" data-voice-status aria-live="polite"></p>';
}
function stopListening() {
  activeListenToken++;
  activeListenPaused = false;
  if (listenWatchdog) { clearInterval(listenWatchdog); listenWatchdog = null; }
  if (LISTEN_OK) { try { window.speechSynthesis.cancel(); } catch (e) {} }
  if (activeListenBtn) {
    activeListenBtn.innerHTML = activeListenBtn.dataset.listenLabel || '▶ Listen';
    activeListenBtn = null;
  }
  activeListenStatus = null;
}
/* trail-v44: a call, alarm, or another audio app can take the
   sound mid-reading and leave the pill saying Stop over silence.
   Leaving the tab stops Listen cleanly; coming back, and a slow
   watchdog while reading, reconcile the pill with what the
   browser voice is actually doing — never stuck playing. */
function reconcileListenUI() {
  if (!activeListenBtn || !LISTEN_OK) return;
  const synth = window.speechSynthesis;
  if (synth.speaking || synth.pending) return;
  if (synth.paused) {
    activeListenPaused = true;
    activeListenBtn.textContent = '▶ Resume';
    return;
  }
  const status = activeListenStatus;
  stopListening();
  if (status) status.textContent =
    'Listen was interrupted — a call or another app may have taken the sound. Tap Listen to hear it again.';
}
document.addEventListener('visibilitychange', () => {
  if (!activeListenBtn) return;
  if (document.visibilityState === 'hidden') {
    const status = activeListenStatus;
    stopListening();
    if (status) status.textContent =
      'Listen stopped when you left this tab — tap Listen to hear it again.';
  } else reconcileListenUI();
});
addEventListener('pagehide', () => { if (activeListenBtn) stopListening(); });
addEventListener('pageshow', reconcileListenUI);
addEventListener('focus', reconcileListenUI);
function wireListen(backdrop, text) {
  const btn = backdrop.querySelector('[data-listen]');
  if (!btn || !LISTEN_OK) return;
  btn.dataset.listenLabel = btn.innerHTML;
  const status = backdrop.querySelector('[data-voice-status]');
  const setStatus = msg => { if (status) status.textContent = msg; };
  const start = () => {
    stopListening();
    stopDictation();
    const token = ++activeListenToken;
    const spoken = typeof text === 'function' ? text() : text;
    if (!spoken) return;
    const utter = new window.SpeechSynthesisUtterance(spokenText(spoken)); /* spoken respelling only; printed BSB unchanged */
    utter.lang = 'en-US';
    utter.rate = listenPace().rate;
    const voice = pickListenVoice();
    if (voice) utter.voice = voice;
    else if (!navigator.onLine) {
      setStatus('No offline voice is ready in this browser — reading works here, and Listen may work once you are back online or a device voice is installed.');
    }
    const done = () => {
      if (token !== activeListenToken) return;
      if (listenWatchdog) { clearInterval(listenWatchdog); listenWatchdog = null; }
      activeListenPaused = false;
      activeListenBtn = null;
      activeListenStatus = null;
      btn.innerHTML = btn.dataset.listenLabel;
    };
    utter.onend = done;
    utter.onpause = () => {
      if (token !== activeListenToken) return;
      activeListenPaused = true;
      btn.textContent = '▶ Resume';
      setStatus('Listen paused — a call or another app may have taken the sound. Tap Resume, or Stop and read here.');
    };
    utter.onresume = () => {
      if (token !== activeListenToken) return;
      activeListenPaused = false;
      btn.textContent = '■ Stop';
    };
    utter.onerror = e => {
      const code = e && e.error;
      if (token === activeListenToken && code === 'interrupted') {
        setStatus('Listen was interrupted — a call or another app may have taken the sound. Tap Listen to hear it again.');
      } else if (token === activeListenToken && code && code !== 'canceled') {
        setStatus('Listen could not speak here — the browser voice may be unavailable offline. Reading works here.');
      }
      done();
    };
    activeListenBtn = btn;
    activeListenStatus = status;
    activeListenPaused = false;
    btn.textContent = '■ Stop';
    if (listenWatchdog) clearInterval(listenWatchdog);
    listenWatchdog = setInterval(reconcileListenUI, 1000);
    try { window.speechSynthesis.speak(utter); }
    catch (e) { done(); }
  };
  btn.addEventListener('click', () => {
    if (activeListenBtn === btn && activeListenPaused) {
      try { window.speechSynthesis.resume(); } catch (e) {}
      activeListenPaused = false;
      btn.textContent = '■ Stop';
      setTimeout(reconcileListenUI, 400); /* resume that never speaks resets the pill */
      return;
    }
    if (activeListenBtn === btn) { stopListening(); return; }
    start();
  });
  const paceBtn = backdrop.querySelector('[data-listen-pace]');
  if (paceBtn) paceBtn.addEventListener('click', () => {
    const next = LISTEN_PACES[(LISTEN_PACES.indexOf(listenPace()) + 1) % LISTEN_PACES.length];
    try { localStorage.setItem('trailListenPace', next.id); } catch (e) {}
    paceBtn.textContent = 'Pace · ' + next.label;
    setStatus('Listen pace: ' + next.label + ' — remembered on this device.');
    if (activeListenBtn === btn) start(); /* hear the new pace at once */
  });
}
function stopDictation() {
  if (activeRecognition) {
    const rec = activeRecognition;
    activeRecognition = null;
    try { rec.stop(); } catch (e) {}
  }
  if (activeSpeakBtn) {
    activeSpeakBtn.innerHTML = activeSpeakBtn.dataset.speakLabel || '🎙 Speak';
    activeSpeakBtn = null;
  }
}
function wireDictation(backdrop, textarea) {
  const btn = backdrop.querySelector('[data-speak]');
  const status = backdrop.querySelector('[data-voice-status]');
  if (!btn || !textarea || !SPEAK_OK) return;
  btn.dataset.speakLabel = btn.innerHTML;
  const setStatus = msg => { if (status) status.textContent = msg; };
  btn.addEventListener('click', () => {
    if (activeSpeakBtn === btn) { stopDictation(); setStatus('Stopped. Your words so far are in the note.'); return; }
    /* trail-v43: Listen stops before Speak opens the mic, so the
       device never transcribes its own speaker into the journal. */
    const wasListening = !!activeListenBtn;
    stopListening();
    stopDictation();
    let rec;
    try { rec = new RecognitionCtor(); }
    catch (e) { setStatus('Speak could not start here — typing works.'); return; }
    rec.lang = 'en-US';
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    activeRecognition = rec;
    activeSpeakBtn = btn;
    btn.textContent = '■ Stop speaking';
    setStatus((wasListening ? 'Listen stopped, so Speak hears only you. ' : '') +
      'Listening… speak now. Tap Stop speaking when you are done. ' +
      'Your browser may ask for microphone permission.');
    rec.onresult = e => {
      let finalText = '';
      for (let j = e.resultIndex; j < e.results.length; j++) {
        if (e.results[j].isFinal) finalText += e.results[j][0].transcript;
      }
      finalText = finalText.trim();
      if (!finalText) return;
      /* Dictation punctuation (Gemini cons Dec 27, 2026):
         speech services often drop capitals and full stops,
         leaving a child's reflection one long wall. Add a
         capital and a closing full stop, and say so. */
      let punctuated = false;
      if (/^[a-z]/.test(finalText)) {
        finalText = finalText[0].toUpperCase() + finalText.slice(1);
        punctuated = true;
      }
      if (finalText.split(/\s+/).length > 2 && !/[.!?…]["'”’)]?$/.test(finalText)) {
        finalText += '.';
        punctuated = true;
      }
      const before = textarea.value;
      textarea.value = before + (before && !/\s$/.test(before) ? ' ' : '') + finalText;
      textarea.dispatchEvent(new Event('input', {bubbles: true}));
      setStatus(punctuated
        ? 'Heard you — words added, with a capital and full stop put in. Check them before saving.'
        : 'Heard you — words added to the note. Check them before saving.');
    };
    rec.onerror = e => {
      const code = e && e.error;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        try { sessionStorage.setItem('trailMicBlocked','1'); } catch(_){}
        btn.innerHTML = '🎙 Speak<small>mic blocked — typing ready</small>';
      }
      setStatus(code === 'not-allowed' || code === 'service-not-allowed'
        ? 'Microphone access is blocked in this browser — Speak cannot hear until you allow the mic in browser settings. Typing works here, and your words so far are kept.'
        : code === 'no-speech'
          ? 'No speech heard — try Speak again, or type instead.'
          : code === 'network'
            ? 'The browser speech service could not be reached — typing works here.'
            : code === 'aborted'
              ? 'Stopped. Typing works here too.'
              : 'Speak stopped — typing works here.');
    };
    rec.onend = () => {
      if (activeRecognition === rec) {
        activeRecognition = null;
        if (activeSpeakBtn === btn) {
          btn.innerHTML = btn.dataset.speakLabel;
          activeSpeakBtn = null;
        }
      }
    };
    /* A short breath after Listen stops lets the speaker tail
       die before the mic opens; tapping Stop in between wins. */
    const begin = () => {
      if (activeRecognition !== rec) return;
      try { rec.start(); }
      catch (e) {
        stopDictation();
        setStatus('Speak could not start here — typing works.');
      }
    };
    if (wasListening) setTimeout(begin, 250); else begin();
  });
}
function stopVoice() { stopListening(); stopDictation(); }

/* Solo name profiles: each kid gets separate progress, supplies,
   journal, and reflections on this device. Family mode is shared
   and needs no name; family names are optional and only assign
   roles and sign shared talk, reflection, and journal entries —
   never separate progress. Names never leave the device. */
function freshState() {
  return {i:0, food:3, water:3, wonder:3, faith:3, hope:3, love:3, journal:{}, done:[], reflections:{}, reflectionGrace:{}, familyJournal:[], togetherWhy:{}, familyRoleOffset:0, familyNames:[], talkWho:{}, reflectionWho:{}, journalWho:{}, newHeart:{}, newHeartWho:{}, gathered:{}, roadEncounters:{}, pendingRoadEncounter:null, pace:'steady', remember:{}, chronicle:[], exchanges:{}, gatheredGame:{}, guideLens:null, anchors:{}, returnFixRecovered:true};
}
function cleanState(raw) {
  const s = Object.assign(freshState(), (raw && typeof raw === 'object') ? raw : {});
  if (!s.journal || typeof s.journal !== 'object') s.journal = {};
  if (!Array.isArray(s.done)) s.done = [];
  if (!s.reflections || typeof s.reflections !== 'object') s.reflections = {};
  if (!s.reflectionGrace || typeof s.reflectionGrace !== 'object') s.reflectionGrace = {};
  if (!Array.isArray(s.familyJournal)) s.familyJournal = [];
  if (!s.togetherWhy || typeof s.togetherWhy !== 'object') s.togetherWhy = {};
  if (!Number.isInteger(s.familyRoleOffset)) s.familyRoleOffset = 0;
  /* Family names: one shared list on the shared family trail.
     Sanitized like solo names; duplicates (any case) fold to one. */
  if (!Array.isArray(s.familyNames)) s.familyNames = [];
  const seenNames = new Set();
  s.familyNames = s.familyNames
    .filter(n => typeof n === 'string' && n.trim())
    .map(n => n.trim().replace(/\s+/g, ' ').slice(0, 24))
    .filter(n => { const k = n.toLowerCase(); if (seenNames.has(k)) return false; seenNames.add(k); return true; });
  for (const key of ['food', 'water', 'wonder', 'faith', 'hope', 'love']) {
    if (!Number.isFinite(s[key])) s[key] = 3;
  }
  if (!s.newHeart || typeof s.newHeart !== 'object' || Array.isArray(s.newHeart)) s.newHeart = {};
  if (!s.gathered || typeof s.gathered !== 'object' || Array.isArray(s.gathered)) s.gathered = {};
  /* Evening Camp + road encounters (trail-v29): additive keys
     only, so every older save carries straight across. */
  if (!s.roadEncounters || typeof s.roadEncounters !== 'object' || Array.isArray(s.roadEncounters)) s.roadEncounters = {};
  if (!Number.isInteger(s.pendingRoadEncounter) || s.pendingRoadEncounter < 0) s.pendingRoadEncounter = null;
  if (!['linger', 'steady', 'press'].includes(s.pace)) s.pace = 'steady';
  /* Remaining enrichments (trail-v30): additive keys only, so
     every older save carries straight across. */
  if (!s.remember || typeof s.remember !== 'object' || Array.isArray(s.remember)) s.remember = {};
  if (!Array.isArray(s.chronicle)) s.chronicle = [];
  s.chronicle = s.chronicle
    .filter(e => e && typeof e === 'object' && typeof e.text === 'string' && e.text.trim())
    .map(e => ({date: typeof e.date === 'string' ? e.date.slice(0, 24) : '',
      kind: typeof e.kind === 'string' ? e.kind.slice(0, 24) : 'road',
      text: e.text.trim().slice(0, 160)}))
    .slice(-200);
  if (!s.exchanges || typeof s.exchanges !== 'object' || Array.isArray(s.exchanges)) s.exchanges = {};
  if (!s.gatheredGame || typeof s.gatheredGame !== 'object' || Array.isArray(s.gatheredGame)) s.gatheredGame = {};
  if (!['shepherd', 'scribe', 'steward'].includes(s.guideLens)) s.guideLens = null;
  for (const key of ['talkWho', 'reflectionWho', 'journalWho', 'newHeartWho']) {
    if (!s[key] || typeof s[key] !== 'object' || Array.isArray(s[key])) s[key] = {};
    for (const k of Object.keys(s[key])) {
      s[key][k] = Array.isArray(s[key][k])
        ? s[key][k].filter(n => typeof n === 'string' && n.trim()).map(n => n.trim().slice(0, 24))
        : [];
    }
  }
  s.familyJournal = s.familyJournal.map(e => (e && typeof e === 'object')
    ? Object.assign({}, e, {who: Array.isArray(e.who)
        ? e.who.filter(n => typeof n === 'string' && n.trim()).map(n => n.trim().slice(0, 24)) : []})
    : e);
  /* trail-v49 journal anchors: each saved note carries the
     prompt it answered, the date, and the Trail version, so a
     later prompt revision never rewrites what the words meant.
     Additive key only; older saves carry across, their notes
     simply have no anchor recorded. */
  if (!s.anchors || typeof s.anchors !== 'object' || Array.isArray(s.anchors)) s.anchors = {};
  for (const k of Object.keys(s.anchors)) {
    const a = s.anchors[k];
    if (!a || typeof a !== 'object') { delete s.anchors[k]; continue; }
    s.anchors[k] = {
      prompt: typeof a.prompt === 'string' ? a.prompt.slice(0, 400) : '',
      date: typeof a.date === 'string' ? a.date.slice(0, 24) : '',
      version: typeof a.version === 'string' ? a.version.slice(0, 24) : ''};
  }
  s.returnFixRecovered = !!(raw && raw.returnFixRecovered === true);
  return s;
}
/* trail-v49: anchor a note to its prompt at save time. */
const TRAIL_VERSION = 'trail-v49-evidence';
function anchorNote(kind, idx, prompt) {
  try {
    if (!S.anchors || typeof S.anchors !== 'object') S.anchors = {};
    S.anchors[kind + ':' + idx] = {prompt: String(prompt || '').slice(0, 400),
      date: new Date().toLocaleDateString(), version: TRAIL_VERSION};
  } catch (e) {}
}
let ROOT;
/* Corrupted-storage boot (Gemini cons Dec 27, 2026): a crash or
   dead battery mid-write can truncate the saved trail. Never
   silently reset: keep the raw fragments under their own key,
   walk a fresh trail, and offer Import / raw-copy roads. */
let trailCorruptRaw = null;
try {
  const rawTrail = localStorage.getItem('trail');
  ROOT = rawTrail ? JSON.parse(rawTrail) : null;
  if (rawTrail && (!ROOT || typeof ROOT !== 'object' || Array.isArray(ROOT))) {
    trailCorruptRaw = rawTrail; ROOT = null;
  }
} catch (e) {
  try { trailCorruptRaw = localStorage.getItem('trail'); } catch (_) {}
  ROOT = null;
}
if (trailCorruptRaw) {
  try {
    if (!localStorage.getItem('trailCorruptRaw'))
      localStorage.setItem('trailCorruptRaw', trailCorruptRaw);
  } catch (e) {}
}
if (!ROOT || typeof ROOT !== 'object') ROOT = {};
if (!ROOT.family && !Array.isArray(ROOT.profiles)) {
  /* Migrate the old single-save shape: its progress becomes the
     shared family trail; if it was a solo trail, it also becomes
     the first solo profile so nobody loses their place. */
  const legacy = cleanState(ROOT);
  ROOT = {mode: ROOT.mode === 'solo' ? 'solo' : 'family',
    theme: ROOT.theme === 'light' ? 'light' : 'dark',
    boldText: ROOT.boldText !== false,
    family: legacy, profiles: [], activeProfile: null};
  if (ROOT.mode === 'solo') {
    ROOT.profiles.push({id: 'p1', name: 'Traveler 1', state: cleanState(JSON.parse(JSON.stringify(legacy)))});
    ROOT.activeProfile = 'p1';
  }
}
ROOT.mode = ROOT.mode === 'solo' ? 'solo' : 'family';
ROOT.theme = ROOT.theme === 'light' ? 'light' : 'dark';
/* Bold text v52: default bold, keeping v51 letters. */
ROOT.boldText = ROOT.boldText !== false;
ROOT.family = cleanState(ROOT.family);
if (!Array.isArray(ROOT.profiles)) ROOT.profiles = [];
ROOT.profiles = ROOT.profiles
  .filter(p => p && typeof p.name === 'string' && p.name.trim())
  .map((p, j) => ({id: String(p.id || ('p' + (j + 1))), name: p.name.trim().slice(0, 24), state: cleanState(p.state)}));
if (!ROOT.profiles.some(p => p.id === ROOT.activeProfile)) {
  ROOT.activeProfile = ROOT.profiles.length ? ROOT.profiles[0].id : null;
}
if (ROOT.mode === 'solo' && !ROOT.profiles.length) ROOT.mode = 'family';
function activeProfile() { return ROOT.profiles.find(p => p.id === ROOT.activeProfile) || null; }
let S;
function bindState() {
  S = ROOT.mode === 'solo' && activeProfile() ? activeProfile().state : ROOT.family;
  S.mode = ROOT.mode;
  S.theme = ROOT.theme;
  S.boldText = ROOT.boldText;
}
/* Progress recovery (Joshua, Dec 25, 2026 ~5:21 PM: return
   reset him to milestone 1). The return parameter and the
   Back button used to write straight into S.i, overwriting
   saved progress. Completed dots survive that reset, so on
   first load after this fix, progress is recovered from the
   furthest completed milestone — once, per profile/family.
   From here on S.i is progress only; viewI is what is on
   screen, and viewing/returning never overwrites S.i. */
let viewI = 0;
function recoverProgress(st) {
  if (st.returnFixRecovered) return false;
  st.returnFixRecovered = true;
  const done = (st.done || []).filter(Number.isInteger);
  if (done.length) {
    const furthest = Math.max.apply(null, done);
    if (furthest >= st.i) {
      st.i = Math.min(furthest + 1, TRAIL.length);
      return true;
    }
  }
  return false;
}
function mergeObj(cur, inc) {
  const out = Object.assign({}, inc, cur);
  /* Round-trip dedupe (Gemini cons Dec 27, 2026): split each
     side into its written segments and keep every distinct
     segment once, so merging back and forth never multiplies
     an "also written" block. */
  const segments = t => String(t || '')
    .split(/\n\n— also written on the other device:\n/)
    .map(x => x.trim()).filter(Boolean);
  for (const k of Object.keys(inc || {})) {
    if (typeof cur[k] === 'string' && typeof inc[k] === 'string' &&
        cur[k].trim() && inc[k].trim() && cur[k] !== inc[k]) {
      const mine = segments(cur[k]);
      const extra = segments(inc[k]).filter(x => !mine.includes(x));
      if (extra.length) {
        out[k] = mine[0] + mine.slice(1).concat(extra)
          .map(x => '\n\n— also written on the other device:\n' + x).join('');
      }
    }
  }
  return out;
}
function mergeState(curRaw, incRaw) {
  const cur = cleanState(curRaw), inc = cleanState(incRaw);
  const out = cleanState(cur);
  out.i = Math.max(cur.i || 0, inc.i || 0);
  out.done = [...new Set([...(cur.done || []), ...(inc.done || [])])].sort((a, b) => a - b);
  const further = (inc.i || 0) > (cur.i || 0) ? inc : cur;
  for (const k of ['food', 'water', 'wonder', 'faith', 'hope', 'love', 'pace', 'guideLens']) out[k] = further[k];
  for (const k of ['journal', 'reflections', 'togetherWhy', 'newHeart', 'gathered',
                   'roadEncounters', 'remember', 'exchanges', 'gatheredGame', 'reflectionGrace']) {
    out[k] = mergeObj(cur[k] || {}, inc[k] || {});
  }
  /* Clock-skew guard: order follows the road (milestone),
     never the device clock — dates stay as written, so a
     wrong clock cannot scramble the journal. Dedupe ignores
     date, so round-trip merges never multiply entries. */
  const jKey = e => (e && e.milestone) + '|' + String((e && e.text) || '').trim();
  const seenJ = new Set(out.familyJournal.map(jKey));
  for (const e of inc.familyJournal) if (!seenJ.has(jKey(e))) { seenJ.add(jKey(e)); out.familyJournal.push(e); }
  out.familyJournal.sort((a, b) =>
    ((a && a.milestone) || 0) - ((b && b.milestone) || 0));
  const seenC = new Set(out.chronicle.map(e => e.kind + '|' + e.text));
  for (const e of inc.chronicle) {
    const k = e.kind + '|' + e.text;
    if (!seenC.has(k)) { seenC.add(k); out.chronicle.push(e); }
  }
  out.anchors = Object.assign({}, inc.anchors || {}, cur.anchors || {});
  out.familyNames = [...new Set([...cur.familyNames, ...inc.familyNames])];
  return cleanState(out);
}
/* Multi-tab guard (Gemini cons Dec 27, 2026): the same Trail
   open in two tabs must never silently overwrite. Before every
   save, if another tab wrote since this tab last saved, its
   words and progress merge in first — both sides kept. */
function mergeRootInto(other) {
  if (!other || typeof other !== 'object') return;
  ROOT.family = mergeState(ROOT.family, other.family || {});
  for (const inc of (Array.isArray(other.profiles) ? other.profiles : [])) {
    if (!inc || typeof inc.name !== 'string' || !inc.name.trim()) continue;
    const mine = ROOT.profiles.find(x => x.name.trim().toLowerCase().replace(/\s+/g, ' ') === inc.name.trim().toLowerCase().replace(/\s+/g, ' '));
    if (mine) mine.state = mergeState(mine.state, inc.state);
    else ROOT.profiles.push({id: String(inc.id || ('p' + Date.now())),
      name: inc.name.trim().slice(0, 24), state: cleanState(inc.state)});
  }
  bindState();
}
let lastSavedPayload = null;
let forceNextSave = false;
bindState();
let saveWarned = false;
let saveSizeWarned = false;
const save = () => {
  ROOT.mode = S.mode; ROOT.theme = S.theme; ROOT.boldText = S.boldText;
  if (!forceNextSave) {
    try {
      const stored = localStorage.getItem('trail');
      if (stored && stored !== lastSavedPayload &&
          stored !== JSON.stringify(ROOT)) {
        mergeRootInto(JSON.parse(stored));
        ROOT.mode = S.mode; ROOT.theme = S.theme; ROOT.boldText = S.boldText;
      }
    } catch (e) {}
  }
  forceNextSave = false;
  const payload = JSON.stringify(ROOT);
  try { localStorage.setItem('trail', payload); lastSavedPayload = payload; }
  catch (e) {
    /* Never lose a journal silently: if device storage is full
       or blocked, say so once, plainly (audit Dec 25, 2026). */
    if (!saveWarned) {
      saveWarned = true;
      setTimeout(() => openPopup('Saving hit a snag',
        pointsHTML([
          'This device would not save your trail just now — storage may be full or blocked.',
          'Your words on screen are not lost yet.',
          'They may not stay after closing.',
          'Recovery road: Export a backup now so your words live in a file outside this limit.',
          'Then free space or allow site storage, and write a line again — that should save.',
          'The Trail never deletes journal words on its own to make room.'
        ]) +
        '<div class="pill-row final-row"><button class="pill primary" data-save-export>Export backup now</button>' +
        '<button class="pill" data-close-save-warn>Keep walking</button></div>',
        {onOpen: (bd, close) => {
          bd.querySelector('[data-close-save-warn]').addEventListener('click', close);
          bd.querySelector('[data-save-export]').addEventListener('click', () => {
            close();
            const b = document.getElementById('backupExportBtn');
            if (b) b.click();
          });
        }}), 0);
    }
    return;
  }
  /* Near-full warning before a save can fail: browsers allow
     only a few MB here. Warn once, name the export road. */
  if (!saveSizeWarned && payload.length > 3500000) {
    saveSizeWarned = true;
    setTimeout(() => openPopup('Trail journal is getting large',
      pointsHTML([
        'Saved words here are past about 3.5 MB — browsers allow only a few MB on this device.',
        'Nothing is lost, and the Trail never deletes journal words on its own.',
        'Export a backup now so a full device cannot surprise you mid-reflection.'
      ]) +
      '<div class="pill-row final-row"><button class="pill primary" data-size-export>Export backup now</button>' +
      '<button class="pill" data-size-keep>Keep walking</button></div>',
      {onOpen: (bd, close) => {
        bd.querySelector('[data-size-keep]').addEventListener('click', close);
        bd.querySelector('[data-size-export]').addEventListener('click', () => {
          close();
          const b = document.getElementById('backupExportBtn');
          if (b) b.click();
        });
      }}), 0);
  }
};
let recoveredAny = recoverProgress(ROOT.family);
ROOT.profiles.forEach(prof => { if (recoverProgress(prof.state)) recoveredAny = true; });
viewI = S.i;
if (recoveredAny) save();

/* Whole-Bible map lives in map.js: 10 eras, 66 books, planned counts.
   All 66 books playable, 484 milestones. */
const ERAS = (window.TRAIL_MAP && window.TRAIL_MAP.eras) || [];
const SUPPLY = {food:'🍞 Food', water:'💧 Water', wonder:'✨ Wonder'};
/* New Heart mode (Joshua, Dec 25, 2026 ~5:59 PM): built in for
   the New Testament. From Matthew through Revelation the road
   turns inward — Jesus, Church & Letters, Revelation — with a
   New Heart seed at every stop and supplies shifting from
   Food/Water/Wonder to Faith/Hope/Love. The three deep-dive
   choices keep their saved food/water/wonder keys underneath,
   so old progress, journals, together-whys, profiles, and the
   family trail all carry straight across the boundary; the
   New Heart counters start at 3 for existing travelers and
   only move on New Testament stops. Jeremiah 31:33 and
   Ezekiel 36:26 stand as the Old Testament preview anchors —
   their exact BSB verses are pulled from the Trail's own
   milestones, never retyped. Every New Heart prompt is Trail
   words, not Scripture; Scripture stands only where labeled
   BSB and quoted whole — Verse seeds, the Evening Camp verse,
   and the two preview anchor verses. */
const NT_START = BOOK_START.Matthew;
const NEW_HEART_SUPPLY = {food:'faith', water:'hope', wonder:'love'};
const NEW_HEART_LABEL = {faith:'🕊 Faith', hope:'🌅 Hope', love:'❤️ Love'};
function isNewHeart(i) { return i >= NT_START; }
function supplyKeys(i) {
  return isNewHeart(i) ? ['faith', 'hope', 'love'] : ['food', 'water', 'wonder'];
}
function supplyLabel(key, i) {
  return isNewHeart(i) ? NEW_HEART_LABEL[NEW_HEART_SUPPLY[key] || key] : SUPPLY[key];
}
function newHeartPhase(m) {
  if (m.book === 'Revelation') return 'Revelation — hope holds the heart';
  if (['Matthew', 'Mark', 'Luke', 'John'].includes(m.book)) return 'Jesus — the heart turns toward Him';
  return 'Church & Letters — the new-heart life together';
}
const NEW_HEART_PROMPTS = [
  m => 'What is Jesus inviting your heart to trust at “' + m.title + '”, instead of carrying it alone?',
  m => 'Where do you need hope to grow quietly inside you as you hear ' + m.ref + '?',
  m => 'Who could receive love from you because of what this verse shows?',
  m => 'What old fear, hurry, or hard place in your heart can you bring to God here?',
  m => 'Which word from this stop — ' + m.keywords.join(', ') + ' — do you want written on your heart this week?',
  m => 'What would change inside you if you believed this verse all the way down?'
];
function newHeartPrompt(m) {
  return NEW_HEART_PROMPTS[((viewI - NT_START) % NEW_HEART_PROMPTS.length + NEW_HEART_PROMPTS.length) % NEW_HEART_PROMPTS.length](m);
}
function newHeartTalk(m) {
  return {
    kid: 'What is one way Jesus can make your heart soft and kind at “' + m.title + '”?',
    grown: 'Where is God turning our family inward here — what needs faith, hope, or love to grow in us, not just around us?'
  };
}
function previewAnchor(ref) { return TRAIL.find(m => m.ref === ref); }

/* ---------- Evening Camp + road encounters (trail-v29) ----------
   Translated from the Gemini AI Studio enrichment audit
   (Joshua, Dec 27, 2026): warmth and game feel only. Kept out:
   paraphrased verses, score, difficulty, silver/market pressure,
   locked Scripture, health loss, defeat, and game over. Scenes
   are original lightweight Trail illustrations drawn in code —
   no copied art, no added download weight, works offline after first visit. They
   are imagined road scenes, never presented as Bible pictures
   or factual places. Weather and pace are story texture only:
   they never cost supplies, skip milestones, or rank a walker. */
const ERA_SCENES = {
  'Genesis — Beginnings': {kind:'hills', label:'Green hills and a quiet camp at first light'},
  'Exodus & Law': {kind:'river', label:'A river crossing under a wide morning sky'},
  'Promised Land': {kind:'hills', label:'Olive hills and a winding road'},
  'Kings & Chronicles': {kind:'stones', label:'Stone road markers below high hills'},
  'Return & Rebuild': {kind:'sunrise', label:'Sunrise over a road being rebuilt'},
  'Songs & Wisdom': {kind:'olive', label:'Olive trees beside a resting place'},
  'Prophets': {kind:'mountain', label:'A mountain road under moving clouds'},
  'Jesus — a new heart unlocks': {kind:'river', label:'A gentle river and a road through green hills'},
  'Church & Letters': {kind:'road', label:'A long road linking small towns at dusk'},
  'Revelation — journey turns inward': {kind:'sunrise', label:'Dawn breaking over the end of the road'}
};
function sceneHTML(era) {
  const scene = ERA_SCENES[era] || ERA_SCENES['Genesis — Beginnings'];
  const extra = scene.kind === 'river'
    ? '<path d="M0 118 C90 96 150 132 240 112 C330 92 400 126 520 104 L520 150 L0 150 Z" fill="#4f7f8c"/><path d="M20 126 C120 108 210 134 330 116 C410 104 470 120 520 112" fill="none" stroke="#d9e6dd" stroke-width="5" stroke-linecap="round"/>'
    : scene.kind === 'stones'
      ? '<g fill="#8a7a63" stroke="#5d4c36" stroke-width="3"><path d="M92 132 l14-42 18 8 6 34 Z"/><path d="M392 132 l12-34 20 6 8 28 Z"/></g>'
      : scene.kind === 'olive'
        ? '<g stroke="#4d5d35" stroke-width="7" stroke-linecap="round"><path d="M92 132 C96 104 88 88 72 70"/><path d="M428 132 C424 104 434 88 450 70"/></g><g fill="#687c46"><circle cx="70" cy="62" r="30"/><circle cx="104" cy="52" r="24"/><circle cx="450" cy="62" r="30"/><circle cx="418" cy="52" r="24"/></g>'
        : scene.kind === 'mountain'
          ? '<path d="M150 132 L262 34 L374 132 Z" fill="#77685c"/><path d="M226 68 L262 34 L298 68 L278 60 L262 74 L246 60 Z" fill="#f3ead8"/>'
          : '';
  return '<figure class="trail-scene">' +
    '<svg viewBox="0 0 520 150" role="img" aria-label="' + esc(scene.label) + '" focusable="false">' +
      '<rect width="520" height="150" fill="#2c3540"/>' +
      '<circle cx="430" cy="38" r="24" fill="#e8b96a"/>' +
      '<path d="M0 104 C90 62 170 88 260 70 C350 52 430 82 520 58 L520 150 L0 150 Z" fill="#5d6b45"/>' +
      '<path d="M0 128 C110 96 210 122 320 104 C410 90 470 110 520 98 L520 150 L0 150 Z" fill="#46543a"/>' +
      extra +
      '<path d="M218 150 C244 124 258 112 286 92 C306 78 322 70 344 62" fill="none" stroke="#d8bd8a" stroke-width="13" stroke-linecap="round"/>' +
      '<g><path d="M118 132 L146 100 L174 132 Z" fill="#8a5a35"/><path d="M146 100 L146 132" stroke="#5d3c22" stroke-width="4"/>' +
      '<path d="M188 136 q8-18 18 0 q-9 7-18 0" fill="#e08a3c"/><path d="M194 136 q4-10 8 0 q-4 4-8 0" fill="#f4c95d"/></g>' +
    '</svg>' +
    '<figcaption>' + esc(scene.label) + '. Trail illustration — an imagined road scene, not a Bible picture.</figcaption>' +
  '</figure>';
}
const CAMP_WEATHER = [
  {name:'Clear evening', icon:'☀', prompt:'The sky is clear. What can you see more plainly after these stops?'},
  {name:'Soft rain', icon:'🌧', prompt:'Soft rain taps the camp. What gift can you thank God for tonight?'},
  {name:'Cool night air', icon:'🌙', prompt:'The night air is cool. Where do you need God’s nearness as you rest?'},
  {name:'Warm dusk', icon:'🌅', prompt:'Warm light rests on the road. Which verse still glows in your memory?'},
  {name:'Gentle wind', icon:'🍃', prompt:'A gentle wind moves through camp. What hurry can you lay down?'}
];
function campWeather(i) {
  const slot = Math.floor(Math.max(0, i) / 4) % CAMP_WEATHER.length;
  return CAMP_WEATHER[slot];
}
const PACE_OPTIONS = [
  {id:'linger', label:'🐢 Linger', prompt:'Linger: stay with one word or picture from these stops a little longer.'},
  {id:'steady', label:'🚶 Steady', prompt:'Steady: name the next faithful step, and let that be enough.'},
  {id:'press', label:'🧭 Press on', prompt:'Press on: carry one verse with you into the next stretch of road.'}
];
function paceOption() {
  return PACE_OPTIONS.find(p => p.id === S.pace) || PACE_OPTIONS[1];
}
function paceHTML() {
  return '<p class="teach">Choose tonight’s pace — story texture only. It never skips a milestone or costs a supply.</p>' +
    '<div class="pill-row pace-row" role="group" aria-label="Trail pace">' +
    PACE_OPTIONS.map(p => '<button class="pill pace" data-pace="' + p.id + '" aria-pressed="' +
      (S.pace === p.id ? 'true' : 'false') + '">' + (S.pace === p.id ? '✓ ' : '') + esc(p.label) + '</button>').join('') +
    '</div><p class="hint" data-pace-prompt>' + esc(paceOption().prompt) + '</p>';
}
function wirePace(backdrop) {
  backdrop.querySelectorAll('[data-pace]').forEach(btn => {
    btn.addEventListener('click', () => {
      S.pace = btn.dataset.pace;
      save();
      backdrop.querySelectorAll('[data-pace]').forEach(other => {
        const chosen = other.dataset.pace === S.pace;
        const opt = PACE_OPTIONS.find(p => p.id === other.dataset.pace);
        other.setAttribute('aria-pressed', chosen ? 'true' : 'false');
        other.textContent = (chosen ? '✓ ' : '') + opt.label;
      });
      const prompt = backdrop.querySelector('[data-pace-prompt]');
      if (prompt) prompt.textContent = paceOption().prompt;
    });
  });
}
/* One encounter at each era crossing. Every choice is viable,
   every choice gathers a gift, and walking on costs nothing.
   The people and moments are invented Trail words — labeled in
   the popup, never claimed as Bible events. */
const ROAD_ENCOUNTERS = {
  'Exodus & Law': {title:'The broken strap', story:'At the edge of a new era, a traveler sits beside the road mending a broken sandal strap. The way ahead is long, and nobody here is in a hurry to leave a neighbor behind.', choices:[
    {label:'Help mend the strap', supply:'wonder', outcome:'Your hands learn the knot together. The traveler laughs, stands, and points out a wonder on the road you might have missed.'},
    {label:'Share water and rest', supply:'water', outcome:'You rest in the shade together. Before parting, the traveler shows you where cool water gathers nearby.'},
    {label:'Walk together a while', supply:'food', outcome:'The road feels shorter with company. At the next resting place, bread is shared and stories are traded.'}]},
  'Promised Land': {title:'Two buckets at the well', story:'Two families reach a well at the same time, and the rope is short. Everyone is thirsty, and everyone can be cared for.', choices:[
    {label:'Wait and let them draw first', supply:'water', outcome:'Patience makes room. When your turn comes, the bucket rises full and the families leave as friends.'},
    {label:'Help draw for everyone', supply:'food', outcome:'Many hands make the work light. Someone opens a meal and insists you share it.'},
    {label:'Ask what each family needs', supply:'wonder', outcome:'Listening untangles the moment. You notice how a kind question can open a road.'}]},
  'Kings & Chronicles': {title:'A message for the next town', story:'A young messenger is winded beside a stone road marker. The message matters, but so does the messenger.', choices:[
    {label:'Carry the message the last stretch', supply:'wonder', outcome:'You deliver the words faithfully and hear a story of the town you would never have known.'},
    {label:'Share a meal first', supply:'food', outcome:'Food and rest restore the messenger. You eat together before the road calls again.'},
    {label:'Walk beside and listen', supply:'water', outcome:'The messenger tells the whole story at an easy pace, and a spring appears right when you need it.'}]},
  'Return & Rebuild': {title:'Stones for the road', story:'Builders are resetting fallen road stones so travelers can find the way home. There is work for strong arms and work for careful eyes.', choices:[
    {label:'Help carry a stone', supply:'food', outcome:'The stone settles into place. The builders share their lunch and thank you by name.'},
    {label:'Sort and stack the small stones', supply:'wonder', outcome:'Small stones matter too. The finished marker catches the light and points the way clearly.'},
    {label:'Encourage the tired builders', supply:'water', outcome:'Kind words travel farther than you expect. Someone brings cool water for the whole crew.'}]},
  'Songs & Wisdom': {title:'Music under the olive trees', story:'An older traveler rests under olive trees, humming a tune that sounds like gratitude. There is room in the shade.', choices:[
    {label:'Sit and listen', supply:'wonder', outcome:'The song slows your breathing. One line of it stays with you for the next stretch.'},
    {label:'Hum along softly', supply:'food', outcome:'The traveler grins and shares figs from a cloth bundle. Music makes a table anywhere.'},
    {label:'Ask what the song remembers', supply:'water', outcome:'A story of God’s care unfolds. You leave refreshed, carrying more than you brought.'}]},
  'Prophets': {title:'Wind on the mountain road', story:'Wind pushes dust across a mountain road. A watchful traveler stands at a bend, making sure nobody walks the exposed stretch alone.', choices:[
    {label:'Walk the bend together', supply:'wonder', outcome:'Side by side, the wind feels smaller. From the far side, the whole valley opens in wonder.'},
    {label:'Rest behind the rocks', supply:'food', outcome:'Shelter and a shared bite turn a hard stretch into a holy pause.'},
    {label:'Ask what the watcher sees', supply:'water', outcome:'The watcher names distant water and near danger with equal care. You walk on wiser and refreshed.'}]},
  'Jesus — a new heart unlocks': {title:'Stones across the stream', story:'A family pauses at a shallow stream. The stepping stones are slick, the children are eager, and there is time to cross with care.', choices:[
    {label:'Steady each child across', supply:'love', outcome:'Small hands trust yours. On the far bank, love feels less like an idea and more like a road.'},
    {label:'Share a meal on the bank', supply:'faith', outcome:'Bread tastes better beside running water. Faith grows quiet and strong at the table.'},
    {label:'Listen to the family’s story', supply:'hope', outcome:'Their story carries sorrow and hope together. You cross carrying both with tenderness.'}]},
  'Church & Letters': {title:'The letter carrier', story:'A letter carrier rests where two roads meet, guarding a bundle of letters for faraway friends. Every letter is a small act of love.', choices:[
    {label:'Walk the next stretch together', supply:'faith', outcome:'Company strengthens the carrier. Faith, you notice, often travels on ordinary feet.'},
    {label:'Share food and a resting place', supply:'love', outcome:'A simple meal becomes fellowship. The carrier leaves rested and known.'},
    {label:'Encourage the carrier by name', supply:'hope', outcome:'Hope rises in tired eyes. Some roads are carried by kind words as much as by feet.'}]},
  'Revelation — journey turns inward': {title:'The lamp at dawn', story:'Near the end of the road, a lamp keeper trims a small flame as dawn breaks. The light is small, and it is enough.', choices:[
    {label:'Help trim the lamp', supply:'hope', outcome:'The flame steadies. Hope does not need to be loud to be true.'},
    {label:'Watch the sunrise together', supply:'faith', outcome:'Color spreads over the hills. Faith rests in what God is bringing.'},
    {label:'Thank the lamp keeper', supply:'love', outcome:'Gratitude lights the keeper’s face. Love is the right way to finish a road.'}]}
};
function roadEncounterFor(nextM) {
  return nextM ? ROAD_ENCOUNTERS[nextM.era] || null : null;
}

/* ---------- Remaining enrichments (trail-v30) ----------
   Joshua, Dec 27, 2026: build them all, keep harmful stuff
   out, and slow a fast walker down with depth to linger in —
   never with a gate. Remember questions, Stones of
   remembrance, a private Chronicle, Share and trade at era
   gates, an optional Gather game, and solo guide lenses.
   Kept out, as before: paraphrased verses, ranking, prices,
   locked Scripture, hurt, defeat, and game over.
   Every new prompt is Trail words; Scripture stands only
   where labeled BSB and quoted whole from the Trail's own
   milestones. Nothing here blocks Save & continue. */
function chronicleAdd(kind, text) {
  const today = new Date().toLocaleDateString();
  if (S.chronicle.some(e => e.kind === kind && e.text === text && e.date === today)) return;
  S.chronicle.push({date: today, kind, text});
  if (S.chronicle.length > 200) S.chronicle = S.chronicle.slice(-200);
}
function supplyWord(key, i) {
  return supplyLabel(key, i).replace(/^\S+\s/, '');
}
function gatherSupplyOnce(store, key, i) {
  /* One gift per milestone per store; learning stays open. */
  if (store[i]) return false;
  store[i] = true;
  S[isNewHeart(i) ? (NEW_HEART_SUPPLY[key] || key) : key]++;
  return true;
}

/* Remember: one optional recall question per stop, built from
   the milestone's own Trail data. A hint is free. Right or
   missed, the answer is shown kindly beside the exact BSB
   verse, and the same Wonder (Love in New Heart) gathers
   once — learning happened either way. No ranking, nothing
   locked, skipping costs nothing. */
function rememberQuestion(m) {
  const kind = ((viewI % 3) + 3) % 3;
  const near = off => TRAIL[(viewI + off) % TRAIL.length];
  let q, answer, hint, wrongs;
  if (kind === 0) {
    answer = m.keywords[0];
    q = 'Which keyword belongs to “' + m.title + '”?';
    hint = 'Hint: it starts with “' + answer.charAt(0) + '” — the Story seed names this stop’s keywords.';
    wrongs = [near(7).keywords[0], near(31).keywords[0], near(57).keywords[0]];
  } else if (kind === 1) {
    answer = m.book;
    q = 'Which book is “' + m.title + '” (' + m.ref + ') in?';
    hint = 'Hint: this stop walks in the ' + m.era + ' era.';
    wrongs = [near(40).book, near(90).book, near(160).book];
  } else {
    answer = m.ref;
    q = 'Which reference goes with “' + m.title + '”?';
    hint = 'Hint: it stands in ' + m.book + ', in the ' + m.era + ' era.';
    wrongs = [near(11).ref, near(47).ref, near(101).ref];
  }
  const options = [answer];
  for (const w of wrongs) if (w && !options.includes(w)) options.push(w);
  /* Deterministic shuffle so the answer is not always first. */
  const rot = options.length > 1 ? (viewI % options.length) : 0;
  return {q, answer, hint, options: options.slice(rot).concat(options.slice(0, rot))};
}
function rememberPopup(m) {
  const item = rememberQuestion(m);
  const already = !!S.remember[viewI];
  const gift = isNewHeart(viewI) ? 'love' : 'wonder';
  const p = openPopup('🧠 Remember — ' + m.title,
    pointsHTML([
      'Trail recall question — our words, not Scripture.',
      'Optional, and skipping costs nothing.',
      'A hint is free, and a miss is met kindly.',
      already
        ? 'Already remembered here — play again for the joy of it.'
        : 'Right or missed, the same +1 ' + supplyWord(gift, viewI) + ' gathers once. Learning happened either way.'
    ], 'hint') +
    '<p class="teach">' + esc(item.q) + '</p>' +
    voiceRowHTML('remember question', false) +
    '<div data-remember-body>' +
      '<div class="pill-row"><button class="pill" data-remember-hint>💡 Show a hint</button></div>' +
      '<p class="hint" data-remember-hint-text role="status"></p>' +
      item.options.map(o =>
        '<button class="pill choice" data-remember-option="' + esc(o) + '">' + esc(o) + '</button>').join('') +
    '</div>');
  if (!p) return;
  wireListen(p.backdrop, 'Remember. ' + item.q + ' Choices: ' + item.options.join('. ') + '.');
  p.backdrop.querySelector('[data-remember-hint]').addEventListener('click', () => {
    p.backdrop.querySelector('[data-remember-hint-text]').textContent = item.hint;
  });
  p.backdrop.querySelectorAll('[data-remember-option]').forEach(btn => {
    btn.addEventListener('click', () => {
      const picked = btn.dataset.rememberOption;
      const right = picked === item.answer;
      const gathered = gatherSupplyOnce(S.remember, gift, viewI);
      if (gathered) chronicleAdd('remember', 'Remembered at ' + m.title + ' (' + m.ref + ')');
      save(); chrome();
      const body = p.backdrop.querySelector('[data-remember-body]');
      body.innerHTML =
        '<p class="teach">' + (right
          ? '✓ Yes — ' + esc(item.answer) + '. Well remembered.'
          : 'Good try. The answer is ' + esc(item.answer) + ' — now it is yours to carry.') + '</p>' +
        pointsHTML([
          gathered
            ? 'Gathered +1 ' + supplyWord(gift, viewI) + '.'
            : 'Already gathered here — nothing lost, nothing owed.',
          'No ranking, and nothing was locked behind this question.',
          'The exact verse stands below, and in the Verse seed any time.'
        ]) +
        '<p class="voice-label">Exact BSB Scripture — quoted whole</p><blockquote class="verse notranslate" translate="no">' + esc(m.verse) + '<br>' +
        '<span class="ref">— ' + esc(m.ref) + ' (BSB)</span></blockquote>' +
        '<p class="hint">Exact BSB verse, quoted whole — Scripture. One whole verse; read around it anytime.</p>' +
        radarPill(m.ref, viewI) +
        '<div class="pill-row final-row"><button class="pill primary" data-remember-done>Keep walking →</button></div>';
      const done = body.querySelector('[data-remember-done]');
      done.addEventListener('click', p.close);
      done.focus();
    });
  });
}

/* Stones of remembrance: one marker per book, placed when the
   book is fully walked. A stone marks memory; it never gates
   Scripture — every anchor verse stays reachable through the
   Era map, the Verse seeds, and Radar, walked or not. */
function bookStone(book) {
  const [start, end] = bookRange(book.name);
  const done = S.done.filter(j => j >= start && j <= end).length;
  const total = end - start + 1;
  const anchor = TRAIL.find(x => x.ref === (book.anchors[1] || book.anchors[0])) || TRAIL[start];
  return {book, done, total, placed: done >= total, anchor};
}
function stonesPopup() {
  const stones = ERAS.flatMap(e => e.books.map(b => bookStone(b)));
  const placed = stones.filter(s => s.placed).length;
  const p = openPopup('🪨 Stones of remembrance', '<div data-stones-body></div>');
  if (!p) return;
  const section = p.backdrop.querySelector('.popup');
  const body = () => section.querySelector('[data-stones-body]');
  function wireClose() {
    section.querySelector('.close').addEventListener('click', p.close);
  }
  function showShelf() {
    section.setAttribute('aria-label', 'Stones of remembrance');
    section.innerHTML =
      '<button class="close" aria-label="Close">✕</button>' +
      '<h2>🪨 Stones of remembrance</h2>' +
      pointsHTML([
        placed + ' of 66 stones placed — one for each book fully walked.',
        'A stone marks where you have walked. It never locks a verse.',
        'Unwalked books still open through the Era map and Radar.',
        'Tap a stone to read its anchor verse, exact BSB.'
      ], 'hint') +
      stones.map((s, j) =>
        '<button class="pill choice" data-stone="' + j + '">' +
        (s.placed ? '🪨 ✓ ' : '○ ') + esc(s.book.name) +
        '<small>' + (s.placed
          ? 'stone placed · ' + esc(s.anchor.ref)
          : 'not walked yet · ' + s.done + ' of ' + s.total + ' stops') +
        '</small></button>').join('') +
      '<div class="pill-row final-row"><button class="pill primary" data-stones-close>Back to the road</button></div>';
    wireClose();
    section.querySelector('[data-stones-close]').addEventListener('click', p.close);
    section.querySelectorAll('[data-stone]').forEach(btn => {
      btn.addEventListener('click', () => showStone(stones[Number(btn.dataset.stone)]));
    });
  }
  function showStone(s) {
    section.setAttribute('aria-label', s.book.name + ' stone');
    section.innerHTML =
      '<button class="close" aria-label="Close">✕</button>' +
      '<h2>' + (s.placed ? '🪨 ✓ ' : '○ ') + esc(s.book.name) + '</h2>' +
      '<p class="teach">' + esc(s.book.note) + '</p>' +
      pointsHTML([
        s.placed
          ? 'Stone placed — this book is fully walked.'
          : 'Not walked yet — ' + s.done + ' of ' + s.total + ' stops walked. The verse below is yours already.',
        'Theme words above are Trail words, not Scripture.',
        'The anchor verse below is exact BSB, quoted whole.'
      ], 'hint') +
      '<blockquote class="verse notranslate" translate="no">' + esc(s.anchor.verse) + '<br>' +
      '<span class="ref">— ' + esc(s.anchor.ref) + ' (BSB)</span></blockquote>' +
      radarPill(s.anchor.ref) +
      '<div class="pill-row"><button class="pill primary" data-stone-walk>▶ Walk ' + esc(s.book.name) + '</button></div>' +
      '<div class="pill-row final-row"><button class="pill" data-stone-back>← Back to the stones</button></div>';
    wireClose();
    section.querySelector('[data-stone-back]').addEventListener('click', showShelf);
    section.querySelector('[data-stone-walk]').addEventListener('click', () => {
      viewI = BOOK_START[s.book.name] || 0;
      while (stack.length) closeTopPopup();
      render(); scrollTo(0, 0);
    });
    const walk = section.querySelector('[data-stone-walk]');
    if (walk) walk.focus();
  }
  showShelf();
}

/* Chronicle: a private timeline of the walk on this device.
   Counts and dated entries only — no ranking, no best, no
   victory or defeat. Copy leaves the device only when the
   walker taps Copy. */
function chronicleSummary() {
  const booksDone = ERAS.flatMap(e => e.books).filter(b => bookStone(b).placed).length;
  const notes = Object.values(S.journal).filter(t => typeof t === 'string' && t.trim()).length;
  const reflections = Object.values(S.reflections).filter(t => typeof t === 'string' && t.trim()).length;
  return [
    S.done.length + ' of 484 milestones walked.',
    booksDone + ' of 66 books complete · ' + booksDone + ' stones placed.',
    Object.keys(S.remember).length + ' Remember questions answered.',
    Object.keys(S.roadEncounters).length + ' road encounters met.',
    notes + ' journal notes · ' + reflections + ' Evening Camp reflections saved.',
    isFamily()
      ? S.familyJournal.length + ' dated family journal entries.'
      : 'Solo trail — your words stay on this device.'
  ];
}
function chroniclePopup() {
  const entries = S.chronicle.slice().reverse();
  const p = openPopup('📜 Trail Chronicle',
    pointsHTML([
      'Your private timeline, on this device only.',
      'No ranking and no best — just where grace has carried the walk.',
      'Copying is the only road out, and only when you tap it.'
    ], 'hint') +
    pointsHTML(chronicleSummary()) +
    (entries.length
      ? '<p class="teach">Dated entries, newest first</p>' +
        entries.map(e => '<p class="hint">' + esc(e.date) + ' · ' + esc(e.text) + '</p>').join('')
      : '<p class="hint">No dated entries yet — finishing a book, meeting a road encounter, or saving an Evening Camp reflection starts the timeline.</p>') +
    '<p class="hint" data-chronicle-status role="status"></p>' +
    '<div class="pill-row final-row">' +
      '<button class="pill" data-chronicle-copy>Copy my Chronicle</button>' +
      '<button class="pill primary" data-chronicle-done>Back to the road</button>' +
    '</div>');
  if (!p) return;
  p.backdrop.querySelector('[data-chronicle-done]').addEventListener('click', p.close);
  p.backdrop.querySelector('[data-chronicle-copy]').addEventListener('click', async () => {
    const text = 'Adventure Bible Trail — Chronicle\n' +
      chronicleSummary().join('\n') + '\n' +
      entries.map(e => e.date + ' · ' + e.text).join('\n');
    const status = p.backdrop.querySelector('[data-chronicle-status]');
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = 'Copied ✓ — paste it where you want to keep it.';
    } catch (e) {
      status.textContent = text;
    }
  });
}

/* Share and trade at era gates: stewardship without money.
   Exchange one surplus for one needed, give one away for a
   talk prompt, or rest and receive grace. No prices, no
   scarcity punishment — a supply never drops below 1 here,
   and Evening Camp grace stands either way. */
function isEraGate(i) {
  return i > 0 && TRAIL[i] && TRAIL[i - 1] && TRAIL[i].era !== TRAIL[i - 1].era;
}
const SHARE_PROMPTS = [
  'Talk together: Who near us could use a share of what we have this week?',
  'Talk together: What has God given our family that grows when we give it away?',
  'Talk together: Where have we received kindness we can pass on?'
];
function exchangePopup(m) {
  const keys = supplyKeys(viewI);
  const baseKeys = isNewHeart(viewI) ? ['food', 'water', 'wonder'] : keys;
  const state = S.exchanges[viewI] || (S.exchanges[viewI] = {});
  const p = openPopup('🤝 Share and trade — ' + m.era,
    pointsHTML([
      'Trail stewardship at the era gate — our words, not Scripture.',
      'No money and no prices. Nobody here can be priced out of the road.',
      'A supply never drops below 1 here, and Evening Camp grace stands either way.',
      'Each kindness works once at this gate. Walking on costs nothing.'
    ], 'hint') +
    '<div data-exchange-body></div>');
  if (!p) return;
  const body = p.backdrop.querySelector('[data-exchange-body]');
  function draw(note) {
    const surplus = baseKeys.filter(k => S[isNewHeart(viewI) ? NEW_HEART_SUPPLY[k] : k] > 1);
    body.innerHTML =
      (note ? '<p class="teach">' + esc(note) + '</p>' : '') +
      '<p class="teach">Exchange one surplus for one needed</p>' +
      (state.exchanged
        ? '<p class="hint">✓ Exchanged at this gate.</p>'
        : surplus.length
          ? surplus.map(from => baseKeys.filter(to => to !== from).map(to =>
              '<button class="pill choice" data-exchange="' + from + ':' + to + '">' +
              'Give 1 ' + esc(supplyWord(from, viewI)) + ' → receive 1 ' + esc(supplyWord(to, viewI)) +
              '</button>').join('')).join('')
          : '<p class="hint">Nothing surplus to exchange right now — grace at Evening Camp refills what runs low.</p>') +
      '<p class="teach">Give one away</p>' +
      (state.given
        ? '<p class="hint">✓ Given at this gate. ' + esc(SHARE_PROMPTS[viewI % SHARE_PROMPTS.length]) + '</p>'
        : surplus.length
          ? surplus.map(from =>
              '<button class="pill choice" data-give="' + from + '">Give 1 ' +
              esc(supplyWord(from, viewI)) + ' away<small>gather +1 ' +
              esc(supplyWord(isNewHeart(viewI) ? 'love' : 'wonder', viewI)) + ' · a talk prompt opens</small></button>').join('')
          : '<p class="hint">Nothing surplus to give right now — a kind word still travels free.</p>') +
      '<p class="teach">Rest and receive grace</p>' +
      (state.rested
        ? '<p class="hint">✓ Rested at this gate — grace received.</p>'
        : '<div class="pill-row"><button class="pill" data-rest>🏕 Rest — low supplies refill to 3</button></div>') +
      '<div class="pill-row final-row"><button class="pill primary" data-exchange-done>Keep walking →</button></div>';
    body.querySelector('[data-exchange-done]').addEventListener('click', p.close);
    body.querySelectorAll('[data-exchange]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [from, to] = btn.dataset.exchange.split(':');
        const fromKey = isNewHeart(viewI) ? NEW_HEART_SUPPLY[from] : from;
        const toKey = isNewHeart(viewI) ? NEW_HEART_SUPPLY[to] : to;
        if (state.exchanged || S[fromKey] <= 1) return;
        S[fromKey]--; S[toKey]++; state.exchanged = true;
        chronicleAdd('exchange', 'Shared and traded at the ' + m.era + ' gate');
        save(); chrome();
        draw('Exchanged with thanks. The road provides, and so do neighbors.');
      });
    });
    body.querySelectorAll('[data-give]').forEach(btn => {
      btn.addEventListener('click', () => {
        const from = btn.dataset.give;
        const fromKey = isNewHeart(viewI) ? NEW_HEART_SUPPLY[from] : from;
        if (state.given || S[fromKey] <= 1) return;
        S[fromKey]--;
        S[isNewHeart(viewI) ? 'love' : 'wonder']++;
        state.given = true;
        chronicleAdd('exchange', 'Gave a supply away at the ' + m.era + ' gate');
        save(); chrome();
        draw(SHARE_PROMPTS[viewI % SHARE_PROMPTS.length]);
      });
    });
    const rest = body.querySelector('[data-rest]');
    if (rest) rest.addEventListener('click', () => {
      if (state.rested) return;
      supplyKeys(viewI).forEach(k => { if (S[k] < 3) S[k] = 3; });
      state.rested = true;
      chronicleAdd('exchange', 'Rested and received grace at the ' + m.era + ' gate');
      save(); chrome();
      draw('Rested. Grace refilled what was low — a gift, not a wage.');
    });
  }
  draw('');
}

/* Gather: an optional, unhurried tap game. Large labeled
   targets, shapes and words never color alone, no timer,
   and a thistle is simply left — no loss, ever. Gathering
   all six good things gathers +1 of each supply once per
   milestone; Evening Camp grace gives the same refill to
   anyone who skips. */
function gatherTiles(m) {
  const good = isNewHeart(viewI)
    ? [{icon:'🕊', label:'Faith'}, {icon:'🌅', label:'Hope'}, {icon:'❤️', label:'Love'},
       {icon:'🕊', label:'Faith'}, {icon:'🌅', label:'Hope'}, {icon:'❤️', label:'Love'}]
    : [{icon:'🍞', label:'Bread'}, {icon:'💧', label:'Water'}, {icon:'✨', label:'Wonder'},
       {icon:'🍞', label:'Bread'}, {icon:'💧', label:'Water'}, {icon:'✨', label:'Wonder'}];
  const tiles = good.concat([
    {icon:'🌿', label:'Thistle — leave it', thistle:true},
    {icon:'🌿', label:'Thistle — leave it', thistle:true},
    {icon:'🪨', label:'Stone — rest a moment', stone:true},
    {icon:'🪨', label:'Stone — rest a moment', stone:true},
    {icon:'🌿', label:'Thistle — leave it', thistle:true},
    {icon:'🪨', label:'Stone — rest a moment', stone:true}
  ]);
  /* Deterministic shuffle per milestone. */
  let seed = (viewI + 1) * 2654435761 % 4294967296;
  const rand = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  for (let j = tiles.length - 1; j > 0; j--) {
    const k = Math.floor(rand() * (j + 1));
    [tiles[j], tiles[k]] = [tiles[k], tiles[j]];
  }
  return tiles;
}
function gatherPopup(m) {
  const tiles = gatherTiles(m);
  const already = !!S.gatheredGame[viewI];
  let found = 0;
  const p = openPopup('🧺 Gather — ' + m.title,
    pointsHTML([
      'Optional Trail game — our words, not Scripture.',
      'No timer and no hurry. Tap the good things to gather them.',
      'A thistle is simply left — tapping one costs nothing.',
      already
        ? 'Already gathered here — play again for the joy of it.'
        : 'Gather all six good things for +1 of each supply, once here. Skipping costs nothing; Evening Camp grace refills either way.'
    ], 'hint') +
    '<p class="hint" data-gather-status role="status">Gathered 0 of 6 good things.</p>' +
    '<div class="gather-grid" role="group" aria-label="Gather game tiles">' +
    tiles.map((t, j) =>
      '<button class="pill gather-tile" data-gather-tile="' + j + '" aria-pressed="false">' +
      t.icon + ' ' + esc(t.label) + '</button>').join('') +
    '</div>' +
    '<div data-gather-done></div>' +
    '<div class="pill-row final-row"><button class="pill primary" data-gather-close>Keep walking →</button></div>');
  if (!p) return;
  p.backdrop.querySelector('[data-gather-close]').addEventListener('click', p.close);
  const status = p.backdrop.querySelector('[data-gather-status]');
  p.backdrop.querySelectorAll('[data-gather-tile]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = tiles[Number(btn.dataset.gatherTile)];
      if (btn.getAttribute('aria-pressed') === 'true') return;
      if (t.thistle) {
        status.textContent = 'Leave the thistle — no loss, no harm. Keep gathering the good things.';
        return;
      }
      if (t.stone) {
        status.textContent = 'A resting stone. Breathe, then keep gathering — there is no hurry.';
        return;
      }
      btn.setAttribute('aria-pressed', 'true');
      btn.textContent = '✓ ' + t.icon + ' ' + t.label + ' gathered';
      found++;
      status.textContent = 'Gathered ' + found + ' of 6 good things.';
      if (found >= 6) {
        const gathered = !S.gatheredGame[viewI];
        if (gathered) {
          S.gatheredGame[viewI] = true;
          supplyKeys(viewI).forEach(k => { S[k]++; });
          chronicleAdd('gather', 'Gathered at ' + m.title + ' (' + m.ref + ')');
          save(); chrome();
        }
        p.backdrop.querySelector('[data-gather-done]').innerHTML =
          '<p class="teach">🧺 Basket full — well gathered, at your own pace.</p>' +
          pointsHTML([
            gathered
              ? 'Gathered +1 of each supply.'
              : 'Already gathered here — nothing lost, nothing owed.',
            'No timer was running, and no thistle could hurt you.'
          ]);
      }
    });
  });
}

/* Solo guide lenses: Shepherd, Scribe, and Steward as prompt
   lenses, never stat classes. Family mode already rotates
   Reader · Verse finder · Prayer, so lenses are solo only. */
const GUIDE_LENSES = [
  {id:'shepherd', label:'🐑 Shepherd', focus:'care and rest',
   prompts:['Who needs gentle care near this stop — including you?',
     'Where is rest being offered in this verse?',
     'What would moving at a shepherd’s pace look like here?']},
  {id:'scribe', label:'✒️ Scribe', focus:'words and memory',
   prompts:['Which one word from this verse do you want to carry all week?',
     'Say the reference out loud once — ' + 'memory grows by hearing.',
     'What keyword from the Story seed ties to the verse?']},
  {id:'steward', label:'🤲 Steward', focus:'sharing and provision',
   prompts:['What has been placed in your hands at this stop?',
     'Who could share in what this verse shows?',
     'Where is God providing before you even ask?']}
];
function guideLens() {
  return GUIDE_LENSES.find(l => l.id === S.guideLens) || null;
}
function guideLensPrompt(m) {
  const lens = guideLens();
  if (!lens) return '';
  return lens.prompts[((viewI % lens.prompts.length) + lens.prompts.length) % lens.prompts.length];
}
function guideLensPopup(m) {
  const p = openPopup('🧭 Guide lens — solo walk',
    pointsHTML([
      'Trail prompt lens — our words, not Scripture.',
      'A lens changes which question you carry, never your supplies or progress.',
      'Family mode rotates Reader · Verse finder · Prayer instead.',
      'Change or lay down your lens any time. Skipping costs nothing.'
    ], 'hint') +
    '<div data-lens-body></div>');
  if (!p) return;
  const body = p.backdrop.querySelector('[data-lens-body]');
  function draw() {
    body.innerHTML =
      GUIDE_LENSES.map(l =>
        '<button class="pill choice" data-lens="' + l.id + '" aria-pressed="' +
        (S.guideLens === l.id ? 'true' : 'false') + '">' +
        (S.guideLens === l.id ? '✓ ' : '') + esc(l.label) +
        '<small>notices ' + esc(l.focus) + '</small></button>').join('') +
      (guideLens()
        ? '<p class="teach">' + esc(guideLens().label) + ' at “' + esc(m.title) + '”:</p>' +
          '<p>' + esc(guideLensPrompt(m)) + '</p>' +
          '<div class="pill-row"><button class="pill" data-lens-none>Lay the lens down</button></div>'
        : '<p class="hint">No lens chosen — the road is yours either way.</p>') +
      '<div class="pill-row final-row"><button class="pill primary" data-lens-done>Keep walking →</button></div>';
    body.querySelector('[data-lens-done]').addEventListener('click', p.close);
    body.querySelectorAll('[data-lens]').forEach(btn => {
      btn.addEventListener('click', () => {
        S.guideLens = btn.dataset.lens;
        save(); draw(); render();
      });
    });
    const none = body.querySelector('[data-lens-none]');
    if (none) none.addEventListener('click', () => {
      S.guideLens = null;
      save(); draw(); render();
    });
  }
  draw();
}

/* ---------- Family depth (Joshua, Dec 25, 2026 ~5:38 PM) ----------
   Family mode only; solo walkers see none of this. Five pieces:
   Talk together (kid + grown-up question each milestone),
   rotating roles (Reader · Verse finder · Prayer), shared
   reflection every 4 with grace, a dated family journal page
   for the era, and together deep-dive choices where each
   person names why. Every prompt here is Trail words, not
   Scripture — only the Verse seed is Scripture. */
const FAMILY_TALK = [
  {kid:'What is one thing God made that makes you say wow?', grown:'Where do you need to remember life starts with a Maker, not an accident?'},
  {kid:'When something goes wrong, who helps you hope again?', grown:'Where has God spoken a promise inside a hard season for this family?'},
  {kid:'How can we look out for each other this week?', grown:'Where is jealousy or anger asking for a pause before it chooses for us?'},
  {kid:'What can our family build or prepare together?', grown:'What obedient step is God asking before we see any rain?'},
  {kid:'When do we want everyone to notice us?', grown:'Where are we tempted to make our own name instead of receiving one?'},
  {kid:'If God said go, what would you pack first?', grown:'What might God be asking this family to leave, start, or trust Him with?'},
  {kid:'What promise of God can we say out loud together?', grown:'What do we need to simply believe instead of trying to earn?'},
  {kid:'When has God provided something our family needed?', grown:'What place in our story should we name The LORD Will Provide?'},
  {kid:'Where do you like hearing God is with you?', grown:'Where do we need to hear “I am with you” as a family right now?'},
  {kid:'What dream do you carry in your heart?', grown:'What dream in this family needs humility, timing, and patience?'},
  {kid:'What helps you keep going on a hard day?', grown:'How do we hold the dream and each other in a pit season?'},
  {kid:'Where can you be kind where nobody claps?', grown:'Where can this family be faithful unseen, without applause?'},
  {kid:'When is it hard to say I cannot do it alone?', grown:'Where do we need to say God will, instead of I can?'},
  {kid:'When is telling the truth hard, and why does it help?', grown:'What truth is conscience asking this family to face and listen to?'},
  {kid:'Who can we forgive or thank together?', grown:'Where has God sent us ahead to save, serve, or bless others?'},
  {kid:'What hard thing might God be turning for good?', grown:'Looking back over Genesis, where do we see God intended it for good?'}
];
const FAMILY_ROLES = [
  {name:'📖 Reader', duty:'Reads the Story and Verse out loud for everyone.'},
  {name:'🔎 Verse finder', duty:'Opens the Verse seed and reads the verse for everyone.'},
  {name:'🙏 Prayer', duty:'Leads a short prayer for the family at this stop.'}
];
function isFamily() { return S.mode === 'family'; }
function familyLeadRole() {
  return FAMILY_ROLES[((viewI + S.familyRoleOffset) % 3 + 3) % 3];
}
/* Family names (Joshua, Dec 25, 2026 ~5:41 PM): family mode
   also has add names. One shared list on the one shared family
   trail — names assign the rotating roles and can optionally
   sign talk, reflection, and journal entries. No name ever gets
   separate progress; removing a name leaves past signed entries
   as written and only takes that name out of future turns. */
function familyNames() { return isFamily() ? S.familyNames : []; }
function familyRoleName(roleIndex) {
  const names = familyNames();
  if (!names.length) return '';
  const n = names.length;
  return names[(((viewI + S.familyRoleOffset + roleIndex) % n) + n) % n];
}
function familyLeadName() {
  return familyRoleName(FAMILY_ROLES.indexOf(familyLeadRole()));
}
/* Optional attribution: tap names to sign who shared. Nobody
   has to sign — unsigned is always fine. */
function whoAttributionHTML(label, selected) {
  const names = familyNames();
  if (!names.length) {
    return pointsHTML([
      'Signing is optional.',
      'Add family names with the Family names pill up top to sign who shared.',
      'One shared trail either way.'
    ], 'hint');
  }
  return '<p class="teach">' + esc(label) + ' <small>(optional)</small></p>' +
    '<div class="pill-row">' + names.map(n =>
      '<button class="pill" data-who-name="' + esc(n) + '" aria-pressed="' +
      (selected.includes(n) ? 'true' : 'false') + '">' +
      (selected.includes(n) ? '✓ ' : '') + esc(n) + '</button>').join('') + '</div>';
}
function wireWhoAttribution(backdrop, store, key) {
  backdrop.querySelectorAll('[data-who-name]').forEach(btn => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.whoName;
      const list = Array.isArray(store[key]) ? store[key] : (store[key] = []);
      const at = list.indexOf(name);
      if (at >= 0) list.splice(at, 1); else list.push(name);
      save();
      btn.setAttribute('aria-pressed', at >= 0 ? 'false' : 'true');
      btn.textContent = (at >= 0 ? '' : '✓ ') + name;
    });
  });
}
function familyNamesPopup() {
  const names = familyNames();
  const p = openPopup('Family names',
    pointsHTML([
      'One shared family trail — names here never get separate progress.',
      'Names take turns in the family roles: Reader · Verse finder · Prayer.',
      'Names can optionally sign talk, reflection, and journal entries.',
      'Names stay on this device; there is no account.',
      'Adding a name never moves your place or loses a word — it joins the trail you are already walking.'
    ]) +
    (names.length
      ? pointsHTML([
          'Removing a name takes it out of future role turns and signing.',
          'Past entries keep the name as written.',
          'The shared trail, progress, and journal stay untouched.'
        ], 'hint') +
        names.map(n =>
          '<div class="pill-row"><span class="pill">' + esc(n) + '</span>' +
          '<button class="pill" data-remove-family-name="' + esc(n) + '">Remove ' + esc(n) + '</button></div>').join('')
      : pointsHTML([
          'No family names yet — the trail works fine without them.',
          'Add names and the roles start taking turns by name.'
        ], 'hint')) +
    '<p class="teach">Add a family name</p>' +
    '<input id="familyName" name="trail-family-walker" type="text" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" data-1p-ignore data-lpignore="true" ' +
    'placeholder="Type a name…" aria-label="New family name">' +
    '<div class="pill-row final-row"><button class="pill primary" data-add-family-name>Add name</button></div>' +
    '<p class="hint" data-family-name-note></p>');
  if (!p) return;
  const reopen = () => { p.close(); chrome(); render(); familyNamesPopup(); };
  p.backdrop.querySelectorAll('[data-remove-family-name]').forEach(btn => {
    btn.addEventListener('click', () => {
      S.familyNames = S.familyNames.filter(n => n !== btn.dataset.removeFamilyName);
      save(); reopen();
    });
  });
  const input = p.backdrop.querySelector('#familyName');
  const add = () => {
    const name = input.value.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!name) {
      p.backdrop.querySelector('[data-family-name-note]').textContent = 'Type a name first.';
      input.focus(); return;
    }
    if (S.familyNames.some(n => n.toLowerCase() === name.toLowerCase())) {
      p.backdrop.querySelector('[data-family-name-note]').textContent =
        name + ' is already on the family list.';
      input.focus(); return;
    }
    S.familyNames.push(name);
    save(); reopen();
  };
  p.backdrop.querySelector('[data-add-family-name]').addEventListener('click', add);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  if (!names.length) input.focus();
}
function talkPopup(m) {
  const t = isNewHeart(viewI) ? newHeartTalk(m) : (m.talk || FAMILY_TALK[viewI] || FAMILY_TALK[0]);
  const p = openPopup('Talk together — ' + m.title,
    pointsHTML([
      isNewHeart(viewI) ? 'New Heart family talk — Trail questions, our words, not Scripture.' : 'Trail talk-together questions — our words, not Scripture.',
      'The exact verse stands in the Verse seed.'
    ], 'hint') +
    '<p class="teach">🧒 For kids: ' + esc(t.kid) + '</p>' +
    '<p class="teach">🧑 For grown-ups: ' + esc(t.grown) + '</p>' +
    pointsHTML([
      'Take turns answering.',
      'Nobody has to answer fast.',
      'There is no wrong answer — listening is part of the walk.'
    ]) +
    voiceRowHTML('questions', false) +
    whoAttributionHTML('Who shared?', S.talkWho[viewI] || []));
  if (p) {
    wireWhoAttribution(p.backdrop, S.talkWho, viewI);
    wireListen(p.backdrop,
      'Talk together. For kids: ' + t.kid + ' For grown-ups: ' + t.grown);
  }
}
function rolesPopup(m) {
  const lead = familyLeadRole();
  const leadName = familyLeadName();
  const p = openPopup('Family roles — ' + m.title,
    '<p class="hint">Trail family roles — our words, not Scripture.</p>' +
    '<p class="teach">Lead role at this stop: ' + esc(lead.name) +
    (leadName ? ' — ' + esc(leadName) : '') + '</p>' +
    pointsHTML(FAMILY_ROLES.map((r, j) => {
      const who = familyRoleName(j);
      return '<span class="kw">' + esc(r.name) + (who ? ' · ' + esc(who) : '') +
        (r === lead ? ' · leads here' : '') + '</span> ' + esc(r.duty);
    })) +
    (familyNames().length
      ? pointsHTML([
          'Names take turns: roles rotate by name every stop.',
          'Everyone reads, finds, and prays along the road.',
          'One shared trail — no separate progress.'
        ])
      : pointsHTML([
          'Pass the roles around the circle at the next milestone — turns rotate every stop.',
          'Add family names with the Family names pill up top and the turns assign by name.'
        ])) +
    voiceRowHTML('roles', false) +
    '<div class="pill-row final-row"><button class="pill" data-rotate-roles>↻ Rotate roles now</button></div>');
  if (!p) return;
  wireListen(p.backdrop,
    'Family roles. Lead role at this stop: ' + lead.name.replace(/^\S+\s/, '') +
    (leadName ? ', ' + leadName : '') + '. ' +
    FAMILY_ROLES.map((r, j) => r.name.replace(/^\S+\s/, '') +
      (familyRoleName(j) ? ', ' + familyRoleName(j) : '') + '. ' + r.duty).join(' '));
  p.backdrop.querySelector('[data-rotate-roles]').addEventListener('click', () => {
    S.familyRoleOffset = (S.familyRoleOffset + 1) % 3;
    save(); p.close(); rolesPopup(m);
  });
}

/* ---------- Connection: Radar for Truth ----------
   Same exact BSB text. Every Verse seed opens the exact
   reference in Radar, where any word can be tapped for its
   Hebrew/Greek root. Radar deep link: ?book=&chapter=&verse=&mode=kid —
   Kid mode for that visit, saved mode untouched. */
const RADAR_URL = 'https://joshuaslovegrove.github.io/Radar-for-Truth/';
function radarUrl(ref, milestone, popup) {
  const m = String(ref).match(/^(.+?)\s+(\d+):(\d+)$/);
  if (!m) return RADAR_URL;
  const q = new URLSearchParams({book: m[1], chapter: m[2], verse: m[3], mode: 'kid', from: 'trail'});
  if (Number.isInteger(milestone)) q.set('milestone', String(milestone));
  /* The popup kind rides in the URL itself, so the return road
     does not depend on pagehide or sessionStorage surviving
     the switch (Joshua, Dec 25, 2026 ~5:20 PM: Verse popup
     still closed on return at milestone 1). */
  if (popup) q.set('popup', popup);
  return RADAR_URL + '?' + q.toString();
}
function radarPill(ref, milestone, popup) {
  return '<a class="pill primary radar-link" data-milestone="' +
    (Number.isInteger(milestone) ? milestone : '') +
    '" data-popup="' + esc(popup || '') +
    '" href="' + esc(radarUrl(ref, milestone, popup)) +
    '">◎ Open in Radar — ' + esc(ref) +
    '<small>opens in Kid mode with focus guard · Back to Trail pill returns here</small></a>';
}
/* Return road: Radar's Back to Trail pill lands here with
   ?milestone=N — restore that exact milestone (16 = Genesis
   complete), then clean the URL so refresh stays put. */
try {
  const mq = new URLSearchParams(location.search);
  if (mq.has('milestone')) {
    const n = Number(mq.get('milestone'));
    if (Number.isInteger(n)) {
      /* View only — never overwrite saved progress S.i. */
      viewI = Math.min(Math.max(n, 0), TRAIL.length);
    }
    if (mq.get('popup') === 'verse') window.__trailReturnPopup = 'verse';
    history.replaceState(null, '', location.pathname);
    /* Instant return: capture scroll now, apply it synchronously
       right after the first render below — no rAF jump, no hang
       on a half-painted milestone screen. */
    try {
      const y = Number(sessionStorage.getItem('trailReturnScroll'));
      if (y > 0) window.__trailReturnScroll = y;
    } catch (e) {}
  }
} catch (e) {}

/* ---------- Popup system: seed level + one nested level ---------- */
const stack = []; // [{backdrop, returnFocus, kind}]
let openSeedKind = null; // e.g. 'verse' — preserved across Radar return
function openPopup(title, bodyHTML, opts) {
  opts = opts || {};
  if (stack.length >= 2) return null; // one nested level max, no popup maze
  const backdrop = document.createElement('div');
  backdrop.className = 'popup-backdrop' + (stack.length ? ' nested' : '') +
    (opts.restored ? ' restored' : '');
  backdrop.innerHTML =
    '<section class="popup" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
      '<button class="close" aria-label="Close">✕</button>' +
      '<h2>' + esc(title) + '</h2>' + bodyHTML +
    '</section>';
  $('#popupRoot').appendChild(backdrop);
  const entry = {backdrop, returnFocus: document.activeElement, kind: opts.kind || null, onClose: opts.onClose || null};
  if (entry.kind) openSeedKind = entry.kind;
  stack.push(entry);
  try { history.pushState({trailPopup: stack.length}, ''); } catch (e) {}
  const close = () => closePopup(entry);
  backdrop.querySelector('.close').addEventListener('click', close);
  backdrop.addEventListener('click', e => { if (e.target === backdrop) close(); });
  if (opts.onOpen) opts.onOpen(backdrop, close);
  const first = backdrop.querySelector('[data-autofocus]') || backdrop.querySelector('.close');
  if (first) first.focus();
  return {backdrop, close};
}
let suppressPop = false;
function closePopup(entry, fromPop) {
  const idx = stack.indexOf(entry);
  if (idx === -1) return;
  stopVoice();
  stack.splice(idx).forEach(e => { e.backdrop.remove(); if (e.onClose) e.onClose(); });
  if (!stack.length) {
    openSeedKind = null;
    try {
      sessionStorage.removeItem('trailReturnPopup');
      localStorage.removeItem('trailReturnPopup');
    } catch (e) {}
  }
  /* Focus returns to the pill that opened the window; if a
     re-render replaced it, land on Save & continue instead of
     dropping keyboard/screen-reader users at the top. */
  const backTo = (entry.returnFocus && entry.returnFocus.isConnected &&
      entry.returnFocus !== document.body)
    ? entry.returnFocus
    : (document.getElementById('nextBtn') || document.getElementById('guideBtn'));
  if (backTo && backTo.focus) backTo.focus();
  if (!fromPop && history.state && history.state.trailPopup) {
    suppressPop = true; try { history.back(); } catch (e) { suppressPop = false; }
  }
}
addEventListener('popstate', () => {
  if (suppressPop) { suppressPop = false; return; }
  if (stack.length) closePopup(stack[stack.length - 1], true);
});
function closeTopPopup() { if (stack.length) closePopup(stack[stack.length - 1]); }
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeTopPopup();
  if (e.key === 'Tab' && stack.length) {
    const top = stack[stack.length - 1].backdrop;
    const items = [...top.querySelectorAll('button:not(:disabled), a[href], textarea, input, [tabindex]')]
      .filter(el => el.getClientRects().length);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    const inside = top.contains(document.activeElement);
    if (e.shiftKey && (!inside || document.activeElement === first)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (!inside || document.activeElement === last)) { e.preventDefault(); first.focus(); }
  }
});

/* Meta review Dec 27, 2026: make scale, safety, and freedom
   visible in the first minute — era count beside whole-trail
   count, a plain progress-safety line, and a visible
   read-anywhere door. No score, no nagging, no shame state. */
function eraRange(era){let a=-1,b=-1;TRAIL.forEach((x,j)=>{if(x.era===era){if(a<0)a=j;b=j;}});return[a,b];}
function safetyLine(){
  let last='',tested='';
  try{last=localStorage.getItem('trailLastBackup')||'';tested=localStorage.getItem('trailBackupTested')||'';}catch(e){}
  return 'Saved on this device · '+(last?'last backup '+last:'no backup exported yet')+
    ' · backup '+(tested?'tested \u2713 '+tested:'not tested yet')+
    ' · Ready to walk offline after your first visit.';
}
/* ---------- Chrome ---------- */
function chrome() {
  $('#modeBtn').textContent = S.mode === 'family' ? '👨‍👩‍👦 Family mode' : '🧍 Solo mode';
  const profileBtn = $('#profileBtn');
  const prof = activeProfile();
  profileBtn.hidden = false;
  profileBtn.textContent = S.mode === 'family'
    ? '👨‍👩‍👦 Family names' + (S.familyNames.length ? ' · ' + S.familyNames.length : '')
    : (prof ? '👤 ' + prof.name : '👤 Add a name');
  $('#themeBtn').textContent = S.theme === 'dark' ? '☀ Light' : '🌙 Dark';
  const boldBtn = $('#boldBtn');
  boldBtn.textContent = S.boldText ? '𝐁 Bold text ✓' : 'B Bold text';
  boldBtn.setAttribute('aria-pressed', S.boldText ? 'true' : 'false');
  boldBtn.setAttribute('aria-label', S.boldText
    ? 'Bold text on — tap for regular letters'
    : 'Bold text off — tap for bolder letters');
  document.body.className = (S.theme === 'light' ? 'light' : '') +
    (S.boldText ? '' : ' regular-text');
  /* One wide status strip, not buttons: the milestone card
     below already carries book and milestone, so the header
     carries supplies only. */
  $('#supplies').innerHTML = '<span class="status-pill">' + (isNewHeart(viewI)
    ? '❤️ New Heart · 🕊 Faith ' + S.faith + ' · 🌅 Hope ' + S.hope + ' · ❤️ Love ' + S.love
    : '🍞 Food ' + S.food + ' · 💧 Water ' + S.water + ' · ✨ Wonder ' + S.wonder) + '</span>';
}
function dots() {
  /* Dots show the current book's stops — 484 dots would bury the
     screen. Era map carries whole-Bible progress. */
  const cur = TRAIL[Math.min(viewI, TRAIL.length - 1)];
  if (!cur) return '';
  const [start, end] = bookRange(cur.book);
  let html = '<p class="dots-label">' + esc(cur.book) + ' stops</p>' +
    '<div class="trail-dots" role="img" aria-label="' + esc(cur.book) + ' stops">';
  for (let j = start; j <= end; j++) {
    html += '<span class="dot' + (S.done.includes(j) ? ' done' : '') + (j === viewI ? ' now' : '') +
      '" title="' + esc(TRAIL[j].title) + '">' + (S.done.includes(j) ? '✓' : (j - start + 1)) + '</span>';
  }
  return html + '</div>';
}

/* ---------- Seed popups ---------- */
function storyPopup(m) {
  const p = openPopup('Story — ' + m.title,
    pointsHTML([
      'Trail narration — our words, not Scripture. Exact BSB stands in the Verse seed, labeled.',
      'The exact verse stands in the Verse seed.'
    ], 'hint') +
    '<p>' + esc(m.context) + '</p>' +
    '<p>' + m.keywords.map(k => '<span class="kw">' + esc(k) + '</span>').join(' ') + '</p>' +
    '<p class="hint">Keywords for this stop — Trail words to carry into the verse.</p>' +
    voiceRowHTML('story', false));
  if (p) wireListen(p.backdrop,
    m.title + '. ' + m.context + ' Keywords for this stop: ' + m.keywords.join(', ') + '.');
}
function versePopup(m, restored) {
  const p = openPopup('Verse — ' + m.ref,
    '<p class="voice-label">Exact BSB Scripture — quoted whole</p><blockquote class="verse notranslate" translate="no">' + esc(m.verse) + '<br>' +
    '<span class="ref">— ' + esc(m.ref) + ' (BSB)</span></blockquote>' +
    voiceRowHTML('verse', false) +
    radarPill(m.ref, viewI, 'verse') +
    pointsHTML([
      'Whole verse, Berean Standard Bible, quoted exactly — never part of a verse, never a range dressed as one verse.',
      'Same BSB text Radar for Truth reads.',
      'Radar opens this exact verse in its chapter — tap any word for its root.',
      'Radar carries a Back to Adventure Trail pill that returns to this exact milestone.',
      'Your trail place and journal are saved here.',
      'The Radar jump needs a connection unless Radar is already downloaded on this device.',
      'The Trail itself works offline after your first visit.'
    ], 'hint'),
    {kind: 'verse', restored: !!restored});
  if (p) wireListen(p.backdrop, m.ref + '. ' + m.verse);
}
function deepDivePopup(m) {
  const p = openPopup('Deep dive — choose one',
    pointsHTML([
      'None is wrong, and none is punished.',
      'Each choice gathers +1 of its supply' +
        (isNewHeart(viewI) ? ' — in New Heart mode the supplies are Faith, Hope, and Love.' : '.'),
      'Road costs come with distance walked, never from which choice you picked.'
    ]) +
    voiceRowHTML('choices', false) +
    m.choices.map((c, j) =>
      '<button class="pill choice" data-choice="' + j + '">' + esc(c.label) +
      '<small>+1 ' + esc(supplyLabel(c.supply, viewI).replace(/^\S+\s/, '')) + '</small></button>').join(''));
  if (!p) return;
  wireListen(p.backdrop,
    'Deep dive. None is wrong, and none is punished. Choices: ' +
    m.choices.map(c => c.label + ', plus one ' + supplyLabel(c.supply, viewI).replace(/^\S+\s/, '')).join('. ') + '.');
  p.backdrop.querySelectorAll('[data-choice]').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = m.choices[Number(btn.dataset.choice)];
      /* Gather once per milestone per supply (audit Dec 25, 2026):
         clicking all three choices to learn still gathers each
         +1, but re-clicking cannot farm supplies. Learning
         stays open every time. */
      const got = Array.isArray(S.gathered[viewI]) ? S.gathered[viewI] : (S.gathered[viewI] = []);
      const alreadyGathered = got.includes(c.supply);
      if (!alreadyGathered) {
        got.push(c.supply);
        S[isNewHeart(viewI) ? NEW_HEART_SUPPLY[c.supply] : c.supply]++;
      }
      save(); chrome();
      /* Nested level: the teaching breaks open over the choices.
         Family mode adds the together choice: each person names
         why this choice, saved with the milestone. Solo is
         unchanged — teaching and Back to choices only. */
      const savedWhy = isFamily() && S.togetherWhy[viewI] && S.togetherWhy[viewI][c.supply];
      const nested = openPopup(supplyLabel(c.supply, viewI) + (alreadyGathered ? ' — already gathered here' : ' gathered'),
        '<p class="teach">✨ ' + esc(c.teach) + '</p>' +
        '<p class="hint">Trail teaching — our words about the verse, not Scripture.</p>' +
        (isFamily()
          ? '<p class="teach">Together choice: each person names why.</p>' +
            pointsHTML([
              'Trail together prompt — our words, not Scripture.',
              'Go around the circle' +
                (familyNames().length ? ' — ' + esc(familyNames().join(', ')) : '') +
                ': why did we pick this one?'
            ], 'hint') +
            voiceRowHTML('teaching', true) +
            '<textarea data-together-why placeholder="Each person’s why, in a line or two…" ' +
            'aria-label="Together choice — each person names why">' +
            esc(savedWhy ? savedWhy.text : '') + '</textarea>' +
            pointsHTML([
              'Saved on this device as you write.',
              savedWhy && savedWhy.date ? 'Last saved ' + esc(savedWhy.date) + '.' : ''
            ], 'hint') +
            '<div class="pill-row"><button class="pill primary" data-save-why>Save our whys</button></div>'
          : voiceRowHTML('teaching', false)) +
        '<div class="pill-row final-row"><button class="pill' +
        (isFamily() ? '' : ' primary') + '" data-close-nested>Back to choices</button></div>');
      if (!nested) return;
      wireListen(nested.backdrop,
        c.teach + (isFamily() ? ' Together choice: each person names why. Why did we pick this one?' : ''));
      nested.backdrop.querySelector('[data-close-nested]').addEventListener('click', nested.close);
      if (isFamily()) {
        const whyBox = nested.backdrop.querySelector('[data-together-why]');
        const saveWhy = () => {
          if (!S.togetherWhy[viewI]) S.togetherWhy[viewI] = {};
          S.togetherWhy[viewI][c.supply] = {
            text: whyBox.value,
            date: new Date().toLocaleDateString()
          };
          save();
        };
        whyBox.addEventListener('input', saveWhy);
        wireDictation(nested.backdrop, whyBox);
        nested.backdrop.querySelector('[data-save-why]').addEventListener('click', () => {
          saveWhy(); nested.close();
        });
      }
    });
  });
}
function newHeartPopup(m) {
  const prompt = newHeartPrompt(m);
  const talk = newHeartTalk(m);
  const anchors = ['Jeremiah 31:33', 'Ezekiel 36:26'].map(previewAnchor).filter(Boolean);
  const p = openPopup('❤️ New Heart — ' + m.title,
    pointsHTML([
      'New Heart prompt — Trail words, not Scripture.',
      'The exact verse stands in the Verse seed.'
    ], 'hint') +
    '<p class="teach">' + esc(newHeartPhase(m)) + '</p>' +
    '<p>' + esc(prompt) + '</p>' +
    (isFamily()
      ? '<p class="teach">🧒 For kids: ' + esc(talk.kid) + '</p>' +
        '<p class="teach">🧑 For grown-ups: ' + esc(talk.grown) + '</p>' +
        pointsHTML([
          'Talk together, then save one shared line if you want.',
          'Nobody has to answer fast.',
          'There is no wrong answer.'
        ])
      : pointsHTML([
          'Quiet is fine.',
          'Write a line if you want.',
          'Skipping costs nothing.'
        ])) +
    voiceRowHTML('New Heart prompt', true) +
    '<textarea id="newHeartNote" placeholder="Write what is turning in your heart… (optional)" aria-label="New Heart note">' +
    esc(S.newHeart[viewI] || '') + '</textarea>' +
    (isFamily() ? whoAttributionHTML('Who shared from the heart?', S.newHeartWho[viewI] || []) : '') +
    '<p class="teach">Promised before the New Testament</p>' +
    pointsHTML([
      'Old Testament preview anchors — exact BSB verses, quoted whole.',
      'Tap one to read it.',
      'The prompts above are Trail words.'
    ], 'hint') +
    anchors.map(a => '<button class="pill choice" data-preview-anchor="' + esc(a.ref) + '">' +
      '★ ' + esc(a.ref) + '<small>' + esc(a.title) + ' · exact BSB verse</small></button>').join('') +
    pointsHTML([
      'Saved on this device as you write.',
      'New Heart mode never punishes a quiet heart.'
    ], 'hint') +
    '<div class="pill-row final-row"><button class="pill primary" data-save-new-heart>' +
    (isFamily() ? 'Save shared New Heart line' : 'Save New Heart line') + '</button></div>');
  if (!p) return;
  const note = p.backdrop.querySelector('#newHeartNote');
  if (isFamily()) wireWhoAttribution(p.backdrop, S.newHeartWho, viewI);
  wireListen(p.backdrop,
    'New Heart. ' + newHeartPhase(m) + '. ' + prompt +
    (isFamily() ? ' For kids: ' + talk.kid + ' For grown-ups: ' + talk.grown : ''));
  note.addEventListener('input', () => { S.newHeart[viewI] = note.value; save(); });
  wireDictation(p.backdrop, note);
  p.backdrop.querySelector('[data-save-new-heart]').addEventListener('click', () => {
    S.newHeart[viewI] = note.value; save(); p.close(); render();
  });
  p.backdrop.querySelectorAll('[data-preview-anchor]').forEach(btn => {
    btn.addEventListener('click', () => {
      const a = previewAnchor(btn.dataset.previewAnchor);
      if (!a) return;
      const nested = openPopup('Preview anchor — ' + a.ref,
        '<blockquote class="verse notranslate" translate="no">' + esc(a.verse) + '<br>' +
        '<span class="ref">— ' + esc(a.ref) + ' (BSB)</span></blockquote>' +
        voiceRowHTML('preview verse', false) +
        radarPill(a.ref, viewI) +
        '<p class="hint">Exact BSB verse from the Trail’s ' + esc(a.book) +
        ' milestones — Scripture, quoted whole, never part of a verse.</p>' +
        '<div class="pill-row final-row"><button class="pill primary" data-close-nested>Back to New Heart</button></div>');
      if (!nested) return;
      wireListen(nested.backdrop, a.ref + '. ' + a.verse);
      nested.backdrop.querySelector('[data-close-nested]').addEventListener('click', nested.close);
    });
  });
}
/* Whose words (trail-v53): on a shared device a solo writer
   sees whose journal this is before writing, and how to switch
   if it is not them. Family surfaces name shared words and
   carry who-attribution already. */
function whoseWordsHTML(kind) {
  const prof = !isFamily() ? activeProfile() : null;
  return prof
    ? '<p class="hint">Writing in ' + esc(prof.name) + '’s ' + kind +
      ' — if that is not you, switch names first (Who is walking?) so your words stay yours.</p>'
    : '';
}
function journalPopup(m) {
  if (!isFamily()) {
    const p = openPopup('Trail journal',
      '<p class="hint">Trail journal prompt — a Radar question, not Scripture.</p>' +
      whoseWordsHTML('journal') +
      '<p>' + esc(m.journal) + '</p>' +
      voiceRowHTML('prompt', true) +
      '<p class="hint">Before you write: journals on this device can be opened by anyone using this device — there is no lock. If a reflection touches sorrow or fear, talk with a trusted adult too — this journal cannot answer back.</p>' +
      '<textarea id="note" placeholder="Write a line or two…" aria-label="Trail journal note">' +
      esc(S.journal[viewI] || '') + '</textarea>' +
      pointsHTML(['Saved on this device as you write.'], 'hint') +
      '<div class="pill-row final-row"><button class="pill primary" data-save-note>Save note</button></div>');
    if (!p) return;
    const note = p.backdrop.querySelector('#note');
    wireListen(p.backdrop, 'Trail journal. ' + m.journal);
    note.addEventListener('input', () => { S.journal[viewI] = note.value; if (note.value.trim()) anchorNote('journal', viewI, m.journal); save(); });
    wireDictation(p.backdrop, note);
    p.backdrop.querySelector('[data-save-note]').addEventListener('click', () => {
      S.journal[viewI] = note.value; if (note.value.trim()) anchorNote('journal', viewI, m.journal); save(); p.close();
    });
    return;
  }
  /* Family journal: one shared page for the era (Genesis),
     dated entries, newest first. Saving a note dates it and
     keeps it on the family page; solo journals stay separate. */
  const journalI = Math.min(viewI, TRAIL.length - 1);
  const entries = S.familyJournal.slice().reverse();
  const p = openPopup('Family journal — ' + m.book,
    '<p class="hint">Trail family journal prompt — our words, not Scripture.</p>' +
    '<p>Talk together: ' + esc(m.journal) + '</p>' +
    voiceRowHTML('prompt', true) +
    '<p class="hint">Before you write: journals on this device can be opened by anyone using this device — there is no lock. If a reflection touches sorrow or fear, talk with a trusted adult too — this journal cannot answer back.</p>' +
      '<textarea id="note" placeholder="Write the family’s line or two…" aria-label="Family journal note">' +
    esc(S.journal[journalI] || '') + '</textarea>' +
    whoAttributionHTML('Shared by', S.journalWho[journalI] || []) +
    pointsHTML([
      'Saved on this device.',
      'Entries stay on the family journal page — dated, newest first.'
    ], 'hint') +
    (entries.length
      ? '<p class="teach">Family journal page</p>' + entries.map((e, j) =>
          '<button class="pill choice" data-family-entry="' + j + '">' +
          esc(e.date) + ' · ' + esc(e.title) +
          '<small>' + esc(e.ref) +
          (e.who && e.who.length ? ' · shared by ' + esc(e.who.join(', ')) : '') +
          '</small></button>').join('')
      : '<p class="hint">No dated entries yet — this stop can be the first.</p>') +
    '<div class="pill-row final-row"><button class="pill primary" data-save-note>Save dated entry</button></div>');
  if (!p) return;
  const note = p.backdrop.querySelector('#note');
  wireWhoAttribution(p.backdrop, S.journalWho, journalI);
  wireListen(p.backdrop, 'Family journal. Talk together: ' + m.journal);
  note.addEventListener('input', () => { S.journal[journalI] = note.value; if (note.value.trim()) anchorNote('journal', journalI, m.journal); save(); });
  wireDictation(p.backdrop, note);
  p.backdrop.querySelector('[data-save-note]').addEventListener('click', () => {
    S.journal[journalI] = note.value;
    const today = new Date().toLocaleDateString();
    const text = note.value.trim();
    if (text) {
      const who = (S.journalWho[journalI] || []).slice();
      const existing = S.familyJournal.find(e =>
        e.milestone === journalI && e.date === today);
      if (existing) { existing.text = text; existing.who = who; existing.prompt = m.journal; existing.version = TRAIL_VERSION; }
      else {
        S.familyJournal.push({date: today, milestone: journalI,
          title: m.title, ref: m.ref, text, who, prompt: m.journal, version: TRAIL_VERSION});
      }
    }
    save(); p.close(); render();
  });
  p.backdrop.querySelectorAll('[data-family-entry]').forEach(btn => {
    btn.addEventListener('click', () => {
      const e = entries[Number(btn.dataset.familyEntry)];
      const nested = openPopup(e.date + ' — ' + e.title,
        '<p class="hint">Family journal entry — our words, not Scripture. ' +
        'Milestone verse: ' + esc(e.ref) + ' (BSB, in the Verse seed).</p>' +
        '<p class="teach">' + esc(e.text) + '</p>' +
        (e.who && e.who.length
          ? '<p class="hint">Shared by ' + esc(e.who.join(', ')) + '.</p>' : '') +
        voiceRowHTML('entry', false) +
        '<div class="pill-row final-row"><button class="pill primary" data-close-nested>Back to family journal</button></div>');
      if (!nested) return;
      wireListen(nested.backdrop, e.date + '. ' + e.title + '. ' + e.text);
      nested.backdrop.querySelector('[data-close-nested]').addEventListener('click', nested.close);
    });
  });
}
/* Evening Camp — Reflection, the grace mechanic. After every
   4 milestones (4, 8, 12, 16) an Evening Camp seed appears
   under Remember. Same saved keys and same grace as before:
   recall the last four stops, talk or write a line if you
   want, and saving gathers grace once — low supplies refill
   to 3. Skipping costs nothing and nothing is punished; the
   pill disappears on Save & continue. Scene, weather, and
   pace are Trail texture only. */
function isReflectionMilestone(i) { return (i + 1) % 4 === 0; }
function reflectionPopup(m) {
  const last4 = TRAIL.slice(viewI - 3, viewI + 1);
  const campPrompt = isNewHeart(viewI)
    ? (isFamily() ? 'Talk together, then save one shared line: What is changing inside our family across these four stops? Where did faith, hope, or love grow?'
                  : 'What is changing inside you across these four stops? Where did faith, hope, or love grow, and which verse stayed with you?')
    : (isFamily() ? 'Talk together, then save one shared line: What does our family remember from these four stops? Which verse stayed with us, and why?'
                  : 'What do you remember from these four stops? Which verse stayed with you, and why?');
  const gathered = !!S.reflectionGrace[viewI];
  const weather = campWeather(viewI);
  const p = openPopup(isNewHeart(viewI) ? (isFamily() ? 'Evening Camp — shared New Heart reflection' : 'Evening Camp — New Heart reflection') : (isFamily() ? 'Evening Camp — remember together' : 'Evening Camp — remember the road'),
    sceneHTML(m.era) +
    pointsHTML([
      'Trail reflection prompt — our words, not Scripture.',
      'The verse below is exact BSB, quoted whole.',
      weather.icon + ' ' + weather.name + ' — Trail weather, story texture only.',
      weather.prompt
    ], 'hint') +
    '<p class="voice-label">Exact BSB Scripture — quoted whole</p><blockquote class="verse notranslate" translate="no">' + esc(m.verse) + '<br>' +
    '<span class="ref">— ' + esc(m.ref) + ' (BSB)</span></blockquote>' +
    '<p class="teach">Four milestones walked. Look back before you walk on:</p>' +
    last4.map(x => '<span class="kw">' + esc(x.title) + ' · ' + esc(x.ref) + '</span>').join(' ') +
    '<p>' + (isNewHeart(viewI)
      ? (isFamily()
        ? 'Talk together, then save one shared line: What is changing inside our family across these four stops? Where did faith, hope, or love grow?'
        : 'What is changing inside you across these four stops? Where did faith, hope, or love grow, and which verse stayed with you?')
      : (isFamily()
        ? 'Talk together, then save one shared line: What does our family remember from these four stops? Which verse stayed with us, and why?'
        : 'What do you remember from these four stops? Which verse stayed with you, and why?')) + '</p>' +
    paceHTML() +
    voiceRowHTML('reflection', true) +
    whoseWordsHTML('reflection') +
    '<p class="hint">Before you write: journals on this device can be opened by anyone using this device — there is no lock. If a reflection touches sorrow or fear, talk with a trusted adult too — this journal cannot answer back.</p>' +
    '<textarea id="reflectionNote" placeholder="Write a line or two… (optional)" aria-label="Trail reflection note">' +
    esc(S.reflections[viewI] || '') + '</textarea>' +
    (isFamily() ? whoAttributionHTML('Who remembered with us?', S.reflectionWho[viewI] || []) : '') +
    pointsHTML(gathered
      ? ['Grace already gathered here — supplies were refilled.',
         'Your note saves on this device as you write.']
      : ['Saving gathers grace: any supply below 3 refills to 3, once at this milestone.',
         'It is a gift, not a wage — skipping costs nothing.',
         'The pill disappears when you Save &amp; continue.'], 'hint') +
    '<div class="pill-row final-row"><button class="pill" data-camp-later>Later — keep walking, reflection waits</button>' +
    "<button class=\"pill primary\" data-save-reflection>" +
    (isFamily() ? 'Save shared reflection · Rise and continue' : 'Save reflection · Rise and continue') + '</button></div>');
  if (!p) return;
  const note = p.backdrop.querySelector('#reflectionNote');
  wirePace(p.backdrop);
  if (isFamily()) wireWhoAttribution(p.backdrop, S.reflectionWho, viewI);
  wireListen(p.backdrop,
    'Evening Camp. ' + weather.name + '. ' + weather.prompt + ' ' +
    m.ref + '. ' + m.verse + ' Four milestones walked: ' +
    last4.map(x => x.title + ', ' + x.ref).join('. ') + '. ' +
    (isNewHeart(viewI)
      ? (isFamily()
        ? 'Talk together, then save one shared line: What is changing inside our family across these four stops? Where did faith, hope, or love grow?'
        : 'What is changing inside you across these four stops? Where did faith, hope, or love grow, and which verse stayed with you?')
      : (isFamily()
        ? 'Talk together, then save one shared line: What does our family remember from these four stops? Which verse stayed with us, and why?'
        : 'What do you remember from these four stops? Which verse stayed with you, and why?')));
  note.addEventListener('input', () => { S.reflections[viewI] = note.value; if (note.value.trim()) anchorNote('reflection', viewI, campPrompt); save(); });
  wireDictation(p.backdrop, note);
  p.backdrop.querySelector('[data-camp-later]').addEventListener('click', () => {
    S.reflections[viewI] = note.value; if (note.value.trim()) anchorNote('reflection', viewI, campPrompt); save(); p.close();
  });
  p.backdrop.querySelector('[data-save-reflection]').addEventListener('click', () => {
    S.reflections[viewI] = note.value; if (note.value.trim()) anchorNote('reflection', viewI, campPrompt);
    if (!S.reflectionGrace[viewI]) {
      supplyKeys(viewI).forEach(k => { if (S[k] < 3) S[k] = 3; });
      S.reflectionGrace[viewI] = true;
      chronicleAdd('camp', 'Evening Camp at ' + m.title + ' (' + m.ref + ')');
    }
    save(); chrome();
    const btn = document.querySelector('#reflectionBtn small');
    if (btn) btn.textContent = 'remembered ✓ · grace gathered';
    p.close();
  });
}
function eraStops(e) { return e.books.reduce((a, b) => a + b.count, 0); }
function eraStatus(e) {
  return 'Playable now';
}
function bookProgress(book) {
  const [start, end] = bookRange(book);
  const done = S.done.filter(j => j >= start && j <= end).length;
  const total = end - start + 1;
  return done >= total ? 'complete ✓' : done + ' of ' + total + ' walked';
}
function mapPopup() {
  const total = window.TRAIL_MAP ? window.TRAIL_MAP.totalPlanned : 0;
  const p = openPopup('Era map — whole Bible',
    sceneHTML((TRAIL[Math.min(viewI, TRAIL.length - 1)] || {}).era) +
    '<p class="teach">66 books · ' + total + ' milestones · all playable now.</p>' +
    pointsHTML([
      'The whole Bible is loaded, era by era, Genesis to Revelation.',
      'Tap an era, then a book, to walk from its first milestone.',
      'Viewing never overwrites saved progress.',
      'Assistant manager Leroy playtests each era — his calls shape what gets tuned.'
    ]) +
    '<nav aria-label="Skip to an era">' +
    '<button class="pill choice" data-skip-era>⏭ Skip to your era<small>' + esc((TRAIL[Math.min(S.i, TRAIL.length-1)]||{}).era || '') + ' — where your walk stands</small></button></nav>' +
    ERAS.map((e, j) =>
      '<button class="pill era" data-era="' + j + '" aria-label="' + esc(e.name) + ', era ' + (j+1) + ' of ' + ERAS.length + '">' + esc(e.name) +
      '<small>' + e.books.length + (e.books.length === 1 ? ' book' : ' books') +
      ' · ' + eraStops(e) + ' milestones · ' + eraStatus(e) + '</small></button>').join('') +
    pointsHTML([
      'New Heart mode is built in for the New Testament, Matthew through Revelation.',
      'The journey turns inward; supplies shift to Faith, Hope, and Love.',
      'Every stop carries a New Heart seed.'
    ], 'hint') +
    '<button class="pill choice primary" data-back-current>📍 Back to current milestone<small>milestone ' + Math.min(S.i+1,total) + ' of ' + total + ' — where your walk stands</small></button>' +
    '<button class="pill choice" data-open-stones>🪨 Stones of remembrance<small>one stone per book walked · verses never locked</small></button>' +
    '<button class="pill choice" data-open-chronicle>📜 Trail Chronicle<small>your private timeline on this device</small></button>');
  if (!p) return;
  p.backdrop.querySelector('[data-back-current]').addEventListener('click', () => { viewI = Math.min(S.i, TRAIL.length-1); p.close(); render(); scrollTo(0,0); });
  p.backdrop.querySelector('[data-open-stones]').addEventListener('click', stonesPopup);
  p.backdrop.querySelector('[data-open-chronicle]').addEventListener('click', chroniclePopup);
  p.backdrop.querySelectorAll('[data-era]').forEach(btn => {
    btn.addEventListener('click', () => eraPopup(ERAS[Number(btn.dataset.era)]));
  });
  const skipEra=p.backdrop.querySelector('[data-skip-era]');
  if(skipEra)skipEra.addEventListener('click',()=>{
    const cur=(TRAIL[Math.min(S.i,TRAIL.length-1)]||{}).era;
    const j=ERAS.findIndex(e=>e.name===cur);
    const target=p.backdrop.querySelector('[data-era="'+Math.max(j,0)+'"]');
    if(target){target.focus();target.scrollIntoView({block:'center'});}
  });
}
/* Nested level: era books as pills. Tapping a book swaps this same
   popup's content to the book detail — never a third popup level. */
function eraPopup(e) {
  const p = openPopup(e.name, '<div data-era-body></div>');
  if (!p) return;
  const section = p.backdrop.querySelector('.popup');
  const body = () => section.querySelector('[data-era-body]');
  function wireClose() {
    section.querySelector('.close').addEventListener('click', p.close);
  }
  function showEra() {
    section.setAttribute('aria-label', e.name);
    section.innerHTML =
      '<button class="close" aria-label="Close">✕</button>' +
      '<h2>' + esc(e.name) + '</h2>' +
      sceneHTML(e.name) +
      '<p>' + esc(e.note) + '</p>' +
      '<p class="teach">' + e.books.length + (e.books.length === 1 ? ' book' : ' books') +
      ' · ' + eraStops(e) + ' milestones · ' + eraStatus(e) + '</p>' +
      (e.books.some(b=>b.name===(TRAIL[Math.min(S.i,TRAIL.length-1)]||{}).book)
        ? '<nav aria-label="Skip to a book"><button class="pill choice" data-skip-book>⏭ Skip to your book<small>' + esc((TRAIL[Math.min(S.i,TRAIL.length-1)]||{}).book) + ' — where your walk stands</small></button></nav>' : '') +
      e.books.map((b, j) =>
        '<button class="pill era" data-book="' + j + '" aria-label="' + esc(b.name) + ', book ' + (j+1) + ' of ' + e.books.length + ' in ' + esc(e.name) + '">' + esc(b.name) +
        '<small>' + b.count + ' milestones · ' +
        bookProgress(b.name) + '</small></button>').join('') +
      '<div class="pill-row final-row"><button class="pill primary" data-close-nested>Back to era map</button></div>';
    wireClose();
    section.querySelector('[data-close-nested]').addEventListener('click', p.close);
    section.querySelectorAll('[data-book]').forEach(btn => {
      btn.addEventListener('click', () => showBook(e.books[Number(btn.dataset.book)]));
    });
    const skipBook=section.querySelector('[data-skip-book]');
    if(skipBook)skipBook.addEventListener('click',()=>{
      const cur=(TRAIL[Math.min(S.i,TRAIL.length-1)]||{}).book;
      const j=e.books.findIndex(b=>b.name===cur);
      const target=section.querySelector('[data-book="'+Math.max(j,0)+'"]');
      if(target){target.focus();target.scrollIntoView({block:'center'});}
    });
    const first = section.querySelector('[data-book]') || section.querySelector('.close');
    if (first) first.focus();
  }
  function showBook(b) {
    section.setAttribute('aria-label', b.name);
    section.innerHTML =
      '<button class="close" aria-label="Close">✕</button>' +
      '<h2>' + esc(b.name) + '</h2>' +
      '<p class="teach">' + b.count + ' milestones · ' + bookProgress(b.name) + '</p>' +
      '<p>' + esc(b.note) + '</p>' +
      '<p>Anchor verses on this book\'s trail:<br>' +
      b.anchors.map(a => '<span class="kw">' + esc(a) + '</span>').join(' ') + '</p>' +
      pointsHTML([
        'Walking a book moves your view to its first milestone.',
        'Saved progress is never overwritten.'
      ], 'hint') +
      '<div class="pill-row"><button class="pill primary" data-play>▶ Walk ' + esc(b.name) + '</button></div>' +
      radarPill(b.anchors[1] || b.anchors[0]) +
      '<div class="pill-row final-row"><button class="pill" data-back-era>← Back to ' + esc(e.name) + '</button></div>';
    wireClose();
    section.querySelector('[data-back-era]').addEventListener('click', showEra);
    const play = section.querySelector('[data-play]');
    if (play) play.addEventListener('click', () => {
      viewI = BOOK_START[b.name] || 0;
      closeTopPopup(); closeTopPopup(); render(); scrollTo(0, 0);
    });
    if (play) play.focus();
  }
  showEra();
}
/* Solo profiles popup: pick a kid, or add a name. Each profile
   keeps its own milestone, supplies, journal, and reflections.
   Family mode is shared and needs no name. Reset and delete act
   only on the checked (selected) name, after a plain confirm —
   other names and the family trail stay untouched. */
function profilePopup() {
  const total = TRAIL.length;
  const checked = activeProfile();
  const p = openPopup('Who is walking?',
    pointsHTML([
      'Each name keeps its own trail — progress, supplies, journal, and reflections.',
      'Names stay on this device; there is no account.',
      'Family mode is shared and needs no name.',
      'A new solo name starts its own trail at milestone 1 — first-minute family words stay safe on the family trail, and switching back loses nothing.'
    ]) +
    ROOT.profiles.map(prof =>
      '<button class="pill choice" data-profile="' + esc(prof.id) + '">' +
      (prof.id === ROOT.activeProfile ? '✓ ' : '') + esc(prof.name) +
      '<small>Milestone ' + Math.min(prof.state.i + 1, total) + ' of ' + total +
      (prof.state.i >= total ? ' · Whole Bible complete 🎉' : '') + '</small></button>').join('') +
    '<p class="teach">Add a kid</p>' +
    '<input id="profileName" name="trail-solo-walker" type="text" maxlength="24" autocomplete="off" autocorrect="off" spellcheck="false" autocapitalize="words" data-1p-ignore data-lpignore="true" ' +
    'placeholder="Type a name…" aria-label="New solo profile name">' +
    '<div class="pill-row"><button class="pill primary" data-add-profile>Add name &amp; walk</button></div>' +
    '<p class="hint" data-profile-note></p>' +
    (checked
      ? '<p class="teach">Checked name: ' + esc(checked.name) + '</p>' +
        pointsHTML([
          'Reset or delete touches only the checked name.',
          'Other names and the family trail stay untouched.'
        ], 'hint') +
        '<div class="pill-row">' +
          '<button class="pill" data-reset-profile>↺ Reset this name</button>' +
          '<button class="pill" data-delete-profile>Delete this name</button>' +
        '</div>'
      : ''));
  if (!p) return;
  const choose = id => {
    ROOT.activeProfile = id;
    ROOT.mode = 'solo';
    bindState(); viewI = S.i; save(); p.close(); render(); scrollTo(0, 0);
  };
  p.backdrop.querySelectorAll('[data-profile]').forEach(btn => {
    btn.addEventListener('click', () => choose(btn.dataset.profile));
  });
  const confirmChecked = (kind) => {
    const prof = activeProfile();
    if (!prof) return;
    const isReset = kind === 'reset';
    const c = openPopup(isReset ? 'Reset ' + prof.name + '?' : 'Delete ' + prof.name + '?',
      pointsHTML(isReset
        ? ['Only ' + esc(prof.name) + ' starts over at milestone 1.',
           'That name’s progress, supplies, journal, and reflections clear.',
           'Other names and the family trail stay untouched.']
        : ['Only ' + esc(prof.name) + ' and that name’s trail are removed from this device.',
           'Other names and the family trail stay untouched. This cannot be undone.']) +
      '<div class="pill-row final-row">' +
        '<button class="pill primary" data-keep-checked data-autofocus>Keep ' + esc(prof.name) + '</button>' +
        '<button class="pill" data-confirm-checked>' +
          (isReset ? 'Yes, reset ' : 'Yes, delete ') + esc(prof.name) + '</button>' +
      '</div>');
    if (!c) return;
    c.backdrop.querySelector('[data-keep-checked]').addEventListener('click', c.close);
    c.backdrop.querySelector('[data-confirm-checked]').addEventListener('click', () => {
      if (isReset) {
        prof.state = freshState();
        ROOT.mode = 'solo';
      } else {
        ROOT.profiles = ROOT.profiles.filter(x => x.id !== prof.id);
        ROOT.activeProfile = ROOT.profiles.length ? ROOT.profiles[0].id : null;
        ROOT.mode = ROOT.profiles.length ? 'solo' : 'family';
      }
      bindState(); viewI = S.i; save(); p.close(); render(); scrollTo(0, 0);
    });
  };
  const resetBtn = p.backdrop.querySelector('[data-reset-profile]');
  if (resetBtn) resetBtn.addEventListener('click', () => confirmChecked('reset'));
  const deleteBtn = p.backdrop.querySelector('[data-delete-profile]');
  if (deleteBtn) deleteBtn.addEventListener('click', () => confirmChecked('delete'));
  const input = p.backdrop.querySelector('#profileName');
  const add = () => {
    const name = input.value.trim().replace(/\s+/g, ' ').slice(0, 24);
    if (!name) {
      p.backdrop.querySelector('[data-profile-note]').textContent = 'Type a name first.';
      input.focus();
      return;
    }
    const existing = ROOT.profiles.find(prof => prof.name.toLowerCase() === name.toLowerCase());
    if (existing) { choose(existing.id); return; }
    const id = 'p' + Date.now().toString(36);
    ROOT.profiles.push({id, name, state: freshState()});
    choose(id);
  };
  p.backdrop.querySelector('[data-add-profile]').addEventListener('click', add);
  input.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  if (!ROOT.profiles.length) input.focus();
}
function guidePopup() {
  /* Guide topics are Points: one idea per bullet, best first.
     One topic pill at a time; closing returns to the Guide,
     and closing the Guide returns to the exact trail place. */
  const topics = [
    ['How to walk', [
      'New here? First 60 seconds: tap Verse, read it together, then Save & continue. No names needed — family mode walks as you are.',
      'Adding names later never stops the walk: family names join the same trail with place and words kept; a solo name starts its own trail and the family trail waits untouched.',
      'Each milestone is a seed.',
      'Tap Story, Verse, Deep dive, or Journal — one pill at a time.',
      'Each pill breaks open, then closes back to the exact trail place you left.',
      'Save & continue moves to the next milestone.',
      'The road runs Genesis to Revelation: 10 eras, 484 milestones, one continuous trail.',
      'Era map shows every era and book, and how many of its stops you have walked.',
      'There is no win condition and no game over — finishing is walking the whole Bible, at your pace.',
      'Resting points: one milestone is a few minutes; four milestones reach an Evening Camp, about one family sitting; a finished book is a natural place to rest.',
      'Short on time? Walk one milestone and stop — your place is kept, nothing is lost.',
      'Grace with setbacks. But the journey always continues.',
      'Walk in order here. Read anywhere, anytime — the Era map door stands on every milestone; Scripture is never locked.',
      'The card names your place two ways: milestone in this era, and Trail stop of 484 — the next faithful step is this one stop, not the mountain.',
      'Evening Camp has a Later road: your words save as you write, and the reflection waits without guilt.',
      'Later is never a debt: no count of unfinished reflections stands anywhere, and returning to one is an offer, never a bill.',
      'Reading ahead on the Era map never advances your trail progress — viewing and walking stay separate.',
      'Walking with low vision or a screen reader: seeds stand in reading order, closing a window returns focus to its pill, large system text grows pills instead of clipping them, reduced-motion and forced-colors settings are respected, tap targets are 56px, and saved, tested, and offline states are named in words, never color alone.'
    ]],
    ['Solo or family', [
      'Family mode is shared and needs no name.',
      'One device, taking turns: pass it around the table, or read aloud together.',
      'Bigger family? One reader holds the device and reads aloud; everyone else talks — no passing needed, fewer accidental taps.',
      'Reader, ask before you tap: each person answers aloud in turn, youngest first, so nobody only listens.',
      'Pick one journal keeper for the sitting so shared words are written once, by agreement.',
      'Family names are optional, added with the Family names pill.',
      'Names only assign role turns and optionally sign shared entries.',
      'One shared trail — never separate progress.',
      'Family walks deeper: Talk together questions at every stop.',
      'Rotating Reader · Verse finder · Prayer roles.',
      'Shared Evening Camp reflection every 4 milestones.',
      'A dated family journal page for the era.',
      'Together deep-dive choices, where each person names why.',
      'Solo mode keeps prompts as quiet reflection.',
      'Each kid walks under their own name — tap the name pill to add or switch names.',
      'Every name keeps its own progress, supplies, journal, and reflections.',
      'Reset this name or Delete this name acts only on the checked name, after a plain confirm.',
      'Other names and the family trail stay untouched.',
      'Switch modes any time with the mode pill.'
    ]],
    ['Family depth', [
      'Family mode walks deeper together; solo is unchanged.',
      'Talk together: a kid question and a grown-up question at every milestone.',
      'Family roles — Reader, Verse finder, and Prayer — rotate turns every stop.',
      'A lead role is named at each milestone; a Rotate roles pill works any time.',
      'Add family names with the Family names pill up top.',
      'Role turns then assign by name, rotating every stop.',
      'Names can optionally sign who shared in Talk together, the shared reflection, and the family journal.',
      'One shared trail — family names never get separate progress.',
      'Removing a name only takes it out of future turns; past entries keep the name as written.',
      'Every 4 milestones, Evening Camp becomes a shared reflection.',
      'Talk together, save one shared line, and grace refills low supplies once.',
      'The family journal is one shared, dated page for the era.',
      'Deep-dive choices are together choices: after picking, each person names why.',
      'The family whys save with the milestone.',
      'All of it is Trail words, not Scripture.'
    ]],
    ['Evening Camp — Reflection & grace', [
      'After every 4 milestones, an Evening Camp pill appears under Remember.',
      'Look back at the last four stops beside the exact BSB verse.',
      'Trail weather and pace — Linger, Steady, or Press on — are story texture only.',
      'Pace never skips a milestone, costs a supply, or ranks a walker.',
      'Talk or write a line if you want — it helps you remember what you learned.',
      'Saving gathers grace: any supply below 3 refills to 3, once at that milestone.',
      'It is a gift, not a wage.',
      'Skipping costs nothing; nothing is punished.',
      'The pill disappears when you Save & continue.'
    ]],
    ['Road encounters', [
      'One road encounter waits at each era crossing.',
      'The people and moments are invented Trail words, not Bible events.',
      'Every choice is viable and gathers a gift.',
      'Walking on costs nothing.',
      'No choice can hurt your supplies, progress, or journal.',
      'Scripture is never locked behind an encounter.'
    ]],
    ['Remember & Gather — slow down kindly', [
      'Every stop carries a Remember seed: one optional recall question.',
      'A hint is free, and a miss is met kindly with the answer.',
      'Right or missed, the same +1 Wonder gathers once — Love in New Heart mode.',
      'Learning happened either way. No ranking, nothing locked.',
      'The Gather seed is an optional, unhurried tap game.',
      'No timer. Large labeled tiles, shapes and words, never color alone.',
      'A thistle is simply left — tapping one costs nothing.',
      'Gather all six good things for +1 of each supply, once per stop.',
      'Skipping either costs nothing; Evening Camp grace refills either way.',
      'These seeds slow a fast walker with depth, never with a gate.'
    ]],
    ['Stones & Chronicle', [
      'Stones of remembrance stand inside the Era map.',
      'One stone per book, placed when the book is fully walked.',
      'A stone marks memory; it never locks a verse.',
      'Unwalked books still open through the Era map and Radar.',
      'Each stone reads its anchor verse, exact BSB, quoted whole.',
      'The Trail Chronicle is your private timeline on this device.',
      'Milestones, books, Remember questions, encounters, and dated entries.',
      'No ranking and no best — just where grace has carried the walk.',
      'Copying is the only road out, and only when you tap Copy.'
    ]],
    ['Share and trade — era gates', [
      'At each era gate, a Share and trade seed stands under Remember.',
      'Exchange one surplus supply for one needed supply.',
      'Give one away and a talk-together prompt opens.',
      'Or rest and receive grace: low supplies refill to 3.',
      'No money and no prices. Nobody can be priced out of the road.',
      'A supply never drops below 1 here.',
      'Each kindness works once at that gate. Walking on costs nothing.'
    ]],
    ['Guide lenses — solo walk', [
      'Solo walkers may carry a guide lens: Shepherd, Scribe, or Steward.',
      'Shepherd notices care and rest. Scribe notices words and memory. Steward notices sharing and provision.',
      'A lens changes which question you carry at each stop.',
      'It never changes supplies, progress, or what is unlocked.',
      'Family mode rotates Reader · Verse finder · Prayer instead.',
      'Change or lay down your lens any time.'
    ]],
    ['Grace, no game over', [
      'There is no game over.',
      'Road setbacks are Trail game events, invented for the walk.',
      'They are not Bible events.',
      'They are never a punishment for a choice.',
      'They never claim hardship came from sin.',
      'Every fourth milestone, the road costs a little of each supply.',
      'If supplies run low, grace refills them.',
      'Notice whose hand it is.'
    ]],
    ['Supplies', [
      'Old Testament: 🍞 Food, 💧 Water, and ✨ Wonder.',
      'New Testament New Heart mode: 🕊 Faith, 🌅 Hope, and ❤️ Love.',
      'Every deep-dive choice gathers +1 of its supply.',
      'None is wrong and none is punished — in supplies or in tone.'
    ]],
    ['New Heart mode', [
      'New Heart mode is built in for the New Testament, Matthew through Revelation.',
      'The road turns inward: Jesus, Church & Letters, and Revelation.',
      'Every stop carries a ❤️ New Heart seed with an inward prompt.',
      'Family talk turns toward faith, hope, and love.',
      'Reflection asks what is changing inside.',
      'Supplies shift from Food, Water, and Wonder to 🕊 Faith, 🌅 Hope, and ❤️ Love.',
      'Deep-dive choices still gather +1 — none wrong, none punished.',
      'Road costs and reflection grace work the same.',
      'Jeremiah 31:33 and Ezekiel 36:26 stand inside the New Heart seed as Old Testament preview anchors.',
      'Those anchors are exact BSB verses, quoted whole.',
      'Progress carries straight across: solo names, the family trail, journals, and done dots are untouched.',
      'Walking back to an Old Testament stop shows Food, Water, and Wonder again.',
      'New Heart prompts are Trail words, not Scripture.'
    ]],
    ['What is Scripture here', [
      'Scripture stands only where it is labeled BSB and quoted whole: the Verse seed, the Evening Camp verse, the Remember answer verse, the Stones anchor verse, and the two New Heart preview anchors.',
      'It is the whole verse, BSB, quoted exactly — never part of a verse.',
      'Story summaries are Trail words about the verse, labeled as such.',
      'So are deep-dive teachings, road setbacks, and road encounters.',
      'So are journal prompts, reflection prompts, Trail weather, and pace.',
      'So are Remember questions, the Gather game, Share and trade, and guide lenses.',
      'So are talk-together questions and New Heart prompts.',
      'So are family roles and together-choice whys.',
      'Scene art is a Trail illustration — an imagined road scene, not a Bible picture.'
    ]],
    ['Speak & Listen', [
      'Listen pills read aloud with your browser or device voice.',
      'Pace beside Listen — Gentle, Steady, or Brisk — is remembered on this device; browser voices vary, so pick the pace your family can follow.',
      'Listen prefers a voice that lives on the device, so it can still read offline; if no offline voice is ready, it says so plainly and reading works here.',
      'Speak stops Listen first, so the microphone never writes the Trail’s own voice into your journal.',
      'If a call, alarm, or another app takes the sound, Listen pauses or stops and the pill says so plainly — tap Resume or Listen to hear it again; it never sits stuck on Stop over silence.',
      'Hard biblical names are said plainly by Listen — a spoken help only; the printed BSB words never change.',
      'They read the story, verse, deep-dive choices, talk-together questions, and reflection prompt.',
      'Speak pills dictate into journal, reflection, and together-why notes.',
      'Speak works where the browser supports speech recognition.',
      'Honest privacy: the Trail records and stores no audio.',
      'Only words you save stay on this device.',
      'Speak is the browser’s speech service — it may send your voice to the browser maker to turn it into text.',
      'The browser may ask for microphone permission.',
      'The Trail adds no permission of its own beyond the browser.',
      'Where Speak or Listen is not available, the pill says so plainly.',
      'Reading or typing works instead — typing always works.',
      'Speak may need a connection and can fail offline at camp or in a low-signal basement — typing never does; a note can also wait until you are home.',
      'Dictation punctuation: Speak adds a capital and a closing full stop when the speech service drops them, and says so — check the words before saving.',
      'If the mic was blocked, Speak says so plainly and typing stays ready — allow the mic in browser settings to dictate again.',
      'Bedtime sittings: the Trail rests in a dark, low-glare theme by default; the header theme pill switches it.',
      'Keepsake in Your data & voice gathers your reflections into one plain reading copy to download, copy, or print.'
    ]],
    ['Your journal', [
      'Notes, solo names, and family names save on this device as you write.',
      'No account, no ads.',
      'Shared device, plainly: anyone who opens the Trail on this device can read the journal here — there is no lock.',
      'Keep a backup copy: the footer Your data & voice pill holds Export backup, saving progress and journals to a file you keep.',
      'Export offers three roads: full backup, password-encrypted backup, or progress only with no journal words.',
      'Encrypted backup: only your password opens it, and there is no reset road — keep the password somewhere safe, apart from the file.',
      'Progress only shares where you have walked without sharing private journal words.',
      'Import backup restores that file on this or a new device — replace this trail, or merge two devices\' words and progress together.',
      'Test backup file checks a saved backup opens cleanly — encrypted ones ask the password — and changes nothing here. Test it the day you save it, not the day you need it.',
      'A backup password is not a site login — decline any browser offer to save it for github.io.',
      'Pasting a backup password from a notes app? Extra spaces at the ends, curly quotes, and invisible characters are cleaned the same way at export and import, so they cannot lock you out.',
      'If this device ever fills up, saving says so plainly and points to Export; the Trail never deletes journal words to make room.',
      'Anyone with a plain backup file can read it — keep it somewhere private.',
      'Browsers, especially Safari on iPhone, can clear saved data after long non-use — export now and then, and after a book is finished.',
      'Clearing browser data or losing the device without a backup loses the trail here.',
      'Opened inside Facebook, Messenger, or another app? That storage can vanish when the app closes — open the Trail in your real browser so your place sticks.',
      'Merging two devices keeps each device\'s own order and dates as written — a wrong clock on a kids\' tablet cannot scramble the road order.',
      'Backup files land in Downloads — on iPhone, open the Files app, then Downloads, to find or import one.',
      'Handing this device on? The footer Your data & voice pill holds Start fresh, kept apart below the backup pills — it clears every trail here, only after a plain confirm. Export a backup first.',
      'Long notes: a note past about 4,000 letters earns a size warning as you write, and one note holds up to 20,000 — past that, Export a backup and start a fresh line at the next stop.',
      'A backup file that will not open says which trouble it is: damaged or unfinished file, or a password that did not open it. Trying a password again never harms the backup.',
      'One exception to nothing leaving the phone: optional Speak dictation.',
      'The browser speech service may send your voice to the browser maker.',
      'Typing always works instead.',
      'Two tabs open? The Trail merges both tabs\' words and progress on save — neither tab silently overwrites the other. One tab is still the calmer road.',
      'Private or Incognito window? That storage wipes when the window closes — walk in a normal window, or Export a backup before closing.',
      'Wrong device clock? Journal dates and backup file names follow the clock; the road order never does. If a date looks off, the Trail says so — fix the clock and export again.',
      'Backup file names carry date, time, and whose trail, so two kids\' exports in one Downloads folder stay tellable apart.',
      'If saved data here is ever damaged (a crash mid-save), the Trail keeps the raw pieces, says so at the top, and points to Import backup — it never silently resets. A raw copy can be downloaded from that banner.',
      'Deleted a long reflection by accident? An Undo last edit pill appears under the note — one tap brings the words back.',
      'A backup renamed by WhatsApp or email still opens here — pick the file anyway; the Trail reads what is inside, not the name.',
      'Merge shows its work: after merging, a plain report names notes kept both, names merged or added, and further progress kept — nothing is quietly chosen away.',
      'Test backup limit: a passed test proves the file opens here today, not that the password will be remembered or the file found years later.',
      'Device copy is one copy, never the only copy: install the Trail if your browser offers it, export a backup before a long pause, and keep that file somewhere else — a browser can evict an unused site however careful the Trail is.',
      'Undo this import lives until you use it or the next import replaces it; its snapshot sits on this device, so storage pressure could evict it — export a backup for a copy that outlives the device. Undoing after walking further asks first, because those new steps would roll back too.'
    ]],
    ['Whole-Bible map', [
      'All 66 books are loaded and playable.',
      '10 eras, 484 milestones, Genesis to Revelation — one continuous trail.',
      'Tap Era map, then an era, then a book to walk from its first milestone.',
      'Viewing never overwrites saved progress.',
      'Each book shows how many of its stops you have walked.',
      'Assistant manager Leroy playtests each era: what broke, confused, bored, and worked, plus one change.',
      'His calls shape what gets tuned.'
    ]],
    ['Exact text & provenance', [
      'Quoted whole means one whole verse, word for word from the Berean Standard Bible — never part of a verse, never trimmed.',
      'No ellipses or brackets are added to Scripture, and verse words are never altered for layout.',
      'Every one of the 484 milestone verses is machine-checked byte for byte against the pinned BSB bundle (verify.mjs); the verse list checksum is a56340a7…4043.',
      'Trail narration, prompts, and choices are our words, labeled as ours wherever they stand.',
      'Milestones chosen by Joshua Lovegrove, revised Dec 27, 2026: every book walked, anchor verses that carry the story, difficult texts included and never sanded down — era boundaries and seed choices are interpretation, named as such.',
      'No third parties: no analytics, no remote fonts, no embedded media — system fonts, one original icon, everything else written here or public domain.',
      'Where checking stops, named plainly: the check proves the shipped verses match the pinned BSB bundle; it cannot prove a future edit — the checksum changes if a word does.',
      'Check it without trusting the Trail: scripts/check-verses.mjs in the public repo is a standalone no-dependency checker — defined bytes (UTF-8, ref and verse in road order), checksum, and reference-by-reference byte check against a BSB bundle you supply.',
      'One whole verse is still one verse: selection frames meaning, so every seed names it — read around it anytime. Headings and footnotes are not quoted; the words are the verse itself.',
      'Encrypted backups are published too: PBKDF2-SHA256 310,000 rounds into AES-GCM-256, and scripts/decrypt-backup.mjs opens one outside the Trail with only the password.',
      'Chain of custody, plainly: Trail verses were pulled from the Radar BSB bundle, itself diffed verse by verse against bereanbible.com/bsb.txt (source SHA-256 2ac3af1d…ca96, diffed Dec 23–26, 2026, 0 mismatches); no upstream release number was recorded, so none is claimed.',
      'Self-verification has a ceiling: checker and data live in the same repo. An independent person running scripts/check-verses.mjs and publishing the result somewhere Joshua does not control breaks that ceiling — that witness is invited, not yet claimed.',
      'Hard places: difficult texts stand included, narration neither graphicizes nor sanitizes, and prompts are Trail words open to correction — outside readers across traditions are the audit no checker can run.',
      'Name note: Adventure Bible Trail is a descriptive name; no trademark is claimed here, and a name check stands before any print keepsake run.'
    ]],
    ['Coverage map — what was chosen', [
      'Every one of the 66 books walks; no book has zero milestones. The smallest books carry 3 stops (Obadiah, Nahum, Haggai, 2 Timothy, Titus, Philemon, 2 John, 3 John, Jude); the widest is Psalms at 18, then Genesis 16.',
      'Era shape: Genesis 16 · Exodus & Law 42 · Promised Land 23 · Kings & Chronicles 56 · Return & Rebuild 19 · Songs & Wisdom 49 · Prophets 104 · Jesus 51 · Church & Letters 112 · Revelation 12 — 484 in all.',
      'Compression is real and named: centuries can pass between two stops, and law, genealogies, poetry, prophecy, and letters are walked by anchor verses, not chapter by chapter. A stop is a doorway, not the whole room — Read anywhere opens the rest.',
      'Where dates, places, or identifications are disputed, narration keeps to what the verse itself says and labels the rest as Trail words; certainty the text does not carry is not claimed.',
      'Genre matters: a psalm of lament and a letter are not turned into fetch quests — choices notice, carry, and continue; setbacks never bounce cheerfully over grief.',
      'Selection is interpretation, chosen by Joshua Lovegrove, revised Dec 27, 2026. If the trail is ever re-cut, the change will be logged in the README before it ships, with a map from old position to new.'
    ]],
    ['Rehearsals — evidence, not only names', [
      'Dated rehearsal results are published in the repo README (trail-v49-evidence): what was run, on what, what passed, and what remains untested by human hands.',
      'Named is not tested: a screen-reader walk by a person, an independent checker run published elsewhere, outside readers at the hard places, and observed family walks are still invited, not claimed.',
      'Journal words keep their context: each new note carries the prompt it answered, the date, and the Trail version; the Keepsake prints the prompt beside the answer. Older notes say prompt not recorded rather than guessing.',
      'If maintenance ever stops: the last version stays downloadable, formats stay published, nobody will ever ask for your backup password, and editorial revisions stay logged in the README — a changed prompt is never a silent change.'
    ]],
    ['Radar for Truth', [
      'The Trail and Radar for Truth read the same exact BSB text.',
      'Every Verse seed carries an “Open in Radar” pill.',
      'It lands on that exact verse in its chapter.',
      'Tap any word there for its Hebrew or Greek root.',
      'It opens in Kid mode for that visit, with a focus guard on.',
      'Verse, story, Listen, and word taps stay.',
      'Tabs, Settings, and other roads rest, so kids stay with the verse.',
      'A grown-up can hold the exit pill in Radar to lift the guard.',
      'Your saved Radar mode stays as it was.',
      'Radar carries a Back to Adventure Trail pill that returns to the exact milestone you left.',
      'Your trail place and journal are saved here.',
      'Radar is free too: no account, no ads.',
      'Radar works offline after its first visit or download.'
    ]],
    ['Offline', [
      'The Trail works offline after your first visit.',
      'Milestones, verses, and journal prompts are saved on this device.',
      'The Open in Radar jump needs a connection unless Radar is already downloaded on this device.',
      'Tip: open Radar once while online, then both apps walk offline together.',
      'The footer Offline pill carries an Open Radar once pill for exactly that warm-up.',
      'If you tap a Verse seed offline before Radar is saved here, the verse still stands in the Trail Verse seed — nothing is lost, open Radar later.',
      'Open Radar once opens a new tab — this Trail stays right here; close the Radar tab or switch back when done. Radar does not need to stay open.',
      'iPhone note: Safari and a Home Screen copy keep separate saves. Pick one home for the Trail, or Export from one and Import into the other to move.',
      'Updates: when a new Trail version arrives, a Trail updated banner offers Refresh — notes save as you write, and Refresh asks first if a writing window is open.',
      'Choosing Later is safe: this tab keeps walking on the version it loaded, all of one piece, and the new version waits for Refresh or your next visit.',
      'Read-aloud sitting: the footer Offline pill holds Keep screen awake, so the phone does not auto-lock while kids talk. Tap it off when done.',
      'A back-swipe while a window is open closes that window — it does not leave the Trail mid-reflection.',
      'Scripture here is marked do-not-translate, so browser auto-translation cannot mangle the exact BSB wording.',
      'Looks like a plain article with no buttons? Your browser Reader View is on — turn Reader View off in the address bar and the Trail controls return. Nothing was lost.',
      'Updating mid-era: new versions carry old progress forward with additive saved keys — journals and words are never rewritten by an update, and an incomplete update never activates, so the old version keeps walking whole.',
      'Before a long pause, export a backup: an unused site can be evicted by the browser, and the device copy should never be the only copy.'
    ]],
    ['Make a request', [
      'Idea, problem, or question — two roads, pick either.',
      'No account: tap the footer Make a request pill, then Copy request starter, and fill it in — the starter carries the Trail link itself, so paste it wherever you can reach Joshua, even if a friend or church group shared the Trail with you.',
      'GitHub: request forms stand at github.com/joshuaslovegrove/Adventure-Bible-Trail-/issues/new/choose — GitHub asks for a free account, and requests there are public.',
      'Say the book and milestone, your phone, and what happened or what you wish for.',
      'Never post your journal or private details — a kid’s name is never needed.',
      'Which form: a Trail problem or idea goes to the Trail forms; a word-study or Radar problem goes to the Radar forms.',
      'Radar for Truth requests stand at github.com/joshuaslovegrove/Radar-for-Truth/issues/new/choose.',
      'Offline when you spot it? Write it in the saved request note in the footer Make a request pill — it stays on this device, rides the copied starter, and the Trail reminds you when you are back online.'
    ]]
  ];
  /* Topics grouped in process order; topic order and the
     nested topic windows are unchanged. */
  const groups = [
    ['Start here', [0, 1, 2]],
    ['On the road', [3, 4, 5, 6, 7, 8, 9, 10, 11]],
    ['Trust & tools', [12, 13, 14]],
    ['Roads out', [15, 16, 17, 18]]
  ];
  const p = openPopup('Guide — how the Trail works',
    pointsHTML([
      'Inside: how to walk, grace rules, stones & chronicle, coverage map, and backup for your journal — pick one topic.',
      'Close returns you to the trail, exactly as you left it.'
    ], 'hint') +
    groups.map(g => '<h3 class="guide-heading">' + esc(g[0]) + '</h3>' +
      g[1].map(j => '<button class="pill choice" data-topic="' + j + '">' +
        esc(topics[j][0]) + '</button>').join('')).join(''));
  if (!p) return;
  p.backdrop.querySelectorAll('[data-topic]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = topics[Number(btn.dataset.topic)];
      const nested = openPopup(t[0],
        pointsHTML(t[1].map(esc)) +
        voiceRowHTML('guide', false) +
        '<div class="pill-row final-row"><button class="pill primary" data-close-nested>Back to Guide</button></div>');
      if (!nested) return;
      wireListen(nested.backdrop, t[0] + '. ' + t[1].join(' '));
      nested.backdrop.querySelector('[data-close-nested]').addEventListener('click', nested.close);
    });
  });
}
function bookCompletePopup(prevBook, nextM, prevEra, road) {
  const encounter = prevEra && S.pendingRoadEncounter === viewI ? roadEncounterFor(nextM) : null;
  const p = openPopup(prevBook + ' complete 🎉',
    sceneHTML(nextM.era) +
    '<p class="teach">Grace with setbacks — the journey always continues.</p>' +
    (road ? '<p class="hint">Trail road event — a game setback, not a Bible event ' +
      'and not a punishment for any choice.</p><p>' + esc(road) + '</p>' : '') +
    (prevEra ? '<p>Era complete: ' + esc(prevEra) + '. Next era: ' + esc(nextM.era) + '.</p>' : '') +
    (nextM.book === 'Matthew'
      ? pointsHTML([
          '❤️ New Heart mode unlocks: the journey turns inward.',
          'Supplies shift to Faith, Hope, and Love.',
          'Every New Testament stop carries a New Heart seed.',
          'Jeremiah 31:33 and Ezekiel 36:26 preview the promise inside it.'
        ])
      : '') +
    '<p class="hint">🪨 A stone of remembrance stands for ' + esc(prevBook) + ' in the Era map.</p>' +
    '<p>Next book: <span class="kw">' + esc(nextM.book) + '</span> — first stop ' +
    esc(nextM.title) + ' · ' + esc(nextM.ref) + '.</p>' +
    (encounter
      ? '<p class="teach">🧭 A road encounter waits at the era crossing: ' + esc(encounter.title) + '.</p>' +
        '<p class="hint">Trail words, invented for the walk — not a Bible event. Every choice is viable; walking on costs nothing.</p>'
      : '') +
    '<p class="hint">Assistant manager Leroy: playtest note for ' + esc(prevBook) +
    ' — what broke, confused, bored, worked, one change.</p>' +
    '<div class="pill-row final-row"><button class="pill primary" data-keep-walking>' +
    (encounter ? 'Meet the road encounter →' : 'Keep walking →') + '</button></div>');
  if (!p) return;
  p.backdrop.querySelector('[data-keep-walking]').addEventListener('click', () => {
    p.close();
    if (encounter) roadEncounterPopup(nextM);
  });
}
function roadPopup(text) {
  const p = openPopup('On the road',
    '<p class="hint">Trail road event — a game setback, not a Bible event and not a punishment for any choice.</p>' +
    '<p class="teach">' + esc(text) + '</p>' +
    voiceRowHTML('road event', false) +
    '<div class="pill-row final-row"><button class="pill primary" data-close-road>Keep walking</button></div>');
  if (!p) return;
  wireListen(p.backdrop, text);
  p.backdrop.querySelector('[data-close-road]').addEventListener('click', p.close);
}
function roadEncounterPopup(nextM) {
  const encounter = roadEncounterFor(nextM);
  if (!encounter || S.roadEncounters[viewI]) return;
  const weather = campWeather(viewI);
  const p = openPopup('Road encounter — ' + encounter.title,
    sceneHTML(nextM.era) +
    pointsHTML([
      'Trail road encounter — invented Trail words, not a Bible event.',
      'Every choice is viable and gathers a gift.',
      'Walking on costs nothing; Scripture is never locked behind this.',
      weather.icon + ' ' + weather.name + ' · Pace: ' + paceOption().label.replace(/^\S+\s/, '') +
        ' — story texture only.'
    ], 'hint') +
    '<p class="teach">' + esc(encounter.story) + '</p>' +
    voiceRowHTML('road encounter', false) +
    '<div data-encounter-choices>' +
      encounter.choices.map((c, j) =>
        '<button class="pill choice" data-encounter-choice="' + j + '">' + esc(c.label) +
        '<small>gather +1 ' + esc(supplyLabel(c.supply, viewI).replace(/^\S+\s/, '')) + '</small></button>').join('') +
      '<div class="pill-row final-row"><button class="pill" data-encounter-walk-on>Walk on — costs nothing</button></div>' +
    '</div>');
  if (!p) return;
  wireListen(p.backdrop, encounter.title + '. ' + encounter.story + ' ' +
    encounter.choices.map(c => c.label).join('. ') + '.');
  const finish = choice => {
    if (S.roadEncounters[viewI]) return;
    S.roadEncounters[viewI] = choice ? choice.label : 'Walk on';
    chronicleAdd('encounter', 'Road encounter: ' + encounter.title + ' — ' + S.roadEncounters[viewI]);
    if (S.pendingRoadEncounter === viewI) S.pendingRoadEncounter = null;
    if (choice) {
      const key = isNewHeart(viewI) ? (NEW_HEART_SUPPLY[choice.supply] || choice.supply) : choice.supply;
      S[key]++;
    }
    save(); chrome(); render();
  };
  p.backdrop.querySelector('[data-encounter-walk-on]').addEventListener('click', () => {
    finish(null);
    p.close();
  });
  p.backdrop.querySelectorAll('[data-encounter-choice]').forEach(btn => {
    btn.addEventListener('click', () => {
      const choice = encounter.choices[Number(btn.dataset.encounterChoice)];
      finish(choice);
      const box = p.backdrop.querySelector('[data-encounter-choices]');
      box.innerHTML =
        '<p class="teach">' + esc(choice.outcome) + '</p>' +
        pointsHTML([
          'Gathered +1 ' + esc(supplyLabel(choice.supply, viewI).replace(/^\S+\s/, '')) + '.',
          'No choice was wrong, and none was punished.',
          isFamily()
            ? 'Talk together: Who could use this kind of kindness from our family this week?'
            : 'Journal prompt if you want it: Who could use this kind of kindness from you this week?'
        ]) +
        '<div class="pill-row final-row"><button class="pill primary" data-encounter-done>Keep walking →</button></div>';
      const done = box.querySelector('[data-encounter-done]');
      done.addEventListener('click', p.close);
      done.focus();
    });
  });
}

/* ---------- Trail screen ---------- */
function render() {
  chrome();
  const total = TRAIL.length;
  const m = TRAIL[viewI];
  if (!m) {
    $('#app').innerHTML =
      '<section class="card"><h2>Whole Bible complete 🎉</h2>' +
      sceneHTML(TRAIL[total - 1].era) +
      pointsHTML([
        'Grace with setbacks — the journey always continues.',
        'Genesis to Revelation — 66 books, 484 milestones walked.',
        'Arrival, not termination: Walk the Trail again starts at Creation and keeps your journal, reflections, and Chronicle — the first journey is never erased.',
        'Your Keepsake in Your data & voice gathers the whole journey\'s reflections to read, download, or print.'
      ]) +
      dots() +
      '<div class="seed-grid">' +
        (isFamily()
          ? '<h3 class="seed-heading">Remember</h3>' +
            '<button class="pill seed seed-wide" id="completeJournalBtn">◎ Family journal<small>dated entries</small></button>'
          : '') +
        '<button class="pill seed" id="completeStonesBtn">🪨 Stones<small>66 books remembered</small></button>' +
        '<button class="pill seed" id="completeChronicleBtn">📜 Chronicle<small>your private timeline</small></button>' +
        '<h3 class="seed-heading">Roads out</h3>' +
        '<button class="pill seed seed-wide" id="completeMapBtn">🗺 Era map<small>whole Bible</small></button>' +
      '</div>' +
      radarPill(TRAIL[total - 1].ref, total) +
      '<p class="hint">Keep reading in Radar for Truth — same exact BSB text.</p>' +
      pointsHTML([
        'Assistant manager Leroy: playtest report goes to Dad.',
        'What broke · confused · bored · worked · one change.'
      ]) +
      '<div class="pill-row">' +
        '<button class="pill seed" id="againBtn">↺ Walk the Trail again<small>start at Creation</small></button>' +
      '</div>' +
      '</section>';
    $('#againBtn').addEventListener('click', () => {
      /* The one intentional reset: Walk the Trail again. */
      S.i = 0; viewI = 0; S.done = []; S.reflectionGrace = {}; S.gathered = {};
      S.roadEncounters = {}; S.pendingRoadEncounter = null;
      S.remember = {}; S.exchanges = {}; S.gatheredGame = {};
      chronicleAdd('road', 'Walked the Trail again from Creation');
      S.food = 3; S.water = 3; S.wonder = 3; S.faith = 3; S.hope = 3; S.love = 3;
      save(); render(); scrollTo(0, 0);
    });
    $('#completeMapBtn').addEventListener('click', mapPopup);
    $('#completeStonesBtn').addEventListener('click', stonesPopup);
    $('#completeChronicleBtn').addEventListener('click', chroniclePopup);
    const completeJournalBtn = $('#completeJournalBtn');
    if (completeJournalBtn) completeJournalBtn.addEventListener('click', () =>
      journalPopup(TRAIL[total - 1]));
    return;
  }
  const firstWalk = (!S.done.length && S.i === 0 && viewI === 0 &&
      !Object.values(S.journal).some(t => typeof t === 'string' && t.trim()) &&
      (() => { try { return localStorage.getItem('trailFirstWalkSeen') !== '1'; } catch (e) { return true; } })())
    ? '<section class="card first-walk"><h2>New here? Walk the first minute</h2>' +
      pointsHTML([
        'First tap: ★ Start below — read Genesis 1:1 together, exact BSB, whole verse.',
        'The Trail walks the whole Bible in 10 eras. Each milestone is one stop with one whole verse; Era map shows the whole road — read anywhere, anytime.',
        'No names to set up — family mode walks as you are; names can come later.',
        'Adding family names later joins this same trail — your place and first words stay exactly where they are.',
        'Talk, choose, or write a line if you want. Nothing is wrong, nothing is punished.',
        'Save & continue moves to the next stop. One milestone and stop loses nothing.'
      ]) +
      '<div class="pill-row"><button class="pill primary" id="firstWalkBtn">★ Start — read the first verse</button>' +
      '<button class="pill" id="firstWalkDone">We know the road ✓</button></div></section>'
    : '';
  $('#app').innerHTML = firstWalk +
    '<section class="card">' +
      '<p class="ref">' + esc(m.era) + ' era · Milestone ' + (viewI - eraRange(m.era)[0] + 1) +
        ' of ' + (eraRange(m.era)[1] - eraRange(m.era)[0] + 1) + ' in this era<br>Trail ' +
        (viewI + 1) + ' of ' + total + ' · ' + esc(m.book) + ' · ' + esc(m.ref) + '</p>' +
      '<p class="hint">Next faithful step: this one stop. Walk in order here. Read anywhere, anytime — Scripture is never locked.</p>' +
      '<div class="pill-row"><button class="pill" id="readAnywhereBtn">📖 Read anywhere — Era map</button></div>' +
      '<p class="hint" data-safety-line>' + esc(safetyLine()) + '</p>' +
      '<h2>' + esc(m.title) + '</h2>' +
      dots() +
      '<div class="seed-grid">' +
        '<h3 class="seed-heading">Begin</h3>' +
        (isFamily()
          ? '<button class="pill seed seed-wide" id="rolesBtn">🧭 Family roles<small>' +
            esc(familyLeadRole().name) +
            (familyLeadName() ? ' · ' + esc(familyLeadName()) : '') +
            ' leads here</small></button>'
          : '') +
        (S.pendingRoadEncounter === viewI && roadEncounterFor(m) && !S.roadEncounters[viewI]
          ? '<button class="pill seed seed-wide" id="encounterBtn">🧭 Road encounter<small>' +
            esc(roadEncounterFor(m).title) + ' · every choice viable</small></button>'
          : '') +
        '<button class="pill seed" id="storyBtn">▲ Story<small>what happened</small></button>' +
        '<button class="pill seed" id="verseBtn">★ Verse<small>' + esc(m.ref) + ' · BSB</small></button>' +
        '<h3 class="seed-heading">' + (isFamily() ? 'Talk &amp; choose' : 'Choose') + '</h3>' +
        (isFamily()
          ? '<button class="pill seed' + (isNewHeart(viewI) ? ' seed-wide' : '') + '" id="talkBtn">💬 Talk together<small>kid + grown-up question</small></button>'
          : '') +
        '<button class="pill seed' + (!isFamily() && !isNewHeart(viewI) ? ' seed-wide' : '') + '" id="diveBtn">● Deep dive<small>choose one · none wrong</small></button>' +
        (isNewHeart(viewI)
          ? '<button class="pill seed" id="newHeartBtn">❤️ New Heart<small>' +
            (S.newHeart[viewI] ? 'heart line saved ✓ · inward turn' : 'inward turn · faith hope love') +
            '</small></button>'
          : '') +
        '<h3 class="seed-heading">Remember</h3>' +
        '<button class="pill seed' + (isReflectionMilestone(viewI) ? '' : ' seed-wide') + '" id="journalBtn">◎ ' +
          (isFamily() ? 'Family journal' : 'Journal') + '<small>' +
          (S.journal[viewI] ? 'note saved ✓' : 'write a line') + '</small></button>' +
        (isReflectionMilestone(viewI)
          ? '<button class="pill seed" id="reflectionBtn">🏕 Evening Camp<small>' +
            (S.reflectionGrace[viewI] ? 'Reflection remembered ✓ · grace gathered' : 'Reflection · remember the last four · grace') +
            '</small></button>'
          : '') +
        '<button class="pill seed" id="rememberBtn">🧠 Remember<small>' +
          (S.remember[viewI] ? 'remembered ✓ · play again' : 'one kind question · hint free') +
          '</small></button>' +
        '<button class="pill seed" id="gatherBtn">🧺 Gather<small>' +
          (S.gatheredGame[viewI] ? 'basket gathered ✓ · play again' : 'optional · no timer · no hurry') +
          '</small></button>' +
        (isEraGate(viewI)
          ? '<button class="pill seed seed-wide" id="exchangeBtn">🤝 Share and trade<small>era gate · no money, no prices</small></button>'
          : '') +
        (!isFamily()
          ? '<button class="pill seed seed-wide" id="lensBtn">🧭 Guide lens<small>' +
            (guideLens() ? esc(guideLens().label) + ' · ' + esc(guideLensPrompt(m)) : 'Shepherd · Scribe · Steward — optional') +
            '</small></button>'
          : '') +
      '</div>' +
      '<div class="pill-row milestone-nav">' +
        '<button class="pill" id="backBtn"' + (viewI === 0 ? ' disabled' : '') + '>← Back</button>' +
        '<button class="pill primary" id="nextBtn">Save &amp; continue →</button>' +
      '</div>' +
      '<p class="hint milestone-hint">' +
        (isNewHeart(viewI) ? '❤️ New Heart — the journey turns inward. ' : '') +
        'Tap one seed; Close returns you here, exactly as you left it.</p>' +
    '</section>';
  const fw = $('#firstWalkBtn');
  if (fw) fw.addEventListener('click', () => versePopup(m));
  const fwd = $('#firstWalkDone');
  if (fwd) fwd.addEventListener('click', () => {
    try { localStorage.setItem('trailFirstWalkSeen', '1'); } catch (e) {}
    render();
  });
  $('#readAnywhereBtn').addEventListener('click', mapPopup);
  $('#storyBtn').addEventListener('click', () => storyPopup(m));
  $('#verseBtn').addEventListener('click', () => versePopup(m));
  $('#diveBtn').addEventListener('click', () => deepDivePopup(m));
  $('#journalBtn').addEventListener('click', () => journalPopup(m));
  const newHeartBtn = $('#newHeartBtn');
  if (newHeartBtn) newHeartBtn.addEventListener('click', () => newHeartPopup(m));
  const talkBtn = $('#talkBtn');
  if (talkBtn) talkBtn.addEventListener('click', () => talkPopup(m));
  const rolesBtn = $('#rolesBtn');
  if (rolesBtn) rolesBtn.addEventListener('click', () => rolesPopup(m));
  const reflectionBtn = $('#reflectionBtn');
  if (reflectionBtn) reflectionBtn.addEventListener('click', () => reflectionPopup(m));
  const encounterBtn = $('#encounterBtn');
  if (encounterBtn) encounterBtn.addEventListener('click', () => roadEncounterPopup(m));
  $('#rememberBtn').addEventListener('click', () => rememberPopup(m));
  $('#gatherBtn').addEventListener('click', () => gatherPopup(m));
  const exchangeBtn = $('#exchangeBtn');
  if (exchangeBtn) exchangeBtn.addEventListener('click', () => exchangePopup(m));
  const lensBtn = $('#lensBtn');
  if (lensBtn) lensBtn.addEventListener('click', () => guideLensPopup(m));
  $('#backBtn').addEventListener('click', () => {
    /* Viewing back never overwrites saved progress. */
    viewI = Math.max(0, viewI - 1); render(); scrollTo(0, 0);
  });
  $('#nextBtn').addEventListener('click', () => {
    /* Double-tap guard (Gemini cons Dec 27, 2026): a bumpy
       car ride or a passed tablet must not skip a milestone
       the family has not read yet. One advance per 900ms. */
    const nowTap = Date.now();
    if (nowTap - (window.__trailLastAdvance || 0) < 900) return;
    window.__trailLastAdvance = nowTap;
    /* Progress advances only at or past the saved frontier.
       Re-walking an earlier milestone just moves the view —
       no road cost, no progress change. */
    let road = '';
    const wasFrontier = viewI === S.i;
    /* Frontier exact (audit Dec 25, 2026): Save & continue
       advances progress only at the saved frontier. Viewing a
       later book from the Era map and tapping continue moves
       the view only — it never skips progress past unwalked
       milestones. */
    if (viewI === S.i) {
      if (!S.done.includes(viewI)) S.done.push(viewI);
      if (viewI % 4 === 3) {
        let refilled = false;
        supplyKeys(viewI).forEach(k => { S[k]--; if (S[k] < 1) { S[k] = 3; refilled = true; } });
        road = refilled
          ? (isNewHeart(viewI)
            ? 'Faith, hope, and love ran low on the inward road — and grace refilled them. Notice whose hand it is.'
            : 'Supplies ran low on the road — and grace refilled them. Notice whose hand it is.')
          : (isNewHeart(viewI)
            ? 'The inward road cost a little faith, hope, and love. Still walking — there is no game over.'
            : 'The road cost a little of each supply. Still walking — there is no game over.');
      }
      S.i = viewI + 1;
    }
    const prevBook = m.book, prevEra = m.era;
    viewI++;
    const nextM = TRAIL[viewI];
    if (wasFrontier && nextM && nextM.era !== prevEra && roadEncounterFor(nextM) &&
        !S.roadEncounters[viewI]) {
      S.pendingRoadEncounter = viewI;
    }
    if (wasFrontier && nextM && nextM.book !== prevBook) {
      chronicleAdd('book', prevBook + ' complete — stone placed');
      save();
    }
    save(); render(); scrollTo(0, 0);
    if (nextM && nextM.book !== prevBook) {
      bookCompletePopup(prevBook, nextM, nextM.era !== prevEra ? prevEra : '', road);
    } else if (road) roadPopup(road);
  });
}

/* ---------- Header, Guide dock, Top dock ---------- */
$('#modeBtn').addEventListener('click', () => {
  if (S.mode === 'family') {
    if (!ROOT.profiles.length) { profilePopup(); return; }
    ROOT.mode = 'solo';
  } else {
    ROOT.mode = 'family';
  }
  bindState(); viewI = S.i; save(); render(); scrollTo(0, 0);
});
$('#profileBtn').addEventListener('click', () => { if (isFamily()) familyNamesPopup(); else profilePopup(); });
$('#themeBtn').addEventListener('click', () => { S.theme = S.theme === 'dark' ? 'light' : 'dark'; save(); chrome(); });
$('#boldBtn').addEventListener('click', () => { S.boldText = !S.boldText; save(); chrome(); });
$('#mapBtn').addEventListener('click', mapPopup);
$('#guideBtn').addEventListener('click', guidePopup);
/* Footer pills (Joshua Dec 27, 2026 10:20 PM screenshot):
   Scripture & Radar, Your data & voice, Make a request, and
   Offline rest behind pills. The real section body moves into
   the popup and back home on close, so backup/request actions
   and status lines keep working exactly as before. */
document.querySelectorAll('[data-footer-pill]').forEach(btn => {
  btn.addEventListener('click', () => {
    const body = document.querySelector(
      '[data-footer-body="' + btn.dataset.footerPill + '"]');
    const holder = document.getElementById('footerBodies');
    if (!body || !holder) return;
    btn.setAttribute('aria-expanded', 'true');
    const p = openPopup(btn.textContent.trim(),
      '<div data-footer-slot></div>', {
        onOpen: backdrop => {
          backdrop.querySelector('[data-footer-slot]').appendChild(body);
        },
        onClose: () => {
          holder.appendChild(body);
          btn.setAttribute('aria-expanded', 'false');
        }
      });
    if (!p) btn.setAttribute('aria-expanded', 'false');
  });
});
/* Request roads trail-v27 (Joshua Dec 26, 2026 ~12:20 PM):
   no-account copy starter first, GitHub issue forms
   second; privacy point in Guide topic and footer. */
(function setupRequestCopy() {
  const btn = document.getElementById('requestCopyBtn');
  const status = document.getElementById('requestCopyStatus');
  if (!btn) return;
  const noteBox = document.getElementById('requestNote');
  const noteClear = document.getElementById('requestNoteClear');
  try {
    const savedNote = localStorage.getItem('trailRequestNote');
    if (noteBox && savedNote) noteBox.value = savedNote;
    if (savedNote && status && navigator.onLine) status.textContent =
      'You have a saved request note from offline — Copy request starter carries it now that you are back online.';
  } catch (e) {}
  if (noteBox) noteBox.addEventListener('input', () => {
    try {
      if (noteBox.value.trim()) localStorage.setItem('trailRequestNote', noteBox.value);
      else localStorage.removeItem('trailRequestNote');
    } catch (e) {}
    if (status) status.textContent = noteBox.value.trim()
      ? 'Note saved on this device \u2713 — it rides the copied starter when you are back online; copying other things cannot lose it.'
      : '';
  });
  if (noteClear) noteClear.addEventListener('click', () => {
    if (noteBox) noteBox.value = '';
    try { localStorage.removeItem('trailRequestNote'); } catch (e) {}
    if (status) status.textContent = 'Saved request note cleared.';
  });
  addEventListener('online', () => {
    try {
      if (status && localStorage.getItem('trailRequestNote')) status.textContent =
        'Back online \u2713 — your saved request note is ready: Copy request starter carries it.';
    } catch (e) {}
  });
  const starterBase = 'Adventure Bible Trail request\n' +
    'Trail: https://joshuaslovegrove.github.io/Adventure-Bible-Trail-/\n' +
    'Kind: idea / problem / question\n' +
    'Book and milestone:\n' +
    'Phone or computer:\n' +
    'What happened, or what I wish for:';
  btn.addEventListener('click', async () => {
    const note = noteBox && noteBox.value.trim() ? '\n' + noteBox.value.trim() : '';
    const starter = starterBase + note;
    try {
      await navigator.clipboard.writeText(starter);
      if (status) status.textContent =
        'Copied \u2713 — fill it in and paste it wherever you can reach Joshua; the starter carries the Trail link.';
    } catch (e) {
      if (status) status.textContent = starter;
    }
  });
})();
/* Backup road (Gemini review Dec 27, 2026): progress and
   journals lived only on this device with no way out.
   Export writes one plain file the family keeps; import
   restores it after a plain confirm. Anyone with the file
   can read it — named in Guide and footer. */
(function setupBackup() {
  const exp = document.getElementById('backupExportBtn');
  const imp = document.getElementById('backupImportBtn');
  const file = document.getElementById('backupFile');
  const status = document.getElementById('backupStatus');
  const copyLink = document.getElementById('copyTrailLinkBtn');
  if (copyLink) copyLink.addEventListener('click', async () => {
    const url = 'https://joshuaslovegrove.github.io/Adventure-Bible-Trail-/';
    try { await navigator.clipboard.writeText(url);
      if (status) status.textContent = 'Trail link copied \u2713 — paste it instead of typing it; the trailing hyphen is part of the address.';
    } catch (e) { if (status) status.textContent = url; }
  });
  if (!exp || !imp || !file) return;
  const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0));
  /* trail-v42: a passphrase copied from a notes app can carry
     invisible baggage — trailing spaces, non-breaking spaces,
     smart quotes, zero-width characters. Clean those the same
     way at export and import, so the same password opens.
     Inner spaces and real characters stay exactly as typed. */
  function cleanPassphrase(pw) {
    return String(pw == null ? '' : pw)
      .replace(/[\u200B-\u200D\uFEFF]/g, '')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/^[\s\u00A0]+|[\s\u00A0]+$/g, '');
  }
  async function deriveKey(password, salt) {
    const base = await crypto.subtle.importKey('raw',
      new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    return crypto.subtle.deriveKey(
      {name: 'PBKDF2', salt, iterations: 310000, hash: 'SHA-256'},
      base, {name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']);
  }
  function wireShowPass(root) {
    const btn = root.querySelector('[data-show-pass]');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const show = btn.getAttribute('aria-pressed') !== 'true';
      btn.setAttribute('aria-pressed', show ? 'true' : 'false');
      btn.textContent = show ? 'Hide password' : 'Show password';
      root.querySelectorAll('input[type="password"], input[data-pass-shown]')
        .forEach(i => { i.type = show ? 'text' : 'password';
          if (show) i.setAttribute('data-pass-shown', ''); });
    });
  }
  function stripWords(state) {
    const c = cleanState(JSON.parse(JSON.stringify(state)));
    c.journal = {}; c.reflections = {}; c.familyJournal = [];
    c.togetherWhy = {}; c.chronicle = [];
    c.talkWho = {}; c.reflectionWho = {}; c.journalWho = {}; c.newHeartWho = {}; c.anchors = {};
    return c;
  }
  function payloadFor(scope) {
    save();
    const root = scope === 'progress'
      ? {mode: ROOT.mode, theme: ROOT.theme, boldText: ROOT.boldText, family: stripWords(ROOT.family),
         profiles: ROOT.profiles.map(x => ({id: x.id, name: x.name, state: stripWords(x.state)})),
         activeProfile: ROOT.activeProfile}
      : ROOT;
    return {app: 'adventure-bible-trail', kind: 'trail-backup', scope,
      exportedAt: new Date().toISOString(), version: TRAIL_VERSION,
      about: 'Adventure Bible Trail backup. Plain file: progress and journal words inside can be read by anyone holding it. Restore road: open the Trail, footer Your data & voice, Import backup, pick this file. Scripture in the Trail is exact BSB quoted whole; journal words are the walker\'s own; prompts are Trail words, not Scripture. No account or password opens this plain file.',
      root};
  }
  function download(obj, name, msg) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], {type: 'application/json'});
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    try { localStorage.setItem('trailLastBackup', new Date().toISOString().slice(0, 10)); } catch (e) {}
    if (status) status.textContent = msg + ' File: ' + name +
      (new Date().getFullYear() < 2024
        ? ' Note: this device\'s clock looks wrong, so the date in the file name may be off — the backup itself is still good.'
        : '');
  }
  /* Filename collisions (Gemini cons Dec 27, 2026): date,
     time, and whose trail — two kids' devices or a solo and
     family export in one Downloads folder stay tellable. */
  const stamp = () => {
    const t = new Date();
    const pad = n => String(n).padStart(2, '0');
    const who = ROOT.mode === 'solo' && activeProfile()
      ? activeProfile().name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'solo'
      : 'family';
    return t.getFullYear() + '-' + pad(t.getMonth() + 1) + '-' + pad(t.getDate()) +
      '-' + pad(t.getHours()) + pad(t.getMinutes()) + '-' + who;
  };
  exp.addEventListener('click', () => {
    const p = openPopup('Export backup — pick one',
      pointsHTML([
        'Full backup: progress and journal words, plain file — anyone with it can read it.',
        'Encrypted backup: same words, locked with a password only you know. No reset road.',
        'Progress only: where you have walked, no journal words — safe to share a checkpoint.'
      ]) +
      '<div class="pill-row final-row">' +
      '<button class="pill" data-exp-full>Full backup</button>' +
      '<button class="pill primary" data-exp-enc>Encrypted backup</button>' +
      '<button class="pill" data-exp-prog>Progress only</button></div>');
    if (!p) return;
    p.backdrop.querySelector('[data-exp-full]').addEventListener('click', () => {
      download(payloadFor('full'), 'adventure-bible-trail-backup-' + stamp() + '.json',
        'Backup saved \u2713 — keep the file somewhere private; anyone with it can read the journal.');
      p.close();
    });
    p.backdrop.querySelector('[data-exp-prog]').addEventListener('click', () => {
      download(payloadFor('progress'), 'adventure-bible-trail-progress-' + stamp() + '.json',
        'Progress saved \u2713 — no journal words in this file.');
      p.close();
    });
    p.backdrop.querySelector('[data-exp-enc]').addEventListener('click', () => {
      p.close();
      const q = openPopup('Encrypted backup',
        pointsHTML([
          'Pick a password you will remember — without it, nobody can open this file, not even the Trail.',
          'There is no reset road. Keep the password apart from the file.',
          'Write the password on paper kept apart from the file — a forgotten password loses this backup for good.',
          'A second Progress only export keeps your place shareable even if this password is lost.',
          'Copied the password from a notes app? Extra spaces at the ends and curly quotes are cleaned the same way here and at import, so invisible characters do not lock you out.',
          'This is a backup password, not a site login — if the browser offers to save a password for github.io, decline; a saved site password filled in here would lock you out.'
        ]) +
        '<label>Backup password <input type="password" name="trail-backup-passphrase" data-enc-pass autocomplete="off" data-1p-ignore data-lpignore="true"></label>' +
        '<label>Backup password again <input type="password" name="trail-backup-passphrase-again" data-enc-pass2 autocomplete="off" data-1p-ignore data-lpignore="true"></label>' +
        '<div class="pill-row"><button class="pill" type="button" data-show-pass aria-pressed="false">Show password</button></div>' +
        '<p class="hint" data-enc-status role="status"></p>' +
        '<div class="pill-row final-row"><button class="pill primary" data-enc-go>Save encrypted backup</button></div>');
      if (!q) return;
      wireShowPass(q.backdrop);
      q.backdrop.querySelector('[data-enc-go]').addEventListener('click', async () => {
        const pw = cleanPassphrase(q.backdrop.querySelector('[data-enc-pass]').value);
        const pw2 = cleanPassphrase(q.backdrop.querySelector('[data-enc-pass2]').value);
        const st = q.backdrop.querySelector('[data-enc-status]');
        if (!pw || pw !== pw2) { st.textContent = 'Passwords do not match — nothing saved yet.'; return; }
        try {
          const salt = crypto.getRandomValues(new Uint8Array(16));
          const iv = crypto.getRandomValues(new Uint8Array(12));
          const key = await deriveKey(pw, salt);
          const cipher = await crypto.subtle.encrypt({name: 'AES-GCM', iv}, key,
            new TextEncoder().encode(JSON.stringify(payloadFor('full'))));
          download({app: 'adventure-bible-trail', kind: 'trail-backup-encrypted',
            about: 'Adventure Bible Trail encrypted backup. Only the backup password opens it; there is no reset road. Restore: open the Trail, footer Your data & voice, Import backup. Format published in the repo README; scripts/decrypt-backup.mjs opens it outside the Trail.',
            exportedAt: new Date().toISOString(),
            kdf: 'PBKDF2-SHA256-310000', cipher: 'AES-GCM-256',
            salt: b64(salt), iv: b64(iv), data: b64(cipher)},
            'adventure-bible-trail-backup-encrypted-' + stamp() + '.json',
            'Encrypted backup saved \u2713 — only your password opens it. Keep password and file apart.');
          q.close();
        } catch (e) { st.textContent = 'Encryption is not available in this browser — use Full backup instead.'; }
      });
    });
  });
  /* Meta outside-proof Dec 27, 2026: preview before commit,
     undo after, identity and deletion rules named. Names match
     ignoring case and extra spaces; different spellings (Mom /
     Mum) stay separate names — never guessed together. Merge
     never uses the clock to choose words, so a wrong clock
     cannot overwrite. Keeping both means an old backup brings
     back notes or names deleted here — delete again after the
     merge, or use Replace; that tension is named, not hidden. */
  const nameKey = n => String(n || '').trim().toLowerCase().replace(/\s+/g, ' ');
  function mergePreviewLines(root) {
    const incoming = (Array.isArray(root.profiles) ? root.profiles : [])
      .filter(x => x && typeof x.name === 'string' && x.name.trim());
    const diffNotes = (a, b) => {
      let n = 0;
      for (const k of ['journal', 'reflections']) {
        const A = (a && a[k]) || {}, B = (b && b[k]) || {};
        for (const key of Object.keys(B))
          if (typeof A[key] === 'string' && typeof B[key] === 'string' &&
              A[key].trim() && B[key].trim() && A[key] !== B[key] &&
              !A[key].includes(B[key].trim())) n++;
      }
      return n;
    };
    let keptBoth = diffNotes(ROOT.family, root.family);
    const merged = [], added = [];
    for (const inc of incoming) {
      const mine = ROOT.profiles.find(x => nameKey(x.name) === nameKey(inc.name));
      if (mine) { keptBoth += diffNotes(mine.state, inc.state); merged.push(inc.name.trim()); }
      else added.push(inc.name.trim());
    }
    return [
      'Merge preview — nothing has changed yet:',
      'Kept both: ' + keptBoth + ' note' + (keptBoth === 1 ? '' : 's') +
        ' written differently on the two devices will stand together, labeled also written on the other device.',
      merged.length ? 'Names merging into their same name here: ' + merged.join(', ') + '.' : 'No solo name collides.',
      added.length ? 'Names that will be added: ' + added.join(', ') + '.' : 'No new solo names will be added.',
      'Progress keeps the further walk from either side. The clock never chooses words, so a wrong clock cannot overwrite newer words.',
      'Keeping both also means notes or names deleted here can return from an old backup — delete again after merging, or choose Replace.',
      'After merging, an Undo this import road can put this device back exactly as it was. Undo lives until used or the next import replaces it; walking further first makes undo ask, since new steps would roll back too.'
    ];
  }
  function stashUndo() {
    try { localStorage.setItem('trailPreImportUndo',
      JSON.stringify({at: new Date().toISOString(), root: ROOT})); } catch (e) {}
  }
  /* Meta outward Dec 27, 2026: undo scope named and guarded.
     Undo lives until used or the next import replaces it; if
     the family walked further after importing, undo asks
     first because those new steps would roll back too. */
  function markUndoPostState() {
    try {
      const rec = JSON.parse(localStorage.getItem('trailPreImportUndo') || 'null');
      if (rec) { rec.post = JSON.stringify(ROOT);
        localStorage.setItem('trailPreImportUndo', JSON.stringify(rec)); }
    } catch (e) {}
  }
  function undoWouldRollBackNewSteps() {
    try {
      const rec = JSON.parse(localStorage.getItem('trailPreImportUndo') || 'null');
      return !!(rec && rec.post && rec.post !== JSON.stringify(ROOT));
    } catch (e) { return false; }
  }
  function undoImport() {
    try {
      const raw = localStorage.getItem('trailPreImportUndo');
      if (!raw) return false;
      const rec = JSON.parse(raw);
      if (!rec || !rec.root || typeof rec.root !== 'object') return false;
      ROOT = rec.root;
      ROOT.family = cleanState(ROOT.family);
      if (!Array.isArray(ROOT.profiles)) ROOT.profiles = [];
      ROOT.profiles = ROOT.profiles.filter(p => p && typeof p.name === 'string' && p.name.trim())
        .map((p, j) => ({id: String(p.id || ('p' + (j + 1))), name: p.name.trim().slice(0, 24), state: cleanState(p.state)}));
      if (!ROOT.profiles.some(x => x.id === ROOT.activeProfile))
        ROOT.activeProfile = ROOT.profiles.length ? ROOT.profiles[0].id : null;
      bindState(); viewI = S.i; forceNextSave = true; save(); render(); scrollTo(0, 0);
      localStorage.removeItem('trailPreImportUndo');
      return true;
    } catch (e) { return false; }
  }
  function applyRoot(root, merge) {
    stashUndo();
    const incomingProfiles = (Array.isArray(root.profiles) ? root.profiles : [])
      .filter(x => x && typeof x.name === 'string' && x.name.trim())
      .map((x, j) => ({id: String(x.id || ('p' + (j + 1))), name: x.name.trim().slice(0, 24), state: cleanState(x.state)}));
    if (merge) {
      /* Meta proof Dec 27, 2026: every merge resolution is
         visible in plain words — kept both, added, further
         progress — never a quiet choice. */
      const diffNotes = (a, b) => {
        let n = 0;
        for (const k of ['journal', 'reflections']) {
          const A = (a && a[k]) || {}, B = (b && b[k]) || {};
          for (const key of Object.keys(B))
            if (typeof A[key] === 'string' && typeof B[key] === 'string' &&
                A[key].trim() && B[key].trim() && A[key] !== B[key] &&
                !A[key].includes(B[key].trim())) n++;
        }
        return n;
      };
      let keptBoth = diffNotes(ROOT.family, root.family);
      const namesMerged = [], namesAdded = [];
      for (const inc of incomingProfiles) {
        const mine = ROOT.profiles.find(x => x.name.toLowerCase() === inc.name.toLowerCase());
        if (mine) { keptBoth += diffNotes(mine.state, inc.state); namesMerged.push(inc.name); }
        else namesAdded.push(inc.name);
      }
      window.__trailMergeReport = [
        'Kept both: ' + keptBoth + ' note' + (keptBoth === 1 ? '' : 's') +
          ' written differently on the two devices stand together, labeled also written on the other device.',
        namesMerged.length ? 'Names merged into their same name here: ' + namesMerged.join(', ') + '.' : 'No solo name collided.',
        namesAdded.length ? 'Names added from the backup: ' + namesAdded.join(', ') + '.' : 'No new solo names were added.',
        'Progress kept the further walk from either side; journal words from both sides are kept — nothing was quietly chosen away.'
      ];
      ROOT.family = mergeState(ROOT.family, root.family);
      for (const inc of incomingProfiles) {
        const mine = ROOT.profiles.find(x => x.name.toLowerCase() === inc.name.toLowerCase());
        if (mine) mine.state = mergeState(mine.state, inc.state);
        else ROOT.profiles.push(inc);
      }
    } else {
      ROOT = {mode: root.mode === 'solo' ? 'solo' : 'family',
        theme: root.theme === 'light' ? 'light' : 'dark',
        boldText: root.boldText !== false,
        family: cleanState(root.family), profiles: incomingProfiles,
        activeProfile: root.activeProfile || null};
    }
    if (!ROOT.profiles.some(x => x.id === ROOT.activeProfile)) {
      ROOT.activeProfile = ROOT.profiles.length ? ROOT.profiles[0].id : null;
    }
    if (ROOT.mode === 'solo' && !ROOT.profiles.length) ROOT.mode = 'family';
    bindState(); viewI = S.i;
    if (!merge) forceNextSave = true;
    save(); markUndoPostState(); render(); scrollTo(0, 0);
  }
  function confirmRestore(data) {
    const root = data && data.app === 'adventure-bible-trail' && data.root && typeof data.root === 'object'
      ? data.root : null;
    if (!root || (!root.family && !Array.isArray(root.profiles))) {
      pendingTest = false;
      if (status) status.textContent = 'That file is not a Trail backup, or it is damaged — nothing was changed.';
      return;
    }
    const names = Array.isArray(root.profiles) ? root.profiles.length : 0;
    const when = typeof data.exportedAt === 'string' ? data.exportedAt.slice(0, 10) : 'unknown date';
    if (pendingTest) {
      pendingTest = false;
      const fam = root.family || {};
      const words = fam.journal ? Object.keys(fam.journal).length : 0;
      const p = openPopup('Backup test passed \u2713',
        pointsHTML([
          'This file opens cleanly: backup from ' + when + ' · ' + names +
            ' solo name' + (names === 1 ? '' : 's') + ' plus the family trail' +
            (data.scope === 'progress' ? ' · progress only, no journal words' : '') + '.',
          'Family journal notes inside: ' + words + '. Milestones walked: ' +
            ((fam.done || []).length) + '.',
          'Nothing on this device was changed — this was only a test.',
          'Test limit, plainly: this proves the file opens here today. It cannot prove the password will be remembered, the file found in two years, or another browser restores it the same — keep the password apart from the file and test again now and then.'
        ]) +
        '<div class="pill-row final-row"><button class="pill primary" data-test-ok>Good — keep walking</button></div>',
        {onOpen: (bd, close) => bd.querySelector('[data-test-ok]').addEventListener('click', close)});
      try { localStorage.setItem('trailBackupTested', new Date().toISOString().slice(0, 10)); } catch (e) {}
      if (status) status.textContent = 'Backup test passed \u2713 — file opens cleanly; nothing was changed.';
      return;
    }
    const p = openPopup('Restore this backup?',
      pointsHTML([
        'Backup from ' + when + ' · ' + names + ' solo name' + (names === 1 ? '' : 's') + ' plus the family trail' +
          (data.scope === 'progress' ? ' · progress only, no journal words' : '') + '.',
        'Merge combines this backup with this device — words and progress from both sides are kept.',
        'Replace swaps this device to the backup alone.',
        'Export a backup first if this device holds words you want to keep.',
        'An older backup merged in cannot overwrite newer words here — differing notes keep both, labeled.'
      ].concat(mergePreviewLines(root))) +
      '<div class="pill-row final-row"><button class="pill" data-backup-keep>Keep this device as is</button>' +
      '<button class="pill primary" data-backup-merge>Merge both</button>' +
      '<button class="pill" data-backup-restore>Replace with backup</button></div>');
    if (!p) return;
    p.backdrop.querySelector('[data-backup-keep]').addEventListener('click', p.close);
    p.backdrop.querySelector('[data-backup-merge]').addEventListener('click', () => {
      applyRoot(root, true); p.close();
      if (status) status.textContent = 'Merged \u2713 — words and progress from both devices are on this trail.';
      if (window.__trailMergeReport) {
        const report = window.__trailMergeReport; window.__trailMergeReport = null;
        openPopup('Merge done — what was kept', pointsHTML(report) +
          '<div class="pill-row final-row"><button class="pill" data-merge-undo>Undo this import</button>' +
          '<button class="pill primary" data-merge-ok>Good — keep walking</button></div>',
          {onOpen: (bd, close) => {
            bd.querySelector('[data-merge-ok]').addEventListener('click', close);
            bd.querySelector('[data-merge-undo]').addEventListener('click', () => {
              close();
              const doUndo = () => { if (status) status.textContent = undoImport()
                ? 'Import undone \u2713 — this device is back exactly as it was before.'
                : 'Undo copy not found — nothing was changed by trying.'; };
              if (!undoWouldRollBackNewSteps()) { doUndo(); return; }
              const q = openPopup('Undo would roll back new steps',
                pointsHTML([
                  'You walked or wrote after this import.',
                  'Undo restores the exact pre-import device, so those new steps and words would roll back too.',
                  'Export a backup first if you want to keep them.'
                ]) +
                '<div class="pill-row final-row"><button class="pill primary" data-undo-no>Keep walking as is</button>' +
                '<button class="pill" data-undo-yes>Yes, undo anyway</button></div>');
              if (!q) return;
              q.backdrop.querySelector('[data-undo-no]').addEventListener('click', q.close);
              q.backdrop.querySelector('[data-undo-yes]').addEventListener('click', () => { q.close(); doUndo(); });
            });
          }});
      }
    });
    p.backdrop.querySelector('[data-backup-restore]').addEventListener('click', () => {
      p.close();
      const q = openPopup('Replace everything here?',
        pointsHTML([
          'Replace wipes this device\'s trail and journal words that are not in the backup.',
          'Merge both keeps words from both sides — it is the safer road for two devices.',
          'Export a backup first if this device holds words you want to keep.'
        ]) +
        '<div class="pill-row final-row"><button class="pill primary" data-replace-no>Keep this device as is</button>' +
        '<button class="pill" data-replace-yes>Yes, replace everything</button></div>');
      if (!q) return;
      q.backdrop.querySelector('[data-replace-no]').addEventListener('click', q.close);
      q.backdrop.querySelector('[data-replace-yes]').addEventListener('click', () => {
        applyRoot(root, false); q.close();
        if (status) status.textContent = 'Backup restored \u2713 — welcome back to the trail.';
      });
    });
  }
  let pendingTest = false;
  imp.addEventListener('click', () => { pendingTest = false; file.click(); });
  const testBtn = document.getElementById('backupTestBtn');
  if (testBtn) testBtn.addEventListener('click', () => { pendingTest = true; file.click(); });
  const undoBtn = document.getElementById('backupUndoBtn');
  if (undoBtn) undoBtn.addEventListener('click', () => {
    const doUndo = () => { if (status) status.textContent = undoImport()
      ? 'Import undone \u2713 — this device is back exactly as it was before.'
      : 'No undo copy stands here — nothing was changed by trying. Undo lives until used or the next import replaces it.'; };
    if (!undoWouldRollBackNewSteps()) { doUndo(); return; }
    const q = openPopup('Undo would roll back new steps',
      pointsHTML([
        'You walked or wrote after this import.',
        'Undo restores the exact pre-import device, so those new steps and words would roll back too.',
        'Export a backup first if you want to keep them.'
      ]) +
      '<div class="pill-row final-row"><button class="pill primary" data-undo-no>Keep walking as is</button>' +
      '<button class="pill" data-undo-yes>Yes, undo anyway</button></div>');
    if (!q) return;
    q.backdrop.querySelector('[data-undo-no]').addEventListener('click', q.close);
    q.backdrop.querySelector('[data-undo-yes]').addEventListener('click', () => { q.close(); doUndo(); });
  });
  file.addEventListener('change', async () => {
    const f = file.files && file.files[0]; file.value = '';
    if (f && f.size > 8388608) {
      if (status) status.textContent = 'That file is far larger than any Trail backup — refused untouched. Nothing was changed.';
      return;
    }
    const wasTest = pendingTest;
    if (!f) return;
    let data = null;
    const rawText = await f.text();
    if (!rawText.trim()) {
      if (status) status.textContent = (wasTest ? 'Backup test failed — ' : '') + 'That backup file is empty — damaged or unfinished download. Nothing was changed; export or download it again.';
      return;
    }
    try { data = JSON.parse(rawText); } catch (e) {
      if (status) status.textContent = (wasTest ? 'Backup test failed — ' : '') + 'That file is damaged or unfinished — it is not readable backup text. Nothing was changed; a fresh export or download is the road.';
      return;
    }
    if (data && data.kind === 'trail-backup-encrypted' &&
        !(typeof data.salt === 'string' && typeof data.iv === 'string' &&
          typeof data.data === 'string' && data.data.length > 40)) {
      if (status) status.textContent = (wasTest ? 'Backup test failed — ' : '') + 'That encrypted backup is damaged or unfinished — pieces are missing, so no password can open it. Nothing was changed.';
      return;
    }
    if (data && data.kind === 'trail-backup-encrypted') {
      const q = openPopup('Encrypted backup',
        pointsHTML(['This backup is locked. Enter its password to open it — nothing changes until you confirm the restore.', 'This is a backup password, not a site login — if the browser fills a saved site password here, clear it and type the backup password.', 'Pasted from a notes app? Extra spaces at the ends and curly quotes are cleaned for you — invisible characters will not cause a wrong-password error. Use Show password to check what stands here.']) +
        '<label>Backup password <input type="password" name="trail-backup-passphrase" data-dec-pass autocomplete="off" data-1p-ignore data-lpignore="true"></label>' +
        '<div class="pill-row"><button class="pill" type="button" data-show-pass aria-pressed="false">Show password</button></div>' +
        '<p class="hint" data-dec-status role="status"></p>' +
        '<div class="pill-row final-row"><button class="pill primary" data-dec-go>Unlock backup</button></div>');
      if (!q) return;
      wireShowPass(q.backdrop);
      q.backdrop.querySelector('[data-dec-go]').addEventListener('click', async () => {
        const st = q.backdrop.querySelector('[data-dec-status]');
        try {
          const rawPw = q.backdrop.querySelector('[data-dec-pass]').value;
          let plain;
          try {
            const key = await deriveKey(cleanPassphrase(rawPw), unb64(data.salt));
            plain = await crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64(data.iv)}, key, unb64(data.data));
          } catch (e1) {
            /* Older backups may carry the uncleaned password
               exactly as typed — try it as-is before refusing. */
            if (cleanPassphrase(rawPw) === rawPw) throw e1;
            const key2 = await deriveKey(rawPw, unb64(data.salt));
            plain = await crypto.subtle.decrypt({name: 'AES-GCM', iv: unb64(data.iv)}, key2, unb64(data.data));
          }
          const inner = JSON.parse(new TextDecoder().decode(plain));
          q.close(); confirmRestore(inner);
        } catch (e) { st.textContent = 'That password did not open this backup — check it and try again; trying never harms the file, and nothing was changed. If the right password still fails, the file itself is damaged.'; }
      });
      return;
    }
    confirmRestore(data);
  });
  const fresh = document.getElementById('startFreshBtn');
  if (fresh) fresh.addEventListener('click', () => {
    const p = openPopup('Start fresh on this device?',
      pointsHTML([
        'This clears the family trail, every solo name, and every journal word on this device.',
        'Nothing here can be brought back unless you exported a backup first.',
        'Handing a shared device on? Export a backup, then start fresh.'
      ]) +
      '<div class="pill-row final-row"><button class="pill primary" data-fresh-no>Keep this trail</button>' +
      '<button class="pill" data-fresh-yes>Yes, clear this device</button></div>');
    if (!p) return;
    p.backdrop.querySelector('[data-fresh-no]').addEventListener('click', p.close);
    p.backdrop.querySelector('[data-fresh-yes]').addEventListener('click', () => {
      ROOT = {mode: 'family', theme: ROOT.theme, boldText: ROOT.boldText, family: freshState(),
        profiles: [], activeProfile: null};
      bindState(); viewI = S.i; forceNextSave = true; save(); render(); scrollTo(0, 0);
      p.close();
      if (status) status.textContent = 'Fresh trail \u2713 — this device is cleared and ready.';
    });
  });
  try {
    const sizeEl = document.getElementById('trailStorageSize');
    if (sizeEl) {
      const kb = Math.max(1, Math.round(JSON.stringify(ROOT).length / 1024));
      sizeEl.textContent = 'Saved on this device: about ' + kb + ' KB. ' +
        'Journal words are what grow over 484 milestones — browsers allow only a few MB here, so Export backup now and then keeps a copy outside that limit.';
    }
    const last = localStorage.getItem('trailLastBackup');
    if (last && status && !status.textContent) {
      const when = Date.parse(last);
      const clockOff = !when || when > Date.now() + 86400000 ||
        new Date(when).getFullYear() < 2024;
      status.textContent = clockOff
        ? 'Last backup date here looks off (' + last + ') — this device\'s clock may be wrong. The backup file itself is still good; check the clock, then export again so dates tell the truth.'
        : 'Last backup exported on this device: ' + last + '.';
    }
  } catch (e) {}
})();
$('#topBtn').addEventListener('click', () => scrollTo({top: 0, behavior: 'smooth'}));
addEventListener('scroll', () => { $('#topDock').hidden = scrollY <= 600; }, {passive: true});

function saveReturnPopup(milestone) {
  const kind = openSeedKind;
  try {
    if (kind) {
      const rec = JSON.stringify({kind, milestone, ts: Date.now()});
      sessionStorage.setItem('trailReturnPopup', rec);
      localStorage.setItem('trailReturnPopup', rec);
    } else {
      sessionStorage.removeItem('trailReturnPopup');
      localStorage.removeItem('trailReturnPopup');
    }
  } catch (e) {}
}
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a.radar-link');
  if (!a) return;
  try { sessionStorage.setItem('trailReturnScroll', String(scrollY)); } catch (err) {}
  /* Save popup state at tap time, synchronously — pagehide
     alone was not enough on Joshua's phone. The pill carries
     its exact milestone (0-based; milestone 1 is index 0). */
  const ms = Number(a.dataset.milestone);
  if (a.dataset.popup && Number.isInteger(ms)) {
    openSeedKind = a.dataset.popup;
    saveReturnPopup(ms);
  } else if (openSeedKind) {
    saveReturnPopup(viewI);
  }
  /* Instant feedback: the tap answers at once, even while the
     next app commits — no frozen Verse popup, no double tap. */
  if (a.dataset.opening) { e.preventDefault(); return; }
  a.dataset.opening = '1';
  a.setAttribute('aria-busy', 'true');
  const small = a.querySelector('small');
  if (small) small.textContent = 'Opening Radar…';
});
/* Preserve popup state across the Radar road: leaving with the
   Verse popup open returns to that same Verse popup, reopened
   instantly on landing — never a hang, then a closed popup. */
addEventListener('pagehide', () => {
  stopVoice();
  try { sessionStorage.setItem('trailReturnScroll', String(scrollY)); } catch (e) {}
  saveReturnPopup(viewI);
});
addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { stopVoice(); saveReturnPopup(viewI); }
});
addEventListener('pageshow', e => {
  if (!e.persisted) return;
  try {
    sessionStorage.removeItem('trailReturnPopup');
    localStorage.removeItem('trailReturnPopup');
  } catch (err) {}
  /* bfcache return: popup is still standing as left. Just
     unstick the Opening feedback so the pill is live again. */
  document.querySelectorAll('a.radar-link[data-opening]').forEach(a => {
    delete a.dataset.opening;
    a.removeAttribute('aria-busy');
    const small = a.querySelector('small');
    if (small) small.textContent =
      'opens in Kid mode with focus guard · Back to Trail pill returns here';
  });
});
render();
if (window.__trailReturnScroll) scrollTo(0, window.__trailReturnScroll);
/* Fresh return load (?milestone=N&popup=verse from Radar's
   Back pill): reopen the Verse popup synchronously, before
   first paint settles — same milestone, same popup, no hang.
   The URL popup flag is the primary road; session/local
   storage (saved at tap time, recent only) is the fallback
   for older links. Milestone 0 is a true milestone. */
try {
  let wantVerse = window.__trailReturnPopup === 'verse';
  if (!wantVerse) {
    for (const store of [sessionStorage, localStorage]) {
      try {
        const rec = JSON.parse(store.getItem('trailReturnPopup') || 'null');
        if (rec && rec.kind === 'verse' && rec.milestone === viewI &&
            (!rec.ts || Date.now() - rec.ts < 2 * 60 * 60 * 1000)) {
          wantVerse = true; break;
        }
      } catch (e) {}
    }
  }
  if (wantVerse && TRAIL[viewI]) {
    versePopup(TRAIL[viewI], true);
  }
  sessionStorage.removeItem('trailReturnPopup');
  localStorage.removeItem('trailReturnPopup');
} catch (e) {}
/* Warm Radar's shell only when idle, so the prefetch never
   competes with this page's own return landing. */
(function prefetchRadarWhenIdle() {
  const go = () => {
    const l = document.createElement('link');
    l.rel = 'prefetch'; l.as = 'document';
    l.href = 'https://joshuaslovegrove.github.io/Radar-for-Truth/';
    document.head.appendChild(l);
  };
  if ('requestIdleCallback' in window) requestIdleCallback(go, {timeout: 3000});
  else addEventListener('load', () => setTimeout(go, 800), {once: true});
})();
if ('serviceWorker' in navigator) {
  /* Update lag guard (Gemini cons Dec 27, 2026): check for a
     new version on load and when returning online, and offer
     Refresh in a banner instead of silently waiting for a
     second reload. Saved place and journal are untouched. */
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(reg => {
    const check = () => { try { reg.update(); } catch (e) {} };
    check();
    addEventListener('online', check);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') check();
    });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    const bar = document.getElementById('updateBanner');
    if (bar) bar.hidden = false;
  });
}
/* Refresh/Later wire whether or not this browser offers a
   service worker — the banner must never be a dead end. */
{
  const refreshBtn = document.getElementById('updateRefreshBtn');
  if (refreshBtn) refreshBtn.addEventListener('click', () => {
    /* Notes autosave on input; still, never reload under an
       open writing window without asking (Gemini cons). */
    document.querySelectorAll('textarea').forEach(t =>
      t.dispatchEvent(new Event('input', {bubbles: true})));
    const writing = document.querySelector('.popup textarea, .popup input');
    if (!writing) { location.reload(); return; }
    if (stack.length >= 2) {
      const bar = document.getElementById('updateBanner');
      if (bar) bar.firstChild.textContent =
        'Trail updated — close this writing window first (your note saves as you write), then tap Refresh. ';
      return;
    }
    const p = openPopup('Refresh now?',
      pointsHTML([
        'A writing window is open.',
        'Journal and reflection notes save on this device as you write, so your words stay.',
        'Names or passwords half-typed in a box would not stay.',
        'Keep writing, or refresh now — your place and journal stay either way.'
      ]) +
      '<div class="pill-row final-row"><button class="pill primary" data-refresh-no>Keep writing</button>' +
      '<button class="pill" data-refresh-yes>Refresh now</button></div>');
    if (!p) return;
    p.backdrop.querySelector('[data-refresh-no]').addEventListener('click', p.close);
    p.backdrop.querySelector('[data-refresh-yes]').addEventListener('click', () => location.reload());
  });
  const laterBtn = document.getElementById('updateLaterBtn');
  if (laterBtn) laterBtn.addEventListener('click', () => {
    const bar = document.getElementById('updateBanner');
    if (bar) {
      /* Declining Refresh is safe: this tab keeps walking on
         the version it loaded — every seed, era, and verse in
         this sitting stays that one consistent version. The
         new version waits for the next Refresh or visit. */
      bar.firstChild.textContent =
        'Trail updated — this tab keeps walking on the version it loaded, all of one piece. Refresh when the sitting ends; place and journal stay. ';
      laterBtn.hidden = true;
    }
  });
}
/* Ask the browser to keep Trail data (eviction guard,
   Gemini cons Dec 27, 2026): best-effort only, browsers
   may still clear it — backup export stays the sure road. */
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}

/* Keyboard-range pills: measure keyboard-covered
   layout height via visualViewport -> --kb-inset.
   Zero when layout already resized. Focused inputs
   scroll into view; popup primary pills stick. */
(function keyboardRangePills() {
  const vv = window.visualViewport;
  const rootEl = document.documentElement;
  function measure() {
    let inset = 0;
    if (vv) {
      inset = Math.max(0,
        window.innerHeight - vv.height - vv.offsetTop);
      if (inset < 80) inset = 0;
    }
    rootEl.style.setProperty('--kb-inset',
      Math.round(inset) + 'px');
    rootEl.classList.toggle('kb-open', inset > 0);
  }
  if (vv) {
    vv.addEventListener('resize', measure);
    vv.addEventListener('scroll', measure);
  }
  window.addEventListener('orientationchange', measure);
  document.addEventListener('focusin', e => {
    const t = e.target;
    if (!t || (t.tagName !== 'TEXTAREA' &&
        t.tagName !== 'INPUT')) return;
    measure();
    setTimeout(() => {
      try {
        t.scrollIntoView({block: 'nearest',
          behavior: 'smooth'});
      } catch (_) { /* older browser */ }
    }, 280);
  });
  document.addEventListener('focusout', () =>
    setTimeout(measure, 120));
  measure();
})();


/* trail-v36 guards (Gemini cons Dec 27, 2026): entry-size
   warning before a save can fail, Refresh asks while a
   writing window is open, wake lock for read-aloud sittings. */
document.addEventListener('paste', e => {
  const t = e.target;
  if (!t || t.tagName !== 'TEXTAREA') return;
  const text = (e.clipboardData || window.clipboardData || {}).getData
    ? (e.clipboardData || window.clipboardData).getData('text') : '';
  if (!text) return;
  const room = 20000 - (t.value.length -
    ((t.selectionEnd || 0) - (t.selectionStart || 0)));
  if (text.length <= room) return;
  e.preventDefault();
  const fits = text.slice(0, Math.max(0, room));
  const at = t.selectionStart || t.value.length;
  t.value = t.value.slice(0, at) + fits +
    t.value.slice(t.selectionEnd || at);
  t.dispatchEvent(new Event('input', {bubbles: true}));
  let hint = t.parentElement && t.parentElement.querySelector('[data-entry-size]');
  if (!hint) {
    hint = document.createElement('p');
    hint.className = 'hint'; hint.setAttribute('data-entry-size', '');
    hint.setAttribute('role', 'status');
    t.insertAdjacentElement('afterend', hint);
  }
  hint.textContent = 'That paste was longer than one note holds (20,000 letters) — ' +
    'the end was clipped here, not saved. Split it across milestones, or Export a backup and keep the full text in a file.';
});
document.addEventListener('input', e => {
  const t = e.target;
  if (!t || t.tagName !== 'TEXTAREA') return;
  t.maxLength = 20000;
  let hint = t.parentElement && t.parentElement.querySelector('[data-entry-size]');
  /* Emoji and accented letters weigh more bytes than plain
     letters, so warn by weight too, not letters alone. */
  const noteBytes = (window.TextEncoder ? new TextEncoder().encode(t.value).length : unescape(encodeURIComponent(t.value)).length);
  if (t.value.length < 4000 && noteBytes < 8000) { if (hint && !hint.textContent.startsWith('That paste')) hint.remove(); return; }
  if (!hint) {
    hint = document.createElement('p');
    hint.className = 'hint'; hint.setAttribute('data-entry-size', '');
    hint.setAttribute('role', 'status');
    t.insertAdjacentElement('afterend', hint);
  }
  if (hint.textContent.startsWith('That paste was longer')) return;
  hint.textContent = (t.value.length >= 20000
    ? 'This note is full — 20,000 letters, the most one note holds. New typing will not be added here; start the rest at the next milestone. '
    : 'Long note — ') + t.value.length.toLocaleString() +
    ' of 20,000 letters in this one note (about ' + Math.max(1, Math.round(noteBytes / 1024)) + ' KB — emoji and accented letters weigh more). It still saves as you write; ' +
    'Export a backup now and then so a full device cannot surprise you.';
});
(function wakeLockRoad() {
  const btn = document.getElementById('wakeBtn');
  if (!btn) return;
  let lock = null, wanted = false;
  try { wanted = localStorage.getItem('trailWake') === '1'; } catch (e) {}
  const paint = () => {
    btn.setAttribute('aria-pressed', wanted ? 'true' : 'false');
    /* Honest label: browsers drop the wake lock when the tab
       hides (Verse seed to Radar, phone lock). Only claim the
       screen is held while a lock is actually held. */
    btn.textContent = !wanted ? 'Keep screen awake'
      : lock ? '✓ Screen staying awake — tap to rest'
      : 'Screen awake wanted — tap to hold it on this tab';
  };
  async function acquire() {
    if (!wanted || lock || !('wakeLock' in navigator)) return;
    try {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => {
        lock = null; paint();
        if (wanted && document.visibilityState === 'visible') acquire();
      });
      paint();
    } catch (e) { lock = null; }
  }
  btn.addEventListener('click', async () => {
    if (wanted && !lock) { await acquire(); paint(); return; }
    wanted = !wanted;
    try { localStorage.setItem('trailWake', wanted ? '1' : '0'); } catch (e) {}
    if (wanted) {
      if (!('wakeLock' in navigator)) {
        btn.textContent = 'Keep screen awake — not offered by this browser; lengthen auto-lock in phone settings';
        wanted = false; paint(); return;
      }
      await acquire();
    } else if (lock) { try { await lock.release(); } catch (e) {} lock = null; }
    paint();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') { acquire(); paint(); }
  });
  addEventListener('pageshow', () => { acquire(); paint(); });
  addEventListener('focus', () => { acquire(); paint(); });
  paint(); acquire();
})();

/* In-app browser banner (Gemini cons Dec 27, 2026): Facebook,
   Messenger, Instagram and other app webviews keep storage in
   a sandbox that can vanish when the app closes. Name it and
   point to the real browser; dismissible, remembered. */
(function inAppBanner() {
  const bar = document.getElementById('inAppBanner');
  if (!bar) return;
  const ua = navigator.userAgent || '';
  const inApp = /FBAN|FBAV|FB_IAB|Instagram|Messenger|WhatsApp|Telegram|TikTok|Snapchat|; wv\)/.test(ua);
  let seen = false;
  try { seen = localStorage.getItem('trailInAppBannerSeen') === '1'; } catch (e) {}
  if (!inApp || seen) return;
  bar.hidden = false;
  const btn = document.getElementById('inAppBannerClose');
  if (btn) btn.addEventListener('click', () => {
    bar.hidden = true;
    try { localStorage.setItem('trailInAppBannerSeen', '1'); } catch (e) {}
  });
})();

/* Multi-tab + private-window guards (Gemini cons Dec 27, 2026). */
(function tabGuards() {
  const bar = document.getElementById('tabBanner');
  addEventListener('storage', e => {
    if (e.key !== 'trail' || !e.newValue || e.newValue === lastSavedPayload) return;
    if (bar) bar.hidden = false;
  });
  const mergeBtn = document.getElementById('tabBannerMerge');
  if (mergeBtn) mergeBtn.addEventListener('click', () => {
    save(); viewI = Math.min(viewI, TRAIL.length - 1); render();
    if (bar) bar.hidden = true;
  });
  const keepBtn = document.getElementById('tabBannerKeep');
  if (keepBtn) keepBtn.addEventListener('click', () => { if (bar) bar.hidden = true; });
  /* Private/Incognito amnesia: storage that wipes on close.
     Heuristic only — tiny quota or blocked writes — and the
     banner says "looks like", never claims certainty. */
  const pbar = document.getElementById('privateBanner');
  if (!pbar) return;
  let dismissed = false;
  try { dismissed = sessionStorage.getItem('trailPrivateSeen') === '1'; } catch (e) {}
  if (dismissed) return;
  const show = () => { pbar.hidden = false; };
  try {
    localStorage.setItem('trailProbe', '1');
    localStorage.removeItem('trailProbe');
  } catch (e) { show(); }
  if (navigator.storage && navigator.storage.estimate) {
    navigator.storage.estimate().then(est => {
      if (est && est.quota && est.quota < 120 * 1024 * 1024) show();
    }).catch(() => {});
  }
  const pclose = document.getElementById('privateBannerClose');
  if (pclose) pclose.addEventListener('click', () => {
    pbar.hidden = true;
    try { sessionStorage.setItem('trailPrivateSeen', '1'); } catch (e) {}
  });
})();



/* trail-v40 keepsake guards (Gemini cons Dec 27, 2026):
   query-tagged links hit cache (sw ignoreSearch), hard-blocked
   storage named at boot, mic-blocked remembered, dark low-glare
   default with color-scheme, human-readable keepsake, and
   Back to current milestone in the Era map. */
(function keepsakeGuards(){
  try{ localStorage.setItem('trailProbe','1'); localStorage.removeItem('trailProbe'); }
  catch(e){
    const bar=document.getElementById('storageBanner');
    if(bar){ bar.hidden=false;
      const c=document.getElementById('storageBannerClose');
      if(c)c.addEventListener('click',()=>{bar.hidden=true;});
    }
  }
  const btn=document.getElementById('keepsakeBtn');
  if(!btn) return;
  btn.addEventListener('click',()=>{
    const lines=['Adventure Bible Trail — Keepsake','Grace with setbacks. But the journey always continues.','',
      'What this is: a plain-text keepsake of one family\'s or walker\'s own journal and Evening Camp words from Adventure Bible Trail, a free whole-Bible walk (484 milestones, Genesis to Revelation).',
      'Whose words: the journal and reflection lines are the walker\'s own words. Verse references name exact Berean Standard Bible (BSB) verses, quoted whole in the Trail itself; prompts labeled as Trail words are not Scripture.',
      'How to open it: any text reader — no app, account, or password needed. This is a keepsake, not a backup; a Trail backup file is the restore road.',
      'Made ' + new Date().toLocaleDateString() + ' · ' + TRAIL_VERSION + '.',''];
    const entries=[];
    let count=0;
    TRAIL.forEach((m,j)=>{
      const note=(S.journal[j]||'').trim(), refl=(S.reflections[j]||'').trim(), why=(S.togetherWhy[j]||'').trim();
      if(!note&&!refl&&!why) return;
      count++;
      const head=m.book+' — milestone '+(j+1)+' of 484 · '+m.ref;
      const body=[];
      lines.push(head);
      const ja=(S.anchors||{})['journal:'+j], ra=(S.anchors||{})['reflection:'+j];
      if(note){const q=ja&&ja.prompt?'Prompt answered (Trail words): '+ja.prompt+(ja.date?' · '+ja.date:''):'Prompt not recorded for this older note.';lines.push(q,'Journal: '+note);body.push(q,'Journal: '+note);}
      if(refl){const q=ra&&ra.prompt?'Prompt answered (Trail words): '+ra.prompt+(ra.date?' · '+ra.date:''):'Prompt not recorded for this older note.';lines.push(q,'Evening Camp: '+refl);body.push(q,'Evening Camp: '+refl);}
      if(why){lines.push('Together: '+why);body.push('Together: '+why);}
      lines.push('');
      entries.push({head,body});
    });
    (S.familyJournal||[]).forEach(e=>{ if(e&&e.text){count++;const head='Family journal'+(e.date?' · '+e.date:'');const q=e.prompt?'Prompt answered (Trail words): '+e.prompt:'Prompt not recorded for this older entry.';lines.push(head,q,e.text,'');entries.push({head,body:[q,e.text]});} });
    if(!count){lines.push('No reflections saved yet — walk a milestone and write a line, and it will stand here.');entries.push({head:'No reflections saved yet',body:['Walk a milestone and write a line, and it will stand here.']});}
    const text=lines.join('\n');
    const entriesHTML='<div class="keepsake-entries">'+entries.map(en=>'<section class="keepsake-entry"><h3>'+esc(en.head)+'</h3>'+en.body.map(b=>'<p>'+esc(b)+'</p>').join('')+'</section>').join('')+'</div>';
    const p=openPopup('📜 Keepsake — read our reflections',
      pointsHTML(['A plain reading copy of your saved words, milestone by milestone.','This is a keepsake, not a backup — Export backup is the restore road. Each note prints the prompt it answered, so the words keep their context.','Download it as a text file, copy it, or print this page from your browser.'],'hint')+
      entriesHTML+
      '<p class="hint" data-keepsake-status role="status"></p>'+
      '<div class="pill-row final-row"><button class="pill" data-keepsake-download>Download keepsake (.txt)</button><button class="pill" data-keepsake-copy>Copy keepsake</button><button class="pill" data-keepsake-print>Print keepsake</button><button class="pill primary" data-keepsake-done>Back to the road</button></div>');
    if(!p)return;
    p.backdrop.querySelector('[data-keepsake-done]').addEventListener('click',p.close);
    p.backdrop.querySelector('[data-keepsake-download]').addEventListener('click',()=>{
      const blob=new Blob([text],{type:'text/plain'});const a=document.createElement('a');
      a.href=URL.createObjectURL(blob);a.download='adventure-bible-trail-keepsake.txt';
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(a.href),4000);
      p.backdrop.querySelector('[data-keepsake-status]').textContent='Keepsake downloaded ✓ — plain text, readable anywhere.';
    });
    p.backdrop.querySelector('[data-keepsake-copy]').addEventListener('click',async()=>{
      const st=p.backdrop.querySelector('[data-keepsake-status]');
      try{await navigator.clipboard.writeText(text);st.textContent='Copied ✓';}
      catch(e){st.textContent='Copy was blocked here — Download keepsake instead.';}
    });
    p.backdrop.querySelector('[data-keepsake-print]').addEventListener('click',()=>{
      /* trail-v41: print only the keepsake, one milestone kept
         whole per page-break — no modal chrome, no split entries. */
      let area=document.getElementById('printArea');
      if(!area){area=document.createElement('div');area.id='printArea';document.body.appendChild(area);}
      area.innerHTML='<h1>Adventure Bible Trail — Keepsake</h1><p><em>Grace with setbacks. But the journey always continues.</em></p>'+entriesHTML;
      document.body.classList.add('printing-keepsake');
      const done=()=>{document.body.classList.remove('printing-keepsake');window.removeEventListener('afterprint',done);};
      window.addEventListener('afterprint',done);
      setTimeout(done,60000);
      window.print();
    });
  });
})();

/* trail-v39 recovery guards (Gemini cons Dec 27, 2026):
   corrupted-boot banner, rapid multi-tap lock, live
   announcements, undo last edit. */
(function recoveryGuards() {
  /* Screen-reader announcements: silent inline status changes
     (backup, request reminder, tab merge, dictation) are
     mirrored into one polite live region. */
  const announcer = document.getElementById('trailAnnouncer');
  let announceTimer = null;
  window.__trailAnnounce = msg => {
    if (!announcer || !msg) return;
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => {
      announcer.textContent = '';
      setTimeout(() => { announcer.textContent = msg; }, 30);
    }, 60);
  };
  if (window.MutationObserver) {
    const seen = new WeakMap();
    const mo = new MutationObserver(muts => {
      for (const m of muts) {
        const el = m.target.nodeType === 1 ? m.target : m.target.parentElement;
        if (!el || el.id === 'trailAnnouncer') continue;
        const host = el.closest ? el.closest('[role="status"]') : null;
        if (!host || host.id === 'supplies') continue;
        const text = (host.textContent || '').trim();
        if (text && seen.get(host) !== text) {
          seen.set(host, text);
          window.__trailAnnounce(text.slice(0, 240));
        }
      }
    });
    mo.observe(document.body, {childList: true, subtree: true, characterData: true});
  }

  /* Corrupted boot: raw fragments kept, Import road named. */
  const cbar = document.getElementById('corruptBanner');
  if (cbar && trailCorruptRaw) {
    cbar.hidden = false;
    window.__trailAnnounce('Saved trail data here looks damaged. The raw pieces are kept. Import a backup to restore.');
    const impBtn = document.getElementById('corruptImportBtn');
    if (impBtn) impBtn.addEventListener('click', () => {
      const b = document.getElementById('backupImportBtn');
      if (b) b.click();
    });
    const rawBtn = document.getElementById('corruptRawBtn');
    if (rawBtn) rawBtn.addEventListener('click', () => {
      const blob = new Blob([trailCorruptRaw], {type: 'text/plain'});
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'adventure-bible-trail-raw-recovery.txt';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    });
    const keepBtn = document.getElementById('corruptKeepBtn');
    if (keepBtn) keepBtn.addEventListener('click', () => { cbar.hidden = true; });
  }

  /* Rapid multi-button taps: two different controls inside
     350ms on a laggy device is one intended tap, not two. */
  let lastTapAt = 0, lastTapEl = null;
  document.addEventListener('click', e => {
    const el = e.target && e.target.closest
      ? e.target.closest('button, a.pill') : null;
    if (!el) return;
    const now = Date.now();
    if (lastTapEl && el !== lastTapEl && now - lastTapAt < 350) {
      e.preventDefault(); e.stopPropagation(); return;
    }
    lastTapAt = now; lastTapEl = el;
  }, true);

  /* Undo last edit: a big accidental deletion in a note earns
     a one-tap Undo pill under that note. */
  document.addEventListener('focusin', e => {
    const t = e.target;
    if (t && t.tagName === 'TEXTAREA') t.__trailPrev = t.value;
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (!t || t.tagName !== 'TEXTAREA') return;
    const prev = typeof t.__trailPrev === 'string' ? t.__trailPrev : t.value;
    if (prev.length - t.value.length > 30) {
      let undo = t.parentElement && t.parentElement.querySelector('[data-undo-edit]');
      if (!undo) {
        undo = document.createElement('button');
        undo.type = 'button'; undo.className = 'pill';
        undo.setAttribute('data-undo-edit', '');
        undo.textContent = 'Undo last edit — bring my words back';
        t.insertAdjacentElement('afterend', undo);
      }
      const restore = prev;
      undo.onclick = () => {
        t.value = restore; t.__trailPrev = restore;
        undo.remove();
        t.dispatchEvent(new Event('input', {bubbles: true}));
        window.__trailAnnounce('Words brought back.');
        t.focus();
      };
      window.__trailAnnounce('A large piece was deleted. Undo last edit stands under the note.');
    }
    t.__trailPrev = t.value;
  });
})();

/* trail-v41 print & access guards (Gemini cons Dec 27, 2026):
   keepsake print rules (styles.css), half-populated cache never
   activates (sw.js), names never autocorrected, Era-map skip
   landmarks, reduced-motion and forced-colors respected. */
(function printAccessGuards(){
  /* Biblical and family names stay as written: no autocorrect,
     no red spellcheck underlines in Trail writing fields.
     Sentence capitals still help a child's reflection read back. */
  function nameSafe(el){
    if(!el||!el.setAttribute||el.dataset.trailNameSafe)return;
    const tag=(el.tagName||'').toLowerCase();
    if(tag!=='textarea'&&!(tag==='input'&&el.type==='text'))return;
    el.dataset.trailNameSafe='1';
    el.setAttribute('autocorrect','off');
    el.setAttribute('spellcheck','false');
    /* trail-v43: no contact-card autofill over name fields —
       a walker's name is not an address book entry. */
    if(tag==='input')el.setAttribute('autocomplete','off');
    el.setAttribute('autocapitalize',(el.id==='profileName'||el.id==='familyName')?'words':'sentences');
  }
  document.querySelectorAll('textarea,input[type="text"]').forEach(nameSafe);
  if(window.MutationObserver){
    new MutationObserver(muts=>{
      for(const m of muts)for(const n of m.addedNodes){
        if(n.nodeType!==1)continue;
        nameSafe(n);
        if(n.querySelectorAll)n.querySelectorAll('textarea,input[type="text"]').forEach(nameSafe);
      }
    }).observe(document.body,{childList:true,subtree:true});
  }
  /* Reduced motion: smooth scrolls become instant jumps. */
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){
    const origScrollTo=window.scrollTo.bind(window);
    window.scrollTo=function(a,b){
      if(a&&typeof a==='object')return origScrollTo(Object.assign({},a,{behavior:'auto'}));
      return origScrollTo(a,b);
    };
    if(Element.prototype.scrollIntoView){
      const origSIV=Element.prototype.scrollIntoView;
      Element.prototype.scrollIntoView=function(opts){
        if(opts&&typeof opts==='object')return origSIV.call(this,Object.assign({},opts,{behavior:'auto'}));
        return origSIV.call(this,opts);
      };
    }
  }
})();

/* trail-v42 reading guards (Gemini cons Dec 27, 2026):
   orientation re-anchor, zoom reflow naming. Pronunciation
   help stands with Listen above; passphrase cleanup stands
   with the backup roads. */
(function readingGuards(){
  /* Orientation flip mid-scroll: rotating the phone must not
     lose the milestone or Era-map spot being read. Remember
     the card nearest the top before the flip, bring it back
     after layout settles. */
  let anchorEl = null, anchorTimer = null, lastW = innerWidth;
  function pickAnchor(){
    const els = document.querySelectorAll('#app .card, .popup .era, .popup .keepsake-entry, #app h2');
    let best = null, bestTop = -1e9;
    els.forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top <= 120 && r.top > bestTop) { bestTop = r.top; best = el; }
    });
    return best;
  }
  function reanchor(){
    if (!anchorEl || !anchorEl.isConnected) return;
    const el = anchorEl; anchorEl = null;
    try { el.scrollIntoView({block:'start', behavior:'auto'}); } catch(e) {}
  }
  function onFlip(){
    if (!anchorEl) anchorEl = pickAnchor();
    clearTimeout(anchorTimer);
    anchorTimer = setTimeout(reanchor, 350);
  }
  addEventListener('orientationchange', onFlip);
  addEventListener('resize', () => {
    if (Math.abs(innerWidth - lastW) > 80) { lastW = innerWidth; onFlip(); }
  }, {passive:true});
})();
