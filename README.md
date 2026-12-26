# DSDC – German–German Dictionary

Current release: **v0.6.3**. Independent German-language learner's dictionary.
[Open the dictionary](https://ashkanesmaeil1.github.io/dsdc/).

## v0.6.3 – social interaction verbs

Eight learner-oriented verb entries revised: helfen, bitten, danken, entschuldigen, einladen, besuchen, anrufen, schicken.
- 2,010 headwords; 2,284 lexical records; **7,024 senses** (+29), **2,241 examples** (+124), 376 phrases (+24), and **75 conjugation tables**. All eight main entries have Präsens, Präteritum, Perfekt, Konjunktiv II and imperative forms. Dative versus accusative, reflexive constructions and separable prefixes are explained, including searchable joined and separated forms.
- **73 human recordings and 1,937 synthetic pronunciations.** Eight original CC BY-SA 4.0 recordings replace synthetic clips for the revised verbs, with author and source disclosure.
- Previous audio packets remain immutable and reusable. The eight new recordings are in one new packet. Packets are fetched only on pronunciation demand; existing cached packets are migrated across updates.
- The PWA, search, grammar display and design are retained. A successful first visit and service-worker setup enable offline dictionary lookup; already downloaded audio packets can also work offline. Uncached audio requires a connection or available device TTS.
- Requires a modern browser, HTTPS or localhost. To run a local copy, use `python -m http.server 8000` in the root, then visit http://localhost:8000.
- See [DATA-LICENSE.md](DATA-LICENSE.md) and [v0.6.3 audio source metadata](data-reports/v063_sources.json). Original draft material still requires comprehensive human linguistic review.

## Tests

```sh
node tests/web_module.test.mjs
node tests/sw.test.mjs
python tests/verify_release.py
```

## Deployment

GitHub Pages serves this directory directly from main. Test before committing; deploy matching HTML, versioned data and service worker together. Retain immutable v0.5.0, v0.6.0, v0.6.1 and v0.6.2 assets: later releases reuse their audio packets. No backend or API keys are required.
