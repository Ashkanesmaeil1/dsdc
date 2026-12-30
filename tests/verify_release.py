"""Verify the first polysemy release against the complete first pass."""
import copy
from collections import Counter
import os
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
os.chdir(ROOT)
sys.path.insert(0, str(ROOT / 'scripts'))
from bulk_editorial import FIRST_NOTE, load_dictionary, read_gzip, read_json
from build_polysemy_v0100 import (
    PRIOR, SOURCE, TARGET, REPORT, PERSONS, CREDIT, apply, pack, senses_for, totals,
)

# Keep the initial-definition, grammar-patch and legacy codec regression checks.
subprocess.run([sys.executable, 'tests/verify_first_pass.py'], check=True)
before = load_dictionary(PRIOR)
data = load_dictionary(TARGET)
report = read_json(REPORT)
assert report['version'] == TARGET.name == '0.10.0'
assert totals(before) == report['before']
assert totals(data) == report['after'] == dict(
    records=20278, headwords=20000, definedHeadwords=20000, multipleSenseRecords=1708,
    senses=25569, emptySenses=5769, examples=23372)
assert Counter(min(3, len(s['examples'])) for e in data for s in e['senses']) == {
    0: 5769, 1: 17702, 2: 1126, 3: 972}
assert [e['id'] for e in data] == [e['id'] for e in before]
assert len({s['id'] for e in data for s in e['senses']}) == 25569
assert all(e['senses'] and e.get('editorialStatus') != 'headword_draft' for e in data)
edited = {row['id']: row for row in report['entries']}
assert len(edited) == len(report['entries']) == report['editedVerbs'] == 50
old_examples = {ex.casefold() for e in before for s in e['senses'] + e.get('phrases', [])
                for ex in s['examples']}
new_examples, new_senses, forms = [], [], set()
by_lemma = {}
for old, entry in zip(before, data):
    key = entry['id']
    if key not in edited:
        assert old == entry, key
        continue
    lemma = entry['lemma']
    by_lemma[lemma] = entry
    assert old['pos'] == entry['pos'] == 'verb'
    assert entry['editorialStatus'] == 'original_draft'
    for field in set(old) | set(entry):
        if field not in {'syllables', 'grammar', 'forms', 'pronunciation', 'senses', 'provenance'}:
            assert entry[field] == old[field], (key, field)
    assert entry['provenance'] == old['provenance'] + [CREDIT]
    assert entry['pronunciation']['ipa'].count('ˈ') == 1
    assert dict(entry['pronunciation'], ipa='') == old['pronunciation']
    assert entry['syllables'].replace('·', '') == lemma
    first, = old['senses']
    assert first['id'] == entry['senses'][0]['id']
    assert first['examples'] == entry['senses'][0]['examples'][:1]
    assert len({s['definition'] for s in entry['senses']}) == edited[key]['senses'] >= 2
    new_senses.extend(entry['senses'][1:])
    spellings = {f['text'] for f in entry['forms']}
    assert len(spellings) == len(entry['forms']) == edited[key]['searchForms']
    assert lemma not in spellings
    forms.update(spellings)
    grammar = entry['grammar']
    assert grammar['separable'] and tuple(grammar['conjugation']) == PERSONS
    assert grammar['participle'] in spellings
    for person in PERSONS:
        row = grammar['conjugation'][person]
        assert set(row) == {'present', 'past', 'perfect', 'subjunctive'}
        for tense in ('present', 'past', 'subjunctive'):
            stem, prefix = row[tense].split()
            assert row[tense] in spellings
            assert prefix + stem in spellings | {lemma}
        for perfect in row['perfect'].split(' / '):
            assert perfect in spellings
    for i, sense in enumerate(entry['senses'], 1):
        assert sense['id'] == f'{key}.{i}' and sense['pattern'].strip()
        assert FIRST_NOTE not in sense.get('usageNote', '')
        assert len(sense['examples']) == 3
        for j, example in enumerate(sense['examples']):
            tokens = set(re.findall(r'\w+', example.casefold()))
            assert any(set(form.casefold().split()) <= tokens for form in spellings | {lemma}), example
            if (i, j) != (1, 0):
                new_examples.append(example.casefold())
assert len(new_senses) == report['newSenses'] == 200
assert len(new_examples) == len(set(new_examples)) == report['newExamples'] == 700
assert not old_examples.intersection(new_examples)
assert len(forms) == report['searchForms'] == 1726
for lemma, expected in {
    'ausmachen': {'machte aus', 'ausgemacht', 'auszumachen'},
    'eintreten': {'trat ein', 'trittst ein', 'eintritt', 'hat eingetreten', 'ist eingetreten'},
    'einziehen': {'zieht ein', 'zöge ein', 'ist eingezogen', 'hat eingezogen'},
    'vornehmen': {'nimmst dir vor', 'habe mir vorgenommen', 'vorzunehmen'},
    'einstellen': {'stellst dich ein', 'hat sich eingestellt'},
    'durchgehen': {'bin durchgegangen', 'ging durch', 'durchzugehen'},
    'abbrechen': {'brich ab', 'bricht ab', 'abbrach', 'hat abgebrochen', 'ist abgebrochen'},
    'zurückgehen': {'ging zurück', 'zurückzugehen', 'zurückgegangen'},
}.items():
    assert expected <= {f['text'] for f in by_lemma[lemma]['forms']}, lemma
print('PASS 50 enriched articles, 200 added senses, 700 new examples and 1,726 indexed forms')

original = next(e for e in before if e['lemma'] == 'ausmachen')
rows = [['etwas ausmachen', 'Eine Aufgabe erledigen.', '=', 'Das ist neu.', 'Er macht es aus.'],
        ['etwas ausmachen', 'Etwas erkennen.', 'Ich sehe ihn.', 'Sie sieht ihn.', 'Er sieht ihn.']]
for field, replacement in [(0, ''), (1, rows[0][1]), (2, '='), (3, 'Das ist neu.'), (4, '~')]:
    malformed = copy.deepcopy(rows)
    malformed[1][field] = replacement
    try:
        senses_for(original, malformed, set())
    except ValueError:
        continue
    raise AssertionError('Invalid editorial row accepted')
assert apply(before, sorted(SOURCE.glob('verbs-*.psv'))) == {
    k: v for k, v in report.items() if k != 'compressedDictionaryBytes'}
assert before == data
packs = [TARGET / f'dictionary-{part}.json.gz' for part in ('core', 'content')]
assert pack(data) == tuple(map(read_gzip, packs))
assert sum(p.stat().st_size for p in packs) == report['compressedDictionaryBytes']
for name in ['dictionary.mjs', 'study.mjs', 'search.mjs', 'audio-index.json.gz']:
    assert (TARGET / name).read_bytes() == (PRIOR / name).read_bytes()
assert (TARGET / 'main.mjs').read_bytes() == (PRIOR / 'main.mjs').read_bytes().replace(
    b'0.9.20', b'0.10.0')
assert './assets/0.10.0/main.mjs' in Path('index.html').read_text()
assert "VERSION='0.10.0'" in Path('sw.js').read_text()
size = sum(p.stat().st_size for p in TARGET.iterdir()) + Path('index.html').stat().st_size
assert size < 1650000, size
print('PASS prior entries, sources, audio, deterministic pack round trip and initial bytes', size)
