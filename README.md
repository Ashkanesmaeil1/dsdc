# DSDC – German–German Dictionary

Current release: **v0.6.5**. Independent German-language learner's dictionary.
[Open the dictionary](https://ashkanesmaeil1.github.io/dsdc/).

## v0.6.5 – daily routines, beginnings and endings

One new independent headword (aufwachen) and seven revised headwords (öffnen, schließen, beginnen, enden, aufstehen, aufhören, schlafen).
- 2,014 headwords (+1); 2,288 lexical records (+1); **7,080 senses** (+30), **2,483 examples** (+130), 428 phrases (+26), and **91 conjugation tables**. Eight revised or added lexical records have Präsens, Präteritum, Perfekt and Konjunktiv II; imperative forms where applicable. Separable prefix forms (aufsteht, aufzustehen, aufwacht, aufzuwachen) and haben vs sein in the perfect are explained.
- **89 human recordings and 1,925 synthetic pronunciations.** Eight original CC BY-SA 4.0 recordings replace seven synthetic clips and cover the new headword, with author and source disclosure.
- Previous audio packets remain immutable and reusable. The eight new recordings are in one new packet. Packets are fetched only on pronunciation demand; existing cached packets are migrated across updates.
- The PWA, search, grammar display and design are retained. A successful first visit and service-worker setup enable offline dictionary lookup; already downloaded audio packets can also work offline. Uncached audio requires a connection or available device TTS.
- Requires a modern browser, HTTPS or localhost. To run a local copy, use `python -m http.server 8000` in the root, then visit http://localhost:8000.
- See [DATA-LICENSE.md](DATA-LICENSE.md) and [v0.6.5 audio source metadata](data-reports/v065_sources.json). Original draft material still requires comprehensive human linguistic review.

## Tests

```sh
node tests/web_module.test.mjs
node tests/sw.test.mjs
python tests/verify_release.py
```

## Deployment

GitHub Pages serves this directory directly from main. Test before committing; deploy matching HTML, versioned data and service worker together. Retain immutable v0.5.0, v0.6.0, v0.6.1, v0.6.2, v0.6.3 and v0.6.4 assets: later releases reuse their audio packets. No backend or API keys are required.
