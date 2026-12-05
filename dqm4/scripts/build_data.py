"""Build DQM4 reverse recipes from curated source. Run from any directory."""
import json
from pathlib import Path
from apply_plus_recipes import apply_plus_recipes
from apply_skill_evolutions import apply_skill_evolutions
from enrich_skill_contents import apply_contents

ROOT = Path(__file__).resolve().parents[1]


def build():
    skill_file = ROOT / 'skills.json'
    skill_file.write_text(json.dumps(apply_skill_evolutions(apply_contents(json.loads(skill_file.read_text(encoding='utf-8')))), ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    source = json.loads((ROOT / 'monsters.source.json').read_text(encoding='utf-8'))
    assert source['game'] == 'DQM4'
    apply_plus_recipes(source)
    monsters = source['monsters']
    by_name = {m['name']: m for m in monsters}
    assert len(by_name) == len(monsters), 'Duplicate monster names'
    assert len({m['id'] for m in monsters}) == len(monsters), 'Duplicate IDs'
    for m in monsters:
        m['uses'] = []
    for m in monsters:
        for recipe in m.get('recipes', []):
            parents = recipe['parents']
            assert len(parents) in (2, 4), 'Expected 2 or 4 parents'
            assert recipe.get('sourceUrl', '').startswith('https://'), 'Source required'
            recipe['result'] = m['name']
            for i, parent in enumerate(parents):
                if parent not in by_name:
                    assert parent.endswith('系') or parent in recipe.get('unresolvedParents', []), f'Unknown parent: {parent}'
                    continue
                by_name[parent]['uses'].append({
                    'type': recipe.get('type', '配合'), 'source': parent,
                    'otherParents': parents[:i] + parents[i+1:],
                    'result': m['name'], 'sourceUrl': recipe['sourceUrl'], 'note': recipe.get('note', ''),
                    **{key: recipe[key] for key in ('plusAfterMin', 'plusKind', 'plusSourceUrls') if key in recipe}})
    for file, key in [('skills.json', 'skills'), ('recommendations.json', 'teams')]:
        data = json.loads((ROOT / file).read_text(encoding='utf-8'))
        assert data['game'] == 'DQM4' and isinstance(data[key], list)
    (ROOT / 'monsters.source.json').write_text(json.dumps({**source, 'monsters': [{k: v for k, v in m.items() if k != 'uses'} for m in monsters]}, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    (ROOT / 'data.json').write_text(
        json.dumps(source, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f"DQM4: {len(monsters)} monsters, {sum(len(m.get('recipes', [])) for m in monsters)} recipes")


if __name__ == '__main__':
    build()
