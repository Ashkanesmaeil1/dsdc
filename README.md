# DSDC – German–German Dictionary

Current release: **v0.10.1**. Independent German-language learner's dictionary.
[Open the dictionary](https://ashkanesmaeil1.github.io/dsdc/).

## v0.10.1 – reading breaks and 200 expanded articles

Search for *angehen* or *an·ge·hen*. Both open **an·ge·hen**. All 20,000 spellings have a [reading entry](editorial/v0101/readings.txt). Of these, 18,632 show middle dots. The remaining 1,368 include one-syllable words such as *Haus* and special spellings such as *U-Bahn*. These are learner-oriented spelling divisions. Pronunciation can vary, particularly for loanwords. Search results, article headings, links to entries and study cards show the reading. Audio uses the original spelling, and sentences retain normal spelling.

The [second polysemy batch](data-reports/v0101_polysemy.json) expands 60 verbs, 80 nouns and 60 adjectives. Each of the 524 resulting senses has a usage pattern and three examples. The net increase is **324 meanings and 1,372 examples**. Try *verbinden* for a bridge, a phone call, a wound and a memory, or compare the plurals *Ausdrücke* and *Ausdrucke*. The verbs include conjugations and broad IPA.

The current totals are 25,893 senses and 24,744 examples including phrases. Initial assets total 1,515,528 bytes. See the [roadmap](ROADMAP.md) for coverage, the [source notes](DATA-LICENSE.md) for reading data and the [build guide](BULK-EDITORIAL.md) for reproducibility. The editorial data and reading breaks await independent language review.

## v0.10.0 – multiple meanings of 50 common separable verbs

The [first polysemy batch](editorial/v0100/) revises 50 single-sense drafts. Each of the 250 resulting meanings has its own sentence pattern and three examples. The earlier example stays with its original sense ID. This adds **200 senses and 700 examples** to the dictionary, bringing the totals to 25,569 senses and 23,372 examples including phrases. All 20,000 spellings remain searchable.

Try *ausmachen* to compare turning off a device, arranging a meeting and being bothered by something. Look up *nimmt sich vor*, *einzuziehen* or *abnimmt* to find the corresponding infinitives. Each revised verb has a conjugation table, syllable breaks and broad IPA. The [release report](data-reports/v0100_polysemy.json) counts 1,726 distinct search forms for the 50 verbs. The [build](BULK-EDITORIAL.md) uses the same browser decoder, audio assets and study storage.

Initial assets total 1,628,438 bytes. The meanings, forms and transcriptions are editorial drafts pending independent review. The [roadmap](ROADMAP.md) tracks the separate backlog of 5,769 older senses without examples.

## v0.9.20 – all 20,000 spellings have a first meaning

**20,000 of 20,000 searchable spellings (100%)** now have at least one German definition. The [last first-meaning batch](editorial/v0920/) adds 2,113 original definitions and 2,113 examples across 1,505 nouns, 410 verbs, 190 adjectives, 7 adverbs and 1 preposition. The [report](data-reports/v0920_meanings.json) lists the records and counts 505 grammar or usage updates. There are 20,278 lexical records, 25,369 senses and 22,672 examples including phrases.

Try *Lehrämter* to find *das Lehramt*, *wider* for a preposition or *Postkarte* for a word that now enters flashcard review if you saved it earlier. Initial assets total 1,606,098 bytes, 6,787 fewer than in v0.9.19, using [build-time gzip compression](BULK-EDITORIAL.md). Tests cover all spellings, 1,135 indexed forms in this batch, earlier articles, study data and simulated offline use.

The definitions are editorial drafts. The [next pass](ROADMAP.md) covers additional common meanings. Examples are still missing from 5,769 older senses. Independent language review and physical device checks are pending.

## v0.9.19 – 2,000 first meanings and examples

**17,887 of 20,000 searchable spellings (89.435%)** now have a first definition. The [new batch](editorial/v0919/) covers 1,404 nouns, 297 verbs and 299 adjectives. There are 23,256 senses and 20,559 examples including phrases. Another 2,113 spellings need a first definition. The 5,769 older senses lacking examples remain a separate task.

Try *Kontrabässe* to find *der Kontrabass*, *nachrechnen* for a separable verb or *ruchlos* for an adjective. The [report](data-reports/v0919_meanings.json) records 400 grammar or usage updates. Tests verify all 20,000 spellings and 1,007 indexed forms in this batch. The [revised storage format](BULK-EDITORIAL.md) saves 80,575 bytes compared with the same dictionary in schema 4. Initial assets total 1,612,885 bytes, up 441 bytes since v0.9.18. Independent language review and physical device testing are pending.

## v0.9.18 – 2,000 more nouns with examples

**15,887 of 20,000 spellings (79.435%)** have a first meaning. This [batch](editorial/v0918/) adds a German definition and example to each of 2,000 nouns. There are 21,256 senses and 18,559 examples including phrases. The remaining 4,113 spellings need initial definitions. The 5,769 older senses without examples are a separate queue.

Try *Kunstmuseen* for *das Kunstmuseum*, *Taucheranzüge* for *der Taucheranzug* or *Telephon* for a spelling note. The [report](data-reports/v0918_meanings.json) documents 489 grammar or usage updates. Automated checks cover all spellings, 1,394 indexed forms from this batch, previous entries, study storage and simulated offline updates. Initial assets total 1,612,444 bytes, up 5,316 bytes. [Build instructions](BULK-EDITORIAL.md) include the lossless noun format. The content is a draft pending independent language review and physical device testing.

## v0.9.17 – 2,000 first definitions and more compact articles

**13,887 of 20,000 spellings (69.435%)** now have a definition. The [new batch](editorial/v0917/) includes 1,363 nouns, 389 verbs and 248 adjectives, each with an original German definition and example. Grammar and usage updates cover 310 entries. The dictionary contains 19,256 senses and 16,559 examples including phrases. Another 6,113 spellings await a first definition. The 5,769 older senses without examples are tracked separately.

Try *Verfallsdaten* to find *Verfallsdatum*, *widerspiegeln* to see the separated verb or *Däumchen* to read the usage note. All 20,000 exact spellings and 998 indexed forms from this batch passed automated tests. The initial assets now total 1,607,128 bytes, down 19,417 bytes from v0.9.16. The new format retains each article ID and all prior meanings, examples and credits. See the [report](data-reports/v0917_meanings.json) and [build instructions](BULK-EDITORIAL.md). The content remains a draft pending independent review. Simulated offline checks passed. Physical device testing remains open.

## v0.9.16 – more than half the vocabulary has a first meaning

**11,887 of 20,000 spellings (59.435%)** now have a definition. This [batch](editorial/v0916/) gives 1,354 nouns, 341 verbs and 305 adjectives an original German definition and an example each. It includes 251 grammar or usage updates. The dictionary now contains 17,256 senses and 14,559 examples including phrases. Another 8,113 spellings need a first definition. The 5,769 older senses without examples remain a separate task.

Examples to try include *Stammgäste* for the corrected plural of *Stammgast*, *Otter* for an article-dependent meaning and *umkrempeln* for a separated verb. See the [report](data-reports/v0916_meanings.json) and [build instructions](BULK-EDITORIAL.md). Automated tests cover every exact spelling, 970 indexed forms in this batch, preserved content and IDs, simulated offline use and study storage. Initial assets total 1,626,545 bytes. The entries are drafts pending linguistic review. Physical device checks are pending.

## v0.9.15 – 2,000 new definitions and a smaller download

**9,887 of 20,000 spellings (49.435%)** now have a meaning. The [new batch](editorial/v0915/) adds one original German explanation and example for each of 1,000 nouns, 586 verbs and 414 adjectives. It includes 166 grammar or usage updates. These entries await independent linguistic review. Another 10,113 headwords need a first meaning and 5,769 older senses still lack examples.

The initial assets total 1,522,214 bytes, down 79,228 bytes from v0.9.14. The compact format restores the same entry structure in memory. Tests cover all 20,000 spellings, 752 indexed forms from this batch, the previous 20,278 records, simulated offline use and saved words. Physical device tests remain pending. See the [report](data-reports/v0915_meanings.json) and [build instructions](BULK-EDITORIAL.md).

## v0.9.14 – 2,000 more headwords with first meanings

**7,887 of 20,000 spellings (39.435%)** have at least one meaning. The new batch covers 1,000 nouns, 499 verbs and 501 adjectives, with an independently written German explanation and example for each. It includes 165 grammar or usage patches. 12,113 headwords still need their first meaning. The older 5,769 senses without examples remain a separate task. The new articles are drafts awaiting human review.

See the [editorial inputs](editorial/v0914/), [report](data-reports/v0914_meanings.json) and [build instructions](BULK-EDITORIAL.md). Tests cover the unchanged earlier records, all 20,000 spellings, 745 forms from this batch, simulated offline operation and study behavior when a saved word gets its first meaning. Initial assets total 1,601,442 bytes. Check the remaining 48,558-byte margin before the next batch. Physical device testing is pending.

## v0.9.13 – 2,000-word target reached across two releases

A further 1,000 previously empty spellings (191 nouns, 422 verbs, 387 adjectives) now have an independent German explanation and an example. There are **5,887 defined spellings out of 20,000 (29.435%)** and 14,113 without a first meaning. Together v0.9.12 and v0.9.13 add 2,000 first meanings, 2,000 distinct examples and 66 grammar or usage patches. These are first drafts pending independent language review. The older 5,769 senses without examples remain a separate task.

See the [editorial inputs](editorial/v0913/), [report](data-reports/v0913_meanings.json) and [build instructions](BULK-EDITORIAL.md). Tests compare both batches with v0.9.11, including all earlier senses and IDs. Exact search covers all spellings and 270 indexed forms in the two batches. The initial payload is 1,517,350 bytes. Simulated offline, article display and study tests passed. Physical device tests remain pending.

## v0.9.12 – 1,000 more initial definitions

The first half of the 2,000-word target adds one German explanation and an original example to each of 187 nouns, 312 verbs, 386 adjectives and 115 adverbs. **4,887 of 20,000 spellings (24.435%)** now have at least one meaning. 15,113 still await their first meaning. A separate 5,769 older senses lack examples. The new entries are unreviewed drafts.

The [editorial inputs](editorial/v0912/), [report](data-reports/v0912_meanings.json) and [build steps](BULK-EDITORIAL.md) document the selection and all 32 grammar or usage patches. Tests cover every exact spelling, 142 indexed forms in this batch, article display, study data and simulated offline operation. Initial assets total 1,475,902 bytes. No UI or audio changes. Device and human language checks remain pending.

## v0.9.11 – 1,000-word initial-definition batch

1,000 additional headwords (590 nouns, 241 verbs, 154 adjectives and 15 adverbs) have one independently written German learner meaning and an original example each. First-definition coverage reaches 3,887 of 20,000 headwords, with 16,113 still awaiting initial definitions. The older 5,769 senses without examples remain a separate editorial queue. 94 selected grammar patches correct articles, plurals and related notes, including plural-only nouns. The content is marked as unreviewed first-pass drafts.

The [queue](editorial/v0911/queue.json), ten source files in [editorial/v0911](editorial/v0911), [grammar corrections](editorial/v0911/grammar.json) and [report](data-reports/v0911_meanings.json) make the batch reproducible. The original record IDs and provenance are preserved. Packed data remains offline-capable; initial payload increased only 55,750 bytes to 1,434,587 bytes including code and initial data. All 20,000 spelling queries, 1,000 new entries and 442 indexed forms, the packed data round trip, corrupt pack checks, DOM, existing study data and simulated offline behavior passed. Human lexical review and real-device testing remain pending. No new product feature or audio.

## v0.9.10 – Accelerated first-definition pilot

500 additional headwords (291 nouns, 119 verbs, 73 adjectives and 17 adverbs) now have one independently written German learner meaning and one original example each. They raise coverage from 2,387 to 2,887 of 20,000. These first-pass drafts require fuller sense coverage, examples, morphology, collocations and language review. Selected grammar corrections cover 44 records. No new product features or recordings.

The reusable [bulk editorial tool](scripts/bulk_editorial.py) plans by frequency and can split work by POS. It accepts multiple independently prepared editorial input files and validates the entire batch before merging. Source [queue](editorial/v0910/queue.json), [text](editorial/v0910/initial.psv), [grammar corrections](editorial/v0910/grammar.json) and [report](data-reports/v0910_meanings.json) are retained. See [BULK-EDITORIAL.md](BULK-EDITORIAL.md).

The dictionary now stores records and content separately, deduplicates provenance, and reconstructs existing entry objects in the browser. Both compressed packs and their decoder are precached so offline use continues. Initial payload decreased from 1,620,329 to 1,378,837 bytes (about 15%). Data round trip, all 20,000 exact searches, new entries and forms, corrupt pack rejection, DOM, study and simulated offline cache tests passed. Mobile browser and human lexical review remain pending.

## v0.9.9 – Second German meaning batch

120 previously empty headwords now have 213 German meanings, 639 unique examples and 639 collocation slots. These 74 nouns, 31 verbs, 12 adjectives and 3 adverbs bring coverage to 2,387 of 20,000 spellings. The remaining 17,613 headword drafts and 5,769 older senses without examples are separate queues. The new content awaits human review.

Searching for Schilde and Schilder opens the matching article for der Schild or das Schild. Schock also has two records. All earlier IDs remain available. The 122 entries in the [report](data-reports/v099_meanings.json) include both added records. In the [editorial input](editorial/v099/meanings.psv), #2 identifies the second record for a spelling. Rebuild with `python scripts/build_meanings_v099.py` and the retained v0.9.8 assets.

Data checks, 20,000 exact searches, 164 indexed forms, simulated offline upgrades, previous favorites, flashcards, DOM and audio regressions passed. Initial payload totals 1,620,329 bytes. Local Node measurements for the 95th percentile were about 0.023 ms for 5,000 exact queries and 99 ms for ten fuzzy queries. Device testing, fuller morphology and IPA remain pending.

## v0.9.8 – First German meaning batch

100 previously empty headwords now have 160 original German sense definitions, 480 example sentences and 480 collocation slots. The batch covers 72 nouns, 14 adjectives, 12 verbs and 2 adverbs. There are now 2,267 headwords with definitions and 17,733 awaiting their first definition. The 5,769 older senses without examples are unchanged.

The batch includes selected grammar and indexed inflections, including the article correction for **die Geduld**. Original source metadata is preserved. Remaining senses, full morphology, IPA, specialist review and device timing are pending. No new audio or product features.

Run `python scripts/build_meanings_v098.py` with the v0.9.7 assets and [editorial input](editorial/v098/meanings.psv). Each row holds the lemma, usage pattern, definition, three examples, semicolon-separated collocations and an optional usage note. [Report](data-reports/v098_meanings.json)

Data integrity, 20,000 exact queries, DOM, previously saved favorites entering review, audio regression and simulated offline migration passed. Initial transfer is 1,588,786 bytes. Local Node sample p95 measured ~0.020 ms for 5,000 queries from the last acquisition batch and ~109 ms for ten fuzzy queries.

## v0.9.7 – 20,000 searchable headwords

The dictionary has 20,276 records covering 20,000 spellings. Of these, 2,167 headwords have definitions and 17,833 await editorial work. All prior data and audio mappings are unchanged. The last 5,000 drafts include 3,188 nouns, 875 verbs, 924 adjectives and 13 adverbs. Of the nouns, 2,469 have an article and 2,321 have a plural. See [selection report](data-reports/v097_headwords.json).

All 20,000 spellings ranked first in exact lookup tests. Study, audio, DOM and offline worker simulation passed. Initial transfer totals 1,563,908 bytes. In two local Node runs, new exact lookup p95 was below 0.014 ms and fuzzy p95 ranged from 111 to 242 ms on ten sample queries. Phone performance and linguistic review remain pending.

## v0.9.6 – 15,000 searchable headwords

- 15,000 unique NFC headwords (15,276 lexical records): +5,000 explicitly incomplete headword drafts (3,314 nouns, 931 adjectives, 613 verbs, 142 adverbs), with the prior 10,000 headwords and all existing meanings, examples, audio and IDs unchanged. 12,833 headword-only drafts; 2,167 headwords have prior definitions.
- New acquisition pipeline cross-checks compatible lemma/POS evidence in at least two datasets per new headword: UniMorph, OdeNet 1.3 and Universal Dependencies German-GSD. FrequencyWords supplies approximate rank where available; otherwise at least two GSD attestations. Source counts overlap (3,392 UniMorph, 4,703 OdeNet, 3,322 GSD); 2,337 new nouns have supported articles and 2,033 have supported plural forms. Missing grammar is not guessed. The source annotations are not linguistically certified; the words remain draft entries.
- Provenance, pinned source revisions and CC BY-SA licenses: DATA-LICENSE.md; reproducible importer scripts/build_multisource_headwords.py; selection data-reports/v096_headwords.json. No source meanings/example sentences or bundled audio added.
- Data invariants, all individual 5,000 headword queries, DOM, audio, study, offline cache migration passed. Initial payload 1,397,495 bytes (temporary 1.50 MB ceiling). Host Node sample: parse ~178 ms, indexing ~194 ms, exact p95 ~0.011 ms, prefix p95 ~4.15 ms, fuzzy p95 ~91.75 ms (10 queries), wildcard p95 ~5.94 ms. Real-device timing and linguistic review pending. 
- Next milestone: 20,000. Current multi-source candidate pool 5,514 before selection; only approximately 514 remain before further collision checks. Extend the licensed candidate input with additional corpora/dictionaries; do not pad the target with repeated forms.

## v0.9.5 – 10,000 searchable headwords

- 10,000 unique NFC headwords (10,276 lexical records): +5,000 draft lemmas, 2,620 nouns, 1,247 verbs and 1,133 adjectives. 7,833 total headword-only drafts; 2,167 headwords already have definitions. All 5,000 prior headwords and their lexical records are unchanged.
- Source: UniMorph German noun, verb and adjective paradigms (including the lemma field of adjectival inflections) and FrequencyWords ranks, with unchanged pinned source revisions and licenses. A further conservative exclusion list rejects apparent names, cross-language terms, questionable inflected entries and orthographical duplicates. Automated selection is not linguistic certification. See DATA-LICENSE.md, data-reports/v095_headwords.json and scripts/build_headword_batch.py.
- 7,383 existing senses, 5,769 senses without examples, 3,940 examples including fixed phrases; no meanings/examples or bundled audio added or removed. New drafts show their incomplete status and use device TTS; draft favorites excluded from spaced reviews until definitions are present.
- Data invariants, 5,000 individual exact searches, DOM, audio regression, study, offline cache migration passed. Initial payload 1,235,540 bytes (temporary 1.30 MB ceiling). One local Node run: parsing ~466 ms, index build ~182 ms, exact draft query p50 ~0.005 ms / p95 ~0.011 ms, prefix p95 ~2.80 ms, fuzzy p95 ~165 ms (10 sample queries), wildcard p95 ~4.77 ms. These are local host observations, not phone performance. Real-device checks and independent linguistic review pending.
- Next target: 15,000, then 20,000; only ~2,491 candidates remain in this release's filtered pool before further collision checks, so expand the reusable source pool for the next stage.

## v0.9.4 – headword acquisition acceleration

- 5,000 searchable unique headwords (5,276 records): +2,833 previously absent headwords, 1,909 nouns and 924 verbs. The owner has prioritized reaching 20,000 headwords before completing meanings and examples.
- **2,833 headword-only drafts** have explicitly pending meanings/examples; 2,167 headwords retain their prior definitions. No invented sense or IPA. New drafts include available sourced basic grammar, plural where applicable, and device TTS. Drafts can be favorited but do not enter spaced reviews until meanings exist.
- 7,383 existing senses, 5,769 with no examples, 3,940 examples including fixed phrases; all prior records and audio index unchanged.
- Source: open UniMorph German paradigms; FrequencyWords German subtitle frequency for approximate priority. Source revisions, licenses, selection report and reproducible importer in DATA-LICENSE.md, data-reports/v094_headwords.json and scripts/build_headword_batch.py. Automated filtering is not individual linguistic validation.
- Data invariants, all 2,833 new exact searches, DOM, existing audio regressions, study and offline worker passed. Initial payload 1,098,743 bytes (temporary 1.15 MB ceiling). Host Node exact draft search p50 ~0.0045 ms / p95 ~0.0097 ms; phone performance and linguistic review pending.
- Next target: 10,000 then 15,000 then 20,000. See ROADMAP.md.

## v0.9.3 – roadmap pilot, batch 3

- +50 unique headwords (2,167 total, 2,443 records); +65 senses and +366 independently authored examples (3,940 total including fixed phrases).
- 57 previously empty senses repaired; backlog 5,826 → 5,769. 1,614 of 7,383 senses have examples; 349 have at least three.
- Focus: health, clinical visits, pharmacy, insurance, anatomy and common polysemous words. This is language-learning content, not medical advice.
- No new product features or bundled audio. New headwords use available device TTS. Prior audio mappings and learning data remain unchanged.
- Schema/SQLite, DOM/search, study, offline worker and immutable-data checks passed. Initial payload 1,017,762 bytes, 22,359 bytes above v0.9.2 and above the previous 1 MB baseline. A temporary 1.05 MB pilot budget is enforced in tests; payload growth and real-device timing merit a scaling review. Local host-only Node benchmark (400 searches): p50 0.01 ms / p95 0.38 ms. This is not actual mobile performance. Independent linguistic review and mobile tests remain pending.
- Cumulative pilot: 120/200 headwords, 167/250 repaired empty senses; remaining 80 headwords and 83 repairs.

## v0.9.2 – roadmap pilot, batch 2

- +40 unique headwords (2,117 total, 2,393 records); +48 senses and +309 independently authored examples (3,574 total including fixed phrases).
- 55 prior empty senses repaired; empty-sense backlog 5,881 → 5,826. 1,492 of 7,318 senses have examples; 227 have at least three.
- Focus: everyday travel, transport, hotel and identification vocabulary. Existing polysemous words include Zug, Weg, Pass and Fahrt. Preserve old senses not selected for repair.
- No new features or bundled audio; existing audio and learning data remain unchanged. New words use available device TTS.
- Schema/SQLite, DOM/search, study, offline worker and immutable-data checks pass. Initial payload 995,403 bytes (near the 1 MB threshold). Local host-only Node benchmark, 400 searches: p50 0.01 ms / p95 0.30 ms. Real mobile timings and independent language review remain pending. Reassess size and scale before claiming performance at larger milestones.
- Cumulative pilot: 70/200 headwords and 110/250 repaired empty senses; remaining 130 headwords and 140 repairs.

## v0.9.1 – roadmap pilot, batch 1

- +30 unique headwords (2,077 total, 2,353 records); +39 senses, +282 independently authored examples (3,265 total including fixed phrases).
- 55 previously empty senses repaired, empty-sense backlog 5,936 → 5,881. 1,389 of 7,270 senses contain examples. 124 senses have at least three examples.
- Focus: living, housing, household, shopping, money, and family. Noun morphology includes plural-only Nebenkosten, weak masculine Kunde, and compounds.
- No new features; preserve all existing pronunciation data and learning features. New headwords use available device speech synthesis; no added bundled audio.
- Automated schema, SQLite, DOM/search, study, offline service worker, duplicate-example and unchanged-data checks pass. Initial payload 978,280 bytes. Host-only local Node benchmark (400 calls): p50 0.01 ms and p95 0.26 ms. These measurements do not establish mobile performance. Real-device and independent linguistic reviews remain pending.
- Pilot milestone progress: 30/200 new headwords, 55/250 empty-sense repairs. Remaining pilot work: 170 new headwords and 195 prior empty senses. See ROADMAP.md and data-reports/v091_editorial.json.

## v0.9.0 – vocabulary-first editorial release

Feature expansion is paused at the owner's request. This release adds 14 original noun entries and rewrites three sparse entries (Beruf, Entscheidung, Vertrag), without modifying learning functionality or the existing audio library.

- 2,047 headwords; 2,323 records; 7,231 senses; 2,983 examples; 502 phrases; 120 conjugation tables.
- 29 senses in the edited batch, each with three independently written examples and at least three collocations. Full noun case tables, grammatical patterns, useful related words and selected contrastive notes.
- New words: Anmeldung, Antrag, Aufenthalt, Ausbildung, Auskunft, Behörde, Bescheinigung, Bewerbung, Formular, Frist, Gebühr, Kündigung, Prüfung, Voraussetzung.
- New words use available German device speech synthesis; no new bundled recordings in this release. Offline lookup works after caching, but their audio availability depends on the device's installed voice.
- All unrelated lexical records and original audio mappings are unchanged. Human linguistic review of draft material and real-device testing remain pending.
- Baseline audit: 5,941 of 7,207 senses lacked examples before this batch. Content coverage takes priority. The goal is independent learner lexicography, not reproducing a commercial dictionary.
- [Editorial standard](EDITORIAL_STANDARD.md).

## v0.8.1 – flashcards and spaced practice
- **Lernen** displays the count of cards due now. Only favourite records are included, with separate cards for homonyms. Unreviewed favourites are due immediately.
- Reveal the German definitions and example sentences, then self-rate the recall. Nochmal (10 minutes, resets stage), Schwer (12 hours initially or an earlier interval), Gut (advances one stage), Leicht (advances two stages). The interval ladder is 1, 3, 7, 14, 30, 60, 90 days; this is a simple heuristic, not a model of measured mastery.
- New, In Arbeit and Gefestigt count unreviewed, stages 0–3 and stages 4–7 respectively. The next due time is shown when none are currently due. Ratings are persisted immediately; unfinished rounds can be restarted from remaining due cards. Removed favourites leave the queue but retain their review progress if re-added.
- Existing v0.8.0 local lists migrate intact. Progress is device/browser-local, works offline once the app is cached, and does not require an account. Clear site data removes progress. Storage failures explicitly fall back to the current session.
- Lexical records, audio and pronunciation coverage unchanged. 17 deferred recording candidates remain outstanding. Automated store, DOM and service-worker tests pass; real-device v0.8.1 testing remains pending.

## v0.8.0 – local learning lists
- Mark any individual dictionary record with ☆; open **Favoriten** to review saved words. Homonyms have separate favorites.
- **Verlauf** keeps the last 100 explicitly opened dictionary records, newest first, without duplicates. Typing alone does not add history. Clear history independently of favorites.
- Lists are stored only in this browser using localStorage and work offline. No account or server sync. Clearing site data deletes lists. If storage is blocked or full, changes are session-only.
- Existing dictionary and audio content are unchanged, including all prior audio packets; the new module is cached with the app shell. Flashcards and spaced repetition were added in v0.8.1.
- 17 recording candidates remain pending: the source returned HTTP 429 with Retry-After 600 again; no new audio was downloaded or included.

## v0.7.1 – pronunciation expansion and offline continuity

12 additional high-frequency headwords now have licensed human recordings: mir, mich, dass, aber, so, hier, wenn, dich, ihr, nein, noch, nur.
- 2,033 headwords; 2,309 lexical records; 7,207 senses; 2,896 examples; 502 phrases; 120 conjugation tables. Lexical data unchanged.
- **144 human recordings covering 143 headwords and 1890 active synthetic pronunciations.** 144 MP3 compatibility copies; existing original and compatibility packets are reused byte-for-byte, avoiding repeat downloads.
- For the 22 recently upgraded headwords, prior synthetic media remains available as an explicitly identified fallback if both original and MP3 compatibility recordings are unavailable. It is not counted as active synthetic coverage.
- On-demand audio, alternating 100%/70% speed, pitch preservation and cache migration remain intact. 17 recording candidates remain deferred after HTTP 429 with Retry-After 600 seconds. No unverified media included.
- The PWA, search, grammar display and design are retained. A successful first visit and service-worker setup enable offline dictionary lookup; already downloaded audio packets can also work offline. Uncached audio requires a connection or available device TTS.
- Requires a modern browser, HTTPS or localhost. To run a local copy, use `python -m http.server 8000` in the root, then visit http://localhost:8000.
- See [DATA-LICENSE.md](DATA-LICENSE.md) and [v0.7.1 audio source metadata](data-reports/v071_sources.json). Original draft material still requires comprehensive human linguistic review.

## Tests

```sh
node tests/study.test.mjs
node tests/web_module.test.mjs
node tests/sw.test.mjs
python tests/verify_release.py
python tests/browser_audio.py  # optional actual Chromium with Playwright installed
```

## Deployment

GitHub Pages serves this directory directly from main. Test before committing; deploy matching HTML, versioned data and service worker together. Retain immutable v0.5.0, v0.6.0, v0.6.1, v0.6.2, v0.6.3, v0.6.4, v0.6.5, v0.6.6, v0.6.7, v0.6.8, v0.6.9 v0.7.0 v0.7.1 v0.8.0 and v0.8.1 assets: later releases reuse their audio packets. No backend or API keys are required.
