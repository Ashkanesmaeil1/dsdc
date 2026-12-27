# DSDC learner dictionary editorial standard

**Acquisition-phase exception (v0.9.4 onward):** Before the 20,000-headword acquisition milestone, new source-derived headword drafts may be published without meanings or examples, explicitly marked as incomplete and excluded from spaced reviews until definitions exist. The editorial standard below continues to apply to completed articles, not headword-only drafts. Existing data must not be removed to improve metrics.

**Initial-definition phase (v0.9.10 onward):** The accelerated coverage initiative may publish one independently written meaning and one example per previously empty headword. Mark these with an explicit first-meaning note and original_draft provenance. This is incomplete editorial content. Full sense distinction, additional examples, patterns, collocations, grammar, IPA and independent review remain outstanding. Retain sound earlier material and avoid increasing coverage by duplicating lemmas or meanings.

## Scope
The owner requested a vocabulary-first product: stop new UI features after v0.8.1, continue essential bug fixes, dictionary accuracy, speed and offline reliability. Aim for the pedagogical depth of a strong German learner's dictionary through independent writing. Do not reproduce wording, example sentences, editorial ordering, or proprietary content from Langenscheidt or another commercial dictionary.

## Priority
1. Common everyday vocabulary and practical German in A1–B2 learner contexts, with priority for significant omissions.
2. High-frequency existing entries lacking examples or clear definitions.
3. Distinct senses, everyday register, common collocations, separable/reflexive verbs, government of cases and prepositions, then less common senses.
4. Licensed, attributed recording improvements after lexical quality.

## Every newly edited entry
- Preserve stable existing lexical IDs. Keep homonyms separate where grammatically or semantically justified.
- Check spelling, part of speech, syllabification, IPA, noun article and plural/genitive/declension, and verb forms/auxiliary where applicable. Avoid unverified forms.
- Write clear, independent German explanations; avoid circularity and advanced vocabulary where a simple accurate definition suffices.
- Distinguish meanings that genuinely differ; do not inflate sense counts with redundant paraphrases.
- Aim for at least three natural, independently authored sentences per sense: a short basic context, an everyday or professional context, and an example demonstrating important usage or grammar. Adjust if the sense does not warrant repetition.
- Include common word combinations and relevant sentence patterns (e.g. case government), usage notes or contrasts when they help prevent mistakes.
- Add related words and real fixed expressions when relevant. Distinguish exact synonyms from loose relations.
- Preserve source attribution for existing sourced material. Mark newly authored content original_draft until reviewed by a qualified German speaker or teacher.
- Audio status must be explicit: licensed recording, attributed synthetic audio, or device TTS fallback. Never present a synthetic recording as human.

## Release gate
Schema, stable IDs and related links, forms and search tests, regression of existing app and learning data, offline service worker, audio mapping, byte-size check; record before/after counts. Automated tests do not prove linguistic correctness. Human editorial review and device testing are separate quality gates.
