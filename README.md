# DSDC – German–German Dictionary

Current release: **v0.6.6**. Independent German-language learner's dictionary.
[Open the dictionary](https://ashkanesmaeil1.github.io/dsdc/).

## v0.6.6 – food, cooking and personal care

Three new headwords (backen, putzen, duschen) and five revised headwords (essen, trinken, kochen, waschen, anziehen). The new backen homonyms separate baking (gebacken) and regional adhesion (gebackt).
- 2,017 headwords (+3); 2,292 lexical records (+4); **7,115 senses** (+35), **2,609 examples** (+126), 452 phrases (+24), and **98 conjugation tables**. Nine revised or added lexical records have Präsens, Präteritum, Perfekt and Konjunktiv II; imperative forms where applicable. Reflexive accusative and dative, separable anziehen, and alternative baking inflections are explained and searchable.
- **97 human recordings and 1,920 synthetic pronunciations.** Eight original CC BY-SA 4.0 recordings replace five synthetic clips and cover the three new headwords, with author and source disclosure.
- Previous audio packets remain immutable and reusable. The eight new recordings are in one new packet. Packets are fetched only on pronunciation demand; existing cached packets are migrated across updates.
- The PWA, search, grammar display and design are retained. A successful first visit and service-worker setup enable offline dictionary lookup; already downloaded audio packets can also work offline. Uncached audio requires a connection or available device TTS.
- Requires a modern browser, HTTPS or localhost. To run a local copy, use `python -m http.server 8000` in the root, then visit http://localhost:8000.
- See [DATA-LICENSE.md](DATA-LICENSE.md) and [v0.6.6 audio source metadata](data-reports/v066_sources.json). Original draft material still requires comprehensive human linguistic review.

## Tests

```sh
node tests/web_module.test.mjs
node tests/sw.test.mjs
python tests/verify_release.py
```

## Deployment

GitHub Pages serves this directory directly from main. Test before committing; deploy matching HTML, versioned data and service worker together. Retain immutable v0.5.0, v0.6.0, v0.6.1, v0.6.2, v0.6.3, v0.6.4 and v0.6.5 assets: later releases reuse their audio packets. No backend or API keys are required.
