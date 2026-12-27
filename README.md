# DSDC – German–German Dictionary

Current release: **v0.7.0**. Independent German-language learner's dictionary.
[Open the dictionary](https://ashkanesmaeil1.github.io/dsdc/).

## v0.7.0 – pronunciation compatibility and resilience

Ten high-frequency headwords now have licensed human recordings: ich, du, nicht, es, und, wir, was, er, ein, wie.
- 2,033 headwords; 2,309 lexical records; 7,207 senses; 2,896 examples; 502 phrases; 120 conjugation tables. No lexical content changed.
- **132 human recordings covering 131 headwords and 1,902 synthetic pronunciations.** 132 MP3 compatibility copies preserve all originals and attribution, and are requested only when the original format is unsupported or fails. They are not counted as additional human recordings.
- Playback retains 100%/70% alternating speed and pitch preservation; retry after autoplay blocking does not change the requested speed. Cache write failures do not interrupt online playback, and immutable audio survives failed migration.
- Original audio packets and MP3 copies are downloaded on demand, never during initial dictionary load. Twenty-nine additional recording candidates were deferred after the source returned HTTP 429.
- The PWA, search, grammar display and design are retained. A successful first visit and service-worker setup enable offline dictionary lookup; already downloaded audio packets can also work offline. Uncached audio requires a connection or available device TTS.
- Requires a modern browser, HTTPS or localhost. To run a local copy, use `python -m http.server 8000` in the root, then visit http://localhost:8000.
- See [DATA-LICENSE.md](DATA-LICENSE.md) and [v0.7.0 audio source metadata](data-reports/v070_sources.json). Original draft material still requires comprehensive human linguistic review.

## Tests

```sh
node tests/web_module.test.mjs
node tests/sw.test.mjs
python tests/verify_release.py
python tests/browser_audio.py  # optional actual Chromium with Playwright installed
```

## Deployment

GitHub Pages serves this directory directly from main. Test before committing; deploy matching HTML, versioned data and service worker together. Retain immutable v0.5.0, v0.6.0, v0.6.1, v0.6.2, v0.6.3, v0.6.4, v0.6.5, v0.6.6, v0.6.7, v0.6.8 and v0.6.9 assets: later releases reuse their audio packets. No backend or API keys are required.
