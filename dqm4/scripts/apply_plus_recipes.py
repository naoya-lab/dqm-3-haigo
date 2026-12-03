"""Apply sourced plus-value recipes without reordering existing saved route indices."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def apply_plus_recipes(database):
    rules = json.loads((ROOT / 'plus_conditions.json').read_text(encoding='utf-8'))
    rank_rows = json.loads((ROOT / 'recipe_conditions.json').read_text(encoding='utf-8'))
    by_name = {m['name']: m for m in database['monsters']}
    for row in rules['specialRecipes']:
        monster = by_name[row['result']]
        assert all(parent in by_name for parent in row['parents'])
        recipes = monster.setdefault('recipes', [])
        match = next((r for r in recipes if sorted(r['parents']) == sorted(row['parents'])), None)
        if match is None:
            match = {'type': 'プラス値配合', 'parents': row['parents'], 'sourceUrl': row['sourceUrls'][0]}
            recipes.append(match)
        match.update(plusAfterMin=row['plusAfterMin'], plusKind='special', plusSourceUrls=row['sourceUrls'])
    for row in rank_rows['recipes']:
        match = re.fullmatch(r'どちらか([GFEDCB])', row['condition'])
        if not match or match[1] not in rules['familyThresholds']:
            continue
        parents = row['parents']
        if len(parents) != 2 or len(set(parents)) != 2 or not all(p.endswith('系') for p in parents):
            continue
        monster = by_name[row['result']]
        assert monster['rank'] == match[1]
        minimum = rules['familyThresholds'][match[1]]
        recipes = monster.setdefault('recipes', [])
        existing = next((r for r in recipes if r.get('plusKind') == 'family' and sorted(r['parents']) == sorted(parents)), None)
        if existing is None:
            existing = {'type': 'プラス値配合', 'parents': list(parents), 'sourceUrl': rules['familySourceUrls'][0], 'note': '異なる系統同士。配合後の子の＋値が条件を満たす場合の追加候補。'}
            recipes.append(existing)
        existing.update(plusAfterMin=minimum, plusKind='family', plusSourceUrls=rules['familySourceUrls'])
    return database
