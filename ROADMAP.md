# DSDC — Master Roadmap to 20,000 Headwords

**Phase 3 is active.** The 20,000 searchable spellings acquired by v0.9.7 all had a first definition by v0.9.20. The current goal is to distinguish everyday meanings with useful sentence patterns and examples. Feature expansion remains paused.

## 1. Verified status (v0.10.1)

| Metric | v0.10.0 | v0.10.1 |
|---|---:|---:|
| Unique NFC headwords | 20,000 | 20,000 |
| Lexical records | 20,278 | 20,278 |
| Headwords with at least one definition | 20,000 | 20,000 |
| Headword-only drafts | 0 | 0 |
| Spellings displayed with a middle dot | 1,590 | 18,632 |
| Lexical records with multiple senses | 1,708 | 1,908 |
| Spellings with a multi-sense record | 1,621 | 1,821 |
| Senses | 25,569 | 25,893 |
| Senses lacking examples | 5,769 | 5,769 |
| Examples including phrases | 23,372 | 24,744 |
| Human / active bundled synthetic recordings | 144 / 1,890 | unchanged |

The second batch revises four times as many headwords as the first. Its 524 meanings have 1,572 examples, including 200 retained sentences. Homonyms retain separate IDs. A single-sense record can be appropriate for a word with only one common meaning. Reading coverage is tracked separately. All 20,000 display strings recover the exact spelling after removal of middle dots. Independent review of the breaks is still pending.

| Examples per sense | v0.10.0 | v0.10.1 |
|---|---:|---:|
| None | 5,769 | 5,769 |
| One | 17,702 | 17,502 |
| Two | 1,126 | 1,126 |
| Three or more | 972 | 1,496 |

Counting examples attached directly to a sense, 18,276 spellings have at least one and 1,724 have none. Phrase examples are counted separately from direct sense coverage.

## 2. Acquisition milestones

| Milestone | Cumulative unique searchable headwords | Additional headwords |
|---|---:|---:|
| M1 v0.9.4 | 5,000 | +2,833 (complete) |
| M2 v0.9.5 | 10,000 | +5,000 (complete) |
| M3 v0.9.6 | 15,000 | +5,000 (complete) |
| M4 v0.9.7 | 20,000 | +5,000 (complete) |

Batch sizes are targets, not promises: use different open lexical datasets and smaller sub-batches where validation/size requires. No forcing the count with spelling variants, non-lemmas or automated fabricated entries.

## 3. Acquisition pipeline

- Use attributable, reusable sources for lemma, word class, and available grammatical metadata. First bulk batch: German UniMorph candidate paradigms (English Wiktionary origin), ranked by the separate German FrequencyWords 2018 surface-form list, both with documented Creative Commons licenses. No Langenscheidt proprietary database extraction or redistribution. See DATA-LICENSE.md.
- Conservative automated filters: skip existing headwords, spelling variants and inflected forms (case-folded for collision checks); exclude nominalized verb/adjective candidates, ambiguous noun gender, nouns without attested plural, and a small manual exclusion list. Keep noun gender/plural and attested verb infinitives, without fabricated senses, IPA, or conjugations. The frequency ranking is approximate, not a CEFR classification. Human language review is pending; this pass is not complete lexical coverage.
- Acquisition reached 20,000 searchable spellings in v0.9.7. The last 5,000 each had support from at least two datasets. The meaning phase began with 17,833 drafts. Review questionable lemmas and grammar during editing.
- Preserve existing IDs, articles, definitions, examples, audio mappings and learning data. Independently verify every new headword is searchable; run DOM/search, study and offline cache tests before direct main update. Track the number of missing definitions separately from existing senses without examples.
- Both dictionary packs load in parallel and are cached locally. Schema 5 embeds 17,563 short articles. Longer articles are stored separately and joined by ID. The build groups external articles by source revision and word class for compression and indexes each distinct form of a revised verb once. All conjugation cells remain available. Initial assets total 1,628,438 bytes, leaving 21,562 bytes below the 1.65 MB test budget. Check future batches against this limit. Physical device tests are pending.

## 4. Editorial phases

1. **Acquisition complete.** Preserve the 20,000 searchable spellings, stable IDs and source credits.
2. **First definitions complete.** Preserve earlier senses and examples. Keep first-pass articles marked as drafts pending review.
3. **Active – multiple meanings.** The first two batches cover 250 spellings. Aim for 200 or more spellings per batch where the number and complexity of uses permit. Prioritize common verbs, nouns, adjectives and function words with distinct missing uses. Check new readings alongside each batch. Distinguish everyday senses by context and grammatical pattern. Include an original example with each new sense, clarify register and separate homonyms where needed. Check rare words and ambiguous classifications individually.
4. **Examples.** Address the 5,769 older senses without examples, prioritizing the 1,724 spellings with no direct sense example. Work toward three natural examples per typical sense.
5. **Enrichment.** Add collocations, idioms, related words, inflections, IPA and audio.
6. **Quality review.** Arrange independent German language review and test on physical devices. Track first-definition coverage separately from article completeness. Resume feature development only with owner approval.

## 5. Release gate

Report headword count, headwords with at least one definition, headword-only draft count, number of unique lexical records, sense/empty-sense/example counts, sources and licenses, human review status, tests, performance, commit and deployment. Use existing app and direct main, preserve rollback history and keep prior versioned assets.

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

- v0.9.4 — headword acquisition milestone: +2,833 drafts (1,909 nouns, 924 verbs) from reusable sources; 5,000 searchable unique headwords. Existing meanings/examples and audio unchanged. 


- v0.9.5 — +5,000 source-derived headword-only drafts (2,620 nouns, 1,247 verbs, 1,133 adjectives); milestone 10,000 searchable headwords. Prior records, meanings, examples, and audio unchanged.

- v0.9.6 — +5,000 multi-source headword drafts (3,314 nouns, 931 adjectives, 613 verbs, 142 adverbs); milestone 15,000 searchable headwords, prior records unchanged.

- v0.9.7 — acquisition milestone reached with 3,188 new nouns, 875 verbs, 924 adjectives and 13 adverbs. All 20,000 exact spellings tested.

- v0.9.8 — 100 newly defined headwords, 160 senses, 480 new examples. All 20,000 spellings and existing review IDs retained.

- v0.9.9 — 120 more defined headwords, 213 senses, 639 examples, two homonym splits. Search tests cover all spellings and 164 indexed forms in this batch.

- v0.9.10 — 500 first-pass meanings and 500 examples, 44 selected grammar patches, reusable bulk pipeline and split compressed dictionary. All 20,000 unique spellings retained.

- v0.9.11 — 1,000 initial meanings and examples, 94 selected grammar patches, complete predecessor integrity, all 20,000 spellings and 442 indexed forms in the new batch tested.

- v0.9.12 — 1,000 initial definitions, 1,000 examples and 32 grammar or usage patches. Verified all spellings, 142 batch forms, unchanged records outside the queue and preserved audio index.

- v0.9.13 — 1,000 additional first meanings and examples, 34 grammar or usage patches, 128 indexed forms in this batch. The two-release comparison with v0.9.11 confirms 2,000 newly defined spellings with distinct examples and unchanged older senses.

- v0.9.14 — 2,000 first meanings and examples, 165 grammar or usage patches, 745 indexed forms in this batch. Verified all exact spellings, unchanged existing senses, stable IDs, simulated offline operation and study data.

- v0.9.15 — 2,000 first meanings and examples, 166 grammar or usage patches and 752 indexed forms tested. Verified lossless reconstruction of all v0.9.14 records and agreement between JavaScript and Python for the release packs.

- v0.9.16 — 2,000 first meanings and examples, 251 grammar or usage updates, 970 indexed forms tested. Added coverage for corrected plurals, homonyms, separable verbs and spelling notes. All 20,000 exact spellings and previous senses retained.

- v0.9.17 — 2,000 first meanings and examples, 310 grammar or usage updates and 998 indexed forms tested. Schema 3 preserves IDs in short articles. The decoder recovered every previous entry even when article order changed. Extended articles retain their full structure.

- v0.9.18 — 2,000 first definitions for nouns and 2,000 examples. The batch includes 489 grammar or usage changes and 1,394 indexed forms. All prior meanings, audio, IDs and source credits are retained. Coverage is 79.435%.

- v0.9.19 — 2,000 first definitions and examples for 1,404 nouns, 297 verbs and 299 adjectives. The batch includes 400 grammar or usage updates and 1,007 indexed forms. Tests verify prior meanings, source credits, IDs, audio, study data and simulated offline operation.

- v0.9.20 — The final 2,113 first definitions and examples bring coverage to 20,000 spellings. The batch includes 505 grammar or usage updates and 1,135 indexed forms. The initial download shrank by 6,787 bytes. Prior records retain their IDs and source credits.

- v0.10.0 — Started the polysemy pass with 50 separable verbs, 200 added senses and 700 added examples. All 250 edited senses have a pattern and three examples each. Tests cover 1,726 new search forms, conjugations, existing favorites, unchanged entries and simulated offline updates.

- v0.10.1 — Added reading strings for the full dictionary. Expanded 200 articles by 324 senses and 1,372 examples. Initial assets are 112,910 bytes smaller than in v0.10.0.
