# Adventure Bible Trail

Free Bible trail game — walk the Bible era by era, Oregon Trail style.
**Grace with setbacks. But the journey always continues.** No game over.

Play: https://joshuaslovegrove.github.io/Adventure-Bible-Trail-/

Genesis is playable: 16 milestones, exact Berean Standard Bible (BSB) verse at every stop, context and keywords first, deep dive with 3 choices (none wrong — food, water, or wonder), trail journal saved on your device. After every 4 milestones (4, 8, 12, 16) a **Reflection** pill appears under Deep dive — the grace mechanic: look back at the last four stops, talk or write what you remember, and saving gathers grace (supplies below 3 refill to 3, once per reflection milestone). Skipping costs nothing; the pill disappears on Save & continue. Solo or family mode — solo walkers each put in their own name (add and switch names from the name pill; every kid keeps separate progress, supplies, journal, and reflections on this device; reset or delete acts only on the checked name after a plain confirm, leaving other names and the family trail untouched), while family mode is shared, needs no name (family names are optional: add and remove names from the Family names pill; they take turns in the roles by name and can optionally sign who shared in talk, reflection, and journal entries — one shared trail, never separate progress), and walks deeper together: a **Talk together** seed with a kid question and a grown-up question at every milestone, rotating **Family roles** (Reader · Verse finder · Prayer, turns rotate every stop with a lead role named, assigned by family name when names are added), a **shared reflection** every 4 milestones with the same grace refill, a dated **family journal** page for the era, and **together deep-dive choices** where each person names why. Solo mode is unchanged by all five. **Speak & Listen** where appropriate, family and solo: Listen pills read the story, verse, deep-dive choices and teaching, talk-together questions, roles, journal and reflection prompts, family journal entries, Guide topics, and road events aloud with the browser/device voice; Speak pills dictate into journal, reflection, and together-why notes where the browser supports speech recognition. Honest voice privacy: the Trail records and stores no audio — only saved words stay on the device — but Speak is the browser's speech service and may send your voice to the browser maker, and the browser may ask for microphone permission; the Trail PWA adds no permission of its own beyond the browser. Unsupported browsers get a plain note on the pill, and reading/typing always works. Large print, dark/light, works offline after your first visit, no account, no ads.

Same pill system as Radar for Truth: centered seed pills (Story · Verse · Deep dive · Journal) break open into centered popups, choices inside are pilled with one nested level, and popups exist only to remove scrolling. Guide docks on an opaque band and Top docks in flow — nothing floats over text.

Connected to [Radar for Truth](https://joshuaslovegrove.github.io/Radar-for-Truth/), Joshua's free BSB Bible study app: both read the same exact Berean Standard Bible text, and every Verse seed carries an “Open in Radar” pill that deep-links to that exact verse in its chapter (`?book=Genesis&chapter=1&verse=1&mode=kid&from=trail&milestone=0&popup=verse` — Kid mode for that visit with a focus guard on — verse, story, Listen, and word taps stay while tabs/Settings/other roads rest; a grown-up hold-and-confirm exit in Radar lifts it; saved Radar mode untouched), where any word can be tapped for its Hebrew or Greek root. Radar carries a **Back to Adventure Trail** pill that returns to the exact milestone left with the Verse popup still open; trail progress and journal are saved on the device either way. Finishing Genesis offers the same road onward from Genesis 50:20.

## Whole-Bible map

All 66 books are mapped in [MAP.md](MAP.md): 10 eras, **484 planned milestones**.
Genesis is playable now (16). The other 65 books (468 planned milestones) are
**upcoming — mapped, not built** — each with a planned count and opening/hinge/
closing anchor verses, also browsable in-game on the Era map (era pills break
open into book pills, one nested level). Eras build one at a time in canonical
order; assistant manager Leroy playtests each finished era (broke / confused /
bored / worked / one change) before the next is built, and planned counts can
shrink or grow at his gate — expect the final total roughly in the 460–510
range. At the Jesus era a new heart unlocks and the journey turns inward
through Revelation.

Design: Joshua Lovegrove. Assistant manager & playtester: Leroy.

## Honesty labels

Only the Verse seed is Scripture: the **whole verse**, BSB, quoted exactly —
never part of a verse, never a range dressed as one verse (all 16 Genesis
verses machine-checked byte-for-byte against the BSB bundle; see
`node verify.mjs`). Story summaries, deep-dive teachings, road setbacks, and
journal prompts, reflection prompts, talk-together questions, family roles, and together-choice whys are Trail words about the verse, labeled in-game. Deep-dive
choices are none-wrong and none-punished: each gathers +1 supply, and road
costs come with distance (every fourth milestone), never from a choice.
Road setbacks are invented game events, labeled as such — not Bible events,
not punishment, no claim hardship came from sin. Offline means after first
visit; the Open in Radar jump needs a connection unless Radar is already
downloaded on the device.

Scripture: BSB, public domain, quoted exactly. Original code and editorial text: MIT (see LICENSE).
