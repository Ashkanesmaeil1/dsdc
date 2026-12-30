# DSDC accelerated editorial workflow

The owner approved increasing the coverage of previously undefined headwords before completing all sense distinctions and examples. A pilot contains one meaningful German definition and one original example per headword. The first pass remains an editorial draft. This workflow accepts authored input. It does not invent or automatically certify definitions.

## Prepare a batch

The existing pinned FrequencyWords German list is required as a local input for planning (see DATA-LICENSE.md). One line per original ranked token, including blank lines for excluded tokens. The plan only selects current headword drafts without senses. Rank approximates surface-form frequency, so it is not a CEFR level. Exclude uncertain candidates for subsequent review using the optional list.

```sh
python scripts/bulk_editorial.py plan --prior assets/0.9.10 --ranks full-ranks.txt --count 1000 --dest editorial/next
```

Outputs include a single queue plus disjoint queues for nouns, verbs, adjectives and adverbs. Writers can process those queues independently. Each input line is `lemma|definition|example`, using Unicode NFC and original natural German text. Supply one first-pass meaning and an example that illustrates it. Pass additional input files when the groups are merged. Keep grammar fixes in a JSON mapping keyed by lemma; allowed corrections cover article, plural, genitive and optional note. For a plural-only noun, set `pluralOnly: true` with article `die` and the plural form; no singular gender is assigned. For a future homonym split or a complete morphological table, use dedicated editorial changes. Recheck any questionable imported grammar.

## Reproduce the pilot

```sh
python scripts/bulk_editorial.py build --prior assets/0.9.9 \
  --queue editorial/v0910/queue.json --input editorial/v0910/initial.psv \
  --grammar editorial/v0910/grammar.json --release 0.9.10 \
  --out assets/0.9.10 --report data-reports/v0910_meanings.json
```

The tool validates disjoint POS groups concurrently, rejects missing or extra rows, stale IDs, invalid entries and repeated examples, and applies all changes after validation. It preserves existing records and provenance. A Python pack round trip is checked before writing. It emits a deterministic compressed core and content pack plus a report. Source attribution and any known grammar are preserved in the core. The two gzip files share a schema and release identifier. The browser hydrates them into the existing data model and rejects incompatible or incomplete article packs. Keep the release decoder, app entry module, index and service worker in sync, retain previous versioned assets and run the regression suite.

## Release checks

```sh
python tests/verify_release.py
node tests/sw.test.mjs
node tests/study.test.mjs
node tests/headwords.test.mjs
node tests/web_module.test.mjs
node tests/compact.test.mjs
```

Inspect the output, verify unchanged records, record metrics and test on real devices when available. Automated checks do not validate linguistic truth. Avoid describing first-pass definitions as complete dictionary articles. The remaining editorial passes cover additional meanings, examples, grammar, collocations, pronunciation and independent human review.


## Reproduce the 1,000-word batch (v0.9.11)

```sh
python scripts/bulk_editorial.py build --prior assets/0.9.10   --queue editorial/v0911/queue.json --input editorial/v0911/batch*.psv   --grammar editorial/v0911/grammar.json --release 0.9.11   --out assets/0.9.11 --report data-reports/v0911_meanings.json
```

The ten authored shards contain exactly 100 entries each. The queue retains the original source-ranked IDs, and the build checks all POS groups in parallel before changing data. The selected grammar file adds the plural-only handling for Geschwister, Pommes and Süßigkeiten. It documents cases such as Gefangener, which needs the article and inflection explained in a note because the underlying spelling is the indefinite adjectival form. The 1,000 selected definitions are still first-pass work.

## Reproduce v0.9.12

The queue uses ranks recorded in the four acquisition reports. Selection was made separately by part of speech, skipping ambiguous candidates. The six files contain 115 adverbs, 189 adjectives, 192 verbs, 187 nouns, 197 adjectives and 120 verbs respectively. All 1,000 examples must be unique across the batch and absent from the existing dictionary.

```sh
python scripts/bulk_editorial.py build --prior assets/0.9.11 \
  --queue editorial/v0912/queue.json --input editorial/v0912/batch*.psv \
  --grammar editorial/v0912/grammar.json --release 0.9.12 \
  --out assets/0.9.12 --report data-reports/v0912_meanings.json
```

Run all five release checks above. Selected noun patches align the article and plural with the intended meaning, including das Siegel, die Taube and der Zoll. The human review stage still applies.

## Reproduce v0.9.13

Build v0.9.12 first or use its published packs. The next five files (batch11 through batch15) add 194 adjectives, 195 verbs, 191 nouns, 193 adjectives and 227 verbs respectively. Ranks use the same acquisition reports as v0.9.12.

```sh
python scripts/bulk_editorial.py build --prior assets/0.9.12 \
  --queue editorial/v0913/queue.json --input editorial/v0913/batch*.psv \
  --grammar editorial/v0913/grammar.json --release 0.9.13 \
  --out assets/0.9.13 --report data-reports/v0913_meanings.json
```

Run all five checks. The Python verification also compares with v0.9.11, verifying the combined 2,000 previously undefined spellings, unchanged earlier senses, disjoint IDs and distinct new example sentences. DOM checks cover das Pony and das Plastik in their intended readings.

## Reproduce v0.9.14

The queue uses ranks from the existing acquisition reports. Source files 01–06 cover nouns, 07/09/11 adjectives and 08/10/12 verbs. The queue retains the original grammar before corrections. The separate grammar file covers selected articles, plurals and usage notes, including plural-only Großeltern, der Kiefer, das Maß and das Jugendamt.

```sh
python scripts/bulk_editorial.py build --prior assets/0.9.13 \
  --queue editorial/v0914/queue.json --input editorial/v0914/batch*.psv \
  --grammar editorial/v0914/grammar.json --release 0.9.14 \
  --out assets/0.9.14 --report data-reports/v0914_meanings.json
```

Run the release checks from that release. Its verifier compares all records against v0.9.13, checks the 2,000-word coverage gain, validates distinct definitions and examples, and tests spelling in examples for nouns and adjectives. Verbs also appear in inflected or separated forms. The DOM test verifies that a saved headword with a new definition becomes available for review.

## Reproduce v0.9.15

The six batcha files cover nouns, the three batchb files verbs and the two batchc files adjectives. The queue retains acquisition ranks and original grammar. The separate grammar file includes plural-only Sommerferien and the plural Sträuße for bouquets.

```sh
python scripts/bulk_editorial.py build --compact --prior assets/0.9.14 \
  --queue editorial/v0915/queue.json --input editorial/v0915/batch*.psv \
  --grammar editorial/v0915/grammar.json --release 0.9.15 \
  --out assets/0.9.15 --report data-reports/v0915_meanings.json

python tests/verify_release.py
node tests/sw.test.mjs
node tests/study.test.mjs
node tests/headwords.test.mjs
node tests/web_module.test.mjs
node tests/compact.test.mjs
```

Use `--compact` for the schema 2 loader. With neither packing flag the builder still produces schema 1 for earlier releases. Python reads all three formats. The new loader checks both schema and release before joining the two packs. A default ID is inferred only for known word classes, and exceptions remain explicit. Each entry receives independent default arrays and objects. An omitted editorial status in the original data is distinguished from a headword draft. The last test re-encodes the entire preceding release and compares both loaders, then checks every current record against the Python decoder.

## Reproduce v0.9.16

The seven batchn files cover nouns, the two batchv files verbs and the two batcha files adjectives. The queue keeps the previous grammar and existing acquisition ranks. The separate patches include readings such as *das Rentier* and *der Otter* and correct plural forms such as *Stammgäste*, *Spektren* and *Schweineställe*.

```sh
python scripts/bulk_editorial.py build --compact --prior assets/0.9.15 \
  --queue editorial/v0916/queue.json --input editorial/v0916/batch*.psv \
  --grammar editorial/v0916/grammar.json --release 0.9.16 \
  --out assets/0.9.16 --report data-reports/v0916_meanings.json
```

Run the six release checks above. The Python verifier checks the full rebuild against v0.9.15 and the published v0.9.16 data, including all previous senses and source metadata. The headword and display tests check all indexed forms in the new batch and selected plural searches, separable verbs, spelling notes and noun articles.

## Reproduce v0.9.17

Use the published v0.9.16 assets as input. The 11 authored files cover 1,363 nouns (batchn), 389 verbs (batchv) and 248 adjectives (batcha). The queue contains the original grammar and acquisition ranks. The separate grammar file records article, plural and usage changes.

```sh
python scripts/bulk_editorial.py build --short-articles --prior assets/0.9.16 \
  --queue editorial/v0917/queue.json --input editorial/v0917/batch*.psv \
  --grammar editorial/v0917/grammar.json --release 0.9.17 \
  --out assets/0.9.17 --report data-reports/v0917_meanings.json
```

Run all six release checks above. The schema 3 builder uses the compact core and encodes eligible articles as `[id, definition, example]` with an optional fourth string containing the rest of the usage note. It uses the short form only when expanding it recreates the entire original article. An extra example, second sense, nonstandard sense ID, label, phrase or additional field keeps the full article. Both decoders join the packs by explicit ID. The tests cover malformed rows, reordered articles, reconstruction of the previous release, all 11,500 short articles and equality of the Python and JavaScript outputs.

## Reproduce v0.9.18

The queue selects 2,000 nouns from v0.9.17 without a first definition, using recorded acquisition ranks starting at 39,200. The 21 files follow rank order with some entries deferred for individual review. The saved queue fixes the exact selection. The grammar and usage file covers 489 nouns.

```sh
python scripts/bulk_editorial.py build --short-nouns --prior assets/0.9.17 \
  --queue editorial/v0918/queue.json --input editorial/v0918/batch*.psv \
  --grammar editorial/v0918/grammar.json --release 0.9.18 \
  --out assets/0.9.18 --report data-reports/v0918_meanings.json
```

Schema 4 retains schema 3 article IDs. A regular noun can use `[lemma, article, plural, sourceIndices, active]`. A plus sign at the beginning of the plural introduces a suffix appended to the lemma. A single plus sign means the plural equals the lemma. A null value means no plural is recorded. The active flag indicates an original draft with an article. Gender, default IDs and indexed forms are restored in both decoders. Only rows that reproduce the input exactly use this shorthand. Other rows, including nonstandard forms, continue to use the full object.

Run the six release checks above. The compact test verifies all previous records in JavaScript and compares the current production data to the Python output. The Python verifier also checks reconstruction from the saved queue and malformed noun records. Older releases still use their original build flags.

## Reproduce v0.9.19

The saved queue selects 1,404 nouns, 297 verbs and 299 adjectives from v0.9.18. The ranks are from the existing acquisition reports. The 21 input files follow rank order within each word class, with some groups and individual words deferred. The grammar file contains 400 entries.

```sh
python scripts/bulk_editorial.py build --inline-articles --prior assets/0.9.18 \
  --queue editorial/v0919/queue.json --input editorial/v0919/batch*.psv \
  --grammar editorial/v0919/grammar.json --release 0.9.19 \
  --out assets/0.9.19 --report data-reports/v0919_meanings.json
```

Schema 5 embeds eligible single-sense articles directly in their core row. The former active flag can hold an array of the definition, example and optional usage-note suffix. The owning record supplies the ID. In that example only, a tilde stands for an exact, case-sensitive occurrence of the lemma. If the original example contains a literal tilde, the article stays in the content pack with an explicit ID. Complex articles keep their full structure.

Run the six release checks above. The Python verifier rebuilds the release, exercises all five formats and checks literal tildes and repeated words. The JavaScript tests compare all records to Python, verify the previous release with the new encoder, and reject malformed embedded data or two articles for the same record.

## Reproduce v0.9.20

The saved queue contains all 2,113 empty records in v0.9.19. The 24 PSV files group them by original word class. The queue retains the original metadata for input checks. The report uses the edited word classes. The 505 patches include corrections from adjective to adverb and adverb to preposition. Entry IDs remain stable. For proper names normally used without an article, the build removes inherited articles, gender, plurals and plural search forms.

```sh
python scripts/bulk_editorial.py build --inline-articles --dense-gzip --prior assets/0.9.19 \
  --queue editorial/v0920/queue.json --input editorial/v0920/batch*.psv \
  --grammar editorial/v0920/grammar.json --release 0.9.20 \
  --out assets/0.9.20 --report data-reports/v0920_meanings.json
```

The optional dense gzip flag requires the libdeflate shared library on the build host. It uses level 12 and compares every decompressed byte with the original UTF-8 data before writing. Both files are ordinary gzip with schema 5 JSON and work with the existing browser decoder. Earlier build commands retain Python gzip at level 9.

Run the six release checks above. They now verify that every previously empty record received a definition and an example, all earlier senses remain unchanged and a saved favorite such as Postkarte is eligible for flashcard review.

## Reproduce v0.10.0

From the repository root with Python and the libdeflate shared library available, run the following command and then the six release checks above.

```sh
python scripts/build_polysemy_v0100.py
```

The build reads v0.9.20 and the six editorial files in editorial/v0100. Each bracketed heading gives a syllabified verb and its perfect auxiliary. The value `both` is used when different senses take different auxiliaries. Each following line supplies the sentence pattern, definition, three examples and an optional usage note, separated by vertical bars. In the first row only, the first example field must be `=`. This retains the previous sentence under its original sense ID. When splitting a combined definition, the first reading is the one illustrated by that sentence.

The paradigm file contains a base infinitive, broad IPA, participle, singular imperative options and six forms each for present, simple past and Konjunktiv II. A final `=` repeats the simple past series for regular verbs. The person order is ich, du, er/sie/es, wir, ihr, sie/Sie. The build creates separate and joined verb forms, infinitives with zu, perfect forms, imperatives and selected reflexive forms. It retains all conjugation cells and stores each distinct spelling only once for search.

External articles are grouped by source revision and part of speech before gzip compression. The core stays in its original order, and both decoders join the articles by stable ID. The release verifier also runs the earlier first-pass tests, compares all untouched entries with the prior version, checks example retention, unique additions and form coverage, and reconstructs the new packs. The browser modules and audio index are copied from v0.9.20 with only the version check in main.mjs updated.

## Reproduce v0.10.1

Run from the repository root with the same libdeflate installation as the previous batch.

```sh
python scripts/build_polysemy_v0101.py
python tests/verify_release.py
for suite in sw study headwords web_module compact; do node tests/$suite.test.mjs || exit 1; done
```

The build reads v0.10.0 and [editorial/v0101](editorial/v0101/) and regenerates the core, content and report. The release-specific browser files, including the decoder with the MIT notice, are checked in. No online dictionary or hyphenation tool is needed to reproduce the release.

Each first row contains the exact headword, usage pattern, definition and two new examples separated by pipes. The original sentence remains the first example. A continuation starts with a plus sign and contains a pattern, definition and three examples. Each primary row must select a unique single-sense draft. The builder checks duplicate examples against the entire previous release and the current batch. Verb rows in paradigms.psv supply infinitive, broad IPA, participle, auxiliary, third-person present, simple past, Konjunktiv II and imperative options. An equals sign reuses the past for the subjunctive.

Keep readings.txt as one UTF-8 display string per distinct spelling, including unchanged monosyllables. Stripping the middle dots must recover the original spelling exactly. Recheck loanwords, compounds and unusual readings when editing. Keep the source notice with any distributions of the derived data.

Schema 6 stores the dotted heading once. Both decoders recover plain spellings before constructing IDs and inflections. Simple regular records can use four fields, while compact noun rows keep five. Repeated sequences of form tags are indexed once and expanded with the corresponding texts. The release tests compare every decoded record with the Python build, exercise all 20,000 plain and learner spellings, and check original sentences, study state, media and the previous release.
