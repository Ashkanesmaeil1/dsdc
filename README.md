# DSDC – German–German Dictionary

Current release: **v0.5.0**. Independent, German-language learner's dictionary.
[Open the dictionary](https://ashkanesmaeil1.github.io/dsdc/).

## v0.5.0
- Static PWA with an install manifest, icons and versioned service-worker caching.
- Dictionary data and audio are independent compressed assets. Audio packets are fetched only when pronunciation is requested.
- 2,010 headwords; 2,284 lexical records; 6,850 senses; 1,675 examples; 63 verb conjugation tables. 41 unique human recordings and 1,969 synthetic pronunciations, unchanged from v0.4.6.
- Existing search, grammar, examples, UI and source credits are retained. After the first successful visit and service-worker setup, dictionary lookup works offline; previously downloaded audio packets can also work offline. Uncached audio needs a connection or device TTS.
- Requires a modern browser, HTTPS or localhost; opening index.html directly from a file no longer works. To test a local copy, run `python -m http.server 8000` in the root, then visit http://localhost:8000.
- See [DATA-LICENSE.md](DATA-LICENSE.md) and the per-entry source disclosures. Educational drafts have not yet received a comprehensive human editorial review.

## Deployment
GitHub Pages serves this directory directly from the main branch. The versioned assets are kept with the matching HTML and service worker; deploy them together. No backend or API keys are needed. For future updates, change the asset version and service-worker cache version together.
