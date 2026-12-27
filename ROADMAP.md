# DSDC — Master Roadmap to 20,000 Headwords

**Revised 27 December 2026: headword-first acceleration (owner decision).** Supersedes the paired expansion/repair pilot targets. Feature expansion remains frozen. Definitions, examples, and full grammar are a separate editorial phase **after** the 20,000 searchable headword milestone.

## 1. Verified status (v0.9.6)

| Metric | v0.9.5 | v0.9.6 | Target for acquisition |
|---|---:|---:|---:|
| Unique NFC headwords | 10,000 | 15,000 | 20,000 |
| Lexical records | 10,276 | 15,276 | report separately |
| Unique headwords with definitions | 2,167 | 2,167 | report separately |
| Headword-only drafts | 7,833 | 12,833 | report separately |
| Existing senses | 7,383 | 7,383 | no existing senses removed |
| Existing senses lacking examples | 5,769 | 5,769 | deferred for editorial phase |
| Examples (including fixed phrases) | 3,940 | 3,940 | deferred for editorial phase |
| Prior human / active bundled synthetic audio | 144 / 1,890 | unchanged | device TTS for new drafts |

The 20,000 target counts distinct NFC lemma spellings, never inflections or duplicate records. **A searchable headword is not a complete dictionary article.** Draft entries have no fabricated senses and do not participate in spaced reviews until they have definitions; they may be searched, favorited and opened. The app visibly marks them “Im Aufbau”. Original editorial pilot progress (+120/200 and 167/250 repairs) is historical, not a gate for the new strategy.

## 2. Acquisition milestones

| Milestone | Cumulative unique searchable headwords | Additional headwords |
|---|---:|---:|
| M1 v0.9.4 | 5,000 | +2,833 (complete) |
| M2 v0.9.5 | 10,000 | +5,000 (complete) |
| M3 v0.9.6 | 15,000 | +5,000 (complete) |
| M4 | 20,000 | +5,000 |

Batch sizes are targets, not promises: use different open lexical datasets and smaller sub-batches where validation/size requires. No forcing the count with spelling variants, non-lemmas or automated fabricated entries.

## 3. Acquisition pipeline

- Use attributable, reusable sources for lemma, word class, and available grammatical metadata. First bulk batch: German UniMorph candidate paradigms (English Wiktionary origin), ranked by the separate German FrequencyWords 2018 surface-form list, both with documented Creative Commons licenses. No Langenscheidt proprietary database extraction or redistribution. See DATA-LICENSE.md.
- Conservative automated filters: skip existing headwords, spelling variants and inflected forms (case-folded for collision checks); exclude nominalized verb/adjective candidates, ambiguous noun gender, nouns without attested plural, and a small manual exclusion list. Keep noun gender/plural and attested verb infinitives, without fabricated senses, IPA, or conjugations. The frequency ranking is approximate, not a CEFR classification. Human language review is pending; this pass is not complete lexical coverage.
- v0.9.6 uses compatible evidence from at least two of UniMorph, OdeNet 1.3 and UD German-GSD for each new lemma. Added 142 adverbs and common mass/plural-only nouns; source agreement is not individual linguistic validation. The filtered multi-source pool has approximately 514 unselected candidates before collision checks. Acquire additional licensed data for the final milestone, prioritize missing common words, and preserve the two-source check where practical. Do not over-represent nouns or verbs in the final dictionary. Review candidate quality and deduplicate across sources. See `scripts/build_headword_batch.py` and the release report.
- Preserve existing IDs, articles, definitions, examples, audio mappings and learning data. Independently verify every new headword is searchable; run DOM/search, study and offline cache tests before direct main update. Track the number of missing definitions separately from existing senses without examples.
- Scale gate at every 5,000 headwords: check initial transfer size, startup, search latency, and offline behavior. No production feature expansion to compensate for content gaps; minimal reliability and status display allowed. v0.9.6 initial payload 1,397,495 bytes; temporary 1.50 MB ceiling. Local exact search p95 ~0.011 ms; fuzzy search p95 ~91.75 ms in a 10-query sample (watch fuzzy search as the corpus grows). Node host tests only, physical mobile benchmarking pending.

## 4. Editorial phase (after acquisition)

1. Prioritize definitions for the headword-only drafts and preserve all existing senses. Validate POS, gender, plural, conjugation, IPA, register and actual meaning with permitted sources. Independently author learner-oriented German meanings with natural original examples.  
2. Address the older empty-example backlog (5,769 as of v0.9.4), then complete examples for new definitions. Aim for three original examples per common sense, useful collocations and explicit usage patterns, including grammar/case government. Rare meanings may have documented exceptions. 
3. Independent German linguistic review; report definition coverage, sense-example coverage, vocabulary review status, and audio coverage. A v1.0.0 quality release must not be described as complete solely because 20,000 headwords exist.
4. Resume selected product feature development only after owner approval. 

## 5. Release gate

Report headword count, fully defined headword count, headword-only draft count, number of unique lexical records, sense/empty-sense/example counts, sources and licenses, human review status, tests, performance, commit and deployment. Use existing app and direct main, preserve rollback history and keep prior versioned assets.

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
