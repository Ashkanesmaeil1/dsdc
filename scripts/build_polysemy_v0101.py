"""Compile the 200-article batch and the reviewed spelling-to-reading index."""
from collections import Counter
import json
from pathlib import Path

from bulk_editorial import FIRST_NOTE, decode, load_dictionary, pack_readings, write_gzip
from build_polysemy_v0100 import AUX, PERSONS, PRONOUNS, lines, senses_for, totals

SOURCE = Path('editorial/v0101')
PRIOR = Path('assets/0.10.0')
RELEASE = '0.10.1'
TARGET = Path('assets') / RELEASE
REPORT = Path('data-reports/v0101_polysemy.json')
BATCH = {'verbs': 'verb', 'nouns': 'noun', 'adj': 'adjective'}
CREDIT = {'sourceId': 'dsdc-original', 'revision': 'v' + RELEASE,
          'attribution': 'DSDC redaktioneller Entwurf', 'reviewStatus': 'draft',
          'scope': 'Bedeutungen, Beispiele und Satzmuster'}
NOTES = {
    ('Ausdruck', 1): 'Plural für Wörter und Wendungen: Ausdrücke.',
    ('Ausdruck', 3): 'Plural für gedruckte Seiten: Ausdrucke.',
    ('Block', 1): 'Für Papier und feste Stücke ist der Plural meist Blöcke.',
    ('Block', 3): 'Für Häusergruppen sind Blocks und Blöcke möglich.',
    ('Bau', 2): 'Plural für Gebäude: Bauten.',
    ('Bau', 3): 'Plural für die Wohnungen von Tieren: Baue.',
    ('senden', 1): 'Auch „sandte“ und „gesandt“. Bei Radio und Fernsehen meist „sendete“ und „gesendet“.',
    ('verfahren', 1): 'Mit einer Sache ist man so verfahren. Beim Fahren hat man sich verfahren.',
    ('streichen', 1): 'Ich habe die Wand gestrichen. Bei Bewegung auch mit „sein“: Die Katze ist durch den Garten gestrichen.',
    ('stoßen', 3): 'Ich habe mich gestoßen. Aber: Ich bin auf etwas gestoßen.',
    ('stürzen', 1): 'Sie ist gestürzt. Aber: Sie hat sich in die Arbeit gestürzt.',
    ('reißen', 1): 'Das Seil ist gerissen. Aber: Sie hat das Papier in Stücke gerissen.',
}


def series(base):
    """Expand a supplied 1st/3rd singular past or Konjunktiv II form."""
    if base.endswith('e'):
        return [base, base+'st', base, base+'n', base+'t', base+'n']
    du = base + ('est' if base.endswith(('d', 't', 's', 'ß', 'z')) else 'st')
    ihr = base + ('et' if base.endswith(('d', 't')) else 't')
    return [base, du, base, base+'en', ihr, base+'en']


def inflect(word, ipa, part, aux, third, past, subj, imperative):
    if aux not in (*AUX, 'both') or not third.endswith('t') or 'ˈ' not in ipa:
        raise ValueError(word)
    stem = word[:-1] if word.endswith(('eln', 'ern')) else word[:-2]
    ich = stem[:-2] + 'le' if stem.endswith('el') else stem + 'e'
    du = third if third.endswith(('st', 'ßt', 'zt')) else third[:-1] + 'st'
    if word == 'vertreten':
        du = 'vertrittst'  # The final t belongs to the changed stem tritt-.
    ihr = stem + ('et' if stem.endswith(('d', 't', 'chn', 'ffn')) else 't')
    present = [ich, du, third, word, ihr, word]
    table, index = {}, {}

    def add(text, tag):
        if text != word:
            index.setdefault(text, tag)

    for i, person in enumerate(PERSONS):
        row = table[person] = {}
        for name, tag, forms in [('present', 'present', present), ('past', 'past', series(past)),
                                 ('subjunctive', 'subjunctive-ii', series(past if subj == '=' else subj))]:
            row[name] = forms[i]
            add(forms[i], tag + '.' + person)
        perfect = []
        for v in (AUX if aux == 'both' else [aux]):
            text = AUX[v][i] + ' ' + part
            add(text, 'perfect.' + person + ('.' + v if aux == 'both' else ''))
            perfect.append(text)
        row['perfect'] = ' / '.join(perfect)
        if word == 'senden':
            add(series('sandte')[i], 'past.' + person)
            add(AUX['haben'][i] + ' gesandt', 'perfect.' + person)
    if word == 'senden':
        add('gesandt', 'participle')
    for imp in imperative.split():
        add(imp, 'imperative.2sg')
    add(word+' Sie', 'imperative.formal')
    add(part, 'participle')
    if word.endswith('eln'):
        add(stem+'e', 'present.1sg')
    for case, verbs in [('acc', {'bedienen', 'entwickeln', 'vertragen', 'stürzen', 'stoßen',
                                 'täuschen', 'verfahren', 'verwickeln', 'erheben', 'versetzen'}),
                        ('dat', {'leihen', 'sichern', 'stoßen'})]:
        if word not in verbs:
            continue
        add('sich ' + word, 'reflexive.infinitive')
        for i, person in enumerate(PERSONS):
            pronoun = PRONOUNS[case][i]
            for tense in ('present', 'past'):
                add(table[person][tense] + ' ' + pronoun, tense+'.'+person+'.reflexive')
            add(f"{AUX['haben'][i]} {pronoun} {part}", 'perfect.'+person+'.reflexive')
    grammar = {'past': past, 'participle': part, 'auxiliary': aux, 'conjugation': table}
    return grammar, [{'text': t, 'tag': tag} for t, tag in index.items()], ipa


def articles():
    for prefix, pos in BATCH.items():
        for path in sorted(SOURCE.glob(prefix+'-*.psv')):
            word, rows = None, []
            for line in lines(path):
                key, second, third, fourth, fifth = line.split('|')
                if key.startswith('+'):
                    if not word:
                        raise ValueError(path)
                    rows.append([key[1:], second, third, fourth, fifth])
                else:
                    if word:
                        yield pos, word, rows
                    word, rows = key, [[second, third, '=', fourth, fifth]]
            if word:
                yield pos, word, rows


def apply(entries):
    before = totals(entries)
    readings = {}
    for text in lines(SOURCE / 'readings.txt'):
        word = text.replace('·', '')
        if word in readings or not all(text.split('·')) or text != text.strip():
            raise ValueError('Invalid or duplicate reading: ' + text)
        readings[word] = text
    if readings.keys() != {e['lemma'] for e in entries}:
        raise ValueError('Reading list must cover exactly the current dictionary')
    changed = {e['lemma'] for e in entries if e['syllables'] != readings[e['lemma']]}
    for e in entries:
        e['syllables'] = readings[e['lemma']]
    tables = {}
    for line in lines(SOURCE / 'paradigms.psv'):
        word, *fields = line.split('|')
        if word in tables:
            raise ValueError(word)
        tables[word] = inflect(word, *fields)
    by_key = {(e['lemma'], e['pos']): e for e in entries}
    freq = Counter(e['lemma'] for e in entries)
    used = {ex.casefold() for e in entries for s in e['senses'] + e.get('phrases', [])
            for ex in s['examples']}
    edited, counts = [], Counter()
    for pos, word, rows in articles():
        e = by_key[word, pos]
        old, = e['senses']
        if (freq[word] != 1 or e['editorialStatus'] != 'original_draft'
                or not old.get('usageNote', '').startswith(FIRST_NOTE)):
            raise ValueError('Expected a unique first-pass draft: '+word)
        extra = old['usageNote'][len(FIRST_NOTE):].strip()
        if extra:
            rows[0].append(extra)
        for i, row in enumerate(rows, 1):
            if (word, i) in NOTES:
                row.append(NOTES[word, i])
        initial = dict(e, senses=[dict(old, usageNote=FIRST_NOTE)])
        e['senses'] = senses_for(initial, rows, used)
        credit = CREDIT.copy()
        if pos == 'verb':
            if e['grammar'] or e['forms'] or e['pronunciation']['ipa']:
                raise ValueError('Unexpected verb data: '+word)
            e['grammar'], e['forms'], e['pronunciation']['ipa'] = tables.pop(word)
            credit['scope'] += ', Aussprache und Verbformen'
        if word in ('Block', 'Ausdruck'):
            plural = {'Block': 'Blocks', 'Ausdruck': 'Ausdrucke'}[word]
            e['forms'].append({'text': plural, 'tag': 'plural'})
            e['grammar']['plural'] += ' / ' + plural
            credit['scope'] += ' und Pluralformen'
        e['provenance'].append(credit)
        edited.append(dict(id=e['id'], lemma=word, senses=len(rows), examples=3*len(rows),
                           searchForms=len({f['text'] for f in e['forms']})))
        counts[pos] += 1
    if tables or counts != {'noun': 80, 'verb': 60, 'adjective': 60}:
        raise ValueError('Incomplete batch')
    after = totals(entries)
    return dict(version=RELEASE, before=before, after=after, editedHeadwords=len(edited),
                byPos=dict(counts), changedReadings=len(changed), readingCount=len(readings),
                syllabifiedHeadwords=sum('·' in text for text in readings.values()),
                newSenses=after['senses']-before['senses'], newExamples=after['examples']-before['examples'],
                searchForms=sum(e['searchForms'] for e in edited), entries=edited)


def pack(entries):
    core, content = pack_readings(entries, RELEASE)
    groups = {e['id']: ((e.get('provenance') or [{}])[-1].get('revision', ''), e['pos'])
              for e in entries}
    content['articles'].sort(key=lambda row: groups[row[0] if isinstance(row, list) else row['id']])
    return core, content


def main():
    entries = load_dictionary(PRIOR)
    report = apply(entries)
    core, content = pack(entries)
    if decode(core, content) != entries:
        raise ValueError('Pack changed dictionary data')
    TARGET.mkdir(exist_ok=True)
    for part, data in [('core', core), ('content', content)]:
        write_gzip(TARGET / f'dictionary-{part}.json.gz', data, dense=True)
    report['compressedDictionaryBytes'] = sum(p.stat().st_size for p in TARGET.glob('dictionary-*.gz'))
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print({k: v for k, v in report.items() if k != 'entries'})


if __name__ == '__main__':
    main()
