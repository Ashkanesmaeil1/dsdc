# DSDC – German–German Dictionary

Current release: **v0.8.1**. Independent German-language learner's dictionary.
[Open the dictionary](https://ashkanesmaeil1.github.io/dsdc/).

## v0.8.1 – flashcards and spaced practice
- **Lernen** displays the count of cards due now. Only favourite records are included, with separate cards for homonyms. Unreviewed favourites are due immediately.
- Reveal the German definitions and example sentences, then self-rate the recall. Nochmal (10 minutes, resets stage), Schwer (12 hours initially or an earlier interval), Gut (advances one stage), Leicht (advances two stages). The interval ladder is 1, 3, 7, 14, 30, 60, 90 days; this is a simple heuristic, not a model of measured mastery.
- New, In Arbeit and Gefestigt count unreviewed, stages 0–3 and stages 4–7 respectively. The next due time is shown when none are currently due. Ratings are persisted immediately; unfinished rounds can be restarted from remaining due cards. Removed favourites leave the queue but retain their review progress if re-added.
- Existing v0.8.0 local lists migrate intact. Progress is device/browser-local, works offline once the app is cached, and does not require an account. Clear site data removes progress. Storage failures explicitly fall back to the current session.
- Lexical records, audio and pronunciation coverage unchanged. 17 deferred recording candidates remain outstanding. Automated store, DOM and service-worker tests pass; real-device v0.8.1 testing remains pending.

## v0.8.0 – local learning lists
- Mark any individual dictionary record with ☆; open **Favoriten** to review saved words. Homonyms have separate favorites.
- **Verlauf** keeps the last 100 explicitly opened dictionary records, newest first, without duplicates. Typing alone does not add history. Clear history independently of favorites.
- Lists are stored only in this browser using localStorage and work offline. No account or server sync. Clearing site data deletes lists. If storage is blocked or full, changes are session-only.
- Existing dictionary and audio content are unchanged, including all prior audio packets; the new module is cached with the app shell. Flashcards and spaced repetition were added in v0.8.1.
- 17 recording candidates remain pending: the source returned HTTP 429 with Retry-After 600 again; no new audio was downloaded or included.

## v0.7.1 – pronunciation expansion and offline continuity

12 additional high-frequency headwords now have licensed human recordings: mir, mich, dass, aber, so, hier, wenn, dich, ihr, nein, noch, nur.
- 2,033 headwords; 2,309 lexical records; 7,207 senses; 2,896 examples; 502 phrases; 120 conjugation tables. Lexical data unchanged.
- **144 human recordings covering 143 headwords and 1890 active synthetic pronunciations.** 144 MP3 compatibility copies; existing original and compatibility packets are reused byte-for-byte, avoiding repeat downloads.
- For the 22 recently upgraded headwords, prior synthetic media remains available as an explicitly identified fallback if both original and MP3 compatibility recordings are unavailable. It is not counted as active synthetic coverage.
- On-demand audio, alternating 100%/70% speed, pitch preservation and cache migration remain intact. 17 recording candidates remain deferred after HTTP 429 with Retry-After 600 seconds. No unverified media included.
- The PWA, search, grammar display and design are retained. A successful first visit and service-worker setup enable offline dictionary lookup; already downloaded audio packets can also work offline. Uncached audio requires a connection or available device TTS.
- Requires a modern browser, HTTPS or localhost. To run a local copy, use `python -m http.server 8000` in the root, then visit http://localhost:8000.
- See [DATA-LICENSE.md](DATA-LICENSE.md) and [v0.7.1 audio source metadata](data-reports/v071_sources.json). Original draft material still requires comprehensive human linguistic review.

## Tests

```sh
node tests/study.test.mjs
node tests/web_module.test.mjs
node tests/sw.test.mjs
python tests/verify_release.py
python tests/browser_audio.py  # optional actual Chromium with Playwright installed
```

## Deployment

GitHub Pages serves this directory directly from main. Test before committing; deploy matching HTML, versioned data and service worker together. Retain immutable v0.5.0, v0.6.0, v0.6.1, v0.6.2, v0.6.3, v0.6.4, v0.6.5, v0.6.6, v0.6.7, v0.6.8, v0.6.9 v0.7.0 v0.7.1 and v0.8.0 assets: later releases reuse their audio packets. No backend or API keys are required.
