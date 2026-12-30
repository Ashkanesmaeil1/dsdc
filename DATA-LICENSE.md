# DSDC development data – provenance and reuse

## v0.10.1 learner readings and multiple meanings

The [reading index](editorial/v0101/readings.txt) adapts boundary data from the [German Wortliste, revision 4330a0b](https://github.com/hyphenation/languages-german/blob/4330a0b1254e88615cb4c83e4b3dc2f0810c76d9/wortliste). See the [MIT copyright and permission notice](editorial/v0101/WORTLISTE-LICENSE.txt), also included in the shipped decoder. Of the 20,000 existing DSDC spellings, 18,451 matched usable entries in the source before editorial adjustments. Existing readings, individual corrections and suggested boundaries from Pyphen 0.17.2 with de_DE patterns helped fill gaps. A [German Wiktionary comparison list](https://gist.github.com/msiemens/2aac63cf8d1b88c48d33c9c82f8f8e15) was used to flag differences. The patterns, comparison list and tools are not bundled. The index normalizes separators to middle dots and allows learner divisions such as *A·bend*, even where a one-letter line break would be inappropriate in typesetting.

The 200 expanded records retain their credits, first sense IDs and original example sentences. DSDC supplied the German explanations, patterns, extra examples, grammar notes and verb paradigms in [editorial/v0101](editorial/v0101/). All new material remains draft content. No commercial dictionary text, recordings or proprietary databases were added.

## v0.10.0 multiple meanings

The 50 existing records keep their lexical IDs, source credits, initial sense IDs and original example sentences. DSDC revised the first definitions, separating previously combined uses, and wrote 200 additional meanings and 700 additional examples. The patterns, grammar notes and base paradigms in editorial/v0100 are DSDC editorial drafts. The build combines the supplied base forms and separable prefixes for conjugation tables, search and broad IPA. Selected auxiliary choices and irregular forms were checked against public Duden spelling and grammar entries. No third-party definitions, example sentences, recordings or commercial database were imported. All edits retain draft status pending independent German language review.

## v0.9.20 initial definitions

The 24 PSV files in editorial/v0920 contain independently written German definitions and examples for the last 2,113 previously undefined spellings. Selected spellings, word forms and usage were checked against public lexical references, including Duden and Wiktionary. No external dictionary prose, commercial database or recordings were imported. Each record retains its source credits and carries a DSDC draft attribution. The saved queue retains available ranks from the acquisition reports based on FrequencyWords (CC BY-SA 4.0). The grammar file covers 505 entries. Independent linguistic review is pending, including rare words, names, word classes and register.

## v0.9.19 initial definitions

The 21 PSV files in editorial/v0919 add 2,000 original German explanations and examples for existing spellings. The accompanying grammar file covers 400 entries. Existing source attributions remain with each record, alongside the new DSDC draft credit. The saved queue reuses the acquisition reports' ranks derived from FrequencyWords (CC BY-SA 4.0). No third-party dictionary prose or recordings were added. Independent language review is pending.

## v0.9.18 initial definitions

The 21 files in editorial/v0918 contain 2,000 original first meanings and examples for nouns already in DSDC. The grammar file contains 489 changes including usage notes. Entries retain their previous source credits and add a DSDC draft attribution. Ranks come from the existing acquisition reports based on FrequencyWords (CC BY-SA 4.0). No external dictionary text or recordings were added. Independent language review is pending.

## v0.9.17 initial definitions

The 11 input files under editorial/v0917 contain 2,000 original German first definitions and 2,000 examples. The grammar file covers 310 entries. These DSDC drafts await independent linguistic review. The acquisition ranks come from the v0.9.4–v0.9.7 reports based on FrequencyWords (CC BY-SA 4.0). Schema 3 keeps the source table and per-record credits intact. No external dictionary definitions, examples or recordings were imported.

## v0.9.16 initial definitions

The 11 editorial files in editorial/v0916 contain 2,000 original German first meanings and examples. The grammar file records 251 selected grammar or usage updates. Each edited record retains its source credits and carries a DSDC draft attribution pending independent linguistic review. Queue ranks come from the acquisition reports for v0.9.4–v0.9.7 using FrequencyWords (CC BY-SA 4.0). No external dictionary definitions, examples or recordings were imported.

## v0.9.15 initial definitions

The 11 editorial files in editorial/v0915 contain 2,000 original German first meanings and 2,000 examples. The grammar file records 166 selected patches. Each newly defined record retains its original credits and carries a DSDC draft attribution pending independent linguistic review. Queue ranks come from the acquisition reports for v0.9.4–v0.9.7 using FrequencyWords (CC BY-SA 4.0). The compact representation preserves the source metadata. No external definitions, examples or recordings were imported.

## v0.9.14 initial definitions

The 12 input files in editorial/v0914 contain 2,000 independently written first meanings and 2,000 examples. The grammar file records 165 selected patches. Each newly defined record retains the original source credits and gains a DSDC draft attribution pending human linguistic review. Queue ranks are preserved from acquisition reports v0.9.4–v0.9.7 using FrequencyWords (CC BY-SA 4.0). No third-party dictionary definitions, examples or recordings were added.

## v0.9.13 initial definitions

The 1,000 learner definitions, 1,000 examples and 34 selected grammar or usage patches in editorial/v0913 were independently written for DSDC. They are original drafts pending human review. As in v0.9.12 the selection uses existing acquisition report ranks (FrequencyWords, CC BY-SA 4.0). The underlying lexical sources and record credits are preserved. No external definitions, examples or audio were imported.

## v0.9.12 initial definitions

The six editorial/v0912/batch*.psv files provide 1,000 independent German first meanings and 1,000 original examples. The 32 grammar or usage patches are in editorial/v0912/grammar.json. All new writing is marked as draft. Queue ranks come from the retained v0.9.4–v0.9.7 acquisition reports using the existing FrequencyWords ranking (CC BY-SA 4.0). All prior source credits and terms remain in force. No third-party definitions, examples or audio were added.

## v0.9.11 1,000-word batch

The 1,000 learner definitions and 1,000 example sentences (editorial/v0911/batch01.psv through batch10.psv) and 94 selected grammar patches were independently written for DSDC and are labeled unreviewed first-pass drafts. The existing FrequencyWords dataset informed priority, with the previous attribution and CC BY-SA 4.0 terms retained. The packed source table reconstructs and preserves exact prior record provenance. No third-party definitions, examples or audio were imported.

## v0.9.10 accelerated first-definition pilot

The 500 learner meanings and 500 examples in editorial/v0910/initial.psv and selected updates in editorial/v0910/grammar.json were independently authored for DSDC and are unreviewed initial drafts. The existing FrequencyWords list informed the queue selection. Earlier source data, attribution, licenses and review status are preserved in the packed source table, referenced losslessly by each entry. All content is reconstructed locally. The queue and report retain the frequency-derived prioritization and applicable CC BY-SA 4.0 attribution under the earlier source terms. No imported third-party definitions, examples or audio were added.

## v0.9.9 German definitions

The definitions, examples, collocations, notes and selected grammatical updates in editorial/v099/meanings.psv and scripts/build_meanings_v099.py were written for DSDC. They are marked as original drafts awaiting independent review. The existing FrequencyWords list informed prioritization. The underlying data and license metadata are preserved, including for the two additional homonym records. No third-party definitions, examples or recordings were imported. See data-reports/v099_meanings.json for the affected records.

## v0.9.8 German definitions

The 100 selected headword drafts retain all previous source and license metadata. The new German definitions, patterns, examples, selected grammar corrections and usage notes were independently written for DSDC. They are recorded as original drafts pending human review. The existing FrequencyWords list guided editorial priority. See editorial/v098/meanings.psv and data-reports/v098_meanings.json. No third-party definition, example or recording was imported in this batch.

## v0.9.7 final acquisition batch

The same three lexical datasets, revisions, attributions and licenses as v0.9.6 apply below. Frequency prioritization now uses the first 500,000 lines of [Hermit Dave’s German OpenSubtitles2018 FrequencyWords list](https://github.com/hermitdave/FrequencyWords/blob/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018/de/de_full.txt), CC BY-SA 4.0. The importer retains original line ranks for lowercase alphabetic German tokens and checks lemma and POS evidence across datasets. Drafts include only available grammar. The selection report and adapted multi-source data are shared under CC BY-SA 4.0 with per-record source details. Automated checks do not certify linguistic accuracy.

## v0.9.6 multi-source headword drafts

New licensed datasets:

- **OdeNet 1.3 (Offenes Deutsches WordNet)**: pinned repository 8ba741223048c28f67d4c38560ea4c0ee89568bb, file https://github.com/hdaSprachtechnologie/odenet/blob/8ba741223048c28f67d4c38560ea4c0ee89568bb/odenet_oneline.xml . CC BY-SA 4.0 International, https://creativecommons.org/licenses/by-sa/4.0/ . Attribution: Melanie Siegel and Francis Bond, “OdeNet: Compiling a German Wordnet from other Resources” (GWC 2021), https://aclanthology.org/2021.gwc-1.22/ ; OdeNet contributors, OpenThesaurus and Princeton WordNet sources. Used only single-word lexical-entry lemma and compatible POS, not synset descriptions or examples. 
- **Universal Dependencies German-GSD**: pinned f223fbc336bcbf445ccc3a9c05d5833023cb6148, https://github.com/UniversalDependencies/UD_German-GSD/tree/f223fbc336bcbf445ccc3a9c05d5833023cb6148 . CC BY-SA 4.0 International, attribution to the German-GSD contributors (Slav Petrov, Wolfgang Seeker, Ryan McDonald, Joakim Nivre, Daniel Zeman, Adriane Boyd, Verena Blaschke et al.; see source README and contribution metadata). Extracted only token lemma, UPOS, isolated word form, and morphological features from train/dev/test CoNLL-U; no source sentences published. Used attestation counts to check lemma/POS and, where unambiguous, singular gender or nominative plural. Automated source tags may be wrong.
- Prior pinned UniMorph and FrequencyWords remain as specified below. Each draft has compatible lemma/POS support from at least two lexical/corpus datasets, rejects case-folded collisions, and distinguishes uncertain grammatical fields rather than inventing them. FrequencyWords ranks prioritize matching surface forms; when absent, at least two GSD attestations are required. In OdeNet, adjective-like tags may be accepted as an adverb only with corroborating UD ADV. No claim of independent human review. 
- Transformation and reporting via scripts/build_multisource_headwords.py, data-reports/v096_headwords.json. Source-derived fields retain the applicable CC BY-SA licenses/attribution per record; new multisource adaptations and selection report are offered under CC BY-SA 4.0 while untouched source data keep their license distinctions.

## v0.9.5 additional headword-only drafts

The second acquisition batch uses the same pinned UniMorph and FrequencyWords source revisions/licenses as v0.9.4. Additionally extracted the lemma field from the ADJ paradigm rows, filtered to unique lowercase headwords with source attestation and a frequency rank, excluding existing headwords/forms and selected uncertain entries. The added 1,133 adjective, 1,247 verb and 2,620 noun records are all marked unreviewed headword drafts, without invented definitions, examples, IPA, conjugation or new bundled audio. Per-record attribution, source/license metadata, and selection ranks remain in the database and release report. The dictionary as a collection preserves the original license distinctions below.

## v0.9.4 headword-only drafts

UniMorph German paradigms, snapshot d226d2112d3490d8f04ece10d4538123d4297a39: https://github.com/unimorph/deu/tree/d226d2112d3490d8f04ece10d4538123d4297a39 .
Attribution: UniMorph and English Wiktionary contributors (original paradigm source). Source license **CC BY-SA 3.0 Unported**, https://creativecommons.org/licenses/by-sa/3.0/ . The source-derived headword/grammar fields are distributed under CC BY-SA 3.0. Transformations: extracted nouns with an attested nominative singular and plural and single gender, attested verb infinitives; normalized and filtered duplicate/colliding headwords, assigned DSDC IDs, converted noun gender to articles, attached plural search forms and labeled all new data unreviewed. No imported definitions, examples or audio. No claim of linguistic certification.

Prioritization: FrequencyWords, Hermit Dave / OpenSubtitles2018, German 2018 de_50k snapshot 525f9b560de45753a5ea01069454e72e9aa541c6, https://github.com/hermitdave/FrequencyWords/blob/525f9b560de45753a5ea01069454e72e9aa541c6/content/2018/de/de_50k.txt . Content license CC BY-SA 4.0, https://creativecommons.org/licenses/by-sa/4.0/ . Frequency ranks are derived from surface forms, not verified lemma frequencies or CEFR levels; ranking/report offered under that license. Source records and attribution per record retained; original DSDC and previous source-derived records keep their respective licenses.

## Source-derived drafts

The new imported definitions and selected grammatical fields are based on the
**contributors to the German-language Wiktionary**; extraction by
**Wiktextract (Tatu Ylonen) / Kaikki.org**, from the 2026-12-01 dewiktionary
dump extracted 2026-12-18. Individual source-page attribution, extraction
metadata and links to the source license are retained in each record and shown
under **Quellen und Hinweise** in the app. Source text is available under
Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0):
https://creativecommons.org/licenses/by-sa/4.0/
and https://creativecommons.org/licenses/by-sa/4.0/legalcode .

Source: https://de.wiktionary.org/ ;
https://kaikki.org/dewiktionary/ ; https://kaikki.org/dewiktionary/rawdata.html ;
https://foundation.wikimedia.org/wiki/Policy:Terms_of_Use .

Changes: filtered to German headwords, selected and normalized glosses, removed
source examples/quotations, media, incomplete records and some reference-marked
glosses, structured forms and labels, attached references, and added a small
set of independently authored examples. The source-derived data and adaptations
are offered under CC BY-SA 4.0, subject to any applicable source exceptions.
The development data are provided as-is without warranty; individual source
revisions/rights and linguistic completeness remain to be reviewed before
public deployment. No Langenscheidt or Paragon code, database, definitions,
example sentences, visual assets, trademarks or recordings were imported.

## Frequency selection

FrequencyWords (hermitdave), German 2018 list derived from OpenSubtitles2018:
https://github.com/hermitdave/FrequencyWords
https://github.com/hermitdave/FrequencyWords/blob/master/content/2018/de/de_50k.txt
Content license CC BY-SA 4.0: https://creativecommons.org/licenses/by-sa/4.0/.
Transformation: retained a rank for prioritization, supplemented with an
independent list of everyday learner terms, and selected 1,000 distinct
headword spellings. Original frequency counts and source subtitles are not
redistributed. Per-record attribution included.

## Independent content and application code

The original 42 DSDC entries are retained unchanged (independent draft
definitions/examples). 81 original example sentences were added to selected
source-based senses; one contradictory source definition was independently
corrected. Source-derived adaptations are subject to the CC BY-SA 4.0 terms.
Final licensing of the standalone application code (proposed MIT) and
independent editorial dataset should be confirmed before publication.

## Pronunciation recordings (v0.3.1)

The two recordings are separate, unchanged works under their respective
licenses, not the license of the dictionary text. Original Ogg bytes included
in data/audio, with exact same bytes embedded for single-file use.

- **De-Bank2.ogg** — Jeuwre; Wikimedia Commons; CC BY-SA 4.0 International.
  Source and credit: https://commons.wikimedia.org/wiki/File:De-Bank2.ogg
  License: https://creativecommons.org/licenses/by-sa/4.0/
- **De-Arzt.ogg** — Kampy; Wikimedia Commons; CC BY-SA 3.0 Unported.
  Source and credit: https://commons.wikimedia.org/wiki/File:De-Arzt.ogg
  License: https://creativecommons.org/licenses/by-sa/3.0/

Audio files are not modified. The original author attribution, individual
license and file URLs are available in the app under Aussprache: Quelle und
Lizenz, and in data/audio/manifest.json. No voice files from the reference
commercial dictionary have been used. Other headwords use optional browser
German text-to-speech, not a bundled recording; availability depends on the
device/browser and installed German voices.

## Synthetic audio recordings (v0.3.4)

The remaining 1,026 headwords have newly rendered MP3 audio files generated
using the German male **Thorsten-Voice Piper CC0** model (medium, 22.05 kHz)
by Thorsten Müller. The author dedicates the model, checkpoints, configuration
and samples to CC0 1.0; the source card describes training on the author's
CC0 corpus and states commercial use is allowed. Source:
https://huggingface.co/Thorsten-Voice/Piper-Thorsten-CC0/tree/f452178c9105bdcbd662c219756dc3a177b4f6d5 .
License: https://creativecommons.org/publicdomain/zero/1.0/ .
The model/configuration hashes and per-clip hashes are included in
data/audio/synthetic.json, with source links shown under the entry's
pronunciation credits. The original Bank and Arzt recordings and their
licenses are unchanged. Synthetic clips are draft pronunciation aids and
have not been individually listened to by an editor. Piper and model weights
are generation-time dependencies, not redistributed in the app.

## Vocabulary expansion v0.4.0

972 distinct spellings were added using the same pinned, attributed
Wiktionary/Wiktextract and FrequencyWords snapshots described above (1,057
new source records). 45 independently edited learner entries, including 10
new headwords, carry explicit v0.4.0 editorial provenance; previous source
attribution is retained for applicable earlier lexical facts and links.
Definitions and examples written for the editorial pass do not reproduce the
proprietary reference dictionary. This is a development draft, not a
human-verified dictionary. All 982 new synthetic recordings use the same
CC0 Thorsten-Voice Piper model and attribution as v0.3.4. Prior audio is
preserved byte for byte. No new code or model weights from third parties
are shipped as runtime dependencies.

## Learner-oriented editorial pass v0.4.1

The 38 individually edited records use independently formulated definitions,
examples, collocations, grammar explanations and fixed expressions. Earlier
source metadata and licensing remain with applicable retained lexical facts.
No new external source or media was imported. All 2,010 pronunciation clips
and their individual citations are unchanged from v0.4.0. The new text is a
development draft pending human linguistic and publication review.

## v0.4.2
- **De-bei2.ogg** — Jeuwre; Wikimedia Commons; CC BY-SA 4.0 International.
  Source: https://commons.wikimedia.org/wiki/File:De-bei2.ogg
  License: https://creativecommons.org/licenses/by-sa/4.0/
  Original Ogg bytes unmodified; embedded in HTML as a data URI. Playback speed is
  adjusted only at runtime. Replaces the corresponding synthetic clip.
- New German definitions, examples and expressions for bei are independently
  authored editorial drafts; prior applicable source attribution remains.
  No commercial PRC/APK content is included.

## v0.4.3
The 12 additional original Ogg recordings (zu, in, mit, auf, für, von, an,
aus, um, nach, vor, über) are all authored by **Jeuwre** and licensed
CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/).
Each source file URL, individual attribution, checksum and license is listed
in data/audio/v043_sources.json and data/audio/manifest.json, and is visible
in the application's pronunciation credits. Original Ogg bytes are not
transcoded; playback rate is adjusted at runtime.
Case-government facts were checked against IDS grammis (see source register);
no third-party definitions or examples were copied in this editorial pass.
The entries remain an independent educational draft pending expert review.

## v0.4.4
Ten new native-speaker Ogg recordings by Jeuwre (gehen, machen, kommen,
nehmen, geben, sein, haben, werden, sehen, lassen) use CC BY-SA 4.0:
https://creativecommons.org/licenses/by-sa/4.0/ . The exact unmodified
files, sources, creator, byte lengths and hashes are listed in
data/audio/v044_sources.json and data/audio/manifest.json, with per-entry
audio attribution. No commercial audio or database contents were imported.
The newly composed usage definitions, sample sentences and idioms are
independent drafts. The general rules for selecting the auxiliary and
differentiating auxiliary functions were consulted in IDS grammis
(https://grammis.ids-mannheim.de/kontrastive-grammatik/4147 and
https://grammis.ids-mannheim.de/kontrastive-grammatik/3384).


## v0.4.5
The new learner text, examples, collocations, idioms and grammar tables for eight verbs are independently authored editorial drafts; no proprietary dictionary content or audio was imported. Existing attributed open-data provenance is retained. For the auxiliary choice, grammar reference: https://grammis.ids-mannheim.de/kontrastive-grammatik/4147 .
The eight new original Ogg recordings (stehen, halten, stellen, setzen, ziehen, bringen, finden, laufen) are by Jeuwre, licensed CC BY-SA 4.0 and unchanged apart from data URI embedding. Individual source links and checksums are in data/audio/v045_sources.json and data/audio/manifest.json and the app. Existing licenses continue to apply.


## v0.4.6
The explanations, examples, collocations, idioms and grammatical tables for legen, liegen, sitzen, fallen, tragen, treffen, bleiben, fahren are independently authored learner content and remain editorial drafts. Prior attributed open data remain in the entries' provenance. Grammis references for regional auxiliary choices and fahren: https://grammis.ids-mannheim.de/kontrastive-grammatik/4147 , https://grammis.ids-mannheim.de/verbs/view/400765 , https://grammis.ids-mannheim.de/verbs/view/400897/ , https://grammis.ids-mannheim.de/verbs/view/400574/ and https://grammis.ids-mannheim.de/verbs/view/400575 .
Eight additional original Ogg recordings are attributed to Jeuwre under CC BY-SA 4.0; unchanged media bytes, embedded as data URIs. Individual file source links, author, license and checksums appear in data/audio/v046_sources.json and data/audio/manifest.json and the app. Existing licenses continue to apply.

## Learner-oriented editorial pass v0.6.0

Eight independently authored revised German verb entries (sprechen, sagen,
fragen, antworten, wissen, kennen, denken, glauben), with original examples,
case frames, collocations, expressions and expanded conjugation tables.
The earlier provenance remains; grammis is referenced for grammatical facts
where listed. No commercial dictionary definitions or example sentences are
copied. Human review of the drafts is still pending.

Eight German native-speaker pronunciation files by Jeuwre, licensed
CC BY-SA 4.0, are redistributed unmodified:
[sprechen](https://commons.wikimedia.org/wiki/File:De-sprechen2.ogg),
[sagen](https://commons.wikimedia.org/wiki/File:De-sagen2.ogg),
[fragen](https://commons.wikimedia.org/wiki/File:De-fragen3.ogg),
[antworten](https://commons.wikimedia.org/wiki/File:De-antworten2.ogg),
[wissen](https://commons.wikimedia.org/wiki/File:De-wissen.ogg),
[kennen](https://commons.wikimedia.org/wiki/File:De-kennen2.ogg),
[denken](https://commons.wikimedia.org/wiki/File:De-denken2.ogg),
[glauben](https://commons.wikimedia.org/wiki/File:De-glauben2.ogg).
License: https://creativecommons.org/licenses/by-sa/4.0/ .
Per-file source, author and license are also shown in the app.
Original byte lengths and hashes checked against the Commons API; all eight
Ogg Vorbis files decoded successfully. No audio was regenerated.

## Learner-oriented editorial pass v0.6.1

Eight independent revised German verb entries (lesen, schreiben, hören,
verstehen, erklären, erzählen, zeigen, lernen), with originally formulated
examples, case frames, collocations, expressions and complete conjugation.
Earlier source provenance is retained. The IDS grammis grammatical
references are noted on the applicable records; no proprietary dictionary
definitions or example sentences were copied. Human editorial review pending.

Eight native-speaker pronunciation recordings by Jeuwre are redistributed
unmodified under CC BY-SA 4.0:
[lesen](https://commons.wikimedia.org/wiki/File:De-lesen2.ogg),
[schreiben](https://commons.wikimedia.org/wiki/File:De-schreiben2.ogg),
[hören](https://commons.wikimedia.org/wiki/File:De-hören2.ogg),
[verstehen](https://commons.wikimedia.org/wiki/File:De-verstehen2.ogg),
[erklären](https://commons.wikimedia.org/wiki/File:De-erkl%C3%A4ren2.ogg),
[erzählen](https://commons.wikimedia.org/wiki/File:De-erz%C3%A4hlen2.ogg),
[zeigen](https://commons.wikimedia.org/wiki/File:De-zeigen2.ogg),
[lernen](https://commons.wikimedia.org/wiki/File:De-lernen2.ogg).
License: https://creativecommons.org/licenses/by-sa/4.0/ .
Original byte counts and hashes verified against the Commons API; files
decoded successfully. Per-file metadata is stored in the app and
data-reports/v061_sources.json. No audio was regenerated.

## v0.6.2 recordings and original editorial content
The eight verb entries arbeiten, brauchen, wohnen, leben, kaufen, bezahlen,
suchen and warten have independently authored definitions and examples, with
grammis referenced for grammatical facts. These drafts require human review.
Eight unmodified Ogg recordings by Jeuwre are licensed CC BY-SA 4.0
(https://creativecommons.org/licenses/by-sa/4.0/). Source URLs:
https://commons.wikimedia.org/wiki/File:De-arbeiten2.ogg
https://commons.wikimedia.org/wiki/File:De-brauchen2.ogg
https://commons.wikimedia.org/wiki/File:De-wohnen2.ogg
https://commons.wikimedia.org/wiki/File:De-leben2.ogg
https://commons.wikimedia.org/wiki/File:De-kaufen2.ogg
https://commons.wikimedia.org/wiki/File:De-bezahlen.ogg
https://commons.wikimedia.org/wiki/File:De-suchen2.ogg
https://commons.wikimedia.org/wiki/File:De-warten2.ogg
Per-file hashes, URLs and attribution: data-reports/v062_sources.json.
Original file hashes and successful decoding were verified.

## v0.6.3 recordings and editorial content
Eight independently edited verb entries: helfen, bitten, danken, entschuldigen,
einladen, besuchen, anrufen and schicken. Grammatical facts were checked against
grammis, with original definitions and example sentences. Human review remains pending.
Eight original, unmodified Ogg recordings by Jeuwre, CC BY-SA 4.0
(https://creativecommons.org/licenses/by-sa/4.0/):
https://commons.wikimedia.org/wiki/File:De-helfen2.ogg
https://commons.wikimedia.org/wiki/File:De-bitten2.ogg
https://commons.wikimedia.org/wiki/File:De-danken2.ogg
https://commons.wikimedia.org/wiki/File:De-entschuldigen2.ogg
https://commons.wikimedia.org/wiki/File:De-einladen.ogg
https://commons.wikimedia.org/wiki/File:De-besuchen2.ogg
https://commons.wikimedia.org/wiki/File:De-anrufen.ogg
https://commons.wikimedia.org/wiki/File:De-schicken2.ogg
Original source metadata and verified hashes are in data-reports/v063_sources.json.

## v0.6.4: shopping, reservations and travel
Three independently authored headwords (bestellen, reservieren, buchen) and
revised entries for mieten, kosten (both homonyms), verkaufen, wählen and
probieren. The agricultural mieten homonym is preserved. Definitions and
examples are original learner drafts, with grammatical facts checked against
grammis where recorded in the entry provenance. Human review remains pending.
Eight unmodified Ogg recordings by Jeuwre under CC BY-SA 4.0
(https://creativecommons.org/licenses/by-sa/4.0/):
https://commons.wikimedia.org/wiki/File:De-bestellen2.ogg
https://commons.wikimedia.org/wiki/File:De-reservieren.ogg
https://commons.wikimedia.org/wiki/File:De-buchen.ogg
https://commons.wikimedia.org/wiki/File:De-mieten2.ogg
https://commons.wikimedia.org/wiki/File:De-kosten2.ogg
https://commons.wikimedia.org/wiki/File:De-verkaufen2.ogg
https://commons.wikimedia.org/wiki/File:De-wählen2.ogg
https://commons.wikimedia.org/wiki/File:De-probieren.ogg
Per-file original hashes and attribution in data-reports/v064_sources.json.

## v0.6.5: daily routines, beginnings and endings
One independent new headword (aufwachen) and seven revised headwords: öffnen,
schließen, beginnen, enden, aufstehen, aufhören, schlafen. Original learner
definitions, examples and usage notes; grammatical facts checked against
grammis where cited in the entries. Human editorial review remains pending.
Eight unmodified Ogg recordings by Jeuwre under CC BY-SA 4.0
(https://creativecommons.org/licenses/by-sa/4.0/):
https://commons.wikimedia.org/wiki/File:De-öffnen2.ogg
https://commons.wikimedia.org/wiki/File:De-schließen2.ogg
https://commons.wikimedia.org/wiki/File:De-beginnen2.ogg
https://commons.wikimedia.org/wiki/File:De-enden2.ogg
https://commons.wikimedia.org/wiki/File:De-aufstehen2.ogg
https://commons.wikimedia.org/wiki/File:De-aufhören.ogg
https://commons.wikimedia.org/wiki/File:De-schlafen2.ogg
https://commons.wikimedia.org/wiki/File:De-aufwachen2.ogg
Per-file original hashes and attribution in data-reports/v065_sources.json.

## v0.6.6: food, cooking and personal care
Three new headwords (backen, putzen, duschen) and five revised headwords
(essen, trinken, kochen, waschen, anziehen); two separate records for backen
(baking and regional adhesion), with different participles. Original learner
definitions and examples, grammatical facts referenced via grammis where
recorded in the entries. Linguistic review is pending.
Eight unmodified Ogg recordings by Jeuwre under CC BY-SA 4.0
(https://creativecommons.org/licenses/by-sa/4.0/):
https://commons.wikimedia.org/wiki/File:De-essen2.ogg
https://commons.wikimedia.org/wiki/File:De-trinken2.ogg
https://commons.wikimedia.org/wiki/File:De-kochen2.ogg
https://commons.wikimedia.org/wiki/File:De-backen2.ogg
https://commons.wikimedia.org/wiki/File:De-waschen2.ogg
https://commons.wikimedia.org/wiki/File:De-putzen2.ogg
https://commons.wikimedia.org/wiki/File:De-duschen2.ogg
https://commons.wikimedia.org/wiki/File:De-anziehen2.ogg
Original bytes, hashes and per-file attribution: data-reports/v066_sources.json.

## v0.6.7: daily routines and separable verbs
Five added headwords and three expanded headwords. Original definitions and examples; linguistic review pending. Nine unmodified recordings (seven Ogg and two WAV) by Jeuwre under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/), including distinct stress in separable and inseparable umziehen:
https://commons.wikimedia.org/wiki/File:De-ausziehen2.ogg
https://commons.wikimedia.org/wiki/File:De-einkaufen.ogg
https://commons.wikimedia.org/wiki/File:De-aufr%C3%A4umen.ogg
https://commons.wikimedia.org/wiki/File:De-fr%C3%BChst%C3%BCcken2.ogg
https://commons.wikimedia.org/wiki/File:De-vorbereiten2.ogg
https://commons.wikimedia.org/wiki/File:De-mitbringen2.ogg
https://commons.wikimedia.org/wiki/File:De-abholen.ogg
https://commons.wikimedia.org/wiki/File:LL-Q188%20%28deu%29-Jeuwre-umziehen%20%28%CB%88%CA%8Am%CB%8Ct%CD%A1si%CB%90%C9%99n%29.wav
https://commons.wikimedia.org/wiki/File:LL-Q188%20%28deu%29-Jeuwre-umziehen%20%28%CB%8C%CA%8Am%CB%88t%CD%A1si%CB%90%C9%99n%29.wav
Original hashes and attribution: data-reports/v067_sources.json.

## v0.6.8: appointments, registration and administration
Seven added headwords and one expanded headword. Original definitions and examples; linguistic review pending. Eight unmodified Ogg recordings by Jeuwre under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/):
https://commons.wikimedia.org/wiki/File:De-vereinbaren2.ogg
https://commons.wikimedia.org/wiki/File:De-absagen.ogg
https://commons.wikimedia.org/wiki/File:De-verschieben.ogg
https://commons.wikimedia.org/wiki/File:De-teilnehmen.ogg
https://commons.wikimedia.org/wiki/File:De-anmelden2.ogg
https://commons.wikimedia.org/wiki/File:De-ausf%C3%BCllen.ogg
https://commons.wikimedia.org/wiki/File:De-unterschreiben2.ogg
https://commons.wikimedia.org/wiki/File:De-beantragen.ogg
Original hashes and attribution: data-reports/v068_sources.json.

## v0.6.9: travel and transportation
Four added headwords and four expanded headwords. Original learner-oriented definitions and examples; linguistic review pending. Eight unmodified Ogg recordings by Jeuwre under CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/):
https://commons.wikimedia.org/wiki/File:De-einsteigen.ogg
https://commons.wikimedia.org/wiki/File:De-aussteigen.ogg
https://commons.wikimedia.org/wiki/File:De-umsteigen2.ogg
https://commons.wikimedia.org/wiki/File:De-abfahren2.ogg
https://commons.wikimedia.org/wiki/File:De-ankommen2.ogg
https://commons.wikimedia.org/wiki/File:De-abreisen2.ogg
https://commons.wikimedia.org/wiki/File:De-losfahren.ogg
https://commons.wikimedia.org/wiki/File:De-zur%C3%BCckkommen.ogg
Original hashes and attribution: data-reports/v069_sources.json.

## v0.7.0: pronunciation compatibility
Ten unmodified Ogg recordings by Jeuwre under CC BY-SA 4.0:
https://commons.wikimedia.org/wiki/File:De-ich2.ogg
https://commons.wikimedia.org/wiki/File:De-du2.ogg
https://commons.wikimedia.org/wiki/File:De-nicht2.ogg
https://commons.wikimedia.org/wiki/File:De-es2.ogg
https://commons.wikimedia.org/wiki/File:De-und2.ogg
https://commons.wikimedia.org/wiki/File:De-wir2.ogg
https://commons.wikimedia.org/wiki/File:De-was2.ogg
https://commons.wikimedia.org/wiki/File:De-er2.ogg
https://commons.wikimedia.org/wiki/File:De-ein2.ogg
https://commons.wikimedia.org/wiki/File:De-wie3.ogg
Original hashes and attribution: data-reports/v070_sources.json. Compatibility MP3 copies of original licensed recordings are format conversions by DSDC (mono, 44.1 kHz, 64 kbit/s), with no content edits; each retains its original attribution and license. Full original and derived hashes, source and license are in data-reports/v070_compatibility.json. Original packets are unchanged.

## v0.7.1: continued pronunciation expansion
12 unmodified Ogg recordings by Jeuwre under CC BY-SA 4.0:
https://commons.wikimedia.org/wiki/File:De-mir2.ogg
https://commons.wikimedia.org/wiki/File:De-mich2.ogg
https://commons.wikimedia.org/wiki/File:De-dass.ogg
https://commons.wikimedia.org/wiki/File:De-aber.ogg
https://commons.wikimedia.org/wiki/File:De-so2.ogg
https://commons.wikimedia.org/wiki/File:De-hier2.ogg
https://commons.wikimedia.org/wiki/File:De-wenn2.ogg
https://commons.wikimedia.org/wiki/File:De-dich2.ogg
https://commons.wikimedia.org/wiki/File:De-ihr2.ogg
https://commons.wikimedia.org/wiki/File:De-nein2.ogg
https://commons.wikimedia.org/wiki/File:De-noch2.ogg
https://commons.wikimedia.org/wiki/File:De-nur2.ogg
Original hashes and attribution: data-reports/v071_sources.json. MP3 compatibility copies retain original licensing and attribution; prior original and MP3 packets are reused byte-for-byte. Legacy synthetic fallback reuses existing Thorsten-model clips and their established licensing.
