"""Verify the shipped v0.10.1 data and preserve earlier regression checks."""
from collections import Counter
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
sys.path.insert(0, str(ROOT / 'scripts'))
from bulk_editorial import FIRST_NOTE, load_dictionary, read_gzip, read_json
from build_polysemy_v0101 import (PRIOR, SOURCE, TARGET, REPORT, PERSONS, RELEASE,
                                 apply, pack, totals)

subprocess.run([sys.executable, 'tests/verify_polysemy_v0100.py'], check=True)
before, current = load_dictionary(PRIOR), load_dictionary(TARGET)
report = read_json(REPORT)
assert report['version'] == RELEASE == '0.10.1'
assert report['before'] == totals(before)
assert report['after'] == totals(current) == dict(
    records=20278, headwords=20000, definedHeadwords=20000, multipleSenseRecords=1908,
    senses=25893, emptySenses=5769, examples=24744)
assert (report['newSenses'], report['newExamples']) == (324, 1372)
assert (report['changedReadings'], report['readingCount'], report['syllabifiedHeadwords']) == (
    17113, 20000, 18632)
assert Counter(min(3, len(s['examples'])) for e in current for s in e['senses']) == {
    0: 5769, 1: 17502, 2: 1126, 3: 1496}
assert len({e['lemma'] for e in current if len(e['senses']) > 1}) == 1821
assert len({e['lemma'] for e in current if any(s['examples'] for s in e['senses'])}) == 18276
edited = {row['id']: row for row in report['entries']}
assert len(edited) == len({row['lemma'] for row in edited.values()}) == 200
counts, readings, forms = Counter(), {}, {}
seen = {ex.casefold() for e in before for s in e['senses'] + e.get('phrases', []) for ex in s['examples']}
for old, e in zip(before, current, strict=True):
    word, key, text = e['lemma'], e['id'], e['syllables']
    assert key == old['id'] and word == old['lemma']
    assert text.replace('·', '') == word and all(text.split('·')), word
    assert readings.setdefault(word, text) == text
    if key not in edited:
        assert e == dict(old, syllables=text), word
        continue
    counts[e['pos']] += 1
    assert e['editorialStatus'] == old['editorialStatus'] == 'original_draft'
    assert e['provenance'][:-1] == old['provenance']
    assert e['provenance'][-1]['revision'] == 'v0.10.1'
    assert e['pronunciation']['audio'] == old['pronunciation']['audio']
    assert len(e['senses']) == edited[key]['senses'] >= 2
    assert e['senses'][0]['id'] == old['senses'][0]['id']
    assert e['senses'][0]['examples'][:1] == old['senses'][0]['examples']
    assert len({s['definition'] for s in e['senses']}) == len(e['senses'])
    for number, sense in enumerate(e['senses'], 1):
        assert sense['id'] == f'{key}.{number}'
        assert sense['pattern'].strip() and FIRST_NOTE not in sense.get('usageNote', '')
        assert len(sense['examples']) == len(set(sense['examples'])) == 3
        for ex in sense['examples'][1 if number == 1 else 0:]:
            assert ex.casefold() not in seen and '·' not in ex, ex
            seen.add(ex.casefold())
    forms[word] = {f['text'] for f in e['forms']}
    assert len(forms[word]) == edited[key]['searchForms']
    if e['pos'] != 'verb':
        assert all(f in e['forms'] for f in old['forms'])
        continue
    assert 'ˈ' in e['pronunciation']['ipa']
    table = e['grammar']['conjugation']
    assert set(table) == set(PERSONS)
    for row in table.values():
        assert set(row) == {'present', 'past', 'subjunctive', 'perfect'}
        for value in row.values():
            assert set(value.split(' / ')) <= forms[word] | {word}, (word, value)
assert 'vertritst' not in forms['vertreten']
assert counts == report['byPos'] == {'verb': 60, 'noun': 80, 'adjective': 60}
assert len(readings) == 20000 and sum('·' in text for text in readings.values()) == 18632
for text in ['an·ge·hen', 'U·ni·ver·si·tät', 'auf·ste·hen', 'Kran·ken·haus', 'Smart·phone',
             'ver·bin·den', 'Ü·bung', 'ler·nen', 'A·bend', 'Haus', 'Deutsch', 'S-Bahn']:
    assert readings[text.replace('·', '')] == text, text
for word, checks in {
    'verbinden': {'verbindest', 'verbandest', 'verbände', 'hat verbunden'},
    'vertreten': {'vertrittst', 'vertretet', 'vertraten', 'verträte'},
    'senden': {'sendete', 'sandte', 'hat gesendet', 'hat gesandt'},
    'stoßen': {'stößt', 'stieß', 'hat sich gestoßen', 'ist gestoßen'},
    'verfahren': {'verfährst', 'verfuhr', 'habe mich verfahren', 'ist verfahren'},
    'entwickeln': {'entwickle', 'entwickelst', 'haben uns entwickelt'},
    'übersehen': {'übersiehst', 'übersah', 'überseht'},
    'rechnen': {'rechnest', 'rechnet', 'rechneten'},
    'Ausdruck': {'Ausdrucke', 'Ausdrücke'}, 'Block': {'Blöcke', 'Blocks'},
}.items():
    assert checks <= forms[word], (word, checks - forms[word])
assert apply(before) == {k: v for k, v in report.items() if k != 'compressedDictionaryBytes'}
assert before == current
packs = [TARGET / f'dictionary-{part}.json.gz' for part in ('core', 'content')]
assert pack(current) == tuple(map(read_gzip, packs))
assert sum(p.stat().st_size for p in packs) == report['compressedDictionaryBytes']
for name in ['study.mjs', 'audio-index.json.gz']:
    assert (TARGET / name).read_bytes() == (PRIOR / name).read_bytes()
assert (SOURCE / 'WORTLISTE-LICENSE.txt').read_text().split('\n--\n')[0] in (
    TARGET / 'dictionary.mjs').read_text()
assert './assets/0.10.1/main.mjs' in Path('index.html').read_text()
assert "VERSION='0.10.1'" in Path('sw.js').read_text()
size = sum(p.stat().st_size for p in TARGET.iterdir()) + Path('index.html').stat().st_size
assert size < 1628438, size
print('PASS 20,000 readings, 200 revised articles, 324 added senses and 1,372 new examples')
print('PASS source credits, inflections, original examples, unchanged audio, deterministic pack and initial bytes', size)
