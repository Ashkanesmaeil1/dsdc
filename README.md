# DSDC – German–German Dictionary

Current release: **v0.6.7**. Independent German-language learner's dictionary.
[Open the dictionary](https://ashkanesmaeil1.github.io/dsdc/).

## v0.6.7 – daily routines and separable verbs

Five new headwords (ausziehen, umziehen, aufräumen, frühstücken, vorbereiten) and three revised headwords (einkaufen, mitbringen, abholen). Two distinct umziehen records differentiate prefix stress, auxiliary and separability.
- 2,022 headwords (+5); 2,298 lexical records (+6); **7,153 senses** (+38), **2,712 examples** (+103), 470 phrases (+18), and **105 conjugation tables**. Nine revised or added lexical records have Präsens, Präteritum, Perfekt, Konjunktiv II and imperative.
- **106 human recordings covering 105 headwords and 1,917 synthetic pronunciations.** Nine original CC BY-SA 4.0 recordings include two distinct WAV recordings for umziehen and seven Ogg recordings; three synthetic recordings are replaced.
- Previous audio packets remain immutable and reusable. The nine new recordings are in one on-demand packet, with cache migration.
- The PWA, search, grammar display and design are retained. A successful first visit and service-worker setup enable offline dictionary lookup; already downloaded audio packets can also work offline. Uncached audio requires a connection or available device TTS.
- Requires a modern browser, HTTPS or localhost. To run a local copy, use `python -m http.server 8000` in the root, then visit http://localhost:8000.
- See [DATA-LICENSE.md](DATA-LICENSE.md) and [v0.6.7 audio source metadata](data-reports/v067_sources.json). Original draft material still requires comprehensive human linguistic review.

## Tests

```sh
node tests/web_module.test.mjs
node tests/sw.test.mjs
python tests/verify_release.py
```

## Deployment

GitHub Pages serves this directory directly from main. Test before committing; deploy matching HTML, versioned data and service worker together. Retain immutable v0.5.0, v0.6.0, v0.6.1, v0.6.2, v0.6.3, v0.6.4, v0.6.5 and v0.6.6 assets: later releases reuse their audio packets. No backend or API keys are required.
