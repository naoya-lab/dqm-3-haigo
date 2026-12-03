"""Collect currently listed DQM4 monsters and available factual fields."""
import argparse
import hashlib
import json
import re
from datetime import datetime
from zoneinfo import ZoneInfo
from pathlib import Path
from urllib.request import Request, urlopen
from lxml import html
from js_literal import Parser

ROOT = Path(__file__).resolve().parents[1]
URL = 'https://gamewith.jp/monsters4/563338'

def text(fragment):
    return html.fragment_fromstring(fragment, create_parent='div').text_content().strip()

def collect(page):
    doc = html.fromstring(page)
    script = next(s.text for s in doc.xpath('//script') if 'window.wmt.monsterDatas=' in (s.text or ''))
    embedded = {}
    for match in re.finditer(r'window\.wmt\.(\w+)\s*=\s*', script):
        tail = script[match.end():]
        if tail.startswith('safeParseList(`'):
            end = tail.find('`)', len('safeParseList(`'))
            if end < 0: raise ValueError('Unclosed embedded list')
            embedded[match[1]] = Parser('[' + tail[len('safeParseList(`'):end] + ']').val()
        else:
            embedded[match[1]] = Parser(tail).val()
    details = {m['n']: m for m in embedded['monsterDatas']}
    if len(details) != len(embedded['monsterDatas']) or len(details) < 388:
        raise ValueError('Duplicate or incomplete monster list')
    headings = [h for h in doc.xpath('//h3') if h.text_content().strip() == '内定モンスター']
    if headings:
        names = []
        for cell in headings[0].getnext().xpath('.//td'):
            name = cell.text_content().strip()
            if name:
                tribe = cell.xpath('.//img/@alt')[-1]
                names.append((name, tribe if tribe.endswith('系') else tribe + '系'))
        declared = re.search(r'内定モンスター一覧（(\d+)体判明）', doc.text_content())
        if not declared or len(names) != int(declared[1]): raise ValueError('Listed count mismatch')
    else:
        names = [(m['n'], m['fm'] + '系') for m in embedded['monsterDatas']]
    if len(set(n for n, _ in names)) != len(names): raise ValueError('Duplicate names')
    if not set(details).issubset(n for n, _ in names): raise ValueError('Missing detail names')
    traits = {a['id']: a for a in embedded['abilityDatas']}
    skills = {s['id']: s for s in embedded['skillDatas']}
    moves = {s['id']: s for s in embedded['tokugiDatas']}
    old_path = ROOT / 'monsters.source.json'
    old_db = json.loads(old_path.read_text()) if old_path.exists() else {'monsters': []}
    old = {m['name']: m for m in old_db['monsters']}
    monsters = []
    for index, (name, family) in enumerate(names):
        raw = details.get(name)
        monster = {'id': old.get(name, {}).get('id', 'listed-' + hashlib.sha256(name.encode()).hexdigest()[:12]), 'name': name,
                   'no': None, 'rank': '', 'family': family, 'recipes': [], 'locations': [],
                   'talents': [], 'acquisitionNotes': [], 'traits': {'S': [], 'L': []}, 'eggs': [], 'sourceUrl': URL,
                   'dataStatus': 'details' if raw else 'announced',
                   'nameStatus': '仮称・正式名称未確認' if '亜種' in name or name == 'コガラッサ' else ''}
        if raw:
            monster['sourceUrl'] = 'https://gamewith.jp/monsters4/' + raw['aid'] if raw.get('aid') else URL
            monster['no'] = int(raw['no']) if str(raw.get('no', '')).isdigit() else None
            monster['rank'] = raw.get('r', '')
            monster['family'] = raw['fm'] + '系'
            monster['talents'] = [{'name': skills[k]['n'], 'primary': i == 0} for i, k in enumerate(raw.get('sk', [])) if k in skills]
            for size, key in [('S', 'ab'), ('L', 'abl')]:
                # The listing specifies names and sizes, not acquisition levels.
                monster['traits'][size] = [{'name': traits[k]['n'], 'level': None} for k in raw.get(key, []) if k in traits]
            for block in raw.get('b', []):
                for fragment in (line for entry in block.get('t', []) for line in re.split(r'<br\s*/?>', entry, flags=re.I) if line.strip()):
                    plain = text(fragment)
                    if block['l'] == 'スカ':
                        monster['locations'].extend({'name': text(line), 'sourceUrl': monster['sourceUrl']} for line in re.split(r'<br\s*/?>', fragment) if text(line))
                    elif block['l'] == 'その他':
                        monster['acquisitionNotes'].append(plain)
                    elif block['l'] in ('特殊', '配合', '4体'):
                        node = html.fragment_fromstring(fragment, create_parent='div')
                        parents = [a.text_content().strip() for a in node.xpath('.//a')]
                        if not parents:
                            parts = re.split('[×✕]', plain)
                            parents = [re.sub(r'[（(][^）)]*[）)]$', '', part).strip() for part in parts]
                        if len(parents) != (4 if block['l'] == '4体' else 2):
                            raise ValueError(f'Unsupported recipe for {name}: {plain}')
                        monster['recipes'].append({'type': '4体配合' if block['l'] == '4体' else '特殊配合' if block['l'] == '特殊' else '通常配合',
                                                   'parents': parents, 'note': plain, 'sourceUrl': monster['sourceUrl']})
            gates = [note for note in monster['acquisitionNotes'] if '配合可能' in note]
            for recipe in monster['recipes']:
                if gates: recipe['note'] += ' / ' + '・'.join(gates)
            stat_keys = {'hp':'h','mp':'m','attack':'a','defence':'d','agility':'s','wisdom':'w'}
            if all(isinstance(raw.get(k), (int, float)) and raw[k] > 0 for k in stat_keys.values()):
                monster['stats'] = {key: raw[value] for key, value in stat_keys.items()}
        monster['dataStatus'] = 'details' if (monster['recipes'] or monster['locations'] or monster['talents'] or monster['traits']['S'] or monster['traits']['L']) else 'basic' if monster['rank'] else 'announced'
        monsters.append(monster)
    current_count = len(monsters)
    present = {m['name'] for m in monsters}
    for name, previous in old.items():
        if name not in present:
            retained = dict(previous)
            retained.pop('uses', None)
            retained.setdefault('lastVerifiedAt', old_db.get('checkedAt', ''))
            retained['verificationStatus'] = '今回の公開一覧には未掲載・前回確認情報を保持'
            monsters.append(retained)
    known = {m['name'] for m in monsters}
    for m in monsters:
        for r in m['recipes']:
            unresolved = [p for p in r['parents'] if p not in known and not p.endswith('系')]
            if unresolved:
                r['unresolvedParents'] = unresolved
                r['note'] += '（公開一覧に詳細未登録の素材：' + '・'.join(unresolved) + '）'
    skill_entries = []
    for raw in embedded['skillDatas']:
        abilities = []
        for ability in raw.get('tgs', []):
            name = ability.get('n') or moves.get(ability.get('id'), {}).get('n')
            if not name:
                # The public listing can temporarily reference an unpublished move.
                # Keep the explicit SP without inventing a DQM3/DQM4 move name.
                abilities.append({'name': '特技名未確認（参照ID：' + str(ability.get('id', '?')) + '）',
                                  'points': ability['sp'], 'sourceId': ability.get('id'), 'dataStatus': 'unconfirmed'})
                continue
            abilities.append({'name': name, 'points': ability['sp']})
        skill_entries.append({'name': raw['n'], 'abilities': abilities, 'maxPoints': max((a['points'] for a in abilities), default=0),
                              'recipes': [], 'evolvesTo': [], 'sourceUrl': 'https://gamewith.jp/monsters4/' + raw['aid'] if raw.get('aid') else URL})
    stamp = datetime.now(ZoneInfo("Asia/Tokyo")).date().isoformat()
    return ({'game': 'DQM4', 'status': '公開一覧の全モンスター・未公開項目は確認待ち', 'checkedAt': stamp,
             'sourceUrl': URL, 'listedCount': len(monsters), 'currentSourceCount': current_count, 'retainedCount': len(monsters) - current_count, 'detailCount': sum(m['dataStatus'] == 'details' for m in monsters), 'monsters': monsters},
            {'game': 'DQM4', 'checkedAt': stamp, 'sourceUrl': URL, 'skills': skill_entries})

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--html', type=Path, help='Use a downloaded page for verification')
    args = parser.parse_args()
    if args.html:
        page = args.html.read_text(encoding='utf-8')
    else:
        with urlopen(Request(URL, headers={'User-Agent': 'DQM4-Database-Updater/1.0'}), timeout=40) as response:
            page = response.read().decode('utf-8')
    monster_db, skill_db = collect(page)
    # Validate both before replacing either output.
    for filename, data in [('monsters.source.json', monster_db), ('skills.json', skill_db)]:
        (ROOT / filename).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f"Listed {monster_db['listedCount']}; details {monster_db['detailCount']}; skills {len(skill_db['skills'])}")

if __name__ == '__main__':
    main()
