# DSDC – German–German Dictionary

Current release: **v0.6.8**. Independent German-language learner's dictionary.
[Open the dictionary](https://ashkanesmaeil1.github.io/dsdc/).

## v0.6.8 – appointments, registration and administration

Seven new headwords (vereinbaren, absagen, verschieben, teilnehmen, anmelden, ausfüllen, beantragen) and one revised headword (unterschreiben). The group distinguishes arranging, cancelling and rescheduling an appointment, registering for a course, attending, filling in and signing forms and requesting official services.
- 2,029 headwords (+7); 2,305 lexical records (+7); **7,188 senses** (+35), **2,804 examples** (+92), 486 phrases (+16), and **113 conjugation tables**. Eight added or revised lexical records have Präsens, Präteritum, Perfekt, Konjunktiv II and imperative.
- **114 human recordings covering 113 headwords and 1,916 synthetic pronunciations.** Eight original CC BY-SA 4.0 Ogg recordings replace one synthetic recording and cover the new headwords.
- Previous audio packets remain immutable and reusable. The eight new recordings are in one on-demand packet, with cache migration.
- The PWA, search, grammar display and design are retained. A successful first visit and service-worker setup enable offline dictionary lookup; already downloaded audio packets can also work offline. Uncached audio requires a connection or available device TTS.
- Requires a modern browser, HTTPS or localhost. To run a local copy, use `python -m http.server 8000` in the root, then visit http://localhost:8000.
- See [DATA-LICENSE.md](DATA-LICENSE.md) and [v0.6.8 audio source metadata](data-reports/v068_sources.json). Original draft material still requires comprehensive human linguistic review.

## Tests

```sh
node tests/web_module.test.mjs
node tests/sw.test.mjs
python tests/verify_release.py
```

## Deployment

GitHub Pages serves this directory directly from main. Test before committing; deploy matching HTML, versioned data and service worker together. Retain immutable v0.5.0, v0.6.0, v0.6.1, v0.6.2, v0.6.3, v0.6.4, v0.6.5, v0.6.6 and v0.6.7 assets: later releases reuse their audio packets. No backend or API keys are required.
