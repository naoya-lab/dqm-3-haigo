"""Materialize curated DQM4 skill evolution rules after each database refresh."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def apply_skill_evolutions(database):
    rules = json.loads((ROOT / 'skill_evolutions.json').read_text(encoding='utf-8'))
    assert rules['game'] == database['game'] == 'DQM4'
    index = {skill['name']: skill for skill in database['skills']}
    # Known prerequisite maxima also describe intermediate skills not yet in the
    # monster-held skill feed. Unknown ability rows must remain explicitly empty.
    maxima = {}
    for route in rules['routes']:
        assert route['sourceUrl'].startswith('https://')
        for req in route['required']:
            assert isinstance(req['points'], int) and req['points'] > 0
            maxima[req['skill']] = req['points']
    for route in rules['routes']:
        for name in [route['result']] + [req['skill'] for req in route['required']]:
            if name not in index:
                skill = {'name': name, 'abilities': [], 'recipes': [], 'evolvesTo': [], 'dataStatus': 'evolutionConditionsOnly', 'sourceUrl': route['sourceUrl']}
                if name in maxima:
                    skill['maxPoints'] = maxima[name]
                database['skills'].append(skill)
                index[name] = skill
        for req in route['required']:
            skill = index[req['skill']]
            if skill.get('abilities'):
                assert skill['maxPoints'] == req['points'], (req, skill['maxPoints'])
        anchor = index[route['required'][0]['skill']]
        evo = {key: route[key] for key in ('result', 'required', 'type', 'sourceUrl', 'note')}
        if evo not in anchor.setdefault('evolvesTo', []):
            anchor['evolvesTo'].append(evo)
    database['evolutionCheckedAt'] = rules['checkedAt']
    return database


if __name__ == '__main__':
    target = ROOT / 'skills.json'
    target.write_text(json.dumps(apply_skill_evolutions(json.loads(target.read_text(encoding='utf-8'))), ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
