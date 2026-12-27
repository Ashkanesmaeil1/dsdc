# DSDC — واژه‌نامهٔ آلمانی‌به‌آلمانی | Master Roadmap to 20,000 Headwords
**Baseline: v0.9.0 (27 December 2026).** Vocabulary-first plan; milestone targets are proposed, not completed work. New product features remain frozen at v0.8.1. Only dictionary content, correctness, essential bug fixes and scale/offline reliability are in scope.

## 1. Destination and numerical baseline
| Metric | Verified v0.9.0 | v1.0.0 acceptance target |
| --- | ---: | --- |
| Unique headwords (distinct NFC lemma spellings; case distinguished) | 2,047 | >=20,000 |
| Lexical records (homonyms/POS separated) | 2,323 | Report separately; do not inflate headword count |
| Senses | 7,231 | Report actual curated senses |
| Examples (senses and fixed phrases combined) | 2,983 | Report actual total; count sense examples independently |
| Senses without examples | 5,936 (82.09%) | 0, except documented unavoidable editorial exceptions |
| Senses with at least one example | 1,295 (17.91%) | 100% subject to explicit exceptions |
| Senses with fewer than three examples | 7,201 | 0 for common learner senses; document exceptions elsewhere |
| Human recordings | 144 (143 headwords) | Increase licensed coverage; report audio provenance and availability separately |
| Active bundled synthetic recordings | 1,890 | Never label synthetic as human; device fallback explicit |

Gap = 17,953 additional headwords. Three examples for the 5,936 currently empty senses alone would require 17,808 sentences. To bring **all current 7,231 senses** to at least three, without merging or removing senses, requires 19,212 additional sentences. These are baseline quantities; new entries introduce additional work. Do not count inflections, alternative spelling aliases or duplicate records as new headwords.

## 2. Source decision and independence
- The user's saved files are Langenscheidt_Grosworterbuch_Deutsch_als_Fremdsprache.apk, 02A5.prc (dictionary data), and 1A4B.prc (audio data). The prior Android trial identified the two PRC files; a complete extracted, validated, reusable lexical database has not been established. Availability of raw files does not establish redistribution/reuse permission.
- Treat Langenscheidt as a benchmark for pedagogical depth and presentation, not a bulk source of protected definitions, examples, audio, or editorial selection. Any proposed commercial data reuse requires confirmed appropriate permission before inclusion in the public GitHub repository.
- Use independent headword selection from attributable open frequency data and permitted lexical sources (the existing Wiktionary/Wiktextract pipeline and source/license records); write original learner examples and explanations. Record source snapshot, license, scope and provenance; no proprietary PRC extraction/import into DSDC.
- Avoid sweeping automatic imports of unverified forms. Rank by usage and learner usefulness (A1–B2 first, then advanced/general and domain vocabulary), not alphabet alone. Any CEFR label must have supporting evidence or be clearly editorially estimated.
- Reacquire authorized open corpus snapshots as needed. Existing local staging is only a small candidate file, not a 20,000-word corpus. Confirm access and license before ingestion; keep source metadata, not unnecessary raw corpus files, in the public repo.

## 3. Milestones

**Latest verified partial pilot — v0.9.3 batch 3:** 2,167 unique headwords (10.835% of 20,000); 7,383 senses; 3,940 examples including fixed phrases; empty senses 5,769 (baseline -167). Pilot: +120/200 headwords, 167/250 old gap repairs. Remaining 80 new lemmas and 83 repairs. No new features. Initial payload 1,017,762 bytes; the old 1 MB threshold has been exceeded. Temporary pilot ceiling 1.05 MB; benchmark actual devices and review data loading before larger expansion. Independent linguistic review and mobile timing pending.
These targets are cumulative; version numbers within v0.9.x can be incremental content releases. Each release includes both expansion and repair. New published everyday senses must have examples from their first appearance; additions must not increase the count of empty senses.

| Stage | Unique headwords | Remaining baseline empty senses | Deliverable |
| --- | ---: | ---: | --- |
| M0: v0.9.0 baseline | 2,047 | 5,936 | Counted and audited |
| M1: pipeline pilot | 2,247 (+200) | <=5,686 (repair >=250) | Repeatable candidate selection, independent authoring, validation, performance pilot |
| M2: core A1–B2 coverage | 5,000 | <=2,500 | Daily life, education, work, travel, administration, high-frequency verbs/adjectives |
| M3: broad intermediate coverage | 10,000 | 0 | Finish original empty-sense backlog; deepen common use and collocations |
| M4: advanced coverage | 15,000 | 0 | More C1-oriented, technical and figurative everyday usage with appropriate labels |
| M5: v1.0.0 stable dictionary | 20,000+ | 0 | All published senses have a natural example or explicit reviewed exception; core senses >=3; performance and human quality gates |

"Baseline empty senses" refers to the v0.9.0 set; retain stable sense IDs where feasible. Track total empty senses separately, including later additions, and prevent new empty senses. Do not silently erase missing meanings to improve metrics. Pilot first, then tune batch size: initially target 200–500 new headwords and 250–500 old-sense repairs per content release if quality is sustained. At 500 new headwords per release the remaining count alone would take 36 releases (ceiling); this is a throughput illustration, not a delivery-date promise. Set schedule only after actual pilot throughput and review capacity are measured.

## 4. Editorial production line for each batch
1. Build a ranked queue of missing frequent lemmas, weak existing entries and empty senses; prioritize most useful omitted words, not forms or duplicates.
2. Validate morphology, IPA and spelling from attributed permitted lexical references. Distinguish homonyms and genuine separate meanings.
3. Independently author learner-friendly German explanations, typical collocations and relevant patterns, case government, verb auxiliary/reflexive/separable usage, and contextual contrasts. Add >=3 original natural examples per common sense (simple, everyday, grammar/usage variation), at least one per rare meaningful sense, with documented exceptions only.
4. Preserve stable IDs and all unrelated entries; track provenance, editorial draft vs independently reviewed statuses, and search forms. Keep prior voices intact and label newly generated/device speech appropriately.
5. Run language lint, entity/schema and SQLite checks, cross-link integrity, duplicate headword/sense/example checks, actual search/forms regression, learning-list compatibility, service-worker offline cache tests, and size/latency checks. Human German-language review samples each batch, corrects flagged items, and records reviewed vs draft counts. Automated checks are not linguistic certification.
6. Release directly to main after tests, verify GitHub Pages deployment and retain rollback history. Report before/after totals and the list of new/changed IDs. Keep a private review queue of rejected entries/reasons; never publish unverified candidate text simply to increase count.

## 5. Technical scale gate (not new features)
The current app was optimized for ~2,000 headwords and its initial payload is ~0.96 MB. At 20,000 headwords, expanded examples and grammar will make the current single compressed dictionary much larger. Benchmark on the existing iPhone/Android devices and a representative desktop at the pilot and every 5,000 headwords. Track compressed initial download, full offline download/storage, cold startup, warm startup, and p50/p95 search latency. Keep the user-tested fast/offline experience; locally load compact indexes/chunk only as necessary, with robust cache migration. Retain offline lookup after a deliberate successful cache preparation and clearly distinguish uncached audio. Do not sacrifice stable IDs, favorites, history, flashcards, or offline usability for volume.

## 6. Release scorecard (mandatory)
- Unique headwords / target 20,000, new headwords in release, lexical record/POS counts.
- Total senses, examples in senses (separate from phrases), coverage at >=1 and >=3, baseline backlog, new empty senses, documented editorial exceptions.
- Counts of sourced vs independently drafted vs human-reviewed records; rejected candidate counts and reasons; sample review outcomes.
- Audio counts by human/licensed synthetic/device fallback, known coverage gaps.
- Test results, performance metrics, real-device test status, commit and Pages deployment state.
- Explicit progress and next batch; preserve the historical reports. A release is not called finished simply because a number increased.

## Release history
- v0.5.0 – architecture, loading performance, PWA. Completed and user-tested.
- v0.6.0 – expand vocabulary and grammar; first editorial group completed: sprechen, sagen, fragen, antworten, wissen, kennen, denken, glauben. Second editorial group completed in v0.6.1: lesen, schreiben, hören, verstehen, erklären, erzählen, zeigen, lernen. Third editorial group completed in v0.6.2: arbeiten, brauchen, wohnen, leben, kaufen, bezahlen, suchen, warten. Fourth editorial group completed in v0.6.3: helfen, bitten, danken, entschuldigen, einladen, besuchen, anrufen, schicken. Fifth editorial group completed in v0.6.4: bestellen, reservieren, buchen (new), mieten, kosten, verkaufen, wählen, probieren. Sixth editorial group completed in v0.6.5: öffnen, schließen, beginnen, enden, aufstehen, aufhören, schlafen, aufwachen (new). Seventh editorial group completed in v0.6.6: essen, trinken, kochen, backen (new, two homonyms), waschen, putzen (new), duschen (new), anziehen. Eighth editorial group completed in v0.6.7: ausziehen, umziehen (two homonyms), einkaufen, aufräumen, frühstücken, vorbereiten, mitbringen, abholen. Ninth editorial group completed in v0.6.8: vereinbaren, absagen, verschieben, teilnehmen, anmelden, ausfüllen, unterschreiben, beantragen. Tenth editorial group completed in v0.6.9: einsteigen, aussteigen, umsteigen, abfahren, ankommen, abreisen, losfahren, zurückkommen. Further content batches remain.
- v0.7.0 – initial pronunciation upgrade: ten common headwords, original media and 132 MP3 compatibility copies, retry resilience and cache migration. v0.7.1 – 12 additional verified recordings, compatibility packet reuse and legacy synthetic fallback. 17 deferred recordings and real-device checks remain.
- v0.8.0 – local favourites and opened-word history (complete); offline persistence, no backend.
- v0.8.1 – flashcards, due review queue, local progress and four-level spaced practice based on favourites (complete; real-device testing pending).
- Feature expansion paused at v0.8.1 by owner request. Learning statistics and export/import are deferred.
- v0.9.0 – vocabulary-first editorial phase: 14 new everyday/administrative nouns and 3 enriched existing nouns, 87 original examples.
- v0.9.0 — vocabulary-first phase: 14 new nouns, 3 existing improved, 87 new original examples.

- v0.9.1 — pilot batch 1: +30 headwords, 55 empty senses repaired, 282 examples; pilot partially complete.

- v0.9.2 — pilot batch 2: +40 headwords, 55 empty senses repaired, 309 examples; pilot cumulative 70/200 and 110/250.

- v0.9.3 — pilot batch 3: +50 headwords, 57 empty senses repaired, 366 examples; cumulative pilot 120/200 and 167/250.
