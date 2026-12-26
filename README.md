# DSDC – German–German Dictionary

Current release: **v0.6.0**. Independent, German-language learner's dictionary.
[Open the dictionary](https://ashkanesmaeil1.github.io/dsdc/).

## v0.6.0 – editorial vocabulary deepening

Eight communication and cognition verbs revised: sprechen, sagen, fragen, antworten, wissen, kennen, denken, glauben.
- 2,010 headwords; 2,284 lexical records; **6,904 senses** (+54), **1,828 examples** (+153) and 64 verb conjugation tables. All eight edited verbs have Präsens, Präteritum, Perfekt, Konjunktiv II, and imperative forms.
- 49 unique human recordings and 1,961 synthetic pronunciations. Eight original CC BY-SA 4.0 recordings replace the synthetic clips for the edited verbs, with author/source disclosures.
- 51 existing v0.5.0 audio packets remain immutable and reusable; only the eight new original recordings are in a new packet. Packets are fetched only on pronunciation demand. Existing cached packets are migrated across the update.
- The PWA, search, grammar rendering and existing design are unchanged. After a successful first visit and service-worker setup, lookup works offline, and previously downloaded audio can work offline. Uncached clips need a connection or available device TTS.
- Requires a modern browser, HTTPS or localhost. To run a local copy, use `python -m http.server 8000` in the root, then http://localhost:8000.
- See [DATA-LICENSE.md](DATA-LICENSE.md) and [v0.6.0 source metadata](data-reports/v060_sources.json). All editorial content remains a draft pending comprehensive human review.

## Tests

```sh
node tests/web_module.test.mjs
node tests/sw.test.mjs
python tests/verify_release.py
```

## Deployment

GitHub Pages serves this directory directly from main. Test before committing; deploy matching HTML, versioned data and service worker together. Keep immutable v0.5.0 audio paths because v0.6.0 uses them. No backend or API keys are required.
